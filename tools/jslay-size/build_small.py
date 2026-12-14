import re
"""Build the L4 Junior Flex SMALL research data from the main dashboard's data files.
Snapshot Dec 4, 2026. JSlay shown with its current size (Medium) but ranked inside the Small division.
"""
import json, re, math, collections, openpyxl
import numpy as np
D = '/home/claude/comp-tracker/data/'
OUT = '/home/claude/build/data/'
import os; os.makedirs(OUT, exist_ok=True)
L = lambda f: json.load(open(D + f + '.json'))['rows']
nk = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower())
TAB = 'JSlay'

teams = [r for r in L('teams') if r['tab'] == TAB]
comps = [r for r in L('competitions') if r['tab'] == TAB]
D2 = {'96', '120', '126', '136', '147'}   # D2 teams (Kerri, Dec 4): Krypton, CASINO QUEENS, FAB4, Sovereignty, Monaco
# 2026-27 L4 Junior Flex results, every size, from the saved Varsity crawl through Dec 6, 2026 (raw_small.py)
res = [r for r in json.load(open('/home/claude/build/res_l4jf.json'))['rows'] if str(r['ent']) not in D2]
# D2 check (main dashboard rule, Dec 7, 2026): D2 Summit results/bids, D2-tagged Varsity divisions, D2 programs
import sys; sys.path.insert(0, '/home/claude/comp-tracker/tools/weekly'); import d2check as _d2
_D2T, _D2P = _d2.load('/home/claude/comp-tracker')
for _k in _d2.D2_EXTRA: _D2T[_k].append('Kerri: D2 program')
def is_d2(prog, team): return bool(_d2.team_hit(_D2T, dict(program=prog, team=team)))
for _r in res:
    if is_d2(_r['program'], _r['team']): D2.add(str(_r['ent']))
res = [r for r in res if str(r['ent']) not in D2]
RAWSIZE = collections.defaultdict(set)
for _r in res:
    if _r.get('div_size'): RAWSIZE[str(_r['ent'])].add(_r['div_size'])
lastS = [r for r in L('last_season') if r['tab'] == TAB]
lastC = [r for r in L('lastcomp') if r['tab'] == TAB]
lastB = [r for r in L('lastbids') if r['tab'] == TAB]
bf = [r for r in L('bidfield') if r['tab'] == TAB]
binfo = [r for r in L('bidinfo') if r['tab'] == TAB]
bids = [r for r in L('bids') if r['tab'] == TAB]
blines = [r for r in L('bidlines') if r['tab'] == TAB]
season = [r for r in L('season') if r['tab'] == TAB]
manual = [r for r in L('manual') if r['tab'] == TAB]
profiles = L('profiles')
PROF = {str(p['key']): p for p in profiles}
def pseason(ent, sn):
    p = PROF.get(str(ent))
    if not p: return None
    return next((s for s in p['seasons'] if s['season'] == sn), None)

# ---------- sheet ----------
wb = openpyxl.load_workbook('/home/claude/build/Division_Teams.xlsx')
sheet = [r for r in wb['L4 Junior Flex Medium'].iter_rows(min_row=2, values_only=True) if r[0]]
SIZE_OF = {'S': 'Small', 'M': 'Medium', None: 'Unknown'}
# sheet program/team -> data program/team aliases (names differ between the sheet and Varsity)
ALIAS = {
    ('cheerathleticspittsburgh', 'lithiumcats'): ('cheerathleticspittsburgh', 'lithiumcats'),
    ('thechampioncheerjustin', 'firestorm'): ('championcheer', 'firestormjustintx'),
    ('thechampioncheersouthlake', 'missnova'): ('championcheer', 'missnova'),
    ('twistshoutnorman', 'missbliss'): ('twistshoutnorman', 'bliss'),
    ('topgunallstarsmava', 'trendsetters'): ('topgunmava', 'trendsetters'),
    ('thestingrayallstarswisconsin', 'fury'): ('thestingrayallstars', 'fury'),
    ('cheervillealabama', 'vendetta'): ('cheervillealabama', 'vendetta'),
    ('cheervillerocketcity', 'vendetta'): ('cheervillealabama', 'vendetta'),   # same team (Huntsville); merged
    ('formulacheer', 'lakezurich'): ('formulacheer', 'nightmares'),            # sheet team column holds the location
    ('norcalelite', 'aurora'): ('norcaleliteallstars', 'aurora'),
    ('cheerathleticsemeraldcoast', '4cast'): ('cheerathleticsemeraldcoast', '4cast'),
    ('cheerathleticsstlouis', 'soulsisters'): ('cheerathleticsstlouis', 'soulsisters'),
    ('marylandtwistersmoco', 'hail26'): ('marylandtwistersmoco', 'hail26'),
}
def sheet_key(prog, team):
    p = re.sub(r'\[(.*?)\]', r'\1', prog)
    return (nk(p), nk(team))
SHEET = {}
for r in sheet:
    k = sheet_key(r[0], r[1]); k = ALIAS.get(k, k)
    SHEET[k] = dict(program=r[0], team=r[1], loc=r[2], size=SIZE_OF.get(r[5], 'Unknown'), ig=r[7])

def size_of_div0(div):
    m = re.search(r'(XSmall|Small|Medium|Large)\s*$', div or ''); return m.group(1) if m else None
# ---------- universe ----------
U = collections.OrderedDict()   # ent -> row
def add(ent, program, team, **kw):
    ent = str(ent)
    if ent not in U: U[ent] = dict(ent=ent, program=program, team=team, **kw)
    else:
        for k, v in kw.items():
            if U[ent].get(k) in (None, '', 'Unknown') and v not in (None, ''): U[ent][k] = v
    return U[ent]
def dkey(program, team): return (nk(program), nk(team))
def sheet_for(program, team):
    k = dkey(program, team)
    if k in SHEET: return SHEET[k]
    for sk, sv in SHEET.items():   # loose match: same team name, program starts the same
        if sk[1] == k[1] and (sk[0][:10] == k[0][:10]): return sv
    return None
TEAMROW = {str(r['key']).split('|')[1]: r for r in json.load(open('/home/claude/build/data_dec5/teams.json'))['rows'] if r['tab'] == TAB}   # earlier research rows (Small teams)
TEAMROW.update({str(r['key']).split('|')[1]: r for r in teams})
import re as _re
_m = _re.search(r"CONF=(\{.*?\})\n", open('/home/claude/comp-tracker/tools/weekly/update.py').read())
MAINCONF = {(k[1], k[2]): v for k, v in eval(_m.group(1)).items() if k[0] == 'JSlay'} if _m else {}   # sizes Kerri confirmed on the main dashboard
def size_for(ent, program, team, fallback):
    s = sheet_for(program, team)
    if ent == '2': return 'Medium'           # JSlay: shown with its current size
    _c = MAINCONF.get((_re.sub(r'[^a-z0-9]', '', str(program).lower()), _re.sub(r'[^a-z0-9]', '', str(team).lower())))
    if _c: return _c
    if s and s['size'] != 'Unknown': return s['size']
    tr = TEAMROW.get(str(ent))
    if tr and tr['size'] != 'Unknown': return tr['size']
    rz = RAWSIZE.get(str(ent))
    if rz and len(rz) == 1: return next(iter(rz))
    ps = pseason(ent, '2026-27')
    if ps and re.search(r'Small$', ps['division'] or ''): return 'Small'
    if ps and re.search(r'Medium$', ps['division'] or ''): return 'Medium'
    return fallback

# JSlay
jr = TEAMROW['2']; add('2', jr['program'], 'JSlay', ours=True)
# 2026-27 results in L4 Junior Flex (all sizes were loaded)
for r in res:
    sz = size_for(str(r['ent']), r['program'], r['team'], 'Small' if str(r['ent']) not in TEAMROW else 'Unknown')
    add(r['ent'], r['program'], r['team'], size=sz)
# team lists (NCA / Champs)
for c in comps:
    sz = size_for(str(c['ent']), c['program'], c['team'], c['size'])
    add(c['ent'], c['program'], c['team'], size=sz)
# existing unknown-size teams
for r in teams:
    ent = str(r['key']).split('|')[1]
    if r['size'] == 'Unknown':
        add(ent, r['program'], r['team'], size=size_for(ent, r['program'], r['team'], 'Unknown'))
# last season's L4 Junior Flex Small teams (2025-26 profile or NCA/other comps last season)
for p in profiles:
    s = pseason(p['key'], '2025-26')
    if s and re.match(r'L4 Junior - Flex - Small', s['division'] or ''):
        add(p['key'], s['program'], s['team'], size='Small', last_only=True)
for r in lastC:
    if r['size'] == 'Small' and r.get('ent') is not None and not str(r['ent']).startswith('x:'):
        add(r['ent'], r['program'], r['team'], size='Small', last_only=True)
for r in lastS:   # Medium last season but now Small/unknown on the sheet
    add(r['ent'], r['program'], r['team'], size=size_for(str(r['ent']), r['program'], r['team'], 'Medium'), last_only=True)

# sheet rows not matched -> new rows
matched = set()
for e, u in U.items():
    s = sheet_for(u['program'], u['team'])
    if s: matched.add(id(s)); u['sheet'] = s
newid = 0
for k, s in SHEET.items():
    if id(s) in matched or s['size'] == 'Medium': continue
    # profile match by team + program start
    pe = None
    for p in profiles:
        for ss in p['seasons']:
            if nk(ss['team']) == k[1] and nk(ss['program'])[:10] == k[0][:10]: pe = str(p['key'])
    if pe is None: newid += 1; pe = 'n%d' % newid
    u = add(pe, re.sub(r'\s*\[(.*?)\]', r' - \1', s['program']), s['team'], size=s['size']); u['sheet'] = s; matched.add(id(s))

# keep Small + unknown (+ JSlay); drop Medium
NOT_JF = {('usawildcats', 'juco')}   # Kerri, Dec 7, 2026: L4 U16 Coed, not Junior Flex (on the Division Teams sheet by mistake)
KEEP = {e: u for e, u in U.items() if e not in D2 and (re.sub(r'[^a-z0-9]', '', u['program'].lower()), re.sub(r'[^a-z0-9]', '', u['team'].lower())) not in NOT_JF and not (not u.get('ours') and is_d2(u['program'], u['team'])) and (u.get('ours') or u.get('size') in ('Small', 'Unknown')) and not (nk(u['team'])=='vendetia')}
for e, u in KEEP.items():
    if 'sheet' not in u:
        s = sheet_for(u['program'], u['team'])
        if s: u['sheet'] = s
    p27 = pseason(e, '2026-27')
    if e != '2' and u.get('sheet') and u['sheet']['size'] == 'Unknown' and not (p27 and size_of_div0(p27.get('division'))):
        u['size'] = 'Unknown'
def _x(): pass
print('universe', len(KEEP), collections.Counter(u.get('size') for u in KEEP.values()))

# ---------- helpers ----------
def is_l4jf(div): return nk(re.sub(r'\s*-\s*(XSmall|Small|Medium|Large)\s*$', '', div or '')) in ('l4juniorflex',)
def size_of_div(div):
    m = re.search(r'(XSmall|Small|Medium|Large)\s*$', div or ''); return m.group(1) if m else None
BIDHOLD = {}
for r in L('bidfield'):
    if r.get('holds'): BIDHOLD[str(r.get('ent'))] = (r['holds'], r.get('holds_detail') or r['holds'])
PASS = {}
for ds in ('bidfield', 'teams', 'competitions', 'last_season'):
    for r in L(ds):
        if r.get('passing'): PASS[str(r.get('ent') if r.get('ent') is not None else str(r['key']).split('|')[1])] = r['passing']
on_champs = {str(c['ent']) for c in comps if c['comp'] == 'CHAMPS'}
on_nca = {str(c['ent']) for c in comps if c['comp'] == 'NCA'}
has_2627 = {str(r['ent']) for r in res}


T = []
for e, u in KEEP.items():
    if u.get('last_only') and not (u.get('sheet') or e in on_champs or e in on_nca or e in has_2627 or e in TEAMROW): continue
    tr = TEAMROW.get(e, {})
    s25 = pseason(e, '2025-26')
    sh = u.get('sheet') or {}
    loc = tr.get('location') or (sh.get('loc') or '')
    if e in [str(c['ent']) for c in comps] and not loc: loc = ''
    avg25 = tr.get('avg_2526'); n25 = tr.get('n_2526'); hi25 = tr.get('high_2526'); lo25 = tr.get('low_2526'); div25 = tr.get('div_2526') or ''
    if avg25 is None and s25:
        avg25, n25, hi25, div25 = s25.get('avg'), s25.get('n'), s25.get('high'), s25.get('division') or ''
    same = bool(div25) and is_l4jf(div25)
    notes = []
    if same and size_of_div(div25) == 'Medium': notes.append('was Medium last season')
    if div25 and not same: notes.append('different division last season (%s)' % div25)
    if tr.get('track_note') and 'Name' in tr.get('track_note', ''): notes.append(tr['track_note'])
    faces = []
    if e in on_champs: faces.append('CHAMPS')
    if e in on_nca: faces.append('NCA')
    bh = BIDHOLD.get(e)
    vid = tr.get('video') or ''
    vlab = tr.get('video_label') or ''
    if not vid and s25 and s25.get('high_video'):
        vid = s25['high_video']; vlab = '%s · %s' % (s25.get('high_event', ''), s25.get('high_date', ''))
    T.append(dict(key='%s|%s' % (TAB, e), tab=TAB, program=u['program'], team=u['team'], location=loc,
        size=u.get('size') or 'Unknown', video=vid, video_label=vlab, instagram=(sh.get('ig') or tr.get('instagram') or ''),
        track_note='; '.join(notes), faces_us_at=','.join(faces), bid=(bh[1] if bh else (tr.get('bid') or '')),
        ours=bool(u.get('ours')), passing=PASS.get(e, ''), avg_2627=None,
        avg_2526=avg25, high_2526=hi25, low_2526=lo25, n_2526=n25 or 0, div_2526=div25, same_div_2526=same,
        on_sheet=bool(sh)))
json.dump(dict(rows=T), open(OUT + 'teams.json', 'w'))

# ---------- competitions.json ----------
C = []
for c in comps:
    e = str(c['ent']); c2 = dict(c)
    if e in KEEP:
        c2['size'] = 'Medium' if e == '2' else KEEP[e]['size']
        c2['in_division'] = (e == '2') or KEEP[e]['size'] == 'Small'
    else:
        c2['in_division'] = False
        c2['size'] = size_for(e, c['program'], c['team'], c['size'])
    _xs = [r['es'] for r in res if str(r['ent']) == e]
    if _xs: c2['avg_2627'] = round(sum(_xs) / len(_xs), 4); c2['n_2627'] = c2['events_2627'] = len(_xs)
    if c2.get('avg_2526') is None:
        s25 = pseason(e, '2025-26')
        if s25 and s25.get('avg') is not None: c2['avg_2526'], c2['n_2526'] = s25['avg'], s25['n']
    sh = sheet_for(c['program'], c['team'])
    if sh and sh.get('ig'): c2['instagram'] = sh['ig']
    C.append(c2)
json.dump(dict(rows=C), open(OUT + 'competitions.json', 'w'))
print('NCA in division', sum(1 for c in C if c['comp'] == 'NCA' and c['in_division']), 'Champs', sum(1 for c in C if c['comp'] == 'CHAMPS'))

# ---------- last_season.json ----------
LSOLD = {str(r['ent']): r for r in lastS}
def nat(s, pat):
    for n in s.get('nationals') or []:
        if re.search(pat, n['event'], re.I): return n
    return None
LSR = []
for e, u in KEEP.items():
    s = pseason(e, '2025-26')
    old = LSOLD.get(e)
    if not s and not old: continue
    if old:
        r = dict(old)
        r['division_2526'] = old['division_2526']
    else:
        ja, cs, nc = nat(s, 'JAMfest'), nat(s, 'CHEERSPORT'), nat(s, r'^20\d\d NCA')
        ye = (s.get('yearend') or [None])[0]
        yb = ''
        if ye: yb = ('Wild Card' if ye.get('start') == 'Wild Card' else 'At-Large or paid (skipped Wild Card round)') + ' · ' + ye['event'].replace('The ', 'The ', 1)
        r = dict(key='%s|%s' % (TAB, e), ent=int(e) if e.isdigit() else e, tab=TAB, avg_2526=s.get('avg'), n_2526=s.get('n'),
            program=s['program'], team=s['team'], location='', division_2526=s.get('division') or '', note='', ours=False,
            high_ps=s.get('high'), high_comp=s.get('high_event') or '', high_date=s.get('high_date') or '',
            video=s.get('high_video') or '', video_label=('%s · %s' % (s.get('high_event', ''), s.get('high_date', ''))) if s.get('high_video') else '',
            jamfest=ja['place_text'] if ja else '', cheersport=cs['place_text'] if cs else '', nca=nc['place_text'] if nc else '',
            jamfest_es=ja['es'] if ja else None, cheersport_es=cs['es'] if cs else None, nca_es=nc['es'] if nc else None,
            jamfest_video=ja['video'] if ja else '', cheersport_video=cs['video'] if cs else '', nca_video=nc['video'] if nc else '',
            yearend=('%s: %s' % (ye['rounds'][-1]['round'], ye.get('place_text') or '')) if ye and ye.get('rounds') else (ye.get('place_text') if ye else ''),
            yearend_es=ye['es'] if ye else None, yearend_video=ye['video'] if ye else '', yearend_bid=yb, passing=PASS.get(e, ''))
    d25 = r['division_2526']
    r['same_division'] = is_l4jf(d25)
    notes = []
    if r['same_division'] and size_of_div(d25) == 'Medium': notes.append('was Medium last season')
    if r['same_division'] and size_of_div(d25) is None: notes.append('')
    r['note'] = '; '.join(x for x in notes if x)
    if not r['same_division']: r['note'] = 'different division last season (%s)' % d25
    sh = u.get('sheet') or {}
    if sh.get('ig'): r['instagram'] = sh['ig']
    # this-season status
    p27 = pseason(e, '2026-27')
    if e in has_2627 or e in on_nca or e in on_champs or sh:
        st, sn = 'competing', ('Found on NCA team list' if e in on_nca else ('On the Division Teams sheet' if sh else ''))
    elif p27 and p27.get('division') and not is_l4jf(p27['division']):
        st, sn = 'other', 'Competing in %s this season' % p27['division']
    else:
        st, sn = 'unseen', ''
    r['status_2627'] = st; r['status_note'] = sn; r['this_season'] = st == 'competing'
    LSR.append(r)
json.dump(dict(rows=LSR), open(OUT + 'last_season.json', 'w'))
print('last season rows', len(LSR), collections.Counter((x['same_division'], x['status_2627']) for x in LSR))

# ---------- lastcomp / lastbids ----------
LC = []
for r in lastC:
    r2 = dict(r); r2['in_division'] = r['size'] == 'Small'; LC.append(r2)
json.dump(dict(rows=LC), open(OUT + 'lastcomp.json', 'w'))
LB = []
for r in lastB:
    r2 = dict(r); r2['same_div'] = is_l4jf(r['division']) and size_of_div(r['division']) in (None, 'Small'); LB.append(r2)
json.dump(dict(rows=LB), open(OUT + 'lastbids.json', 'w'))

# ---------- bids: Champs unchanged (level rotation across all L4 divisions); NCA rerun for the Small field ----------
SIGMA = 1.4
MAN = [m for m in manual if m.get('es') is not None]
our_avg = float(np.mean([m['es'] for m in MAN]))
RANK = {'': 0, None: 0, 'Wild Card': 1, 'At-Large': 2, 'Partial-Paid': 3, 'Partial Paid': 3, 'Full Paid': 4, 'Paid': 4}
# L4 level spread this season: L4 Junior Flex team averages (all sizes)
by = collections.defaultdict(list)
for r in res:
    if r['es'] is not None: by[str(r['ent'])].append(r['es'])
lvavg = [float(np.mean(v)) for v in by.values()]
LVM, LVT = float(np.mean(lvavg)), float(max(np.std(lvavg), 0.8))
NCAF = [c for c in C if c['comp'] == 'NCA' and (c['in_division'] or c['size'] == 'Unknown')]
BF2 = [r for r in bf if r['comp'] == 'CHAMPS']
for c in NCAF:
    e = str(c['ent']); s25 = pseason(e, '2025-26'); s27 = pseason(e, '2026-27')
    grp = 'L4 Junior Flex Small' if c['in_division'] else 'L4 Junior Flex (size unknown)'
    bh = BIDHOLD.get(e)
    BF2.append(dict(key='%s|NCA|%s|%s' % (TAB, grp, e), tab=TAB, comp='NCA', ent=c['ent'], program=c['program'], team=c['team'],
        group=grp, division=('L4 Junior Flex - Medium (JSlay, if it moved to Small)' if e == '2' else ('L4 Junior Flex - Small' if c['in_division'] else grp)),
        ours=bool(c.get('ours')), avg_2627=c.get('avg_2627'), n_2627=c.get('n_2627') or 0, avg_2526=c.get('avg_2526'), n_2526=c.get('n_2526') or 0,
        high_2627=(s27 or {}).get('high'), high_2526=(s25 or {}).get('high'), holds=bh[0] if bh else (c.get('holds') or ''),
        holds_detail=bh[1] if bh else (c.get('bid') or ''), passing=PASS.get(e, ''),
        high_note=('2025-26 high at %s (%s)' % (s25.get('high_event', ''), s25.get('high_date', ''))) if s25 else '',
        high_video=(s25 or {}).get('high_video') or ''))
json.dump(dict(rows=BF2), open(OUT + 'bidfield.json', 'w'))

others = [f for f in BF2 if f['comp'] == 'NCA' and not f['ours']]
scored = [f for f in others if f['avg_2627'] is not None]; unscored = [f for f in others if f['avg_2627'] is None]
def alloc(teams):
    order = sorted(teams, key=lambda t: -t['s'])
    for t in order[:3]:
        if t['h'] < 2: return t['id']
    return None
# bid line: lowest score that wins the At-Large today at current averages
pool0 = [dict(id=f['key'], s=f['avg_2627'], h=RANK.get(f['holds'], 0)) for f in scored]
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
    if wf: setby = wf['program'] + ' · ' + wf['team']; setent = wf['ent']
# simulation
rng = np.random.default_rng(7); NSIM = 10000
sim = [f for f in others if not f['passing']]
mus, sds, hs = [], [], []
for f in sim:
    if f['avg_2627'] is not None:
        mus.append(f['avg_2627']); sds.append(SIGMA * math.sqrt(1 + 1 / max(1, f['n_2627'])))
    else:
        mus.append(LVM); sds.append(math.sqrt(LVT ** 2 + SIGMA ** 2))
    hs.append(RANK.get(f['holds'], 0))
mus.append(our_avg); sds.append(math.sqrt((SIGMA * math.sqrt(2)) ** 2 + 1.0)); hs.append(0)
Dm = rng.normal(np.array(mus), np.array(sds), size=(NSIM, len(mus)))
won = 0; first = 0
for s in range(NSIM):
    tm = [dict(id=j, s=Dm[s, j], h=hs[j]) for j in range(len(mus))]
    g = alloc(tm)
    if g == len(mus) - 1: won += 1
    if max(range(len(mus)), key=lambda j: Dm[s, j]) == len(mus) - 1: first += 1
p = round(won / NSIM, 3)
basis = ('If JSlay moved to Small. JSlay uses its TSN (Nov 21, 2026) non-Varsity average, with extra uncertainty. '
         '%d of %d Small (and size-unknown) teams on the NCA list have a 2026-27 score; the rest are drawn from this season\'s L4 Junior Flex spread.' % (len(scored), len(others)))
CH = [dict(b, note=b['note'] + ' Size does not change this: Champs bids go by level across all L4 divisions.') if b['comp'] == 'CHAMPS' else None for b in bids]
B2 = [b for b in CH if b]
for bt in ('At-Large', 'Any bid'):
    B2.append(dict(key='%s|NCA|%s' % (TAB, bt), tab=TAB, comp='NCA', bid=bt, available='1 (division winner)' if bt == 'At-Large' else '',
        prob=p, status='ok', note=basis, already_holds=False, confidence='Low', basis='non-Varsity'))
B2.append(next(b for b in bids if b['comp'] == 'NCA' and b['bid'] == 'Full Paid'))
json.dump(dict(rows=B2), open(OUT + 'bids.json', 'w'))
BL2 = [b for b in blines if b['comp'] == 'CHAMPS']
BL2.append(dict(key='%s|NCA|At-Large' % TAB, tab=TAB, comp='NCA', bid='At-Large', available='1 (division winner)', line=line, line_without_passers=line,
    level_lead=None, set_by=setby, set_by_ent=setent, our_avg=round(our_avg, 2), our_src='non-Varsity (TSN, Nov 21, 2026)',
    gap=None if line is None else round(our_avg - line, 2), n_scored=len(scored), n_unscored=len(unscored), n_passing=sum(1 for f in scored if f['passing']),
    status='ok' if line is not None else 'too few scores',
    note='' if line is not None else 'Only %d of the %d other teams competing for this bid have a 2026-27 score, so there is no line yet.' % (len(scored), len(others))))
BL2.append(next(b for b in blines if b['comp'] == 'NCA' and b['bid'] == 'Full Paid'))
json.dump(dict(rows=BL2), open(OUT + 'bidlines.json', 'w'))
BI2 = []
for b in binfo:
    b2 = dict(b)
    if b['comp'] == 'NCA':
        b2['scope'] = ('L4 Junior Flex Small at NCA (size-unknown teams on the list included). The 2 L4 Full Paid bids go to the 2 highest-scoring L4 national '
                       'champions (10 other L4 divisions, not listed). At-Large: the division winner, passing to 2nd, then 3rd, if the winner already holds a bid.')
    else:
        b2['scope'] = b['scope'] + ' Division size does not change this field.'
    BI2.append(b2)
json.dump(dict(rows=BI2), open(OUT + 'bidinfo.json', 'w'))
print('NCA Small field: others', len(others), 'scored', len(scored), 'unscored', len(unscored), 'line', line, setby, 'our avg', round(our_avg, 2), 'P(At-Large)', p, 'P(1st)', first / NSIM)
print('L4 spread', round(LVM, 2), round(LVT, 2))
old = next(b for b in bids if b['comp'] == 'NCA' and b['bid'] == 'At-Large')['prob']
print('old NCA (Medium) chance', old)

# ---------- unchanged copies ----------
for f in ('results_2627', 'season', 'profiles', 'method'):
    rows = L(f)
    if f == 'season': rows = [r for r in rows if r['tab'] == TAB and str(r.get('ent')) not in D2]
    if f == 'results_2627': rows = [{k: v for k, v in r.items() if k not in ('division', 'div_size', 'eid')} for r in res if str(r['ent']) in KEEP]
    json.dump(dict(rows=rows), open(OUT + f + '.json', 'w'))
json.dump(dict(rows=manual), open(OUT + 'manual.json', 'w'))
# summary for the hand-over
now = []
mm = {}
for r in res:
    mm.setdefault(str(r['ent']), []).append(r['es'])
for t in T:
    e = t['key'].split('|')[1]
    if e == '2': now.append((our_avg, 1, 'JSlay (TSN, non-Varsity)'))
    elif e in mm and t['size'] == 'Small': now.append((float(np.mean(mm[e])), len(mm[e]), t['program'] + ' ' + t['team']))
now.sort(reverse=True)
m = np.mean([x[0] for x in now])
ws = sorted([((n * a + 2 * m) / (n + 2), a, nm) for a, n, nm in now], reverse=True)
for i, x in enumerate(ws): print(i + 1, round(x[0], 3), round(x[1], 2), x[2])
print('unknown-size scored:', [(t['program'], t['team'], round(float(np.mean(mm[t['key'].split('|')[1]])), 2)) for t in T if t['size'] == 'Unknown' and t['key'].split('|')[1] in mm])

# ---------- J4 Flex Med tab: everything in the main dashboard's JSlay tab ----------
MT = 'JMed'
def retab(r):
    r = dict(r); r['tab'] = MT
    if isinstance(r.get('key'), str) and r['key'].startswith('JSlay|'): r['key'] = MT + r['key'][5:]
    return r
for f in ('teams','competitions','results_2627','last_season','lastcomp','lastbids','bidfield','bidinfo','bids','bidlines','season','manual'):
    small = json.load(open(OUT + f + '.json'))['rows']
    if f == 'manual':
        med = [dict(r, tab=MT, id=MT + '_' + r['comp']) for r in manual]
    else:
        med = [retab(r) for r in L(f) if r['tab'] == 'JSlay' and str(r.get('ent') if r.get('ent') is not None else str(r['key']).split('|')[1]) not in D2]
    json.dump(dict(rows=small + med), open(OUT + f + '.json', 'w'))
    print(f, len(small), '+', len(med))
