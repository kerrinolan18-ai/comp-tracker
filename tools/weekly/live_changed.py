"""Exit 0 (and print a one-line summary) when NEW live.json differs from OLD apart from timestamps; exit 1 otherwise.
Usage: python3 live_changed.py OLD.json NEW.json"""
import json, sys
def strip(x):
    if isinstance(x, dict): return {k: strip(v) for k, v in x.items() if k != 'updated'}
    if isinstance(x, list): return [strip(v) for v in x]
    return x
try: old = strip(json.load(open(sys.argv[1])))
except Exception: old = None
new = json.load(open(sys.argv[2]))
if old == strip(new): print('no change'); sys.exit(1)
print('; '.join('%s %s%s' % (r['tab'], {'predicted': 'waiting', 'day1': 'Day 1', 'final': 'final'}[r['status']], (' (' + str(r['place']) + ')') if r.get('place') else '') for r in new['rows']))
