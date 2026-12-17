"""Weekly update: merge a full Varsity 2026-27 crawl into the dashboard datasets.
Inputs : work/all_2627.txt  (eid|division|round|rank|program|team|ded|ps|es|rs|video|section title)
         work/events_2627.txt (eid|title|startUTC|endUTC|location)
         comp-tracker/data/*.json (current published datasets)
Outputs: work/out/*.json (updated results_2627, teams, competitions, bidfield)
Rows already published for Oct 31 - Nov 22 are kept; the crawl is used to (a) check them and (b) add new events.
"""
import json, re, collections, datetime as dt, os, sys
W='/home/claude/work/'; D='/home/claude/base/'; O=W+'out/'; os.makedirs(O,exist_ok=True)
def nz(s): return re.sub(r'[^a-z0-9]','',str(s or '').lower())
def jl(f): return json.load(open(D+f))
R=jl('results_2627.json'); T=jl('teams.json'); C=jl('competitions.json'); B=jl('bidfield.json')

# ---- events ----
EV={}
for ln in open(W+'events_2627.txt'):
    eid,title,s,e,loc=(ln.rstrip('\n').split('|')+['']*5)[:5]
    def ld(x):  # UTC -> local event date (subtract 8h, end times are 07:59Z next day)
        return (dt.datetime.fromisoformat(x.replace('+0000','+00:00'))-dt.timedelta(hours=8)).date()
    try: a,b=ld(s),ld(e)
    except Exception: a=b=None
    if a and b:
        lab=a.strftime('%b ')+str(a.day)+('' if a==b else '-'+(str(b.day) if a.month==b.month else b.strftime('%b ')+str(b.day)))+', '+str(b.year)
    else: lab=''
    title=re.sub(r'\s+DI/DII$','',title)
    EV[eid]=dict(title=title,label=lab,start=a,end=b)

# ---- crawl ----
BAD=re.compile(r'Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|\bL[123]\.\d\b')
rows=[]
for ln in open(W+'all_2627.txt'):
    p=ln.rstrip('\n').split('|')
    if len(p)<12 or BAD.search(p[1]): continue
    eid,div,rnd,rk,prog,team,ded,ps,es,rs,vid,title=p[:12]
    try: ps=float(ps); es=float(es); ded=float(ded or 0)
    except ValueError: continue
    rows.append(dict(eid=eid,div=div,rnd=rnd,rank=int(rk) if rk.isdigit() else None,prog=prog,team=team,ded=ded,ps=ps,es=es,vid=vid,title=title))

def tab_of(div):
    d=div.strip()
    if re.match(r'L2 Youth - Flex(\s-\s(Small|Medium|Large))?$',d): return 'Y2K'
    if re.match(r'L3 Junior(\s-\s(Small|Medium|Large|XSmall))?$',d): return 'J3'
    if re.match(r'L4 Junior - Flex(\s-\s(Small|Medium|Large))?$',d): return 'JSlay'
    if re.match(r'L3 Senior Coed(\s-\s(XSmall|Small|Medium|Large))?$',d): return 'C3'
    if re.match(r'L1 Junior(\s-\s(XSmall|Small|Medium|Large))?$',d): return 'Blush'   # added Dec 9, 2026
    return None

# team-event records for our divisions
TE=collections.OrderedDict()
for r in rows:
    tab=tab_of(r['div'])
    if not tab: continue
    k=(tab,r['eid'],nz(r['prog']),nz(r['team']))
    TE.setdefault(k,[]).append(r)

# ---- ent mapping ----
ENT={}
for x in R['rows']: ENT[(x['tab'],nz(x['program']),nz(x['team']))]=x['ent']
for x in T['rows']:
    ENT.setdefault((x['tab'],nz(x['program']),nz(x['team'])),int(x['key'].split('|')[1]))
NAMES={}
for x in T['rows']: NAMES[(x['tab'],int(x['key'].split('|')[1]))]=(x['program'],x['team'])
for x in R['rows']: NAMES.setdefault((x['tab'],x['ent']),(x['program'],x['team']))
ANY={}
for (tab,p,t),e in ENT.items(): ANY.setdefault((p,t),e)
next_ent=max([int(x['key'].split('|')[1]) for x in T['rows']]+[0])+1000
newteams=[]; FUZZ=[]
STOP={'allstars','allstar','all','stars','cheer','athletics','elite','academy','the','company','and','spirit','sports','cheerleading','team','of'}
def words(p): return {w for w in re.findall(r'[a-z0-9]+',re.sub(r'all[- ]?stars?','allstars',str(p).lower())) if len(w)>=3 and w not in STOP}
def tcore(t): return nz(re.split(r'~|\s-\s|\(',str(t))[0])
def fuzzy(tab,prog,team):
    tc=tcore(team); pw=words(prog); hits=set()
    for (tb,p,t),e in list(ENT.items()):
        if tb!=tab: continue
        oname=NAMES.get((tb,e))
        if not oname: continue
        op,ot=oname; oc=tcore(ot)
        if not tc or not oc: continue
        if not (tc==oc or (len(min(tc,oc,key=len))>=4 and (tc.startswith(oc) or oc.startswith(tc)))): continue
        if pw & words(op) or nz(op)[:6]==nz(prog)[:6]: hits.add(e)
    return hits.pop() if len(hits)==1 else None
# Same team under a different name, confirmed by Kerri: (tab, program nz, team nz) -> entity
SAME={('Blush','cheerfactor','mystery'):1597,('JSlay','alistathletics','vogue'):506,('Y2K','kansascityathleticcheer','steel'):210,('Blush','cheerfloridaallstars','hydra'):1596,('C3','cheerfloridaallstars','medusa'):536,('J3','eastcelebrityelitehingham','jems'):1709,   # Kerri, Dec 14, 2026
      ('JSlay','cheervillealabama','vendetta'):69,('J3','icewestfield','rain'):119,('J3','thestingrayallstars','blackbirds'):145,('J3','norcaleliteallstarssacramento','morpheus'):493}
def ent_for(tab,prog,team):
    global next_ent
    k=(tab,nz(prog),nz(team))
    if k in ENT: return ENT[k]
    if k in SAME: ENT[k]=SAME[k]; return ENT[k]
    if (k[1],k[2]) in ANY: ENT[k]=ANY[(k[1],k[2])]; return ENT[k]
    c=fuzzy(tab,prog,team)
    if c is not None: FUZZ.append((tab,prog,team,c))   # look-alike name: kept separate until Kerri confirms (Dec 7, 2026); add confirmed pairs to SAME below
    ENT[k]=next_ent; next_ent+=1; newteams.append((tab,prog,team,ENT[k])); return ENT[k]

PRI={'Finals':5,'Day 2':4,'Semi-Finals':3,'Day 1':2,'Prelims':1,'Wild Card':0}
def fmt(x): return ('%.4f'%x).rstrip('0').rstrip('.')
def make_row(tab,eid,recs):
    recs=sorted(recs,key=lambda r:PRI.get(r['rnd'],0))
    last=recs[-1]; best=max(recs,key=lambda r:r['ps'])
    ent=ent_for(tab,last['prog'],last['team']); ev=EV.get(eid,{})
    rd=[dict(round=r['rnd'],rank=r['rank'],ps=r['ps'],ded=r['ded']) for r in recs]
    rstr='; '.join(f"{r['rnd']}: {fmt(r['ps'])}"+(f" (−{fmt(r['ded'])})" if r['ded'] else '') for r in sorted(recs,key=lambda r:-PRI.get(r['rnd'],0)))
    brk=''
    m=re.search(r'\b([ABC])\s+(Finals|Prelims|Semi-Finals|Day 1|Day 2)$',last['title'] or '')
    if m: brk=m.group(1)
    vid=f"https://tv.varsity.com/events/{eid}/videos?playing={best['vid']}" if best['vid'] else ''
    return dict(key=f"{tab}|{ent}|{ev.get('title','')}",tab=tab,ent=ent,event=ev.get('title',''),date=ev.get('label',''),
                program=last['prog'],team=last['team'],rank=last['rank'],es=last['es'],best_ps=best['ps'],rounds=rstr,video=vid,rd=rd,brk=brk)

old={(x['tab'],x['date'],nz(x['program']),nz(x['team'])):x for x in R['rows']}
CUT=dt.date(2026,11,23)   # events through Nov 22 are already published; later rows already in results_2627 are checked, not re-added
OLDENT={(x['tab'],x['date'],x['ent']):x for x in R['rows']}
added=[];check=[]
for (tab,eid,p,t),recs in TE.items():
    row=make_row(tab,eid,recs)
    if row['es']<50:   # only Day 1 posted: Kerri (Dec 14, 2026) wants it added with its Day 1 score
        row['es']=row['best_ps']; row['rounds']=row['rounds']+' (Day 1 only; no Day 2 score posted)'; row['day1_only']=True
        print('DAY 1 ONLY (added with Day 1 score)',row['event'],row['program'],row['team'],row['es'])
    k=(tab,row['date'],p,t)
    if k in old or (tab,row['date'],row['ent']) in OLDENT or (EV[eid]['end'] and EV[eid]['end']<CUT):   # already published: check only
        o=old.get(k) or OLDENT.get((tab,row['date'],row['ent']))
        check.append((row['program'],row['team'],row['event'],o and o['es'],row['es']))
        continue
    added.append(row)
# ---- size rule: Full Division holds only our size (or size unknown) ----
OURSZ={'Y2K':'Small','J3':'Small','JSlay':'Medium','C3':'Small','Blush':'Small'}
def divsize(d):
    m=re.search(r'-\s(XSmall|Small|Medium|Large|XLarge)$',d.strip()); return m and ('Small' if m.group(1)=='XSmall' else m.group(1))
SZ=collections.defaultdict(set)
for (tab,eid,p,t),recs in TE.items():
    for r in recs:
        z=divsize(r['div'])
        if z: SZ[(tab,ent_for(tab,r['prog'],r['team']))].add(z)
TSIZE={(x['tab'],int(x['key'].split('|')[1])):x['size'] for x in T['rows']}
OTHER=set()
for k,zs in SZ.items():
    tab,ent=k; cur=TSIZE.get(k,'Unknown')
    if OURSZ[tab] in zs: continue
    if cur==OURSZ[tab]: print('NOTE: listed',cur,'but competed as',zs,k,NAMES.get(k)); continue
    # Kerri, Dec 14, 2026: a team already on the list keeps its size until she confirms a change (sizecheck.py calls it out first)
    if k in TSIZE and str(cur).rstrip('*')=='Unknown': print('HOLD (Size Unknown on the list, Varsity shows',sorted(zs),'): kept until Kerri confirms',k,NAMES.get(k)); continue
    OTHER.add(k)
for k in sorted(OTHER): print('OTHER SIZE (left out of Full Division):',k,NAMES.get(k) or [n[1:3] for n in newteams if (n[0],n[3])==k],sorted(SZ[k]))
added=[a for a in added if (a['tab'],a['ent']) not in OTHER]
newR=R['rows']+added

# ---- this-season stats per (tab,ent) ----
S=collections.defaultdict(list)
for x in newR: S[(x['tab'],x['ent'])].append(x['es'])

# teams.json
trows=[x for x in T['rows'] if x.get('other_size') or (x['tab'],int(x['key'].split('|')[1])) not in OTHER]   # other_size rows = other-size bid winners, kept for Full Division > Bids (Kerri, Dec 11, 2026)
SIZE_FIX={('Y2K','floridatopdogallstars','goldrushgirls'):'Medium',('Y2K','topgunallstars','rapture'):'Medium',('Blush','thestingrayallstars','mango'):'Medium',('J3','louisianacheerforce','pink'):'Medium',('J3','fcagems','onyx'):'Small'}   # Kerri, Dec 14, 2026: competed Medium Dec 12-13; Mango, Pink, Onyx per the Dec 14 bid list
for x in trows:
    if (x['tab'],nz(x['program']),nz(x['team'])) in SIZE_FIX: x['size']=SIZE_FIX[(x['tab'],nz(x['program']),nz(x['team']))]; x['size_source']='confirmed size'
for x in trows:
    k=(x['tab'],int(x['key'].split('|')[1]))
    # Kerri, Dec 14, 2026: no automatic size changes for teams on the list; sizes change only through SIZE_FIX / CONF after sizecheck.py
have={(x['tab'],int(x['key'].split('|')[1])) for x in trows}
for x in trows:
    xs=S.get((x['tab'],int(x['key'].split('|')[1])))
    if xs:
        x['avg_2627']=round(sum(xs)/len(xs),4); x['events_2627']=len(xs); x['high']=round(max(xs),4); x['low']=round(min(xs),4)
for tab,prog,team,ent in newteams:
    if (tab,ent) in OTHER: continue
    if (tab,ent) in have or not S.get((tab,ent)): continue
    xs=S[(tab,ent)]
    szs={m.group(1) for (tb,e,p,t),rs in TE.items() if tb==tab and (p,t)==(nz(prog),nz(team)) for r in rs for m in [re.search(r'-\s(Small|Medium|Large|XSmall)$',r['div'])] if m}
    sz=szs.pop() if len(szs)==1 else 'Unknown'; src='Varsity division' if sz!='Unknown' else 'unknown'
    CONF={('Y2K','thecaliforniaallstarslasvegas','shimmer'):'Medium',('Y2K','infinityallstars','pinkpearls'):'Small',('Y2K','cheervillenolensville','purge'):'Medium',('J3','platinumathleticscheer','impac'):'Small',('J3','starathleticsatl','aces'):'Medium',('Y2K','firehouseelite','fuego'):'Medium',('Y2K','fierceidaho','frenzy'):'Small',('Y2K','cheerathleticscharlotte','enchantedcats'):'Medium',('Y2K','cheerextremeflorida','storm'):'Small',('Blush','furyathleticsofmadison','trust'):'Small',('Blush','longislandcheer','steel'):'Small',('Blush','ocallstarsfoothillranch','juniorwhite'):'Small',('Blush','usawildcats','juniorice'):'Small',('Blush','woodlandselitehouston','airforce1'):'Medium',('Blush','topgunmava','chic'):'Medium',('Blush','oregondreamteams','radiance'):'Small',('Blush','premierathleticsnashville','bobcats'):'Medium',('J3','acx','juniormafia'):'Small',('J3','famenc','vips'):'Small',('C3','hiveathletics','blackout'):'Small',('C3','acx','royaljags'):'Small',('Blush','adirondackathletics','wildfire'):'Small',('Y2K','alistathletics','hype'):'Small',('J3','primetimeallstars','ladyshade'):'Small',('C3','cheerathleticsmaine','cadillaccats'):'Small',('Blush','starathleticsatl','knockout'):'Small',('J3','acecheercompanybirmingham','apaches'):'Medium',('Blush','nfiniteallstars','ice'):'Medium',('Y2K','worldcup','milkyways'):'Medium',('JSlay','worldcup','starburst'):'Small',('JSlay','newjerseyspiritexplosion','jfab'):'Small',('J3','cheerextremeflorida','suns'):'Small',('Y2K','iceeastdundee','sunlight'):'Small',('C3','iowaelitecheercr','skulls'):'Medium',('JSlay','widc','ladyfrost'):'Small',('Blush','goldmedalgems','diamonds'):'Medium',('Y2K','cheerextremeraleigh','lulu'):'Medium',('Y2K','tribecheer','athena'):'Small',('Blush','brandonallstars','heat'):'Medium',('Blush','thestingrayallstars','avalanche'):'Small',('JSlay','cheerfloridaallstars','luna'):'Small',('JSlay','cheerathleticspittsburgh','lithiumcats'):'Small',('Blush','southcoastcheer','love'):'Medium',('Blush','techcheercedarpark','sharpshooters'):'Small',('Blush','justcheerallstars','enchanted'):'Small',('Blush','hillcountryelitecheer','commanders'):'Small',('C3','twistshouttulsa','platinum'):'Medium',('Blush','powerhouseallstars','godspeed'):'Medium',('Y2K','macsallstarcheer','macsmoonlight'):'Medium',('Y2K','premierathleticsmichigan','brellas'):'Small',('JSlay','cheervillealabama','vendetta'):'Small',('J3','allstarrevolution','liberty'):'Medium',('JSlay','firehouseelite','codeblack'):'Small',('JSlay','washingtonextreme','blackdiamonds'):'Small',('JSlay','fierceidaho','jags'):'Small',('JSlay','scvallstars','juniorblue'):'Small',('JSlay','njpremierallstars','fierce4'):'Small',('JSlay','powerathleticsmaryland','j4orce'):'Small',('JSlay','twisters','boltz'):'Small',('JSlay','designerathletics','vers4ce'):'Small',('C3','topgunmava','exclusive'):'Small',('C3','firehouseelite','mayday'):'Small',('J3','topgunmava','couture'):'Medium',('J3','powerathleticsmaryland','fusion'):'Medium',('J3','cheerforcearizona','triage'):'Small',('J3','reignathletics','ice'):'Small',('J3','gravitycheer','meteors'):'Small',('J3','allstarathletics','royalty'):'Small',('J3','interactiveacademy','cosmic'):'Small',('J3','icewestfield','rain'):'Small',('J3','tntcheer','misshiss'):'Small',('J3','ocallstars','juniorblue'):'Small',('J3','twisterselite','cyclones'):'Small',('C3','cheerathleticsplano','firecats'):'Medium',('J3','universitycheerforce','rain'):'Small',('Y2K','gymtymeallstars','502s'):'Small',('Y2K','acecheercompanybirmingham','xenas'):'Medium',('Y2K','designerathletics','ysl'):'Medium',('J3','cheerathleticsplano','icecats'):'Medium'}
    if szs=={OURSZ[tab]} or sz=='Unknown' and OURSZ[tab] in {divsize(r['div']) for (tb,e,p,t),rs in TE.items() if tb==tab and (p,t)==(nz(prog),nz(team)) for r in rs}: sz=OURSZ[tab]; src='Varsity division'
    if (tab,nz(prog),nz(team)) in CONF: sz=CONF[(tab,nz(prog),nz(team))]; src='confirmed size'
    if sz=='Unknown':
        for cr in C['rows']:
            if cr['tab']==tab and cr.get('athletes') and tcore(cr['team'])==tcore(team) and (words(cr['program'])&words(prog) or nz(cr['program'])[:6]==nz(prog)[:6]):
                sz='Small' if cr['athletes']<=22 else 'Medium'; src=f"{cr['comp'].title() if cr['comp']!='NCA' else 'NCA'} team list ({cr['athletes']} athletes)"; break
    trows.append(dict(key=f'{tab}|{ent}',tab=tab,rank=None,program=prog,team=team,location='',size=sz,size_source=src,
        score=None,sd=None,events_2627=len(xs),events_2526=0,confidence='Low',prior='new this season',high=round(max(xs),4),low=round(min(xs),4),
        from_high=None,from_low=None,video='',video_label='',instagram='',tracked='tracked',track_note='',faces_us_at='',bid='',vs_us='',
        ours=False,on_sheet=False,passing='',avg_2627=round(sum(xs)/len(xs),4),avg_2526=None,high_2526=None,low_2526=None,n_2526=0,div_2526='',same_div_2526=False))
    have.add((tab,ent))

# competitions.json (our divisions' competition lists)
for x in C['rows']:
    xs=S.get((x['tab'],x.get('ent')))
    if xs: x['avg_2627']=round(sum(xs)/len(xs),4); x['n_2627']=len(xs); x['events_2627']=len(xs)

# D2 teams Kerri confirmed (their Varsity divisions are untagged, so they look D1): never listed with D1 teams
D2TEAMS={('J3','allstarathletics','royalty'):'L3 Junior D2',('J3','twisterselite','cyclones'):'L3 Junior D2'}
D2TEAMS.update({x:'D2 program (NCA/Champs team list)' for x in {('Y2K', 'bluestormathletics', 'weathergirls'), ('J3', 'northdakotaelite', 'fame'), ('J3', 'rogueallstars', 'wildfire'), ('C3', 'northdakotaelite', 'prophecy'), ('Y2K', 'divineathleticscheer', 'majesty')}})
D2TEAMS[('Y2K','pastarz','blackice')]='D2 (Kerri, Dec 14, 2026)'
D2TEAMS[('J3','woodlandselitekaty','juniormafia')]='L3 Junior Flex, not L3 Junior: the NCA list is wrong (Kerri, Dec 14, 2026)'
trows=[x for x in trows if (x['tab'],nz(x['program']),nz(x['team'])) not in D2TEAMS]
# Division moves (Kerri, Dec 17, 2026): a team that competes in a division belongs to that division from then on; call each move out
DIVMOVE={('californiapride','magnitude'):('L3 Junior - Flex','ASCS Champs final performance order, Dec 16, 2026')}
_mv=lambda x:(nz(x['program']),nz(x['team'])) in DIVMOVE and tab_of(DIVMOVE[(nz(x['program']),nz(x['team']))][0])!=x['tab'] and not x.get('ours')
for _x in [x for x in trows if _mv(x)]: print('DIVISION MOVE (left out of',_x['tab']+'):',_x['program'],_x['team'],'->',DIVMOVE[(nz(_x['program']),nz(_x['team']))][0])
trows=[x for x in trows if not _mv(x)]
C['rows']=[x for x in C['rows'] if not _mv(x)]
newR=[x for x in newR if (x['tab'],nz(x['program']),nz(x['team'])) not in D2TEAMS]
# D2 check (Kerri, Dec 7, 2026): a team that competed at or got a bid to the D2 Summit, or is in a D2-tagged Varsity division, is D2
import sys as _s,os as _o; _s.path.insert(0,_o.path.dirname(_o.path.abspath(__file__))); import d2check as _d2
_D2T,_D2P=_d2.load(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..'))
for _k in _d2.D2_EXTRA: _D2T[_k].append('Kerri: D2 program')
TEAM_D1=set()   # TNT Cheer Legacy: D2 (Kerri, Dec 14, 2026; L1 Junior - D2 on Dec 12-13, 2026)
_drop={(x['tab'],nz(x['program']),nz(x['team'])) for x in trows if not x.get('ours') and _d2.team_hit(_D2T,x) and (x['tab'],nz(x['program']),nz(x['team'])) not in TEAM_D1}
for _x in sorted(_drop): print('D2 (left out):',_x)
trows=[x for x in trows if (x['tab'],nz(x['program']),nz(x['team'])) not in _drop]
newR=[x for x in newR if (x['tab'],nz(x['program']),nz(x['team'])) not in _drop]
# ICE Allstars Barrington and Indy are one team (Kerri, Dec 7, 2026): keep the Indy listing
trows=[x for x in trows if not (x['tab']=='J3' and nz(x['program'])=='iceallstarsbarrington' and nz(x['team'])=='rain')]
# any team (not ours) whose known size differs from our team's size stays out of Full Division
X={(x['tab'],int(x['key'].split('|')[1])) for x in trows if not x.get('ours') and x['size'] not in ('Unknown',OURSZ[x['tab']]) and not str(x['size']).endswith('*')}   # a starred size is expected, not confirmed: keep listed
for k in sorted(X): print('OTHER SIZE (team list/sheet):',k,NAMES.get(k) or [x['program']+' '+x['team'] for x in trows if (x['tab'],int(x['key'].split('|')[1]))==k])
trows=[x for x in trows if x.get('other_size') or (x['tab'],int(x['key'].split('|')[1])) not in X]
newR=[x for x in newR if (x['tab'],x['ent']) not in X or x in R['rows']]
json.dump(dict(rows=newR,meta=R.get('meta')),open(O+'results_2627.json','w'))
json.dump(dict(rows=trows,meta=T.get('meta')),open(O+'teams.json','w'))
json.dump(dict(rows=C['rows'],meta=C.get('meta')),open(O+'competitions.json','w'))
# report
mism=[c for c in check if c[3] is None or abs(c[3]-c[4])>0.001]
print('crawl rows',len(rows),'our team-events',len(TE),'added',len(added),'new teams',len(newteams))
print('checked existing',len(check),'mismatches',len(mism)); [print('  ',m) for m in mism[:25]]
crawled={(t,EV[e]['label'],p,q) for (t,e,p,q) in TE}
miss=[k for k in old if k not in crawled]; print('published but not in crawl:',len(miss)); [print('  ',m) for m in miss]
for a in added: print('ADD',a['tab'],a['date'],a['event'][:40],'|',a['program'],a['team'],a['es'])
for n in newteams: print('NEW',n)
for f in FUZZ: print('ASK KERRI (look-alike name, not linked):',f,NAMES.get((f[0],f[3])))

# ---- this-season status tags for last season's teams (all levels, every name variation) ----
LS=jl('last_season.json')
SEEN=collections.defaultdict(set)   # (prog nz, team core) -> divisions
for r in rows: SEEN[(nz(r['prog']),tcore(r['team']))].add(r['div'])
def find_divs(prog,team):
    tc=tcore(team); pw=words(prog); out=set()
    for (p,t),dvs in SEEN.items():
        if not (t==tc or (len(min(t,tc,key=len))>=4 and (t.startswith(tc) or tc.startswith(t)))): continue
        if p==nz(prog) or p[:6]==nz(prog)[:6] or (pw and pw & words(p)): out|=dvs
    return out
chg=collections.Counter()
D2NOW={('allstarathletics','royalty'),('twisterselite','weathergirls'),('twisterselite','cyclones')}
LS['rows']=[x for x in LS['rows'] if (nz(x['program']),nz(x['team'])) not in D2NOW]   # D2 programs (Kerri, Dec 7, 2026)
LS['rows']=[x for x in LS['rows'] if x.get('ours') or not _d2.team_hit(_D2T,x,{'D2SUMMIT2026','D2BID2026','D2DIV2526','Kerri'})]   # D2 last season
for x in LS['rows']:
    if x.get('ours') or x.get('status_2627')=='out': continue
    dvs=find_divs(x['program'],x['team'])
    if not dvs: continue
    same=[d for d in dvs if tab_of(d)==x['tab']]
    old_st=x.get('status_2627')
    if same:
        if old_st!='competing': chg[(old_st,'competing')]+=1
        x['status_2627']='competing'; x['this_season']=True; x.pop('status_note',None); x['status_src']='2026-27 Varsity results'
    elif old_st=='unseen':
        x['status_2627']='other'; x['status_note']='Competing in '+sorted(dvs)[0]+' this season'; x['status_src']='2026-27 Varsity results'; chg[('unseen','other')]+=1
for x in LS['rows']:
    k=(nz(x['program']),nz(x['team']))
    if k in DIVMOVE and not x.get('ours') and tab_of(DIVMOVE[k][0])!=x['tab']:
        x['status_2627']='other'; x['status_note']='Competing in '+DIVMOVE[k][0]+' this season'; x['status_src']=DIVMOVE[k][1]
json.dump(LS,open(O+'last_season.json','w'))
print('status changes',dict(chg), collections.Counter(x.get('status_2627') for x in LS['rows']))
