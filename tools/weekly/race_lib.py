"""Shared bid race engine (Kerri's Bid race redesign, Dec 11, 2026).

One simulation of a whole bid field, used by race.py (weekly, season averages) and live.py (comp weekend, Day 1 / final scores).
Every number on the Bid race page for an event comes from the same run, so our teams' chances always agree with each other
and with At a Glance.

field: list of dicts with
  id, program, team, division, lv (level for rotation), h (rank of bid already held), passing (bool), ours_tab (tab name or None),
  show (score shown on the page, or None), how ('avg' | 'tsn' | 'day1' | 'final' | 'none'), n (events), ent, video, d1 (dict or None)
S: numpy array (len(field), NSIM) of simulated event scores, one column per simulated competition.
kind: 'summit_gn' (level rotation, Full Paid + At-Large), 'youth_gn' (Partial-Paid + At-Large, no rotation), 'nat' (division winner).
"""
import collections
import numpy as np

RANK = {'': 0, None: 0, 'Wild Card': 1, 'At-Large': 2, 'Partial-Paid': 3, 'Partial Paid': 3, 'Full Paid': 4, 'Paid': 4}
HOLDNAME = {1: 'Wild Card', 2: 'At-Large', 3: 'Partial-Paid', 4: 'Full Paid'}
LEVELS = ['L1', 'L2', 'L3', 'L4', 'L4.2', 'L5', 'L6']


def counts(field, S, alloc):
    """Run the allocation on every simulated competition. Returns per-team Counter of bid types and per-level stats."""
    n, nsim = S.shape
    per = [collections.Counter() for _ in range(n)]
    lv_paid = collections.Counter(); lv_two = collections.Counter(); lv_bids = collections.defaultdict(collections.Counter)
    ids = [f['id'] for f in field]
    for j in range(nsim):
        teams = [dict(id=ids[i], lv=field[i]['lv'], h=field[i]['h'], s=float(S[i, j])) for i in range(n)]
        g = alloc(teams)
        by = collections.Counter()
        for i, f in enumerate(field):
            b = g.get(ids[i])
            if b:
                per[i][b] += 1; by[f['lv']] += 1
                if b in ('Full Paid', 'Partial-Paid'): lv_paid[f['lv']] += 1
        for lv, c in by.items():
            lv_bids[lv][c] += 1
            if c >= 2: lv_two[lv] += 1
    return per, lv_paid, lv_two, lv_bids


def ladder(field, S, alloc, ui, scores, to_event=None):
    """Our chance of each bid if our event score (or Day 2 score, via to_event) is exactly each value."""
    out = []
    n, nsim = S.shape
    ids = [f['id'] for f in field]
    for sc in scores:
        ev = to_event(sc) if to_event else sc
        c = collections.Counter()
        for j in range(nsim):
            teams = [dict(id=ids[i], lv=field[i]['lv'], h=field[i]['h'], s=(ev if i == ui else float(S[i, j]))) for i in range(n)]
            b = alloc(teams).get(ids[ui])
            if b: c[b] += 1
        out.append(dict(score=sc, any=round(sum(c.values()) / nsim, 3), paid=round((c['Full Paid'] + c['Partial-Paid']) / nsim, 3)))
    return out


def team_rows(field, per, nsim):
    rows = []
    for i, f in enumerate(field):
        c = per[i]
        rows.append(dict(id=f['id'], ent=f.get('ent'), program=f['program'], team=f['team'], division=f['division'], lv=f['lv'],
                         show=None if f.get('show') is None else round(f['show'], 2), how=f.get('how', 'none'), n=f.get('n', 0),
                         h=f['h'], holds=HOLDNAME.get(f['h'], ''), passing=bool(f.get('passing')), ours_tab=f.get('ours_tab'),
                         video=f.get('video') or '', d1=f.get('d1'), d2=f.get('d2'), final=f.get('final'), w1=f.get('w1'),
                         fp=round(c['Full Paid'] / nsim, 3), pp=round(c['Partial-Paid'] / nsim, 3), al=round(c['At-Large'] / nsim, 3),
                         any=round(sum(c.values()) / nsim, 3)))
    return rows


def laps(field, lv_paid, lv_two, nsim):
    """Level medals for the two laps: projected order if every team scores as shown (teams with no score go last)."""
    by = collections.defaultdict(list)
    for f in field:
        if f.get('passing') or f['h'] >= 4: continue   # a Full Paid holder has nothing left to win here
        by[f['lv']].append(f)
    levels = []
    for lv in sorted(by, key=lambda x: LEVELS.index(x) if x in LEVELS else 99):
        # a team holding Wild Card, At-Large or Partial-Paid can't take another At-Large: LAP 2 counts teams with no bid
        sc = sorted([f for f in by[lv] if f.get('show') is not None], key=lambda f: -f['show'])
        free = [f for f in sc if f['h'] == 0]
        top = sc[0] if sc else None
        second = next((f for f in free if f is not top), None)
        med = lambda f: None if f is None else dict(team=f['team'], program=f['program'], ent=f.get('ent'), score=round(f['show'], 2), id=f['id'])
        levels.append(dict(lv=lv, n=len(by[lv]), p_paid=round(lv_paid[lv] / nsim, 3), p_two=round(lv_two[lv] / nsim, 3), top=med(top), second=med(second)))
    key1 = lambda L: (L['top'] is None, -(L['top']['score'] if L['top'] else 0))
    key2 = lambda L: (L['second'] is None, -(L['second']['score'] if L['second'] else 0))
    lap1 = [L['lv'] for L in sorted(levels, key=key1)]
    lap2 = [L['lv'] for L in sorted(levels, key=key2)]
    return levels, lap1, lap2
