#!/usr/bin/env python3
"""Generate assets/js/trace-data.js for the step viewer.

For every entry of SPECS the script

  1. takes the *published* Python snippet from assets/js/content.js (the CODE object),
  2. extracts one function from it,
  3. runs that function on a small example under sys.settrace, and
  4. records the values of the watched variables after each marked source line.

The viewer (assets/js/trace.js) draws one state card per recorded step next to the code. Because
the traces come from really executing the published code, the pictures cannot drift from the code.

Usage:  python3 docs/src/assets/tools/gen_traces.py
Requires Python 3.8 or later; the output is deterministic.
"""
import heapq
import json
import os
import pathlib
import re
import sys
from itertools import count

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import tracer                                   # noqa: E402  (shared with the in-browser runner)
from tracer import tree_graph, parent_graph, with_reverse      # noqa: E402
JS = HERE.parent / 'js'
INF = float('inf')

# --------------------------------------------------------------------------------------
# Example graphs. The layout (x, y) is used by the viewer to draw them.
# --------------------------------------------------------------------------------------
def edges(spec, **extra):
    return [dict(u=u, v=v, w=w, **extra) for u, v, w in spec]

GRAPHS = {
    'G10': {
        'nodes': {'A': [50, 150], 'C': [120, 55], 'B': [120, 245], 'D': [210, 150], 'J': [300, 215], 'E': [300, 85],
                  'H': [405, 160], 'I': [405, 265], 'F': [485, 60], 'G': [530, 190]},
        'edges': edges([('A', 'C', 2), ('B', 'J', 2), ('J', 'E', 2), ('C', 'D', 3), ('D', 'B', 3), ('J', 'H', 3),
                        ('A', 'D', 4), ('J', 'I', 4), ('D', 'J', 5), ('A', 'B', 5), ('F', 'G', 5), ('F', 'H', 5),
                        ('G', 'H', 6), ('E', 'F', 7), ('H', 'I', 7), ('D', 'E', 7), ('E', 'H', 8)]),
    },
    'E1': {
        'nodes': {'A': [60, 235], 'B': [60, 70], 'C': [170, 150], 'D': [300, 65], 'H': [300, 235], 'G': [430, 150]},
        'edges': [dict(u='A', v='B'), dict(u='B', v='C'), dict(u='C', v='A'), dict(u='C', v='D'), dict(u='C', v='H'),
                  dict(u='D', v='G'), dict(u='G', v='H'), dict(u='D', v='H', curve=14), dict(u='D', v='H', curve=-14)],
        'h': 300,
    },
    'TREE': {
        'nodes': {'A': [290, 40], 'B': [160, 120], 'C': [420, 120], 'D': [95, 205], 'E': [225, 205], 'G': [355, 205], 'H': [485, 205]},
        'edges': [dict(u=u, v=v) for u, v in [('A', 'B'), ('A', 'C'), ('B', 'D'), ('B', 'E'), ('C', 'G'), ('C', 'H')]],
        'h': 250,
    },
    'HEAP': {
        'nodes': {'1': [290, 40], '2': [170, 115], '3': [410, 115], '4': [110, 195], '5': [230, 195], '6': [350, 195]},
        'edges': [dict(u=u, v=v) for u, v in [('1', '2'), ('1', '3'), ('2', '4'), ('2', '5'), ('3', '6')]],
        'h': 250,
    },
    'HEAP0': {                                  # a heapq list: slot i has children 2i+1 and 2i+2
        'nodes': {'0': [290, 40], '1': [170, 115], '2': [410, 115], '3': [110, 195], '4': [230, 195], '5': [350, 195], '6': [470, 195]},
        'edges': [dict(u=u, v=v) for u, v in [('0', '1'), ('0', '2'), ('1', '3'), ('1', '4'), ('2', '5'), ('2', '6')]],
        'h': 250,
    },
    'NET': {
        'nodes': {'s': [40, 150], 'a': [170, 60], 'b': [170, 240], 'c': [345, 60], 'd': [345, 240], 't': [500, 150]},
        'edges': edges([('s', 'a', 10), ('s', 'b', 10), ('a', 'b', 2), ('a', 'c', 4), ('a', 'd', 8), ('b', 'd', 9),
                        ('c', 't', 10), ('d', 'c', 6), ('d', 't', 10)], dir=True),
        'h': 300,
    },
    'BFG': {
        'nodes': {'s': [60, 150], 't': [190, 50], 'x': [400, 50], 'y': [190, 250], 'z': [400, 250]},
        'edges': [dict(u=u, v=v, w=w, curve=c, dir=True) for u, v, w, c in
                  [('s', 't', 6, 0), ('s', 'y', 7, 0), ('t', 'x', 5, 0), ('t', 'y', 8, 0), ('t', 'z', -4, 0), ('x', 't', -2, 22),
                   ('y', 'x', -3, 0), ('y', 'z', 9, 0), ('z', 's', 2, -45), ('z', 'x', 7, 0)]],
        'h': 300,
    },
    'FWG': {
        'nodes': {'A': [60, 150], 'B': [190, 55], 'C': [340, 55], 'D': [470, 150]},
        'edges': edges([('A', 'B', 5), ('A', 'D', 10), ('B', 'C', 3), ('C', 'D', 1)], dir=True),
        'h': 210,
    },
}


def adjacency(g, weighted=False, directed=False):
    """Adjacency lists in the order used on the pages: neighbours sorted by name, then by edge index."""
    adj = {v: [] for v in g['nodes']}
    for i, e in enumerate(g['edges']):
        adj[e['u']].append((e['v'], e.get('w'), i))
        if not directed and not e.get('dir'):
            adj[e['v']].append((e['u'], e.get('w'), i))
    out = {}
    for v in sorted(adj):
        lst = sorted(adj[v], key=lambda t: (t[0], t[2]))
        out[v] = [(b, w) for b, w, _ in lst] if weighted else [b for b, _, _ in lst]
    return out


# --------------------------------------------------------------------------------------
# Published snippets
# --------------------------------------------------------------------------------------
def load_code():
    text = (JS / 'content.js').read_text(encoding='utf-8')
    code = {}
    for m in re.finditer(r'^(\w+): String\.raw`', text, re.M):
        s = m.end()
        code[m.group(1)] = text[s:text.index('`', s)]
    return code


# Code that exists only to be traced (kept out of the numbered listings).
TRACE_ONLY = {
    'pre': '''def preorder(r, order):
    if r is None: return
    order.append(r.key)
    preorder(r.left, order)
    preorder(r.right, order)''',
    'in': '''def inorder(r, order):
    if r is None: return
    inorder(r.left, order)
    order.append(r.key)
    inorder(r.right, order)''',
    'post': '''def postorder(r, order):
    if r is None: return
    postorder(r.left, order)
    postorder(r.right, order)
    order.append(r.key)''',
}

class Node:                                     # trees for the old traversal demos are built with this class
    def __init__(self, key):
        self.key = key
        self.left = self.right = None


def trace(snippet_src, func_name, call, marks, watch, frames='first', src=None):
    """Static demo: run tracer.run and return (code, marks, steps, result, captured args)."""
    func_src = tracer.function_source(snippet_src, func_name)
    res = tracer.run(snippet_src, func_name, func_src, src=src, call=None if src is not None else call,
                     marks=marks, watch=watch, capture=True)
    if res['error']:
        raise RuntimeError('%s: %s' % (func_name, res['error']))
    return func_src, res['marks'], res['steps'], res['result'], res


def build(code):
    G10, E1, TREE, NET, BFG, FWG = (GRAPHS[k] for k in ('G10', 'E1', 'TREE', 'NET', 'BFG', 'FWG'))
    GRAPHS['NETR'] = with_reverse(NET)        # the flow network plus the reverse arcs of its residual graph
    out, checks = {}, []

    def add(tid, title, graph, paint, snippet, func, marks, caps, watch, call, hide=(), expect=None, extra=None, perm=None, callstr=None, pcfg=None, tree=None, autograph=None, ret=None, src=None):
        """Register one demo. `src` is the editable input (setup lines, then one call); when it is not given it is
        written from the arguments of the call that `call` makes, and then run again to prove it reproduces the demo."""
        if src is not None:
            func_src, mk, steps, result, res = trace(snippet, func, None, marks, watch, src=src)
            shown = result
        else:
            func_src, mk, steps, result, res = trace(snippet, func, call, marks, watch)
            src = tracer.capture_src(func, res.get('args'))
            if src is None or '.' in func:
                raise RuntimeError(tid + ': give an explicit src for this demo')
            func_src2, mk2, steps2, result2, res = trace(snippet, func, None, marks, watch, src=src)
            assert steps2 == steps and mk2 == mk, tid + ': the input text does not reproduce the demo'
            shown = result2                         # what the edited input returns is what the page shows
        if tree:                                    # the graph is the union of every tree shape seen during the run
            GRAPHS[tid + '_g'] = tree_graph(steps, tree)
            graph = tid + '_g'
        if autograph:                               # edges child -> parent that ever existed in a parent dict
            GRAPHS[tid + '_g'] = parent_graph(steps, *autograph)
            graph = tid + '_g'
        if expect is not None:
            ok = expect(result)
            checks.append((tid, ok))
        keys = [k for k in code if code[k] in snippet]
        keys.sort(key=lambda k: snippet.index(code[k]))
        out[tid] = {'title': title, 'graph': graph, 'paint': paint, 'code': func_src, 'marks': mk, 'caps': caps,
                    'hide': list(hide), 'steps': steps, 'src': src, 'func': func, 'watch': list(watch),
                    'call': res['call']}
        if '\n'.join(code[k] for k in keys) == snippet:
            out[tid]['listing'] = keys
        else:
            out[tid]['snip'] = snippet               # code that is not a published listing (TRACE_ONLY)
        created = res.get('created') or {}
        r = (ret(shown, created) if callable(ret) else ret) if ret else repr(shown)
        assert ' at 0x' not in r, 'non-deterministic repr in ' + tid
        out[tid]['ret'] = r if len(r) <= 110 else r[:107] + '...'
        if tree:
            out[tid]['gtree'] = tree
        if autograph:
            out[tid]['gpar'] = autograph[0]
        for rule in (pcfg or []):
            if rule[0] == 'heap':
                out[tid]['gheap'] = rule[1]
            if rule[0] == 'heap0':
                out[tid]['gheap0'] = rule[1]
            if rule[0] == 'split':
                out[tid]['gsplit'] = True
            if rule[0] == 'resid':
                out[tid]['gresid'] = True
            if rule[0] == 'built':
                out[tid]['gmatch'] = True
        if '.' in func:
            out[tid]['indent'] = 4
        if pcfg:
            out[tid]['pcfg'] = pcfg
        if perm is not None:
            out[tid]['perm'] = perm
        if extra:
            out[tid].update(extra)

    g_adj = adjacency(G10)
    g_w = adjacency(G10, weighted=True)

    add('bfs', 'BFS từ A', 'G10', 'bfs', code['bfs'], 'bfs',
        [r'q = deque\(\[s\]\)', r'u = q\.popleft\(\)', r'q\.append\(v\)'],
        ['Khởi tạo: {s} có khoảng cách 0 và nằm trong hàng đợi.',
         'Lấy {u} ra khỏi đầu hàng đợi (FIFO).',
         'Phát hiện {v} từ {u}: ghi khoảng cách, đỉnh cha và đưa {v} vào cuối hàng đợi.'],
        ['dist', 'par', 'q', 'u', 'v', 's'],
        lambda ns: ns['bfs'](g_adj, 'A'), expect=lambda r: r[0]['G'] == 4)

    add('dfs', 'DFS từ A', 'G10', 'dfs', code['bfs'], 'dfs_iter',
        [r'u = st\.pop\(\)', r'order\.append\(u\)'],
        ['Lấy {u} từ đỉnh ngăn xếp (LIFO). Nếu {u} đã thăm thì bỏ qua.',
         'Thăm {u} lần đầu: ghi vào thứ tự duyệt, rồi đẩy các láng giềng chưa thăm.'],
        ['seen', 'order', 'st', 'u'],
        lambda ns: ns['dfs_iter'](g_adj, 'A'), expect=lambda r: len(r) == 10)

    add('dijkstra', 'Dijkstra từ A', 'G10', 'dijkstra', code['dijkstra'], 'dijkstra',
        [r'pq, tie = ', r'du, _, u = heapq\.heappop', r'par\[v\] = u'],
        ['Khởi tạo: d[{s}] = 0, mọi đỉnh khác là vô cùng; hàng đợi ưu tiên chứa (0, {s}).',
         'Lấy bản ghi nhỏ nhất ra khỏi heap: đỉnh {u} với khoảng cách {du}. Nếu {du} lớn hơn d[{u}] thì đây là bản ghi cũ và bị bỏ qua.',
         'Nới lỏng cung {u}{v}: tìm được đường ngắn hơn đến {v}, cập nhật d và đỉnh cha.'],
        ['dist', 'par', 'pq', 'u', 'du', 'v', 's'],
        lambda ns: ns['dijkstra'](g_w, 'A'), expect=lambda r: r[0]['G'] == 16)

    bf_edges = [(e['u'], e['v'], e['w']) for e in BFG['edges']]
    bf_vertices = list(BFG['nodes'])
    add('bf', 'Bellman–Ford từ s', 'BFG', 'bf', code['bf'], 'bellman_ford',
        [r'dist\[s\] = 0', r'changed = True', r'if not changed: break', r'return dist, par, neg'],
        ['Khởi tạo: d[{s}] = 0, còn lại là vô cùng.',
         'Nới lỏng cung {u}{v} (w = {w}): d[{v}] giảm, ghi {u} làm đỉnh cha.',
         'Hết một vòng qua mọi cạnh. changed = {changed}; nếu không có gì đổi thì dừng sớm.',
         'Vòng kiểm tra: neg = {neg}. Giá trị False nghĩa là không có chu trình âm đến được từ {s}.'],
        ['dist', 'par', 'changed', 'u', 'v', 'w', 'neg', 's'],
        lambda ns: ns['bellman_ford'](bf_vertices, bf_edges, 's'),
        expect=lambda r: r[0]['z'] == -2 and r[2] is False)

    fw_edges = [(e['u'], e['v'], e['w']) for e in FWG['edges']]
    add('fw', 'Floyd–Warshall', 'FWG', 'fw', code['fw'], 'floyd_warshall',
        [r'for k in V:', r'nxt\[i\]\[j\] = nxt\[i\]\[k\]', r'neg = any'],
        ['Cho phép dùng {k} làm đỉnh trung gian; ma trận d hiện tại.',
         'Cải thiện d[{i}][{j}] bằng đường đi qua {k}.',
         'Sau mọi giá trị của k: ma trận d cuối cùng. neg = {neg}.'],
        ['d', 'k', 'i', 'j', 'neg'],
        lambda ns: ns['floyd_warshall'](list(FWG['nodes']), fw_edges),
        expect=lambda r: r[0]['A']['D'] == 9 and r[2] is False)

    e1_adj = {}
    for e in E1['edges']:
        e1_adj.setdefault(e['u'], []).append(e['v'])
        e1_adj.setdefault(e['v'], []).append(e['u'])
    add('hier', 'Hierholzer từ C', 'E1', 'hier', code['euler'], '_hierholzer',
        [r'u = stack\[-1\]', r'stack\.append\(v\)', r'path\.append\(stack\.pop\(\)\)'],
        ['Xét đỉnh trên cùng của ngăn xếp: {u}.',
         'Đi theo một cạnh chưa dùng từ {u} đến {v}, xoá cạnh khỏi adj và đẩy {v}.',
         'Đỉnh trên cùng hết cạnh chưa dùng: pop và ghi vào kết quả. Kết quả được đảo ngược ở cuối.'],
        ['stack', 'path', 'u', 'v', 'adj'],
        lambda ns: ns['_hierholzer']({k: list(v) for k, v in e1_adj.items()}, 'C'),
        hide=['adj'], expect=lambda r: len(r) == 10)

    order = [3, 7, 8, 5, 6, 4, 1, 0, 2]
    fl_edges = [(E1['edges'][i]['u'], E1['edges'][i]['v']) for i in order]
    add('fleury', 'Fleury từ C', 'E1', 'fleury', code['fleury'], 'fleury',
        [r'free = \[i for i in inc', r'used\[pick\] = True', r'walk\.append\(u\)'],
        ['Tại {u}, các cạnh chưa dùng (theo chỉ số): {free}.',
         'Chọn cạnh {pick}: cạnh đầu tiên không phải cầu (nếu chỉ còn một cạnh thì bắt buộc đi) và đánh dấu nó đã dùng.',
         'Đi theo cạnh {pick} tới {u}. Đường đi hiện tại: {walk}.'],
        ['walk', 'used', 'free', 'pick', 'u'],
        lambda ns: ns['fleury'](list(E1['nodes']), fl_edges, 'C'),
        perm=order, expect=lambda r: r == list('CDHDGHCBAC'))

    add('prim', 'Prim từ A', 'G10', 'prim', code['prim'], 'prim',
        [r'w, _, u, p = heapq\.heappop', r'total \+= w', r'tree\.append\(\(p, u, w\)\)'],
        ['Lấy cạnh nhẹ nhất ra khỏi heap: đến {u} với trọng số {w}. Nếu {u} đã trong cây thì bỏ qua.',
         'Thêm {u} vào cây: seen và total được cập nhật.',
         'Ghi cạnh ({p}, {u}) vào tập cạnh của cây.'],
        ['seen', 'tree', 'total', 'pq', 'u', 'w', 'p'],
        lambda ns: ns['prim'](g_w, 'A'), expect=lambda r: r[0] == 29)

    kr_edges = [(e['u'], e['v'], e['w']) for e in G10['edges']]
    add('kruskal', 'Kruskal', 'G10', 'kruskal', code['dsu'] + '\n' + code['kruskal'], 'kruskal',
        [r'for u, v, w in sorted', r'total \+= w'],
        ['Xét cạnh ({u}, {v}) trọng số {w} theo thứ tự tăng dần. Nếu hai đầu đã cùng tập thì cạnh bị loại.',
         'union thành công: nhận cạnh vào cây, total = {total}.'],
        ['u', 'v', 'w', 'tree', 'total', 'dsu.p'],
        lambda ns: ns['kruskal'](list(G10['nodes']), kr_edges), expect=lambda r: r[0] == 29)

    cap = {}
    for e in NET['edges']:
        cap.setdefault(e['u'], {})[e['v']] = e['w']
    for bfs_mode, tid, title in ((True, 'ek', 'Edmonds–Karp (BFS)'), (False, 'ff', 'Ford–Fulkerson (DFS)')):
        add(tid, title, 'NETR', 'flow', code['flow'], 'max_flow',
            [r'if t not in par: break', r'v = par\[v\]', r'flow \+= b'],
            ['Tìm đường tăng luồng từ s đến t trong đồ thị thặng dư: par là cây tìm kiếm. Nếu t không có trong par thì dừng.',
             'Nút cổ chai: dung lượng thặng dư nhỏ nhất dọc đường là b = {b}.',
             'Đẩy {b} đơn vị dọc đường; tổng luồng là {flow}.'],
            ['par', 'b', 'flow', 'res', 't'],
            (lambda m: (lambda ns: ns['max_flow']({k: dict(v) for k, v in cap.items()}, 's', 't', m)))(bfs_mode),
            hide=['res'], expect=lambda r: r[0] == 19, extra={'cap': cap}, pcfg=[['resid', 'res']])

    def heap_call(ns):
        a = [None, 6, 7, 8, 3, 5]
        ns['sift_down'](a, 1, 5)
        return a
    add('heap', 'Heapify xuống (sift_down)', 'HEAP', 'heap', code['heap'], 'sift_down',
        [r'l, r, big = ', r'if big == i: return', r'i = big'],
        ['Tại nút {i}: con trái ở {l}, con phải ở {r}; ban đầu big = {i}.',
         'Đã so xong với hai con: phần tử lớn nhất trong ba nút nằm ở vị trí big = {big}.',
         'Đổi chỗ a[i] với a[big], rồi đi xuống vị trí mới i = {i}.'],
        ['a', 'i', 'l', 'r', 'big', 'n'], heap_call, expect=lambda r: r[1:] == [8, 7, 6, 3, 5],
        pcfg=[['heap', 'a'], ['n', 'i', 'cur']])

    def tree():
        n = {k: Node(k) for k in 'ABCDEGH'}
        n['A'].left, n['A'].right = n['B'], n['C']
        n['B'].left, n['B'].right = n['D'], n['E']
        n['C'].left, n['C'].right = n['G'], n['H']
        return n['A']

    TREE_SHAPE = "['A', ['B', ['D', None, None], ['E', None, None]], ['C', ['G', None, None], ['H', None, None]]]"
    for kind, label, func in (('pre', 'Pre-order', 'preorder'), ('in', 'In-order', 'inorder'), ('post', 'Post-order', 'postorder')):
        add(kind, label, 'TREE', 'trav', TRACE_ONLY[kind], func, [r'order\.append'],
            ['Thăm nút {r}: ghi vào kết quả. Mỗi nút được thăm đúng một lần.'], ['order', 'r'], None,
            src="root = from_shape(%s)\norder = []\n%s(root, order)" % (TREE_SHAPE, func),
            pcfg=[['n', 'order', 'fix'], ['n', 'r', 'cur']],
            ret="None (kết quả nằm trong order)", expect=lambda r: True)
    out['pre']['expect'] = 'ABDECGH'
    out['in']['expect'] = 'DBEAGCH'
    out['post']['expect'] = 'DEBGHCA'

    add('level', 'Level-order', 'TREE', 'trav', code['bst'], 'levelorder',
        [r'res\.append\(x\.key\)'],
        ['Lấy {x} ra khỏi đầu hàng đợi, ghi vào kết quả; hai con của nó (nếu có) được xếp vào cuối hàng.'], ['res', 'q', 'x'],
        None, src="root = from_shape(%s)\nlevelorder(root)" % TREE_SHAPE, expect=lambda r: r == list('ABCDEGH'),
        pcfg=[['n', 'res', 'fix'], ['n', 'x', 'cur']])
    out['level']['expect'] = 'ABCDEGH'
    from demo_specs import build_demos
    build_demos(add, code, GRAPHS, adjacency)
    return out, checks


def main():
    if os.environ.get('PYTHONHASHSEED') != '0':     # published snippets iterate over sets of strings; pin the hash seed so output is reproducible
        os.environ['PYTHONHASHSEED'] = '0'
        os.execv(sys.executable, [sys.executable] + sys.argv)
    code = load_code()
    # `bst` and `euler` define module-level names that the other snippets do not need; each trace execs only its own source.
    traces, checks = build(code)
    bad = [t for t, ok in checks if not ok]
    for tid, ok in checks:
        print(('ok   ' if ok else 'FAIL ') + tid, len(traces[tid]['steps']), 'steps')
    if bad:
        sys.exit('verification failed: ' + ', '.join(bad))
    body = ('/* Generated by assets/tools/gen_traces.py from the published snippets. Do not edit by hand. */\n'
            'window.GRAPHS = ' + json.dumps(GRAPHS, ensure_ascii=False, separators=(',', ':')) + ';\n'
            'window.TRACES = ' + json.dumps(traces, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (JS / 'trace-data.js').write_text(body, encoding='utf-8')
    print('wrote', JS / 'trace-data.js', len(body) // 1024, 'KiB')


if __name__ == '__main__':
    main()
