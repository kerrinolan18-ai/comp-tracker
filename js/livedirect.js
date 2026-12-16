// Live scores straight from Varsity (Kerri, Dec 16, 2026): on a comp weekend the page pulls the event's results itself, runs the same Python
// as the hourly check (tools/weekly/live.py, via Pyodide in a worker) and shows the result. The hourly data/live.json stays the fallback.
// On: Champs (Dec 19-20, 2026, Pacific time) automatically; any time with ?direct=champs or ?direct=test (test page weekend config). Off: ?direct=off.
(function(){
  const API='https://tv-admin.varsity.com/api/experiences/web/event-hub/';
  const BAD=/Rec |Novice|PREP|Prep|D2|U12|U16|U18|International|Tiny|Mini|Exhibition|Evaluation|CheerABILITIES|Limited|Show Cheer|Varsity|Junior High|\bL[123]\.\d\b|Rec\b|Dance|Pom|Hip Hop|Jazz|Lyrical/;
  const base=((document.querySelector('meta[name="data-base"]')||{}).content||'');
  const q=new URLSearchParams(location.search).get('direct');
  const pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'}));
  const ymd=pt.getFullYear()+'-'+String(pt.getMonth()+1).padStart(2,'0')+'-'+String(pt.getDate()).padStart(2,'0');
  let mode=q||((ymd==='2026-12-19'||ymd==='2026-12-20')?'champs':'');
  if(!mode||mode==='off')return;
  let busy=false,worker=null,pill=null,timer=0,failed=0;
  function say(t,err){if(!pill){pill=document.createElement('div');pill.style.cssText='position:fixed;right:8px;bottom:56px;z-index:50;font:11px system-ui;padding:3px 8px;border-radius:10px;background:#eef1f6;color:#3c4350;box-shadow:0 1px 3px rgba(0,0,0,.2);pointer-events:none';document.body.append(pill)}
    pill.style.display=t?'block':'none';pill.textContent=t;pill.style.background=err?'#fde8e8':'#eef1f6'}
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function jget(u){for(let a=0;a<3;a++){try{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return await r.json()}catch(e){await sleep(700*(a+1))}}return null}
  const cellText=(row,key)=>{const c=row.cells.find(c=>c.key===key);const d=(c&&c.data)||{};return d.text||''};
  async function findEvents(cfg){
    const ids=[...new Set(cfg.entries.map(e=>String(e.eid||'')).filter(Boolean))],meta={};
    const month=ymd.slice(0,8)+'01';let found=[];
    if(!ids.length){
      for(let off=0;off<400;off+=20){const j=await jget('https://tv-admin.varsity.com/api/experiences/web/results/tab/'+month+'?site_id=20&version=1.33.2&offset='+off);if(!j)break;let n=0;
        const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(walk);if(o.type==='card:event'&&o.id){n++;const lp=o.label1Parts||{};meta[o.id.replace('results-','')]={title:o.title||'',start:lp.startDateTime||'',end:lp.endDateTime||''}}Object.values(o).forEach(walk)};walk(j);if(!n)break}
      found=Object.keys(meta).filter(id=>/champs|all star championships/i.test(meta[id].title)&&/grand nationals/i.test(meta[id].title)&&/2026-12-(19|20)/.test(meta[id].start));
    }else{found=ids;try{for(const l of (await text('data-raw/events_2627.txt')).split('\n')){const p=l.split('|');if(ids.includes(p[0]))meta[p[0]]={title:p[1],start:p[2],end:p[3]}}}catch(e){}}
    return {ids:found,meta};
  }
  async function crawl(eid){
    const top=await jget(API+eid+'/results?isEventHubBracketsEnabled=false&version=1.33.2');if(!top)return [];
    const f=((top.data&&top.data.sections)||[]).find(s=>s.id==='filters');if(!f)return [];
    const opts=id=>{const it=f.items.find(i=>i.id===id);return it?it.options.map(o=>JSON.parse(o.facets)):[]};
    const divs=opts('filter-division').filter(d=>!BAD.test(d.division));let rounds=opts('filter-roundName').map(o=>o.roundName);if(!rounds.length)rounds=[null];
    const jobs=[];for(const d of divs)for(const rn of rounds)jobs.push([d,rn]);const out=[];let next=0;
    async function one(){while(next<jobs.length){const [d,rn]=jobs[next++];const fo={class:d.class,division:d.division};if(rn)fo.roundName=rn;
      const j=await jget(API+eid+'/results/list?facets='+encodeURIComponent(JSON.stringify(fo))+'&version=1.33.2&limit=200&offset=0');if(!j)continue;
      for(const sec of (j.data&&j.data.sections)||[])for(const tb of sec.items||[]){if(tb.type!=='table')continue;const title=sec.title||'';
        const rr=rn||((title.match(/(Finals|Prelims|Semi-Finals|Day 1|Day 2|Wild Card)$/)||[])[1])||'Finals';
        for(const row of tb.rows||[]){const pt2=row.cells.find(c=>c.key==='program-team');const pd=(pt2&&pt2.data)||{};
          const vid=(row.action&&row.action.mergeParams&&row.action.mergeParams.playing)||'';
          out.push([eid,d.division,rr,cellText(row,'rank'),pd.text||'',pd.subText||'',cellText(row,'deductions'),cellText(row,'performance-score'),cellText(row,'event-score'),cellText(row,'raw-score'),vid,title].join('|'))}}}}
    await Promise.all([1,2,3,4,5,6].map(one));return out;
  }
  async function text(u){const r=await fetch(base+u+'?t='+Date.now());if(!r.ok)throw new Error(u);return r.text()}
  async function run(){
    if(busy)return;busy=true;
    try{
      say('Live: checking Varsity…');
      const cfgT=await text(mode==='test'?'test/config.json':'tools/weekly/live_champs.json');const cfg=JSON.parse(cfgT);
      const ev=await findEvents(cfg);
      if(!ev.ids.length){say('Live: event not listed yet');busy=false;return schedule(300000)}
      let lines=[];for(const id of ev.ids)lines.push(...await crawl(id));
      if(!lines.length){say('Live: no scores yet');busy=false;return schedule(300000)}
      lines.sort();   // requests finish in any order; a fixed order keeps tied teams in the same place every run
      const files={};
      for(const f of ['live.py','race_lib.py','bid_odds.py'])files['tools/weekly/'+f]=await text('tools/weekly/'+f);
      for(const f of ['competitions','bidfield','bidinfo','manual','teams','last_season','bids','bidlines','race','season','results_2627','profiles'])try{files['data/'+f+'.json']=await text('data/'+f+'.json')}catch(e){}
      try{const idx=JSON.parse(await text('data-raw/bids/index.json'));for(const f of idx)files['data-raw/bids/'+f]=await text('data-raw/bids/'+f)}catch(e){}
      const events=ev.ids.map(id=>[id,(ev.meta[id]||{}).title||'',(ev.meta[id]||{}).start||'',(ev.meta[id]||{}).end||''].join('|')).join('\n')+'\n';
      if(!worker)worker=new Worker(base+'js/livedirect_worker.js');
      const res=await new Promise((ok,no)=>{worker.onmessage=e=>{const m=e.data;
        if(m.st==='loading')say('Live: loading calculator…');else if(m.st==='calculating')say('Live: calculating…');else if(m.st==='done')ok(m.out);else if(m.st==='error')no(new Error(m.msg))};
        worker.onerror=e=>no(new Error(e.message||'worker'));
        worker.postMessage({files,cfg:cfgT.replace(/"eid": ""/g,'"eid": ""'),raw:lines.join('\n')+'\n',events})});
      const rows=JSON.parse(res).rows;
      if(window.dash&&dash._setLive)dash._setLive(rows);
      failed=0;say(lines.length+' scores · '+new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}));setTimeout(()=>say(''),8000);
      busy=false;schedule(120000);
    }catch(e){busy=false;failed++;console.error('live direct',e);say('Live: using hourly update',true);setTimeout(()=>say(''),8000);schedule(Math.min(600000,120000*failed))}
  }
  function schedule(ms){clearTimeout(timer);timer=setTimeout(()=>{if(document.visibilityState==='visible')run();else schedule(60000)},ms)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!busy)schedule(1000)});
  window.addEventListener('load',()=>schedule(1500));
})();
