"""J4 Flex page: weekly bid update without a full rebuild (Dec 14, 2026).
Med tab (JMed) = main dashboard JSlay rows, retabbed. Small tab (JSlay): tonight's bids applied to its teams, NCA list and
Champs list, likely-to-pass rerun, NCA Small odds and At-Large line rerun (same method as build_small.py), cards' bids from the main profiles.
Usage (repo root, after the main data is updated): python3 tools/jslay-size/bids_update.py data-raw/bids/varsity_bids_YYYY-MM-DD.csv"""
import json, re, sys, math, collections, subprocess, io, contextlib
import numpy as np
CSV = sys.argv[1]; J = 'jslay-size/data/'; M = 'data/'
ld = lambda d, f: json.load(open(d + f + '.json'))
sv = lambda f, o: json.dump(o, open(J + f + '.json', 'w'))
nk = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower())
# tonight's bids, with bids_csv.py's matching
src = open('tools/weekly/bids_csv.py').read().replace("CSV=sys.argv[1]", "CSV=%r" % CSV).replace("WRITE='--write' in sys.argv", "WRITE=False")
src = src.split("T=load('teams.json')")[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
POOL = list(bids.values())
RK = RANK
def apply(r, div='L4 Junior - Flex'):
    x = find(r['program'], r['team'], div, POOL)
    if not x: return False
    if RK[x['bid']] > RK.get(str(r.get('bid') or '').split(' · ')[0], 0): r['bid'] = detail(x); r['holds'] = x['bid']; return True
    return False
# ---- Small tab ----
T = ld(J, 'teams'); C = ld(J, 'competitions'); B = ld(J, 'bidfield')
for r in T['rows']:
    if r['tab'] == 'JSlay' and apply(r): r.pop('holds', None); print('team bid', r['key'], r['team'], r['bid'])
for r in C['rows']:
    if r['tab'] == 'JSlay' and apply(r): print('comp bid', r['key'], r['team'], r['bid'])
MB = {r['key'].replace('JSlay|', '', 1): r for r in ld(M, 'bidfield')['rows'] if r['tab'] == 'JSlay'}
MBE = collections.defaultdict(list)
for r in ld(M, 'bidfield')['rows']: MBE[str(r.get('ent'))].append(r)
for r in B['rows']:
    if r['tab'] != 'JSlay': continue
    x = find(r['program'], r['team'], r.get('division') or r.get('group'), POOL)
    if x and RK[x['bid']] > RK.get(r.get('holds') or '', 0):
        r['holds'] = x['bid']; r['holds_detail'] = detail(x); print('bid list', r['key'], r['team'], r['holds_detail'])
    if r['comp'] == 'NCA' and r.get('avg_2627') is None:   # a score the main lists have now
        m = next((y for y in MBE.get(str(r.get('ent')), []) if y.get('avg_2627') is not None), None)
        if m: r['avg_2627'] = m['avg_2627']; r['n_2627'] = m.get('n_2627'); r['high_2627'] = m.get('high_2627'); print('score', r['team'], m['avg_2627'])
        else:
            t = next((y for y in ld(M, 'teams')['rows'] if y['key'] == 'JSlay|' + str(r.get('ent')) and y.get('avg_2627') is not None), None)
            if t: r['avg_2627'] = t['avg_2627']; r['n_2627'] = t.get('events_2627') or 1; r['high_2627'] = t.get('high'); print('score', r['team'], t['avg_2627'])
# ---- Med tab: the main JSlay tab ----
sys.path.insert(0, 'tools/weekly'); import d2check as _d2
_D2T, _D2P = _d2.load('.')
for _k in _d2.D2_EXTRA: _D2T[_k].append('Kerri: D2 program')
D2 = {'96', '120', '126', '136', '147'}
def retab(r):
    r = dict(r); r['tab'] = 'JMed'
    if isinstance(r.get('key'), str) and r['key'].startswith('JSlay|'): r['key'] = 'JMed' + r['key'][5:]
    return r
out = dict(teams=T, competitions=C, bidfield=B)
for f in ('teams', 'competitions', 'last_season', 'bidfield', 'bids', 'bidlines'):
    o = out.get(f) or ld(J, f)
    small = [r for r in o['rows'] if r['tab'] != 'JMed']
    med = [retab(r) for r in ld(M, f)['rows'] if r['tab'] == 'JSlay'
           and str(r.get('ent') if r.get('ent') is not None else str(r['key']).split('|')[1]) not in D2
           and not (r.get('program') and _d2.team_hit(_D2T, dict(program=r['program'], team=r['team'])))]
    o['rows'] = small + med; out[f] = o
    print(f, len(small), '+', len(med))
for f in ('teams', 'competitions', 'bidfield', 'last_season'): sv(f, out[f])
# ---- likely to pass (passing.py on this page's files) ----
ps = open('tools/weekly/passing.py').read().replace("D = 'data/'", "D = %r" % J)
open('/tmp/passing_j4.py', 'w').write(ps)
print(subprocess.run(['python3', '/tmp/passing_j4.py', '--write'], capture_output=True, text=True).stdout.splitlines()[:2])
# ---- NCA Small: odds and At-Large line (build_small.py method) ----
B = ld(J, 'bidfield')['rows']; bids = out['bids']['rows']; blines = out['bidlines']['rows']
manual = [r for r in ld(J, 'manual')['rows'] if r['tab'] == 'JSlay' and r.get('es') is not None]
our_avg = float(np.mean([m['es'] for m in manual]))
SIGMA = 1.4
by = collections.defaultdict(list)   # L4 Junior Flex team averages this season, all sizes (D1)
for ln in open('data-raw/varsity_2627_raw.txt'):
    p = ln.rstrip('\n').split('|')
    if len(p) > 9 and p[1].startswith('L4 Junior - Flex') and not _d2.team_hit(_D2T, dict(program=p[4], team=p[5])):
        try: es = float(p[8])
        except ValueError: continue
        if es >= 50: by[(nk(p[4]), nk(p[5]))].append((p[0], es))
lvavg = [float(np.mean([e for _, e in {k2: v2 for k2, v2 in v}.items()])) for v in by.values()]
LVM, LVT = float(np.mean(lvavg)), float(max(np.std(lvavg), 0.8))
others = [f for f in B if f['tab'] == 'JSlay' and f['comp'] == 'NCA' and not f['ours']]
scored = [f for f in others if f['avg_2627'] is not None]; unscored = [f for f in others if f['avg_2627'] is None]
def alloc(teams):
    for t in sorted(teams, key=lambda t: -t['s'])[:3]:
        if t['h'] == 0: return t['id']   # Dec 11, 2026 rule: a Wild Card / At-Large / Partial-Paid holder can't take another At-Large
    return None
pool0 = [dict(id=f['key'], s=f['avg_2627'], h=RK.get(f['holds'], 0)) for f in scored]
def wins(s): return alloc(pool0 + [dict(id='us', s=s, h=0)]) == 'us'
line = None; setby = ''; setent = None
if len(scored) >= max(3, 0.25 * len(others)) and wins(101):
    lo, hi = 80.0, 101.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if wins(mid): hi = mid
        else: lo = mid
    line = round(hi, 2)
    w = alloc(pool0); wf = next((f for f in scored if f['key'] == w), None)
    if wf is None:   # the top 3 all hold bids today: the line is beating the 3rd-highest team
        wf = sorted(scored, key=lambda f: -f['avg_2627'])[2] if len(scored) >= 3 else None
    if wf: setby = wf['program'] + ' · ' + wf['team']; setent = wf['ent']
rng = np.random.default_rng(7); NSIM = 10000
sim = [f for f in others if not f['passing']]
mus, sds, hs = [], [], []
for f in sim:
    if f['avg_2627'] is not None: mus.append(f['avg_2627']); sds.append(SIGMA * math.sqrt(1 + 1 / max(1, f['n_2627'] or 1)))
    else: mus.append(LVM); sds.append(math.sqrt(LVT ** 2 + SIGMA ** 2))
    hs.append(RK.get(f['holds'], 0))
mus.append(our_avg); sds.append(math.sqrt((SIGMA * math.sqrt(2)) ** 2 + 1.0)); hs.append(0)
Dm = rng.normal(np.array(mus), np.array(sds), size=(NSIM, len(mus)))
won = sum(1 for s in range(NSIM) if alloc([dict(id=j, s=Dm[s, j], h=hs[j]) for j in range(len(mus))]) == len(mus) - 1)
p = round(won / NSIM, 3)
basis = ('If JSlay moved to Small. JSlay uses its TSN (Nov 21, 2026) non-Varsity average, with extra uncertainty. '
         '%d of %d Small (and size-unknown) teams on the NCA list have a 2026-27 score; the rest are drawn from this season\'s L4 Junior Flex spread.' % (len(scored), len(others)))
for b in bids:
    if b['tab'] == 'JSlay' and b['comp'] == 'NCA' and b['bid'] in ('At-Large', 'Any bid'):
        print('NCA Small', b['bid'], b['prob'], '->', p); b['prob'] = p; b['note'] = basis
    if b['tab'] == 'JSlay' and b['comp'] == 'CHAMPS':   # Champs: main JSlay numbers (by level across all L4 divisions)
        m = next(x for x in ld(M, 'bids')['rows'] if x['tab'] == 'JSlay' and x['comp'] == 'CHAMPS' and x['bid'] == b['bid'])
        b.update({k: v for k, v in m.items() if k not in ('key', 'tab', 'note')})
for b in blines:
    if b['tab'] == 'JSlay' and b['comp'] == 'NCA' and b['bid'] == 'At-Large':
        print('NCA Small line', b['line'], b.get('set_by'), '->', line, setby)
        b.update(line=line, line_without_passers=line, set_by=setby, set_by_ent=setent, our_avg=round(our_avg, 2),
                 gap=None if line is None else round(our_avg - line, 2), n_scored=len(scored), n_unscored=len(unscored),
                 n_passing=sum(1 for f in scored if f['passing']), status='ok' if line is not None else 'too few scores',
                 note='' if line is not None else 'Only %d of the %d other teams competing for this bid have a 2026-27 score, so there is no line yet.' % (len(scored), len(others)))
sv('bids', out['bids']); sv('bidlines', out['bidlines'])
# ---- race: Champs from the main JSlay race for both tabs, NCA for Med ----
R = ld(M, 'race'); rows = []
for r in R['rows']:
    if r['tab'] != 'JSlay': continue
    for t in (['JSlay', 'JMed'] if r['comp'] == 'CHAMPS' else ['JMed']):
        x = dict(r); x['tab'] = t; x['key'] = t + '|' + r['comp']; rows.append(x)
R['rows'] = rows; sv('race', R)
# ---- team cards: this season's bids from the main cards ----
MP = {str(p['key']): p for p in ld(M, 'profiles')['rows']}
P = ld(J, 'profiles'); nc = 0
def seas(p): return json.loads(p['seasons']) if isinstance(p['seasons'], str) else p['seasons']
for p in P['rows']:
    m = MP.get(str(p['key']))
    if not m: continue
    ms = {s['season']: s for s in seas(m)}; ss = seas(p); ch = False
    for s in ss:
        t = ms.get(s['season'])
        if s['season'] == '2026-27' and t:
            for k in ('bids', 'regional'):
                if t.get(k) and t.get(k) != s.get(k): s[k] = t[k]; ch = True
    if ch: p['seasons'] = json.dumps(ss) if isinstance(p['seasons'], str) else ss; nc += 1
have = {str(p['key']) for p in P['rows']}
for t in out['teams']['rows']:   # cards for teams new to the page
    e = t['key'].split('|')[1]
    if e not in have and e in MP: P['rows'].append(MP[e]); have.add(e); nc += 1
sv('profiles', P); print('cards changed', nc)
