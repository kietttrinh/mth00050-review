"""Tracing engine shared by the offline generator (gen_traces.py) and the in-browser live runner.

The browser worker fetches this very file and calls `run_live()` under Pyodide, so a demo that is edited on the
page is traced by exactly the code that generated the static demos.

Pipeline of one run
  1. exec the PRELUDE and the published listing (`snippet`) in a fresh namespace;
  2. exec the function under test (`func_src`, possibly edited) with file name '<demo>', replacing the
     published definition (for `Class.method` the function is attached to the class);
  3. exec the setup part of `src` untraced, then evaluate the last expression of `src` under sys.settrace;
  4. every executed line of '<demo>' code is a candidate step; a snapshot of the variables is taken after the
     line has run.

Only the standard library is used, and the file must stay importable on Python 3.9 and on the Python of Pyodide.
"""
import ast
import collections
import contextlib
import dis
import io
import pprint
import re
import sys
import textwrap
import traceback

INF = float('inf')
MAX_ITEMS = 60          # longest list/dict/set sent to the viewer
MAX_DEPTH = 7

PRELUDE = '''import heapq
from collections import deque, defaultdict
from itertools import count, permutations, combinations
INF = float("inf")
class Node:
    def __init__(self, key): self.key = key; self.left = self.right = None
def tree(keys):                      # binary search tree built by plain insertion
    root = None
    for k in keys:
        if root is None: root = Node(k); continue
        r = root
        while k != r.key:
            side = 'left' if k < r.key else 'right'
            if getattr(r, side) is None: setattr(r, side, Node(k)); break
            r = getattr(r, side)
    return root
def from_shape(s):                   # inverse of _shape: [key, left, right] -> Node tree
    if s is None: return None
    n = Node(s[0]); n.left = from_shape(s[1]); n.right = from_shape(s[2]); return n
def _root(p, x):
    while p[x] != x: x = p[x]
    return x
def _groups(p):
    g = {}
    for x in p: g.setdefault(_root(p, x), []).append(x)
    return [v for v in g.values() if len(v) > 1]
def _shape(r):
    return None if r is None else [r.key, _shape(r.left), _shape(r.right)]
'''

NO_RET = object()


class StepLimit(BaseException):
    """Raised inside the tracer when the step budget is used up (not an Exception, so user code cannot swallow it)."""


# ----------------------------------------------------------------------------------------------
# Values -> JSON for the viewer
# ----------------------------------------------------------------------------------------------
def ser(v, depth=0):
    if v is None:
        return {'t': 'none'}
    if isinstance(v, bool):
        return {'t': 'bool', 'v': v}
    if isinstance(v, int):
        return {'t': 'num', 'v': v}
    if isinstance(v, float):
        if v == INF:
            return {'t': 'inf'}
        if v == -INF:
            return {'t': 'ninf'}
        if v != v:
            return {'t': 'str', 'v': 'nan'}
        return {'t': 'num', 'v': v}
    if isinstance(v, str):
        return {'t': 'str', 'v': v}
    if depth > MAX_DEPTH:
        return {'t': 'str', 'v': '...'}
    if isinstance(v, (list, collections.deque)):
        items = [ser(x, depth + 1) for x in list(v)[:MAX_ITEMS]]
        if len(v) > MAX_ITEMS:
            items.append({'t': 'str', 'v': '... +%d' % (len(v) - MAX_ITEMS)})
        return {'t': 'list', 'v': items}
    if isinstance(v, tuple):
        return {'t': 'tuple', 'v': [ser(x, depth + 1) for x in v[:MAX_ITEMS]]}
    if isinstance(v, (set, frozenset)):
        return {'t': 'set', 'v': [ser(x, depth + 1) for x in sorted(v, key=_canon)[:MAX_ITEMS]]}
    if isinstance(v, dict):
        ks = list(v)[:MAX_ITEMS]
        return {'t': 'dict', 'k': [str(k) for k in ks], 'v': [ser(v[k], depth + 1) for k in ks]}
    if hasattr(v, 'key') and hasattr(v, 'left') and hasattr(v, 'right'):
        return {'t': 'node', 'v': ser(v.key, depth + 1)}
    return {'t': 'str', 'v': re.sub(r' at 0x[0-9a-f]+', '', repr(v))}


def _canon(x):
    """Sort key that does not depend on the hash seed (the repr of a frozenset lists its members in hash order)."""
    if isinstance(x, (set, frozenset)):
        return repr(sorted(_canon(y) for y in x))
    if isinstance(x, tuple):
        return repr(tuple(_canon(y) for y in x))
    return repr(x)


class _Lit:
    """Object whose repr is a fixed piece of Python source (lets pprint lay out values that hold INF or deque)."""
    def __init__(self, text):
        self.text = text

    def __repr__(self):
        return self.text


def _prep(v):
    if isinstance(v, float) and v == INF:
        return _Lit('INF')
    if isinstance(v, float) and v == -INF:
        return _Lit('-INF')
    if isinstance(v, bool) or v is None or isinstance(v, (int, float, str)):
        return v
    if isinstance(v, list):
        return [_prep(x) for x in v]
    if isinstance(v, tuple):
        return tuple(_prep(x) for x in v)
    if isinstance(v, (set, frozenset)):
        if not v:
            return _Lit('set()' if isinstance(v, set) else 'frozenset()')
        body = pprint.pformat([_prep(x) for x in sorted(v, key=_canon)], width=10 ** 6)
        return _Lit('{%s}' % body[1:-1] if isinstance(v, set) else 'frozenset(%s)' % body)
    if isinstance(v, dict):
        return {_prep(k): _prep(x) for k, x in v.items()}
    if isinstance(v, collections.deque):
        return _Lit('deque(%s)' % pprint.pformat(_prep(list(v)), width=10 ** 6))
    raise ValueError('not a plain value: %r' % type(v).__name__)


def lit(v, name='', width=88):
    """Python source for a plain value, wrapped so that the text fits `width` after `name = `."""
    text = pprint.pformat(_prep(v), width=max(30, width - len(name) - 3), sort_dicts=False) \
        if sys.version_info >= (3, 8) else pprint.pformat(_prep(v))
    pad = ' ' * (len(name) + 3)
    first, *rest = text.split('\n')
    return '\n'.join([first] + [pad + r for r in rest])


# ----------------------------------------------------------------------------------------------
# Locating a function in a listing
# ----------------------------------------------------------------------------------------------
def extract(src, name):
    """Source text of the top-level function or class `name` inside a snippet."""
    lines = src.split('\n')
    start = next(i for i, l in enumerate(lines) if re.match(r'(def|class) ' + re.escape(name) + r'\b', l))
    end = start + 1
    while end < len(lines) and (not lines[end].strip() or lines[end][0] in ' \t'):
        end += 1
    block = lines[start:end]
    while block and not block[-1].strip():
        block.pop()
    return '\n'.join(block)


def extract_method(src, cls_name, meth):
    """Dedented source of a method; also returns the indentation that was removed."""
    lines = src.split('\n')
    ci = next(i for i, l in enumerate(lines) if re.match(r'class ' + re.escape(cls_name) + r'\b', l))
    di = next(i for i in range(ci + 1, len(lines)) if re.match(r'    def ' + re.escape(meth) + r'\b', lines[i]))
    end = di + 1
    while end < len(lines) and (not lines[end].strip() or (len(lines[end]) - len(lines[end].lstrip())) > 4):
        end += 1
    raw = lines[di:end]
    while raw and not raw[-1].strip():
        raw.pop()
    return '\n'.join(l[4:] if l.startswith('    ') else l for l in raw)


def function_source(snippet, func_name):
    if '.' in func_name:
        cls, meth = func_name.split('.')
        return extract_method(snippet, cls, meth)
    return extract(snippet, func_name)


def executable_lines(func_src):
    """Line numbers (1-based, relative to func_src) that hold at least one statement."""
    code = compile(func_src, '<demo>', 'exec')
    out = set()

    def walk(c):
        for _, ln in dis.findlinestarts(c):
            if ln:
                out.add(ln)
        for k in c.co_consts:
            if hasattr(k, 'co_code'):
                walk(k)
    walk(code)
    return sorted(out)


def comprehension_ranges(func_src):
    """(first line, last line) of every list/dict/set comprehension. Python 3.12+ runs them inline, so the line
    events of their loop interleave with those of the statement around them; both versions must show one step."""
    tree = ast.parse(func_src)
    return [(n.lineno, getattr(n, 'end_lineno', n.lineno)) for n in ast.walk(tree)
            if isinstance(n, (ast.ListComp, ast.DictComp, ast.SetComp))]


def loop_header_lines(func_src):
    """Lines where a for/while statement starts: the only lines on which a repeated line event is genuine.
    (Python 3.12 also reports a second event for `return a and b` after the first call came back; 3.9 does not.)"""
    tree = ast.parse(func_src)
    return {n.lineno for n in ast.walk(tree) if isinstance(n, (ast.For, ast.While, ast.AsyncFor))}


def single_line_whiles(func_src):
    """Lines holding `while cond: body` on one line. Python 3.9 reports the final, failing test of such a loop as one
    more line event than 3.12 does, which would show the last state twice."""
    tree = ast.parse(func_src)
    return {n.lineno for n in ast.walk(tree) if isinstance(n, ast.While) and n.body and n.body[0].lineno == n.lineno}


# ----------------------------------------------------------------------------------------------
# The run
# ----------------------------------------------------------------------------------------------
def split_src(src):
    """(setup code object or None, call code object, call source text). The last statement must be an expression."""
    tree = ast.parse(src)
    if not tree.body or not isinstance(tree.body[-1], ast.Expr):
        raise ValueError('Dòng cuối của đầu vào phải là một lời gọi hàm, ví dụ f(x).')
    setup = ast.Module(body=tree.body[:-1], type_ignores=[]) if tree.body[:-1] else None
    call_text = ast.get_source_segment(src, tree.body[-1].value) if hasattr(ast, 'get_source_segment') else ''
    return (compile(setup, '<setup>', 'exec') if setup else None,
            compile(ast.Expression(tree.body[-1].value), '<call>', 'eval'), call_text)


def _install(ns, func_name, func_src):
    """exec `func_src` as '<demo>' and put the result where the published definition lives."""
    if '.' in func_name:
        cls, meth = func_name.split('.')
        tmp = {}
        exec(compile(func_src, '<demo>', 'exec'), ns, tmp)
        setattr(ns[cls], meth, tmp[meth])
    else:
        exec(compile(func_src, '<demo>', 'exec'), ns)


def run(snippet, func_name, func_src, src=None, call=None, marks=None, watch=(), all_locals=False,
        max_steps=800, capture=False, mark_lines=None):
    """Trace one call.

    marks: list of regexes (static demos: only the matching lines are steps) or None (every executed line is a step).
    mark_lines: {line: mark index}, the already resolved form of `marks` (used when a published demo is re-run on new input).
    watch: names/expressions kept in each snapshot; 'name=expr' defines an alias. all_locals adds every local.
    Returns a dict with code, marks, steps, result, out, error, truncated and (capture=True) args.
    """
    res = {'code': func_src, 'steps': [], 'marks': [], 'result': None, 'out': '', 'error': None, 'truncated': False}
    ns = {}
    out = io.StringIO()
    try:
        exec(PRELUDE, ns)
        exec(compile(snippet, '<snippet>', 'exec'), ns)
        sys.setrecursionlimit(1000)            # the toolkit listing raises it to 10**6; runaway recursion must stay catchable
        _install(ns, func_name, func_src)
        comp_ranges = comprehension_ranges(func_src)
        one_line_while = single_line_whiles(func_src)
        loop_lines = loop_header_lines(func_src)
    except SyntaxError as e:
        res['error'] = {'type': 'SyntaxError', 'msg': e.msg, 'line': e.lineno if e.filename == '<demo>' else None,
                        'where': 'code' if e.filename == '<demo>' else 'listing'}
        return res
    except Exception as e:                      # the edited function failed while being defined
        res['error'] = {'type': type(e).__name__, 'msg': str(e), 'line': None, 'where': 'code'}
        return res
    if '.' in func_name or 'Node' in ns:        # glue: remember every Node created, for demos that show a tree being built
        made = ns['_made'] = []
        node = ns.get('Node')
        if node is not None and '__init__' in node.__dict__:
            orig = node.__init__
            exec('def _glue(orig, made):\n    def __init__(self, *a, **k):\n        made.append(self)\n        orig(self, *a, **k)\n    return __init__', ns)
            node.__init__ = ns['_glue'](orig, made)

    flines = func_src.split('\n')
    if mark_lines is not None:
        mark_of = {int(k): v for k, v in mark_lines.items()}
        res['marks'] = [{'line': ln, 'mark': mi} for ln, mi in sorted(mark_of.items())]
    elif marks is None:
        lines = executable_lines(func_src)
        fdef = next((n for n in ast.parse(func_src).body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))), None)
        if fdef is not None and fdef.body[0].lineno != fdef.lineno:       # `def f(x): return x` keeps its only line
            lines = [l for l in lines if l != fdef.lineno]
        mark_of = {ln: i for i, ln in enumerate(lines)}
        res['marks'] = [{'line': ln, 'mark': i} for ln, i in mark_of.items()]
    else:
        mark_of = {}
        one_liner = len(flines) == 1
        for off, line in enumerate(flines):
            if line.lstrip().startswith('#'):              # a comment line never runs, so it is never a step
                continue
            for mi, rx in enumerate(marks):
                if re.search(rx, line) and (off > 0 or one_liner) and (off + 1) not in mark_of:
                    mark_of[off + 1] = mi
                    break
        used = set(mark_of.values())
        missing = [marks[i] for i in range(len(marks)) if i not in used]
        if missing:
            raise AssertionError('marks matching no line: %r' % missing)
        res['marks'] = [{'line': ln, 'mark': mi} for ln, mi in sorted(mark_of.items())]

    meth_name = func_name.split('.')[-1]
    steps, cur, args_seen = res['steps'], {}, []
    names = [re.match(r'^(\w+)=', w).group(1) if re.match(r'^\w+=[^=]', w) else w for w in watch]
    aliases = [(re.match(r'^(\w+)=(.*)$', w, re.S).groups()) for w in watch if re.match(r'^\w+=[^=]', w)]
    plain = [w for w in watch if not re.match(r'^\w+=[^=]', w)]

    def snap(frame, line, ret=NO_RET):
        vals = {}
        env = dict(frame.f_globals)
        env.update(frame.f_locals)
        if ret is not NO_RET:
            env['_ret'] = ret
        if all_locals:
            for k, v in frame.f_locals.items():
                if k.startswith('__') or callable(v) or isinstance(v, type(sys)):
                    continue
                try:
                    vals[k] = ser(v)
                except Exception:
                    pass
            if ret is not NO_RET:
                vals['_ret'] = ser(ret)
        for expr in plain:
            if all_locals and expr in vals:
                continue
            try:
                vals[expr] = ser(eval(expr, env))
            except Exception:
                pass
        for name, ex in aliases:
            try:
                vals[name] = ser(eval(ex, env))
            except Exception:
                pass
        if line in one_line_while and steps and steps[-1]['m'] == mark_of[line] and steps[-1]['vars'] == vals:
            return                               # the failing loop test of `while c: body` (see single_line_whiles)
        if len(steps) >= max_steps:
            raise StepLimit()
        steps.append({'m': mark_of[line], 'vars': vals})

    def on_line(frame, ln):
        fid = id(frame)
        for a, b in comp_ranges:
            if a < ln <= b:
                ln = a                           # a multi-line comprehension belongs to the statement line it starts on
                break
        prev = cur.get(fid)
        if ln == prev and ln not in loop_lines:
            return                               # not a loop: the same line cannot start twice in a row
        if prev is not None and any(a <= prev <= b and a <= ln <= b for a, b in comp_ranges):
            return                               # inlined comprehension (Python 3.12+): same step as the line around it
        if prev in mark_of:
            snap(frame, prev)
        cur[fid] = ln

    def local(frame, event, arg):
        fid = id(frame)
        if event == 'line':
            on_line(frame, frame.f_lineno)
        elif event == 'return':
            prev = cur.pop(fid, None)
            if prev in mark_of:
                snap(frame, prev, arg)
        return local

    def tracer(frame, event, arg):
        c = frame.f_code
        if event == 'call' and c.co_filename == '<demo>' and not c.co_name.startswith('<'):
            if capture and not args_seen and c.co_name == meth_name:
                n = c.co_argcount + c.co_kwonlyargcount
                params = list(c.co_varnames[:n])
                try:
                    args_seen.append([(p, lit(frame.f_locals[p], p)) for p in params if p != 'self'])
                except Exception:
                    args_seen.append(None)
            cur[id(frame)] = None
            return local
        return None

    setup_code, call_code, call_text = (None, None, '')
    if src is not None:
        try:
            setup_code, call_code, call_text = split_src(src)
        except SyntaxError as e:
            res['error'] = {'type': 'SyntaxError', 'msg': e.msg, 'line': e.lineno, 'where': 'input'}
            return res
        except ValueError as e:
            res['error'] = {'type': 'ValueError', 'msg': str(e), 'line': None, 'where': 'input'}
            return res
    before = set(ns)
    res['call'] = call_text
    with contextlib.redirect_stdout(out):
        try:
            if setup_code is not None:
                exec(setup_code, ns)
            res['created'] = {k: ns[k] for k in ns if k not in before}
            if src is None:
                setup = call[0](ns) if isinstance(call, tuple) else None
            sys.settrace(tracer)
            try:
                if src is not None:
                    result = eval(call_code, ns)
                elif isinstance(call, tuple):
                    result = call[1](ns, setup)
                else:
                    result = call(ns)
            finally:
                sys.settrace(None)
            res['result'] = result
        except StepLimit:
            res['truncated'] = True
        except RecursionError:
            res['error'] = {'type': 'RecursionError', 'msg': 'Đệ quy quá sâu (giới hạn %d).' % sys.getrecursionlimit(), 'line': _last_demo_line()}
        except BaseException as e:
            if isinstance(e, (KeyboardInterrupt, SystemExit)):
                raise
            res['error'] = {'type': type(e).__name__, 'msg': str(e), 'line': _last_demo_line(), 'where': 'run'}
        finally:
            sys.settrace(None)
    res['out'] = out.getvalue()[:4000]
    if capture:
        res['args'] = args_seen[0] if args_seen else None
    return res


def _last_demo_line():
    tb = sys.exc_info()[2]
    line = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == '<demo>':
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def capture_src(func_name, args, call_name=None):
    """Editable input text from the arguments of a call: `p = literal` per parameter, then the call."""
    if args is None:
        return None
    lines = ['%s = %s' % (p, text) for p, text in args]
    lines.append('%s(%s)' % (call_name or func_name, ', '.join(p for p, _ in args)))
    return '\n'.join(lines)


# ----------------------------------------------------------------------------------------------
# Graphs derived from the steps of a run
# ----------------------------------------------------------------------------------------------
def tree_graph(steps, var):
    """Slots of a binary tree (path strings such as 'LR') used by any snapshot of `var`, laid out for drawing."""
    slots = set()

    def walk(j, path):
        if j is None or j['t'] == 'none':
            return
        slots.add(path)
        walk(j['v'][1], path + 'L')
        walk(j['v'][2], path + 'R')
    for s in steps:
        if var in s['vars']:
            walk(s['vars'][var], '')
    if not slots:
        return None
    order = []

    def inorder(path):
        if path + 'L' in slots:
            inorder(path + 'L')
        order.append(path)
        if path + 'R' in slots:
            inorder(path + 'R')
    inorder('')
    depth = max(len(p) for p in slots)
    step = min(95, 500 / max(1, len(order) - 1))
    x0 = 290 - step * (len(order) - 1) / 2
    nodes = {'r' + p: [round(x0 + order.index(p) * step), 45 + len(p) * 78] for p in sorted(slots)}
    edges = [dict(u='r' + p[:-1], v='r' + p, w=None) for p in sorted(slots) if p]
    return {'nodes': nodes, 'edges': edges, 'h': 90 + depth * 78, 'tree': True}


def parent_graph(steps, var, positions, h=300):
    """Edges child -> parent that appear in any snapshot of the parent dict `var` (a root points to itself and is skipped)."""
    pairs = set()
    for s in steps:
        j = s['vars'].get(var)
        if j and j['t'] == 'dict':
            for k, v in zip(j['k'], j['v']):
                if v['t'] == 'num' and str(v['v']) != k:
                    pairs.add((k, str(v['v'])))
    ids = list(positions)
    edges = []
    for u, v in sorted(pairs):
        if u not in ids or v not in ids:
            continue
        gap = abs(ids.index(u) - ids.index(v))
        edges.append(dict(u=u, v=v, w=None, dir=True, curve=0 if gap == 1 else 26 * (1 if ids.index(u) < ids.index(v) else -1)))
    return {'nodes': positions, 'edges': edges, 'h': h}


# ----------------------------------------------------------------------------------------------
# Graph drawn for an edited input
# ----------------------------------------------------------------------------------------------
def heap_graph(steps, var):
    size = 1
    for s in steps:
        j = s['vars'].get(var)
        if j and j['t'] == 'list':
            size = max(size, len(j['v']) - 1)
    size = max(1, min(size, 31))
    levels = size.bit_length()
    nodes = {}
    for i in range(1, size + 1):
        lv = i.bit_length() - 1
        pos = i - (1 << lv)
        x = round(290 + (pos - ((1 << lv) - 1) / 2) * (520 / (1 << lv)) * (0.9 if lv else 1))
        nodes[str(i)] = [x, 40 + lv * 78]
    edges = [dict(u=str(i // 2), v=str(i)) for i in range(2, size + 1)]
    return {'nodes': nodes, 'edges': edges, 'h': 90 + (levels - 1) * 78}


def _layout(ids, positions, links=()):
    """Nodes that were drawn before keep their place; a new node goes to the free spot that is closest to its
    neighbours. With no known node at all everything is placed on a circle."""
    import math
    positions = positions or {}
    known = {i: list(positions[i]) for i in ids if i in positions}
    n = len(ids)
    if len(known) == n:
        return known
    if not known:
        r = min(125, 40 + 14 * n)
        return {i: [round(290 + r * 1.5 * math.cos(2 * math.pi * k / n - math.pi / 2)), round(150 + r * math.sin(2 * math.pi * k / n - math.pi / 2))]
                for k, i in enumerate(ids)}
    around = {}
    for a, b in links:
        around.setdefault(a, []).append(b)
        around.setdefault(b, []).append(a)
    cells = [[x, y] for x in range(50, 551, 40) for y in range(40, 271, 40)]
    out = dict(known)
    for i in ids:
        if i in out:
            continue
        near = [out[j] for j in around.get(i, []) if j in out]
        cx, cy = (sum(p[0] for p in near) / len(near), sum(p[1] for p in near) / len(near)) if near else (290, 150)

        def cost(c):
            gap = min(math.hypot(c[0] - p[0], c[1] - p[1]) for p in out.values())
            return (0 if gap >= 90 else 1000 - gap, math.hypot(c[0] - cx, c[1] - cy))
        out[i] = min(cells, key=cost)
    return out


def _num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def infer_graph(created, positions=None):
    """A drawing for the first graph-like value that the input text created, or None.

    Recognised: a grid (list of equal-length strings), a capacity dict {u: {v: c}}, an adjacency dict
    {u: [v, ...]} or {u: [(v, w), ...]}, and an edge list [(u, v[, w]), ...] (with an optional list `vertices`)."""
    try:
        for name, v in created.items():
            if name.startswith('_') or callable(v):
                continue
            if isinstance(v, list) and v and all(isinstance(r, str) and len(r) == len(v[0]) for r in v) and len(v) * len(v[0]) <= 64:
                R, C = len(v), len(v[0])
                dx, dy = min(110, 460 / max(1, C - 1)), min(85, 200 / max(1, R - 1))
                nodes = {str((r, c)): [round(70 + c * dx), round(55 + r * dy)] for r in range(R) for c in range(C)}
                edges = []
                for r in range(R):
                    for c in range(C):
                        if v[r][c] == '#':
                            continue
                        if c + 1 < C and v[r][c + 1] != '#':
                            edges.append(dict(u=str((r, c)), v=str((r, c + 1)), w=None))
                        if r + 1 < R and v[r + 1][c] != '#':
                            edges.append(dict(u=str((r, c)), v=str((r + 1, c)), w=None))
                return {'nodes': nodes, 'edges': edges, 'h': round(110 + dy * (R - 1)), 'grid': True}
            if isinstance(v, dict) and v and all(isinstance(x, dict) for x in v.values()) and \
                    all(_num(c) for x in v.values() for c in x.values()):
                ids = [str(k) for k in v] + [str(w) for x in v.values() for w in x if str(w) not in {str(k) for k in v}]
                ids = list(dict.fromkeys(ids))
                if len(ids) > 40:
                    return None
                links = [(str(a), str(b)) for a, x in v.items() for b in x]
                return {'nodes': _layout(ids, positions, links), 'h': 300,
                        'edges': [dict(u=str(a), v=str(b), w=c, dir=True) for a, x in v.items() for b, c in x.items()]}
            if isinstance(v, dict) and v and all(isinstance(x, (list, tuple, set)) for x in v.values()):
                flat = [e for x in v.values() for e in x]
                weighted = bool(flat) and all(isinstance(e, tuple) and len(e) == 2 and _num(e[1]) for e in flat)
                pairs = [(str(a), str(e[0] if weighted else e), e[1] if weighted else None) for a, x in v.items() for e in x]
                ids = list(dict.fromkeys([str(k) for k in v] + [b for _, b, _ in pairs]))
                if len(ids) > 40:
                    return None
                have = {(a, b) for a, b, _ in pairs}
                directed = any((b, a) not in have for a, b, _ in pairs)
                edges, seen = [], set()
                for a, b, w in pairs:
                    if not directed:
                        if (b, a) in seen and a != b:
                            continue
                        seen.add((a, b))
                    edges.append(dict(u=a, v=b, w=w, **({'dir': True} if directed else {})))
                return {'nodes': _layout(ids, positions, [(a, b) for a, b, _ in pairs]), 'edges': edges, 'h': 300}
            if isinstance(v, list) and v and all(isinstance(e, tuple) and len(e) in (2, 3) for e in v):
                verts = created.get('vertices') or created.get('V') or []
                ids = list(dict.fromkeys([str(x) for x in verts if not isinstance(x, (list, dict))] + [str(x) for e in v for x in e[:2]]))
                if len(ids) > 40:
                    return None
                return {'nodes': _layout(ids, positions, [(str(e[0]), str(e[1])) for e in v]), 'h': 300,
                        'edges': [dict(u=str(e[0]), v=str(e[1]), w=e[2] if len(e) == 3 else None) for e in v]}
    except Exception:
        return None
    return None


def with_reverse(graph, curve=34):
    """The same flow network plus, for every arc u -> v, a curved arc v -> u flagged `back`: the reverse arc of the
    residual graph. A viewer shows it only while the residual graph is on screen."""
    edges = [dict(e, dir=True) for e in graph['edges'] if not e.get('back')]
    have = {(e['u'], e['v']) for e in edges}
    back = [dict(u=e['v'], v=e['u'], w=None, dir=True, back=True, curve=curve) for e in edges
            if (e['v'], e['u']) not in have and not e.get('orig')]
    return dict(graph, edges=edges + back)


def split_graph(capacity, node_cap, positions=None, half=34):
    """The network of the vertex-capacity reduction: every vertex v becomes (v, 'in') -> (v, 'out').

    The graph holds both pictures, so a viewer can turn one into the other: the original arcs (u,'in') -> (v,'in')
    and the arcs of the split network, (v,'in') -> (v,'out') and (u,'out') -> (v,'in'). `positions` may be keyed by
    the original vertices or by the nodes of an earlier split graph (then the middle of each pair is used)."""
    import ast
    centre = {}
    for k, pos in (positions or {}).items():
        try:
            key = ast.literal_eval(k)
        except Exception:
            key = k
        if isinstance(key, tuple) and len(key) == 2 and key[1] in ('in', 'out'):
            centre.setdefault(str(key[0]), []).append(pos)
        else:
            centre.setdefault(str(key), []).append(pos)
    centre = {k: [sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)] for k, v in centre.items()}
    names = list(dict.fromkeys([str(u) for u in capacity] + [str(v) for x in capacity.values() for v in x]))
    base = _layout(names, centre, [(str(u), str(v)) for u, x in capacity.items() for v in x])
    nodes = {}
    for v in names:
        x, y = base[v]
        nodes[str((v, 'in'))] = [round(x - half), round(y)]
        nodes[str((v, 'out'))] = [round(x + half), round(y)]
    edges = [dict(u=str((str(u), 'in')), v=str((str(v), 'in')), w=_cap(c), dir=True, orig=True) for u, x in capacity.items() for v, c in x.items()]
    for v in names:
        c = (node_cap or {}).get(v)
        edges.append(dict(u=str((v, 'in')), v=str((v, 'out')), w=_cap(c) if c is not None else '\u221e', dir=True))
    for u, x in capacity.items():
        for v, c in x.items():
            edges.append(dict(u=str((str(u), 'out')), v=str((str(v), 'in')), w=_cap(c), dir=True))
    return {'nodes': nodes, 'edges': edges, 'h': 300, 'split': True}


def match_graph(left, right, edges, positions=None):
    """The flow network of a bipartite matching: S -> left -> right -> T, every arc of capacity 1."""
    left, right = [str(x) for x in left], [str(x) for x in right]
    def column(names, x):
        n = len(names)
        return {v: [x, round(150 if n == 1 else 40 + i * 220 / (n - 1))] for i, v in enumerate(names)}
    nodes = {'S': [35, 150], 'T': [545, 150]}
    nodes.update(column(left, 160))
    nodes.update(column(right, 420))
    arcs = [('S', u) for u in left] + [(str(u), str(v)) for u, v in edges] + [(v, 'T') for v in right]
    return {'nodes': nodes, 'edges': [dict(u=u, v=v, w=1, dir=True) for u, v in arcs], 'h': 300}


def _cap(c):
    return '\u221e' if c == INF_VALUE else c


INF_VALUE = float('inf')


def run_live(payload):
    """Entry point of the browser worker: JSON in, JSON out."""
    import json
    p = json.loads(payload)
    res = run(p['snippet'], p['func'], p['code'], src=p['src'], marks=None, mark_lines=p.get('mark_lines'),
              watch=p.get('watch') or [], all_locals=bool(p.get('all_locals')), max_steps=int(p.get('max_steps', 800)))
    out = {k: res.get(k) for k in ('code', 'marks', 'steps', 'out', 'error', 'truncated', 'call')}
    if res.get('error') is None and not res.get('truncated'):
        try:
            r = repr(res['result'])
        except Exception:
            r = '?'
        out['ret'] = re.sub(r' at 0x[0-9a-f]+', '', r)[:110]
    graph = None
    try:
        if p.get('gtree'):
            graph = tree_graph(res['steps'], p['gtree'])
        elif p.get('gpar'):
            keys = []
            for s in res['steps']:
                j = s['vars'].get(p['gpar'])
                if j and j['t'] == 'dict':
                    keys = j['k']
                    break
            n = len(keys)
            pos = {k: [round(60 + i * min(90, 460 / max(1, n - 1))), 150] for i, k in enumerate(keys)}
            graph = parent_graph(res['steps'], p['gpar'], pos)
        elif p.get('gheap'):
            graph = heap_graph(res['steps'], p['gheap'])
        elif p.get('gsplit'):
            made = res.get('created') or {}
            graph = split_graph(made.get('capacity') or {}, made.get('node_cap') or {}, p.get('positions'))
            if p.get('gresid'):
                graph = with_reverse(graph)
        elif p.get('gmatch'):
            made = res.get('created') or {}
            graph = match_graph(made.get('left') or [], made.get('right') or [], made.get('edges') or [])
            if p.get('gresid'):
                graph = with_reverse(graph, 16)
        elif not p.get('same_input'):
            graph = infer_graph(res.get('created') or {}, p.get('positions'))
            if graph is not None and p.get('gresid'):
                graph = with_reverse(graph)
    except Exception:
        graph = None
    out['graph'] = graph
    return json.dumps(out)
