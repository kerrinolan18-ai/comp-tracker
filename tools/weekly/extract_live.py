"""Pulls crawl lines out of a saved browser tool result. Usage: python3 extract_live.py SAVED.json OUT.txt"""
import json, sys
x = json.load(open(sys.argv[1]))
t = x[0]['text'] if isinstance(x, list) else x
s = json.JSONDecoder().raw_decode(t)[0] if t.startswith('"') else t
lines = [l for l in s.split('\n') if l[:1].isdigit() and l.count('|') >= 9]
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(lines), 'lines')
