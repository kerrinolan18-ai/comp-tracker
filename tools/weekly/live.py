"""Live comp-weekend update: turns one Varsity event's posted results into data/live.json.

Usage: python3 live.py CONFIG.json RAW.txt DATA_DIR OUT.json
  CONFIG: {"entries": [{"tab","comp","eid","event","dates","program","team","bids": "summit"|"youth"|"none",
           "field": "bidfield"|"posted", "test": false}]}
          program/team = the team treated as ours (our San Marcos team; a stand-in on the test page).
  RAW:    crawl.js lines for the event(s): eid|division|round|rank|program|team|ded|ps|es|raw|video|title
  DATA_DIR: the published data/ folder (competitions.json, bidfield.json, bidinfo.json)

Day 2 model (2025-26 Varsity two-day events, L2-L4, 2,279 team pairs; 47 of 50 events weighted 25% Day 1 / 75% Day 2):
  Day 2 performance score = Day 1 + 0.24 + 1.05 x Day 1 deductions, give or take 1.17 (one standard deviation).
"""
import json, re, sys, ast, collections, datetime
import numpy as np
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import race_lib as RL

CFG, RAW, DATA, OUT = sys.argv[1:5]
NSIM = 10000
W1 = 0.25                      # Day 1 share of the event score
D2_BASE, D2_DED, D2_SD = 0.24, 1.05, 1.17
DAY1 = ('Round 1', 'Day 1', 'Prelims', 'Semi-Finals')
DAY2 = ('Round 2', 'Day 2', 'Finals')
RANK = {'': 0, None: 0, 'Wild Card': 1, 'At-Large': 2, 'Partial-Paid': 3, 'Partial Paid': 3, 'Full Paid': 4, 'Paid': 4}
BAD = re.compile(r'Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|Show Cheer|Varsity|Junior High|\bL[123]\.\d\b|Dance|Pom|Hip Hop|Jazz|Lyrical')
rng = np.random.default_rng(20261219)

def nz(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def ncore(t): return nz(re.split(r'\(', str(t))[0])
def level(d):
    m = re.match(r'L(\d(?:\.\d)?)', str(d).strip()); return 'L' + m.group(1) if m else None
def jl(f):
    try:
        x = json.load(open(DATA + '/' + f)); return x['rows'] if isinstance(x, dict) else x
    except Exception: return []

# bid allocation rules, taken unchanged from bid_odds.py
src = open(__file__.replace('live.py', 'bid_odds.py')).read()
ns = {'RANK': RANK}
for node in ast.parse(src).body:
    if isinstance(node, ast.FunctionDef) and node.name.startswith('alloc_'):
        exec(compile(ast.Module([node], []), 'bid_odds.py', 'exec'), ns)
ALLOC = {('CHAMPS', 'summit'): ns['alloc_summit_gn'], ('CHAMPS', 'youth'): ns['alloc_youth_gn'],
         ('NCA', 'summit'): ns['alloc_nationals_div'], ('NCA', 'youth'): ns['alloc_nationals_div']}

cfg = json.load(open(CFG))
# an entry with no event id takes the first event pulled (events.txt beside RAW): Champs' id isn't known until Varsity lists it
try:
    import os as _os
    _ev = [l.split('|')[0] for l in open(_os.path.join(_os.path.dirname(_os.path.abspath(RAW)), 'events.txt'), encoding='utf-8') if l[:1].isdigit()]
except OSError: _ev = []
for _e in cfg['entries']:
    if not str(_e.get('eid') or '') and _ev: _e['eid'] = _ev[0]
# scoring PDF per division, written beside RAW by extract_live.py (eid|division|url)
PDFS = {}
try:
    import os
    for ln in open(os.path.join(os.path.dirname(os.path.abspath(RAW)), 'pdfs.txt'), encoding='utf-8'):
        q = ln.rstrip('\n').split('|', 2)
        if len(q) == 3 and q[2].startswith('https://'): PDFS[(q[0], q[1])] = q[2]
except OSError: pass
COMP = jl('competitions.json'); BF = jl('bidfield.json'); BI = jl('bidinfo.json')
# Bids already held, nationwide (Kerri, Dec 15, 2026): Varsity's awarded-bid CSV (newest file in data-raw/bids, refreshed each Monday),
# D1 The Summit for Summit races and The Youth Summit for Youth races. Adds to the holds on our own bid lists (bidfield.json).
# A holder can only upgrade: Wild Card and At-Large can't take an At-Large (alloc_* in bid_odds.py give At-Large only to h < 1).
VHOLD = {'summit': {}, 'youth': {}}
try:
    import csv as _csv, glob as _glob, os as _os
    # each weekly file holds that week's reveals only, so read them all; count a bid only if revealed before the event started
    _start = None
    try:
        for _l in open(_os.path.join(_os.path.dirname(_os.path.abspath(RAW)), 'events.txt'), encoding='utf-8'):
            _p = _l.split('|')
            if len(_p) > 2 and _p[2][:10]: _d = datetime.date.fromisoformat(_p[2][:10]); _start = _d if _start is None or _d < _start else _start
    except (OSError, ValueError): pass
    if _start is None: _start = datetime.date.today()
    def _rdate(x):
        x = str(x or '').strip()
        try: return datetime.date.fromisoformat(x[:10])
        except ValueError:
            try: m, d, y = x.split('/'); return datetime.date(int(y), int(m), int(d))
            except ValueError: return None
    _TIER = {'the summit': 'summit', 'summit youth championship': 'youth', 'the youth summit': 'youth'}
    _BT = {'wildcard': 1, 'atlarge': 2, 'partialpaid': 3, 'paid': 4, 'fullpaid': 4}
    for _f in sorted(_glob.glob(_os.path.join(DATA, '..', 'data-raw', 'bids', 'varsity_bids_*.csv'))):
        for _r in _csv.DictReader(open(_f, encoding='utf-8-sig')):
            _pool = _TIER.get(str(_r.get('summit_tier') or '').strip().lower()); _h = _BT.get(nz(_r.get('bid_type'))); _d = _rdate(_r.get('reveal_date'))
            if not _pool or not _h or (_d and _d >= _start): continue
            _k = (nz(_r.get('program_name')), ncore(_r.get('team_name')))
            VHOLD[_pool][_k] = max(VHOLD[_pool].get(_k, 0), _h)
except Exception as _x:
    print('nationwide bid list not read:', _x)

# team cards: profiles.json key by program + team (any season). Teams with no card get a "live:" key and a short card built from this weekend's scores.
PIDX = {}
for _r in jl('profiles.json'):
    _ss = _r.get('seasons')
    if isinstance(_ss, str):
        try: _ss = json.loads(_ss)
        except ValueError: _ss = []
    for _x in _ss or []:
        PIDX.setdefault((nz(_x.get('program')), ncore(_x.get('team'))), str(_r['key']))
def card_key(tab, program, team):
    return PIDX.get((nz(program), ncore(team))) or 'live:%s|%s|%s' % (tab, program, team)

# ---- posted results ----
res = collections.defaultdict(dict)        # (eid, division, nprog, nteam) -> {'d1':..., 'd2':..., 'single':...}
meta = {}
for ln in open(RAW, encoding='utf-8'):
    p = ln.rstrip('\n').split('|')
    if len(p) < 10: continue
    eid, div, rnd, rk, prog, team, ded, ps, es = p[:9]
    vid = p[10] if len(p) > 10 else ''
    if BAD.search(div): continue
    try: ps = float(ps)
    except ValueError: continue
    try: ded = float(ded or 0)
    except ValueError: ded = 0.0
    try: es = float(es)
    except ValueError: es = None
    k = (eid, div, nz(prog), ncore(team))
    meta[k] = (prog, team)
    slot = 'd1' if rnd in DAY1 else ('d2' if rnd in DAY2 else 'other')
    try: raw = float(p[9])
    except (ValueError, IndexError): raw = None
    res[k][slot] = dict(ps=ps, ded=ded, es=es, raw=raw, rank=int(rk) if rk.isdigit() else None, round=rnd,
                        video=('https://tv.varsity.com/events/%s/videos?playing=%s' % (eid, vid)) if vid else '')

def two_day(eid, div):
    """True when the division has a Day 1 round at this event."""
    return any(k[0] == eid and k[1] == div and 'd1' in v for k, v in res.items())

def team_state(k):
    r = res[k]; out = dict(program=meta[k][0], team=meta[k][1])
    if two_day(k[0], k[1]):
        if 'd1' in r: out['d1'] = r['d1']
        if 'd2' in r: out['d2'] = r['d2']
        if 'd1' in r and 'd2' in r:
            es = r['d2']['es']
            out['final'] = es if es and es >= 50 else round(W1 * r['d1']['ps'] + (1 - W1) * r['d2']['ps'], 4)
        elif 'd1' in r:
            out['partial'] = r['d1']['ps']
        if 'd1' in r and 'd2' not in r:   # shown beside the Day 1 score; not used in any ranking (Kerri, Dec 12, 2026)
            out['typical'] = round(min(r['d1']['ps'] + D2_BASE + D2_DED * r['d1']['ded'], 100.0), 2)
        out['w1'] = W1
    else:
        one = r.get('d2') or r.get('other')
        if one: out['d2'] = one; out['final'] = one['es'] if one['es'] and one['es'] >= 50 else one['ps']
    best = max([x for x in (r.get('d1'), r.get('d2'), r.get('other')) if x], key=lambda x: x['ps'], default=None)
    out['video'] = best['video'] if best else ''
    return out

def day2_draw(d1, n):
    mu = d1['ps'] + D2_BASE + D2_DED * d1['ded']
    return np.minimum(rng.normal(mu, D2_SD, n), 100.0)

def place_targets(us, others, n_us_rank):
    """Day 2 scores our team needs for each finishing place, given everyone's Day 1."""
    fins = []
    for o in others:
        if 'final' in o: fins.append(np.full(NSIM, o['final']))
        elif 'd1' in o: fins.append(W1 * o['d1']['ps'] + (1 - W1) * day2_draw(o['d1'], NSIM))
        elif o.get('proj') is not None: fins.append(rng.normal(o['proj'], o.get('sd') or 1.4, NSIM))
    if not fins: return dict(n=1, place_now=1, items=[])
    F = np.sort(np.vstack(fins), axis=0)            # each column one simulated finish, others sorted low to high
    n = len(fins) + 1
    d1 = us['d1']['ps']
    def need(k, p):
        # we finish k-th or better when fewer than k teams end above us: our score beats the (n-k)th highest other
        if k > n - 1: return None
        bar = F[len(fins) - k, :]                    # k-th highest other team's final in each simulation
        req = (np.quantile(bar, p) - W1 * d1) / (1 - W1) + 1e-6
        return float(req)
    typ = d1 + D2_BASE + D2_DED * us['d1']['ded']
    items = []
    for k in range(1, min(3, n - 1) + 1):
        if n_us_rank and k == n_us_rank: goal = 'Hold ' + ordn(k)
        elif n_us_rank and k < n_us_rank: goal = 'Move up to ' + ordn(k)
        else: goal = 'Stay in the top ' + str(k) if k > 1 else 'Win'
        items.append(dict(place=k, goal=goal, even=rnd2(need(k, .5)), likely=rnd2(need(k, .8))))
    if n_us_rank and 3 < n_us_rank < n:
        items.append(dict(place=n_us_rank, goal='Hold ' + ordn(n_us_rank), even=rnd2(need(n_us_rank, .5)), likely=rnd2(need(n_us_rank, .8))))
    return dict(n=n, place_now=n_us_rank, typical=round(typ, 2), items=items)

def rnd2(x): return None if x is None else round(x, 2)
def ordn(n): return '%d%s' % (n, 'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th'))

def find_us(e):
    for k in res:
        if k[0] == str(e['eid']) and k[2] == nz(e['program']) and k[3] == ncore(e['team']): return k
    return None

def bid_live(e, us_k):
    """Re-run bid chances with posted scores: finals fixed, Day 1 teams get a simulated Day 2, teams not posted yet use their season average."""
    pool = e.get('bids', 'none')
    if pool == 'none': return None
    alloc = ALLOC.get((e['comp'] if e['comp'] in ('CHAMPS', 'NCA') else 'CHAMPS', pool))
    youth = pool == 'youth'
    def eligible(div):
        if BAD.search(div) or ' D2' in div: return False
        lv = level(div)
        if not lv: return False
        if youth: return 'Youth' in div and lv in ('L1', 'L2', 'L3', 'L4', 'L5')
        if 'Youth' in div: return False
        if lv == 'L6' and 'Junior' not in div: return False   # only L6 Junior goes to The Summit
        return 'Open' not in div or 'Senior Open' in div
    holds = {}
    for r in BF:
        if r.get('holds'): holds[(nz(r['program']), ncore(r['team']))] = max(holds.get((nz(r['program']), ncore(r['team'])), 0), RANK.get(r['holds'], 0))
    for _k, _h in VHOLD.get(pool, {}).items(): holds[_k] = max(holds.get(_k, 0), _h)
    field = []
    seen = set()
    bfp = {(nz(r['program']), ncore(r['team'])): r for r in BF if r['tab'] == e['tab'] and r['comp'] == e['comp']}
    for k in res:
        if k[0] != str(e['eid']) or not eligible(k[1]): continue
        st = team_state(k)
        if 'final' not in st and 'd1' not in st: continue
        seen.add((k[2], k[3]))
        pk, pr, pre = pass_info(bfp.get((k[2], k[3])))
        field.append(dict(id='|'.join(k[1:]), ours=(k == us_k), lv=level(k[1]), h=holds.get((k[2], k[3]), 0), st=st, program=st['program'], team=st['team'], division=k[1], pk=pk, pr=pr, preason=pre))
    unposted = 0
    if e.get('field') == 'bidfield':
        for r in BF:
            if r['tab'] != e['tab'] or r['comp'] != e['comp']: continue
            if (nz(r['program']), ncore(r['team'])) in seen: continue
            pk, pr, pre = pass_info(r)
            if pk not in ('program', 'lastyear'): unposted += 1
            avg = r.get('avg_2627')
            field.append(dict(id=r['key'], ours=bool(r.get('ours')), lv=r.get('group') or level(r['division']), h=max(RANK.get(r.get('holds') or '', 0), holds.get((nz(r['program']), ncore(r['team'])), 0)),
                              st=dict(proj=avg, sd=1.4 if avg is not None else 1.0), program=r['program'], team=r['team'], division=r['division'], pk=pk, pr=pr, preason=pre))
    if not any(f['ours'] for f in field): return None
    S = np.zeros((len(field), NSIM))
    lv_avgs = collections.defaultdict(list)
    for f in field:
        s = f['st'].get('final') or f['st'].get('partial')
        if s: lv_avgs[f['lv']].append(s)
    for i, f in enumerate(field):
        st = f['st']
        if 'final' in st: S[i] = st['final']
        elif 'd1' in st: S[i] = W1 * st['d1']['ps'] + (1 - W1) * day2_draw(st['d1'], NSIM)
        elif st.get('proj') is not None: S[i] = rng.normal(st['proj'], st['sd'], NSIM)
        else:
            xs = lv_avgs.get(f['lv']) or [x for v in lv_avgs.values() for x in v] or [94.0]
            S[i] = rng.normal(np.mean(xs), max(np.std(xs), 0.8), NSIM)
    # teams a program rule says won't go, or that passed last year (Kerri, Dec 15, 2026): listed in the heat, kept out of the laps, bids and chances
    keep = [i for i, f in enumerate(field) if f.get('pk') not in ('program', 'lastyear')]
    prog = [field[i] for i in range(len(field)) if i not in keep]
    field = [field[i] for i in keep]; S = S[keep]
    got = collections.Counter()
    ui = next(i for i, f in enumerate(field) if f['ours'])
    for j in range(NSIM):
        teams = [dict(id=f['id'], lv=f['lv'], h=f['h'], pr=f.get('pr', 0), s=float(S[i, j])) for i, f in enumerate(field)]
        g = alloc(teams).get(field[ui]['id'])
        if g: got[g] += 1
    probs = {b: round(c / NSIM, 3) for b, c in got.items()}
    probs['Any bid'] = round(sum(got.values()) / NSIM, 3)
    # standings: actual final, else Day 1 with a typical Day 2 (labeled), else season average (labeled)
    rows = []
    for i, f in enumerate(field):
        st = f['st']
        if 'final' in st: sc, how = st['final'], 'final'
        elif 'd1' in st: sc, how = round(W1 * st['d1']['ps'] + (1 - W1) * (st['d1']['ps'] + D2_BASE + D2_DED * st['d1']['ded']), 2), 'day1'
        elif st.get('proj') is not None: sc, how = st['proj'], 'avg'
        else: sc, how = None, 'none'
        rows.append(dict(program=f['program'], team=f['team'], division=f['division'], ours=f['ours'], holds=f['h'], score=sc, how=how,
                         d1=st.get('d1', {}).get('ps'), video=st.get('video', '')))
    rows.sort(key=lambda r: -(r['score'] or 0))
    # projected bids if every score stood as shown (finals, Day 1 plus a typical Day 2, season averages)
    byid = {}
    for f in field:
        st = f['st']
        sc = st.get('final')
        if sc is None and 'd1' in st: sc = W1 * st['d1']['ps'] + (1 - W1) * (st['d1']['ps'] + D2_BASE + D2_DED * st['d1']['ded'])
        if sc is None: sc = st.get('proj')
        if sc is not None: byid[f['id']] = (f, sc)
    g = alloc([dict(id=i, lv=f['lv'], h=f['h'], pr=f.get('pr', 0), s=float(sc)) for i, (f, sc) in byid.items()])
    projected = [dict(program=byid[i][0]['program'], team=byid[i][0]['team'], division=byid[i][0]['division'], ours=byid[i][0]['ours'],
                      bid=b, score=round(byid[i][1], 2), how=('final' if 'final' in byid[i][0]['st'] else ('day1' if 'd1' in byid[i][0]['st'] else 'avg')))
                 for i, b in g.items()]
    projected.sort(key=lambda r: (-RANK.get(r['bid'], 0), -r['score']))
    race = race_live(e, field, S, alloc, ui, pool, prog)
    return dict(pool=pool, probs=probs, field=len(field), unposted=unposted, rows=rows, projected=projected, race=race)

def pass_info(r):
    """(kind, passed-bid rank, reason) from a bidfield row: kind 'program' (out of the laps), 'type' (passed on a bid this season: only higher bids), 'lastyear' (skipped the year-end event last season; every bid)."""
    if not r or not r.get('passing'): return '', 0, ''
    k = r.get('pass_kind') or 'program'
    return k, (int(r.get('pass_rank') or 0) if k == 'type' else 0), r['passing']

def race_live(e, field, S, alloc, ui, pool, prog=()):
    """The Bid race page's data on a comp weekend, from the same simulation as the probabilities above.
    show = final event score, else the Day 1 performance score, else season average. d1 = the posted Day 1 breakdown."""
    bfent = {(nz(r['program']), ncore(r['team'])): r for r in BF if r['tab'] == e['tab'] and r['comp'] == e['comp']}
    def mk(f):
        st = f['st']; b = bfent.get((nz(f['program']), ncore(f['team'])), {})
        if 'final' in st: show, how = st['final'], 'final'
        elif 'd1' in st: show, how = st['d1']['ps'], 'day1'   # Kerri, Dec 11: once Day 1 posts, the race shows Day 1 scores
        elif st.get('proj') is not None: show, how = st['proj'], 'avg'
        else: show, how = None, 'none'
        div46 = f['lv'] == 'L1'
        def sheet(x):
            if not x: return None
            raw = x.get('raw') if x.get('raw') is not None else (x['ps'] + x['ded']) * (0.46 if div46 else 0.5)
            return dict(ps=round(x['ps'], 2), ded=round(x['ded'], 2), raw=round(raw, 2), rank=x.get('rank'), video=x.get('video', ''))
        d1 = sheet(st.get('d1')); d2 = sheet(st.get('d2'))   # Day 2 too (Kerri, Dec 13, 2026: Day 2 scores, videos and score sheets in the race)
        return dict(id=f['id'], ent=b.get('ent') or card_key(e['tab'], f['program'], f['team']), program=f['program'], team=f['team'], division=f['division'], lv=f['lv'], h=f['h'],
                       passing=False, pk=f.get('pk', ''), pr=f.get('pr', 0), preason=f.get('preason', ''), ours_tab=(e['tab'] if f['ours'] else None), show=show, how=how, n=0,
                       video=(d1 or {}).get('video') or st.get('video', ''), d1=d1, d2=d2, final=st.get('final'), w1=W1)
    rf = [mk(f) for f in field]
    per, lvp, lv2, _ = RL.counts(rf, S, alloc)
    teams = RL.team_rows(rf, per, S.shape[1])
    kind = 'youth_gn' if pool == 'youth' else ('summit_gn' if e['comp'] != 'NCA' else 'nat')
    levels, lap1, lap2 = RL.laps(rf, lvp, lv2, S.shape[1]) if kind == 'summit_gn' else ([], [], [])
    us = rf[ui]; st = field[ui]['st']
    lad = []
    if 'd1' in st and 'final' not in st:   # Day 2 ladder: our event score = 25% Day 1 + 75% this Day 2 score
        d1ps = st['d1']['ps']
        lad = RL.ladder(rf, S[:, :4000], alloc, ui, (99, 98, 97, 96, 95), to_event=lambda x: W1 * d1ps + (1 - W1) * x)
        for r in lad: r['day2'] = True
    me = next(t for t in teams if t['id'] == us['id'])
    return dict(kind=kind, our_id=us['id'], our_lv=us['lv'], our_show=None if us['show'] is None else round(us['show'], 2), our_how=us['how'],
                our_holds=RL.HOLDNAME.get(us['h'], ''), ours=dict(any=me['any'], fp=me['fp'], pp=me['pp'], al=me['al']),
                ladder=lad, teams=teams, levels=levels, lap1=lap1, lap2=lap2, addback={}, n_field=len(rf),
                passing=[dict(x, reason=x.get('preason', '')) for x in (mk(f) for f in prog)], excl={},
                n_scored=sum(1 for f in rf if f['show'] is not None))

OUTROWS = []
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
for e in cfg['entries']:
    us_k = find_us(e)
    row = dict(key=e['tab'] + '|' + e['comp'], tab=e['tab'], comp=e['comp'], eid=str(e['eid']), event=e.get('event', ''), dates=e.get('dates', ''),
               us_program=e['program'], us_team=e['team'], test=bool(e.get('test')), updated=now, status='predicted')
    if us_k:
        div = us_k[1]
        ks = [k for k in res if k[0] == us_k[0] and k[1] == div]
        teams = []
        for k in ks:
            st = team_state(k); st['ours'] = (k == us_k); st['ent'] = card_key(e['tab'], st['program'], st['team']); teams.append(st)
        us = next(t for t in teams if t['ours'])
        row['division'] = div
        row['pdf'] = PDFS.get((us_k[0], div), '')
        row['two_day'] = two_day(us_k[0], div)
        if 'final' in us: row['status'] = 'final'
        elif 'd1' in us: row['status'] = 'day1'
        # current order: final scores if all posted, else Day 1 performance score
        def cur(t): return t.get('final') if row['status'] == 'final' else (t.get('d1') or {}).get('ps', t.get('final'))
        teams.sort(key=lambda t: -(cur(t) or 0))
        place = None
        for t in teams:
            c = cur(t)
            t['place'] = 1 + sum(1 for o in teams if (cur(o) or 0) > (c or 0)) if c is not None else None
            if row['status'] == 'final' and t.get('d2') and t['d2'].get('rank'): t['place'] = t['d2']['rank']
            if t['ours']: place = t['place']
        row['teams'] = teams
        row['place'] = place
        if row['status'] == 'day1':
            pass   # Day 2 targets on the division page dropped (Kerri, Dec 12, 2026); the Bid race keeps its Day 2 ladder
    bl = bid_live(e, us_k) if us_k else None
    if bl: row['bids'] = bl
    OUTROWS.append(row)

json.dump(dict(rows=OUTROWS, meta=dict(updated=now, model=dict(w1=W1, base=D2_BASE, ded=D2_DED, sd=D2_SD, nsim=NSIM))), open(OUT, 'w'), indent=1)
print('wrote', OUT, [(r['key'], r['status'], r.get('place')) for r in OUTROWS])
