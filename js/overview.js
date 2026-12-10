dash.calc('standing',{title:'Division standing this season',description:'Every D1 team in each of our five divisions with a 2026-27 score, ranked by its average event score. Our teams use their non-Varsity scores until they have a Varsity score.',inputs:['teams','results_2627','manual'],
fn:(teams,results,manual)=>{
  const latest={};for(const m of manual||[]){if(m.es==null)continue;const k=m.tab+'|'+m.comp;if(!latest[k]||(m.at||'')>(latest[k].at||''))latest[k]=m}
  const man=Object.values(latest);const out=[];
  for(const t of teams){
    let xs=results.filter(p=>p.key.startsWith(t.key+'|')&&p.es!=null).map(p=>Number(p.es));let nonVarsity=false;
    if(!xs.length&&t.ours){xs=man.filter(m=>m.tab===t.tab).map(m=>Number(m.es));nonVarsity=xs.length>0}
    if(!xs.length)continue;
    out.push({key:t.key,tab:t.tab,program:t.program,team:t.team,ours:!!t.ours,avg:Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10000)/10000,n:xs.length,non_varsity:nonVarsity});
  }
  const tabs=[...new Set(out.map(r=>r.tab))];
  for(const tab of tabs){const g=out.filter(r=>r.tab===tab).sort((a,b)=>b.avg-a.avg);
    g.forEach((r,i)=>{r.rank=(i>0&&Math.abs(g[i-1].avg-r.avg)<1e-9)?g[i-1].rank:i+1;r.of=g.length;r.gap_to_first=Math.round((g[0].avg-r.avg)*10000)/10000})}
  return out.sort((a,b)=>a.tab.localeCompare(b.tab)||a.rank-b.rank);
}});

(function(){
const TABS=['Y2K','J3','JSlay','C3','Blush'];
const ACC={Y2K:'#6f8fd8',J3:'#b8cc00',JSlay:'#0fb8d6',C3:'#1b9cc0',Blush:'#e8338b'};
const enc=v=>String(v).replace(/%/g,'%25').replace(/&/g,'%26').replace(/=/g,'%3D');
const ord=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
const f2=x=>Number(x).toFixed(2);
function words0(p){if(p<0.005)return 'under 1 in 100';if(p>0.995)return 'nearly certain';if(p>=0.5){const k=Math.round(p*10);return k>=10?'nearly certain':'about '+k+' in 10'}const n=Math.round(1/p);return n<=1?'nearly certain':'about 1 in '+n}
const pct=p=>p<0.01?'under 1%':(p>0.99?'over 99%':Math.round(p*100)+'%');
function words(p){if(p==null)return '—';return words0(p)+' ('+pct(p)+')'}
function span(text,field,key,src){const s=document.createElement('b');s.textContent=text;s.dataset.source=src||'standing';s.dataset.field=field;if(key!=null)s.dataset.where='key='+enc(key);return s}
function fail(el,msg){el.replaceChildren();const p=document.createElement('p');p.className='va-fail';p.textContent=msg;el.append(p)}
function tl(text,ent,tag){const e=document.createElement(tag||'span');e.textContent=text;if(ent!=null&&ent!==''){e.className='cs-tlink';e.dataset.ent=String(ent);e.setAttribute('role','button');e.tabIndex=0}return e}
const entOf=k=>String(k).split('|')[1];

dash.draw('ovlede',el=>{
  const d=dash.data('standing');if(d.status!=='ok'||!d.data){el.textContent=d.status==='error'?'The standings didn’t load.':'—';return}
  const us=TABS.map(t=>d.data.find(r=>r.tab===t&&r.ours)).filter(Boolean);
  el.replaceChildren();
  if(!us.length){el.textContent='None of our teams has a 2026-27 score yet.';return}
  const top3=us.filter(r=>r.rank<=3).length;
  const p1=document.createElement('p');p1.className='cs-ov-p';
  p1.textContent='Heading into ASCS Champs Grand Nationals (Dec 19-20, 2026), '+(top3?top3+' of our '+us.length+' scored teams '+(top3===1?'sits in its division’s':'sit in their divisions’')+' top 3 by season average.':'none of our teams sits in its division’s top 3 by season average yet.');
  el.append(p1);
  if(us.some(r=>r.non_varsity)){const p2=document.createElement('p');p2.className='cs-ov-p cs-sub';p2.textContent='Our averages so far come from TSN (Nov 21, 2026), a non-Varsity event, so they compare with the rest less exactly.';el.append(p2)}
  const ul=document.createElement('ul');ul.className='cs-ov-list';
  us.forEach((r,i)=>{const li=document.createElement('li');
    li.append(tl(r.tab,entOf(r.key),'b'),document.createTextNode(' '),span(ord(r.rank),'rank',r.key),document.createTextNode(' of '),span(String(r.of),'of',r.key));
    if(r.rank>1)li.append(document.createTextNode(', '),span(f2(r.gap_to_first),'gap_to_first',r.key),document.createTextNode(i===0?' behind 1st':' behind'));
    ul.append(li)});
  el.append(ul);
});

dash.draw('ovsub',el=>{
  const d=dash.data('standing');const tab=el.dataset.tab;
  if(d.status!=='ok'||!d.data){el.textContent='—';return}
  const r=d.data.find(x=>x.tab===tab&&x.ours);el.replaceChildren();
  if(!r){el.textContent='No 2026-27 score yet for '+tab+'.';return}
  el.append(document.createTextNode(tab+' average '),span(f2(r.avg),'avg',r.key),document.createTextNode(' · '+ord(r.rank)+' of '+r.of+(r.non_varsity?' · from non-Varsity scores':'')));
});

dash.draw('ovbars',{
  mount(el){const tip=document.createElement('div');tip.className='va-tip';tip.hidden=true;return {tip}},
  update(el,made){
    const d=dash.data('standing');const tab=el.dataset.tab;
    if(d.status==='error'){fail(el,'This chart didn’t load.');return}
    if(d.status!=='ok'||!d.data){el.replaceChildren();return}
    const all=d.data.filter(r=>r.tab===tab);
    let rows=all.slice(0,5);const us=all.find(r=>r.ours);if(us&&!rows.includes(us))rows=rows.concat([us]);
    el.replaceChildren();if(!rows.length){fail(el,'No 2026-27 scores in this division yet.');return}
    const W=Math.max(260,el.clientWidth),bh=24,gap=8,H=rows.length*(bh+gap);
    const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img')
      .attr('aria-label',`Season averages in ${tab}'s division: `+rows.map(r=>`${r.program} ${r.team} ${f2(r.avg)}`).join(', '));
    const lab=rows.map(r=>(r.rank+'. '+(r.ours?r.team+' (us)':r.program+' · '+r.team)));
    const meas=svg.append('text').attr('class','va-muted').text('00.00');const valW=meas.node().getComputedTextLength()+10;meas.remove();
    const labW=Math.min(W*0.52,W-valW-60);
    const lo=Math.min(...rows.map(r=>r.avg))-1.5,hi=Math.max(...rows.map(r=>r.avg));
    const x=d3.scaleLinear().domain([lo,hi]).range([0,W-labW-valW-8]);
    const g=svg.selectAll('g').data(rows).join('g').attr('transform',(r,i)=>`translate(0,${i*(bh+gap)})`);
    g.append('text').attr('x',0).attr('y',bh/2).attr('dy','0.35em').attr('class','cs-tlink').attr('data-ent',r=>entOf(r.key)).attr('role','button').attr('tabindex',0).text((r,i)=>lab[i]).each(function(r){
      const max=labW-8;let t=this.textContent;while(this.getComputedTextLength()>max&&t.length>4){t=t.slice(0,-2);this.textContent=t+'…'}})
      .style('font-weight',r=>r.ours?'600':null);
    g.append('rect').attr('x',labW).attr('y',3).attr('height',bh-6).attr('rx',3).attr('width',r=>Math.max(2,x(r.avg)))
      .style('fill',r=>r.ours?'var(--cs-accent)':'var(--cds-chart-muted)');
    g.append('text').attr('x',r=>labW+Math.max(2,x(r.avg))+6).attr('y',bh/2).attr('dy','0.35em').attr('class',r=>r.ours?null:'va-muted').text(r=>f2(r.avg));
    el.append(made.tip);
    g.on('pointerenter pointermove',function(ev,r){made.tip.hidden=false;made.tip.textContent=`${r.program} · ${r.team} — ${ord(r.rank)} of ${r.of}, average ${f2(r.avg)} from ${r.n} event${r.n>1?'s':''}${r.non_varsity?' (non-Varsity)':''}. Tap the name for its overview.`;
      const b=el.getBoundingClientRect();const tx=Math.min(ev.clientX-b.left+10,b.width-230);made.tip.style.left=Math.max(0,tx)+'px';made.tip.style.top=(ev.clientY-b.top+12)+'px'})
     .on('pointerleave',()=>{made.tip.hidden=true});
  }
});

dash.draw('ovbids',{
  mount(el){const tip=document.createElement('div');tip.className='va-tip';tip.hidden=true;return {tip}},
  update(el,made){
    const B=dash.data('bids'),T=dash.data('teams');
    if(B.status==='error'){fail(el,'This chart didn’t load.');return}
    if(B.status!=='ok'){el.replaceChildren();return}
    const comps=[['CHAMPS','Champs · Dec 19-20'],['NCA','NCA · Mar 19-21']];
    const TYPES=[['Full Paid',1],['Partial-Paid',0.72],['At-Large',0.42]];
    const rows=[];
    for(const t of TABS)for(const [c,cl] of comps){const any=B.data.find(b=>b.tab===t&&b.comp===c&&b.bid==='Any bid');if(!any||any.status!=='ok')continue;
      const parts=TYPES.map(([bt,op])=>{const r=B.data.find(b=>b.tab===t&&b.comp===c&&b.bid===bt&&b.status==='ok');return r?{bt,op,p:Number(r.prob),key:r.key}:null}).filter(x=>x&&x.p>0);
      const fpLumped=!!B.data.find(b=>b.tab===t&&b.comp===c&&b.bid==='Full Paid'&&b.status==='not split out');
      const ur=T.status==='ok'?T.data.find(r=>r.tab===t&&r.ours):null;
      rows.push({t,c,cl,p:Number(any.prob),key:any.key,parts,fpLumped,conf:any.confidence,ent:ur?entOf(ur.key):null})}
    el.replaceChildren();if(!rows.length){fail(el,'No bid chances yet.');return}
    const W=Math.max(260,el.clientWidth),bh=22,gap=8,grp=14;
    let y=0;const pos=[];let last=null;for(const r of rows){if(last&&last!==r.t)y+=grp;pos.push(y);y+=bh+gap;last=r.t}
    const H=y;
    const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img')
      .attr('aria-label','Chance of any Summit bid: '+rows.map(r=>`${r.t} at ${r.cl} ${words(r.p)}`).join(', '));
    const meas=(txt,bold)=>{const t=svg.append('text').style('font-size','12px').style('font-weight',bold?'700':'400').text(txt);const w=t.node().getComputedTextLength();t.remove();return w};
    const valW=meas('about 9 in 10 (86%)')+10;
    const first=(r,i)=>i===0||rows[i-1].t!==r.t;
    let short=false;let labW=Math.max(...rows.map((r,i)=>meas(r.t+' · '+r.cl,first(r,i))))+14;
    if(W-labW-valW<130){short=true;labW=Math.max(...rows.map((r,i)=>meas(r.t+' · '+r.cl.split(' · ')[0],first(r,i))))+12}
    const x=d3.scaleLinear().domain([0,1]).range([0,Math.max(50,W-labW-valW)]);
    const g=svg.selectAll('g.row').data(rows).join('g').attr('class','row').attr('transform',(r,i)=>`translate(0,${pos[i]})`);
    const lab=g.append('text').attr('x',0).attr('y',bh/2).attr('dy','0.35em').style('font-size','12px').style('font-weight',(r,i)=>first(r,i)?'700':'400');
    lab.append('tspan').attr('class',r=>r.ent!=null?'cs-tlink':null).attr('data-ent',r=>r.ent).attr('role','button').attr('tabindex',0).text(r=>r.t);
    lab.append('tspan').text(r=>' · '+(short?r.cl.split(' · ')[0]:r.cl));
    g.append('rect').attr('x',labW).attr('y',0).attr('height',bh).attr('rx',3).attr('width',x(1)).style('fill','var(--cds-chart-grid)').style('opacity',0.5);
    g.each(function(r){let x0=labW;const gg=d3.select(this);
      for(const s of r.parts){const w=x(s.p);
        gg.append('rect').attr('x',x0).attr('y',0).attr('height',bh).attr('width',Math.max(1,w)).style('fill',ACC[r.t]).style('opacity',s.op);
        if(w>30)gg.append('text').attr('x',x0+w/2).attr('y',bh/2).attr('dy','0.35em').attr('text-anchor','middle').style('font-size','10.5px').style('font-weight','700').style('fill',s.op>0.6?'#fff':'#111').text(pct(s.p));
        x0+=w}
      gg.append('text').attr('x',labW+x(r.p)+6).attr('y',bh/2).attr('dy','0.35em').style('font-size','12px').text(words(r.p))});
    el.append(made.tip);
    g.on('pointerenter pointermove',function(ev,r){made.tip.hidden=false;
      made.tip.textContent=`${r.t} at ${r.c==='CHAMPS'?'ASCS Champs Grand Nationals (Dec 19-20, 2026)':'NCA All-Star Nationals (Mar 19-21, 2027)'}: any bid ${words(r.p)}. `+r.parts.map(s=>`${s.bt}${s.bt==='At-Large'&&r.fpLumped?' (incl. Full Paid)':''} ${pct(s.p)}`).join(', ')+(r.conf?` · ${r.conf.toLowerCase()} confidence`:'');
      const b=el.getBoundingClientRect();made.tip.style.left=Math.max(0,Math.min(ev.clientX-b.left+10,b.width-230))+'px';made.tip.style.top=(ev.clientY-b.top+12)+'px'})
     .on('pointerleave',()=>{made.tip.hidden=true});
  }
});
})();
