"""D2 check: a team is D2 if it (or the same team under its earlier name) appears in a D2 source:
2026 D2 Summit results, 2026 D2 Summit awarded bids, a 2026-27 Varsity division tagged D2, or a 2025-26 Varsity division tagged D2.
Program matches (another team of the same program is D2) are reported for review, not removed: programs with several locations can be D1 at one and D2 at another."""
import json,re,collections,sys
def nz(s): return re.sub(r'[^a-z0-9]','',re.sub(r'\(.*?\)|\[.*?\]','',str(s or '').replace('&amp;','&')).lower())
D1_NOW={'jpacradiance'}   # moved from D2 to D1 for 2026-27 (Kerri, Dec 7, 2026): listed this season, still D2 for 2025-26
D1_OK={'reignathletics','cheerforcearizona','twisters'}   # CheerForce Arizona and Twisters confirmed D1 (Kerri, Dec 7, 2026)
D2_PROGS={'rogueallstars','legendsathletics','cheertwincities','northcoastallstars','cheerhavenallstars','showmeathletics','empireelite'}   # Kerri, Dec 7, 2026   # Kerri, Dec 7, 2026: Reign Athletics NJ teams (Ice, Freeze) are D1; the Mustang, OK gym is D2
def load(root='.'):
    T=collections.defaultdict(list); P=collections.defaultdict(list)
    for l in open(root+'/data-raw/d2_teams.txt'):
        if l.startswith('#') or l.count('|')!=3: continue
        s,d,p,t=l.rstrip('\n').split('|'); T[(nz(p),nz(t))].append(s+': '+d); P[nz(p)].append(s+': '+t)
    for l in open(root+'/data-raw/varsity_2526_raw.txt'):
        a=l.split('|')
        if len(a)>5 and 'D2' in a[1]: T[(nz(a[4]),nz(a[5]))].append('D2DIV2526: '+a[1]); P[nz(a[4])].append('D2DIV2526: '+a[5])
    return T,P
def team_hit(T,r,sources=None):
    k=(nz(r['program']),nz(r['team']))
    keys=[k]+[(k[0],nz(re.sub(r'\s*last season$','',m.strip()))) for m in re.findall(r'(?:was|now named) ([^;,]+)',(r.get('track_note') or '')+' '+(r.get('note') or ''))]
    if k[0] in D1_OK: return None
    if k[0] in D1_NOW and sources is None: return None
    if k[0] in D2_PROGS: return ['Kerri: D2 program']
    for kk in keys:
        h=[x for x in T.get(kk,[]) if not sources or x.split(':')[0] in sources]
        if h: return h
    return None
D2_EXTRA={('rogueallstars','reckless'),('tntcheer','misshiss')}   # Miss Hiss = TNT Rebels, Citrus = JPAC Scorch (both at the 2026 D2 Summit)   # Kerri: every Rogue Allstars location is D2
if __name__=='__main__':
    T,P=load()
    for f,label in [('teams.json','Full Division'),('last_season.json','2025-26'),('competitions.json','comp'),('bidfield.json','bid')]:
        seen=set()
        for r in json.load(open('data/'+f))['rows']:
            k=(nz(r['program']),nz(r['team'])); kk=(r.get('tab'),r.get('comp'))+k
            if kk in seen: continue
            seen.add(kk)
            hit=team_hit(T,r)
            if hit: print('TEAM',label,r.get('tab'),r.get('comp') or '',r['program'],'|',r['team'],'|',hit[0])
            elif k[0] in P and k[0] not in D1_OK: print('PROG',label,r.get('tab'),r.get('comp') or '',r['program'],'|',r['team'],'|',P[k[0]][0])
