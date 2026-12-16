"""Likely-to-pass flags for every team on every bid list, at every level (Kerri, Dec 14, 2026).
Usage (repo root): python3 tools/weekly/passing.py [--write]
Run after bids_csv.py --write and before bid_odds.py / race.py.

A team is tagged "Likely to pass" (amber; stays in every list, left out of bid chances unless added back) when:
 (a) this season it outscored a Summit or Youth Summit bid winner at the same event and has no bid of its own.
     Summit bids: same level (L1, L2, L3, L4, L4.2, L5, L6), non-Youth divisions. Youth Summit bids: any Youth division.
     Not counted: a team from the same program and division as a bid winner there (one bid per program location per
     division), D2 teams, and divisions not offered at the year-end event.
 (b) it won a national title in 2025-26 (1st in its division's final round at JAMfest Cheer Super Nationals,
     CHEERSPORT Nationals or NCA All-Star Nationals) and did not compete at The Summit or The Youth Summit.
     Matched on the same program and the same team name only (no renamed-team guesses).
 (c) a program rule or a team Kerri named (PROGRAM_RULES below). Teams Kerri named whose passing is only a past pattern (TEAM_RULES) count as 'lastyear': they stay in the race for every bid (Dec 15, 2026: "I don't KNOW that Cheer Athletics Denver doesn't take their teams").
Teams already holding a Summit or Youth Summit bid are never flagged (rules a and b).

Inputs: data-raw/bids/varsity_bids_*.csv (all weeks), data-raw/varsity_2627_raw.txt + events_2627.txt,
data-raw/varsity_2526_raw.txt + events_2526.txt, data-raw/d2_teams.txt.
Writes the `passing` reason on data/bidfield.json, competitions.json, teams.json and last_season.json rows.
"""
import sys as _sys, os as _os2; _sys.path.insert(0, _os2.path.dirname(_os2.path.abspath(__file__))); import bidfix as _bidfix
import csv, glob, json, re, sys, datetime, collections
WRITE = '--write' in sys.argv
D = 'data/'

def n(s): return re.sub(r'[^a-z0-9]', '', re.sub(r'\(.*?\)|\[.*?\]', '', str(s or '')).lower())
GENERIC = {'the','all','star','stars','allstars','allstar','athletics','athletic','cheer','cheerleading','elite','and','of','co',
           'academy','company','tumble','tumbling','team','teams','club','gym','sports','spirit','dance','az','tx','ca','fl','ga','oh','pa','nj','ny'}
def words(s): return [w for w in re.findall(r'[a-z0-9]+', re.sub(r'all[- ]?stars?', 'allstars', str(s or '').lower())) if w not in GENERIC and len(w) >= 3]
PROG_ALIAS = {'diamondallstars': 'diamondsallstars'}
def pmatch(a, b):
    na, nb = n(a), n(b); na = PROG_ALIAS.get(na, na); nb = PROG_ALIAS.get(nb, nb)
    if not na or not nb: return False
    if na == nb or (len(na) > 5 and len(nb) > 5 and (na in nb or nb in na)): return True
    wa, wb = words(a), words(b)
    return bool(wa and wb and wa[0] == wb[0])

# ---- rules Kerri gave by name ----
# program (normalized, exact) -> (which bids, reason)
PROGRAM_RULES = {
    'americancheer': ('youth', 'American Cheer doesn’t take teams to the Youth Summit.'),   # Kerri, Dec 14, 2026
}
# (program normalized, team normalized) -> reason
TEAM_RULES = {
    ('cheerathleticsdenver', 'yet1'): 'Program usually passes on Youth Summit bids.',
    ('cheerathleticsdenver', 'polar'): 'Passed on Youth Summit bids in 2025-26.',
    ('cheerathleticsdenver', 'ic3y'): 'Program usually passes on Youth Summit bids.',
}

BAD = re.compile(r'Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|Open|\bL\d\.\d -|L[123]\.\d\b', re.I)
def lvl(d):
    d = str(d or '').upper()
    m = re.search(r'L(\d(?:\.\d)?)', d)
    return m.group(1) if m else None
def youth(d): return 'YOUTH' in str(d).upper()
def eligible(div):
    """Divisions offered at The Summit or Youth Summit (D1 elite)."""
    if not div or BAD.search(div): return False
    lv = lvl(div)
    if not lv: return False
    if youth(div): return lv in ('1', '2', '3', '4', '5')
    if lv == '6' and 'JUNIOR' not in div.upper(): return False   # only L6 Junior goes to The Summit; L6 Senior (incl. Coed) is Worlds
    return True
D2 = set(); D2PROG = set()   # programs with any D2 team (Dec 14, 2026)
for ln in open('data-raw/d2_teams.txt', encoding='utf-8'):
    if ln.startswith('#') or '|' not in ln: continue
    p = ln.rstrip('\n').split('|')
    if len(p) >= 4: D2.add((n(p[2]), n(p[3]))); D2PROG.add(n(p[2]))

def load_raw(path):
    """(eid, division, prog, team) -> final event score, plus best round info."""
    PRI = {'Finals': 5, 'Day 2': 4, 'Semi-Finals': 3, 'Day 1': 2, 'Prelims': 1, 'Wild Card': 0}
    out = {}
    for ln in open(path, encoding='utf-8'):
        p = ln.rstrip('\n').split('|')
        if len(p) < 9: continue
        eid, div, rnd, rank, prog, team = p[:6]
        try: es = float(p[8])
        except ValueError: continue
        k = (eid, div, prog, team); pr = PRI.get(rnd, 0)
        try: rk = int(rank)
        except ValueError: rk = None
        if k not in out or pr > out[k]['pri']:
            out[k] = dict(pri=pr, es=es, rank=rk, round=rnd)
    return out
def load_events(path):
    EV = {}
    for ln in open(path, encoding='utf-8'):
        p = ln.rstrip('\n').split('|')
        if len(p) >= 4:
            end = datetime.datetime.fromisoformat(p[3].replace('+0000', '+00:00')) - datetime.timedelta(hours=8)
            st = datetime.datetime.fromisoformat(p[2].replace('+0000', '+00:00')) - datetime.timedelta(hours=8)
            EV[p[0]] = (re.sub(r'^20\d\d ', '', p[1]).replace(' DI/DII', ''), st.date(), end.date())
    return EV
def dlabel(st, en):
    M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
    if st == en: return f'{M[st.month-1]} {st.day}, {st.year}'
    if st.month == en.month: return f'{M[st.month-1]} {st.day}-{en.day}, {en.year}'
    return f'{M[st.month-1]} {st.day}-{M[en.month-1]} {en.day}, {en.year}'

R27 = load_raw('data-raw/varsity_2627_raw.txt'); EV27 = load_events('data-raw/events_2627.txt')
R26 = load_raw('data-raw/varsity_2526_raw.txt'); EV26 = load_events('data-raw/events_2526.txt')

# ---- this season's Summit and Youth Summit bids (every weekly CSV) ----
TRACK = {'thesummit': 'Summit', 'theyouthsummit': 'Youth Summit', 'summityouthchampionship': 'Youth Summit'}
BT = {'atlarge': 'At-Large', 'wildcard': 'Wild Card', 'partialpaid': 'Partial-Paid', 'paid': 'Full Paid', 'fullpaid': 'Full Paid'}
BIDS = []
for f in sorted(glob.glob('data-raw/bids/varsity_bids_*.csv')):
    for r in map(_bidfix.fix, csv.DictReader(open(f, encoding='utf-8-sig'))):
        tier = TRACK.get(n(r['summit_tier'])); b = BT.get(n(r['bid_type']))
        if tier and b:
            BIDS.append(dict(tier=tier, bid=b, prog=r['program_name'].strip(), team=r['team_name'].strip(), div=r['division'].strip(), event=r['event_name'].strip(), reveal=(r.get('reveal_date') or '').strip()))
def holds_bid(prog, team):
    return any(n(x['team']) == n(team) and pmatch(x['prog'], prog) for x in BIDS)

# event of each bid: the winner's own 2026-27 events whose name contains the reveal's event words
TE = collections.defaultdict(set)
for (eid, div, prog, team) in R27: TE[(prog, n(team))].add(eid)
def ewords(s):
    s = str(s).lower().replace('national cheerleaders association', 'nca').replace('spirit sports cheer & dance', 'spirit sports')
    return set(re.findall(r'[a-z0-9]+', s)) - {'the', 'showdown', 'classic', 'challenge', 'nationals', 'regional', 'grand', 'championships', 'dance', 'cheer', 'di', 'dii', 's', '2026', '2027'}
def event_of(x):
    cands = set()
    for (p, t), eids in TE.items():
        if t == n(x['team']) and pmatch(p, x['prog']): cands |= eids
    ew = ewords(x['event'])
    # a bid can only come from an event that ended on or before its reveal (Dec 14, 2026: Stingray Gold's Dec 7 Cartersville bid was
    # tied to ASC Battle Under the Big Top, Dec 12-13, because Gold's Cartersville score isn't on Varsity)
    try: rv = datetime.date.fromisoformat(x.get('reveal', ''))
    except ValueError: rv = None
    cands = {e for e in cands if e in EV27 and (rv is None or EV27[e][2] <= rv)}
    hits = [e for e in cands if ew <= ewords(EV27[e][0])]
    # Varsity's CSV words event names its own way (Dec 14, 2026: "Aloha Spirit Championships Gatlinburg - Showdown" = Aloha Gatlinburg Showdown)
    if not hits and ew: hits = [e for e in cands if ewords(EV27[e][0]) and ewords(EV27[e][0]) <= ew]
    # "Grand Nationals" and the like (no place words): the winner's only event before the reveal. A named place that matches none of the
    # winner's Varsity events means the bid came from an event that isn't on Varsity TV (Dec 14, 2026: Cheer Athletics St. Louis bids from
    # "St. Louis - Nationals" were tied to WSF Grand Nationals and flagged ATA Gold, Hot Shots, Princesses, Secret and Drizzle by mistake)
    if not hits and len(cands) == 1 and not ew: hits = list(cands)
    return hits[0] if len(hits) == 1 else None
for x in BIDS: x['eid'] = event_of(x)
BYEV = collections.defaultdict(list)
for k, v in R27.items(): BYEV[k[0]].append((k, v))

FLAG = {}   # (prog normalized, team normalized) -> (reason, prog, team)
PRANK = {'Wild Card': 1, 'At-Large': 2, 'Partial-Paid': 3, 'Full Paid': 4}
def flag(prog, team, reason, kind='type', rank=0):
    """kind: 'type' = passed on a bid this season (rank = that bid's rank: Wild Card 1, At-Large 2, Partial-Paid 3, Full Paid 4; the team stays
    in the race for bids above it), 'lastyear' = skipped the year-end event last season, nothing known this season (stays in the race for every bid).
    A 'type' flag beats a 'lastyear' flag; between 'type' flags the highest passed bid wins."""
    k = (n(prog), n(team))
    cur = FLAG.get(k)
    if cur is None or (kind == 'type' and (cur[3] != 'type' or rank > cur[4])): FLAG[k] = (reason, prog, team, kind, rank)

# ---- rule (a) ----
unplaced = 0
for x in BIDS:
    eid = x['eid']
    if not eid: unplaced += 1; continue
    rows = BYEV[eid]
    # the winner's row must be at the bid's level (Dec 14, 2026: Woodlands Elite - Houston Rangers, L4.2 Senior, was matched to
    # Woodlands Elite - OR Rangers, L1 Youth, and wrongly flagged All-Star Revolution UNITY)
    win = [(k, v) for k, v in rows if n(k[3]) == n(x['team']) and pmatch(k[2], x['prog']) and lvl(k[1]) == lvl(x['div'])]
    if not win: unplaced += 1; continue
    wk, wv = max(win, key=lambda kv: kv[1]['es'])
    if (n(wk[2]), n(wk[3])) in D2: continue   # Youth Summit bids split D1/D2: only compare against D1 winners
    # Varsity's Youth Summit list doesn't say D1 or D2: a winner from a program with D2 teams may hold a D2 bid, so it can't
    # show that a D1 team passed (Dec 14, 2026: Helix Athletics Blush and Luxe Cheer Bliss, America's Best Grand Nationals)
    if x['tier'] == 'Youth Summit' and n(wk[2]) in D2PROG: continue
    wdiv, wes = wk[1], wv['es']
    winners_here = [(k[2], k[1]) for y in BIDS if y['eid'] == eid for k, v in rows if n(k[3]) == n(y['team']) and pmatch(k[2], y['prog'])]
    for (e, div, prog, team), v in rows:
        if v['es'] <= wes or not eligible(div): continue
        if x['tier'] == 'Youth Summit':
            if not youth(div): continue
        else:
            if youth(div) or lvl(div) != lvl(wdiv): continue
        if (n(prog), n(team)) in D2 or holds_bid(prog, team): continue
        if any(pmatch(p, prog) and d == div for p, d in winners_here): continue
        nm, st, en = EV27[eid]
        flag(prog, team, f'Outscored {x["team"]} ({x["bid"]}) at {nm} ({dlabel(st, en)}) without taking a bid.', 'type', PRANK[x['bid']])

# ---- rule (b) ----
NATS = {'14478939', '14478875', '14478911'}       # JAMfest Cheer Super Nationals, CHEERSPORT Nationals, NCA All-Star Nationals (2025-26)
YEAREND = {'14478856', '14478867'}                # The Summit 2026, The Youth Summit 2026
went = {(n(k[2]), n(k[3])) for k in R26 if k[0] in YEAREND}
# a year-end entry under a longer name counts too (Dec 14, 2026: Florida Top Dog Aces won the 2026 Youth Summit as "Aces-Lakewood Ranch")
WENT_FULL = [(k[2], n(k[3])) for k in R26 if k[0] in YEAREND]
def went_ye(prog, team):
    t = n(team)
    return (n(prog), t) in went or any(pmatch(p, prog) and (wt.startswith(t) or t.startswith(wt)) for p, wt in WENT_FULL)
for (eid, div, prog, team), v in R26.items():
    if eid not in NATS or v['rank'] != 1 or v['round'] not in ('Finals', 'Day 2') or not eligible(div): continue
    if went_ye(prog, team) or (n(prog), n(team)) in D2: continue
    if holds_bid(prog, team): continue
    nm, st, en = EV26[eid]
    flag(prog, team, f'Won {re.sub(r" - [A-D]$", "", div)} at {nm} ({dlabel(st, en)}) and skipped The {"Youth " if youth(div) else ""}Summit.', 'lastyear', 0)

# ---- apply ----
def reason_for(r):
    return info_for(r)[0]
def info_for(r):
    """(reason, kind, rank). kind 'program' = a program rule or team Kerri named: out of the laps, listed in the heat."""
    pn, tn = n(r.get('program')), n(r.get('team'))
    if (pn, tn) in TEAM_RULES: return (TEAM_RULES[(pn, tn)], 'lastyear', 0)   # a past pattern, not known for this season
    pr = PROGRAM_RULES.get(pn)
    div = r.get('division') or r.get('group') or r.get('div_2526') or ''
    if pr and (pr[0] != 'youth' or youth(div) or r.get('tab') == 'Y2K'): return (pr[1], 'program', 0)
    if r.get('holds') or (r.get('bid') or '').split(' · ')[0] in ('Wild Card', 'At-Large', 'Partial-Paid', 'Full Paid'): return ('', '', 0)
    if (n(r.get('program')), n(r.get('team'))) in HELD: return ('', '', 0)   # holds a bid on another list (Dec 14, 2026: Stingray Fury)
    f = FLAG.get((pn, tn))
    if not f:
        for (fp, ft), v in FLAG.items():
            if ft == tn and pmatch(v[1], r.get('program')): f = v; break
    return (f[0], f[3], f[4]) if f else ('', '', 0)
HELD = set()   # teams the dashboard already shows with a bid (bids from reveals before the saved CSVs, e.g. November)
for fn in ('bidfield.json', 'competitions.json', 'teams.json'):
    try: d0 = json.load(open(D + fn))
    except FileNotFoundError: continue
    for r in (d0['rows'] if isinstance(d0, dict) else d0):
        if r.get('holds') or (r.get('bid') or '').split(' · ')[0] in ('Wild Card', 'At-Large', 'Partial-Paid', 'Full Paid'):
            HELD.add((n(r.get('program')), n(r.get('team'))))
changes = collections.Counter(); seen = {}
for fn in ('bidfield.json', 'competitions.json', 'teams.json', 'last_season.json'):
    try: d = json.load(open(D + fn))
    except FileNotFoundError: continue
    rows = d['rows'] if isinstance(d, dict) else d
    for r in rows:
        if 'program' not in r: continue
        new, kind, rank = info_for(r)
        if kind: r['pass_kind'], r['pass_rank'] = kind, rank
        else: r.pop('pass_kind', None); r.pop('pass_rank', None)
        if (r.get('passing') or '') != new:
            changes[fn] += 1
            if new: seen[(r.get('program'), r.get('team'))] = new
        r['passing'] = new
    if WRITE: json.dump(d, open(D + fn, 'w'), ensure_ascii=False)
print('bids read', len(BIDS), '· bids not tied to an event', unplaced, '· teams flagged anywhere', len(FLAG))
print('rows changed', dict(changes))
for (p, t), why in sorted(seen.items()): print(f'  {p} · {t}: {why}')
if not WRITE: print('(report only; run with --write to save)')
