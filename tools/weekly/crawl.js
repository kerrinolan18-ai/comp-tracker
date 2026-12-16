// Varsity TV 2026-27 crawl. Run in the built-in browser on any tv.varsity.com page (javascript tool).
// Uses the same JSON calls the Varsity TV site makes for its Results pages.
// 1) paste this file, 2) await listEvents(['2026-10-01','2026-11-01','2026-12-01']), 3) start crawlAll(), 4) poll window._c2,
// 5) return dumpText() as the tool result: it is too big for the chat, so it is saved to /tmp/claude-tool-results/*.txt
//    (the pane does not save downloads). Split it with tools/weekly/extract.py.
window.API='https://tv-admin.varsity.com/api/experiences/web/event-hub/';
window.BAD=/Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|Show Cheer|Varsity|Junior High|\bL[123]\.\d\b|Rec\b|Dance|Pom|Hip Hop|Jazz|Lyrical/;
window.cellText=(row,key)=>{const c=row.cells.find(c=>c.key===key); if(!c) return ['',''];const d=c.data||{}; return [d.text||'',d.subText||''];};
window.listEvents=async function(months){
  const meta={};
  for(const d of months){ for(let off=0;off<400;off+=20){
    const j=await fetch(`https://tv-admin.varsity.com/api/experiences/web/results/tab/${d}?site_id=20&version=1.33.2&offset=${off}`).then(r=>r.json());
    let n=0; const walk=o=>{ if(!o||typeof o!=='object') return; if(Array.isArray(o)) return o.forEach(walk);
      if(o.type==='card:event'&&o.id){ n++; const eid=o.id.replace('results-',''); const lp=o.label1Parts||{};
        meta[eid]=[eid,o.title||'',lp.startDateTime||'',lp.endDateTime||'',o.subtitle1||''].join('|');}
      Object.values(o).forEach(walk); };
    walk(j); if(!n) break; } }
  window._meta=meta; return Object.keys(meta).length;
};
window.crawlEvent3=async function(eid){
  const top=await fetch(API+eid+'/results?isEventHubBracketsEnabled=false&version=1.33.2').then(r=>r.json());
  const f=(top.data&&top.data.sections||[]).find(s=>s.id==='filters'); if(!f) return {eid,err:'nofilters',lines:[]};
  const getOpts=id=>{const it=f.items.find(i=>i.id===id); return it?it.options.map(o=>JSON.parse(o.facets)):[]};
  const divs=getOpts('filter-division'); let rounds=getOpts('filter-roundName').map(o=>o.roundName); if(!rounds.length) rounds=[null];
  const out=[];
  for(const d of divs){ if(BAD.test(d.division)) continue;
    for(const rn of rounds){
      const fo={class:d.class,division:d.division}; if(rn) fo.roundName=rn;
      const fc=encodeURIComponent(JSON.stringify(fo));
      let j; try{ j=await fetch(API+eid+`/results/list?facets=${fc}&version=1.33.2&limit=200&offset=0`).then(r=>r.json()); }catch(e){continue}
      for(const sec of (j.data&&j.data.sections)||[]){ for(const tb of sec.items||[]){ if(tb.type!=='table') continue;
        const title=sec.title||''; const rr=rn||((title.match(/(Finals|Prelims|Semi-Finals|Day 1|Day 2|Wild Card)$/)||[])[1])||'Finals';
        for(const row of tb.rows||[]){ const [rk]=cellText(row,'rank'); const [pg,tm]=cellText(row,'program-team'); const [rs]=cellText(row,'raw-score');
          const [ded]=cellText(row,'deductions'); const [ps]=cellText(row,'performance-score'); const [es]=cellText(row,'event-score');
          const vid=(row.action&&row.action.mergeParams&&row.action.mergeParams.playing)||'';
          out.push([eid,d.division,rr,rk,pg,tm,ded,ps,es,rs,vid,title].join('|')); } } } } }
  return {eid,lines:out};
};
// only=list of event ids to (re)crawl; default all events in _meta
window.crawlAll=function(only){ window._c2={done:0,res:{},err:[]};
  (async()=>{ for(const eid of (only||Object.keys(_meta))){ try{ _c2.res[eid]=await crawlEvent3(eid);}catch(e){_c2.err.push(eid+':'+e)} _c2.done++; } _c2.finished=true; })(); };
window.dumpText=()=>'##RESULTS\n'+Object.values(_c2.res).flatMap(r=>r.lines).join('\n')+'\n##EVENTS\n'+Object.values(_meta).join('\n')+'\n';
