// Stand-in for the Claude dashboard runtime: loads the JSON data files and runs the dashboard's own drawing code.
(function(){
  const SOURCES=['bidfield','bidinfo','bidlines','bids','competitions','last_season','lastbids','lastcomp','manual','method','profiles','race','results_2627','season','teams'];
  const store={};const calcs={};const calcCache={};const draws={};const made=new WeakMap();
  function rowsOf(x){if(Array.isArray(x))return x;if(x&&typeof x==='object'){for(const k of ['rows','data','results'])if(Array.isArray(x[k]))return x[k]}return x}
  function data(id){
    if(calcs[id]){if(!(id in calcCache)){const c=calcs[id];const ins=c.inputs.map(i=>data(i));
        if(ins.some(d=>d.status!=='ok'))return {status:'loading',data:null};
        try{calcCache[id]=c.fn(...ins.map(d=>d.data))}catch(e){console.error(e);return {status:'error',data:null,message:String(e)}}}
      const v=calcCache[id];return {status:'ok',data:v,columns:Array.isArray(v)&&v[0]?Object.keys(v[0]):[]}}
    if(!(id in store))return {status:'loading',data:[]};
    const v=store[id];if(v instanceof Error)return {status:'error',data:[],message:String(v)};
    return {status:'ok',data:v,columns:Array.isArray(v)&&v[0]?Object.keys(v[0]):[]};
  }
  function run(name){
    const d=draws[name];if(!d)return;
    document.querySelectorAll('[data-draw="'+name+'"]').forEach(el=>{
      // charts measure text and width, so they wait until their tab is visible
      if(typeof d!=='function'&&el.getClientRects().length===0){el.dataset.pending='1';return}
      delete el.dataset.pending;
      try{if(typeof d==='function')d(el);else{let m=made.get(el);if(!m&&d.mount){m=d.mount(el)||{};made.set(el,m)}d.update(el,m)}}
      catch(e){console.error('draw '+name,e)}
    });
  }
  function runAll(){Object.keys(draws).forEach(run)}
  window.dash={
    data,
    draw(name,fn){if(fn!==undefined){draws[name]=fn}run(name)},
    calc(id,spec){calcs[id]=spec},
    loader(){},
    onData(fn){try{fn()}catch(e){console.error(e)}},
    setLink(name){try{history.replaceState(null,'','#'+name)}catch(e){}},
    params(){return {}},setParams(){},resetParams(){},refresh(){},
    colors:['#3f68ad','#6f8fd8','#0fb8d6','#b8cc00','#7c3aed','#dc2626']
  };
  window.claude={use:async()=>null};
  const v=(document.querySelector('meta[name="data-version"]')||{}).content||'';
  Promise.all(SOURCES.map(id=>fetch(((document.querySelector('meta[name="data-base"]')||{}).content||'')+'data/'+id+'.json'+(v?'?v='+v:'')).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(x=>{store[id]=rowsOf(x)}).catch(e=>{store[id]=e})))
    .then(()=>{for(const k in calcCache)delete calcCache[k];runAll()});
  // live comp weekends: data/live.json is optional and checked every 2 minutes while a competition is in progress
  const liveSrc=(document.querySelector('meta[name="live-src"]')||{}).content||'data/live.json';let liveSig='',liveT=0;
  let directMax=0;   // newest 'updated' time of a live result the page calculated itself (js/livedirect.js); an older hourly file must not replace it
  window.dash._setLive=rows=>{if(!Array.isArray(rows))return;directMax=Math.max(0,...rows.map(r=>Date.parse(r.updated)||0));liveSig=JSON.stringify(rows);store.live=rows;run('comp')};
  function loadLive(){clearTimeout(liveT);fetch(liveSrc+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(x=>{const rows=x?rowsOf(x):null;const sig=JSON.stringify(rows);
      if(Array.isArray(rows)&&sig!==liveSig&&Math.max(0,...rows.map(r=>Date.parse(r.updated)||0))>=directMax){liveSig=sig;store.live=rows;run('comp')}
      const going=Array.isArray(rows)&&rows.some(r=>r.status!=='final'||Date.now()-Date.parse(r.updated)<36e5*6);
      if(going)liveT=setTimeout(loadLive,120000)}).catch(()=>{})}
  loadLive();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')loadLive()});
  // after a tab or view switch, draw any chart that was waiting for its tab to show
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('.cs-tabbar button,.cs-seg button')){requestAnimationFrame(()=>{
    const names=new Set([...document.querySelectorAll('[data-pending="1"]')].map(e=>e.dataset.draw));names.forEach(run)})}});
  let w=window.innerWidth;window.addEventListener('resize',()=>{if(Math.abs(window.innerWidth-w)>20){w=window.innerWidth;runAll()}});
})();
