#!/usr/bin/env python3
"""Check that every published demo can be re-run from its editable text and gives the same steps.

For each trace in trace-data.js this runs tracer.run_live() the way the page does
  1. unchanged code, unchanged input     -> must reproduce the stored steps exactly;
  2. edited code (a comment added)        -> must run and produce at least one step;
  3. a broken input and a broken function -> must report an error instead of raising.
Exit status 1 on any mismatch.
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import tracer  # noqa: E402

JS = HERE.parent / 'js'


# Inputs on which a demo returns before its last marked line: the page must still show steps.
FAILING_INPUT = {
    'is_cycle_graph': "adj = {'A': ['B'], 'B': ['A']}\nis_cycle_graph(adj)",
    'is_complete': "adj = {'A': ['B'], 'B': ['A'], 'C': []}\nis_complete(adj)",
    'is_complete_bipartite': "adj = {'A': ['B', 'C'], 'B': ['A', 'C'], 'C': ['A', 'B']}\nis_complete_bipartite(adj)",
    'hamilton_cycle': "graph = {'A': ['B'], 'B': ['A', 'C'], 'C': ['B']}\nstart = 'A'\nhamilton_cycle(graph, start)",
    'euler_path': "graph = {'A': ['B', 'C', 'D'], 'B': ['A'], 'C': ['A'], 'D': ['A']}\neuler_path(graph)",
}


def listing_text(t, code):
    return t['snip'] if 'snip' in t else '\n'.join(code[k] for k in t['listing'])


def main():
    text = (JS / 'content.js').read_text(encoding='utf-8')
    code = {}
    for m in re.finditer(r'^(\w+): String\.raw`', text, re.M):
        s = m.end()
        code[m.group(1)] = text[s:text.index('`', s)]
    data = (JS / 'trace-data.js').read_text(encoding='utf-8')
    traces = json.loads(re.search(r'window\.TRACES = (\{.*\});', data, re.S).group(1))
    bad = 0
    for tid, t in traces.items():
        snippet = listing_text(t, code)
        base = dict(snippet=snippet, func=t['func'], code=t['code'], src=t['src'], watch=t['watch'],
                    mark_lines={m['line']: m['mark'] for m in t['marks']}, same_input=True,
                    gtree=t.get('gtree'), gpar=t.get('gpar'))
        r = json.loads(tracer.run_live(json.dumps(base)))
        problems = []
        if r['error'] or r['truncated']:
            problems.append('error %r' % (r['error'],))
        elif r['steps'] != t['steps']:
            problems.append('steps differ (%d vs %d)' % (len(r['steps']), len(t['steps'])))
        elif r['marks'] != t['marks']:
            problems.append('marks differ')
        edited = dict(base, code=t['code'].replace('\n', '  # edited\n', 1) if '\n' in t['code'] else t['code'] + '  # edited',
                      mark_lines=None, all_locals=True)
        e = json.loads(tracer.run_live(json.dumps(edited)))
        if e['error'] or not e['steps']:
            problems.append('edited run failed: %r' % (e['error'],))
        # a new input that makes the function stop early must still give at least one step, and a verdict
        if tid in FAILING_INPUT:
            f = json.loads(tracer.run_live(json.dumps(dict(base, src=FAILING_INPUT[tid], same_input=False))))
            if f['error'] or not f['steps']:
                problems.append('failing input gives no steps: %r' % (f['error'],))
            elif '_ret' in t['watch'] and '_ret' not in f['steps'][-1]['vars']:
                problems.append('failing input: the last step has no result')
        b1 = json.loads(tracer.run_live(json.dumps(dict(base, src='this is not python (', same_input=False))))
        b2 = json.loads(tracer.run_live(json.dumps(dict(base, code='def broken(:\n  pass', mark_lines=None))))
        if not b1['error'] or not b2['error']:
            problems.append('errors not reported')
        print(('FAIL ' if problems else 'ok   ') + tid, '; '.join(problems))
        bad += bool(problems)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
