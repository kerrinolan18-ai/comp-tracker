"""Weekly bids from Kerri's CSV (varsity_bids_YYYY-MM-DD.csv).
Usage: python3 tools/weekly/bids_csv.py data-raw/bids/varsity_bids_YYYY-MM-DD.csv [--write]
Only The Summit and The Youth Summit bids are kept (Kerri, Dec 7, 2026). Adds bids not already loaded,
applies upgrades (a better bid replaces the old one), and updates data/teams.json, competitions.json,
bidfield.json and profiles.json. Prints new bids, skipped tiers and unmatched rows. Never guesses a match.
"""
import csv, json, re, sys, datetime, collections
CSV=sys.argv[1]; WRITE='--write' in sys.argv
D='data/'
def n(s): return re.sub(r'[^a-z0-9]','',re.sub(r'\(.*?\)','',str(s or '')).lower())
def words(s): return set(re.findall(r'[a-z0-9]+',re.sub(r'\(.*?\)','',str(s or '')).lower()))-{'the'}
KEEP={'thesummit':'Summit','theyouthsummit':'Youth Summit','summityouthchampionship':'Youth Summit'}
BT={'atlarge':'At-Large','wildcard':'Wild Card','partialpaid':'Partial-Paid','paid':'Full Paid','fullpaid':'Full Paid'}
RANK={'':0,None:0,'Wild Card':1,'At-Large':2,'Partial-Paid':3,'Partial Paid':3,'Full Paid':4,'Paid':4}
def load(f): return json.load(open(D+f))
def rows(x): return x['rows'] if isinstance(x,dict) else x

# ---- read CSV ----
R=list(csv.DictReader(open(CSV,encoding='utf-8-sig')))
skipped=collections.Counter(); bids={}
for r in R:
    tier=KEEP.get(n(r['summit_tier']))
    if not tier: skipped[r['summit_tier'].strip().title()]+=1; continue
    b=BT.get(n(r['bid_type']))
    if not b: skipped['bid type '+r['bid_type']]+=1; continue
    k=(n(r['program_name']),n(r['team_name']))
    cur=bids.get(k)
    if cur is None or RANK[b]>RANK[cur['bid']]:
        bids[k]=dict(prog=r['program_name'].strip(),team=r['team_name'].strip(),bid=b,tier=tier,event=r['event_name'].strip(),div=r['division'].strip())

REV=re.search(r'(\d{4})-(\d\d)-(\d\d)',CSV)
REVD=f'{int(REV.group(2))}/{int(REV.group(3))}/{int(REV.group(1))%100}' if REV else ''
REV=REVD
# ---- event name and date from the 2026-27 Varsity results ----
EV={}
for ln in open('data-raw/events_2627.txt',encoding='utf-8'):
    p=ln.rstrip('\n').split('|')
    if len(p)>=4: EV[p[0]]=(re.sub(r'^20\d\d ','',p[1]),p[3])
TE=collections.defaultdict(set)
for ln in open('data-raw/varsity_2627_raw.txt',encoding='utf-8'):
    p=ln.split('|')
    if len(p)>6: TE[(p[4],n(p[5]))].add(p[0])
def pmatch(a,b):
    na,nb=n(a),n(b)
    if na==nb: return True
    if len(na)>6 and len(nb)>6 and (na.startswith(nb) or nb.startswith(na)): return True
    wa,wb=words(a),words(b); return bool(wa and wb and (wa<=wb or wb<=wa))
def event_of(x):
    cands=set()
    for (p,t),eids in TE.items():
        if t==n(x['team']) and pmatch(p,x['prog']): cands|=eids
    ew=words(x['event'])-{'showdown','classic','challenge','nationals','regional'}
    hits=[e for e in cands if e in EV and ew<=words(EV[e][0])]
    if not hits:
        allh=[e for e in EV if ew and ew<=words(EV[e][0])]
        if len(allh)==1: hits=allh
    if len(hits)==1:
        nm,end=EV[hits[0]]
        d=(datetime.datetime.fromisoformat(end.replace('+0000','+00:00'))-datetime.timedelta(hours=8)).date()
        return re.sub(r'\s*DI/DII$','',nm), f'{d.month}/{d.day}/{d.year%100}'
    return None,None
for x in bids.values():
    x['where'],x['date']=event_of(x)
    if not x['where']:
        m=re.match(r'(\d+)/(\d+)/(\d{4})',REV) or re.match(r'(\d{4})-(\d+)-(\d+)',REV)
        x['where']=x['event']; x['date']=REVD

# ---- apply ----
T=load('teams.json');C=load('competitions.json');B=load('bidfield.json');P=load('profiles.json')
TABDIV={'Y2K':'L2 Youth','J3':'L3 Junior','JSlay':'L4 Junior','C3':'L3 Senior Coed'}
def lvl(d):
    m=re.search(r'L(\d(?:\.\d)?)',str(d or '').upper()); a=re.search(r'YOUTH|JUNIOR|SENIOR',str(d or '').upper())
    return (m.group(1) if m else None, a.group(0) if a else None)
NOTSUMMIT=re.compile(r'U1[268]|INTERNATIONAL|\bOPEN\b',re.I)   # IASF divisions (e.g. L4 - U16 Coed) are never our divisions
def divok(x,d):
    if d and NOTSUMMIT.search(x['div']) and not NOTSUMMIT.search(d): return False
    if not d: return True
    a,b=lvl(x['div']),lvl(d)
    return a[0]==b[0] and (not a[1] or not b[1] or a[1]==b[1])
def find(prog,team,div=None):
    x=bids.get((n(prog),n(team)))
    if x and divok(x,div): return x
    c=[v for (p,t),v in bids.items() if t==n(team) and pmatch(v['prog'],prog) and divok(v,div)]
    return c[0] if len(c)==1 else None
def detail(x): return f"{x['bid']} · {x['where']} · {x['date']}".rstrip(' ·')
new=[];matched=set();ours=[]
def better(old,x): return RANK[x['bid']]>RANK.get(str(old or '').split(' · ')[0],0)
for r in rows(T):
    x=find(r['program'],r['team'],TABDIV[r['tab']])
    if not x: continue
    matched.add(id(x))
    if better(r.get('bid'),x):
        new.append((r['tab'],r['program'],r['team'],r.get('bid') or '',detail(x)));r['bid']=detail(x)
        if r.get('ours'): ours.append(r['tab'])
for r in rows(C):
    x=find(r['program'],r['team'],TABDIV[r['tab']])
    if not x: continue
    matched.add(id(x))
    if better(r.get('bid'),x): r['bid']=detail(x); r['holds']=x['bid']
for r in rows(B):
    x=find(r['program'],r['team'],r.get('division') or r.get('group'))
    if not x: continue
    matched.add(id(x))
    if RANK[x['bid']]>RANK.get(r.get('holds') or '',0):
        r['holds']=x['bid']; r['holds_detail']=detail(x)
ENT={}
for r in rows(T): ENT[entk:=r['key'].split('|')[1]]=(r['program'],r['team'])
for r in rows(B):
    if r.get('ent') not in (None,''): ENT[str(r['ent'])]=(r['program'],r['team'])
for r in rows(C):
    if r.get('ent') not in (None,''): ENT[str(r['ent'])]=(r['program'],r['team'])
for p in rows(P):
    ss=p['seasons']; js=isinstance(ss,str); ss=json.loads(ss) if js else ss
    changed=False
    for s in ss:
        if s.get('season')!='2026-27': continue
        nm=ENT.get(str(p['key'])) or (s.get('program'),s.get('team'))
        x=find(*nm)
        if not x: continue
        matched.add(id(x))
        bl=s.get('bids'); bj=isinstance(bl,str); bl=json.loads(bl) if bj else (bl or [])
        if not any(RANK.get(b.get('bid'),0)>=RANK[x['bid']] for b in bl):
            bl=[b for b in bl if RANK.get(b.get('bid'),0)>=RANK[x['bid']]]+[dict(bid=x['bid'],where=x['where'],date=x['date'])]
            s['bids']=json.dumps(bl) if bj else bl; changed=True
    if changed: p['seasons']=json.dumps(ss) if js else ss
print('CSV rows',len(R),'| Summit/Youth Summit bids',len(bids),'| skipped',sum(skipped.values()),dict(skipped))
print('matched to dashboard teams',len(matched),'| not on the dashboard',len(bids)-len(matched))
print('new or upgraded in our four divisions:',len(new))
for t in new: print('  ',*t,sep=' | ')
nodate=[x for x in bids.values() if x['where']==x['event']]
print('event not found in Varsity results (reveal date used):',len(nodate),[(x['prog'],x['team'],x['event']) for x in nodate][:20])
if WRITE:
    for f,o in [('teams.json',T),('competitions.json',C),('bidfield.json',B),('profiles.json',P)]: json.dump(o,open(D+f,'w'))
    print('written')
