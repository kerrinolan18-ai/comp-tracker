"""Bid lines and bid odds, 2026-27 season only.
Inputs:  live/bidfield.json (who competes for bids at each event, bids held, likely passers)
         live/all_2627.txt (Varsity TV 2026-27 results, all D1 elite levels)
         live/manual.json  (our non-Varsity scores, optional)
Outputs: live/out_bids.json, live/out_bidlines.json, live/out_scores.json
Method (Kerri, Nov 30, 2026): this season only; no 2025-26 data.
"""
import json, re, math, collections, random
import numpy as np
L='/home/claude/live/'
BF=json.load(open(L+'bidfield.json'))['rows']
BFENT={r['key']:r.get('ent') for r in BF}
RANK={'':0,None:0,'Wild Card':1,'At-Large':2,'Partial-Paid':3,'Partial Paid':3,'Full Paid':4,'Paid':4}
ROUNDPRI={'Finals':5,'Day 2':4,'Semi-Finals':3,'Day 1':2,'Prelims':1,'Wild Card':0}
NSIM=10000
DATES={'CHAMPS':'Dec 19-20, 2026','NCA':'Mar 19-21, 2027'}
NAMES={'CHAMPS':'ASCS Champs Grand Nationals','NCA':'NCA All-Star Nationals'}
OUR={'Y2K':('L2 Youth Flex','L2'),'J3':('L3 Junior','L3'),'JSlay':('L4 Junior Flex','L4'),'C3':('L3 Senior Coed','L3'),'Blush':('L1 Junior','L1')}

def nz(s): return re.sub(r'[^a-z0-9]','',str(s or '').lower())
def ndiv(d):
    d=re.sub(r'\(size unknown\)','',d); d=re.sub(r'\s-\s(XSmall|Small|Medium|Large|XLarge)\b','',d)
    return nz(d)
def level(d):
    m=re.match(r'L(\d(?:\.\d)?)',d.strip()); return 'L'+m.group(1) if m else None
BAD=re.compile(r'Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|\bL\d\.\d -|L[123]\.\d\b')

# ---- 2026-27 results -> team-event scores ----
te={}
for ln in open(L+'all_2627.txt'):
    p=ln.rstrip('\n').split('|')
    if len(p)<9: continue
    eid,div,rnd,rk,prog,team,ded,ps,es=p[:9]
    if BAD.search(div): continue
    try: ps=float(ps); es=float(es)
    except: continue
    k=(eid,ndiv(div),nz(prog),nz(team))
    cur=te.get(k)
    pri=ROUNDPRI.get(rnd,0)
    if cur is None: te[k]=dict(eid=eid,div=div,prog=prog,team=team,es=es,pri=pri,high=ps)
    else:
        cur['high']=max(cur['high'],ps)
        if pri>cur['pri']: cur['es']=es; cur['pri']=pri
te={k:v for k,v in te.items() if v['es']>=50}   # drop team-events with only a partial (Day 1) event score
SC=collections.defaultdict(list)   # (ndiv, prog, team) -> [es...]
HI={}
for (eid,dv,pg,tm),v in te.items():
    SC[(dv,pg,tm)].append(v['es']); HI[(dv,pg,tm)]=max(HI.get((dv,pg,tm),0),v['high'])
# pooled within-team SD (teams with 2+ events)
dev=[];dfree=0
for k,xs in SC.items():
    if len(xs)>=2:
        m=np.mean(xs); dev+= [(x-m)**2 for x in xs]; dfree+=len(xs)-1
SIGMA=float(math.sqrt(sum(dev)/dfree)) if dfree>=8 else 1.36
# level distribution of team averages (this season)
LV=collections.defaultdict(list)
DIVOF={}
for kk,v in te.items(): DIVOF.setdefault((kk[1],kk[2],kk[3]),v['div'])
for (dv,pg,tm),xs in SC.items():
    d=DIVOF[(dv,pg,tm)]
    LV[(level(d),'Youth' in d)].append(float(np.mean(xs)))
def lvdist(lv,youth):
    xs=LV.get((lv,youth)) or LV.get((lv,not youth)) or []
    if len(xs)<5: xs=[x for v in LV.values() for x in v]
    return float(np.mean(xs)), float(max(np.std(xs)-0.0,0.8))
# Program teams' TSN (Nov 21, 2026) event scores from Kerri (non-Varsity, flagged; deductions not given, treated as 0). Spice corrected to 48.73 raw (Dec 9); Blush L1 43.7/46 added Dec 9
PROG_TSN={'whitegold':(98.91,'https://www.youtube.com/watch?v=_FJ4oUVtLLE'),'sugar':(95.74,'https://www.youtube.com/watch?v=tj32fxDvWWs'),'reign':(99.34,'https://www.youtube.com/watch?v=MQqYohoSyzU'),'spice':(97.46,'https://www.youtube.com/watch?v=03VjM_7BrQ0'),'blush':(95.0,'https://www.youtube.com/watch?v=BnueSmEV3JQ'),
          'rapture':(96.26,'https://www.youtube.com/watch?v=hSeP4FwRSpQ'),'onyx':(95.94,'https://www.youtube.com/watch?v=Japq_S7nrME'),
          'shazam':(96.2,'https://www.youtube.com/watch?v=phduN1v-jTA')}
def scores_for(r):
    k=(ndiv(r['division']),nz(r['program']),nz(r['team']))
    xs=SC.get(k)
    if not xs:  # same program+team, any division name variant of the same level
        alts=[(kk,v) for kk,v in SC.items() if kk[1]==k[1] and kk[2]==k[2]]
        if len(alts)==1: k,xs=alts[0]
    return (xs or []), HI.get(k)

# our non-Varsity scores (flagged)
try: MAN=json.load(open(L+'manual.json'))
except Exception: MAN=[]
if isinstance(MAN,dict): MAN=MAN.get('rows',[])
def our_manual(tab):
    by={}
    for m in MAN:
        if m.get('tab')==tab and m.get('es') is not None:
            if m['comp'] not in by or (m.get('at') or '')>(by[m['comp']].get('at') or ''): by[m['comp']]=m
    return [float(m['es']) for m in by.values()]

# ---- allocation rules ----
def alloc_summit_gn(teams, fp=3, al=8):
    """Grand Nationals Summit bids: level rotation. teams: list of dict(id, lv, s, h). Returns {id: bid}."""
    got={}; used=set()
    def give(n,maxhold,label):
        nonlocal used
        while n>0:
            elig=[t for t in teams if t['id'] not in got and t['h']<maxhold and t.get('pr',0)<(4 if label=='Full Paid' else 2)]   # a team that passed on a bid type can only take a higher one
            if not elig: break
            cand={}
            for t in elig:
                if t['lv'] in used: continue
                if t['lv'] not in cand or t['s']>cand[t['lv']]['s']: cand[t['lv']]=t
            if not cand: used=set(); continue
            best=max(cand.values(),key=lambda t:t['s'])
            got[best['id']]=label; used.add(best['lv']); n-=1
            if label=='At-Large':
                for t in elig:
                    if t is not best and t['lv']==best['lv'] and t['s']==best['s'] and t['id'] not in got: got[t['id']]=label
    give(fp,4,'Full Paid'); give(al,1,'At-Large')  # Wild Card / At-Large / Partial-Paid holders can only upgrade to a paid bid
    return got
def alloc_youth_gn(teams, pp=1, al=3):
    got={}
    order=sorted(teams,key=lambda t:-t['s'])
    n=pp
    for t in order:
        if n==0: break
        if t['h']<3 and t.get('pr',0)<3: got[t['id']]='Partial-Paid'; n-=1
    n=al; last=None
    for t in order:
        if t['id'] in got or t['h']>=1 or t.get('pr',0)>=2: continue
        if n==0 and (last is None or t['s']!=last): break
        got[t['id']]='At-Large'; n=max(0,n-1); last=t['s']
    return got
def alloc_nationals_div(teams):
    """At-Large for the division winner, passed to 2nd then 3rd if the winner already holds a bid."""
    got={}
    order=sorted(teams,key=lambda t:-t['s'])
    for pos,t in enumerate(order[:3]):
        if t['h']<1 and t.get('pr',0)<2: got[t['id']]='At-Large'; break
    return got
EVTYPE={('CHAMPS','summit'):alloc_summit_gn,('CHAMPS','youth'):alloc_youth_gn,('NCA','summit'):alloc_nationals_div,('NCA','youth'):alloc_nationals_div}
AVAIL={('CHAMPS','summit'):[('Full Paid',3),('At-Large',8)],('CHAMPS','youth'):[('Partial-Paid',1),('At-Large',3)],
       ('NCA','summit'):[('At-Large','1 (division winner)')],('NCA','youth'):[('At-Large','1 (division winner)')]}

def field(tab,comp):
    rows=[r for r in BF if r['tab']==tab and r['comp']==comp]
    out=[]
    for r in rows:
        xs,hi=scores_for(r)
        nonv_t=False
        if not xs and 'sanmarcos' in nz(r['program']) and not r['ours'] and nz(r['team']) in PROG_TSN:
            xs=[PROG_TSN[nz(r['team'])][0]];hi=xs[0];nonv_t=True
        lv=level(r['division']) or r.get('group')
        out.append(dict(id=r['key'],ours=bool(r['ours']),program=r['program'],team=r['team'],division=r['division'],lv=lv,
                        youth='Youth' in r['division'],h=RANK.get(r.get('holds') or '',0),passing=bool(r.get('passing')) and r.get('pass_kind','program') in ('program','lastyear'),pk=(r.get('pass_kind') or '') if r.get('passing') else '',preason=r.get('passing') or '',pr=int(r.get('pass_rank') or 0) if r.get('passing') and r.get('pass_kind')=='type' else 0,nonv=nonv_t,
                        n=len(xs),avg=float(np.mean(xs)) if xs else None,high=hi))
    return out

def our_bid(alloc,others,us,s):
    t=dict(us); t['s']=s
    g=alloc(others+[t]); return g.get(us['id'])
def line_for(alloc,others,us,want):
    lo,hi=80.0,101.0
    ok=lambda s: (RANK.get(our_bid(alloc,others,us,s),0)>=RANK[want])
    if not ok(hi): return None
    for _ in range(40):
        mid=(lo+hi)/2
        if ok(mid): hi=mid
        else: lo=mid
    return round(hi,2)

BIDS=[];LINES=[];SCORES=[]
for tab,(div,lv) in OUR.items():
    for comp in ('CHAMPS','NCA'):
        F=field(tab,comp)
        if not F: continue
        kind='youth' if tab=='Y2K' else 'summit'
        alloc=EVTYPE[(comp,kind)]
        usrow=[f for f in F if f['ours']]
        if not usrow: continue
        us=usrow[0]; others=[f for f in F if not f['ours']]
        scored=[f for f in others if f['avg'] is not None]; unscored=[f for f in others if f['avg'] is None]
        man=our_manual(tab)
        if us['avg'] is not None: our_avg,our_src=us['avg'],'Varsity'
        elif man: our_avg,our_src=float(np.mean(man)),'non-Varsity (TSN, Nov 21, 2026)'
        else: our_avg,our_src=None,''
        for f in F:
            SCORES.append(dict(key=f"{tab}|{comp}|{f['id']}",bfkey=f['id'],tab=tab,comp=comp,program=f['program'],team=f['team'],division=f['division'],
                               avg_2627=None if f['avg'] is None else round(f['avg'],4),n_2627=f['n'],high_2627=f['high'],ours=f['ours'],nonv=f['nonv']))
        # ---- bid lines (deterministic, current averages) ----
        for pas in (True,False):
            pool=[dict(id=f['id'],lv=f['lv'],s=f['avg'],h=f['h'],pr=f.get('pr',0)) for f in scored if (pas or not f['passing'])]
            uspool=dict(id=us['id'],lv=us['lv'],h=0)
            types=[b for b,_ in AVAIL[(comp,kind)]]
            res={}
            for b in types+(['any'] if len(types)>1 else []):
                want='At-Large' if b=='any' else b
                res[b]=line_for(alloc,pool,uspool,want)
            if pas: with_p=res
            else: wo_p=res
        lead=None
        if (comp,kind)==('CHAMPS','summit'):
            lvl=[f['avg'] for f in scored if f['lv']==us['lv'] and f['h']<2]
            lead=round(max(lvl),2) if lvl else None
        for b,n in AVAIL[(comp,kind)]:
            ln=with_p.get(b); ln2=wo_p.get(b)
            if ln is not None and ln<=80.01: ln=None
            if len(scored)<max(3,0.25*(len(scored)+len(unscored))): ln=None; ln2=None
            g0=alloc([dict(id=f['id'],lv=f['lv'],s=f['avg'],h=f['h'],pr=f.get('pr',0)) for f in scored])
            holder=[f for f in scored if g0.get(f['id'])==b]
            setby=(holder[-1]['program']+' · '+holder[-1]['team']) if (holder and ln is not None) else ''
            setby_ent=(BFENT.get(holder[-1]['id']) if (holder and ln is not None) else None)
            if ln2 is not None and ln2<=80.01: ln2=None
            LINES.append(dict(key=f'{tab}|{comp}|{b}',tab=tab,comp=comp,bid=b,available=str(n),line=ln,line_without_passers=ln2,
                level_lead=lead if ln is not None else None,set_by=setby,set_by_ent=setby_ent,our_avg=None if our_avg is None else round(our_avg,2),our_src=our_src,
                gap=None if (ln is None or our_avg is None) else round(our_avg-ln,2),
                n_scored=len(scored),n_unscored=len(unscored),n_passing=sum(f['passing'] for f in scored),
                status='ok' if ln is not None else 'too few scores',
                note='' if ln is not None else f'Only {len(scored)} of the {len(scored)+len(unscored)} other teams competing for this bid have a 2026-27 score, so there is no line yet.'))
        if comp=='NCA':
            fpb='Full Paid'
            LINES.append(dict(key=f'{tab}|{comp}|{fpb}',tab=tab,comp=comp,bid=fpb,available='2 per level' if kind=='summit' else '2 (all D1 Youth)',line=None,line_without_passers=None,
                level_lead=None,our_avg=None if our_avg is None else round(our_avg,2),our_src=our_src,gap=None,n_scored=len(scored),n_unscored=len(unscored),
                n_passing=sum(f['passing'] for f in scored),status='needs other divisions',
                note=('Full Paid at NCA goes to the two top-scoring D1 Youth teams across every Youth division; ' if kind=='youth' else 'Full Paid at NCA goes to the highest-scoring national champions across every division of the level; ')+'their scores at NCA are not loaded yet.'))
        # ---- odds (simulation) ----
        types=[b for b,_ in AVAIL[(comp,kind)]]
        if our_avg is None:
            for b in types+['Any bid']:
                BIDS.append(dict(key=f'{tab}|{comp}|{b}',tab=tab,comp=comp,bid=b,available=str(dict(AVAIL[(comp,kind)]).get(b,'')),prob=None,
                    status='not enough scores',note=f'{tab} has no score this season yet.',already_holds=False,confidence=''))
            continue
        nonv=us['avg'] is None
        us2=dict(us); us2['avg']=our_avg; us2['n']=us['n'] if not nonv else len(man)
        rng=np.random.default_rng(7)
        sims=[f for f in others if not f['passing']]
        extra=[]
        ycomp=(comp,kind)==('NCA','youth')
        if ycomp:  # 2 Full Paid to the top two D1 Youth teams at NCA, any division
            cnts={'L1':43,'L2':43,'L3':27,'L4':5,'L5':5}; cnts['L2']=max(0,cnts['L2']-len(F))
            for lvx,k in cnts.items():
                for j in range(k): extra.append(dict(id=f'gen-{lvx}-{j}',lv=lvx,youth=True,avg=None,h=0,n=0))
        pool=sims+extra+[us2]
        mus=[];sds=[]
        for f in pool:
            if f['avg'] is not None:
                sd=SIGMA*math.sqrt(1+1/max(1,f['n']))
                if (f is us2 and nonv) or f.get('nonv'): sd=math.sqrt(sd**2+1.0)   # non-Varsity score: extra uncertainty
                mus.append(f['avg']); sds.append(sd)
            else:
                m,tau=lvdist(f['lv'],f['youth']); mus.append(m); sds.append(math.sqrt(tau**2+SIGMA**2))
        D=rng.normal(np.array(mus),np.array(sds),size=(NSIM,len(mus)))
        divids={f['id'] for f in F}
        cnt=collections.Counter()
        for s in range(NSIM):
            teams=[dict(id=f['id'],lv=f['lv'],s=D[s,j],h=f['h'],pr=f.get('pr',0)) for j,f in enumerate(pool)]
            if ycomp:
                top=sorted([t for t in teams if t['h']<4],key=lambda t:-t['s'])[:2]
                fpids={t['id'] for t in top}
                if us['id'] in fpids: cnt['Full Paid']+=1; continue
                dv=[dict(t,h=(4 if t['id'] in fpids else t['h'])) for t in teams if t['id'] in divids]
                g=alloc_nationals_div(dv).get(us['id'])
            else:
                g=alloc(teams).get(us['id'])
            if g: cnt[g]+=1
        tot=sum(cnt.values())
        n_ev=us2['n']
        conf='Low' if (nonv or n_ev<2) else ('Medium' if n_ev<4 else 'High')
        btypes=types+(['Full Paid'] if ycomp else [])
        basis=(f'{tab} uses its TSN (Nov 21, 2026) non-Varsity average, with extra uncertainty. ' if nonv else '')+f'{len(scored)} of {len(scored)+len(unscored)} competitors have a 2026-27 score; the rest are drawn from this season\'s spread in their level.'
        for b in btypes+['Any bid']:
            p=(tot if b=='Any bid' else cnt[b])/NSIM
            BIDS.append(dict(key=f'{tab}|{comp}|{b}',tab=tab,comp=comp,bid=b,available=str(dict(AVAIL[(comp,kind)]).get(b,'2' if b=='Full Paid' else '')),prob=round(p,3),
                status='ok',note=basis,already_holds=False,confidence=conf,basis='non-Varsity' if nonv else 'Varsity'))
for tab in OUR:
    if tab!='Y2K' and any(b['tab']==tab and b['comp']=='NCA' for b in BIDS):
        BIDS.append(dict(key=f'{tab}|NCA|Full Paid',tab=tab,comp='NCA',bid='Full Paid',available='2 per level',prob=None,status='not split out',
            note='Full Paid at NCA goes to the top-scoring division winners across the level; the other divisions at NCA are not loaded yet, so it is counted inside the At-Large chance (a division winner gets at least At-Large).',already_holds=False,confidence=''))
json.dump(dict(rows=BIDS),open(L+'out_bids.json','w'),indent=0)
json.dump(dict(rows=LINES),open(L+'out_bidlines.json','w'),indent=0)
json.dump(dict(rows=SCORES),open(L+'out_scores.json','w'))
print('sigma',round(SIGMA,3),'team-events',len(te))
for l in LINES: print(l['tab'],l['comp'],l['bid'],l['line'],l['line_without_passers'],'lead',l['level_lead'],'us',l['our_avg'],l['gap'],l['n_scored'],l['n_unscored'],l['status'])
for b in BIDS: print(b['tab'],b['comp'],b['bid'],b['prob'],b['confidence'])
