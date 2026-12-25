#!/usr/bin/env python3
"""Give every listing a step-viewer figure with one tab per def (trace ids are the def names,
`Class.method` for methods).

Existing figures are kept as they are, with their captions and tab order. A def without a viewer is
appended to the figure that follows its listing, and a new figure is written only when there is none.
Running it twice gives the same pages.

Usage:  python3 docs/src/assets/tools/place_demos.py
"""
import json
import pathlib
import re

SRC = pathlib.Path(__file__).resolve().parents[2]
JS = SRC / 'assets' / 'js'

text = (JS / 'content.js').read_text(encoding='utf-8')
CODE = {}
for m in re.finditer(r'^(\w+): String\.raw`', text, re.M):
    s = m.end()
    CODE[m.group(1)] = text[s:text.index('`', s)]
TR = json.loads(re.search(r'window\.TRACES = (\{.*\});', (JS / 'trace-data.js').read_text(encoding='utf-8'), re.S).group(1))


def defs_of(trace):
    m = re.match(r'(?:def|class) (\w+)', trace['code'])
    if not m:
        return set()
    return {m.group(1)} | set(re.findall(r'^\s*def (\w+)', trace['code'], re.M))


def missing_ids(key, page_ids):
    """Trace ids of the defs of listing `key` that no viewer on the page shows."""
    shown = set()
    for tid in page_ids:
        if tid in TR and key in TR[tid].get('listing', []):
            shown |= defs_of(TR[tid])
    ids = []
    for d in re.findall(r'^\s*def (\w+)', CODE.get(key, ''), re.M):
        if d in shown:
            continue
        for tid, trace in TR.items():
            same_name = tid == d or tid.endswith('.' + d)
            if same_name and key in trace.get('listing', []) and tid not in ids:
                ids.append(tid)
    return ids


LISTING = re.compile(
    r'(?P<listing><figure class="listing" id="[^"]+"><pre><code data-code="(?P<key>\w+)"></code></pre>.*?</figure>)'
    r'(?P<demo>\n\n<figure class="fig trace demo" data-trace="(?P<ids>[^"]*)")?', re.S)
CAPTION = ('<figcaption><span class="caption">Chạy thử từng hàm của %s: '
           'mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>')


def main():
    for page in sorted(SRC.glob('**/*.md')):
        old = page.read_text(encoding='utf-8')
        page_ids = set()
        for value in re.findall(r'data-trace="([^"]+)"', old):
            page_ids |= set(value.split(','))

        def place(m):
            ids = missing_ids(m.group('key'), page_ids)
            if not ids:
                return m.group(0)
            if m.group('demo'):
                tabs = m.group('ids').split(',') + ids
                return m.group('listing') + '\n\n<figure class="fig trace demo" data-trace="%s"' % ','.join(tabs)
            label = re.search(r'caption-label"[^>]*>([^<]+)<', m.group('listing')).group(1)
            figure = '\n\n<figure class="fig trace demo" data-trace="%s">' % ','.join(ids)
            return m.group('listing') + figure + CAPTION % label

        new = LISTING.sub(place, old)
        if new != old:
            page.write_text(new, encoding='utf-8')
            print('updated', page.relative_to(SRC))


if __name__ == '__main__':
    main()
