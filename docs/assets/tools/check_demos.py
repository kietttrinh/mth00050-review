#!/usr/bin/env python3
"""Acceptance test: every `def` shown in a published listing has a step-viewer tab on the same page.

A def is covered when a viewer on that page (data-trace="...") has a trace whose code starts with that
def, or when it is listed in NESTED below as a helper that runs inside a covered parent.
Exit status is 1 when something is missing.
"""
import json
import pathlib
import re
import sys

DOCS = pathlib.Path(__file__).resolve().parents[2]
JS = DOCS / 'assets' / 'js'

# helper defs that live inside another function (or are shown only as part of it): helper -> parent
NESTED = {}


def code_blocks():
    text = (JS / 'content.js').read_text(encoding='utf-8')
    out = {}
    for m in re.finditer(r'^(\w+): String\.raw`', text, re.M):
        s = m.end()
        out[m.group(1)] = text[s:text.index('`', s)]
    return out


def main():
    code = code_blocks()
    data = (JS / 'trace-data.js').read_text(encoding='utf-8')
    traces = json.loads(re.search(r'window\.TRACES = (\{.*\});', data, re.S).group(1))
    covers = {}
    for tid, t in traces.items():
        m = re.match(r'(?:def|class) (\w+)', t['code'])
        first = m.group(1) if m else None
        covers[tid] = {first} | set(re.findall(r'^\s*def (\w+)', t['code'], re.M)) if t.get('code') else set()
    missing, total = [], 0
    for page in sorted(DOCS.glob('**/*.html')):
        html = page.read_text(encoding='utf-8')
        ids = {i for ds in re.findall(r'data-trace="([^"]+)"', html) for i in ds.split(',')}
        have = set().union(*(covers.get(i, set()) for i in ids)) if ids else set()
        for key in re.findall(r'data-code="([^"]+)"', html):
            for d in re.findall(r'^\s*def (\w+)', code.get(key, ''), re.M):
                total += 1
                if d not in have and d not in NESTED:
                    missing.append((str(page.relative_to(DOCS)), key, d))
    for row in missing:
        print('MISSING  %-30s %-18s %s' % row)
    print('%d of %d defs have a viewer tab' % (total - len(missing), total))
    sys.exit(1 if missing else 0)


if __name__ == '__main__':
    main()
