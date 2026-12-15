"""Varsity bid-list errors Kerri confirmed. fix(row) corrects a CSV row (dict) in place and returns it."""
import re
def _n(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
# (program, team, reveal date) -> division
DIVFIX = {('starsvipers', 'ladyvenom', '2026-12-14'): 'L2 JUNIOR SMALL'}   # Dec 14, 2026: Encore Grand Nationals Paid listed as L3 Junior Small; it won L2 Junior Small
def fix(r):
    d = DIVFIX.get((_n(r.get('program_name')), _n(r.get('team_name')), str(r.get('reveal_date') or '').strip()))
    if d: r['division'] = d
    return r
