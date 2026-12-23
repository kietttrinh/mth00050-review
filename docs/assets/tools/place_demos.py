#!/usr/bin/env python3
"""Insert one step-viewer figure after every listing whose defs lack a viewer on the page.

The figure lists one tab per def (trace ids are the def names, `Class.method` for methods).
Running it twice gives the same pages: earlier demo figures are removed first.

Usage:  python3 docs/assets/tools/place_demos.py
"""
import json
import pathlib
import re

DOCS = pathlib.Path(__file__).resolve().parents[2]
JS = DOCS / 'assets' / 'js'

text = (JS / 'content.js').read_text(encoding='utf-8')
CODE = {}
for m in re.finditer(r'^(\w+): String\.raw`', text, re.M):
    s = m.end()
    CODE[m.group(1)] = text[s:text.index('`', s)]
TR = json.loads(re.search(r'window\.TRACES = (\{.*\});', (JS / 'trace-data.js').read_text(encoding='utf-8'), re.S).group(1))


def defs_of(trace):
    m = re.match(r'(?:def|class) (\w+)', trace['code'])
    return {m.group(1)} | set(re.findall(r'^\s*def (\w+)', trace['code'], re.M)) if m else set()


DEMO = re.compile(r'\n<figure class="fig trace demo"[^>]*>.*?</figure>', re.S)

for page in sorted(DOCS.glob('**/*.html')):
    html = page.read_text(encoding='utf-8')
    if 'data-code=' not in html:
        continue
    html = DEMO.sub('', html)
    page_ids = {i for ds in re.findall(r'data-trace="([^"]+)"', html) for i in ds.split(',')}
    covered = set().union(*(defs_of(TR[i]) for i in page_ids if i in TR)) if page_ids else set()
    out, pos = [], 0
    for m in re.finditer(r'<figure class="listing" id="(listing-[\d-]+)"><pre><code data-code="(\w+)"></code></pre>.*?</figure>', html, re.S):
        defs = re.findall(r'^\s*def (\w+)', CODE.get(m.group(2), ''), re.M)
        ids = []
        for d in defs:
            if d in covered:
                continue
            tid = next((t for t in TR if t == d or t.endswith('.' + d)), None)
            if tid and tid not in ids and tid not in page_ids:
                ids.append(tid)
        out.append(html[pos:m.end()])
        pos = m.end()
        if ids:
            label = re.search(r'caption-label"[^>]*>([^<]+)<', m.group(0)).group(1)
            out.append('\n<figure class="fig trace demo" data-trace="%s"><figcaption><span class="caption">Chạy thử từng hàm của %s: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>'
                       % (','.join(ids), label))
    out.append(html[pos:])
    new = ''.join(out)
    if new != page.read_text(encoding='utf-8'):
        page.write_text(new, encoding='utf-8')
        print('updated', page.relative_to(DOCS))
