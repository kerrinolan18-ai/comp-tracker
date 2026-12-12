"""Pulls crawl lines out of a saved browser tool result.
Usage: python3 extract_live.py SAVED.json RAW.txt [EVENTS.txt]"""
import json, sys
x = json.load(open(sys.argv[1]))
t = x[0]['text'] if isinstance(x, list) else x
s = json.JSONDecoder().raw_decode(t)[0] if t.startswith('"') else t
res, ev, pdf, part = [], [], [], None
for l in s.split('\n'):
    if l.startswith('##'): part = l; continue
    if not l[:1].isdigit(): continue
    if part == '##EVENTS': ev.append(l)
    elif part == '##PDFS': pdf.append(l)
    elif l.count('|') >= 9: res.append(l)
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(res) + '\n')
import os
open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])), 'pdfs.txt'), 'w', encoding='utf-8').write('\n'.join(pdf) + '\n')   # scoring PDFs, read by live.py
if len(sys.argv) > 3: open(sys.argv[3], 'w', encoding='utf-8').write('\n'.join(ev) + '\n')
print(len(res), 'result lines,', len(ev), 'events,', len(pdf), 'scoring PDFs')
