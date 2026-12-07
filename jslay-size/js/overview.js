dash.calc('compare',{title:'Small vs. Medium comparison',description:'JSlay in L4 Junior Flex Small vs. Medium: Full Division standing this season, the NCA field and bid chances, and last season at NCA and The Summit. JSlay uses its TSN score in both.',
inputs:['teams','results_2627','manual','competitions','bids','bidlines','lastcomp','last_season','nat2526'],
fn:(teams,results,manual,competitions,bids,bidlines,lastcomp,last_season,nat2526)=>{
  const TABS=[['JSlay','Small'],['JMed','Medium']];
  const f2=x=>x==null||isNaN(x)?'—':Number(x).toFixed(2);
  const ord=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
  const words=p=>{if(p==null)return '—';const w=p<0.005?'under 1 in 100':p>0.995?'nearly certain':p>=0.5?'about '+Math.round(p*10)+' in 10':'about 1 in '+Math.round(1/p);return w+' ('+(p<0.01?'under 1%':Math.round(p*100)+'%')+')'};
  const gap=x=>x==null?'—':(x>=0?'+':'−')+Math.abs(x).toFixed(2);
  const dsize=d=>(String(d||'').trim().replace(/\s*-\s*[A-D]$/,'').match(/(Small|Medium|Large)$/)||[])[1]||null;
  const med=xs=>{const s=xs.slice().sort((a,b)=>a-b);const n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
  const short=n=>String(n||'').replace(/^(\w[\w ]*?):.*$/,'$1');
  const out=[];const st={};const put=(part,key,label)=>{const r={key:part+'|'+key,part,kind:'stat',label,small:'—',med:'—'};out.push(r);st[part+'|'+key]=r;return r};
  const set=(part,key,sz,v)=>{st[part+'|'+key][sz==='Small'?'small':'med']=v};
  // Size each team is in this season (team list) and last season (Varsity results), keyed on team id
  const nowSz={},lastSz={};
  for(const r of teams){if(r.ours)continue;const e=String(r.key).split('|')[1],s=r.tab==='JMed'?'Medium':'Small';nowSz[e]=nowSz[e]&&nowSz[e]!==s?'both':s}
  const addLast=(e,s)=>{if(e==null||e===''||!s)return;e=String(e);lastSz[e]=lastSz[e]&&lastSz[e]!==s?'both':s};
  for(const r of nat2526||[])addLast(r.ent,r.size);
  for(const r of lastcomp||[])if(/^L4 Junior - Flex/.test(r.division||''))addLast(r.ent,dsize(r.division)||r.size);
  for(const r of last_season||[])if(/L4 Junior\W+Flex/.test(r.division_2526||''))addLast(r.ent,dsize(r.division_2526));
  const SH={Small:'Small',Medium:'Med'};
  const bar=(part,sz,label,ent,val,rank,us)=>{const e=ent==null?'':String(ent);const isNow=part==='div'||part==='nca';
    const o=isNow?lastSz[e]:nowSz[e];const moved=!us&&o&&o!=='both'&&o!==sz?(isNow?'was '+SH[o]:'now '+SH[o]):'';
    out.push({key:'bar|'+part+'|'+sz+'|'+label,part,kind:'bar',div:us?'JSlay':sz,label,ent:e,val:Math.round(val*10000)/10000,rank,moved,other:moved?o:''})};
  for(const [k,l] of [['n','Teams with a 2026-27 score'],['top','1st in the ranking'],['third','3rd in the ranking'],['us','Where JSlay would rank'],['gap3','JSlay vs. 3rd place']])put('div',k,l);
  for(const [k,l] of [['list','Teams on the NCA list in this division'],['scored','Of those, with a 2026-27 score'],['us','JSlay among the scored teams'],['line','At-Large bid line'],['gap','JSlay vs. the line'],['al','Chance of At-Large'],['champs','Chance of any bid at ASCS Champs (Dec 19-20, 2026)']])put('nca',k,l);
  for(const [k,l] of [['n','Teams in the division'],['win','Winning score'],['third','3rd-place score'],['mid','Middle score']])put('nca25',k,l);
  for(const [k,l] of [['n','Teams with a Nationals score'],['best','Best Nationals score'],['mid','Middle score']])put('nat25',k,l);
  for(const [k,l] of [['n','Teams that went'],['best','Best score'],['mid','Middle score']])put('sum25',k,l);
  const NATS=[['jamfest_es','JAMfest'],['cheersport_es','CHEERSPORT'],['nca_es','NCA']];
  const manBy={};for(const m of manual||[]){if(m.es==null)continue;const k=m.tab+'|'+m.comp;if(!manBy[k]||(m.at||'')>(manBy[k].at||''))manBy[k]=m}
  const manFor=t=>Object.values(manBy).filter(m=>m.tab===t).map(m=>Number(m.es));
  for(const [t,sz] of TABS){
    // Full Division: weighted ranking, as on the Full Division view
    const now=[];
    for(const r of teams.filter(x=>x.tab===t)){let xs=results.filter(p=>p.key.startsWith(r.key+'|')&&p.es!=null).map(p=>Number(p.es));if(!xs.length&&r.ours)xs=manFor(t);
      if(xs.length)now.push({r,avg:xs.reduce((a,b)=>a+b,0)/xs.length,n:xs.length})}
    const m=now.length?now.reduce((a,x)=>a+x.avg,0)/now.length:0;now.forEach(x=>{x.w=(x.n*x.avg+2*m)/(x.n+2)});now.sort((a,b)=>b.w-a.w||b.avg-a.avg);
    const ui=now.findIndex(x=>x.r.ours);
    set('div','n',sz,String(now.length));
    if(now[0])set('div','top',sz,f2(now[0].avg)+' · '+now[0].r.team);
    if(now[2])set('div','third',sz,f2(now[2].avg)+' · '+now[2].r.team);
    if(ui>=0){set('div','us',sz,ord(ui+1)+' of '+now.length);if(now[2])set('div','gap3',sz,gap(now[ui].avg-now[2].avg))}
    now.filter(x=>!x.r.ours).slice(0,5).forEach(x=>bar('div',sz,x.r.program+' · '+x.r.team,x.r.key.split('|')[1],x.avg,now.indexOf(x)+1,false));
    if(ui>=0&&sz==='Small')bar('div',sz,'JSlay (TSN, non-Varsity)','2',now[ui].avg,null,true);
    // NCA field
    const C=competitions.filter(c=>c.tab===t&&c.comp==='NCA'&&c.in_division).map(c=>({c,a:c.ours&&!c.n_2627?(manFor(t).length?manFor(t).reduce((a,b)=>a+b,0)/manFor(t).length:null):c.avg_2627}));
    const sc=C.filter(x=>x.a!=null).sort((a,b)=>b.a-a.a);const up=sc.findIndex(x=>x.c.ours);
    set('nca','list',sz,String(C.length));set('nca','scored',sz,String(sc.length));if(up>=0)set('nca','us',sz,ord(up+1)+' of '+sc.length);
    const ln=bidlines.find(b=>b.tab===t&&b.comp==='NCA'&&b.bid==='At-Large');
    if(ln&&ln.line!=null){set('nca','line',sz,f2(ln.line)+(ln.set_by?' · '+String(ln.set_by).split(' · ').pop():''));set('nca','gap',sz,gap(ln.gap))}
    const al=bids.find(b=>b.tab===t&&b.comp==='NCA'&&b.bid==='At-Large');if(al&&al.prob!=null)set('nca','al',sz,words(Number(al.prob)));
    const ch=bids.find(b=>b.tab===t&&b.comp==='CHAMPS'&&b.bid==='Any bid');if(ch&&ch.prob!=null)set('nca','champs',sz,words(Number(ch.prob)));
    sc.filter(x=>!x.c.ours).forEach(x=>bar('nca',sz,x.c.program+' · '+x.c.team,x.c.ent,x.a,sc.indexOf(x)+1,false));
    if(up>=0&&sz==='Small')bar('nca',sz,'JSlay (TSN, non-Varsity)','2',sc[up].a,null,true);
    // Last season at NCA (Feb 27-Mar 1, 2026): the division of this size as NCA ran it
    const N=lastcomp.filter(r=>r.tab===t&&r.comp==='NCA'&&r.es!=null&&/^L4 Junior - Flex/.test(r.division||'')&&dsize(r.division)===sz).sort((a,b)=>b.es-a.es);
    set('nca25','n',sz,String(N.length));if(N[0])set('nca25','win',sz,f2(N[0].es)+' · '+N[0].team);if(N[2])set('nca25','third',sz,f2(N[2].es)+' · '+N[2].team);if(N.length)set('nca25','mid',sz,f2(med(N.map(r=>r.es))));
    N.forEach((r,i)=>bar('nca25',sz,r.program+' · '+r.team,r.ent,r.es,i+1,false));
    // Last season at The Summit (Apr 30-May 3, 2026): teams in this size last season that went
    // Last season at the Nationals (JAMfest, CHEERSPORT, NCA): each team's best event score, in the size it competed in
    const EVN={JAM:'JAMfest',CS:'CHEERSPORT',NCA:'NCA'};const best={};
    for(const r of nat2526.filter(r=>r.size===sz&&EVN[r.event]&&r.es!=null)){const k=r.program+'|'+r.team;if(!best[k]||r.es>best[k].es)best[k]=r}
    const NT=Object.values(best).sort((a,b)=>b.es-a.es);
    set('nat25','n',sz,String(NT.length));if(NT[0])set('nat25','best',sz,f2(NT[0].es)+' · '+NT[0].team+' ('+EVN[NT[0].event]+')');if(NT.length)set('nat25','mid',sz,f2(med(NT.map(r=>r.es))));
    NT.forEach((r,i)=>bar('nat25',sz,r.program+' · '+r.team+' · '+EVN[r.event],r.ent,r.es,i+1,false));
    // Last season at The Summit: score in the last round each team competed in
    const S=nat2526.filter(r=>r.size===sz&&r.event==='SUM').sort((a,b)=>({Finals:2,'Semi-Finals':1}[b.round]||0)-({Finals:2,'Semi-Finals':1}[a.round]||0)||b.score-a.score);
    set('sum25','n',sz,String(S.length));if(S[0])set('sum25','best',sz,f2(S[0].score)+' · '+S[0].team+' ('+S[0].round+')');if(S.length)set('sum25','mid',sz,f2(med(S.map(r=>r.score))));
    S.forEach((r,i)=>bar('sum25',sz,r.program+' · '+r.team+' · '+r.round,r.ent,r.score,i+1,false));
  }
  return out;
}});
(function(){
const COL={Small:'#18d6f5',Medium:'#111111',JSlay:'#ffffff'};
const enc=v=>String(v).replace(/%/g,'%25').replace(/&/g,'%26').replace(/=/g,'%3D');
function mk(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
// Overview toggles: This Season / Last Season, then which comparison
function ovShow(){const sec=document.getElementById('JOV');if(!sec)return;
  const on=n=>{const b=n&&n.querySelector('button[aria-pressed="true"]');return b?b.dataset.v:null};
  const season=on(sec.querySelector('.cs-ovt[data-ovl="season"]'))||'now';
  sec.querySelectorAll('.cs-ovt[data-ovl="now"],.cs-ovt[data-ovl="last"]').forEach(n=>{n.hidden=n.dataset.ovl!==season});
  const part=on(sec.querySelector('.cs-ovt[data-ovl="'+season+'"]'));
  sec.querySelectorAll('.cs-ovw-sec').forEach(x=>{x.hidden=x.dataset.ov!==season+':'+part})}
document.querySelectorAll('.cs-ovt button').forEach(b=>b.addEventListener('click',()=>{b.closest('.cs-ovt').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));ovShow()}));
ovShow();
dash.draw('ovtab',host=>{
  const part=host.dataset.part;const d=dash.data('compare');
  if(d.status!=='ok'||!Array.isArray(d.data)){host.replaceChildren(mk('p','cs-sub',d.status==='error'?'This part didn’t load.':'—'));return}
  const rows=d.data.filter(r=>r.kind==='stat'&&r.part===part);
  const t=mk('table','cs-cmp');const th=mk('thead');const hr=mk('tr');hr.append(mk('th',null,''),mk('th','cs-cmp-s','Small'),mk('th','cs-cmp-m','Medium'));th.append(hr);t.append(th);
  const tb=mk('tbody');
  for(const r of rows){const tr=mk('tr');tr.append(mk('th',null,r.label));
    for(const f of ['small','med']){const td=mk('td',null,r[f]);td.dataset.source='compare';td.dataset.field=f;td.dataset.where='key='+enc(r.key);tr.append(td)}
    tb.append(tr)}
  t.append(tb);host.replaceChildren(t);
});
dash.draw('ovbar',{
  mount(){return {}},
  update(host){
    const part=host.dataset.part;const d=dash.data('compare');
    if(d.status!=='ok'||!Array.isArray(d.data)){host.replaceChildren(mk('p','cs-sub',d.status==='error'?'This chart didn’t load.':'—'));return}
    const rows=d.data.filter(r=>r.kind==='bar'&&r.part===part).slice().sort((a,b)=>b.val-a.val);
    host.replaceChildren();if(!rows.length){host.append(mk('p','cs-sub','No scores yet.'));return}
    const W=Math.max(280,host.clientWidth||320),bh=20,gap=6,H=rows.length*(bh+gap);
    const svg=d3.select(host).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('width','100%').attr('height',H).attr('role','img')
      .attr('aria-label','Scores, Small and Medium together: '+rows.map(r=>r.label+' '+r.val.toFixed(2)).join(', '));
    const valW=46;const labW=Math.min(W*0.6,W-valW-70);
    const lo=Math.min(...rows.map(r=>r.val))-1,hi=Math.max(...rows.map(r=>r.val));
    const x=d3.scaleLinear().domain([lo,hi]).range([4,W-labW-valW-6]);
    const g=svg.selectAll('g').data(rows).join('g').attr('transform',(r,i)=>`translate(0,${i*(bh+gap)})`);
    g.append('title').text(r=>(r.div==='JSlay'?'JSlay':r.div+(r.rank?' #'+r.rank:''))+' · '+r.label+(r.moved?' ('+r.moved+')':'')+' · '+r.val.toFixed(2));
    const lab=g.append('text').attr('x',0).attr('y',bh/2).attr('dy','0.35em').style('font-size','12px').style('font-weight',r=>r.div==='JSlay'?'800':null);
    lab.append('tspan').style('font-weight','800').style('fill',r=>r.div==='Small'?'#0b7f95':(r.div==='Medium'?'#111':'#b45309')).text(r=>r.div==='JSlay'?'★ ':(r.div==='Small'?'S':'M')+(r.rank||'')+'  ');
    lab.append('tspan').attr('class',r=>r.ent?'cs-tlink':null).attr('data-ent',r=>r.ent||null).text(r=>r.label);
    lab.filter(r=>r.moved).append('tspan').style('font-weight','700').style('fill','#6b7280').style('font-size','11px').text(r=>'  ↔ '+r.moved);
    lab.each(function(){const n=this.childNodes[1];let t=n.textContent;while(this.getComputedTextLength()>labW-6&&t.length>4){t=t.slice(0,-2);n.textContent=t+'…'}});
    g.append('rect').attr('x',labW).attr('y',2).attr('height',bh-4).attr('rx',3).attr('width',r=>Math.max(2,x(r.val)))
      .style('fill',r=>COL[r.div]).style('stroke',r=>r.moved?(r.other==='Small'?'#18d6f5':'#111111'):(r.div==='JSlay'?'#b45309':(r.div==='Small'?'#0b7f95':'none'))).style('stroke-width',r=>r.div==='JSlay'||r.moved?2:1).style('stroke-dasharray',r=>r.moved?'4 2':null)
      .attr('data-source','compare').attr('data-field','val').attr('data-where',r=>'key='+enc(r.key));
    g.append('text').attr('x',r=>labW+Math.max(2,x(r.val))+5).attr('y',bh/2).attr('dy','0.35em').style('font-size','12px').style('font-variant-numeric','tabular-nums').text(r=>r.val.toFixed(2));
  }
});
})();
