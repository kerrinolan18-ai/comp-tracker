"""Full 2025-26 season for every team on the Small tab, from the saved Varsity crawl (data-raw/varsity_2526_raw.txt, 292 events),
using the main dashboard's season library (same matching and averaging as the main dashboard's team cards).
Fills teams / last_season averages, highs, lows, nationals and year-end, and adds team-card profiles for teams that had none."""
import json, re, sys, collections
sys.path.insert(0, '/home/claude/comp-tracker/tools/weekly')
import seasonlib
R = '/home/claude/comp-tracker/data-raw/'
D = '/home/claude/build/data/'
S25 = seasonlib.Season(R + 'varsity_2526_raw.txt', R + 'events_2526.txt', '2025-26')
S27 = seasonlib.Season(R + 'varsity_2627_raw.txt', R + 'events_2627.txt', '2026-27')
J = lambda f: json.load(open(D + f + '.json'))
T = J('teams'); LS = J('last_season'); P = J('profiles')
PROF = {str(p['key']): p for p in P['rows']}
def nz(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def is_l4jf(d): return nz(re.sub(r'\s*-\s*(XSmall|Small|Medium|Large)\s*$', '', d or '')) == 'l4juniorflex'
def size_of(d):
    m = re.search(r'(XSmall|Small|Medium|Large)\s*$', d or ''); return m.group(1) if m else None
cache = {}
# CHERRY BOMBS is last season's Show Girls renamed (Kerri, Dec 2, 2026: level trumps name)
ALIAS = {('rockcheercompany', 'cherrybombs'): ('Rock Cheer Company', 'Show Girls')}
# name-only matches to a different team (other level, other team name)
REJECT = {('thestingrayallstarscartersville', 'blackorchidrays'), ('marylandtwistersmoco', 'hail26')}
def season(sobj, prog, team):
    k = (sobj.label, prog, team)
    if k not in cache:
        q = ALIAS.get((nz(prog), nz(team)), (prog, team))
        rs, how = sobj.find(*q)
        if (nz(prog), nz(team)) in REJECT: rs, how = None, 'rejected (different team)'
        if rs:   # keep only elite D1 L4+ Junior-ish records of one team (find() already keys on program+team)
            cache[k] = (sobj.season(rs), how)
        else: cache[k] = (None, how)
    return cache[k]
def nat(s, pat):
    for n in s.get('nationals') or []:
        if re.search(pat, n['event'], re.I): return n
    return None
log = collections.Counter(); notes = []
# ---- teams (Small tab) ----
for t in T['rows']:
    if t['tab'] != 'JSlay' or t.get('ours'): continue
    s, how = season(S25, t['program'], t['team'])
    if not s:
        log['teams: no 2025-26 Varsity record'] += 1; notes.append(('none', t['program'], t['team'], how)); continue
    if how.startswith('fuzzy'): notes.append(('fuzzy', t['program'], t['team'], how, s['program'], s['team'], s['division']))
    if t.get('avg_2526') is None:
        log['teams: filled'] += 1
    else:
        log['teams: refreshed'] += 1
    t['avg_2526'], t['n_2526'], t['high_2526'], t['low_2526'], t['div_2526'] = s['avg'], s['n'], s['high'], s['low'], s['division']
    t['same_div_2526'] = is_l4jf(s['division'])
    nt = [x for x in (t.get('track_note') or '').split('; ') if x and not x.startswith('different division') and not x.startswith('was Medium')]
    if t['same_div_2526'] and size_of(s['division']) == 'Medium': nt.append('was Medium last season')
    if not t['same_div_2526']: nt.append('different division last season (%s)' % s['division'])
    t['track_note'] = '; '.join(nt)
    if not t.get('video') and s.get('high_video'):
        t['video'] = s['high_video']; t['video_label'] = '%s · %s' % (s['high_event'], s['high_date'])
# ---- last_season (Small tab): fill rows, add Small-tab teams with a 2025-26 record but no row ----
have = {(nz(r['program']), nz(r['team'])) for r in LS['rows'] if r['tab'] == 'JSlay'}
def fill_ls(r, s):
    ja, cs, nc = nat(s, 'JAMfest'), nat(s, 'CHEERSPORT'), nat(s, r'^20\d\d NCA|NCA All-Star')
    ye = (s.get('yearend') or [None])[0]
    r['avg_2526'], r['n_2526'] = s['avg'], s['n']
    r['high_ps'], r['high_comp'], r['high_date'] = s['high'], s['high_event'], s['high_date']
    if s.get('high_video'): r['video'] = s['high_video']; r['video_label'] = '%s · %s' % (s['high_event'], s['high_date'])
    for f, n in (('jamfest', ja), ('cheersport', cs), ('nca', nc)):
        if n and not r.get(f):
            r[f] = n['place_text']; r[f + '_es'] = n['es']; r[f + '_video'] = n['video']
        elif n and not r.get(f + '_video'): r[f + '_video'] = n['video']
    if ye:
        last = ye['rounds'][-1]['round'] if ye.get('rounds') else ''
        if not r.get('yearend') or not r.get('yearend_video'):
            r['yearend'] = ('%s: %s' % (last, ye['place_text'])) if last and not ye['place_text'].startswith(last) else ye['place_text']
            r['yearend_es'] = ye['es']; r['yearend_video'] = ye['video']
        if not r.get('yearend_bid'):
            r['yearend_bid'] = ('Wild Card' if ye['start'] == 'Wild Card' else 'At-Large or paid (skipped Wild Card round)') + ' · ' + ye['event']
    if not r.get('division_2526') or r['division_2526'] == 'L4 Junior - Flex - Small' and s['division'] and s['division'] != r['division_2526']:
        r['division_2526'] = s['division']
    r['same_division'] = is_l4jf(r['division_2526'])
    if not r['same_division']: r['note'] = 'different division last season (%s)' % r['division_2526']
    elif size_of(r['division_2526']) == 'Medium': r['note'] = 'was Medium last season'
for r in LS['rows']:
    if r['tab'] != 'JSlay' or r.get('ours'): continue
    s, how = season(S25, r['program'], r['team'])
    if not s: log['last_season: no record'] += 1; continue
    log['last_season: filled' if r.get('avg_2526') is None else 'last_season: refreshed'] += 1
    fill_ls(r, s)
TKEYS = {str(t['key']).split('|')[1]: t for t in T['rows'] if t['tab'] == 'JSlay'}
for e, t in TKEYS.items():
    if t.get('ours') or (nz(t['program']), nz(t['team'])) in have: continue
    s, how = season(S25, t['program'], t['team'])
    if not s: continue
    r = dict(key='JSlay|' + e, ent=int(e) if e.isdigit() else e, tab='JSlay', program=t['program'], team=t['team'], location=t.get('location') or '',
             division_2526=s['division'], note='', ours=False, jamfest='', cheersport='', nca='', jamfest_es=None, cheersport_es=None, nca_es=None,
             yearend='', yearend_es=None, yearend_video='', yearend_bid='', passing=t.get('passing') or '', instagram=t.get('instagram') or '',
             status_2627='competing', status_note='', this_season=True)
    fill_ls(r, s); LS['rows'].append(r); have.add((nz(t['program']), nz(t['team']))); log['last_season: added'] += 1
# ---- team cards: profiles for Small-tab teams (2026-27 from the crawl, 2025-26 from the season crawl) ----
for e, t in TKEYS.items():
    if t.get('ours'): continue
    p = PROF.get(e)
    s25, _ = season(S25, t['program'], t['team']); s27, _ = season(S27, t['program'], t['team'])
    if p is None:
        p = dict(key=int(e) if e.isdigit() else e, ent=int(e) if e.isdigit() else e, seasons=[]); P['rows'].append(p); PROF[e] = p; log['profiles: added'] += 1
    have_sn = {x['season'] for x in p['seasons']}
    for sn, s in (('2026-27', s27), ('2025-26', s25)):
        if s and sn not in have_sn:
            s = {k: v for k, v in s.items() if k != 'low'}; p['seasons'].append(s); log['profiles: season added ' + sn] += 1
        elif s and sn == '2026-27':   # refresh this season from the crawl (results through Dec 6)
            i = next(i for i, x in enumerate(p['seasons']) if x['season'] == sn)
            old = p['seasons'][i]; s = {k: v for k, v in s.items() if k != 'low'}; s['bids'] = old.get('bids') or []; p['seasons'][i] = s
    p['seasons'].sort(key=lambda x: x['season'], reverse=True)
# ---- this-season status for last season's teams: every 2026-27 Varsity division (all levels), every name variant ----
SEEN = collections.defaultdict(set)
for r in S27.lines: SEEN[(nz(r['prog']), seasonlib.tcore(r['team']))].add(r['div'])
def find_divs(prog, team):
    tc = seasonlib.tcore(team); pw = seasonlib.words(prog); out = set()
    for (p, t), dvs in SEEN.items():
        if not (t == tc or (len(min(t, tc, key=len)) >= 4 and (t.startswith(tc) or tc.startswith(t)))): continue
        if p == nz(prog) or p[:6] == nz(prog)[:6] or (pw and pw & seasonlib.words(p)): out |= dvs
    return out
for r in LS['rows']:
    if r['tab'] != 'JSlay' or r.get('ours') or r.get('status_2627') == 'competing': continue
    dvs = {re.sub(r'\s-\s[A-D]$', '', d) for d in find_divs(r['program'], r['team'])}
    if not dvs: continue
    if any(is_l4jf(d) for d in dvs):
        r['status_2627'] = 'competing'; r['this_season'] = True; r['status_note'] = ''; log['status: now competing'] += 1
    else:
        r['status_2627'] = 'other'; r['status_note'] = 'Competing in %s this season' % sorted(dvs)[0]; log['status: other division'] += 1
for f, d in (('teams', T), ('last_season', LS), ('profiles', P)): json.dump(d, open(D + f + '.json', 'w'))
for k, v in sorted(log.items()): print(k, v)
for n in notes: print(*n)
