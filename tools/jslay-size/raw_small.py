"""L4 Junior Flex 2026-27 results (all sizes) from the saved Varsity crawl (data-raw/varsity_2627_raw.txt, through Dec 6, 2026),
in the dashboard's results_2627 row format, with team ids matched to the main dashboard / earlier research data.
Writes /home/claude/build/res_l4jf.json"""
import json, re, collections, datetime as dt
R = '/home/claude/comp-tracker/data-raw/'
D = '/home/claude/comp-tracker/data/'
OLD = '/home/claude/build/data_dec5/'
def nz(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def tcore(t): return nz(re.split(r'~|\s-\s|\(', str(t))[0])
EV = {}
for ln in open(R + 'events_2627.txt'):
    eid, title, s, e, loc = (ln.rstrip('\n').split('|') + [''] * 5)[:5]
    ld = lambda x: (dt.datetime.fromisoformat(x.replace('+0000', '+00:00')) - dt.timedelta(hours=8)).date()
    try: a, b = ld(s), ld(e)
    except Exception: a = b = None
    lab = (a.strftime('%b ') + str(a.day) + ('' if a == b else '-' + (str(b.day) if a.month == b.month else b.strftime('%b ') + str(b.day))) + ', ' + str(b.year)) if a else ''
    EV[eid] = dict(title=re.sub(r'\s+DI/DII$', '', title), label=lab, end=b)
BAD = re.compile(r'Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|\bL\d\.\d\b')
TE = collections.OrderedDict(); seen = set()
for ln in open(R + 'varsity_2627_raw.txt'):
    if ln in seen: continue
    seen.add(ln); p = ln.rstrip('\n').split('|')
    if len(p) < 12 or BAD.search(p[1]) or not re.match(r'L4 Junior - Flex(\s-\s(XSmall|Small|Medium|Large))?$', p[1].strip()): continue
    try: ps = float(p[7]); es = float(p[8]); ded = float(p[6] or 0)
    except ValueError: continue
    r = dict(eid=p[0], div=p[1].strip(), rnd=p[2], rank=int(p[3]) if p[3].isdigit() else None, prog=p[4], team=p[5], ded=ded, ps=ps, es=es, vid=p[10], title=p[11])
    TE.setdefault((p[0], nz(p[4]), nz(p[5])), []).append(r)
# team ids: main dashboard, earlier research, profiles
ENT = {}
def put(prog, team, e):
    if e is None or str(e) == '': return
    ENT.setdefault((nz(prog), nz(team)), str(e))
for f in (D, OLD):
    for x in json.load(open(f + 'results_2627.json'))['rows']: put(x['program'], x['team'], x['ent'])
    for x in json.load(open(f + 'teams.json'))['rows']: put(x['program'], x['team'], str(x['key']).split('|')[1])
    for x in json.load(open(f + 'competitions.json'))['rows']: put(x['program'], x['team'], x.get('ent'))
for p in json.load(open(D + 'profiles.json'))['rows']:
    for s in p['seasons']: put(s['program'], s['team'], p['key'])
nid = [0]
def ent_for(prog, team):
    k = (nz(prog), nz(team))
    if k in ENT: return ENT[k]
    for (p, t), e in ENT.items():   # same team, program starts the same
        if t == k[1] and p[:8] == k[0][:8]: ENT[k] = e; return e
    nid[0] += 1; ENT[k] = 'w%d' % nid[0]; return ENT[k]
PRI = {'Finals': 5, 'Day 2': 4, 'Semi-Finals': 3, 'Day 1': 2, 'Prelims': 1, 'Wild Card': 0}
def fmt(x): return ('%.4f' % x).rstrip('0').rstrip('.')
def size_of(d):
    m = re.search(r'-\s(XSmall|Small|Medium|Large)$', d); return m and ('Small' if m.group(1) == 'XSmall' else m.group(1))
out = []
for (eid, p, t), recs in TE.items():
    recs = sorted(recs, key=lambda r: PRI.get(r['rnd'], 0)); last = recs[-1]; best = max(recs, key=lambda r: r['ps'])
    if last['es'] < 50: continue
    ev = EV.get(eid, {}); ent = ent_for(last['prog'], last['team'])
    rd = [dict(round=r['rnd'], rank=r['rank'], ps=r['ps'], ded=r['ded']) for r in recs]
    rstr = '; '.join(f"{r['rnd']}: {fmt(r['ps'])}" + (f" (−{fmt(r['ded'])})" if r['ded'] else '') for r in sorted(recs, key=lambda r: -PRI.get(r['rnd'], 0)))
    m = re.search(r'\b([ABC])\s+(Finals|Prelims|Semi-Finals|Day 1|Day 2)$', last['title'] or ''); brk = m.group(1) if m else ''
    vid = f"https://tv.varsity.com/events/{eid}/videos?playing={best['vid']}" if best['vid'] else ''
    out.append(dict(key=f"JSlay|{ent}|{ev.get('title','')}", tab='JSlay', ent=int(ent) if ent.isdigit() else ent, event=ev.get('title', ''), date=ev.get('label', ''),
        program=last['prog'], team=last['team'], rank=last['rank'], es=last['es'], best_ps=best['ps'], rounds=rstr, video=vid, rd=rd, brk=brk,
        division=last['div'], div_size=size_of(last['div']), eid=eid))
json.dump(dict(rows=out), open('/home/claude/build/res_l4jf.json', 'w'))
print('L4 JF team-events', len(out), 'teams', len({r['ent'] for r in out}), 'new ids', nid[0])
print(collections.Counter(r['div_size'] for r in out))
for r in sorted(out, key=lambda r: r['date']):
    if r['date'] >= 'Dec': print(r['date'], r['event'][:40], '|', r['program'], r['team'], r['es'], r['division'])
