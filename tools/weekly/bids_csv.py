"""Weekly bids from Kerri's CSV (varsity_bids_YYYY-MM-DD.csv).
Usage: python3 tools/weekly/bids_csv.py data-raw/bids/varsity_bids_YYYY-MM-DD.csv [--write]

Rules (Kerri, Dec 7, 2026):
- Only The Summit and The Youth Summit bids are tracked. "The Youth Summit" and "SUMMIT YOUTH CHAMPIONSHIP"
  are both the Youth Summit. Every other tier (D2 Summit, Small Gym Summit, Dance, Rec) is skipped.
- Regional Summit bids ("Regional Summit Championship(s)") are noted on the team card (profiles, 2026-27
  `regional`) but are never counted as bids.
- Bid reveals don't always state the team size, so a team is matched on program and team name within the
  division (level, age, Flex/Coed), ignoring size. Program names vary ("Top Gun All Stars Arizona" =
  "Top Gun - Queen Creek, AZ"), so a program matches when its name equals, contains, or shares its first
  distinctive word with ours, as long as the team name is the same and only one team fits. Never guessed
  beyond that; unmatched rows are reported.
- A better bid replaces an older one (upgrades); equal or lower bids are ignored.
Updates data/teams.json, competitions.json, bidfield.json and profiles.json.
"""
import csv, json, re, sys, datetime, collections
CSV=sys.argv[1]; WRITE='--write' in sys.argv
D='data/'
def n(s): return re.sub(r'[^a-z0-9]','',re.sub(r'\(.*?\)|\[.*?\]','',str(s or '')).lower())
GENERIC={'the','all','star','stars','allstars','allstar','athletics','athletic','cheer','cheerleading','elite','and','of','co',
         'academy','company','tumble','tumbling','team','teams','club','gym','sports','spirit','dance','az','tx','ca','fl','ga','oh','pa','nj','ny'}
def words(s): return [w for w in re.findall(r'[a-z0-9]+',re.sub(r'all[- ]?stars?','allstars',str(s or '').lower())) if w not in GENERIC and len(w)>=3]
# Program names Kerri has confirmed are the same program (normalized spelling -> ours)
PROG_ALIAS={'diamondallstars':'diamondsallstars'}  # Dec 9, 2026: Diamond All Stars Junior Black = Diamonds All Stars Junior black
def pmatch(a,b):
    na,nb=n(a),n(b); na=PROG_ALIAS.get(na,na); nb=PROG_ALIAS.get(nb,nb)
    if not na or not nb: return False
    if na==nb or (len(na)>5 and len(nb)>5 and (na in nb or nb in na)): return True
    wa,wb=words(a),words(b)
    return bool(wa and wb and wa[0]==wb[0])
TRACK={'thesummit':'Summit','theyouthsummit':'Youth Summit','summityouthchampionship':'Youth Summit'}
REGIONAL={'regionalsummitchampionship','regionalsummitchampionships','theregionalsummit'}
BT={'atlarge':'At-Large','wildcard':'Wild Card','partialpaid':'Partial-Paid','paid':'Full Paid','fullpaid':'Full Paid'}
RANK={'':0,None:0,'Wild Card':1,'At-Large':2,'Partial-Paid':3,'Partial Paid':3,'Full Paid':4,'Paid':4}
IASF=re.compile(r'U1[268]|INTERNATIONAL|\bOPEN\b',re.I)
def lvl(d):
    d=str(d or '').upper()
    m=re.search(r'L(\d(?:\.\d)?)',d); a=re.search(r'YOUTH|JUNIOR|SENIOR',d)
    return (m.group(1) if m else None, a.group(0) if a else None, 'FLEX' in d, 'COED' in d, bool(IASF.search(d)))
def divok(csvdiv,div):
    """Same level, age, Flex and Coed (size ignored)."""
    if not div: return True
    a,b=lvl(csvdiv),lvl(div)
    if a[4]!=b[4] or a[0]!=b[0]: return False
    if a[1] and b[1] and a[1]!=b[1]: return False
    return a[2]==b[2] and (a[1]!='SENIOR' or a[3]==b[3])
TABDIV={'Y2K':'L2 Youth - Flex','J3':'L3 Junior','JSlay':'L4 Junior - Flex','C3':'L3 Senior Coed','Blush':'L1 Junior'}

# ---- read CSV ----
import os as _os; sys.path.insert(0,_os.path.dirname(_os.path.abspath(__file__))); import bidfix
R=[bidfix.fix(r) for r in csv.DictReader(open(CSV,encoding='utf-8-sig'))]
REV=re.search(r'(\d{4})-(\d\d)-(\d\d)',CSV); REVD=f'{int(REV.group(2))}/{int(REV.group(3))}/{int(REV.group(1))%100}' if REV else ''
skipped=collections.Counter(); bids={}; regional=[]
for r in R:
    tn=n(r['summit_tier']); b=BT.get(n(r['bid_type']))
    x=dict(prog=r['program_name'].strip(),team=r['team_name'].strip(),bid=b,event=r['event_name'].strip(),div=r['division'].strip())
    if tn in REGIONAL and b: x['tier']='Regional Summit'; regional.append(x); continue
    tier=TRACK.get(tn)
    if not tier or not b: skipped[r['summit_tier'].strip().title()]+=1; continue
    x['tier']=tier
    k=(n(x['prog']),n(x['team']),n(x['div']))
    if k not in bids or RANK[b]>RANK[bids[k]['bid']]: bids[k]=x

# ---- event name and date from the 2026-27 Varsity results ----
EV={}
for ln in open('data-raw/events_2627.txt',encoding='utf-8'):
    p=ln.rstrip('\n').split('|')
    if len(p)>=4: EV[p[0]]=(re.sub(r'^20\d\d ','',p[1]),p[3])
TE=collections.defaultdict(set)
for ln in open('data-raw/varsity_2627_raw.txt',encoding='utf-8'):
    p=ln.split('|')
    if len(p)>6: TE[(p[4],n(p[5]))].add(p[0])
def ewords(s):
    s=str(s).lower().replace('national cheerleaders association','nca').replace('spirit sports cheer & dance','spirit sports')
    return set(re.findall(r'[a-z0-9]+',s))-{'the','showdown','classic','challenge','nationals','regional','championships','grand','2026','2027','dance','di','dii','s','cheer'}
def recent(e):
    # event ended on or before the reveal date, at most 10 days before (Dec 14, 2026: Varsity's CSV names events its own way)
    if not REV: return True
    try: end=datetime.datetime.fromisoformat(EV[e][1].replace('+0000','+00:00')).date()
    except Exception: return False
    rd=datetime.date(int(REV.group(1)),int(REV.group(2)),int(REV.group(3)))
    return datetime.timedelta(0)<=rd-end<=datetime.timedelta(days=10)
def event_of(x):
    cands=set()
    for (p,t),eids in TE.items():
        if t==n(x['team']) and pmatch(p,x['prog']): cands|=eids
    ew=ewords(x['event'])
    hits=[e for e in cands if e in EV and recent(e) and ew<=ewords(EV[e][0])] or [e for e in cands if e in EV and ew<=ewords(EV[e][0])]
    if not hits:
        allh=[e for e in EV if ew and ew<=ewords(EV[e][0])]
        if len(allh)==1: hits=allh
    if not hits:
        allh=[e for e in EV if recent(e) and ewords(EV[e][0])==ew]
        if len(allh)==1: hits=allh
    if not hits:
        allh=[e for e in EV if recent(e) and ew and ew<=ewords(EV[e][0])]
        if len(allh)==1: hits=allh
    if not hits:
        allh=[e for e in EV if recent(e) and len(ewords(EV[e][0]))>=2 and (ewords(EV[e][0])<=ew or ew<=ewords(EV[e][0]))]
        if len(allh)==1: hits=allh
    if len(hits)==1:
        nm,end=EV[hits[0]]
        d=(datetime.datetime.fromisoformat(end.replace('+0000','+00:00'))-datetime.timedelta(hours=8)).date()
        return re.sub(r'\s*DI/DII$','',nm), f'{d.month}/{d.day}/{d.year%100}', True
    return x['event'], REVD, False
for x in list(bids.values())+regional: x['where'],x['date'],x['found']=event_of(x)
def detail(x): return f"{x['bid']} · {x['where']} · {x['date']}"

# ---- matching ----
def find(prog,team,div,pool):
    exact=[v for v in pool if n(v['prog'])==n(prog) and n(v['team'])==n(team) and divok(v['div'],div)]
    if exact: return max(exact,key=lambda v:RANK[v['bid']])
    c=[v for v in pool if n(v['team'])==n(team) and pmatch(v['prog'],prog) and divok(v['div'],div)]
    progs={n(v['prog']) for v in c}
    return max(c,key=lambda v:RANK[v['bid']]) if c and len(progs)==1 else None
def load(f): return json.load(open(D+f))
def rows(x): return x['rows'] if isinstance(x,dict) else x
T=load('teams.json');C=load('competitions.json');B=load('bidfield.json');P=load('profiles.json')
POOL=list(bids.values())
used=set(); new=[]
def better(old,x): return RANK[x['bid']]>RANK.get(str(old or '').split(' · ')[0],0)
for r in rows(T):
    x=find(r['program'],r['team'],TABDIV[r['tab']],POOL)
    if not x: continue
    used.add(id(x))
    if better(r.get('bid'),x):
        new.append((r['tab'],r['program'],r['team'],x['prog'],detail(x),r.get('bid') or '')); r['bid']=detail(x)
for r in rows(C):
    x=find(r['program'],r['team'],TABDIV[r['tab']],POOL)
    if not x: continue
    used.add(id(x))
    if better(r.get('bid'),x): r['bid']=detail(x); r['holds']=x['bid']
bfnew=[]
for r in rows(B):
    x=find(r['program'],r['team'],r.get('division') or r.get('group'),POOL)
    if not x: continue
    used.add(id(x))
    if RANK[x['bid']]>RANK.get(r.get('holds') or '',0):
        r['holds']=x['bid']; r['holds_detail']=detail(x); bfnew.append((r['tab'],r['comp'],r['program'],r['team'],detail(x)))
# profiles: names from every dataset, division from the team's 2026-27 season (or its tab)
NAMES=collections.defaultdict(list)
for r in rows(T): NAMES[r['key'].split('|')[1]].append((r['program'],r['team'],TABDIV[r['tab']]))
for r in rows(B)+rows(C):
    if r.get('ent') not in (None,''): NAMES[str(r['ent'])].append((r['program'],r['team'],r.get('division') or TABDIV.get(r['tab'])))
regused=set(); pchanged=0
for p in rows(P):
    ss=p['seasons']; js=isinstance(ss,str); ss=json.loads(ss) if js else ss
    ch=False
    for s in ss:
        if s.get('season')!='2026-27': continue
        cands=list(NAMES.get(str(p['key']),[]))+[(s.get('program'),s.get('team'),s.get('division'))]
        x=next((y for nm in cands if nm[0] for y in [find(*nm,POOL)] if y),None)
        if x:
            used.add(id(x))
            bl=s.get('bids'); bj=isinstance(bl,str); bl=json.loads(bl) if bj else list(bl or [])
            if not any(RANK.get(b.get('bid'),0)>=RANK[x['bid']] for b in bl):
                bl=[b for b in bl if RANK.get(b.get('bid'),0)>RANK[x['bid']]]+[dict(bid=x['bid'],where=x['where'],date=x['date'])]
                s['bids']=json.dumps(bl) if bj else bl; ch=True
        rg=[y for nm in cands if nm[0] for y in [find(*nm,regional)] if y]
        if rg:
            y=rg[0]; regused.add(id(y))
            rl=list(s.get('regional') or [])
            item=dict(bid=y['bid'],where=y['where'],date=y['date'],tier='Regional Summit')
            if not any(n(z.get('where'))==n(item['where']) for z in rl):
                rl.append(item); s['regional']=rl; ch=True
    if ch: p['seasons']=json.dumps(ss) if js else ss; pchanged+=1

print(f'CSV rows {len(R)} | Summit/Youth Summit bids {len(bids)} | Regional Summit bids {len(regional)} (team card only) | skipped {sum(skipped.values())} {dict(skipped)}')
print(f'tracked bids matched to dashboard teams: {len([v for v in POOL if id(v) in used])} | not on the dashboard: {len([v for v in POOL if id(v) not in used])}')
print(f'Regional Summit bids noted on team cards: {len(regused)} | team cards changed: {pchanged}')
print('new or upgraded in our four divisions:',len(new))
for t in new: print('  ',' | '.join(t))
print('bid lists (Champs / NCA) changed:',len(bfnew))
for t in bfnew: print('  ',' | '.join(t))
# bids in our divisions (any size) whose team isn't on the dashboard
def tab_of(div):
    for t,d in TABDIV.items():
        if divok(div,d): return t
print('in our divisions but not on the dashboard:')
for v in POOL:
    t=tab_of(v['div'])
    if t and id(v) not in used: print('  ',t,'|',v['div'],'|',v['prog'],'|',v['team'],'|',v['bid'],'|',v['event'])
nf=[x for x in POOL if not x['found']]
print(f'event not found in Varsity results (file date {REVD} used): {len(nf)}')
if WRITE:
    for f,o in [('teams.json',T),('competitions.json',C),('bidfield.json',B),('profiles.json',P)]: json.dump(o,open(D+f,'w'))
    print('written')
