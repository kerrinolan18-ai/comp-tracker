"""Weekly bid race data (Kerri's Bid race redesign, Dec 11, 2026). Run after bid_odds.py, in the same folder.

Inputs (same folder as bid_odds.py, /home/claude/live/): bidfield.json, all_2627.txt, manual.json; optional varsity_bids.csv (Varsity's bid CSV,
for bids actually awarded at an event once revealed).
Output: out_race.json, one row per tab|comp, copied to data/race.json.

One shared simulation per event and bid pool (The Summit field, the Youth Summit field, each nationals division), so every one of our
teams in the same race gets its numbers from the same run. Rules from bid_odds.py (level rotation, Youth all-levels, nationals cascade,
upgrades: Wild Card / At-Large / Partial-Paid holders can only move up to a paid bid).
"""
import io, contextlib, json, math, itertools, csv, re, os, collections
import numpy as np
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
with contextlib.redirect_stdout(io.StringIO()):
    import bid_odds as B
import race_lib as R

L = B.L
NSIM = 10000
NSIM_LAD = 4000
NSIM_ADD = 4000
OURTABS = ['Y2K', 'J3', 'JSlay', 'C3', 'Blush']
GN = {'CHAMPS', 'SPIRIT', 'ALOHA'}
LVNAME = lambda lv: 'Level ' + lv[1:]


def our_tab_of(f):
    return f['team'] if 'sanmarcos' in B.nz(f['program']) and f['team'] in OURTABS else None


def build_field(tab, comp):
    F = B.field(tab, comp)
    out = []
    for f in F:
        ot = our_tab_of(f)
        avg, n, how = f['avg'], f['n'], ('avg' if f['avg'] is not None else 'none')
        nonv = f['nonv']
        if f['nonv']: how = 'tsn'
        if avg is None and ot:
            m = B.our_manual(ot)
            if m: avg, n, how, nonv = float(np.mean(m)), len(m), 'tsn', True
        out.append(dict(id=f['id'], ent=B.BFENT.get(f['id']), program=f['program'], team=f['team'], division=f['division'], lv=f['lv'],
                        youth=f['youth'], h=f['h'], passing=f['passing'], ours_tab=ot, show=avg, how=how, n=n, nonv=nonv))
    return out


def draws(field, rng, nsim):
    mus, sds = [], []
    for f in field:
        if f['show'] is not None:
            sd = B.SIGMA * math.sqrt(1 + 1 / max(1, f['n']))
            if f['nonv']: sd = math.sqrt(sd ** 2 + 1.0)
            mus.append(f['show']); sds.append(sd)
        else:
            m, tau = B.lvdist(f['lv'], f['youth']); mus.append(m); sds.append(math.sqrt(tau ** 2 + B.SIGMA ** 2))
    return rng.normal(np.array(mus), np.array(sds), size=(nsim, len(field))).T


def path_summit(t, us, field, lvinfo):
    lv = us['lv']; Ln = LVNAME(lv)
    sc = sorted([f for f in field if f['lv'] == lv and not f['passing'] and f['show'] is not None], key=lambda f: -f['show'])
    unsc = [f for f in field if f['lv'] == lv and not f['passing'] and f['show'] is None and f is not us]
    if us['show'] is None: return f'{t} has no score this season yet.'
    top = sc[0]
    free = [f for f in sc if f['h'] == 0]
    me = f"{us['show']:.2f}"
    tail = (f' {len(unsc)} {lv} team{"s" if len(unsc) != 1 else ""} with no score yet could raise the bar.' if unsc else '')
    p2 = next((L['p_two'] for L in lvinfo if L['lv'] == lv), None)
    p2t = f' {Ln} gets a 2nd bid in about {round(p2 * 100)}% of the simulations.' if p2 is not None and p2 < .9 else ''
    if top is us:
        nxt = next((f for f in sc if f is not us), None)
        return (f'{t} leads {Ln} with {me}' + (f', ahead of <b>{nxt["team"]} ({nxt["show"]:.2f})</b>' if nxt else '') +
                f'. Staying on top means a LAP 1 bid; Paid needs one of the 3 highest level winners.' + tail)
    # LAP 2 goes to the best team in the level with no bid, other than the level's LAP 1 winner
    rivals = [f for f in free if f is not top and f is not us and f['show'] > us['show']]
    held = us['h'] > 0
    if held:
        return (f'{t} holds a {R.HOLDNAME[us["h"]]} bid, so only Full Paid would change it: {t} must win {Ln}, beating <b>{top["team"]} ({top["show"]:.2f})</b>, '
                f'{top["show"] - us["show"]:.2f} above {t}’s {me}, and be one of the 3 highest level winners.' + tail)
    if rivals:
        b = rivals[-1]
        return (f'{t} needs to finish 1st in {Ln}, or be its best team without a bid after that. Today that means beating <b>{b["team"]} ({b["show"]:.2f})</b>, '
                f'{b["show"] - us["show"]:.2f} above {t}’s {me}, for a LAP 2 bid. Also beating <b>{top["team"]} ({top["show"]:.2f})</b> would mean a LAP 1 bid.' + p2t + tail)
    return (f'{t} is {Ln}’s best team without a bid behind <b>{top["team"]} ({top["show"]:.2f})</b>, so it’s in line for a LAP 2 bid at its {me} average. '
            f'Beating {top["team"]} would mean a LAP 1 bid.' + p2t + tail)


def path_youth(t, us, field):
    sc = sorted([f for f in field if not f['passing'] and f['show'] is not None], key=lambda f: -f['show'])
    n = len([f for f in field if not f['passing']])
    if us['show'] is None: return f'{t} has no score this season yet.'
    k = sc.index(us) + 1
    ahead = [f for f in sc if f['show'] > us['show']]
    nxt = next((f for f in sc if f['show'] < us['show']), None)
    s = f'{t} needs a top-4 score among the {n} Youth teams, any level. '
    if k == 1:
        s += f'It has the highest average of the {len(sc)} team{"s" if len(sc) != 1 else ""} with a score' + (f', ahead of <b>{nxt["team"]} ({nxt["show"]:.2f})</b>' if nxt else '') + '. '
    else:
        s += f'It ranks {B.ordn(k) if hasattr(B, "ordn") else k} of the {len(sc)} teams with a score, behind <b>{ahead[-1]["team"]} ({ahead[-1]["show"]:.2f})</b>. '
    if n > len(sc): s += f'The other {n - len(sc)} have no score yet. '
    return s + 'The top score gets Partial-Paid.'


def path_nat(t, us, field):
    sc = sorted([f for f in field if not f['passing'] and f['show'] is not None], key=lambda f: -f['show'])
    if us['show'] is None: return f'{t} has no score this season yet.'
    k = sc.index(us) + 1
    s = f'The division winner gets an At-Large bid (2nd, then 3rd, if the winner already holds one). '
    if k == 1:
        nxt = sc[1] if len(sc) > 1 else None
        return s + f'{t} has the division’s best average' + (f', ahead of <b>{nxt["team"]} ({nxt["show"]:.2f})</b>' if nxt else '') + '.'
    return s + f'{t} ranks {k} of {len(sc)} by average; the leader is <b>{sc[0]["team"]} ({sc[0]["show"]:.2f})</b>, {sc[0]["show"] - us["show"]:.2f} ahead.'


def conf_of(us):
    if us['show'] is None: return ''
    if us['nonv'] or us['n'] < 2: return 'Low'
    return 'Medium' if us['n'] < 4 else 'High'


def run_pool(kind, field, alloc, tabs_in, rng_seed):
    active = [f for f in field if not f['passing']]
    rng = np.random.default_rng(rng_seed)
    S = draws(active, rng, NSIM)
    per, lvp, lv2, _ = R.counts(active, S, alloc)
    teams = R.team_rows(active, per, NSIM)
    levels, lap1, lap2 = R.laps(active, lvp, lv2, NSIM) if kind == 'summit_gn' else ([], [], [])
    lads = {}
    for t in tabs_in:
        ui = next((i for i, f in enumerate(active) if f['ours_tab'] == t), None)
        if ui is None: continue
        sub = S[:, :NSIM_LAD]
        scores = (99, 98, 97, 96, 95) if kind != 'youth_gn' else (98, 97, 96, 95, 94)
        lads[t] = R.ladder(active, sub, alloc, ui, scores)
    # likely-to-pass teams added back: every subset when there are 3 or fewer, else one at a time
    P = [f for f in field if f['passing']]
    subsets = [c for r in range(1, len(P) + 1) for c in itertools.combinations(P, r)] if len(P) <= 3 else [(p,) for p in P]
    addback = {}
    for sub in subsets:
        fl = active + list(sub)
        rng2 = np.random.default_rng(rng_seed + 1)
        S2 = draws(fl, rng2, NSIM_ADD)
        per2, lvp2, lv22, _ = R.counts(fl, S2, alloc)
        rows2 = R.team_rows(fl, per2, NSIM_ADD)
        key = '+'.join(sorted(f['id'] for f in sub))
        addback[key] = dict(add=[f['id'] for f in sub], teams=[{k: r[k] for k in ('id', 'fp', 'pp', 'al', 'any')} for r in rows2])
        if kind == 'summit_gn':
            lv2b, _, _ = R.laps(fl, lvp2, lv22, NSIM_ADD)
            addback[key]['levels'] = [{k: L[k] for k in ('lv', 'p_paid', 'p_two')} for L in lv2b]
    passing = [dict(id=f['id'], ent=f['ent'], program=f['program'], team=f['team'], division=f['division'], lv=f['lv'], show=f['show'], how=f['how'],
                    reason=BFPASS.get(f['id'], '')) for f in P]
    return dict(teams=teams, levels=levels, lap1=lap1, lap2=lap2, ladders=lads, addback=addback, passing=passing)


def awarded_for(comp):
    """Bids revealed for this event (Varsity's bid CSV), if the event has happened and the CSV is in the folder."""
    p = L + 'varsity_bids.csv'
    if not os.path.exists(p): return []
    want = {'CHAMPS': r'ASCS|Champs|All Star Championships', 'SPIRIT': r'Spirit Sports', 'ALOHA': r'Aloha', 'NCA': r'NCA', 'USA': r'USA', 'UCA': r'UCA'}.get(comp)
    out = []
    for r in csv.DictReader(open(p)):
        if want and re.search(want, r.get('event_name', '')) and 'SUMMIT' in r.get('summit_tier', '').upper() and 'REGIONAL' not in r.get('summit_tier', '').upper():
            out.append(dict(tier=r['summit_tier'], bid=r['bid_type'].title().replace('Paid', 'Paid'), division=r['division'], program=r['program_name'], team=r['team_name']))
    return out


BFPASS = {r['key']: (r.get('passing') or '') for r in B.BF}
ROWS = []
comps = sorted({r['comp'] for r in B.BF})
for comp in comps:
    tabs_c = [t for t in OURTABS if any(r['tab'] == t and r['comp'] == comp for r in B.BF)]
    if comp in GN:
        summit_tabs = [t for t in tabs_c if t != 'Y2K']
        pools = []
        if summit_tabs: pools.append(('summit_gn', summit_tabs[0], summit_tabs, B.alloc_summit_gn, 11))
        if 'Y2K' in tabs_c: pools.append(('youth_gn', 'Y2K', ['Y2K'], B.alloc_youth_gn, 12))
    else:
        pools = [('nat', t, [t], B.alloc_nationals_div, 13 + i) for i, t in enumerate(tabs_c)]
    for kind, ftab, tabs_in, alloc, seed in pools:
        field = build_field(ftab, comp)
        res = run_pool(kind, field, alloc, tabs_in, seed)
        for t in tabs_in:
            us = next((f for f in field if f['ours_tab'] == t), None)
            if us is None: continue
            me = next((r for r in res['teams'] if r['id'] == us['id']), None)
            if kind == 'summit_gn': path = path_summit(t, us, [f for f in field], res['levels'])
            elif kind == 'youth_gn': path = path_youth(t, us, field)
            else: path = path_nat(t, us, field)
            # the same field is listed under each tab's own bidfield keys; ids are the first tab's keys, so map ours by team
            ROWS.append(dict(key=f'{t}|{comp}', tab=t, comp=comp, kind=kind, status='season', nsim=NSIM, sigma=round(B.SIGMA, 3),
                             our_id=us['id'], our_lv=us['lv'], our_show=None if us['show'] is None else round(us['show'], 2), our_how=us['how'],
                             our_holds=R.HOLDNAME.get(us['h'], ''), confidence=conf_of(us),
                             ours=dict(any=me['any'], fp=me['fp'], pp=me['pp'], al=me['al']) if me else None,
                             n_scored=sum(1 for f in field if not f['passing'] and f['show'] is not None), n_field=sum(1 for f in field if not f['passing']),
                             path=path, ladder=res['ladders'].get(t, []), teams=res['teams'], levels=res['levels'], lap1=res['lap1'], lap2=res['lap2'],
                             passing=res['passing'], addback=res['addback'], awarded=awarded_for(comp)))
            print(t, comp, kind, me and (me['any'], me['fp'], me['pp'], me['al']))
# One set of numbers everywhere: Grand Nationals chances in out_bids (At a Glance, bid tiles) come from the shared race run
# (it scores every San Marcos team in the field with its TSN average, as the race does); nationals keep bid_odds' figures,
# which add the Full Paid path across divisions, and the race callout uses those.
BMAP = {'Full Paid': 'fp', 'Partial-Paid': 'pp', 'At-Large': 'al', 'Any bid': 'any'}
for b in B.BIDS:
    r = next((x for x in ROWS if x['tab'] == b['tab'] and x['comp'] == b['comp']), None)
    if r is None or b.get('prob') is None or not r['ours']: continue
    if r['kind'] in ('summit_gn', 'youth_gn'): b['prob'] = r['ours'][BMAP[b['bid']]]
    else: r['ours'][BMAP[b['bid']]] = b['prob']
json.dump(dict(rows=B.BIDS), open(L + 'out_bids.json', 'w'), indent=0)
json.dump(dict(rows=ROWS), open(L + 'out_race.json', 'w'))
print('wrote', L + 'out_race.json', len(ROWS))
