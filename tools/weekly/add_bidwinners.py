"""Add bid winners from our divisions that aren't on teams.json yet (bidcheck MISSING), with confirmed sizes.
Dec 14, 2026 list; sizes from the Division Teams sheet, NCA team list or the Varsity division (Kerri's rules).
Usage (repo root): python3 tools/weekly/add_bidwinners.py"""
import json,re,collections,datetime as dt
def nz(s): return re.sub(r'[^a-z0-9]','',str(s or '').lower())
EV={}
for ln in open('data-raw/events_2627.txt'):
    p=ln.rstrip('\n').split('|')
    if len(p)>=4:
        a=(dt.datetime.fromisoformat(p[2].replace('+0000','+00:00'))-dt.timedelta(hours=8)).date()
        b=(dt.datetime.fromisoformat(p[3].replace('+0000','+00:00'))-dt.timedelta(hours=8)).date()
        lab=a.strftime('%b ')+str(a.day)+('' if a==b else '-'+(str(b.day) if a.month==b.month else b.strftime('%b ')+str(b.day)))+', '+str(b.year)
        EV[p[0]]=(p[1],lab)
RAW=[l.rstrip('\n').split('|') for l in open('data-raw/varsity_2627_raw.txt')]
# (tab, program, team, location, size, size_source, profile key or None, division regex for the raw rows)
ADD=[('Y2K','ATA Lake Norman','Aftershock','NC','Medium','Varsity division (L2 Youth - Flex - Medium)',None,r'^L2 Youth - Flex'),
     ('Y2K','Cheer Florida All Stars','Unicorns','FL','Medium','Varsity division (L2 Youth - Flex - Medium)',None,r'^L2 Youth - Flex'),
     ('Blush','South Coast Cheer','Love','CA','Medium','Division Teams sheet; bid list L1 Junior Medium','1629',r'^L1 Junior(?! - Flex)'),
     ('Blush','NFINITE All Stars','ICE','NJ','Medium','Division Teams sheet; bid list L1 Junior Medium','1615',r'^L1 Junior(?! - Flex)'),
     ('JSlay','South Coast Cheer','Hush','CA','Small','Division Teams sheet; NCA team list (22 athletes)','76',r'^L4 Junior - Flex'),
     ('JSlay','Champion Cheer','Miss Nova','','Small','NCA team list (17 athletes)','68',r'^L4 Junior - Flex'),
     ('JSlay','GymTyme Illinois','Snap','IL','Small','Division Teams sheet; Varsity division (L4 Junior - Flex - Small)','202',r'^L4 Junior - Flex'),
     ('JSlay','Cheer Athletics - Pittsburgh','Lithiumcats','PA','Small','Division Teams sheet','64',r'^L4 Junior - Flex'),
     ('JSlay','World Cup','Starburst','NJ','Small','Division Teams sheet','2775',r'^L4 Junior - Flex')]
T=json.load(open('data/teams.json')); P=json.load(open('data/profiles.json'))
JP={str(p['key']):p for p in json.load(open('jslay-size/data/profiles.json'))['rows']}
PK={str(p['key']):p for p in P['rows']}
have={(r['tab'],nz(r['program']),nz(r['team'])) for r in T['rows']}
ents=[int(k) for k in PK if k.isdigit()]+[int(r['key'].split('|')[1]) for r in T['rows'] if r['key'].split('|')[1].isdigit()]
nxt=max(ents)+1
for tab,prog,team,loc,size,src,pk,divre in ADD:
    if (tab,nz(prog),nz(team)) in have: print('already there',tab,prog,team); continue
    rr=[p for p in RAW if len(p)>9 and nz(p[5])==nz(team) and nz(p[4])[:6]==nz(prog)[:6] and re.match(divre,p[1])]
    ev=collections.defaultdict(list)
    for p in rr: ev[p[0]].append(p)
    es=[]; best=None
    for e,L in ev.items():
        s=max(float(p[8] or 0) for p in L)
        if s>=50: es.append(s)
        for p in L:
            ps=float(p[7] or 0)
            if p[10] and (best is None or ps>best[0]): best=(ps,e,p[10])
    avg=round(sum(es)/len(es),4) if es else None
    if pk is None: pk=str(nxt); nxt+=1
    if pk not in PK:
        src_p=JP.get(pk)
        if src_p: P['rows'].append(src_p); PK[pk]=src_p
        else:
            hi=max((float(p[7]) for p in rr),default=None)
            s=dict(season='2026-27',program=prog,team=team,division=rr[0][1] if rr else '',avg=avg,n=len(es),high=hi,
                   high_event=EV[best[1]][0] if best else '',high_date=EV[best[1]][1] if best else '',nationals=[],yearend=[],bids=[],
                   high_video=f'https://tv.varsity.com/events/{best[1]}/videos?playing={best[2]}' if best else '')
            np={'key':int(pk),'ent':int(pk),'seasons':[s]}; P['rows'].append(np); PK[pk]=np
    row=dict(key=f'{tab}|{pk}',tab=tab,program=prog,team=team,location=loc,size=size,size_source=src,other_size=True,bid='',
             avg_2627=avg,events_2627=len(es),ours=False,instagram='',on_sheet=size_src_sheet if (size_src_sheet:='sheet' in src) else False,
             passing='',faces_us_at='',track_note='',
             video=f'https://tv.varsity.com/events/{best[1]}/videos?playing={best[2]}' if best else '',
             video_label=f"{re.sub(r'^20\\d\\d ','',EV[best[1]][0])} · {EV[best[1]][1]}" if best else '',
             high=max((float(p[7]) for p in rr),default=None))
    T['rows'].append(row); print('added',row['key'],tab,prog,team,size,avg,len(es),row['video_label'])
json.dump(T,open('data/teams.json','w')); json.dump(P,open('data/profiles.json','w'))
