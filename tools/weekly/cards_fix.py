"""Rebuild team cards (profiles) from full Varsity crawls, find teams whose scores were missed because of name spellings,
and apply Instagram links and confirmed sizes.
Inputs: comp-tracker/data/*.json (published), work/all_2627.txt + events_2627.txt, work/raw_2526.txt + events_2526.txt
Output: work/out2/*.json and a report (work/cards_report.txt)
"""
import json, re, sys, os, collections
sys.path.insert(0,'/home/claude/work'); import seasonlib as SL
D='/home/claude/base2/'; O='/home/claude/work/out2/'; os.makedirs(O,exist_ok=True)
def jl(f): return json.load(open(D+f))
nz=SL.nz; tcore=SL.tcore
S27=SL.Season('/home/claude/work/all_2627.txt','/home/claude/work/events_2627.txt','2026-27')
S25=SL.Season('/home/claude/work/raw_2526.txt','/home/claude/work/events_2526.txt','2025-26')
REP=[]
def rep(*a): REP.append(' '.join(str(x) for x in a))

F={f:jl(f+'.json') for f in ['profiles','teams','last_season','competitions','bidfield','lastcomp','lastbids']}
P={str(p['key']):p for p in F['profiles']['rows']}

# ---- names for every team on the dashboard ----
NAMES=collections.defaultdict(list); WHERE=collections.defaultdict(set)
for f in ['teams','last_season','competitions','bidfield','lastcomp','lastbids']:
    for r in F[f]['rows']:
        e=r.get('ent')
        if e is None and f=='teams': e=r['key'].split('|')[1]
        if e is None: continue
        e=str(e); WHERE[e].add(f)
        if (r['program'],r['team']) not in NAMES[e]: NAMES[e].append((r['program'],r['team']))
for k,p in P.items():
    for s in p['seasons']:
        if s.get('program') and (s['program'],s['team']) not in NAMES[k]: NAMES[k].append((s['program'],s['team']))
OURS={'0','1','2','3'}

def lookup0(S,e):
    tried=[]
    for prog,team in NAMES[e]:
        rs,how=S.find(prog,team); tried.append(how)
        if rs:
            ev=collections.Counter(r['eid'] for r in rs)
            if max(ev.values())>1: return None,'merged teams (same event twice): '+how,None
            return rs,how,(prog,team)
    return None,';'.join(tried),None
# resolve claims: one Varsity team can belong to only one dashboard team
CLAIM={}
def claims(S):
    by=collections.defaultdict(list)
    for e in set(P)|set(NAMES):
        if e in OURS: continue
        rs,how,nm=lookup0(S,e)
        if rs: by[(nz(rs[0]['prog']),tcore(rs[0]['team']))].append((e,nm,how))
    res={}
    for k,cl in by.items():
        if len(cl)==1: res[cl[0][0]]=k; continue
        exact=[c for c in cl if c[2]=='exact']
        sc=sorted(cl,key=lambda c:-len(SL.words(c[1][0]) & SL.words(S.IDX[k][0]['prog'])))
        win=exact[0] if len(exact)==1 else (sc[0] if len(SL.words(sc[0][1][0]) & SL.words(S.IDX[k][0]['prog']))>len(SL.words(sc[1][1][0]) & SL.words(S.IDX[k][0]['prog'])) else None)
        # same team listed under two ents with identical names is the same team: keep all
        if len({(nz(c[1][0]),tcore(c[1][1])) for c in cl})==1: [res.__setitem__(c[0],k) for c in cl]; continue
        if win: res[win[0]]=k
        rep('CONFLICT',S.label,k,[(c[0],c[1]) for c in cl],'->',win[0] if win else 'none (skipped)')
    return res
CL={'2026-27':claims(S27),'2025-26':claims(S25)}
def lookup(S,e):
    k=CL[S.label].get(e)
    if not k: return None,'no claim',None
    return S.IDX[k],'claimed',None

AGES={'Youth':0,'Junior':1,'Senior':2}
def la(div):
    m=re.match(r'L(\d)(?:\.\d)?\s+(Youth|Junior|Senior)',str(div or '')); return (int(m.group(1)),AGES[m.group(2)]) if m else None
def close(a,b,strict=False):
    a,b=la(a),la(b)
    if not a or not b: return True
    if strict: return a==b
    return abs(a[0]-b[0])<=1 and abs(a[1]-b[1])<=1
CURDIV={}
for f in ['bidfield','teams']:
    for r in F[f]['rows']:
        e=str(r.get('ent') if r.get('ent') is not None else r['key'].split('|')[1])
        d=r.get('division') or {'Y2K':'L2 Youth - Flex','J3':'L3 Junior','JSlay':'L4 Junior - Flex','C3':'L3 Senior Coed','Blush':'L1 Junior'}.get(r.get('tab'),'')
        CURDIV.setdefault(e,d)
def natkey(n): return (re.sub(r'^\d{4}\s+','',n['event']).lower()[:22], n.get('date',''))
# ---- profiles ----
TABDIV={'Y2K':'L2 Youth - Flex','J3':'L3 Junior','JSlay':'L4 Junior - Flex','C3':'L3 Senior Coed','Blush':'L1 Junior'}
RES=collections.defaultdict(list)
for r in jl('results_2627.json')['rows']:
    if r.get('es') is not None and r['es']>=50: RES[str(r['ent'])].append(r)
newP=[]; fixed27=fixed25=added_nats=added_ye=0; created=0
for e in sorted(set(P)|set(NAMES),key=lambda x:(len(x),x)):
    old=P.get(e); seasons={s['season']:s for s in (old['seasons'] if old else [])}
    if e in OURS: newP.append(old); continue
    # 2026-27: rebuild from all-level crawl (keep bids already held and notes)
    rs,how,nm=lookup(S27,e)
    ours_rows=RES.get(e)
    if ours_rows:   # teams in our four divisions: use the merged results (same-team rule already applied)
        hi=max(ours_rows,key=lambda r:r['best_ps'] or 0); o=seasons.get('2026-27') or {}
        s=dict(season='2026-27',program=hi['program'],team=hi['team'],division=(S27.season(rs)['division'] if rs else TABDIV[ours_rows[0]['tab']]),
               avg=round(sum(r['es'] for r in ours_rows)/len(ours_rows),4),n=len(ours_rows),high=hi['best_ps'],high_event=hi['event'],high_date=hi['date'],
               nationals=[],yearend=[],bids=o.get('bids',[]),high_video=hi.get('video',''))
        if o.get('note'): s['note']=o['note']
        if (o.get('n'),o.get('avg'))!=(s['n'],s['avg']): fixed27+=1
        seasons['2026-27']=s
    elif rs:
        s=S27.season(rs); o=seasons.get('2026-27') or {}
        s['bids']=o.get('bids',[]);
        if o.get('note'): s['note']=o['note']
        s.pop('low',None)
        if (o.get('n'),o.get('avg'))!=(s['n'],s['avg']): fixed27+=1
        seasons['2026-27']=s
    # 2025-26
    o=seasons.get('2025-26')
    rs,how,nm=lookup(S25,e)
    if rs and o and o.get('n') and not close(rs[0]['div'],o.get('division'),strict=True):
        rep('2025-26 SKIP (division differs from card)',e,NAMES[e][0],'card',o.get('division'),'found',rs[0]['prog'],rs[0]['team'],rs[0]['div']); rs=None
    if rs and (not o or not o.get('n')):
        ref=(seasons.get('2026-27') or {}).get('division') or CURDIV.get(e,'')
        if ref and not close(rs[0]['div'],ref):
            rep('2025-26 SKIP (level/age too far from this season)',e,NAMES[e][0],'now',ref,'found',rs[0]['prog'],rs[0]['team'],rs[0]['div']); rs=None
    if rs:
        s=S25.season(rs)
        if not o or not o.get('n'):
            s['bids']=(o or {}).get('bids',[]); s.pop('low',None)
            seasons['2025-26']=s; fixed25+=1
            rep('2025-26 ADDED',e,NAMES[e][0],'->',s['program'],s['team'],s['division'],'avg',s['avg'],'n',s['n'],'nats',len(s['nationals']),'ye',[y['event'] for y in s['yearend']],how)
        else:
            have={natkey(n) for n in o.get('nationals',[])}
            for n in s['nationals']:
                if natkey(n) not in have:
                    o.setdefault('nationals',[]).append(n); added_nats+=1; rep('NATIONALS ADDED',e,NAMES[e][0],n['event'],n['date'],n['place_text'],n['es'],how)
            if not o.get('yearend') and s['yearend']:
                o['yearend']=s['yearend']; added_ye+=1; rep('YEAR-END ADDED',e,NAMES[e][0],[y['event'] for y in s['yearend']],how)
    elif o is not None and not o.get('n'):
        rep('2025-26 still none',e,NAMES[e][:2],how)
    if not seasons: continue
    p=dict(old or {}); p['key']=e
    if 'ent' not in p and e.isdigit(): p['ent']=int(e)
    p['seasons']=[seasons[k] for k in ('2026-27','2025-26') if k in seasons]
    if not old: created+=1
    newP.append(p)
F['profiles']['rows']=[p for p in newP if p]
rep('SUMMARY profiles',len(F['profiles']['rows']),'created',created,'2026-27 refreshed',fixed27,'2025-26 added',fixed25,'nationals added',added_nats,'year-end added',added_ye)

# ---- Full Division: last season's numbers for teams that had none ----
OURDIV={'Y2K':r'^L2 Youth - Flex','J3':r'^L3 Junior(?! - Flex)','JSlay':r'^L4 Junior - Flex','C3':r'^L3 Senior Coed','Blush':r'^L1 Junior(?! - Flex)'}
def size_of(div):
    m=re.search(r'-\s(XSmall|Small|Medium|Large)\b',div); return m.group(1) if m else ''
nteam=0
for t in F['teams']['rows']:
    if t.get('ours') or t.get('avg_2526') is not None: continue
    e=t['key'].split('|')[1]; s=next((x for x in F['profiles']['rows'] if x['key']==e),None)
    s25=next((x for x in (s or {}).get('seasons',[]) if x['season']=='2025-26' and x.get('n')),None)
    if not s25: continue
    rs,how,nm=lookup(S25,e)
    xs=[r for r in rs if r['eid'] not in SL.YE and r['eid'] not in SL.REG] if rs else []
    t['avg_2526']=s25['avg']; t['n_2526']=s25['n']; t['high_2526']=s25['high']
    t['low_2526']=S25.season(rs)['low'] if rs else None
    t['div_2526']=re.sub(r'\s-\s',' ',s25['division']); same=bool(re.match(OURDIV[t['tab']],s25['division']))
    t['same_div_2526']=same; t['events_2526']=s25['n']
    if same:
        z=size_of(s25['division']); oz=size_of(t['size'] and '- '+t['size'] or '')
        if z and t['size'] not in ('Unknown',z): t['track_note']=f'was {z} last season'; t['tracked']='tracked'
        else: t['tracked']='tracked'
    else: t['track_note']='different division last season ('+t['div_2526']+')'; t['tracked']='division change'
    if not t.get('video') and s25.get('high_video'): t['video']=s25['high_video']; t['video_label']=f"{s25['high_event']} · {s25['high_date']} (last season)"
    nteam+=1; rep('FULL DIVISION last season filled',t['key'],t['program'],t['team'],s25['division'],s25['avg'],'same division' if same else 'division change')
rep('SUMMARY teams filled',nteam)

# ---- Instagram ----
IG=[(lambda p,t: nz(p).startswith('championcheer'),'https://www.instagram.com/thechampioncheer/'),
    (lambda p,t: nz(p).startswith('gymtyme') and tcore(t) in ('502s','502'),'https://www.instagram.com/gymtyme502s_/')]
nig=collections.Counter()
for f in ['teams','last_season','competitions','bidfield','lastcomp','lastbids']:
    for r in F[f]['rows']:
        for test,url in IG:
            if test(r.get('program',''),r.get('team','')):
                r['instagram']=url; nig[f]+=1
rep('SUMMARY instagram set',dict(nig))

# ---- confirmed sizes (Kerri) ----
CONF={('Y2K','gymtyme','502s'):'Small'}
for f in ['teams','competitions']:
    for r in F[f]['rows']:
        k=(r.get('tab'),nz(r['program'])[:7],tcore(r['team']))
        if k in CONF: r['size']=CONF[k]; r['size_source']='confirmed'; rep('SIZE',f,r['program'],r['team'],CONF[k])

for f,d in F.items(): json.dump(d,open(O+f+'.json','w'))
open('/home/claude/work/cards_report.txt','w').write('\n'.join(REP)+'\n')
print('\n'.join(x for x in REP if x.startswith('SUMMARY')))
