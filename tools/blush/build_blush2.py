"""Blush tab, part 2 (Dec 9, 2026): competitions (Champs, TSN Super Six), season schedule (same as C3),
last season's competitions (L1 Junior at Champs, Spirit Sports, Aloha, UCA), last season's bid winners, and Blush's TSN score.
Run after build_blush.py, from the repo root."""
import json, re, sys
sys.path.insert(0, 'tools/weekly')
import seasonlib
TAB = 'Blush'; D = 'data/'; R = 'data-raw/'
J = lambda f: json.load(open(D + f + '.json'))
def nk(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
def pk(p): return nk(re.sub(r'\[(.*?)\]', r'\1', str(p or '')))
E = json.load(open('/home/claude/blush/ents.json')); BLUSH = E['blush']; ENTS = E['ents']
def ent_of(prog, team):
    k = '%s|%s' % (pk(prog), seasonlib.tcore(team))
    if k in ENTS: return ENTS[k]
    for kk, v in ENTS.items():
        p, t = kk.split('|')
        if t == seasonlib.tcore(team) and len(p) >= 8 and p[:8] == pk(prog)[:8]: return v
    return 'x:%s|%s' % (nk(prog), nk(team))
TEAMS = {int(t['key'].split('|')[1]): t for t in J('teams')['rows'] if t['tab'] == TAB}

# ---------- competitions ----------
C = J('competitions'); C['rows'] = [r for r in C['rows'] if r['tab'] != TAB]
def crow(comp, ent, times, **kw):
    t = TEAMS[ent]
    r = dict(key='%s|%s|%s' % (TAB, comp, ent), tab=TAB, comp=comp, ent=ent, program=t['program'], team=t['team'], athletes=None, in_division=True,
        ours=t['ours'], projected=None, sd=None, events_2627=0, confidence='', win=None, win_with_unknown=None, video=t['video'], video_label=t['video_label'],
        instagram=t['instagram'], vs_us='', bid='', avg_2627=None, n_2627=0, avg_2526=t['avg_2526'], n_2526=t['n_2526'], div_2526=t['div_2526'],
        passing=t['passing'], holds='', size=t['size'], size_source=t.get('size_source', ''), note='', times=times)
    r.update(kw); return r
JW = next(e for e, t in TEAMS.items() if t['team'] == 'Junior White')
C['rows'] += [
    crow('CHAMPS', BLUSH, [['Sat', '2:04 PM MT'], ['Sun', '12:34 PM MT']]),   # the only D1 L1 Junior team at Champs (the rest of the division is D2)
    crow('SUPER6', BLUSH, [['Sat', '2:00 PM PT'], ['Sun', '11:00-11:20 AM PT']]),
    crow('SUPER6', JW, [['Sat', '1:55 PM PT'], ['Sun', '11:00-11:20 AM PT']])]
json.dump(C, open(D + 'competitions.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# teams: who we face where
T = J('teams')
for t in T['rows']:
    if t['tab'] == TAB and int(t['key'].split('|')[1]) == JW: t['faces_us_at'] = 'SUPER6'
json.dump(T, open(D + 'teams.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- season: same schedule as C3 ----------
S = J('season'); S['rows'] = [r for r in S['rows'] if r['tab'] != TAB]
for r in [r for r in S['rows'] if r['tab'] == 'C3']:
    r2 = dict(r, tab=TAB, key='%s|%s' % (TAB, r['comp']))
    if r['comp'] in ('SPIRIT', 'ALOHA', 'UCA'): r2['list_status'] = 'coming soon'
    if r['comp'] == 'CHAMPS': r2['list_status'] = 'shared'
    S['rows'].append(r2)
json.dump(S, open(D + 'season.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- Blush's TSN score (Kerri, Dec 9, 2026): 43.7 raw on the L1 46-point sheet, deductions not given (0) ----------
M = J('manual'); M['rows'] = [r for r in M['rows'] if r['tab'] != TAB]
M['rows'].append(dict(id='Blush_TSN', at='2026-12-09T20:15:00.000Z', comp='TSN', ded1=0, ded2=None, es=95.0, place=None, ps1=95.0, ps2=None,
    raw1=43.7, raw2=None, tab=TAB, video='https://www.youtube.com/watch?v=BnueSmEV3JQ', w1=None))
json.dump(M, open(D + 'manual.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- last season's competitions: L1 Junior (every size, D1) ----------
S25 = seasonlib.Season(R + 'varsity_2526_raw.txt', R + 'events_2526.txt', '2025-26')
LASTEV = {'CHAMPS': ('14478978', 'ASCS Champs Grand Nationals', 'Dec 20-21, 2025'), 'SPIRIT': ('14479093', 'Spirit Sports Grand Nationals', 'Jan 30-Feb 1, 2026'),
          'ALOHA': ('14478952', 'Aloha Grand Nationals (Phoenix)', 'Mar 6-8, 2026'), 'UCA': ('14479082', 'UCA & UDA All Star Nationals', 'Mar 13-15, 2026')}
LB = J('lastbids'); LB['rows'] = [r for r in LB['rows'] if r['tab'] != TAB]
def is_l1j(d): return bool(re.match(r'L1 Junior(\s-\s(XSmall|Small|Medium|Large))?$', (d or '').strip()))
for r in [r for r in LB['rows'] if r['tab'] == 'C3']:
    LB['rows'].append(dict(r, tab=TAB, key=TAB + r['key'][2:], same_div=is_l1j(r['division']) and not re.search(r'Medium', r['division'])))
json.dump(LB, open(D + 'lastbids.json', 'w'), ensure_ascii=False, separators=(',', ':'))
BIDWON = {(r['comp'], nk(r['program']), nk(r['team'])): r['bid'] for r in LB['rows'] if r['tab'] == TAB}
def ordn(n): return str(n) + ('th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th'))
LC = J('lastcomp'); LC['rows'] = [r for r in LC['rows'] if r['tab'] != TAB]
n = 0
for comp, (eid, name, date) in LASTEV.items():
    for r in S25.recs:
        if r['eid'] != eid or not is_l1j(r['base']): continue
        m = re.search(r'(XSmall|Small|Medium|Large)$', r['base']); size = m.group(1) if m else 'Unknown'
        rounds = r['rounds'] if isinstance(r['rounds'], list) else []
        rd = [dict(round=x.get('round'), rank=x.get('rank'), ps=x.get('ps'), ded=x.get('ded', 0), video=x.get('video', '')) for x in rounds]
        place = r['final_rank']; brk = r['brk']
        pt = ordn(place) + ((' in Break %s; %s of %d overall' % (brk, ordn(r['overall']), r['n_overall'])) if brk else '')
        if r.get('tied', 1) > 1: pt += ' (tied, %d teams)' % r['tied']
        e = BLUSH if (nk(r['prog']) == 'thecaliforniaallstarssanmarcos' and nk(r['team']) == 'blush') else ent_of(r['prog'], r['team'])
        LC['rows'].append(dict(key='%s|%s|%s|%s|%s' % (TAB, comp, nk(r['prog']), nk(r['team']), nk(r['base'])), tab=TAB, comp=comp, event=name, date=date,
            ent=e, program=r['prog'], team=r['team'], division=r['base'], size=size, in_division=size in ('Small', 'Unknown'), own_div=False,
            overall=r['overall'], place=place, brk=brk, tie=r.get('tied', 1), place_text=pt, es=r['es'], high=r['best_ps'], rd=rd,
            bid=BIDWON.get((comp, nk(r['prog']), nk(r['team'])), ''), ours=e == BLUSH, video=r['video'], size_source='Varsity division'))
        n += 1
json.dump(LC, open(D + 'lastcomp.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('competitions +3, season rows +%d, last-season comp rows %d, last bids %d' % (sum(1 for r in S['rows'] if r['tab'] == TAB), n, sum(1 for r in LB['rows'] if r['tab'] == TAB)))

# ---------- bid field at Champs: the same Summit field as C3 (every Summit-eligible D1 team at Champs), Blush as ours ----------
for f in ('bidfield', 'bidinfo'):
    X = J(f); X['rows'] = [r for r in X['rows'] if r['tab'] != TAB]
    add = []
    for r in X['rows']:
        if r['tab'] == 'C3' and r['comp'] == 'CHAMPS':
            r2 = dict(r, tab=TAB, key=TAB + r['key'][2:])
            if f == 'bidfield': r2['ours'] = ('San Marcos' in r['program'] and r['team'] == 'Blush')
            add.append(r2)
    X['rows'] += add; json.dump(X, open(D + f + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f, len(add))
