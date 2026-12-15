"""Bid check (Kerri, Dec 11, 2026): every team in one of our divisions that wins a Summit / Youth Summit bid
must be in teams.json for that division, so it shows in Full Division > Bids. Lists the bids whose team is missing.
Usage: python3 tools/weekly/bidcheck.py data-raw/bids/varsity_bids_YYYY-MM-DD.csv [more csv ...]"""
import sys as _sys, os as _os2; _sys.path.insert(0, _os2.path.dirname(_os2.path.abspath(__file__))); import bidfix as _bidfix
import csv,json,re,sys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def nz(s): return re.sub(r'[^a-z0-9]','',re.sub(r'\[.*?\]','',str(s or '').lower()))
def tab_of(div):
    d=re.sub(r'\s+-?\s*FLEX',' - FLEX',div.upper())
    if 'D2' in d or 'DANCE' in d: return None
    if re.match(r'L2 YOUTH - FLEX',d): return 'Y2K'
    if re.match(r'L3 JUNIOR(?! - FLEX)',d): return 'J3'
    if re.match(r'L4 JUNIOR - FLEX',d): return 'JSlay'
    if re.match(r'L3 SENIOR COED',d): return 'C3'
    if re.match(r'L1 JUNIOR(?! - FLEX)',d): return 'Blush'
T=json.load(open(os.path.join(R,'data','teams.json')))['rows']
have={(r['tab'],nz(r['program']),nz(r['team'])) for r in T}
haveteam={}
for r in T: haveteam.setdefault((r['tab'],nz(r['team'])),[]).append(r['program'])
for f in sys.argv[1:]:
    for x in map(_bidfix.fix, csv.DictReader(open(f))):
        if x['summit_tier'].strip().upper() not in ('THE SUMMIT','THE YOUTH SUMMIT','SUMMIT YOUTH CHAMPIONSHIP'): continue
        t=tab_of(x['division'])
        if not t or (t,nz(x['program_name']),nz(x['team_name'])) in have: continue
        alike=haveteam.get((t,nz(x['team_name'])))
        print(('LOOK-ALIKE (ask Kerri): ' if alike else 'MISSING: ')+f"{t} | {x['program_name']} | {x['team_name']} | {x['division']} | {x['bid_type']} | {x['event_name']} | {x['reveal_date']}"+(f' | sheet/teams has: {alike}' if alike else ''))
