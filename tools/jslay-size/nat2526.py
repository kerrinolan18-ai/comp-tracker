"""Last season's L4 Junior Flex Small and Medium results at JAMfest, CHEERSPORT, NCA and The Summit
(read from Varsity TV Dec 4, 2026; NCA from the main dashboard's lastcomp). Adds dataset nat2526 and fills the Small tab's 2025-26 rows."""
import json, re
nk = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower())
D = 'data/'
EV = {'JAM': ('JAMfest Cheer Super Nationals', 'Jan 17-18, 2026'), 'CS': ('CHEERSPORT Nationals', 'Feb 13-15, 2026'),
      'NCA': ('NCA All-Star Nationals', 'Feb 27-Mar 1, 2026'), 'SUM': ('The Summit', 'Apr 30-May 3, 2026')}
P = json.load(open('/home/claude/comp-tracker/data/profiles.json'))['rows']
ENT = {}
for p in P:
    for s in p['seasons']:
        if s['season'] == '2025-26': ENT.setdefault((nk(s['program']), nk(s['team'])), p['key'])
def ent_for(prog, team):
    k = (nk(prog), nk(team))
    if k in ENT: return ENT[k]
    for kk, v in ENT.items():
        if kk[1] == k[1] and (kk[0][:8] == k[0][:8]): return v
    return ''
rows = []
for ln in open('nat2526_raw.txt'):
    if ln.startswith('#') or not ln.strip(): continue
    ev, sz, rnd, rk, prog, team, ps, es = ln.rstrip('\n').split('|')
    ps = float(ps); es = float(es) if es else None
    rows.append(dict(event=ev, size=sz, round=rnd, rank=int(rk), program=prog, team=team, ps=ps, es=es,
                     score=es if es is not None else ps))
lc = json.load(open(D + 'lastcomp.json'))['rows']
for r in lc:
    if r['tab'] == 'JSlay' and r['comp'] == 'NCA' and re.match(r'L4 Junior - Flex - (Small|Medium)', r['division'] or ''):
        sz = re.search(r'(Small|Medium)', r['division']).group(1)
        rows.append(dict(event='NCA', size=sz, round='Finals', rank=r['place'], program=r['program'], team=r['team'], ps=r.get('high'), es=r['es'], score=r['es']))
for i, r in enumerate(rows):
    r['key'] = '%s|%s|%s|%s' % (r['event'], r['size'], nk(r['program']), nk(r['team']))
    r['event_name'], r['date'] = EV[r['event']]
    r['ent'] = str(ent_for(r['program'], r['team']))
json.dump(dict(rows=rows), open(D + 'nat2526.json', 'w'))
print('nat2526 rows', len(rows), {(e, s): sum(1 for r in rows if r['event'] == e and r['size'] == s) for e in EV for s in ('Small', 'Medium')})

# Small tab 2025-26: fill nationals / Summit placements and add Small teams that were missing
LS = json.load(open(D + 'last_season.json'))['rows']
T = [t for t in json.load(open(D + 'teams.json'))['rows'] if t['tab'] == 'JSlay']
tnames = {(nk(t['program'])[:8], nk(t['team'])) for t in T}
def find_row(prog, team):
    for r in LS:
        if r['tab'] == 'JSlay' and nk(r['team']) == nk(team) and nk(r['program'])[:8] == nk(prog)[:8]: return r
    return None
FLD = {'JAM': 'jamfest', 'CS': 'cheersport', 'NCA': 'nca'}
added = filled = 0
for r in [x for x in rows if x['size'] == 'Small']:
    row = find_row(r['program'], r['team'])
    if row is None:
        e = r['ent'] or ('v:' + nk(r['program']) + '|' + nk(r['team']))
        row = dict(key='JSlay|' + e, ent=int(e) if e.isdigit() else e, tab='JSlay', avg_2526=None, n_2526=0, program=r['program'], team=r['team'],
                   location='', division_2526='L4 Junior - Flex - Small', same_division=True, note='', ours=False, high_ps=None, high_comp='', high_date='',
                   video='', video_label='', jamfest='', cheersport='', nca='', yearend='', yearend_bid='', jamfest_es=None, cheersport_es=None, nca_es=None,
                   yearend_es=None, passing='', status_2627='competing' if (nk(r['program'])[:8], nk(r['team'])) in tnames else 'unseen', status_note='', this_season=False)
        row['this_season'] = row['status_2627'] == 'competing'
        LS.append(row); added += 1
    if r['event'] in FLD:
        f = FLD[r['event']]
        if not row.get(f):
            row[f] = '%s' % r['rank']; row[f + '_es'] = r['es']; filled += 1
    else:
        if not row.get('yearend'):
            row['yearend'] = '%s: %s%s' % (r['round'], {1:'1st',2:'2nd',3:'3rd'}.get(r['rank'], '%dth' % r['rank']), '' if r['round'] == 'Finals' else ', did not advance')
            row['yearend_es'] = r['score']; filled += 1
    if row.get('high_ps') is None or (r['score'] or 0) > (row.get('high_ps') or 0):
        if row.get('avg_2526') is None:
            row['high_ps'] = r['score']; row['high_comp'] = EV[r['event']][0]; row['high_date'] = EV[r['event']][1]
json.dump(dict(rows=LS), open(D + 'last_season.json', 'w'))
print('Small tab 2025-26: added', added, 'filled', filled, 'total JSlay rows', sum(1 for r in LS if r['tab'] == 'JSlay'))
