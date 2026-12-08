// Comp Tracker: sends what people tap to GoatCounter as events (website only; the Claude dashboard does not load this file).
// Events show in GoatCounter as "Y2K › Full Division › Bids", "Team card: …", "Video: …" and so on.
(function(){
  const clean=s=>String(s||'').replace(/[▶ⓘ▾▸]/g,'').replace(/\s+/g,' ').trim().slice(0,70);
  const firstLine=n=>clean((n.textContent||'').split('\n').find(x=>x.trim())||'');
  const TABNAME={ALL:'At a Glance'};
  function where(t){
    const modal=t.closest('.cs-modal');
    if(modal){const h=modal.querySelector('h2,h3,.cs-modal-title');return 'Team card'+(h?' ('+firstLine(h)+')':'')}
    const sec=t.closest('.cs-team');if(!sec)return '';
    const tab=TABNAME[sec.dataset.tab]||sec.dataset.tab;
    const v=sec.querySelector('.cs-seg:not(.cs-mode):not(.cs-btype) button[aria-pressed="true"]');
    return v&&sec.dataset.tab!=='ALL'?tab+' › '+clean(v.textContent):tab;
  }
  function rowName(t){const r=t.closest('.cs-row,li,tr,.cs-card,.cs-item');const n=r&&r.querySelector('.cs-tlink,.cs-name');return n?firstLine(n):''}
  function send(path){
    try{if(!path||!window.goatcounter||!window.goatcounter.count)return;
      window.goatcounter.count({path:path.slice(0,200),title:path.slice(0,200),event:true})}catch(e){}
  }
  document.addEventListener('click',ev=>{
    const t=ev.target;if(!t||!t.closest)return;
    let b;
    if((b=t.closest('.cs-tabbar button'))){send('Tab: '+(TABNAME[b.dataset.tab]||b.dataset.tab));return}
    if((b=t.closest('.cs-seg:not(.cs-mode):not(.cs-btype) button'))){const sec=b.closest('.cs-team');send((sec?sec.dataset.tab:'')+' › '+clean(b.textContent));return}
    if((b=t.closest('.cs-dd-opt'))){send(where(b)+' › Competition: '+clean((b.querySelector('span')||b).textContent));return}
    if(t.closest('.cs-dd-btn'))return;
    if((b=t.closest('.cs-tlink'))){send('Team card: '+firstLine(b)+' (from '+where(b)+')');return}
    if((b=t.closest('a[href]'))){
      const txt=clean(b.textContent),h=b.getAttribute('href')||'';
      let kind=/watch|video|performance/i.test(txt)?'Video':/instagram/i.test(h+txt)?'Instagram':b.classList.contains('cs-complink')?'Event page':'Link';
      const who=kind==='Event page'?txt:(rowName(b)||'');
      send(kind+': '+(who?who+' · ':'')+where(b));return}
    if((b=t.closest('summary'))){const d=b.parentElement;if(d&&d.open)return;
      const lab=b.getAttribute('aria-label');send(where(b)+' › '+(lab?'ⓘ '+lab:'Open '+firstLine(b)));return}
    if((b=t.closest('nav button,.cs-sseg button'))){send(where(b)+' › '+clean(b.textContent));return}
  },true);
})();
