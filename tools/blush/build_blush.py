"""One-time initial load of the Blush tab (L1 Junior Small), Dec 9, 2026.
Inputs: the vetted Division Teams sheet (tab "L1 Junior Small", Kerri, Dec 9, 2026) at /home/claude/blush/Division_Teams.xlsx,
data-raw/varsity_2627_raw.txt (results through Dec 6, 2026), data-raw/varsity_2526_raw.txt (full 2025-26 season),
and the published data/*.json. Writes Blush rows into data/teams.json, results_2627.json, last_season.json, profiles.json.
Later weeks: tools/weekly/update.py, bids_csv.py and bid_odds.py handle Blush like the other tabs.
Run from the repo root: python3 tools/blush/build_blush.py
"""
import json, re, sys, collections, datetime as dt, openpyxl
sys.path.insert(0, 'tools/weekly')
import seasonlib, d2check
TAB = 'Blush'; D = 'data/'; R = 'data-raw/'
def nk(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def pk(p): return nk(re.sub(r'\[(.*?)\]', r'\1', str(p or '')))
tcore = seasonlib.tcore
J = lambda f: json.load(open(D + f + '.json'))
TEAMS, RES, LS, PROF, BF = J('teams'), J('results_2627'), J('last_season'), J('profiles'), J('bidfield')
for X in (TEAMS, RES, LS):
    X['rows'] = [r for r in X['rows'] if r.get('tab') != TAB]   # rebuildable
D2T, D2P = d2check.load('.')
def is_d2(p, t): return bool(d2check.team_hit(D2T, dict(program=p, team=t)))

# ---------- sheet (vetted) ----------
SIZE = {'S': 'Small', 'M': 'Medium'}
# same team listed twice on the sheet (program spelled two ways); key -> canonical key
SAME = {('topgunallstarsmava', 'chic'): ('topgunmava', 'chic'),
        ('thestingrayallstarsoh', 'raven'): ('thestingrayallstars', 'raven'),
        ('thestingrayallstarsmarietta', 'mango'): ('thestingrayallstars', 'mango'),
        ('premierathleticsnashville', 'bobcats'): ('premierathleticsnashville', 'bobcats')}
wb = openpyxl.load_workbook('/home/claude/blush/Division_Teams.xlsx')
SHEET = collections.OrderedDict()
for row in wb['L1 Junior Small'].iter_rows(min_row=2, values_only=True):
    if not row[0]: continue
    k = (pk(row[0]), tcore(row[1])); k = SAME.get(k, k)
    s = dict(program=re.sub(r'\s*\[(.*?)\]', r' - \1', row[0]).strip(), team=row[1], loc=row[2] or '', size=SIZE.get(row[5], 'Unknown'), ig=row[7] or '')
    if k in SHEET:   # merge duplicates: keep known values, prefer the Varsity-style program spelling (no brackets)
        o = SHEET[k]
        for f in ('loc', 'ig'):
            if not o[f] and s[f]: o[f] = s[f]
        if o['size'] == 'Unknown' and s['size'] != 'Unknown': o['size'] = s['size']
        if '[' in str(row[0]) and s['loc']: o['loc'] = s['loc']   # bracketed rows carry the vetted location
    else: SHEET[k] = s
print('sheet teams', len(SHEET), collections.Counter(s['size'] for s in SHEET.values()))

# ---------- 2026-27 L1 Junior results ----------
EV = {}
for ln in open(R + 'events_2627.txt'):
    eid, title, s, e, loc = (ln.rstrip('\n').split('|') + [''] * 5)[:5]
    ld = lambda x: (dt.datetime.fromisoformat(x.replace('+0000', '+00:00')) - dt.timedelta(hours=8)).date()
    try: a, b = ld(s), ld(e)
    except Exception: a = b = None
    lab = (a.strftime('%b ') + str(a.day) + ('' if a == b else '-' + (str(b.day) if a.month == b.month else b.strftime('%b ') + str(b.day))) + ', ' + str(b.year)) if a else ''
    EV[eid] = dict(title=re.sub(r'\s+DI/DII$', '', title), label=lab)
TE = collections.OrderedDict(); seen = set()
for ln in open(R + 'varsity_2627_raw.txt'):
    if ln in seen: continue
    seen.add(ln); p = ln.rstrip('\n').split('|')
    if len(p) < 12 or not re.match(r'L1 Junior(\s-\s(XSmall|Small|Medium|Large))?(\s-\s[A-D])?$', p[1].strip()): continue
    try: ps = float(p[7]); es = float(p[8]); ded = float(p[6] or 0)
    except ValueError: continue
    TE.setdefault((p[0], nk(p[4]), nk(p[5])), []).append(dict(eid=p[0], div=p[1].strip(), rnd=p[2], rank=int(p[3]) if p[3].isdigit() else None,
        prog=p[4], team=p[5], ded=ded, ps=ps, es=es, vid=p[10], title=p[11]))

# ---------- ids ----------
ENT = {}
for p in PROF['rows']:
    for s in p['seasons']:
        if str(p['key']).isdigit(): ENT.setdefault((pk(s['program']), tcore(s['team'])), int(p['key']))
for x in RES['rows'] + TEAMS['rows']:
    e = x.get('ent', str(x['key']).split('|')[1])
    if str(e).isdigit(): ENT.setdefault((pk(x['program']), tcore(x['team'])), int(e))
NEXT = [max(int(p['key']) for p in PROF['rows'] if str(p['key']).isdigit()) + 1]
BLUSH_ENT = NEXT[0]; NEXT[0] += 1
ENT[('thecaliforniaallstarssanmarcos', 'blush')] = BLUSH_ENT
def ent_for(prog, team, sheet_key=None):
    k = (pk(prog), tcore(team))
    if sheet_key and sheet_key in ENT: return ENT[sheet_key]
    if k in ENT: return ENT[k]
    for (p, t), e in list(ENT.items()):   # same team, program starts the same (Varsity vs sheet spelling)
        if t == k[1] and len(p) >= 8 and p[:8] == k[0][:8]: ENT[k] = e; return e
    ENT[k] = NEXT[0]; NEXT[0] += 1; return ENT[k]
def sheet_for(prog, team):
    k = (pk(prog), tcore(team)); k = SAME.get(k, k)
    if k in SHEET: return k
    for sk in SHEET:
        if sk[1] == k[1] and (sk[0][:8] == k[0][:8] or sk[0] in k[0] or k[0] in sk[0]): return sk
    return None

# ---------- this season's teams (sheet), ids ----------
U = collections.OrderedDict()
for k, s in SHEET.items():
    e = BLUSH_ENT if k == ('thecaliforniaallstarssanmarcos', 'blush') else ent_for(s['program'], s['team'])
    ENT[k] = e; U[e] = dict(s, key=k, ours=e == BLUSH_ENT)
PRI = {'Finals': 5, 'Day 2': 4, 'Semi-Finals': 3, 'Day 1': 2, 'Prelims': 1, 'Wild Card': 0}
def fmt(x): return ('%.4f' % x).rstrip('0').rstrip('.')
def size_of(d):
    m = re.search(r'-\s(XSmall|Small|Medium|Large)(\s-\s[A-D])?$', d or ''); return m and ('Small' if m.group(1) == 'XSmall' else m.group(1))
res = []; unmatched = collections.Counter()
for (eid, p, t), recs in TE.items():
    recs = sorted(recs, key=lambda r: PRI.get(r['rnd'], 0)); last = recs[-1]; best = max(recs, key=lambda r: r['ps'])
    if last['es'] < 50: continue
    sk = sheet_for(last['prog'], last['team'])
    if not sk: unmatched[(last['prog'], last['team'], last['div'])] += 1; continue
    e = ENT[sk]
    if U[e]['size'] == 'Medium': continue
    ev = EV.get(eid, {})
    rd = [dict(round=r['rnd'], rank=r['rank'], ps=r['ps'], ded=r['ded']) for r in recs]
    rstr = '; '.join(f"{r['rnd']}: {fmt(r['ps'])}" + (f" (−{fmt(r['ded'])})" if r['ded'] else '') for r in sorted(recs, key=lambda r: -PRI.get(r['rnd'], 0)))
    m = re.search(r'\b([ABC])\s+(Finals|Prelims|Semi-Finals|Day 1|Day 2)$', last['title'] or ''); brk = m.group(1) if m else ''
    vid = f"https://tv.varsity.com/events/{eid}/videos?playing={best['vid']}" if best['vid'] else ''
    res.append(dict(key=f"{TAB}|{e}|{ev.get('title','')}", tab=TAB, ent=e, event=ev.get('title', ''), date=ev.get('label', ''),
        program=last['prog'], team=last['team'], rank=last['rank'], es=last['es'], best_ps=best['ps'], rounds=rstr, video=vid, rd=rd, brk=brk))
    U[e].setdefault('raw_sizes', set()).add(size_of(last['div']))
print('2026-27 team-events', len(res), 'teams', len({r['ent'] for r in res}), 'not on sheet (D2 or other size):', dict(unmatched))
RES['rows'] += res

# ---------- 2025-26 ----------
S25 = seasonlib.Season(R + 'varsity_2526_raw.txt', R + 'events_2526.txt', '2025-26')
S27 = seasonlib.Season(R + 'varsity_2627_raw.txt', R + 'events_2627.txt', '2026-27')
def is_l1j(d): return bool(re.match(r'L1 Junior(\s-\s(XSmall|Small|Medium|Large))?$', (d or '').strip()))
def s25_for(prog, team):
    rs, how = S25.find(prog, team)
    return (S25.season(rs), how) if rs else (None, how)
def nat(s, pat):
    for n in s.get('nationals') or []:
        if re.search(pat, n['event'], re.I): return n
    return None
# last season's L1 Junior teams (main division L1 Junior, Small or no size; Medium and D2 left out)
LAST = collections.OrderedDict()
for (p, t), rs in S25.IDX.items():
    if not any(is_l1j(r['base']) for r in rs): continue
    s = S25.season(rs)
    if not is_l1j(s['division']) or size_of(s['division']) == 'Medium' or is_d2(s['program'], s['team']): continue
    sk = sheet_for(s['program'], s['team'])
    if sk and SHEET[sk]['size'] == 'Medium': continue
    e = ENT[sk] if sk else ent_for(s['program'], s['team'])
    LAST[e] = s
# sheet teams' own 2025-26 (any division)
S25U = {}
for e, u in U.items():
    s = LAST.get(e)
    if s is None:
        s, how = s25_for(u['program'], u['team'])
        if s and how.startswith('ambiguous'): s = None
    if s: S25U[e] = s
print('last season L1 Junior teams', len(LAST), '| sheet teams with a 2025-26 record', len(S25U), 'of', len(U))

# ---------- teams.json ----------
PASS = {}
for ds in ('bidfield', 'teams', 'competitions', 'last_season'):
    for r in J(ds)['rows']:
        if r.get('passing'): PASS[str(r.get('ent') if r.get('ent') is not None else str(r['key']).split('|')[1])] = r['passing']
T = []
for e, u in U.items():
    if u['size'] == 'Medium': continue
    size = u['size']
    if size == 'Unknown' and len(u.get('raw_sizes', set()) - {None}) == 1: size = next(iter(u['raw_sizes'] - {None}))
    s = S25U.get(e)
    same = bool(s) and is_l1j(s['division'])
    notes = []
    if s and same and size_of(s['division']) == 'Medium': notes.append('was Medium last season')
    if s and not same: notes.append('different division last season (%s)' % s['division'])
    vid, vlab = '', ''
    if s and s.get('high_video'): vid, vlab = s['high_video'], '%s · %s (last season)' % (s['high_event'], s['high_date'])
    T.append(dict(key='%s|%s' % (TAB, e), tab=TAB, program=u['program'] if not u['ours'] else 'The California All Stars-San Marcos', team=u['team'],
        location=u['loc'], size='Small' if u['ours'] else size, size_source='fixed (our team)' if u['ours'] else ('Division Teams sheet' if u['size'] != 'Unknown' else ('Varsity division' if size != 'Unknown' else '')),
        video=vid, video_label=vlab, instagram=u['ig'], track_note='; '.join(notes), faces_us_at='', bid='', vs_us='', ours=u['ours'], on_sheet=True,
        passing=PASS.get(str(e), ''), avg_2627=None, avg_2526=s['avg'] if s else None, high_2526=s['high'] if s else None, low_2526=s['low'] if s else None,
        n_2526=s['n'] if s else 0, div_2526=s['division'] if s else '', same_div_2526=same, events_2627=0, events_2526=s['n'] if s else 0))
TEAMS['rows'] += T
print('teams rows', len(T), collections.Counter(t['size'] for t in T))

# ---------- last_season.json ----------
HAS27 = {r['ent'] for r in res}
SEEN = collections.defaultdict(set)
for r in S27.lines: SEEN[(nk(r['prog']), seasonlib.tcore(r['team']))].add(re.sub(r'\s-\s[A-D]$', '', r['div']))
def find_divs(prog, team):
    tc = seasonlib.tcore(team); pw = seasonlib.words(prog); out = set()
    for (p, t), dvs in SEEN.items():
        if not (t == tc or (len(min(t, tc, key=len)) >= 4 and (t.startswith(tc) or tc.startswith(t)))): continue
        if p == nk(prog) or p[:6] == nk(prog)[:6] or (pw and pw & seasonlib.words(p)): out |= dvs
    return out
LSR = []
rows25 = dict(LAST)
for e, s in S25U.items():
    if e not in rows25 and is_l1j(s['division']): rows25[e] = s
for e, s in rows25.items():
    ja, cs, nc = nat(s, 'JAMfest'), nat(s, 'CHEERSPORT'), nat(s, r'NCA')
    ye = (s.get('yearend') or [None])[0]
    last_r = ye['rounds'][-1]['round'] if ye and ye.get('rounds') else ''
    u = U.get(e)
    r = dict(key='%s|%s' % (TAB, e), ent=e, tab=TAB, avg_2526=s['avg'], n_2526=s['n'], program=s['program'], team=s['team'],
        location=(u or {}).get('loc', ''), division_2526=s['division'], same_division=is_l1j(s['division']), note='', ours=e == BLUSH_ENT,
        high_ps=s['high'], high_comp=s['high_event'], high_date=s['high_date'],
        video=s.get('high_video') or '', video_label=('%s · %s' % (s['high_event'], s['high_date'])) if s.get('high_video') else '',
        jamfest=ja['place_text'] if ja else '', cheersport=cs['place_text'] if cs else '', nca=nc['place_text'] if nc else '',
        jamfest_es=ja['es'] if ja else None, cheersport_es=cs['es'] if cs else None, nca_es=nc['es'] if nc else None,
        jamfest_video=ja['video'] if ja else '', cheersport_video=cs['video'] if cs else '', nca_video=nc['video'] if nc else '',
        yearend=(('%s: %s' % (last_r, ye['place_text'])) if last_r and not ye['place_text'].startswith(last_r) else ye['place_text']) if ye else '',
        yearend_es=ye['es'] if ye else None, yearend_video=ye['video'] if ye else '',
        yearend_bid=(('Wild Card' if ye['start'] == 'Wild Card' else 'At-Large or paid (skipped Wild Card round)') + ' · ' + ye['event']) if ye else '',
        passing=PASS.get(str(e), ''), instagram=(u or {}).get('ig', ''))
    if size_of(s['division']) == 'Medium': r['note'] = 'was Medium last season'
    if u or e in HAS27: st, sn = 'competing', ''
    else:
        dvs = find_divs(s['program'], s['team'])
        if any(is_l1j(d) for d in dvs): st, sn = 'competing', ''
        elif dvs: st, sn = 'other', 'Competing in %s this season' % sorted(dvs)[0]
        else: st, sn = 'unseen', ''
    r.update(status_2627=st, status_note=sn, this_season=st == 'competing')
    LSR.append(r)
LS['rows'] += LSR
print('last season rows', len(LSR), collections.Counter(r['status_2627'] for r in LSR))

# ---------- profiles ----------
PK = {str(p['key']): p for p in PROF['rows']}
# Blush's old placeholder card (bid lists) moves to its new id
old = PK.pop('x:thecaliforniaallstarssanmarcos|blush', None)
PROF['rows'] = [p for p in PROF['rows'] if str(p['key']) != 'x:thecaliforniaallstarssanmarcos|blush']
added = 0
for e in set(U) | set(rows25):
    p = PK.get(str(e))
    if p is None:
        p = dict(key=e, ent=e, seasons=[]); PROF['rows'].append(p); PK[str(e)] = p; added += 1
    have = {x['season'] for x in p['seasons']}
    u = U.get(e) or {}
    s25 = rows25.get(e) or S25U.get(e)
    rs27, how27 = S27.find(u.get('program') or s25['program'], u.get('team') or s25['team'])
    s27 = S27.season(rs27) if rs27 and not how27.startswith('ambiguous') else None
    if e == BLUSH_ENT and old:
        p['seasons'] = old['seasons']; have = {x['season'] for x in p['seasons']}
    for sn, s in (('2026-27', s27), ('2025-26', s25)):
        if s and sn not in have: p['seasons'].append({k: v for k, v in s.items() if k != 'low'})
    if not p['seasons'] and u:
        p['seasons'].append(dict(season='2026-27', program=u['program'], team=u['team'], division='L1 Junior', avg=None, n=0, nationals=[], yearend=[], bids=[], high=None))
    p['seasons'].sort(key=lambda x: x['season'], reverse=True)
print('profiles added', added, 'Blush id', BLUSH_ENT)
# Blush's id on the other tabs' Champs bid lists
for b in BF['rows']:
    if str(b.get('ent')) == 'x:thecaliforniaallstarssanmarcos|blush': b['ent'] = BLUSH_ENT
for f, X in (('teams', TEAMS), ('results_2627', RES), ('last_season', LS), ('profiles', PROF), ('bidfield', BF)):
    json.dump(X, open(D + f + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(dict(blush=BLUSH_ENT, ents={'%s|%s' % k: v for k, v in ENT.items()}), open('/home/claude/blush/ents.json', 'w'))
