"""Test weekends only: picks one two-day event and stand-in team per tab from posted Day 1 results, and keeps earlier picks.
Usage: python3 pick_test.py RAW.txt EVENTS.txt test/config.json
  EVENTS: lines eid|title|start|end (from listEvents)
A stand-in is the team in 2nd place after Day 1 in a division like ours, preferring a competition no other tab uses, then 3+ teams; 2-team divisions count when nothing bigger has posted (Dec 12, 2026)."""
import json, re, sys, collections, os, datetime
RAW, EV, CFG = sys.argv[1:4]
DIV = {'Y2K': r'^L2 Youth - Flex( - Small)?$', 'J3': r'^L3 Junior( - Small)?$', 'JSlay': r'^L4 Junior - Flex( - Medium)?$', 'C3': r'^L3 Senior Coed( - Small)?$', 'Blush': r'^L1 Junior( - Small)?$'}
POOL = {'Y2K': 'youth', 'J3': 'summit', 'JSlay': 'summit', 'C3': 'summit', 'Blush': 'summit'}
cfg = json.load(open(CFG)) if os.path.exists(CFG) else {'entries': []}
have = {e['tab'] for e in cfg['entries']}
titles = {}
for ln in open(EV, encoding='utf-8'):
    p = ln.rstrip('\n').split('|')
    if len(p) >= 4:
        def pt(x):
            try: return datetime.datetime.fromisoformat(x.replace('+0000', '+00:00')) - datetime.timedelta(hours=8)
            except ValueError: return None
        a, b = pt(p[2]), pt(p[3])
        lab = (a.strftime('%b ') + str(a.day) + ('-' + str(b.day) if b and b.day != a.day else '') + a.strftime(', %Y')) if a else ''
        titles[p[0]] = (p[1], lab)
d1 = collections.defaultdict(list)
for ln in open(RAW, encoding='utf-8'):
    p = ln.rstrip('\n').split('|')
    if len(p) < 9 or p[2] not in ('Round 1', 'Day 1', 'Prelims', 'Semi-Finals'): continue
    try: d1[(p[0], p[1])].append((float(p[7]), p[4], p[5]))
    except ValueError: pass
for tab, rx in DIV.items():
    if tab in have: continue
    # spread our tabs across different competitions where possible (Kerri, Dec 12, 2026: test several teams at different events the same weekend)
    used = {e['eid'] for e in cfg['entries']}
    best = None
    for (eid, div), teams in d1.items():
        if not re.match(rx, div) or len(teams) < 2: continue
        cand = (eid not in used, len(teams) >= 3, len(teams))   # a different event first, then 3+ teams, then the biggest field
        if best is None or cand > best[3]: best = (eid, div, teams, cand)
    if not best: continue
    eid, div, teams, _ = best
    teams.sort(reverse=True); ps, prog, team = teams[1]   # 2nd after Day 1
    t, lab = titles.get(eid, ('Varsity event ' + eid, ''))
    cfg['entries'].append(dict(tab=tab, comp='CHAMPS', eid=eid, event=re.sub(r'^20\d\d ', '', t), dates=lab,
                               program=prog, team=team, bids=POOL[tab], field='posted', test=True))
    print('picked', tab, eid, div, prog, team)
json.dump(cfg, open(CFG, 'w'), indent=1)
print('test entries:', [(e['tab'], e['team']) for e in cfg['entries']])
