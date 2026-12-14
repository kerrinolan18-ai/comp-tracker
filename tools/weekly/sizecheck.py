"""Weekly size check — run BEFORE update.py and show Kerri the report; change nothing until she answers (Kerri, Dec 14, 2026).

  python3 tools/weekly/sizecheck.py [crawl_file] [events_file]
  defaults: /home/claude/work/all_2627.txt, /home/claude/work/events_2627.txt (this week's merged crawl)

Part 1. Size Unknown teams that now have a 2026-27 video, so Kerri can watch it and confirm the size.
Part 2. Size callouts: every team whose Varsity division this season shows a size different from the one on the dashboard,
        a Size Unknown team whose Varsity division names a size, and a team left out as another size that competed in our size.
        Teams can be miscategorized or can change divisions, so nothing is changed until Kerri says which.
Reads data/*.json as published (run from the repo root). Writes nothing but the report (also saved to /home/claude/work/sizecheck.txt).
"""
import json, re, sys, collections, datetime as dt
CRAWL = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/all_2627.txt'
EVF = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/work/events_2627.txt'
def nz(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def tcore(t): return nz(re.split(r'~|\s-\s|\(|\[', str(t))[0])
OURSZ = {'Y2K': 'Small', 'J3': 'Small', 'JSlay': 'Medium', 'C3': 'Small', 'Blush': 'Small'}
def tab_of(div):
    d = div.strip()
    if re.match(r'L2 Youth - Flex(\s-\s(Small|Medium|Large))?$', d): return 'Y2K'
    if re.match(r'L3 Junior(\s-\s(Small|Medium|Large|XSmall))?$', d): return 'J3'
    if re.match(r'L4 Junior - Flex(\s-\s(Small|Medium|Large))?$', d): return 'JSlay'
    if re.match(r'L3 Senior Coed(\s-\s(XSmall|Small|Medium|Large))?$', d): return 'C3'
    if re.match(r'L1 Junior(\s-\s(Small|Medium|Large|XSmall))?$', d): return 'Blush'
    return None
def divsize(d):
    m = re.search(r'-\s(XSmall|Small|Medium|Large)$', d.strip()); return m and ('Small' if m.group(1) == 'XSmall' else m.group(1))

EV = {}
for ln in open(EVF):
    p = ln.rstrip('\n').split('|')
    if len(p) >= 4:
        a = (dt.datetime.fromisoformat(p[2].replace('+0000', '+00:00')) - dt.timedelta(hours=8)).date()
        b = (dt.datetime.fromisoformat(p[3].replace('+0000', '+00:00')) - dt.timedelta(hours=8)).date()
        lab = a.strftime('%b ') + str(a.day) + ('' if a == b else '-' + (str(b.day) if a.month == b.month else b.strftime('%b ') + str(b.day))) + ', ' + str(b.year)
        EV[p[0]] = (re.sub(r'^20\d\d ', '', p[1]).replace(' DI/DII', ''), lab)

T = json.load(open('data/teams.json'))['rows']; R = json.load(open('data/results_2627.json'))['rows']
C = json.load(open('data/competitions.json'))['rows']
TEAM = {(t['tab'], int(t['key'].split('|')[1])): t for t in T}
ENT = {}
for r in R: ENT[(r['tab'], nz(r['program']), nz(r['team']))] = r['ent']
for t in T: ENT.setdefault((t['tab'], nz(t['program']), nz(t['team'])), int(t['key'].split('|')[1]))
CORE = collections.defaultdict(set)
for (tab, p, tm), e in ENT.items(): CORE[(tab, p, tcore(tm))].add(e)
def ent_of(tab, prog, team):
    e = ENT.get((tab, nz(prog), nz(team)))
    if e is not None: return e
    c = CORE.get((tab, nz(prog), tcore(team)))
    return next(iter(c)) if c and len(c) == 1 else None

# crawl: this season's appearances in our five divisions
SEEN = collections.defaultdict(list)   # (tab, ent or name) -> [(size, division, event, date, video, ps)]
for ln in open(CRAWL):
    p = ln.rstrip('\n').split('|')
    if len(p) < 11: continue
    tab = tab_of(p[1])
    if not tab: continue
    e = ent_of(tab, p[4], p[5])
    k = (tab, e) if e is not None else (tab, (p[4], p[5]))
    try: ps = float(p[7])
    except ValueError: ps = 0
    ev = EV.get(p[0], ('event ' + p[0], ''))
    SEEN[k].append(dict(size=divsize(p[1]), div=p[1], event=ev[0], date=ev[1], ps=ps,
                        video=f'https://tv.varsity.com/events/{p[0]}/videos?playing={p[10]}' if p[10] else ''))

out = []
# Part 1: Size Unknown teams with a 2026-27 video
out.append('1. SIZE UNKNOWN TEAMS WITH A 2026-27 VIDEO (watch to confirm the size)')
n1 = 0
for t in sorted(T, key=lambda t: (t['tab'], t['program'], t['team'])):
    if t.get('ours') or str(t['size']).rstrip('*') != 'Unknown': continue
    k = (t['tab'], int(t['key'].split('|')[1]))
    vids = [x for x in SEEN.get(k, []) if x['video']]
    if not vids: continue
    b = max(vids, key=lambda x: x['ps']); n1 += 1
    out.append(f"   {t['tab']}: {t['program']} · {t['team']} — {b['event']} ({b['date']}), {b['div']}: {b['video']}")
if not n1: out.append('   none')

# Part 2: size callouts
out.append('')
out.append('2. SIZE CALLOUTS (Varsity division size differs from the dashboard: confirm before anything changes)')
n2 = 0
for k, xs in sorted(SEEN.items(), key=lambda kv: (kv[0][0], str(kv[0][1]))):
    tab = k[0]; sizes = sorted({x['size'] for x in xs if x['size']})
    if not sizes: continue
    t = TEAM.get(k) if isinstance(k[1], int) else None
    listed = str(t['size']).rstrip('*') if t else None
    name = f"{t['program']} · {t['team']}" if t else (' · '.join(k[1]) if not isinstance(k[1], int) else f'ent {k[1]}')
    where = '; '.join(sorted({f"{x['event']} ({x['date']}) as {x['div']}" for x in xs if x['size']}))
    if t and listed not in ('Unknown', None) and any(s != listed for s in sizes):
        out.append(f"   {tab}: {name} is listed {listed}, but competed {'/'.join(sizes)}: {where}"); n2 += 1
    elif t and listed == 'Unknown':
        out.append(f"   {tab}: {name} is Size Unknown; Varsity shows {'/'.join(sizes)}: {where}"); n2 += 1
    elif not t and isinstance(k[1], int) and OURSZ[tab] in sizes:   # known to the dashboard but left out (another size or D2)
        out.append(f"   {tab}: {name} was left out of {tab}'s list as another size, but competed {OURSZ[tab]}: {where}"); n2 += 1
if not n2: out.append('   none')
txt = '\n'.join(out); print(txt); open('/home/claude/work/sizecheck.txt', 'w').write(txt + '\n')
