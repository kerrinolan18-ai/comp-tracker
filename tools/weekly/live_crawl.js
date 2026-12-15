// Live comp-weekend pull. Run in the Claude desktop app's built-in browser on a tv.varsity.com page (javascript tool).
// 1) paste this whole file, then run: await liveStart('test')   or   await liveStart('champs')
//    'test'   = every Varsity event that is running today (Pacific time)
//    'champs' = ASCS Champs Grand Nationals (Dec 19-20, 2026)
// 2) poll: window._lv.done   (usually under a minute per event)
// 3) return liveDump() as the tool result: it is padded so the result is saved to a file, then run
//    python3 tools/weekly/extract_live.py SAVED.json RAW.txt   (and the ##EVENTS lines with --events, see LIVE.md)
window.API='https://tv-admin.varsity.com/api/experiences/web/event-hub/';
window.BAD=/Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|Show Cheer|Varsity|Junior High|\bL[123]\.\d\b|Rec\b|Dance|Pom|Hip Hop|Jazz|Lyrical/;
window.cellText=(row,key)=>{const c=row.cells.find(c=>c.key===key); if(!c) return ['',''];const d=c.data||{}; return [d.text||'',d.subText||''];};
window.lvEvents=async function(month){const meta={};
  for(let off=0;off<400;off+=20){
    const j=await fetch(`https://tv-admin.varsity.com/api/experiences/web/results/tab/${month}?site_id=20&version=1.33.2&offset=${off}`).then(r=>r.json());
    let n=0; const walk=o=>{ if(!o||typeof o!=='object') return; if(Array.isArray(o)) return o.forEach(walk);
      if(o.type==='card:event'&&o.id){ n++; const lp=o.label1Parts||{}; meta[o.id.replace('results-','')]={title:o.title||'',start:lp.startDateTime||'',end:lp.endDateTime||'',days:lp.numberOfDays||1}; }
      Object.values(o).forEach(walk); };
    walk(j); if(!n) break; }
  return meta};
window.lvCrawl=async function(eid){
  let top=null; for(let a=0;a<3&&!top;a++){ try{ top=await fetch(API+eid+'/results?isEventHubBracketsEnabled=false&version=1.33.2').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}) }catch(e){ await new Promise(r=>setTimeout(r,800*(a+1))) } } if(!top) return [];
  const f=(top.data&&top.data.sections||[]).find(s=>s.id==='filters'); if(!f) return [];
  const getOpts=id=>{const it=f.items.find(i=>i.id===id); return it?it.options.map(o=>JSON.parse(o.facets)):[]};
  const divs=getOpts('filter-division'); let rounds=getOpts('filter-roundName').map(o=>o.roundName); if(!rounds.length) rounds=[null];
  const out=[];
  for(const d of divs){ if(BAD.test(d.division)) continue;
    for(const rn of rounds){
      const fo={class:d.class,division:d.division}; if(rn) fo.roundName=rn;
      let j=null; for(let a=0;a<3&&!j;a++){ try{ j=await fetch(API+eid+`/results/list?facets=${encodeURIComponent(JSON.stringify(fo))}&version=1.33.2&limit=200&offset=0`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}); }catch(e){ await new Promise(r=>setTimeout(r,800*(a+1))) } } if(!j){window._lvMiss=(window._lvMiss||0)+1;continue}   // Varsity sometimes drops a request: retry twice (Dec 13, 2026)
      for(const sec of (j.data&&j.data.sections)||[]){ for(const tb of sec.items||[]){ if(tb.type!=='table') continue;
        const title=sec.title||''; const rr=rn||((title.match(/(Finals|Prelims|Semi-Finals|Day 1|Day 2|Wild Card)$/)||[])[1])||'Finals';
        for(const row of tb.rows||[]){ const [rk]=cellText(row,'rank'); const [pg,tm]=cellText(row,'program-team'); const [rs]=cellText(row,'raw-score');
          const [ded]=cellText(row,'deductions'); const [ps]=cellText(row,'performance-score'); const [es]=cellText(row,'event-score');
          const vid=(row.action&&row.action.mergeParams&&row.action.mergeParams.playing)||'';
          out.push([eid,d.division,rr,rk,pg,tm,ded,ps,es,rs,vid,title].join('|')); } } } } }
  return out};
// Scoring PDF per division (Varsity's results page, redesigned Dec 2026): {division title: pdf url}
window.lvPdfs=async function(eid){const h=await fetch('https://tv.varsity.com/events/'+eid+'/results').then(r=>r.ok?r.text():'').catch(()=>'');
  const t=h.replace(/\\\\"/g,'"').replace(/\\"/g,'"');const out={};const re=/"title":"([^"]+)","badgeLabel":"[^"]*","pdfUrl":"(https:[^"]+)"/g;let m;while((m=re.exec(t)))out[m[1]]=m[2];return out};
window.liveStart=async function(mode){
  const pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'}));const month=pt.getFullYear()+'-'+String(pt.getMonth()+1).padStart(2,'0')+'-01';
  const meta=await lvEvents(month);const now=Date.now();let ids;
  if(mode==='champs') ids=Object.keys(meta).filter(id=>/champs|all star championships/i.test(meta[id].title)&&/grand nationals/i.test(meta[id].title)&&/2026-12-(19|20)/.test(meta[id].start));
  else ids=Object.keys(meta).filter(id=>{const s=Date.parse(meta[id].start),e=Date.parse(meta[id].end);return meta[id].days>=2&&s-6*36e5<=now&&now<=e+6*36e5});
  window._lv={done:false,ids,meta,lines:[],pdfs:[]};
  (async()=>{for(const id of ids){try{_lv.lines.push(...await lvCrawl(id))}catch(e){}try{const p=await lvPdfs(id);for(const d in p)_lv.pdfs.push(id+'|'+d+'|'+p[d])}catch(e){}}_lv.done=true})();
  return ids.map(id=>id+' · '+meta[id].title+' · '+meta[id].start+' to '+meta[id].end)};
window.liveDump=()=>'##RESULTS\n'+_lv.lines.join('\n')+'\n##EVENTS\n'+_lv.ids.map(id=>[id,_lv.meta[id].title,_lv.meta[id].start,_lv.meta[id].end].join('|')).join('\n')+'\n##PDFS\n'+_lv.pdfs.join('\n')+'\n##END\n'+'#'.repeat(60000);
