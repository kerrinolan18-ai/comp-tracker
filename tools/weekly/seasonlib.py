"""2025-26 season records from a full Varsity crawl, in the dashboard's profile format.
Input : work/raw_2526.txt (eid|division|round|rank|program|team|ded|ps|es|rs|video|section title), work/events_2526.txt
Output: index of team seasons keyed by (program nz, team core) -> season dict like profiles.json seasons[] (2025-26)
"""
import re, collections, datetime as dt, json
W='/home/claude/work/'
def nz(s): return re.sub(r'[^a-z0-9]','',str(s or '').lower())
STOP={'allstars','allstar','all','stars','cheer','athletics','elite','academy','the','company','and','spirit','sports','cheerleading','team','of'}
def words(p): return {w for w in re.findall(r'[a-z0-9]+',re.sub(r'all[- ]?stars?','allstars',str(p).lower())) if len(w)>=3 and w not in STOP}
def tcore(t): return nz(re.split(r'~|\s-\s|\(|\[',str(t))[0])
def pcore(p): return nz(re.split(r'\[',str(p))[0])

def load_events(fn):
  EV={}
  for ln in open(fn):
      eid,title,s,e,loc=(ln.rstrip('\n').split('|')+['']*5)[:5]
      try:
          a=(dt.datetime.fromisoformat(s.replace('+0000','+00:00'))-dt.timedelta(hours=8)).date()
          b=(dt.datetime.fromisoformat(e.replace('+0000','+00:00'))-dt.timedelta(hours=8)).date()
          lab=a.strftime('%b ')+str(a.day)+('' if a==b else '-'+(str(b.day) if a.month==b.month else b.strftime('%b ')+str(b.day)))+', '+str(b.year)
      except Exception: a=b=None; lab=''
      EV[eid]=dict(title=title,label=lab,start=a,end=b)
  return EV

PRI={'Finals':5,'Day 2':4,'Semi-Finals':3,'Day 1':2,'Prelims':1,'Wild Card':0}
RORD={'Wild Card':0,'Prelims':1,'Day 1':1,'Semi-Finals':2,'Finals':3,'Day 2':3}
NATPAT=re.compile(r'JAMfest Cheer Super Nationals|JAMfest Super Nationals|CHEERSPORT National|NCA All-Star National|UCA & UDA All Star Nationals|USA All Star Super Nationals|Coastal at the Capitol',re.I)
YE={'14478856':'The Summit','14478867':'The Youth Summit'}
REG={'14478879':'Midwest Regional Summit','14478924':'Southeast Regional Summit','14478934':'Northeast Regional Summit','14479006':'West Regional Summit','14479096':'Southwest Regional Summit'}
BAD=re.compile(r'IASF|U\d|D2|Novice|PREP|Prep|Tiny|Mini|Rec\b|Exhibition')


class Season:
  def __init__(self,raw,evfile,label):
    EV=load_events(evfile); self.EV=EV; self.label=label
    lines=[]
    seen=set()
    for ln in open(raw):
        if ln in seen: continue
        seen.add(ln); p=ln.rstrip('\n').split('|')
        if len(p)<12 or not re.match(r'L[1-7] (Youth|Junior|Senior)',p[1]) or BAD.search(p[1]): continue
        try: ps=float(p[7]); es=float(p[8]); ded=float(p[6] or 0)
        except ValueError: continue
        lines.append(dict(eid=p[0],div=p[1],rnd=p[2],rank=int(p[3]) if p[3].isdigit() else None,prog=p[4],team=p[5],ded=ded,ps=ps,es=es,vid=p[10],title=p[11]))

    TE=collections.defaultdict(list)
    for r in lines: TE[(r['eid'],r['div'],nz(r['prog']),nz(r['team']))].append(r)
    def basediv(d): return re.sub(r'\s-\s[A-D]$','',d.strip())
    def brk(d):
        m=re.search(r'\s-\s([A-D])$',d.strip()); return m.group(1) if m else ''
    def ordn(n): return str(n)+('th' if 10<=n%100<=20 else {1:'st',2:'nd',3:'rd'}.get(n%10,'th'))
    def vurl(eid,v): return f'https://tv.varsity.com/events/{eid}/videos?playing={v}' if v else ''

    recs=[]
    for (eid,div,p,t),rs in TE.items():
        rs=sorted(rs,key=lambda r:RORD.get(r['rnd'],9))
        fin=max(rs,key=lambda r:PRI.get(r['rnd'],0))
        best=max(rs,key=lambda r:r['ps']); bestv=max([r for r in rs if r['vid']] or [None],key=lambda r:r['ps'] if r else 0)
        recs.append(dict(eid=eid,event=EV.get(eid,{}).get('title',''),date=EV.get(eid,{}).get('label',''),div=div,base=basediv(div),brk=brk(div),
            prog=fin['prog'],team=fin['team'],final_round=fin['rnd'],final_rank=fin['rank'],es=fin['es'],last_ps=fin['ps'],best_ps=best['ps'],
            video=vurl(eid,bestv['vid']) if bestv else '',rounds=[dict(round=r['rnd'],rank=r['rank'],ps=r['ps'],ded=r['ded']) for r in rs]))

    # overall place across breaks (by final event score) and ties
    G=collections.defaultdict(list)
    for r in recs: G[(r['eid'],r['base'])].append(r)
    for (eid,b),rs in G.items():
        for r in rs:
            r['overall']=1+sum(1 for x in rs if x['es']>r['es']+1e-9); r['n_overall']=len(rs)
            r['tied_overall']=sum(1 for x in rs if abs(x['es']-r['es'])<1e-9)
    BG=collections.defaultdict(list)
    for r in recs: BG[(r['eid'],r['div'],r['final_round'])].append(r)
    for k,rs in BG.items():
        for r in rs: r['tied']=sum(1 for x in rs if x['final_rank']==r['final_rank'])

    def place_text(r):
        if r['final_rank'] is None: return ''
        tie=f" (tied, {r['tied']} teams)" if r['tied']>1 else ''
        if r['brk']:
            return f"{ordn(r['final_rank'])}{tie} in Break {r['brk']} ({ordn(r['overall'])} of {r['n_overall']} overall)"
        return ordn(r['final_rank'])+tie

    def ye_text(r,eid):
        rd=r['rounds']; last=rd[-1]
        tie=f" (tied with {r['tied']-1} other{'s' if r['tied']>2 else ''})" if r['tied']>1 else ''
        # did not advance: the team's last round is not the event's last round for its division
        allr={x['final_round'] for x in recs if x['eid']==eid and x['div']==r['div']}
        top=max(allr,key=lambda x:PRI.get(x,0))
        if PRI.get(last['round'],0)<PRI.get(top,0): return f"{last['round']}: {ordn(last['rank'])}, did not advance"
        return ordn(last['rank'])+tie

    IDX=collections.defaultdict(list)   # (program nz, team core) -> recs
    for r in recs: IDX[(nz(r['prog']),tcore(r['team']))].append(r)

    def find(program,team):
        """team-events for a dashboard team: exact program+team, else same team core with a matching program word."""
        k=(nz(program),tcore(team))
        if k in IDX: return IDX[k],'exact'
        tc=tcore(team); pw=words(program); pc=pcore(program); hits={}
        for (p,t),rs in IDX.items():
            if not (t==tc or (len(min(t,tc,key=len))>=4 and (t.startswith(tc) or tc.startswith(t)))): continue
            cw=words(rs[0]['prog'])
            if p==pc or (pw and cw and (pw<=cw or cw<=pw)): hits[(p,t)]=rs
        if len(hits)==1: return list(hits.values())[0],'fuzzy:'+list(hits)[0][0]
        if len(hits)>1:
            # several programs share the team name: keep the one whose program words overlap most
            sc=sorted(hits.items(),key=lambda kv:-len(pw & words(kv[1][0]['prog'])))
            if len(pw & words(sc[0][1][0]['prog']))>len(pw & words(sc[1][1][0]['prog'])): return sc[0][1],'fuzzy:'+sc[0][0][0]
            return None,'ambiguous:'+';'.join(k[0] for k in hits)
        return None,'none'

    def season(rs,bids=None):
        rs=sorted(rs,key=lambda r:EV.get(r['eid'],{}).get('start') or dt.date(2000,1,1))
        def esv(r): return r['last_ps'] if (r['eid'] in YE or r['eid'] in REG) else r['es']
        good=[r for r in rs if esv(r)>=85]
        hi=max(rs,key=lambda r:r['best_ps'])
        divs=[r['base'] for r in rs if r['eid'] not in YE]
        div=max(set(divs or [rs[0]['base']]),key=(divs or [rs[0]['base']]).count)
        nats=[dict(event=r['event'],date=r['date'],place=r['final_rank'],place_text=place_text(r),brk=r['brk'],division=r['div'],es=r['es'],video=r['video'])
              for r in rs if NATPAT.search(r['event'])]
        ye=[]
        for r in rs:
            if r['eid'] in YE or r['eid'] in REG:
                start='Wild Card' if any(x['round']=='Wild Card' for x in r['rounds']) else 'At-Large'
                ye.append(dict(event=YE.get(r['eid']) or REG[r['eid']],date=r['date'],start=start,place_text=ye_text(r,r['eid']),es=r['last_ps'],
                               video=r['video'],rounds=r['rounds'],regional=r['eid'] in REG,division=r['div']))
        hv=max([r for r in rs if r['video']] or [None],key=lambda r:r['best_ps'] if r else 0)
        p=max(set((r['prog'],r['team']) for r in rs),key=lambda x:[(r['prog'],r['team']) for r in rs].count(x))
        return dict(season=self.label,program=p[0],team=p[1],division=div,avg=round(sum(esv(r) for r in good)/len(good),4) if good else None,n=len(good),
                    high=round(hi['best_ps'],4),high_event=hi['event'],high_date=hi['date'],nationals=nats,yearend=ye,bids=bids or [],
                    high_video=hv['video'] if hv else '',low=round(min(esv(r) for r in good),4) if good else None)


    self.recs=recs; self.IDX=IDX; self.find=find; self.season=season; self.lines=lines

if __name__=='__main__':
    print(len(S.lines),len(S.recs),len(S.IDX))
    S=Season(W+'raw_2526.txt',W+'events_2526.txt','2025-26'); rs,how=S.find('GymTyme Allstars [Louisville]','502s'); print(how); print(json.dumps(S.season(rs),indent=1)[:3000])
