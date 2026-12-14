"""Weekly: refresh each team card's 2026-27 ("This season") section from the loaded results. Touches nothing else.
Run from the repo root after update.py's output is in data/: python3 tools/weekly/card27.py
Teams in our divisions use results_2627.json (same-team links already applied); other teams use an exact program+team
match in the all-level crawl (work/all_2627.txt + events_2627.txt). Bids and notes already on the card are kept."""
import json, sys, os, collections, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import seasonlib as SL
D = 'data/'
S27 = SL.Season('/home/claude/work/all_2627.txt', '/home/claude/work/events_2627.txt', '2026-27')
P = json.load(open(D+'profiles.json')); T = json.load(open(D+'teams.json'))['rows']
TABDIV = {'Y2K':'L2 Youth - Flex','J3':'L3 Junior','JSlay':'L4 Junior - Flex','C3':'L3 Senior Coed','Blush':'L1 Junior'}
RES = collections.defaultdict(list)
for r in json.load(open(D+'results_2627.json'))['rows']:
    if r.get('es') is not None and r['es'] >= 50: RES[str(r['ent'])].append(r)
ch = 0
for p in P['rows']:
    if str(p['key']) in {'0','1','2','3'}: continue
    seas = {s['season']: s for s in p['seasons']}; o = seas.get('2026-27') or {}
    rows = RES.get(str(p['key']))
    if rows:
        hi = max(rows, key=lambda r: r['best_ps'] or 0)
        s = dict(season='2026-27', program=hi['program'], team=hi['team'], division=o.get('division') or TABDIV.get(rows[0]['tab'], ''),
                 avg=round(sum(r['es'] for r in rows)/len(rows), 4), n=len(rows), high=hi['best_ps'], high_event=hi['event'], high_date=hi['date'],
                 nationals=o.get('nationals', []), yearend=[], bids=o.get('bids', []), high_video=hi.get('video', ''))
    else:
        nm = (o.get('program'), o.get('team')) if o.get('program') else next(((s.get('program'), s.get('team')) for s in p['seasons'] if s.get('program')), None)
        k = (SL.nz(nm[0]), SL.tcore(nm[1])) if nm else None
        if not k or k not in S27.IDX: continue
        s = S27.season(S27.IDX[k]); s.pop('low', None); s['bids'] = o.get('bids', []); s['nationals'] = o.get('nationals', []) or s['nationals']
    if o.get('note'): s['note'] = o['note']
    if (o.get('n'), o.get('avg')) != (s['n'], s['avg']): ch += 1
    seas['2026-27'] = s
    p['seasons'] = [seas[x] for x in ('2026-27', '2025-26') if x in seas]
json.dump(P, open(D+'profiles.json', 'w'))
print('cards with new this-season numbers:', ch)
