(function(){
const COMPURL={CHAMPS:'https://www.varsity.com/ascs/all-star-championships-cheer-grand-nationals/',SUPER6:'https://www.thespiritnetwork.net/super-six-ca',SPIRIT:'https://www.varsity.com/ss/grand-nationals/',USA:'https://www.varsity.com/usa/all-star/competitions/super-nationals/',NCA:'https://www.varsity.com/nca/all-star/competitions/nationals/',GLOBAL:'https://globalspirit.com/san-diego/'};
const COMPN={TSN:'TSN',CHAMPS:'Champs',SUPER6:'TSN Super Six',SPIRIT:'Spirit Sports',ALOHA:'Aloha PHX',USA:'USA Nationals',UCA:'UCA Nationals',NCA:'NCA Nationals',GLOBAL:'Global Spirit'};
const SHORTN=[[/^20\d\d /,''],[/NCA All-Star National Championship|NCA All-Star Nationals/,'NCA Nationals'],[/ASCS Champs Grand Nationals|CHAMPS Grand Nationals|ASCS Champs/,'Champs'],[/Spirit Sports Grand Nationals/,'Spirit Sports'],[/Aloha Grand Nationals \(Phoenix\)|Aloha Grand Nationals/,'Aloha PHX'],[/USA All Star Super Nationals|USA \(Anaheim\)/,'USA Nationals'],[/UCA & UDA All Star Nationals|UCA Allstar Nationals/,'UCA Nationals'],[/JAMfest Cheer Super Nationals|Jamfest Cheer Super Nationals/i,'JAMfest Nationals'],[/CHEERSPORT National All Star Cheerleading Championship/,'CHEERSPORT Nationals'],[/^The Youth Summit/,'Youth Summit'],[/^The (\w+) Regional Summit/,'$1 Regional Summit'],[/^The Summit/,'Summit'],[/TSN \(San Diego(, CA)?\)/,'TSN']];
function shortName(n){n=String(n||'');for(const [a,b] of SHORTN)n=n.replace(a,b);return n}
function shortDate(d){return String(d||'').replace(/,? 20\d\d$/,'')}
// video label: short competition name and short date
function vl(l){return String(l||'').split(' · ').map((x,i)=>i===0?shortName(x):shortDate(x)).join(' · ')}
const COMPD={TSN:'Nov 21, 2026',CHAMPS:'Dec 19-20, 2026',SUPER6:'Jan 16-17, 2027',SPIRIT:'Jan 29-31, 2027',ALOHA:'Mar 5-7, 2027',USA:'Mar 13-14, 2027',UCA:'Mar 13-14, 2027',NCA:'Mar 19-21, 2027',GLOBAL:'Apr 10-11, 2027'};
const COMPC={CHAMPS:'#7C3AED',SUPER6:'#0D9488',NCA:'#DC2626'};
const DIVNAME={Y2K:'Level 2 Youth Flex Small',J3:'Level 3 Junior Small',JSlay:'Level 4 Junior Flex Medium',C3:'Level 3 Senior Coed Small',Blush:'Level 1 Junior Small'};
const OTHERSZ={Y2K:'Medium',J3:'Medium',JSlay:'Small',C3:'Medium',Blush:'Medium'};
const TABS=['Y2K','J3','JSlay','C3','Blush'];
const enc=v=>String(v).replace(/%/g,'%25').replace(/&/g,'%26').replace(/=/g,'%3D');
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function mark(e,src,field,key){e.dataset.source=src;e.dataset.field=field;if(key!=null)e.dataset.where='key='+enc(key);return e}
function markId(e,field,id){e.dataset.source='manual';e.dataset.field=field;e.dataset.where='id='+enc(id);return e}
function val(tag,cls,text,src,field,key){return mark(el(tag,cls,text),src,field,key)}
function J(v){if(Array.isArray(v))return v;if(typeof v==='string'&&v){try{const x=JSON.parse(v);return Array.isArray(x)?x:(x&&typeof x==='object'?x:[])}catch(e){return []}}return v&&typeof v==='object'?v:[]}
function JA(v){const x=J(v);return Array.isArray(x)?x:[]}
function f2(x){return x==null||isNaN(x)?'—':Number(x).toFixed(2)}
function ord(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function safeUrl(u){return typeof u==='string'&&/^https?:\/\//.test(u)?u:null}
function status(el_,ids){for(const id of ids){const d=dash.data(id);if(d.status!=='ok'){el_.replaceChildren(el('p',d.status==='error'?'cs-err':'cs-sub',d.status==='error'?'This part didn’t load.':'—'));return false}}return true}
function chips(box,list){const c=el('div','cs-chips');for(const x of list){if(x)c.append(x)}if(c.childNodes.length)box.append(c)}
function infoRow(e,...ps){const row=el('div','cs-irow');const d=el('details','cs-info cs-ov-info');const s=el('summary');s.setAttribute('aria-label','How this works');const w=el('div','cs-ipop');w.append(...ps);d.append(s,w);row.append(d);e.append(row);return row}
// our team's rank and score: hidden until the list scrolls past its top, then pinned to the top of the screen
const PIO=('IntersectionObserver' in window)?new IntersectionObserver(es=>{for(const x of es){const p=x.target.__pin;if(!p||!x.target.isConnected){PIO.unobserve(x.target);continue}p.classList.toggle('cs-pin-on',!x.isIntersecting&&x.boundingClientRect.top<0&&x.rootBounds!=null&&x.target.offsetParent!==null)}}):null;
function pinUs(e,tab,rank,score,lab){const b=el('div','cs-pin');b.append(el('span','cs-pin-t',tab),el('span','cs-pin-r',rank),el('span','cs-pin-s',score),el('span','cs-sub cs-small',lab||''));const sn=el('div','cs-pin-sent');sn.__pin=b;e.prepend(sn,b);if(PIO)PIO.observe(sn)}
function chip(text,cls){return el('span','cs-chip'+(cls?' '+cls:''),text)}
function nameEl(text,ent){const d=el('div','cs-name',text);if(ent!=null&&ent!==''){d.classList.add('cs-tlink');d.dataset.ent=String(ent);d.setAttribute('role','button');d.tabIndex=0}return d}
function entOf(key){return String(key).split('|')[1]}
function cardId(prefix,key){return prefix+'-'+String(key).replace(/\|/g,'-')}
function manualFor(tab){const M=dash.data('manual');if(M.status!=='ok')return [];
  const by={};for(const r of M.data.filter(x=>x.tab===tab&&x.es!=null))if(!by[r.comp]||(r.at||'')>(by[r.comp].at||''))by[r.comp]=r;return Object.values(by)}
function psOf(x){return Math.max(x.ps1||0,x.ps2==null?0:x.ps2)}
function manVid(tab,comp){const m=manualFor(tab).filter(x=>safeUrl(x.video)&&(!comp||x.comp===comp));if(!m.length)return null;const b=m.reduce((a,x)=>psOf(x)>psOf(a)?x:a);return {url:b.video,label:vl((COMPN[b.comp]||b.comp)+' · '+(COMPD[b.comp]||''))}}
function varVid(ent,tab){const P=dash.data('results_2627');if(P.status!=='ok'||ent==null||ent==='')return null;let b=null;for(const p of P.data)if(String(p.ent)===String(ent)&&(!tab||p.tab===tab)&&safeUrl(p.video)&&(b==null||(p.best_ps||0)>(b.best_ps||0)))b=p;return b?{url:b.video,label:vl(String(b.event)+' · '+b.date)}:null}
function ourTab(program,team){return /San Marcos/.test(program||'')&&TABS.includes(team)?team:null}
// season video: Varsity 2026-27 first; for our teams, the non-Varsity video Kerri entered until a Varsity video exists
// Non-Varsity videos for other teams, sent by the team owner (used until the team has a 2026-27 Varsity video)
const NVV={'steeleathleticscoloradosprings|hydro':['https://youtu.be/WCLRw8mUsXE','TSN · Nov 8, 2026'],'rockcheercompany|lavagirls':['https://youtu.be/Kqybb3vHNXI','TSN · Nov 8, 2026'],'steeleathleticsnorthernco|poprocks':['https://youtu.be/lcBkJEUoc6Y','TSN · Nov 8, 2026'],'steeleathleticsnorthernco|bombshells':['https://youtu.be/i106jwu8dCw','TSN · Nov 8, 2026'],'steeleathleticsdenver|cobalt':['https://youtu.be/hZMl2YIXFaw','TSN · Nov 8, 2026'],'rockcheercompany|lovebugs':['https://youtu.be/2Hu74PgDCIo','TSN · Nov 8, 2026'],'steeleathleticsnorthernco|blush':['https://youtu.be/IBDvKfcW_iM','TSN · Nov 8, 2026'],'steeleathleticscoloradosprings|radium':['https://youtu.be/E9oz8KHI6co','TSN · Nov 8, 2026'],'rockcheercompany|cherrybombs':['https://youtu.be/ATKYkr3O5Sw','TSN · Nov 8, 2026'],'pacificbeachallstarssandiego|blackpearl':['https://www.youtube.com/watch?v=WoDPvhso_cs','GSSA Ontario · Nov 22, 2026']};
function nvVid(program,team){const k=String(program||'').toLowerCase().replace(/[^a-z0-9]/g,'')+'|'+String(team||'').toLowerCase().replace(/[^a-z0-9]/g,'');const v=NVV[k];return v?{url:v[0],label:v[1]}:null}
function seasonVid(ent,program,team){const ot=ourTab(program,team);return varVid(ent,ot)||(ot?manVid(ot):null)||nvVid(program,team)}
function lastVid(ent){const LS=dash.data('last_season');if(LS.status!=='ok'||ent==null||ent==='')return null;const r=LS.data.find(x=>String(x.ent)===String(ent)&&safeUrl(x.video));return r?{url:r.video,label:vl(r.video_label||((r.high_comp||'')+(r.high_date?' · '+r.high_date:'')))}:null}
// link for an event that has happened: Watch Video, or the team's highest-scoring performance with a note when that event has no video
// links show as small icons; the label (competition and date) moves into the tap/hover hint
const ICO={vid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="6" width="14" height="12" rx="2.5" fill="currentColor"/><path d="M16.5 10.2 22.5 6.8v10.4l-6-3.4z" fill="currentColor"/><circle cx="5.2" cy="9.4" r="1.3" fill="#fff"/></svg>',sheet:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8.5" y="1.8" width="7" height="3.6" rx="1.2" fill="currentColor"/><path d="M8 10h8M8 13.5h8M8 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',ig:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.3" cy="6.7" r="1.4" fill="currentColor"/></svg>'};
// a details toggle shown as the scoresheet icon
function sheetSum(lab){const s=el('summary','cs-sheetsum');s.setAttribute('aria-label',lab);s.title=lab;s.innerHTML=ICO.sheet;return s}
// put the scoresheet toggle on the same row as the video and Instagram icons
function joinSheets(root){for(const sm of root.querySelectorAll('details>summary.cs-sheetsum:not([data-j])')){const d=sm.parentElement;const L=d.previousElementSibling;if(!L||!L.classList.contains('cs-links'))continue;
  sm.dataset.j='1';d.classList.add('cs-sheetjoined');const b=el('button','cs-ico cs-ico-sheet');b.type='button';b.title=sm.title;b.setAttribute('aria-label',sm.title);b.setAttribute('aria-expanded',String(d.open));b.innerHTML=ICO.sheet;
  b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();d.open=!d.open;b.setAttribute('aria-expanded',String(d.open))});L.append(b)}}
if('MutationObserver' in window)new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)joinSheets(n.parentElement||n)}).observe(document.body,{childList:true,subtree:true});
function icoLink(a,kind,lab){a.className='cs-ico cs-ico-'+kind;a.setAttribute('aria-label',lab);a.title=lab;a.innerHTML=ICO[kind];return a}
function link(href,text,src,field,key){const u=safeUrl(href);if(!u)return null;const t=String(text||'');const a=el('a');a.href=u;a.target='_blank';a.rel='noopener';
  if(/^▶/.test(t)){const lab=t.replace(/^▶\s*/,'');icoLink(a,'vid',/^Watch /.test(lab)?lab:'Watch video'+(lab&&lab!=='Video'?' · '+lab:''))}
  else if(t==='Instagram')icoLink(a,'ig','Instagram');
  else a.textContent=t;
  if(/^▶/.test(t)&&isLastUrl(u))lastSzn(a);
  if(src)mark(a,src,field,key);return a}
// last season's video shown where this season's would be: grey icon with a 25-26 badge (position unchanged)
// a Varsity TV video from a 2025-26 event (event ids below 16,000,000; 2026-27 events start at 16,155,998)
function isLastUrl(u){const m=String(u||'').match(/tv\.varsity\.com\/events\/(\d+)/);return !!(m&&+m[1]<16000000)}
function isLastLab(l){return /\(last season\)|^\s*2025-26/i.test(String(l||''))}
function lastSzn(a){if(a&&!a.classList.contains('cs-ico-last')){a.classList.add('cs-ico-last');const t='Last season’s video (2025-26)'+(a.title?' · '+a.title.replace(/^Watch video · /,'').replace(/\s*\(last season\)/i,''):'');a.title=t;a.setAttribute('aria-label',t)}return a}
function evLinks(url,fb,src,field,key){const L=el('div','cs-links');const a=link(url,'▶ Watch Video',src,field,key);
  if(a)L.append(a);else{const b=fb&&link(fb.url,'▶ Watch Highest Score Performance');const note='No video from this event available'+(b&&fb.label?'; link is the season’s highest-scoring performance ('+fb.label+')':'')+'.';
    if(b){b.classList.add('cs-ico-star');b.title=note;b.setAttribute('aria-label','Watch Highest Score Performance. '+note);L.append(b)}else L.append(el('span','cs-sub cs-novid','No video'))}
  return L}
function compDone(ent,comp,tab){if(tab){const m=manualFor(tab).find(x=>x.comp===comp);if(m)return {video:safeUrl(m.video)}}
  const P=dash.data('results_2627');if(P.status!=='ok'||!COMPD[comp]||ent==null)return null;let b=null;for(const p of P.data)if(String(p.ent)===String(ent)&&(!tab||p.tab===tab)&&p.date===COMPD[comp]&&(b==null||(p.best_ps||0)>(b.best_ps||0)))b=p;return b?{video:safeUrl(b.video)}:null}
function stOf(r){return r.status_2627||(r.this_season?'competing':'unseen')}
function season(r,P){
  const ev=P.filter(p=>p.key.startsWith(r.key+'|')&&p.es!=null);
  if(ev.length){const xs=ev.map(p=>p.es);return {avg:xs.reduce((a,b)=>a+b,0)/xs.length,n:xs.length,hi:Math.max(...xs),lo:Math.min(...xs),manual:[],ev}}
  if(r.ours){const man=manualFor(r.tab);if(man.length){const xs=man.map(m=>m.es);return {avg:xs.reduce((a,b)=>a+b,0)/xs.length,n:xs.length,hi:Math.max(...xs),lo:Math.min(...xs),manual:man,ev:[]}}}
  return null;
}
const WK=2;
function wscore(avg,n,m){return avg==null?null:avg}
function dsTokens(e){const v=e.closest('.cs-view');const i=v&&v.querySelector('.cs-dsearch');const q=(i&&i.value||'').trim().toLowerCase();return q?q.split(/\s+/):[]}
function dsMatch(r,toks){if(!toks.length)return true;const h=[r.program,r.team,r.location].filter(Boolean).join(' ').toLowerCase();const hs=h.replace(/[^a-z0-9]/g,'');return toks.every(t=>h.includes(t)||hs.includes(t.replace(/[^a-z0-9]/g,'')))}
document.querySelectorAll('.cs-dsearch').forEach(i=>i.addEventListener('input',()=>dash.draw('division')));
// competition picker: phones ignore styling inside a native drop-down, so a custom list (drawn in its own data-draw) shows competitions without a team list greyed out
const ddOpen={},compSel={};
function ddTxt(o){return o.textContent.replace(/\s*\(coming soon\)\s*$/,'')}
function ddSoon(o){return /coming soon/.test(o.textContent)}
function compOf(sec){const s=sec.querySelector('.cs-comp');return compSel[sec.dataset.tab]||(s&&s.value)||'CHAMPS'}
dash.draw('compdd',e=>{const sec=e.closest('.cs-team');const tab=sec&&sec.dataset.tab;const s=sec&&sec.querySelector('.cs-comp');if(!s){e.replaceChildren();return}
  const cur=compOf(sec);const open=!!ddOpen[tab];const o=[...s.options].find(x=>x.value===cur);const soon=!!(o&&ddSoon(o));
  const dd=el('div','cs-dd');const btn=el('button','cs-dd-btn'+(soon?' cs-dd-soon':''));btn.type='button';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded',String(open));
  btn.append(el('span',null,o?ddTxt(o):''));if(soon)btn.append(el('span','cs-dd-tag','team list coming soon'));
  btn.addEventListener('click',ev=>{ev.stopPropagation();ddOpen[tab]=!open;dash.draw('compdd')});
  const list=el('div','cs-dd-list');list.setAttribute('role','listbox');list.hidden=!open;
  for(const op of s.options){const b=el('button','cs-dd-opt'+(ddSoon(op)?' cs-dd-soon':''));b.type='button';b.setAttribute('role','option');b.setAttribute('aria-selected',String(op.value===cur));
    b.append(el('span',null,ddTxt(op)));if(ddSoon(op))b.append(el('span','cs-dd-tag','team list coming soon'));
    b.addEventListener('click',ev=>{ev.stopPropagation();ddOpen[tab]=false;const ch=cur!==op.value;compSel[tab]=op.value;dash.draw('compdd');if(ch)dash.draw('comp')});list.append(b)}
  dd.append(btn,list);e.replaceChildren(dd)});
document.addEventListener('click',()=>{if(Object.values(ddOpen).some(Boolean)){for(const k in ddOpen)ddOpen[k]=false;dash.draw('compdd')}});
dash.draw('top3',e=>{const tab=e.dataset.tab;if(!status(e,['teams','results_2627']))return;e.replaceChildren(topThree(tab,divisionRows(tab)))});
function divisionRows(tab){
  const T=dash.data('teams').data.filter(r=>r.tab===tab&&!r.other_size);const P=dash.data('results_2627').data.filter(r=>r.tab===tab);
  const now=[],last=[],none=[];
  for(const r of T){const s=season(r,P);if(s)now.push({r,s});else if(r.avg_2526!=null)last.push(r);else none.push(r)}
  const mAll=now.length?now.reduce((a,x)=>a+x.s.avg,0)/now.length:0;
  now.forEach(x=>{x.w=wscore(x.s.avg,x.s.n,mAll)});
  now.sort((a,b)=>(b.w-a.w)||(b.s.avg-a.s.avg));now.forEach((x,i)=>{x.rank=(i>0&&Math.abs(now[i-1].w-x.w)<1e-9)?now[i-1].rank:i+1});
  last.sort((a,b)=>(b.same_div_2526-a.same_div_2526)||(b.avg_2526-a.avg_2526));
  return {now,last,none,P};
}
function showTab(tab){
  document.querySelectorAll('.cs-team').forEach(s=>{s.hidden=s.dataset.tab!==tab});
  document.querySelectorAll('.cs-tabbar button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  try{dash.setLink(tab)}catch(e){}
}
function showView(sec,view){
  sec.querySelectorAll('.cs-seg:not(.cs-mode):not(.cs-btype) button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===view)));
  sec.querySelectorAll('.cs-view').forEach(v=>{v.hidden=v.dataset.view!==view});
}
document.querySelectorAll('.cs-tabbar button').forEach(b=>b.addEventListener('click',()=>{showTab(b.dataset.tab);window.scrollTo({top:0})}));
document.querySelectorAll('.cs-seg:not(.cs-mode):not(.cs-btype)').forEach(nav=>{
  nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>showView(nav.closest('.cs-team'),b.dataset.view)));
});
document.querySelectorAll('.cs-mode').forEach(nav=>{
  nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const bt=nav.closest('.cs-team').querySelector('.cs-btype');if(bt)bt.hidden=b.dataset.mode!=='bid';dash.draw('comp');
  }));
});
document.querySelectorAll('.cs-comp').forEach(s=>s.addEventListener('change',()=>dash.draw('comp')));
document.querySelectorAll('.cs-lastsel').forEach(s=>s.addEventListener('change',()=>dash.draw('last')));
document.querySelectorAll('.cs-season-rb input').forEach(r=>r.addEventListener('change',()=>dash.draw('comp')));
const modal=document.querySelector('.cs-modal');const pid=document.querySelector('.cs-pid');
// remember where the person was (every scrolling box, and the team they tapped) so closing a card puts them back there
let PROF_BACK=null;
function scrollSpots(){const s=[];const se=document.scrollingElement||document.documentElement;s.push([se,se.scrollTop]);for(let e=modal&&modal.parentElement;e&&e!==document.documentElement;e=e.parentElement){if(e.scrollHeight>e.clientHeight+1)s.push([e,e.scrollTop])}return s}
function openProfile(ent,from){if(!modal||!pid)return;if(!PROF_BACK||modal.hidden)PROF_BACK={spots:scrollSpots(),from:from||document.activeElement};pid.value=ent;modal.hidden=false;dash.draw('profile');const b=modal.querySelector('.cs-modal-x');if(b)b.focus()}
function closeProfile(){if(!modal||modal.hidden)return;modal.hidden=true;const back=PROF_BACK;PROF_BACK=null;if(!back)return;
  for(const [e,t] of back.spots)e.scrollTop=t;
  const f=back.from;if(f&&f.isConnected&&f!==document.body){try{f.focus({preventScroll:true})}catch(x){}try{f.scrollIntoView({block:'nearest'})}catch(x){}}}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.cs-tlink');if(t&&t.dataset.ent){ev.preventDefault();openProfile(t.dataset.ent,t);return}
  if(modal&&!modal.hidden&&(ev.target===modal||(ev.target.closest&&ev.target.closest('.cs-modal-x'))))closeProfile()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeProfile();const t=ev.target.closest&&ev.target.closest('.cs-tlink');if(t&&(ev.key==='Enter'||ev.key===' ')&&t.dataset.ent){ev.preventDefault();openProfile(t.dataset.ent,t)}});
document.querySelectorAll('.cs-ovseg').forEach(nav=>nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const sec=nav.closest('.cs-team');sec.querySelectorAll('.cs-ovgrp').forEach(g=>{g.hidden=g.dataset.g!==b.dataset.g});try{dash.draw(b.dataset.g==='bids'?'ovbids':'ovbars')}catch(err){}})));
document.querySelectorAll('.cs-btype').forEach(nav=>{nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));dash.draw('comp')}))});
const h=(location.hash||'').replace('#','');
if(TABS.includes(h)||h==='ALL')showTab(h);
window.addEventListener('beforeprint',()=>{document.querySelectorAll('.cs-team,.cs-view').forEach(x=>{x.dataset.wasHidden=x.hidden?'1':'';x.hidden=false})});
window.addEventListener('afterprint',()=>{document.querySelectorAll('.cs-team,.cs-view').forEach(x=>{x.hidden=x.dataset.wasHidden==='1'})});
// takeaway
dash.draw('takeaway',e=>{
  const tab=e.dataset.tab;if(['teams','results_2627','competitions'].some(id=>dash.data(id).status!=='ok')){e.textContent='—';return}
  const D=divisionRows(tab);const us=D.now.find(x=>x.r.ours);
  e.replaceChildren();
  if(us){e.append(document.createTextNode(tab+' ranks '),el('b',null,ord(us.rank)),document.createTextNode(' of '+D.now.length+' teams with a 2026-27 score in '+DIVNAME[tab]+' by average ('),el('b',null,f2(us.w)),document.createTextNode(''),
    document.createTextNode(us.s.manual.length?' from non-Varsity '+us.s.manual.map(m=>(COMPN[m.comp]||m.comp)+', '+(COMPD[m.comp]||'')).join('; ')+'; no Varsity score yet). ':' from '+us.s.n+' Varsity event'+(us.s.n>1?'s':'')+'). '))}
  else e.append(document.createTextNode(tab+' has no 2026-27 score yet. '));
  const L=compList(tab,'CHAMPS');const inDiv=L.filter(x=>x.r.in_division);const sc=inDiv.filter(x=>x.a!=null);const pos=sc.findIndex(x=>x.r.ours);
  e.append(document.createTextNode('Next Varsity event: ASCS Champs Grand Nationals, Dec 19-20, 2026: '+inDiv.length+' D1 team'+(inDiv.length>1?'s':'')+' in the division on the team list'));
  if(pos>=0&&sc.length>1)e.append(document.createTextNode('; '+tab+'’s average is '),el('b',null,ord(pos+1)),document.createTextNode(' of the '+sc.length+' with a 2026-27 score.'));
  else if(pos>=0)e.append(document.createTextNode('; '+tab+' is the only one with a 2026-27 score so far.'));
  else e.append(document.createTextNode('.'));
});
// full division
dash.draw('division',e=>{
  const tab=e.dataset.tab;if(!status(e,['teams','results_2627']))return;
  const D0=divisionRows(tab);const toks=dsTokens(e);
  const D={now:D0.now.filter(x=>dsMatch(x.r,toks)),last:D0.last.filter(r=>dsMatch(r,toks)),none:D0.none.filter(r=>dsMatch(r,toks)),P:D0.P};
  e.replaceChildren();
  if(toks.length){const n=D.now.length+D.last.length+D.none.length;e.append(el('p','cs-sub',n?n+' team'+(n>1?'s':'')+' match “'+toks.join(' ')+'”.':'No teams in this division match “'+toks.join(' ')+'”.'))}
  infoRow(e,
    el('p',null,'This season and last season are kept separate. “This season” ranks every D1 Elite team in '+DIVNAME[tab]+' that has a 2026-27 score by its average event score this season. Varsity events count for every team; for '+tab+', non-Varsity scores entered in Our Season count until it has a Varsity score. Green is how far the average is above the team’s lowest 2026-27 score, red how far below its highest. Tap a section heading to collapse it, and any team name for its overview.'),
    el('p',null,'“Last season” lists teams on a team list or the Division Teams sheet that have not competed yet this season, with their 2025-26 average in this division. Dashed cards were in a different division last season. Amber cards may decline bids. Teams of the other size are left out; teams with no known size are tagged.'));
  const wantN=true,wantL=true;
  const secN=el('details','cs-sec cs-now');secN.open=true;secN.append(el('summary','cs-h','This season · 2026-27 · '+D.now.length+' teams'));
  if(!D.now.length)secN.append(el('p','cs-sub','No 2026-27 scores yet.'));
  for(const x of D.now)secN.append(teamCard(x.r,x,D.P));if(wantN)e.append(secN);
  if(wantL&&D.last.length){const secL=el('details','cs-sec');secL.open=true;secL.append(el('summary','cs-h','Last season · 2025-26 · not yet competed this season · '+D.last.length));for(const r of D.last)secL.append(lastCard(r));e.append(secL)}
  {const us=D.now.find(x=>x.r.ours);if(us)pinUs(e,tab,ord(us.rank)+' of '+D.now.length,f2(us.w),'avg');}
  if(wantL&&D.none.length){const d=el('details','cs-card cs-detail');d.append(el('summary',null,D.none.length+' teams with no scores yet (2025-26 or 2026-27)'));for(const r of D.none)d.append(lastCard(r));e.append(d)}
});
function topThree(tab,D){
  const box=el('div','cs-card cs-top3');box.append(el('div','cs-h0','Top 3 this season · '+DIVNAME[tab]),el('div','cs-sub cs-small','Ranked by average'));
  if(!D.now.length){box.append(el('p','cs-sub','No 2026-27 scores yet.'));return box}
  const us=D.now.find(x=>x.r.ours);const top=D.now.slice(0,3);
  const ol=el('div','cs-top3-list');
  for(const x of top){const row=el('div','cs-top3-row'+(x.r.ours?' cs-me':''));
    const n=el('span','cs-top3-name cs-tlink',x.r.program+' · '+x.r.team);n.dataset.ent=entOf(x.r.key);n.setAttribute('role','button');n.tabIndex=0;
    row.append(el('span','cs-rank',String(x.rank)),n,el('span','cs-big',f2(x.w)));ol.append(row)}
  box.append(ol);
  if(us){const lead=D.now[0];const third=D.now[Math.min(2,D.now.length-1)];
    const p=el('p','cs-top3-us');
    if(us.rank<=3&&us===lead)p.append(el('b',null,tab+' is 1st'),document.createTextNode(D.now.length>1?', '+f2(us.w-D.now[1].w)+' ahead of 2nd.':'.'));
    else if(us.rank<=3)p.append(el('b',null,tab+' is '+ord(us.rank)),document.createTextNode(', '+f2(lead.w-us.w)+' behind 1st.'));
    else p.append(el('b',null,tab+' is '+ord(us.rank)+' at '+f2(us.w)),document.createTextNode(', '+f2(lead.w-us.w)+' behind 1st and '+f2(third.w-us.w)+' behind 3rd.'));
    if(us.s.manual.length)p.append(document.createTextNode(' '+tab+'’s average is from non-Varsity scores so far.'));
    box.append(p)}
  else box.append(el('p','cs-sub',tab+' has no 2026-27 score yet.'));
  return box;
}
function teamHead(r,m){
  m.append(nameEl(r.program+' · '+r.team,entOf(r.key)));
  const sub=el('div','cs-sub');sub.append(val('span',null,r.location||'','teams','location',r.key),document.createTextNode(r.location?' · ':''),val('span',r.size==='Unknown'?'cs-szunk':null,r.size==='Unknown'?'Size unknown':r.size,'teams','size',r.key));
  m.append(sub);
  if(r.size_note)m.append(el('div','cs-sub cs-small',r.size_note));
}
function changeTags(t){const out=[];for(const x of String(t||'').split(/;\s*/)){if(!x)continue;const g=/different division/i.test(x)?'Division Change':(/^was (XSmall|Small|Medium|Large)\b/i.test(x)?'Size Change':(/^was |now named|also listed as/i.test(x)?'Name Change':(/moved from D2 to D1/i.test(x)?'Moved D2 to D1':null)));if(g&&!out.includes(g))out.push(g)}return out}
function bidTag(b){return 'Holds '+String(b||'').split(' · ')[0]}
// Full Division: Season / Bids sub-toggle, bid type and sort for the awarded-bids table
// bid types: All bids, or any mix of Paid, At-Large and Wild Card
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.cs-dsub button,.cs-dbt button');if(!b)return;const nav=b.closest('nav');
  if(nav.classList.contains('cs-dbt')){const bs=[...nav.querySelectorAll('button')];if(b.dataset.bt==='all')bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    else{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));const any=bs.some(x=>x.dataset.bt!=='all'&&x.getAttribute('aria-pressed')==='true');const a=bs.find(x=>x.dataset.bt==='all');if(a)a.setAttribute('aria-pressed',String(!any))}
    dash.draw('divbids');return}
  nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const v=nav.closest('.cs-view');v.querySelectorAll('.cs-dvpane').forEach(p=>{p.hidden=p.dataset.dv!==b.dataset.dv});if(b.dataset.dv==='bids')dash.draw('divbids')});
document.querySelectorAll('.cs-dsort input').forEach(r=>r.addEventListener('change',()=>dash.draw('divbids')));
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function bidTime(s){const m=String(s||'').match(/(\d+)\/(\d+)\/(\d+)/);return m?new Date(2000+(+m[3]%100),+m[1]-1,+m[2]).getTime():0}
dash.draw('divbids',e=>{
  const tab=e.dataset.tab;if(!status(e,['teams','results_2627']))return;
  const v=e.closest('.cs-view');const sel=[...v.querySelectorAll('.cs-dbt button[aria-pressed="true"]')].map(b=>b.dataset.bt).filter(x=>x!=='all');const so=(v.querySelector('.cs-dsort input:checked')||{value:'date'}).value;
  const D=divisionRows(tab);const avg={};for(const x of D.now)avg[x.r.key]=x.s.avg;
  const all=dash.data('teams').data.filter(r=>r.tab===tab&&r.bid).map(r=>{const p=String(r.bid).split(' · ');return {r,type:p[0],where:shortName(p[1]||''),t:bidTime(p[2]),a:avg[r.key]!=null?avg[r.key]:(r.other_size&&r.avg_2627!=null?r.avg_2627:null)}});
  const cat=t=>/Paid/.test(t)?'paid':(t==='At-Large'?'al':(t==='Wild Card'?'wc':''));
  const rows=all.filter(x=>!sel.length||sel.includes(cat(x.type)));
  const byAvg=(a,b)=>((b.a!=null)-(a.a!=null))||((b.a||0)-(a.a||0));
  rows.sort(so==='avg'?((a,b)=>byAvg(a,b)||(b.t-a.t)):((a,b)=>(b.t-a.t)||byAvg(a,b)));
  e.replaceChildren();
  infoRow(e,el('p',null,(tab==='Y2K'?'Youth Summit':'Summit')+' bids already awarded this season to D1 teams in '+DIVNAME[tab]+', from the CheerTheory bid lists. Awarded is the date of the event where the bid was won. Avg is the team’s 2026-27 average event score (“—” means no 2026-27 score in this division yet). Pick All bids, or any mix of Paid (Full Paid and Partial-Paid), At-Large and Wild Card. Regional Summit bids are not counted here; they show on the team’s card. Tap a team for its overview.'));
  const NM={paid:'Paid',al:'At-Large',wc:'Wild Card'};
  const nMine=rows.filter(x=>!x.r.other_size).length;e.append(el('div','cs-h',nMine+(sel.length?' '+sel.map(k=>NM[k]).join(' + ')+' bid'+(nMine===1?'':'s')+' · '+all.filter(x=>!x.r.other_size).length+' bids in all':' bid'+(nMine===1?'':'s')+' awarded')));
  const mine=rows.filter(x=>!x.r.other_size),oth=rows.filter(x=>x.r.other_size);
  const bidTable=list=>{const tb=el('table','cs-bidtab cs-dbtab');const thead=el('thead');const hr=el('tr');for(const h of ['Team','Bid','Awarded','Avg'])hr.append(el('th',null,h));thead.append(hr);const tbody=el('tbody');
    for(const x of list){const tr=el('tr',x.r.ours?'cs-me':null);const td=el('td');const n=el('span','cs-tlink',x.r.program+' · '+x.r.team);n.dataset.ent=entOf(x.r.key);n.setAttribute('role','button');n.tabIndex=0;td.append(n,el('div','cs-sub cs-small',x.where));
      if(!x.r.other_size&&(x.r.size==='Unknown'||!x.r.size)){const c=el('div','cs-chips');c.append(chip('Size unknown','cs-szunk'));td.append(c)}
      const d=x.t?new Date(x.t):null;
      tr.append(td,mark(el('td','cs-bidtype',x.type),'teams','bid',x.r.key),el('td','cs-dt',d?MON3[d.getMonth()]+' '+d.getDate():'—'),el('td','cs-num',x.a!=null?f2(x.a):'—'));tbody.append(tr)}
    tb.append(thead,tbody);return tb};
  if(mine.length)e.append(bidTable(mine));else e.append(el('p','cs-sub',sel.length?'None in this division yet.':'No bids awarded in this division yet.'));
  if(oth.length){const sz=OTHERSZ[tab]||'Other size';e.append(el('div','cs-h',DIVNAME[tab].replace(/\s*(Small|Medium)$/,'')+' '+sz+' · '+oth.length+' bid'+(oth.length===1?'':'s')));e.append(bidTable(oth))}
});
function highWhere(n){return String(n||'').replace(/^20\d\d-\d\d high at /,'').replace(/ \((.*)\)$/,' · $1')}
function compChips(r){const ch=[];
  for(const comp of (r.faces_us_at||'').split(',').filter(Boolean)){const s=el('span','cs-chip');const d=el('i','cs-dot');d.style.background=COMPC[comp]||'#999';s.append(d,document.createTextNode(COMPN[comp]||comp));ch.push(s)}
  if(r.bid)ch.push(mark(chip(bidTag(r.bid)),'teams','bid',r.key));
  if(r.other_bid)ch.push(mark(chip(r.other_bid),'teams','other_bid',r.key));
  for(const g of changeTags(r.track_note))ch.push(mark(chip(g),'teams','track_note',r.key));
  if(r.status_note)ch.push(mark(chip(r.status_note,'cs-otherchip'),'teams','status_note',r.key));
  if(r.passing)ch.push(mark(chip('May decline bid','cs-passchip'),'teams','passing',r.key));return ch}
function links(m,r,src){const L=el('div','cs-links');
  let v=null;if(src!=='last_season'){const sv=seasonVid(r.ent!=null?r.ent:entOf(r.key),r.program,r.team);if(sv)v=link(sv.url,'▶ '+sv.label)}
  if(!v){v=link(r.video,'▶ '+(vl(r.video_label)||'Video'),src,'video',r.key);if(v&&src!=='last_season'&&isLastLab(r.video_label))lastSzn(v)}if(v)L.append(v);
  for(const x of (Array.isArray(r.extra_links)?r.extra_links:[])){const a=link(x.url,x.label);if(a)L.append(a)}
  const ig=link(r.instagram,'Instagram',src,'instagram',r.key);if(ig)L.append(ig);
  if(L.childNodes.length)m.append(L)}
function rdLine(x){return f2(x.ps)+(x.ded?' (−'+f2(x.ded)+' deductions)':' (no deductions)')+(x.rank?' · '+ord(x.rank):'')}
// Score sheet in every scoresheet drop-down (Kerri, Dec 14, 2026): the stacked layout from the comp-weekend view, one row per round
// (Raw, Deductions, Performance, Event). Event = that round's performance score, and the event score on the last round.
function evtBlock(name,date,place,brk,es,rd,src,key){
  rd=JA(rd).slice();const RO={'Wild Card':0,'Prelims':1,'Round 1':1,'Day 1':1,'Semi-Finals':2,'Round 2':3,'Finals':4,'Day 2':4};
  rd.sort((a,b)=>(RO[a.round]??2)-(RO[b.round]??2));
  const L1=/^Blush\|/.test(String(key||''))||/L1 /.test(String(name||''));
  const b=el('div','cs-evt');b.append(el('div','cs-evt-name',name));
  const sub=el('div','cs-sub cs-small');sub.append(document.createTextNode([date,place?ord(place)+(brk?' (break '+brk+')':''):''].filter(Boolean).join(' · ')));if(src)mark(sub,src,'rank',key);b.append(sub);
  if(!rd.length){const sh=el('div','cs-lv-sheet');sh.append(rhtml(null,'Event score <b>'+f2(es)+'</b>'));b.append(sh);return b}
  const sh=el('div','cs-lv-sheet');const g=el('div','cs-lv-grid');
  const hd=(f,sh)=>{const x=el('span','cs-lv-hd');x.append(el('span','cs-hd-f',f),el('span','cs-hd-s',sh));return x};
  g.append(el('span'),hd('Raw','Raw'),hd('Deductions','Ded.'),hd('Performance','Perf.'),hd('Event','Event'));
  rd.forEach((x,k)=>{const raw=x.raw!=null?x.raw:(x.ps!=null?(L1?(x.ps+(x.ded||0))*0.46:(x.ps+(x.ded||0))/2):null);
    const last=k===rd.length-1;const lab=rd.length===1?'Score':x.round;lvRow(g,lab,{raw,ded:x.ded,ps:x.ps},last?es:x.ps)});
  sh.append(g);b.append(sh);return b}
function teamCard(r,x,P){
  const s=x.s;const c=el('div','cs-card'+(r.ours?' cs-ours':'')+(r.passing?' cs-pass':''));c.id=cardId('team',r.key);
  const row=el('div','cs-row');row.append(el('div','cs-rank',String(x.rank)));
  const m=el('div','cs-main');teamHead(r,m);
  const ch=compChips(r);if(s.manual.length)ch.unshift(chip('includes non-Varsity'));chips(m,ch);
  const n=el('div','cs-sub');n.append(el('span','cs-good','+'+f2(s.avg-s.lo)+' vs low'),document.createTextNode('  ·  '),el('span','cs-bad',f2(s.avg-s.hi)+' vs high'));m.append(n);
  links(m,r,'teams');
  if(s.ev.length||s.manual.length){const d=el('details','cs-detail');d.append(sheetSum(s.n+' event'+(s.n>1?'s':'')+' this season'));
    for(const p of s.ev)d.append(evtBlock(p.event,p.date,p.rank,p.brk,p.es,p.rd||[],'results_2627',p.key));
    for(const mr of s.manual){const rd=mr.ps2!=null?[{round:'Day 1',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0},{round:'Day 2',raw:mr.raw2,ps:mr.ps2,ded:mr.ded2||0}]:[{round:'Finals',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0}];
      d.append(evtBlock((COMPN[mr.comp]||mr.comp)+' (non-Varsity)',COMPD[mr.comp]||'',mr.place,'',mr.es,rd,null,null))}
    m.append(d)}
  row.append(m);
  const sc=el('div','cs-score');sc.append(el('div','cs-big',f2(s.avg)),el('div','cs-sub','avg · '+s.n+' event'+(s.n>1?'s':'')));
  row.append(sc);c.append(row);return c;
}
function lastCard(r){
  const other=r.avg_2526!=null&&!r.same_div_2526;
  const c=el('div','cs-card cs-last'+(r.ours?' cs-ours':'')+(other?' cs-other':'')+(r.passing?' cs-pass':''));c.id=cardId('team',r.key);
  const row=el('div','cs-row');row.append(el('div','cs-rank','·'));
  const m=el('div','cs-main');teamHead(r,m);
  const ch=compChips(r);if(other&&!ch.some(c=>c.textContent==='Division Change'))ch.unshift(mark(chip('Division Change'),'teams','div_2526',r.key));{const t=noRecTag(r,r.tab);if(t)ch.push(t)}chips(m,ch);
  if(r.high_2526!=null){const n=el('div','cs-sub');n.append(document.createTextNode('2025-26 high '),val('span',null,f2(r.high_2526),'teams','high_2526',r.key),document.createTextNode(' · low '),val('span',null,f2(r.low_2526),'teams','low_2526',r.key));m.append(n)}
  links(m,r,'teams');row.append(m);
  const sc=el('div','cs-score');
  if(r.avg_2526!=null)sc.append(val('div','cs-big',f2(r.avg_2526),'teams','avg_2526',r.key),val('div','cs-sub','2025-26 avg · '+r.n_2526+' events','teams','n_2526',r.key));
  else sc.append(el('div','cs-sub','no scores'));
  row.append(sc);c.append(row);return c;
}
// competitions
function seasonSel(sec){const r=sec.querySelector('.cs-season-rb input:checked');return r?r.value:'2627'}
function drawComp(e){
  const tab=e.dataset.tab;if(!status(e,['competitions','bids','bidfield','bidinfo','lastcomp','lastbids']))return;
  const sec=e.closest('.cs-team');const comp=compOf(sec);
  const mode=(sec.querySelector('.cs-mode button[aria-pressed="true"]')||{dataset:{mode:'division'}}).dataset.mode;
  const yr=seasonSel(sec);
  {const bt=sec.querySelector('.cs-btype');const LVr=liveFor(tab,comp);if(bt)bt.hidden=mode!=='bid'||comp==='SUPER6'||!!raceFor(tab,comp)||!!(LVr&&LVr.bids&&LVr.bids.race)}
  e.replaceChildren();
  if(yr==='2526'){lastCompView(e,tab,comp,mode,sec);return}
  {const LV=liveFor(tab,comp);if(LV&&liveView(e,tab,mode,sec,LV))return}
  const L=compList(tab,comp);
  if(!L.length){e.append(el('div','cs-soon','Team list coming soon.'));return}
  if(comp==='SUPER6'){tsnView(e,tab,mode,L);return}
  if(mode==='division'){
    infoRow(e,el('p',null,'Teams on the shared team list, in order of their 2026-27 average event score (for '+tab+', non-Varsity scores count until it has a Varsity score). Teams with no 2026-27 score yet follow, in order of their 2025-26 average. Amber cards may decline bids.'));
    // ASCS Champs runs these divisions without size splits, so the whole division is ranked together
    const groups=comp==='CHAMPS'?[['',x=>true]]:[['',x=>x.r.in_division],['Size unknown',x=>!x.r.in_division&&x.r.size==='Unknown'],['Other size (not our division)',x=>!x.r.in_division&&x.r.size!=='Unknown']];
    for(const [h,f] of groups){const G=L.filter(f);if(!G.length)continue;if(h)e.append(el('div','cs-h',h+' · '+G.length));
      let k=0,shown=false;
      for(const x of G){if(x.a==null&&!shown){shown=true;e.append(el('div','cs-sub cs-subh','No 2026-27 score yet · 2025-26 average shown'))}
        e.append(compCard(x,x.a!=null?++k:null,!h));if(x.r.ours&&x.a!=null)pinUs(e,tab,ord(k)+' of '+G.filter(y=>y.a!=null).length,f2(x.a),'2026-27 avg')}}
  }else{const R=raceFor(tab,comp);const A=R?(R.awarded||[]).filter(a=>tab==='Y2K'?/youth/i.test(a.tier):!/youth/i.test(a.tier)):[];
    if(R&&A.length)raceAwarded(e,tab,comp,Object.assign({},R,{awarded:A}));else if(R)raceView(e,tab,comp,R,null);else bidView(e,tab,comp,sec)}
}
dash.draw('comp',drawComp);
function compEvent(ent,comp,tab){const P=dash.data('results_2627');if(P.status!=='ok'||!COMPD[comp]||ent==null)return null;
  let b=null;for(const p of P.data)if(String(p.ent)===String(ent)&&(!tab||p.tab===tab)&&p.date===COMPD[comp]&&safeUrl(p.video)&&(b==null||(p.best_ps||0)>(b.best_ps||0)))b=p;return b}
function evScores(ent){const P=dash.data('results_2627');if(P.status!=='ok'||ent==null)return [];
  const seen={};return P.data.filter(p=>String(p.ent)===String(ent)&&p.es!=null&&!seen[p.event]&&(seen[p.event]=1))}
function compList(tab,comp){
  const C=dash.data('competitions').data.filter(r=>r.tab===tab&&r.comp===comp);
  return C.map(r=>{let a=r.avg_2627,n=r.n_2627,man=false;
    if(r.ours&&!n){const m=manualFor(tab);if(m.length){a=m.reduce((s,x)=>s+x.es,0)/m.length;n=m.length;man=true}}
    return {r,a,n,man}}).sort((x,y)=>((y.a!=null)-(x.a!=null))||((y.a||0)-(x.a||0))||((y.r.avg_2526!=null)-(x.r.avg_2526!=null))||((y.r.avg_2526||0)-(x.r.avg_2526||0)));
}
// a team's 2026-27 events behind the scoresheet icon; once the competition has happened, only that competition's scores
function seasonSheet(ent,program,team,comp){const ot=ourTab(program,team);let ev=evScores(ent);let man=ot?manualFor(ot):[];
  if(ev.length)man=man.filter(m=>m.comp===comp);
  if(comp&&compDone(ent,comp,ot)){ev=ev.filter(p=>p.date===COMPD[comp]);man=man.filter(m=>m.comp===comp)}
  const n=ev.length+man.length;if(!n)return null;
  const d=el('details','cs-detail');d.append(sheetSum(n+' event'+(n>1?'s':'')+(comp&&compDone(ent,comp,ot)?' at this competition':' this season')));
  for(const p of ev)d.append(evtBlock(p.event,p.date,p.rank,p.brk,p.es,p.rd||[],'results_2627',p.key));
  for(const mr of man){const rd=mr.ps2!=null?[{round:'Day 1',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0},{round:'Day 2',raw:mr.raw2,ps:mr.ps2,ded:mr.ded2||0}]:[{round:'Finals',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0}];
    d.append(evtBlock((COMPN[mr.comp]||mr.comp)+' (non-Varsity)',COMPD[mr.comp]||'',mr.place,'',mr.es,rd,null,null))}
  return d}
// tag for a team with no 2025-26 record in this division: a new team, or one whose program had a different team here last season
function noRecTag(r,tab){if(r.avg_2526!=null||r.ours)return null;const LS=dash.data('last_season');if(LS.status!=='ok')return null;
  const pn=String(r.program||'').toLowerCase().replace(/[^a-z0-9]/g,'');const sib=LS.data.some(x=>x.tab===tab&&x.same_division&&String(x.program||'').toLowerCase().replace(/[^a-z0-9]/g,'')===pn);
  return chip(sib?'No 2025-26 record':'New team','cs-unseenchip')}
function compCard(x,rank,main){
  const r=x.r;const c=el('div','cs-card'+(r.ours?' cs-ours':'')+(main?'':' cs-other')+(r.passing?' cs-pass':''));const row=el('div','cs-row');
  row.append(el('div','cs-rank',rank?String(rank):'·'));const m=el('div','cs-main');
  m.append(nameEl(r.program+' · '+r.team,r.ent));
  if(r.note)m.append(val('div','cs-sub',r.note,'competitions','note',r.key));
  const ch=[];if(x.man)ch.push(chip('includes non-Varsity'));
  if(r.holds)ch.push(mark(chip(bidTag(r.bid||r.holds)),'competitions','bid',r.key));
  if(r.passing)ch.push(mark(chip('May decline bid','cs-passchip'),'competitions','passing',r.key));
  if(x.a==null){const t=noRecTag(r,r.tab);if(t)ch.push(t)}
  chips(m,ch);
  const ot=ourTab(r.program,r.team);const ce=compDone(r.ent,r.comp,ot);
  if(ce){const L=evLinks(ce.video,seasonVid(r.ent,r.program,r.team));const ig=link(r.instagram,'Instagram','competitions','instagram',r.key);if(ig)L.append(ig);m.append(L)}
  else links(m,r,'competitions');
  {const sh=seasonSheet(r.ent,r.program,r.team,r.comp);if(sh)m.append(sh)}
  row.append(m);const s=el('div','cs-score');
  if(x.a!=null)s.append(el('div','cs-big',f2(x.a)),el('div','cs-sub','avg · '+x.n+' event'+(x.n===1?'':'s')));
  else if(r.avg_2526!=null)s.append(val('div','cs-big cs-dim',f2(r.avg_2526),'competitions','avg_2526',r.key),el('div','cs-sub','2025-26 avg'+(r.n_2526?' · '+r.n_2526+' event'+(r.n_2526===1?'':'s'):'')));
  else s.append(el('div','cs-sub','no scores'));
  if(Array.isArray(r.times)&&r.times.length){const t=el('div','cs-ctimes');for(const [d,h] of r.times)t.append(el('span',null,d),el('span',null,h));s.append(t)}
  row.append(s);c.append(row);return c;
}
// TSN Super Six: non-Varsity, no posted scores, bids are judges' choice Wild Cards
function tsnView(e,tab,mode,L){
  const youth=tab==='Y2K';
  if(mode==='division'){
    infoRow(e,el('p',null,'Teams in '+tab+'’s division on the TSN schedule (as of Dec 9, 2026; the schedule is likely to change). TSN does not split this division by size and does not post scores. Teams are listed by 2026-27 average event score; teams with no 2026-27 score follow with their 2025-26 average. On Sunday, teams go again in order of Saturday’s score, highest last. Times are Pacific.'));
    let k=0,shown=false;
    for(const x of L){if(x.a==null&&!shown){shown=true;e.append(el('div','cs-sub cs-subh','No 2026-27 score yet · 2025-26 average shown'))}
      e.append(compCard(x,x.a!=null?++k:null,true));if(x.r.ours&&x.a!=null&&L.length>1)pinUs(e,tab,ord(k)+' of '+L.filter(y=>y.a!=null).length,f2(x.a),'2026-27 avg')}
    if(L.length===1)e.append(el('p','cs-sub cs-subh','No other teams in this division on the schedule yet.'));
    return}
  const c=el('div','cs-card cs-tsnbid');
  const top=el('div','cs-bt-top');top.append(el('span','cs-big',youth?'2':'5'),el('span','cs-h0',youth?'Youth Summit Wild Cards':'Summit Wild Cards'));c.append(top);
  c.append(el('p','cs-sub','Judges’ choice across the whole event, not by score, so there are no bid lines or chances.'));
  c.append(el('p','cs-sub','A program needs at least 50% of its athletes registered at the event to be eligible.'));
  const w=el('p','cs-tsnwhen');w.append(el('b',null,'When to expect: '),document.createTextNode('TBA'));c.append(w);
  e.append(c);
  e.append(el('div','cs-h','Bids awarded at TSN Super Six'));
  e.append(el('p','cs-sub cs-subh','None posted yet.'));
  const held=L.filter(x=>x.r.holds);
  e.append(el('div','cs-h','In '+tab+'’s division · '+L.length+(L.length===1?' team':' teams')));
  for(const x of L)e.append(compCard(x,null,true));
  if(held.length)e.append(el('p','cs-sub cs-subh',held.map(x=>x.r.team).join(', ')+(held.length===1?' already holds':' already hold')+' a bid, which a Wild Card would not improve.'));
}
const BRANK={'Wild Card':1,'At-Large':2,'Partial-Paid':3,'Partial Paid':3,'Full Paid':4,'Paid':4};
function words0(p){if(p<0.005)return 'under 1 in 100';if(p>0.995)return 'nearly certain';if(p>=0.5){const k=Math.round(p*10);return k>=10?'nearly certain':'about '+k+' in 10'}const n=Math.round(1/p);return n<=1?'nearly certain':'about 1 in '+n}
function words(p){if(p==null)return '—';return words0(p)+' ('+(p<0.01?'under 1%':(p>0.99?'over 99%':Math.round(p*100)+'%'))+')'}
function btSel(sec){return (sec.querySelector('.cs-btype button[aria-pressed="true"]')||{dataset:{bt:'all'}}).dataset.bt}
function bidView(e,tab,comp,sec){
  const info=dash.data('bidinfo').data.filter(b=>b.tab===tab&&b.comp===comp);const F=dash.data('bidfield').data.filter(b=>b.tab===tab&&b.comp===comp);
  const P=dash.data('bids').data.filter(b=>b.tab===tab&&b.comp===comp);
  const BLd=dash.data('bidlines');const BL=BLd.status==='ok'?BLd.data.filter(b=>b.tab===tab&&b.comp===comp):[];
  const sel=btSel(sec);
  const types=info.filter(b=>sel==='all'||(sel==='paid'?b.rank>=3:b.bid==='At-Large'));
  if(!info.length){e.append(el('div','cs-soon','No bids at this event.'));return}
  const minRank=Math.min(...types.map(t=>t.rank));
  const elig=F.filter(f=>(BRANK[f.holds]||0)<minRank);const held=F.filter(f=>f.holds&&(BRANK[f.holds]||0)>=minRank);
  bidWeights(F);
  // one small box per bid type: how many, the bid line with our gap, our chance
  const sum=el('div','cs-bidsum');
  for(const t of types){const pr=P.find(p=>p.bid===t.bid);const bl=BL.find(x=>x.bid===t.bid);
    const c=el('div','cs-card cs-bidtile');const top=el('div','cs-bt-top');top.append(val('span','cs-big',String(t.available),'bidinfo','available',t.key),val('span','cs-h0',t.bid,'bidinfo','bid',t.key));c.append(top);
    const ln=el('div','cs-sub cs-bt-line');
    if(bl&&bl.line!=null){ln.append(document.createTextNode('Line '),val('b',null,f2(bl.line),'bidlines','line',bl.key));if(bl.gap!=null){ln.append(document.createTextNode(' · '+tab+' '));ln.append(val('b',bl.gap>=0?'cs-good':'cs-bad',(bl.gap>=0?'+':'−')+f2(Math.abs(bl.gap)),'bidlines','gap',bl.key))}}
    else ln.append(document.createTextNode('No line yet'));
    c.append(ln);
    c.append(pr?(pr.status==='ok'?mark(el('div','cs-bt-odds',words0(pr.prob)),'bids','prob',pr.key):mark(el('div','cs-sub',pr.status==='not split out'?'Counted in At-Large':'—'),'bids','status',pr.key)):el('div','cs-sub','—'));
    sum.append(c)}
  e.append(sum);
  const anyb=P.find(p=>p.bid==='Any bid');
  if(anyb&&types.length>1){const tot=info.reduce((s,b)=>s+(parseInt(b.available,10)||0),0);const r=el('div','cs-bt-any');r.append(el('span','cs-h0','Any bid'+(tot?' · '+tot:'')));r.append(anyb.status==='ok'?mark(el('span','cs-bt-odds',words0(anyb.prob)),'bids','prob',anyb.key):el('span','cs-sub','—'));e.append(r)}
  const hrow=el('div','cs-ov-hrow');hrow.append(el('div','cs-h','Competing · '+elig.length+' teams'));
  const d=el('details','cs-info cs-ov-info');const sm=el('summary');sm.setAttribute('aria-label','How this works');
  const w=el('div','cs-ipop');d.append(sm,w);w.append(mark(el('p',null,info[0].scope),'bidinfo','scope',info[0].key),el('p',null,'Each box: the number of bids available; the bid line, the lowest score that would win that bid today if every team here scored its 2026-27 Varsity average (teams with no 2026-27 score left out); how far '+tab+'’s average is above (+) or below (−) that line'+((BL[0]&&/non-Varsity/.test(BL[0].our_src||''))?' (from TSN, a non-Varsity event, until '+tab+' has a Varsity score)':'')+'; and how often '+tab+' won that bid in 10,000 simulated competitions built from 2026-27 scores only'+(P[0]&&P[0].confidence?' ('+P[0].confidence.toLowerCase()+' confidence)':'')+'.'),
    el('p',null,'Teams are listed by season average. Grey numbers are last season’s, for teams with no 2026-27 score yet. A team that already holds a bid can only compete for a better one. Amber cards may decline bids; they stay in the list and are left out of the chances.'));
  if(tab==='Blush')w.append(el('p',null,'Blush is in Level 1, which uses a 46-point raw score. Varsity converts every level to the same 100-point performance score, so the scores here compare directly. Bids at Champs rotate by level, so Blush competes with the other L1 teams for the L1 spot.'));
  hrow.append(d);e.append(hrow);
  const sortF=(a,b)=>((b.__w.cur)-(a.__w.cur))||((b.__w.v!=null)-(a.__w.v!=null))||((b.__w.v||0)-(a.__w.v||0));
  const ES=elig.sort(sortF);ES.forEach((f,k)=>e.append(bidCard(f,tab,false,k+1)));
  {const k=ES.findIndex(f=>f.ours);if(k>=0)pinUs(e,tab,ord(k+1)+' of '+ES.length,f2(ES[k].__w.v),ES[k].__w.lab)}
  const hd=el('details','cs-sec cs-heldsec');hd.append(el('summary','cs-h','Already received '+(sel==='all'?'a bid':'this bid or better')+' · '+held.length));
  if(!held.length)hd.append(el('p','cs-sub','None of the teams here hold a bid yet.'));
  for(const f of held.sort(sortF))hd.append(bidCard(f,tab,true));e.append(hd);
}
// weighted season average for each bid competitor: this season first; last season (grey) when no 2026-27 score
function bidWeights(F){
  const cur=F.map(f=>{const our=ourTab(f.program,f.team);let a=f.avg_2627,n=f.n_2627,man=false;if(our&&!n){const mm=manualFor(our);if(mm.length){a=mm.reduce((s,x)=>s+x.es,0)/mm.length;n=mm.length;man=true}}if(a==null&&!n&&f.tsn_2627!=null){a=f.tsn_2627;n=1;man=true}return {f,a,n,man}});
  const ca=cur.filter(x=>x.a!=null);const m1=ca.length?ca.reduce((s,x)=>s+x.a,0)/ca.length:0;
  const la=F.filter(f=>f.avg_2526!=null);const m2=la.length?la.reduce((s,f)=>s+f.avg_2526,0)/la.length:0;
  for(const x of cur){const f=x.f;
    if(x.a!=null)f.__w={v:wscore(x.a,x.n,m1),a:x.a,cur:1,lab:'avg · '+x.n+' event'+(x.n===1?'':'s')+(x.man?' (non-Varsity)':'')};
    else if(f.avg_2526!=null)f.__w={v:wscore(f.avg_2526,f.n_2526,m2),a:f.avg_2526,cur:0,lab:'2025-26 avg · '+(f.n_2526||0)+' event'+(f.n_2526===1?'':'s')};
    else f.__w={v:null,cur:0,lab:''}}
}
function infoAt(e,p){const row=e.querySelector('.cs-anyrow');const d=el('details','cs-info cs-ov-info');const s=el('summary');s.setAttribute('aria-label','About these numbers');d.append(s,p);(row||e).append(d)}
function bidHigh(f){
  if(f.high_2627!=null)return {v:f.high_2627,cur:1,lab:'2026-27 high'};
  const our=/San Marcos/.test(f.program)&&TABS.includes(f.team)?f.team:null;
  if(our){const mm=manualFor(our);if(mm.length)return {v:Math.max(...mm.map(x=>Math.max(x.ps1||0,x.ps2||0))),cur:1,lab:'2026-27 high (non-Varsity)'}}
  if(f.tsn_2627!=null)return {v:f.tsn_2627,cur:1,lab:'TSN, Nov 21 (non-Varsity)'};
  if(f.high_2526!=null)return {v:f.high_2526,cur:0,lab:f.high_note||'2025-26 high'};
  return {v:null,cur:0,lab:''};
}
function bidCard(f,tab,isHeld,rank){
  const c=el('div','cs-card cs-slim'+(f.ours?' cs-ours':'')+(f.passing?' cs-pass':'')+(isHeld?' cs-held':''));const row=el('div','cs-row');
  if(rank)row.append(el('div','cs-rank',String(rank)));
  const m=el('div','cs-main');
  m.append(nameEl(f.program+(f.team?' · '+f.team:''),f.ent));
  m.append(val('div','cs-sub cs-small',f.division||f.group,'bidfield','division',f.key));
  const ch=[];if(f.holds)ch.push(mark(chip(bidTag(f.holds)),'bidfield','holds_detail',f.key));
  if(f.passing)ch.push(mark(chip('May decline bid','cs-passchip'),'bidfield','passing',f.key));
  if(f.__w&&f.__w.v==null){const C=dash.data('competitions');const inDiv=C.status==='ok'&&C.data.some(x=>x.tab===tab&&String(x.ent)===String(f.ent)&&x.in_division);if(inDiv){const t=noRecTag({program:f.program,avg_2526:null},tab);if(t)ch.push(t)}}
  chips(m,ch);
  const evs=evScores(f.ent);
  if(evs.length){const d=el('div','cs-sub cs-small cs-compsc');evs.forEach((p,i)=>{if(i)d.append(document.createTextNode(' · '));d.append(document.createTextNode(shortName(p.event)+' ('+shortDate(p.date)+') '),val('span',null,f2(p.es),'results_2627','es',p.key))});m.append(d)}
  const ot=ourTab(f.program,f.team);const ce=compDone(f.ent,f.comp,ot);
  let bv=null;
  if(ce)m.append(evLinks(ce.video,seasonVid(f.ent,f.program,f.team)));
  else{const sv=seasonVid(f.ent,f.program,f.team);
    if(sv)bv=link(sv.url,'▶ '+sv.label);
    else if(f.high_2627!=null&&safeUrl(f.high_video))bv=link(f.high_video,'▶ 2026-27 high','bidfield','high_video',f.key);
    else if(safeUrl(f.tsn_video))bv=link(f.tsn_video,'▶ TSN · Nov 21','bidfield','tsn_video',f.key);
    else if(safeUrl(f.high_video)){bv=link(f.high_video,'▶ '+vl(highWhere(f.high_note)||'2025-26 high'),'bidfield','high_video',f.key);if(!f.high_note||isLastLab(f.high_note))lastSzn(bv)}}
  if(bv){const L=el('div','cs-links');L.append(bv);m.append(L)}
  {const sh=seasonSheet(f.ent,f.program,f.team,f.comp);if(sh)m.append(sh)}
  row.append(m);const s=el('div','cs-score');
  const h=f.__w||{v:null};
  if(h.v!=null)s.append(el('div','cs-big'+(h.cur?'':' cs-dim'),f2(h.v)),el('div','cs-sub',h.lab));
  else s.append(el('div','cs-sub','no scores found'));
  row.append(s);c.append(row);return c;
}
const LASTN={CHAMPS:['ASCS Champs Grand Nationals','Dec 20-21, 2025'],NCA:['NCA All-Star National Championship','Feb 27-Mar 1, 2026'],SPIRIT:['Spirit Sports Grand Nationals','Jan 30-Feb 1, 2026'],ALOHA:['Aloha Grand Nationals (Phoenix)','Mar 6-8, 2026'],USA:['USA All Star Super Nationals','Mar 13-15, 2026'],UCA:['UCA & UDA All Star Nationals','Mar 13-15, 2026']};
const BIDREV={CHAMPS:'Dec 22, 2025',NCA:'Mar 2, 2026',SPIRIT:'Feb 2, 2026',ALOHA:'Mar 9, 2026',USA:'Mar 16, 2026',UCA:'Mar 16, 2026'};
function lastCompView(e,tab,comp,mode,sec){
  const R=dash.data('lastcomp').data.filter(r=>r.tab===tab&&r.comp===comp);const B=dash.data('lastbids').data.filter(r=>r.tab===tab&&r.comp===comp);
  if(!LASTN[comp]){e.append(el('div','cs-soon','This is a non-Varsity competition, so last season’s results aren’t on Varsity TV.'));return}
  if(mode==='division'){
    infoRow(e,el('p',null,'How '+DIVNAME[tab].replace(/ (Small|Medium)$/,'')+' finished at this competition last season, ranked by event score across the whole division as the event ran it (break placements shown). If the event did not split the division by size, every team in it is ranked together whatever its size; if it did, only our size’s division is ranked and the other divisions are listed below it. Teams are listed under the names they used then; tap a name for the team’s full history.'));
    const BASED={Y2K:'L2 Youth - Flex',J3:'L3 Junior',JSlay:'L4 Junior - Flex',C3:'L3 Senior Coed',Blush:'L1 Junior'}[tab];const OURSZ={Y2K:'Small',J3:'Small',JSlay:'Medium',C3:'Small',Blush:'Small'}[tab];
    const nob=d=>String(d||'').trim().replace(/\s*-\s*[A-D]$/,'');const dsize=d=>(nob(d).match(/(Small|Medium|Large|XSmall)$/)||[])[1]||null;const dbase=d=>nob(d).replace(/\s*-\s*(Small|Medium|Large|XSmall)$/,'');
    // the division as the event ran it: if the event did not split it by size, every team in it is ranked together
    const isMain=r=>!!r.ours||(dbase(r.division)===BASED&&(!dsize(r.division)||dsize(r.division)===OURSZ));
    const others={};for(const r of R)if(!isMain(r)){const k=nob(r.division)||'Other';(others[k]=others[k]||[]).push(r)}
    const groups=[['',R.filter(isMain)],...Object.keys(others).sort().map(k=>[k+' · a separate division at this event',others[k]])];
    if(!groups[0][1].length)e.append(el('p','cs-sub','No '+DIVNAME[tab].replace(/ (Small|Medium)$/,'')+' teams competed at '+LASTN[comp][0]+' ('+LASTN[comp][1]+') last season.'));
    for(const [h,G0] of groups){const G=G0.slice().sort((a,b)=>(b.es||0)-(a.es||0));if(!G.length)continue;if(h)e.append(el('div','cs-h',h+' · '+G.length));
      G.forEach((r,k)=>{const c=el('div','cs-card'+(r.ours?' cs-ours':'')+(h?' cs-other':''));const row=el('div','cs-row');row.append(el('div','cs-rank',String(k+1)));
        const m=el('div','cs-main');m.append(nameEl(r.program+' · '+r.team,r.ent));m.append(el('div','cs-sub',(r.size==='Unknown'?'size unknown':r.size)+' · '+(r.division||'')));m.append(val('div','cs-sub','Placed '+(r.place_text||ord(r.place)),'lastcomp','place_text',r.key));
        const ch=[];if(r.own_div&&r.ours)ch.push(chip('Division Change'));if(r.bid)ch.push(mark(chip('Won '+r.bid+' bid','cs-bidchip'),'lastcomp','bid',r.key));chips(m,ch);
        m.append(evLinks(r.video,lastVid(r.ent),'lastcomp','video',r.key));
        const d=el('details','cs-detail');d.append(sheetSum('Scores'));d.append(evtBlock(LASTN[comp][0],LASTN[comp][1],r.place,r.brk,r.es,r.rd||[],'lastcomp',r.key));m.append(d);
        row.append(m);const s=el('div','cs-score');s.append(val('div','cs-big',f2(r.es),'lastcomp','es',r.key),el('div','cs-sub','event score'));row.append(s);c.append(row);e.append(c)})}
  }else{
    const sel=btSel(sec);
    const W=B.filter(b=>sel==='all'||(sel==='paid'?BRANK[b.bid]>=3:b.bid==='At-Large')).sort((a,b)=>(BRANK[b.bid]-BRANK[a.bid])||(b.same_div-a.same_div)||a.program.localeCompare(b.program));
    infoRow(e,el('p',null,(tab==='Y2K'?'D1 Youth Summit':'Summit')+' bids awarded at this competition last season, from CheerTheory’s The '+(tab==='Y2K'?'Youth ':'')+'Summit 2026 awarded-bid list (bids revealed '+(BIDREV[comp]||'')+'), matched to Varsity TV results to show each winner’s event score and video. Paid bids are listed as Full Paid. Teams from our division are outlined.'));
    e.append(el('div','cs-h','Bid winners · '+W.length));
    if(!W.length)e.append(el('p','cs-sub','No bids of this type were awarded there.'));
    for(const b of W){const c=el('div','cs-card cs-slim'+(b.same_div?' cs-ours':''));const row=el('div','cs-row');const m=el('div','cs-main');
      m.append(nameEl(b.program+' · '+b.team,b.ent));m.append(val('div','cs-sub cs-small',b.division,'lastbids','division',b.key));
      m.append(evLinks(b.video,lastVid(b.ent),'lastbids','video',b.key));
      row.append(m);const s=el('div','cs-score');s.append(val('div','cs-bidtype',b.bid,'lastbids','bid',b.key));
      if(b.es!=null)s.append(el('div','cs-sub cs-small cs-compsc','event score'),val('div','cs-sub cs-small cs-compsc',f2(b.es),'lastbids','es',b.key));
      row.append(s);c.append(row);e.append(c)}
  }
}
// team pop-up
function passReason(id){for(const ds of ['bidfield','teams','competitions','last_season']){const d=dash.data(ds);if(d.status!=='ok')continue;const r=d.data.find(x=>x.passing&&String(x.ent!=null?x.ent:entOf(x.key))===String(id));if(r)return r.passing}return ''}
dash.draw('profile',e=>{
  const id=(pid&&pid.value)||'';e.replaceChildren();if(!id)return;
  if(id.startsWith('live:')){liveCard(e,id);return}
  const PR=dash.data('profiles');if(PR.status!=='ok'){e.append(el('p','cs-sub','—'));return}
  const p=PR.data.find(x=>String(x.key)===String(id));
  if(!p){e.append(el('p','cs-sub','No scores are loaded for this team yet.'));return}
  const seasons=JA(p.seasons);if(!seasons.length){e.append(el('p','cs-sub','No scores are loaded for this team yet.'));return}
  const first=seasons[0];
  const T=dash.data('teams'),LS=dash.data('last_season');
  const trow=(T.status==='ok'?T.data:[]).find(r=>entOf(r.key)===String(id));const lrow=(LS.status==='ok'?LS.data:[]).find(r=>String(r.ent)===String(id));
  // current name, and the names it went by last season (a renamed team, or one listed under two names)
  const s26=seasons.find(x=>x.season==='2026-27'),s25=seasons.find(x=>x.season==='2025-26');
  const curName=(s26&&s26.team)||(trow&&trow.team)||first.team;
  const nk=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const oldNames=[];for(const x of [lrow&&lrow.team,s25&&s25.team,...(((lrow&&lrow.note)||'').match(/also listed as ([^;]+)/i)||[,''])[1].split(/\s*,\s*/)])if(x&&!oldNames.some(y=>nk(y)===nk(x)))oldNames.push(String(x).trim());
  const renamed=oldNames.length&&!oldNames.some(x=>nk(x)===nk(curName));
  e.append(el('h2','cs-modal-h',first.program+' · '+curName));
  if(p.partial)e.append(el('p','cs-pnote','This team is outside our four divisions, so its card shows 2026-27 Varsity scores (all levels), bids held this season, and its 2025-26 high and bids at our competitions.'));
  {const pr=p.passing||passReason(id);if(pr){const c=el('div','cs-chips');c.append(chip('May decline bid','cs-passchip'));e.append(c,el('p','cs-pnote',pr))}}
  {const L=el('div','cs-links');const ig=link((trow&&trow.instagram)||(lrow&&lrow.instagram),'Instagram');if(ig)L.append(ig);for(const x of (trow&&Array.isArray(trow.extra_links)?trow.extra_links:[])){const a=link(x.url,x.label);if(a)L.append(a)}if(L.childNodes.length)e.append(L)}
  for(const sn of ['2026-27','2025-26']){
    const s0=seasons.find(x=>x.season===sn);const box=el('section','cs-pseason'+(sn==='2025-26'?' cs-plast':''));box.append(el('div','cs-h',sn==='2026-27'?'This season · 2026-27':'Last season · 2025-26'));
    if(sn==='2026-27'&&renamed){const c=el('div','cs-chips');c.append(chip('Name Change'));box.append(c,el('p','cs-pnote','Now '+curName+'; last season '+oldNames.join(' / ')+'.'))}
    if(sn==='2026-27'&&trow&&/moved from D2 to D1/i.test(trow.track_note||'')){const c=el('div','cs-chips');c.append(chip('Moved D2 to D1'));box.append(c,el('p','cs-pnote','D2 last season; D1 this season.'))}
    const s=s0?Object.assign({},s0,{nationals:JA(s0.nationals),bids:JA(s0.bids),yearend:JA(s0.yearend)}):null;
    if(!s&&sn==='2025-26'&&p.partial){box.append(el('p','cs-pnote','No 2025-26 score loaded for this team at the nationals and bid events checked.'));e.append(box);continue}
    if(!s&&sn==='2025-26'){const tab=trow?trow.tab:(lrow?lrow.tab:null);const prog=(trow||lrow||first).program;const pn=String(prog||'').toLowerCase().replace(/[^a-z0-9]/g,'');
      const sib=(LS.status==='ok'?LS.data:[]).filter(r=>r.tab===tab&&r.same_division&&String(r.program||'').toLowerCase().replace(/[^a-z0-9]/g,'')===pn&&String(r.ent)!==String(id));
      box.append(el('p','cs-pnote',sib.length?'This team has no 2025-26 scores loaded. The program’s team in this division last season: '+sib.map(r=>r.team).join(', ')+'.':(prog+' did not have a team in this division last season.')));e.append(box);continue}
    if(!s){box.append(el('p','cs-sub','No Varsity scores loaded for this season.'));const ot=ourTab(first.program,first.team);const mv=(ot&&manVid(ot))||nvVid(first.program,first.team);const a=mv&&link(mv.url,'▶ '+mv.label+' (non-Varsity)');if(a){const L=el('div','cs-links');L.append(a);box.append(L)}e.append(box);continue}
    const kv=el('dl','cs-kv');const add=(k,v)=>kv.append(el('dt',null,k),el('dd',null,v));
    add('Program',s.program);add('Team',sn==='2025-26'&&oldNames.length?oldNames.join(' / '):s.team);add('Division',s.division||'—');
    add('Season average',s.avg!=null?f2(s.avg)+' ('+s.n+' event'+(s.n===1?'':'s')+')':'—');
    add('Season high',s.high!=null?f2(s.high)+' · '+shortName(s.high_event)+', '+s.high_date:'—');
    box.append(kv);
    if(sn==='2026-27'){const sv=seasonVid(id,s.program,s.team);const a=sv&&link(sv.url,'▶ '+sv.label);if(a){const L=el('div','cs-links');L.append(a);box.append(L)}}
    box.append(el('div','cs-h0','Nationals'));
    if(!s.nationals.length)box.append(el('p','cs-sub',sn==='2026-27'?'None yet.':'None.'));
    for(const n of s.nationals){const pt=n.place_text||(n.place!=null?ord(n.place)+(n.brk?' in Break '+n.brk:''):'placement not loaded');const dv=n.division?String(n.division).replace(/\s*-\s*[A-C]$/,'')+' · ':'';const p=el('p','cs-pline',shortName(n.event)+' ('+n.date+'): '+dv+pt+' · '+f2(n.es));box.append(p);box.append(evLinks(n.video,sn==='2026-27'?seasonVid(id,s.program,s.team):lastVid(id)))}
    box.append(el('div','cs-h0',sn==='2026-27'?'Bids held':'Bids awarded'));
    const bl=[...(s.bids||[])];if(sn==='2026-27'&&trow&&trow.bid){const q=String(trow.bid).split(' · ');const nb=x=>String(x||'').toLowerCase().replace(/[^a-z]/g,'');if(!bl.some(x=>nb(x.bid)===nb(q[0])&&nb(x.where)===nb(q[1])))bl.push({bid:q[0],where:q[1]||'',date:q[2]||''})}
    if(!bl.length)box.append(el('p','cs-sub',sn==='2026-27'?'None yet.':'None listed.'));
    for(const b of bl)box.append(el('p','cs-pline',b.bid+' · '+b.where+' · '+b.date));
    {const rg=JA(s.regional);if(rg.length){box.append(el('div','cs-h0','Regional Summit bids'));for(const b of rg)box.append(el('p','cs-pline',b.bid+' · '+shortName(b.where)+' · '+b.date));box.append(el('p','cs-pnote','Not counted as Summit or Youth Summit bids.'))}}
    if(sn==='2026-27'){if(s.note)box.append(el('p','cs-pnote',s.note));e.append(box);continue}
    box.append(el('div','cs-h0','Year-end event'));
    if(!s.yearend.length)box.append(el('p','cs-sub','Did not compete at The Summit or Youth Summit.'));
    for(const y of s.yearend){
      box.append(el('p','cs-pline',shortName(y.event)+' ('+y.date+')'+(y.place_text?' · '+y.place_text:'')));
      for(const r of JA(y.rounds))box.append(el('p','cs-pline cs-indent',r.round+': '+(r.rank?ord(r.rank)+' · ':'')+f2(r.ps)+(r.ded?' (−'+f2(r.ded)+')':'')));
      const yv=link(y.video,'▶ Watch Video');if(yv){const L=el('div','cs-links cs-indent');L.append(yv);box.append(L)}}
    if(s.note)box.append(el('p','cs-pnote',s.note));
    e.append(box);
  }
  e.append(el('p','cs-sub','Season average uses Varsity event scores; season high is the best single performance score. Bids from CheerTheory’s awarded-bid lists.'));
});
// our season
dash.draw('season',e=>{
  const tab=e.dataset.tab;if(!status(e,['season','teams','results_2627']))return;
  const S=dash.data('season').data.filter(r=>r.tab===tab);const man=manualFor(tab);
  const us=dash.data('teams').data.find(r=>r.tab===tab&&r.ours);
  const V=us?dash.data('results_2627').data.filter(p=>p.key.startsWith(us.key+'|')):[];
  e.replaceChildren();
  const evs=[...V.map(p=>({es:p.es,ps:p.best_ps,name:p.event,date:p.date,video:p.video})),...man.map(m=>({es:m.es,ps:Math.max(m.ps1,m.ps2==null?-1:m.ps2),name:COMPN[m.comp]||m.comp,date:COMPD[m.comp]||'',video:m.video}))].filter(x=>x.es!=null);
  const box=el('div','cs-callout');
  if(evs.length){const avg=evs.reduce((s,x)=>s+x.es,0)/evs.length;const hi=evs.reduce((a,b)=>b.ps>a.ps?b:a);
    const t1=el('div','cs-stat');t1.append(el('div','cs-sub','Season average'),el('div','cs-bigger',f2(avg)),el('div','cs-sub',evs.length+' event'+(evs.length>1?'s':'')+' · event scores'));
    const t2=el('div','cs-stat');t2.append(el('div','cs-sub','Highest score'),el('div','cs-bigger',f2(hi.ps)),el('div','cs-sub',hi.name+' · '+hi.date));
    const sv=seasonVid(us?entOf(us.key):null,'San Marcos',tab);const hv=sv&&link(sv.url,'▶ Watch Video'+(sv.label.indexOf(hi.date)>=0?'':' · '+sv.label));if(hv){const L=el('div','cs-links');L.append(hv);t2.append(L)}
    box.append(t1,t2)}
  else box.append(el('div','cs-sub','No scores yet this season.'));
  e.append(box);
  for(const s of S){
    const c=el('div','cs-card');c.id=cardId('season',s.key);const row=el('div','cs-row');const m=el('div','cs-main');
    const nm=el('div','cs-name');const d=el('i','cs-dot');d.style.background=s.color;const cu=safeUrl(COMPURL[s.comp]);if(cu){const L=document.createElement('a');L.href=cu;L.target='_blank';L.rel='noopener';L.className='cs-complink';L.textContent=s.name;L.addEventListener('click',ev=>ev.stopPropagation());nm.append(d,L)}else nm.append(d,document.createTextNode(s.name));m.append(nm);
    m.append(val('div','cs-sub',s.label+' · '+(s.varsity?'Varsity':'non-Varsity, manual entry')+' · '+s.bid_type,'season','label',s.key));
    const sc=el('div','cs-score');
    const mr=man.find(x=>x.comp===s.comp);
    const vr=mr?null:V.find(p=>p.date===COMPD[s.comp]);
    if(mr||vr)m.append(evLinks((mr&&mr.video)||(vr&&vr.video),seasonVid(us?entOf(us.key):null,'San Marcos',tab)));
    if(vr){
      sc.append(val('div','cs-big',f2(vr.es),'results_2627','es',vr.key));
      m.append(evtBlock(vr.event,vr.date,vr.rank,vr.brk,vr.es,vr.rd||[],'results_2627',vr.key));
    }else if(mr){
      sc.append(markId(el('div','cs-big',f2(mr.es)),'es',mr.id));
      const det=el('details','cs-detail');det.append(sheetSum('Score breakdown'));
      {const rd=mr.ps2!=null?[{round:'Day 1',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0},{round:'Day 2',raw:mr.raw2,ps:mr.ps2,ded:mr.ded2||0}]:[{round:'Finals',raw:mr.raw1,ps:mr.ps1,ded:mr.ded1||0}];
        det.append(evtBlock(s.name,s.label,mr.place,'',mr.es,rd,null,tab+'|'));
        if(mr.raw2!=null)det.append(el('div','cs-sub cs-small','Weighting: Day 1 '+Math.round(mr.w1)+'% / Day 2 '+(100-Math.round(mr.w1))+'%'))}
      m.append(det);
    }else if(s.status==='completed'&&!s.varsity){sc.append(el('div','cs-sub','Score not entered yet'))}
    else if(s.status==='completed'){sc.append(el('div','cs-sub','No Varsity score found'))}
    else sc.append(val('div','cs-sub',s.list_status==='shared'?'Team list shared':(s.varsity?'Team list coming soon':'Upcoming'),'season','list_status',s.key));
    row.append(m,sc);c.append(row);e.append(c);
  }
  e.append(el('p','cs-sub','Season average uses event scores; highest score is the best single performance score. Varsity events fill in after the Monday update; non-Varsity scores are entered separately. Until '+tab+' has a Varsity score, these count in its Full Division season average.'));
});
// 2025-26
const LCOMP={JAM:['jamfest','jamfest_es','Jamfest Cheer Super Nationals','Jan 17-18, 2026'],CS:['cheersport','cheersport_es','CHEERSPORT Nationals','Feb 13-15, 2026'],NCA:['nca','nca_es','NCA All-Star Nationals','Feb 27-Mar 1, 2026']};
function yeInfo(tab){return tab==='Y2K'?['yearend','yearend_es','The Youth Summit','Apr 23-24, 2026']:['yearend','yearend_es','The Summit','Apr 30-May 3, 2026']}
dash.draw('last',e=>{
  const tab=e.dataset.tab;if(!status(e,['last_season']))return;
  const sec=e.closest('.cs-team');const f=(sec.querySelector('.cs-lastsel')||{}).value||'ALL';
  const L=dash.data('last_season').data.filter(r=>r.tab===tab);
  e.replaceChildren();
  infoRow(e,el('p',null,'Last season’s D1 Elite teams in '+DIVNAME[tab]+'. “All comps” ranks by the 2025-26 season average of event scores (The Summit or Youth Summit included), with the highest single performance score below it. Placements note A/B/C breaks (with the overall place across the whole division) and ties; a single competition ranks by event score across the whole division (A/B breaks combined, the break placement is shown too); “All Nationals” ranks by the best event score at Jamfest, CHEERSPORT or NCA. A team keeps one card even if it was listed under two names or has been renamed since. Tags show what we know about each team this season: “Competing in …” when it has a 2026-27 score or is on a team list in another division; grey “Not seen yet this season” when it has no 2026-27 Varsity score at any level, is not on the Champs or NCA team list and is not on the Division Teams sheet (most teams have not competed yet this early); rose “Not competing this season” only once confirmed. Dashed cards were in a different division last season. Amber cards may decline bids.'));
  const C=f==='ALL'||f==='NAT'?null:(f==='YE'?yeInfo(tab):LCOMP[f]);
  let rows;
  if(f==='ALL'){const pool=L.filter(r=>r.same_division&&r.avg_2526!=null);const m=pool.length?pool.reduce((a,r)=>a+r.avg_2526,0)/pool.length:0;
    rows=L.map(r=>({r,sc:r.avg_2526,w:wscore(r.avg_2526,r.n_2526,m),lab:'season avg · '+(r.n_2526||0)+' event'+(r.n_2526===1?'':'s'),hi:r.high_ps})).sort((a,b)=>((+!!(b.r.same_division||b.r.ours))-(+!!(a.r.same_division||a.r.ours)))||((a.w==null)-(b.w==null))||((b.w||0)-(a.w||0)))}
  else if(f==='NAT')rows=L.map(r=>{const xs=['jamfest_es','cheersport_es','nca_es'].map(k=>r[k]).filter(x=>x!=null);return {r,sc:xs.length?Math.max(...xs):null,lab:'best Nationals'}}).filter(x=>x.sc!=null).sort((a,b)=>b.sc-a.sc);
  else rows=L.filter(r=>r[C[1]]!=null||r[C[0]]).map(r=>({r,sc:r[C[1]],lab:'event score'})).sort((a,b)=>(b.sc||0)-(a.sc||0));
  const gone=L.filter(r=>stOf(r)==='unseen').length;
  e.append(el('div','cs-h',(C?C[2]+' · '+C[3]:(f==='NAT'?'All Nationals · Jamfest, CHEERSPORT, NCA':'All competitions · 2025-26'))+' · '+rows.length+' teams'));
  if(f==='ALL'&&gone)e.append(el('p','cs-sub',gone+' of these teams have not been seen yet this season (grey tag). That means no 2026-27 Varsity score at any level through Dec 13, 2026 and not on the Champs or NCA team list or the Division Teams sheet. Most teams have not competed yet this early, so this does not mean they are not competing.'));
  if(!rows.length)e.append(el('p','cs-sub','No teams from this division at this competition.'));
  {const k=rows.findIndex(x=>x.r.ours);if(k>=0&&rows[k].sc!=null)pinUs(e,tab,ord(k+1)+' of '+rows.length,Number(rows[k].w!=null?rows[k].w:rows[k].sc).toFixed(2),rows[k].lab);}
  rows.forEach((x,k)=>{const r=x.r;
    const c=el('div','cs-card'+(r.ours?' cs-ours':'')+(r.same_division?'':' cs-other')+(stOf(r)==='out'?' cs-gone':'')+(r.passing?' cs-pass':''));c.id=cardId('last',r.key);const row=el('div','cs-row');
    if(C)row.append(el('div','cs-rank',String(k+1)));
    const m=el('div','cs-main');
    m.append(nameEl(r.program+' · '+r.team,r.ent));
    const sub=el('div','cs-sub');sub.append(val('span',null,r.division_2526,'last_season','division_2526',r.key),document.createTextNode(r.location?' · '+r.location:''));m.append(sub);
    if(f==='ALL'){const hi=el('div','cs-sub');hi.append(document.createTextNode('Highest: '),val('span',null,shortName(r.high_comp),'last_season','high_comp',r.key),document.createTextNode(' · '),val('span',null,r.high_date,'last_season','high_date',r.key));m.append(hi)}
    const ch=[];{const st=stOf(r);if(st==='out')ch.push(chip('Not competing this season','cs-gonechip'));else if(st==='other')ch.push(mark(chip(r.status_note||'Competing in another division this season','cs-otherchip'),'last_season','status_note',r.key));else if(st==='unseen')ch.push(chip('Not seen yet this season','cs-unseenchip'))}for(const g of changeTags(r.note))ch.push(mark(chip(g),'last_season','note',r.key));
    if(r.passing)ch.push(mark(chip('May decline bid','cs-passchip'),'last_season','passing',r.key));
    if(r.yearend_bid&&(f==='ALL'||f==='YE'))ch.push(mark(chip(String(r.yearend_bid).split(' · ')[0].replace(/^At-Large or paid.*$/,'At-Large or Paid')),'last_season','yearend_bid',r.key));chips(m,ch);
    const kv=el('dl','cs-kv');const ye=yeInfo(tab);
    const items=f==='ALL'?[LCOMP.JAM,LCOMP.CS,LCOMP.NCA,ye]:(f==='NAT'?[LCOMP.JAM,LCOMP.CS,LCOMP.NCA]:[C]);
    for(const it of items){if(!r[it[0]])continue;kv.append(el('dt',null,it[2].replace(' Cheer Super Nationals','').replace(' All-Star Nationals','').replace(' Nationals','')),val('dd',null,'Placed '+ord1(r[it[0]])+(r[it[1]]!=null?' · '+f2(r[it[1]]):''),'last_season',it[0],r.key))}
    if(kv.childNodes.length)m.append(kv);
    let cvC=C;if(f==='NAT'){let b=null;for(const it of [LCOMP.JAM,LCOMP.CS,LCOMP.NCA])if(r[it[1]]!=null&&(b==null||r[it[1]]>r[b[1]]))b=it;cvC=b}
    if(cvC&&r[cvC[0]]){const L=evLinks(r[cvC[0]+'_video'],safeUrl(r.video)?{url:r.video,label:vl(r.video_label||((r.high_comp||'')+(r.high_date?' · '+r.high_date:'')))}:null,'last_season',cvC[0]+'_video',r.key);const ig=link(r.instagram,'Instagram','last_season','instagram',r.key);if(ig)L.append(ig);if(L.childNodes.length)m.append(L)}
    else links(m,r,'last_season');
    row.append(m);const s=el('div','cs-score');s.append(el('div','cs-big',x.sc==null?'—':Number(x.sc).toFixed(2)),el('div','cs-sub',x.lab));if(x.hi!=null)s.append(el('div','cs-sub cs-small','high '+Number(x.hi).toFixed(2)));row.append(s);
    c.append(row);e.append(c);
  });
});
function ord1(s){s=String(s);if(/^\d+(st|nd|rd|th)\b/.test(s)||/^[A-Z]/.test(s))return s;const m=s.match(/^(\d+)(.*)$/);return m?ord(+m[1])+m[2]:s}
function readForm(f){const g=n=>{const v=f.elements[n].value;return v===''?null:Number(v)};
  const raw1=g('raw1'),ded1=g('ded1')||0,raw2=g('raw2'),ded2=g('ded2')||0,w1=g('w1');
  if(raw1==null)return null;const L1=f.dataset.tab==='Blush';const pf=x=>L1?x/46*100:x*2;const ps1=pf(raw1)-ded1;const ps2=raw2==null?null:pf(raw2)-ded2;
  const w=w1==null?25:w1;const es=ps2==null?ps1:(w/100)*ps1+(1-w/100)*ps2;
  const vv=((f.elements.video||{}).value||'').trim();
  return {video:/^https?:\/\//.test(vv)?vv:null,comp:f.elements.comp.value,raw1,ded1,raw2,ded2:raw2==null?null:ded2,w1:raw2==null?null:w,ps1,ps2,es,place:g('place')};}
dash.draw('preview',e=>{
  const f=e.closest('form');const r=f&&readForm(f);
  e.textContent=r?('Performance score '+r.ps1.toFixed(4)+(r.ps2!=null?' / '+r.ps2.toFixed(4):'')+' → event score '+r.es.toFixed(4)+(f.dataset.tab==='Blush'?' (L1: raw ÷ 46 × 100 minus deductions; 2-day events weighted by the Day ':' (raw × 2 minus deductions; 2-day events weighted by the Day ')+'1 %)'):'Enter the raw score to see the performance and event score.';
});
document.querySelectorAll('form.cs-form').forEach(f=>{
  f.addEventListener('input',()=>dash.draw('preview'));
  f.addEventListener('submit',async ev=>{ev.preventDefault();const r=readForm(f);
    const show=(ok)=>{f.querySelectorAll('[data-msg="unsaved"]').forEach(x=>x.hidden=ok);f.querySelectorAll('[data-msg="saved"]').forEach(x=>x.hidden=!ok)};
    if(!r){show(false);return}
    let ok=true;try{const db=await claude.use('db');if(!db)throw 0;const tab=f.dataset.tab;
      await db.doc('data/manual/scores/'+tab+'_'+r.comp).set(Object.assign({tab,at:new Date().toISOString()},r))}catch(e){ok=false}
    show(ok);});
});
// ---- live comp weekend (data/live.json; written by tools/weekly/live.py while Varsity posts scores) ----
function liveFor(tab,comp){const L=dash.data('live');if(!L||L.status!=='ok'||!Array.isArray(L.data))return null;return L.data.find(r=>r.tab===tab&&r.comp===comp)||null}
function liveTime(iso){const d=new Date(iso);if(isNaN(d))return '';return d.toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles'})+' PT'}
const LVSTAT={predicted:'Predicted',day1:'Day 1 posted',final:'Final'};
function liveBanner(e,r,over){const stt=over||r.status;const b=el('div','cs-live cs-live-'+(stt==='day2'?'day1':stt));
  const t=el('div','cs-live-top');t.append(el('span','cs-live-dot'),el('span','cs-live-st',stt==='predicted'?'Waiting for scores':(stt==='day2'?'Day 2 posting':LVSTAT[stt])));
  t.append(el('span','cs-sub cs-live-upd','Updated '+liveTime(r.updated)));b.append(t);
  if(r.test)b.append(el('div','cs-sub cs-live-test','Test: '+r.event+' ('+r.dates+'), with '+r.us_program+' · '+r.us_team+' standing in for '+r.tab+'.'));
  else if(stt==='predicted')b.append(el('div','cs-sub','Predictions below. Actual scores replace them as Varsity posts '+r.tab+'’s division.'));
  e.append(b)}
function tgtVal(x){if(x==null)return '—';if(x>100)return 'Not possible';if(x<80)return 'Any score';return f2(x)}
// Team card for a team seen only on a live comp weekend (no season history on the site): this weekend's scores only.
function liveCard(e,id){const [tab,program,team]=id.slice(5).split('|');const L=dash.data('live');const rows=L&&L.status==='ok'&&Array.isArray(L.data)?L.data:[];
  const nk=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');const same=t=>nk(t.program)===nk(program)&&nk(t.team)===nk(team);
  let r=rows.find(x=>x.tab===tab)||rows[0];let t=null,div='',ev=r?r.event:'',dt=r?r.dates:'';
  for(const x of rows){const a=(x.teams||[]).find(same);if(a){r=x;t=a;div=x.division;ev=x.event;dt=x.dates;break}}
  if(!t)for(const x of rows){const a=(((x.bids||{}).race||{}).teams||[]).find(same);if(a){r=x;t=a;div=a.division;ev=x.event;dt=x.dates;break}}
  e.append(el('h2','cs-modal-h',program+' · '+team));
  if(div)e.append(el('div','cs-sub',div));
  const box=el('div','cs-card');box.append(el('div','cs-h0',ev+(dt?' · '+dt:'')));
  if(t){const d1=t.d1,d2=t.d2;if(d1||d2)box.append(lvSheet(t));
    if(t.final!=null)box.append(rhtml('cs-lv-ev','Event score <b>'+f2(t.final)+'</b>'+(t.place?' · '+ord(t.place):'')));
    else if(t.place)box.append(rhtml('cs-lv-ev',ord(t.place)+' after Day 1'+(t.typical!=null?' · Typical Day 2 <b>'+f2(t.typical)+'</b>':'')));
    const Ls=el('div','cs-links cs-lv-links');const v1=d1?lvVid(d1.video,'Day 1',team):null;const v2=d2?lvVid(d2.video,d1?'Day 2':'Video',team):null;
    if(!v1&&!v2&&t.video){const v=lvVid(t.video,'Day 1',team);if(v)Ls.append(v)}if(v1)Ls.append(v1);if(v2)Ls.append(v2);if(Ls.childNodes.length)box.append(Ls)}
  e.append(box);e.append(el('p','cs-sub','No season history for this team on the site yet.'))}
// Division on a comp weekend (Kerri, Dec 12, 2026): ranked by Day 1 performance score, then by event score once Day 2 posts.
// Each tile: the site's video icons (Day 1, then Day 1 and Day 2), the score-sheet icon with the breakdown, and, after Day 1 only, the team's typical Day 2 (shown, never used to rank).
const LVS={};
function lvVid(u,lab,team){const h=safeUrl(u);if(!h)return null;const a=el('a','cs-ico cs-ico-vid cs-lv-vid');a.href=h;a.target='_blank';a.rel='noopener';a.innerHTML=ICO.vid;a.title='Watch Video · '+lab;a.setAttribute('aria-label','Watch '+team+'’s '+lab+' video');
  const w=el('span','cs-lv-vl');w.append(a,el('span','cs-lv-vt',lab));return w}
function lvRow(g,lab,d,ev){g.append(el('span','cs-lv-shl',lab),el('b',null,d.raw!=null?f2(d.raw):'—'),el('b',null,f2(d.ded||0)),el('b',null,f2(d.ps)),el('b','cs-lv-evc',ev!=null?f2(ev):'—'))}
// Score sheet (Kerri, Dec 13, 2026): one row per day; Event column = Day 1 performance on the Day 1 row, the event score on the Day 2 row.
function lvSheet(t){const sh=el('div','cs-lv-sheet');const g=el('div','cs-lv-grid');
  g.append(el('span'),el('span','cs-lv-hd','Raw'),el('span','cs-lv-hd','Deductions'),el('span','cs-lv-hd','Performance'),el('span','cs-lv-hd','Event'));
  if(t.d1)lvRow(g,'Day 1',t.d1,t.d1.ps);if(t.d2)lvRow(g,t.d1?'Day 2':'Score',t.d2,t.final!=null?t.final:t.d2.ps);sh.append(g);return sh}
function liveDivision(e,tab,r){
  const T=r.teams||[];const fin=r.status==='final';const key=tab+'|'+r.comp;const redo=()=>drawComp(e);
  const hr=el('div','cs-ov-hrow');hr.append(el('div','cs-h',(r.division||'Division')+' · '+T.length+' · '+(fin?'ranked by event score':'ranked by Day 1 score')));
  if(!fin){const d=el('details','cs-info cs-ov-info');const s=el('summary');s.setAttribute('aria-label','About typical Day 2');const w=el('div','cs-ipop');
    w.append(el('p',null,'Typical Day 2 is where a team’s Day 2 score usually lands from its Day 1: last season, Day 2 averaged about a quarter point higher than Day 1, plus most of any Day 1 deductions back (2,279 two-day Varsity performances, Levels 2-4). It is shown for reference only and does not change the ranking.'),
      el('p',null,'The event score is 25% Day 1 and 75% Day 2.'));d.append(s,w);hr.append(d)}
  e.append(hr);
  {const u=safeUrl(r.pdf);if(u){const a=el('a','cs-lv-pdf');a.href=u;a.target='_blank';a.rel='noopener';a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2.5h8l4.5 4.5v14.5H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 2.5V7h4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span>Scoring PDF</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    a.title='Varsity score breakdown for the division ('+(fin?'Day 1 and Day 2':'Day 1')+')';a.setAttribute('aria-label','Open the Varsity scoring PDF for '+(r.division||'the division'));e.append(a)}}
  for(const t of T){const id=t.program+'|'+t.team;const c=el('div','cs-card'+(t.ours?' cs-ours':''));const row=el('div','cs-row');row.append(el('div','cs-rank',t.place?String(t.place):'·'));
    const m=el('div','cs-main');m.append(nameEl(t.program+' · '+t.team,t.ent));
    if(!fin&&t.typical!=null)m.append(rhtml('cs-sub cs-lv-typ','Typical Day 2 <b>'+f2(t.typical)+'</b>'));
    const L=el('div','cs-links cs-lv-links');
    const v1=t.d1?lvVid(t.d1.video,'Day 1',t.team):null;const v2=t.d2?lvVid(t.d2.video,t.d1?'Day 2':'Video',t.team):null;if(v1)L.append(v1);if(v2)L.append(v2);
    if(t.d1||t.d2){const b=el('button','cs-ico cs-ico-sheet');b.type='button';b.innerHTML=ICO.sheet;const lab=fin?'Score sheet':'Day 1 score sheet';b.title=lab;b.setAttribute('aria-label','Show '+t.team+'’s '+lab.toLowerCase());
      b.setAttribute('aria-expanded',LVS[key]===id?'true':'false');b.onclick=()=>{LVS[key]=LVS[key]===id?null:id;redo()};L.append(b)}
    m.append(L);
    row.append(m);const sc=el('div','cs-score');
    if(fin&&t.final!=null)sc.append(el('div','cs-big',f2(t.final)),el('div','cs-sub','event score'));
    else if(t.d1)sc.append(el('div','cs-big',f2(t.d1.ps)),el('div','cs-sub','Day 1'));
    row.append(sc);c.append(row);if(LVS[key]===id)c.append(lvSheet(t));e.append(c);
    if(t.ours&&t.place)pinUs(e,tab,ord(t.place)+' of '+T.length,f2(fin&&t.final!=null?t.final:t.d1.ps),fin?'event score':'Day 1')}
}
function liveBids(e,tab,r,sec){const B=r.bids;if(!B){e.append(el('div','cs-soon','Live bid chances appear once '+tab+'’s Day 1 posts.'));return}
  const sel=btSel(sec);const keep=b=>sel==='all'||(sel==='paid'?(BRANK[b]||0)>=3:b==='At-Large');
  const info=dash.data('bidinfo');const types=(info.status==='ok'?info.data.filter(b=>b.tab===tab&&b.comp===r.comp):[]).filter(b=>keep(b.bid));
  const sum=el('div','cs-bidsum');
  for(const t of (types.length?types:Object.keys(B.probs).filter(b=>b!=='Any bid'&&keep(b)).map(b=>({bid:b,available:''})))){
    const c=el('div','cs-card cs-bidtile');const top=el('div','cs-bt-top');top.append(el('span','cs-big',String(t.available||'')),el('span','cs-h0',t.bid));c.append(top);
    c.append(el('div','cs-bt-odds',r.status==='final'?(B.probs[t.bid]>0.5?'Projected':'Not projected'):words0(B.probs[t.bid]||0)));sum.append(c)}
  e.append(sum);
  const ar=el('div','cs-bt-any');ar.append(el('span','cs-h0','Any bid'));ar.append(el('span','cs-bt-odds',r.status==='final'?(B.probs['Any bid']>0.5?'Projected':'Not projected'):words(B.probs['Any bid']||0)));
  const d=el('details','cs-info cs-ov-info');const s=el('summary');s.setAttribute('aria-label','How live bid chances work');const w=el('div','cs-ipop');
  w.append(el('p',null,'Rerun with the scores Varsity has posted: final event scores are fixed, teams with only Day 1 get a simulated Day 2 (as in Day 2 targets), and teams not posted yet use their 2026-27 average. Same bid rules as before the event.'+(B.unposted?' '+B.unposted+' teams on the list have not posted yet.':'')),
    el('p',null,r.status==='final'?'All of '+tab+'’s rounds are in, so these are projected bids from the final scores until the Monday 7:30 PM CT reveal.':'Projected bids below assume every team with only Day 1 has a typical Day 2.'));
  d.append(s,w);ar.append(d);e.append(ar);
  const P=(B.projected||[]).filter(p=>keep(p.bid));
  e.append(el('div','cs-h','Projected bids · '+P.length));
  for(const p of P){const c=el('div','cs-card'+(p.ours?' cs-ours':''));const row=el('div','cs-row');const m=el('div','cs-main');
    m.append(nameEl(p.program+' · '+p.team,null),el('div','cs-sub cs-small',p.division));row.append(m);
    const sc=el('div','cs-score');sc.append(el('div','cs-h0',p.bid),el('div','cs-sub',f2(p.score)+(p.how==='final'?' final':(p.how==='day1'?' with typical Day 2':' season avg'))));row.append(sc);c.append(row);e.append(c)}
  const R=B.rows||[];const k=R.findIndex(x=>x.ours);
  const det=el('details','cs-sec cs-heldsec');det.append(el('summary','cs-h','All bid competitors · '+R.length));
  R.forEach((x,i)=>{const c=el('div','cs-card'+(x.ours?' cs-ours':''));const row=el('div','cs-row');row.append(el('div','cs-rank',String(i+1)));
    const m=el('div','cs-main');m.append(nameEl(x.program+' · '+x.team,null),el('div','cs-sub cs-small',x.division+(x.holds?' · holds a bid':'')));row.append(m);
    const sc=el('div','cs-score');sc.append(el('div','cs-big'+(x.how==='avg'?' cs-dim':''),f2(x.score)),el('div','cs-sub',x.how==='final'?'final':(x.how==='day1'?'Day 1 + typical Day 2':(x.how==='avg'?'not posted · avg':'not posted'))));row.append(sc);c.append(row);det.append(c)});
  e.append(det);
  if(k>=0)pinUs(e,tab,ord(k+1)+' of '+R.length,f2(R[k].score),R[k].how==='final'?'final':'projected')
}
function liveView(e,tab,mode,sec,r){
  const RC=mode!=='division'&&r.bids&&r.bids.race?rstatus(rparse(r.bids.race.teams,[])):null;
  liveBanner(e,r,RC?(RC.final&&!RC.day1&&!RC.wait?'final':(RC.final?'day2':(RC.day1?'day1':'predicted'))):null);if(r.status==='predicted')return false;
  if(mode==='division')liveDivision(e,tab,r);else if(r.bids&&r.bids.race)raceView(e,tab,r.comp,r.bids.race,r);else liveBids(e,tab,r,sec);return true}
// ---- Bid race (Kerri's redesign, Dec 11, 2026). Data: data/race.json (tools/weekly/race.py); on comp weekends live.json bids.race (tools/weekly/live.py) ----
const RS={};const rst=(tab,comp)=>RS[tab+'|'+comp]||(RS[tab+'|'+comp]={lap:0,sel:null,cm:'any',add:{},ex:{},open:false,info:false,lp:false,rb:false,ps:false,sheet:null,grp:false,dd:false});
// nested fields can arrive as JSON text on the dashboard, so parse them back
function rparse(v,d){if(typeof v==='string'&&v){try{return JSON.parse(v)}catch(e){return d}}return v==null?d:v}
function raceFor(tab,comp){const d=dash.data('race');if(!d||d.status!=='ok'||!Array.isArray(d.data))return null;const r=d.data.find(r=>r.tab===tab&&r.comp===comp);if(!r)return null;
  const o=Object.assign({},r);for(const k of ['teams','levels','lap1','lap2','ladder','passing','awarded'])o[k]=rparse(r[k],[]);for(const k of ['ours','addback','excl'])o[k]=rparse(r[k],k==='ours'?null:{});return o}
function rpc(p){if(p==null)return '—';if(p>0.99&&p<0.995)return '>99%';if(p>=0.995)return '>99%';if(p>0&&p<0.005)return '<1%';return Math.round(p*100)+'%'}
function rwords(p){const w=words0(p);return w.charAt(0).toUpperCase()+w.slice(1)}
function rhtml(cls,html){const e=el('span',cls);e.innerHTML=html;return e}
const RMEGA=f=>'<svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 10h5l14-7v20L8 16H3z" fill="'+f+'" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 16l2 7h4l-2-6" fill="'+f+'" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M25 8.5c1.6 1.2 1.6 6.8 0 8" fill="none" stroke="'+f+'" stroke-width="2" stroke-linecap="round"/></svg>';
const RCHEV='<svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 1l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const RARR='<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M7 1L3 5l4 4" fill="none" stroke="#fff" stroke-width="2"/></svg>';
function rtrack(){const t=el('span','cs-rc-track');t.append(el('span','cs-rc-lane'),el('span','cs-rc-flag'));return t}
function rmedal(score,cls){const m=el('span','cs-rc-medal'+(cls?' '+cls:''));m.append(rhtml('cs-rc-rib','<i></i><i></i>'),el('span','cs-rc-coin',score));return m}
function rpiece(node,p,lo,hi){node.style.left=Math.max(lo,Math.min(hi,p*100)).toFixed(1)+'%';return node}
function rdrop(st,key,title,n,body,redo){const s=el('section','cs-rc-drop');const b=el('button','cs-rc-droph');b.type='button';b.setAttribute('aria-expanded',st[key]?'true':'false');
  b.append(el('span','cs-rc-dropt',title+' ('+n+')'),rhtml('cs-rc-chev'+(st[key]?' cs-rc-up':''),RCHEV));b.onclick=()=>{st[key]=!st[key];redo()};s.append(b);
  if(st[key]){const w=el('div','cs-rc-dropb');w.append(...body);s.append(w)}return s}
function rempty(t){return el('div','cs-rc-empty',t)}
function rinfo(st,txt,redo){const b=el('button','cs-rc-ibtn','i');b.type='button';b.setAttribute('aria-label','How this works');b.setAttribute('aria-expanded',st.info?'true':'false');b.onclick=()=>{st.info=!st.info;redo()};return b}
function rchanceDD(st,opts,redo){const w=el('div','cs-rc-dd');w.append(el('span','cs-rc-ddl','Chance of'));
  const b=el('button','cs-rc-ddb');b.type='button';b.setAttribute('aria-expanded',st.dd?'true':'false');b.append(el('span',null,(opts.find(o=>o[0]===st.cm)||opts[0])[1]),rhtml('cs-rc-chev',RCHEV));b.onclick=()=>{st.dd=!st.dd;redo()};w.append(b);
  if(st.dd){const l=el('div','cs-rc-ddlist');for(const [k,t] of opts){const o=el('button',k===st.cm?'cs-on':null,t);o.type='button';o.onclick=()=>{st.cm=k;st.dd=false;redo()};l.append(o)}w.append(l)}return w}
function rpick(t,cm){return cm==='fp'?t.fp:cm==='pp'?t.pp:cm==='al'?t.al:t.any}
function rholds(t){if(!t.holds||t.holds==='Full Paid')return null;const w=el('span','cs-rc-hold');w.append(el('span','cs-rc-holdp','Holds '+t.holds),el('span','cs-rc-holdn','Full Paid only'));return w}
function rhow(t,live){if(t.show==null)return 'no score yet';if(t.how==='final')return f2(t.show)+' final';if(t.how==='day1')return 'Day 1 '+f2(t.show);if(t.how==='tsn')return f2(t.show)+' TSN';return f2(t.show)+' avg'}
// Race rows (Kerri, Dec 13, 2026): every score says what it is (Final = event score, Day 1, Avg = 2026-27 season average),
// then the Day 1 and Day 2 video icons and the score-sheet icon once posted; the sheet is the same one the division view uses.
const RLAB={final:['Final','cs-sl-fin'],day1:['Day 1','cs-sl-d1'],avg:['Avg','cs-sl-avg'],tsn:['TSN','cs-sl-avg']};
function rscore(t){const w=el('span','cs-rc-tsub cs-rc-sline');if(t.show==null){w.append(el('span','cs-sl cs-sl-none','No score yet'));return w}
  const L=RLAB[t.how]||RLAB.avg;w.append(el('span','cs-sl '+L[1],L[0]),el('b','cs-sl-v',f2(t.show)));return w}
function ricons(t,st,redo){if(!t.d1&&!t.d2)return null;const w=el('span','cs-links cs-lv-links cs-rc-icons');
  const v1=t.d1?lvVid(t.d1.video,'Day 1',t.team):null;const v2=t.d2?lvVid(t.d2.video,t.d1?'Day 2':'Video',t.team):null;if(v1)w.append(v1);if(v2)w.append(v2);
  const b=el('button','cs-ico cs-ico-sheet');b.type='button';b.innerHTML=ICO.sheet;b.title='Score sheet';b.setAttribute('aria-label','Show '+t.team+'’s score sheet');b.setAttribute('aria-expanded',st.sheet===t.id?'true':'false');
  b.onclick=ev=>{ev.stopPropagation();st.sheet=st.sheet===t.id?null:t.id;redo()};w.append(b);return w}
function rsheet(t){const s=lvSheet(t);s.classList.add('cs-rc-sheet');return s}
// Live race status: counts across the whole race, not just our division
function rstatus(T){const c={final:0,day1:0,wait:0};for(const t of T){if(t.how==='final')c.final++;else if(t.how==='day1')c.day1++;else c.wait++}return c}

const RHN={1:'Wild Card',2:'At-Large',3:'Partial-Paid',4:'Full Paid'};
// tag for a team that may pass: passed on a bid type this season, passed last year, or a program rule (out of the laps)
function rptag(t){if(t.xcl)return chip('Excluded','cs-passchip cs-xcl');if(t.pk==='type')return chip('Passed on '+(RHN[t.pr]||'a bid'),'cs-passchip');if(t.pk==='lastyear')return chip('Passed last year','cs-passchip cs-passly');if(t.passing||t.pk==='program')return chip('Likely to pass','cs-passchip');return null}
// a team scoring below a team that passed on a bid or passed last year could move up if that team passes
function rbehind(t,pool){if(t.show==null||t.pk||t.passing)return null;const a=pool.filter(x=>x.id!==t.id&&(x.pk==='type'||x.pk==='lastyear')&&x.show!=null&&x.show>t.show).sort((p,q)=>q.show-p.show);if(!a.length)return null;
  return el('span','cs-rc-tsub cs-rc-behind','Behind '+a.slice(0,2).map(x=>x.team).join(', ')+(a.length>2?' +'+(a.length-2):'')+', who may pass')}
function rpassRow(p,st,redo,nolaps){const r=el('div','cs-rc-trow cs-rc-passrow');const a=el('span','cs-rc-tn');a.append(nameEl(p.team,p.ent),el('span','cs-rc-tsub',p.program+' · '+p.division),rptag(Object.assign({},p,{passing:true})),el('span','cs-rc-tsub',nolaps?'Not counted in the chances':'Not counted in the laps or chances'));if(p.reason)a.append(el('span','cs-rc-tsub cs-rc-why',p.reason));
  if(p.show!=null)a.append(rscore(p));r.append(a);const ic=ricons(p,st,redo);if(ic){ic.classList.add('cs-rc-icrow');r.append(ic)}const out=[r];if(st.sheet===p.id&&(p.d1||p.d2))out.push(rsheet(p));return out}
function raceView(e,tab,comp,R,live){
  const st=rst(tab,comp);const redo=()=>drawComp(e);st._R=R;
  const kind=R.kind;const day1=R.our_how==='day1'||(R.teams||[]).some(t=>t.how==='day1');
  const RS=live?rstatus(R.teams||[]):null;const fin=!!(RS&&RS.final&&!RS.day1&&!RS.wait);
  if(RS&&RS.final){const w=el('div','cs-lv-warn');w.append(el('b',null,'Predicted bids, not official. '),document.createTextNode('Estimated from posted scores and the published bid rules. Only the event producer awards bids.'));e.append(w)}
  if(RS){const k=el('div','cs-rc-stat');k.append(el('span','cs-rc-statt',fin?'All bid-race scores are final':'Bid-race scores so far'));
    const add=(n,cls,lab)=>{if(n){const x=el('span','cs-rc-statc');x.append(el('span','cs-sl '+cls,lab),el('b',null,String(n)));k.append(x)}};
    add(RS.final,'cs-sl-fin','Final');add(RS.day1,'cs-sl-d1','Day 1');add(RS.wait,'cs-sl-avg','Avg · not posted');e.append(k)}
  // likely-to-pass teams added back: swap in that run's chances
  const addIds=Object.keys(st.add).filter(k=>st.add[k]).sort();const xIds=Object.keys(st.ex).filter(k=>st.ex[k]).sort();const xb=xIds.length&&R.excl?R.excl[xIds.join('+')]:null;
  const ab=(addIds.length&&R.addback?R.addback[addIds.join('+')]:null)||xb;
  const P=R.passing||[];
  let T=(R.teams||[]).map(t=>Object.assign({},t));
  if(ab){const m={};for(const x of ab.teams)m[x.id]=x;T=T.map(t=>m[t.id]?Object.assign(t,m[t.id]):t);
    for(const p of P)if(st.add[p.id]){const x=m[p.id]||{};T.push(Object.assign({},p,{h:0,holds:'',passing:true,fp:x.fp||0,pp:x.pp||0,al:x.al||0,any:x.any||0}))}}
  if(xb)T.forEach(t=>{if(xb.excl.includes(t.id)){t.fp=0;t.pp=0;t.al=0;t.any=0;t.xcl=true}});
  if(xb&&xb.lap1){R=Object.assign({},R,{lap1:xb.lap1,lap2:xb.lap2})}
  const levels=(R.levels||[]).map(L=>{const o=Object.assign({},L);if(ab&&ab.levels){const x=ab.levels.find(y=>y.lv===L.lv);if(x)Object.assign(o,x)}return o});
  const us=T.find(t=>t.id===R.our_id)||T.find(t=>t.ours_tab===tab);const ours=ab&&us?{any:us.any,fp:us.fp,pp:us.pp,al:us.al}:R.ours;
  const names={};T.forEach(t=>{names[t.team]=(names[t.team]||0)+1});
  const isUs=t=>t.id===R.our_id||t.ours_tab===tab;

  // 1. header
  const H=el('section','cs-rc-head');const hr=el('div','cs-rc-hrow');
  const nF=T.filter(t=>!t.passing||st.add[t.id]).length;
  const title=kind==='summit_gn'?'11 bids, 2 laps':kind==='youth_gn'?'4 bids, '+nF+' teams':'Division bid, '+nF+' teams';
  hr.append(el('h3','cs-rc-h2',title),rinfo(st,'',redo));H.append(hr);
  const body=el('div','cs-rc-body');const howRow=fin?'keeps its final score':(day1?'repeats its Day 1 score':'scores its average');
  if(kind==='summit_gn')body.innerHTML='<b>3 Paid</b> and <b>8 At-Large</b> go round-robin to the highest-scoring team in each of the '+(levels.length||6)+' levels. Rows show the projected finish if every team '+howRow+'.';
  else if(kind==='youth_gn')body.innerHTML='<b>1 Partial-Paid</b> and <b>3 At-Large</b> go in order of highest scores across all bid-eligible D1 Youth teams, regardless of level. Rows show the projected finish if every team '+howRow+'.';
  else body.innerHTML='The division winner gets an <b>At-Large</b> bid (2nd, then 3rd, if the winner already holds one). Full Paid goes to the top-scoring national champions across '+(tab==='Y2K'?'every Youth division':'the level')+'. Rows show the projected finish if every team '+howRow+'.';
  H.append(body);
  if(st.info){const ip=el('div','cs-rc-ipanel');
    if(kind==='summit_gn')ip.innerHTML='The closer a piece is to the flag, the more likely it gets there. On the LAP rows the medal and percentage are the <b>level’s</b>: LAP 1 is the chance any team in that level gets a Paid bid, LAP 2 the chance the level gets a 2nd bid. The name is the level’s projected leader (LAP 1) or projected 2nd team without a bid (LAP 2). In a level’s heat, the percentage is each team’s own chance.';
    else ip.innerHTML='The closer a piece is to the flag, the more likely it gets there. The medal is the team’s '+(day1?'Day 1 score':'season average')+' (? = no score yet) and the percentage is its own chance.';
    ip.append(el('p',null,(day1?'After Day 1, each team’s Day 1 score is locked in and only Day 2 is simulated (event score = 25% Day 1, 75% Day 2). Teams not posted yet use their season average.':'Chances come from '+(R.nsim||10000).toLocaleString()+' simulated competitions using 2026-27 scores only; teams with no score yet are drawn from this season’s spread in their level. Non-Varsity (TSN) averages count with extra uncertainty.')+' A team holding a Wild Card, At-Large or Partial-Paid bid can only move up to a paid bid. Teams likely to pass are left out unless added back.'+(R.confidence?' Confidence: '+R.confidence+' ('+R.n_scored+' of '+R.n_field+' teams have a 2026-27 score).':'')));
    H.append(ip)}
  e.append(H);

  // 2. callout
  const c=el('section','cs-rc-call');const big=el('div','cs-rc-bigrow');
  const paidK=kind==='youth_gn'?'pp':'fp';const paidL=kind==='youth_gn'?'Partial-Paid':'Full Paid';
  const held=R.our_holds;
  if(held==='Full Paid'){c.classList.add('cs-rc-grey');big.append(el('span','cs-rc-bigw','Holds Full Paid. Nothing more to win here.'));c.append(big)}
  else if(!ours||R.our_show==null){big.append(el('span','cs-rc-bigw',tab+' has no score this season yet.'));c.append(big)}
  else{
    const up=!!held;const p=up?ours.fp:ours.any;
    const ws=el('span','cs-rc-bigt');ws.append(el('span','cs-rc-bigw',rwords(p)),el('span','cs-rc-bigs',up?'Chance of upgrading to Full Paid':'Chance of any bid'));
    big.append(el('span','cs-rc-big',rpc(p)),ws);c.append(big);
    const noFP=kind==='nat'&&tab!=='Y2K'&&!ours.fp;
    if(!up){const bar=el('div','cs-rc-bar');const a=el('i','cs-rc-b1');a.style.width=((ours[paidK]||0)*100).toFixed(1)+'%';const b=el('i','cs-rc-b2');b.style.width=((ours.al||0)*100).toFixed(1)+'%';bar.append(a,b);c.append(bar);
      const lg=el('div','cs-rc-leg');if(!noFP)lg.append(rhtml(null,'<i class="cs-rc-sw1"></i>'+paidL+' <b>'+rpc(ours[paidK]||0)+'</b>'));lg.append(rhtml(null,'<i class="cs-rc-sw2"></i>At-Large <b>'+rpc(ours.al||0)+'</b>'));c.append(lg);
      if(noFP)c.append(el('div','cs-rc-dim','Full Paid is counted inside At-Large until the other divisions at '+COMPN[comp]+' are loaded (a division winner gets at least At-Large).'))}
    else c.append(el('div','cs-rc-sub',tab+' holds '+(/^[AEIOU]/.test(held)?'an ':'a ')+held+' bid, so only Full Paid would change it.'));
    let sub=(day1||R.our_how==='final')?(R.our_how==='day1'?'After Day 1: '+tab+' '+f2(R.our_show)+'.':'Final: '+tab+' '+f2(R.our_show)+'.'):'At '+tab+'’s '+f2(R.our_show)+' average'+(R.our_how==='tsn'?' (TSN).':'.');
    c.append(el('div','cs-rc-sub',sub));
    if(addIds.length){const nm=P.filter(x=>st.add[x.id]).map(x=>x.team);c.append(el('div','cs-rc-addnote','Includes '+nm.join(', ')+', likely to pass.'))}
    if(xb){const nm=T.filter(t=>t.xcl).map(t=>t.team);c.append(el('div','cs-rc-addnote','Without '+nm.join(', ')+'.'))}
    if(R.confidence==='Low'&&!day1)c.append(el('div','cs-rc-sub cs-rc-dim','Low confidence: '+R.n_scored+' of '+R.n_field+' teams have a 2026-27 score.'))}
  e.append(c);

  // 3. path drop-down with the score ladder
  if(held!=='Full Paid'&&R.our_show!=null){const ps=el('section','cs-rc-path');const b=el('button','cs-rc-droph');b.type='button';b.setAttribute('aria-expanded',st.open?'true':'false');
    b.append(el('span','cs-rc-dropt',tab+'’s path to a bid'),rhtml('cs-rc-chev'+(st.open?' cs-rc-up':''),RCHEV));b.onclick=()=>{st.open=!st.open;redo()};ps.append(b);
    if(st.open){const w=el('div','cs-rc-dropb');const tx=el('div','cs-rc-ptxt');tx.innerHTML=R.our_how==='final'?rpathFinal(tab,R,T):(day1?rpathDay1(tab,R,T):(R.path||''));w.append(tx);
      const lad=R.ladder||[];
      if(lad.length&&!held){const d2=lad[0].day2;w.append(el('div','cs-rc-lt',d2?'What Day 2 score gets '+tab+' a bid?':'What score gets '+tab+' a bid?'),el('div','cs-rc-ls',d2?tab+'’s chance if its Day 2 score is exactly this, with its Day 1 score locked in.':tab+'’s chance if its '+COMPN[comp]+' event score is exactly this.'));
        const lg=el('div','cs-rc-leg');lg.append(rhtml(null,'<i class="cs-rc-sw1"></i>'+paidL),rhtml(null,'<i class="cs-rc-sw2"></i>At-Large'));w.append(lg);
        for(const r of lad){const row=el('div','cs-rc-lad');const bar=el('div','cs-rc-bar');const a=el('i','cs-rc-b1');a.style.width=(r.paid*100).toFixed(1)+'%';const bb=el('i','cs-rc-b2');bb.style.width=(Math.max(0,r.any-r.paid)*100).toFixed(1)+'%';bar.append(a,bb);
          row.append(el('span','cs-rc-ls1',String(r.score)),bar,el('span','cs-rc-lp',rpc(r.any)));w.append(row)}}
      ps.append(w)}
    e.append(ps)}

  if(kind==='summit_gn')raceSummit(e,tab,comp,R,T,levels,st,redo,isUs,day1,P);
  else raceList(e,tab,comp,R,T,st,redo,isUs,day1,P,names,kind);
}
function rpathDay1(tab,R,T){const lv=R.our_lv;const L=T.filter(t=>(R.kind!=='summit_gn'||t.lv===lv)&&t.how==='day1'&&t.h<4).sort((a,b)=>b.show-a.show);
  const i=L.findIndex(t=>t.id===R.our_id||t.ours_tab===tab);if(i<0)return '';const me=L[i],a=L[i-1],b=L[i+1];const grp=R.kind==='summit_gn'?'Level '+lv.slice(1):'the race';
  let s=tab+' is '+ord(i+1)+' in '+grp+' after Day 1: <b>'+f2(me.show)+'</b>';
  if(a)s+=', '+f2(a.show-me.show)+' behind <b>'+esc(a.team)+' ('+f2(a.show)+')</b>';if(b)s+=(a?' and ':', ')+f2(me.show-b.show)+' ahead of <b>'+esc(b.team)+' ('+f2(b.show)+')</b>';
  return s+'. Day 2 counts for 75% of the event score.'}
function rpathFinal(tab,R,T){const o=R.ours||{};const RS=rstatus(T);const pend=RS.day1+RS.wait;
  let s=tab+'’s final event score: <b>'+f2(R.our_show)+'</b>. ';
  const typ=o.fp>=0.995?'Full Paid':o.pp>=0.995?'Partial-Paid':o.al>=0.995?'At-Large':null;
  if(!pend)s+=typ?'Predicted bid: <b>'+typ+'</b>.':(o.any<=0.005?'Not in a predicted bid spot.':'Chance of any bid: <b>'+rpc(o.any)+'</b>.');
  else s+=pend+' team'+(pend===1?'':'s')+' in the race '+(pend===1?'is':'are')+' still waiting on Day 2. Chance of any bid for now: <b>'+rpc(o.any||0)+'</b>.';
  return s+' Predicted only; the event producer awards bids.'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

function raceSummit(e,tab,comp,R,T,levels,st,redo,isUs,day1,P){
  if(!st.sel||!levels.some(L=>L.lv===st.sel))st.sel=R.our_lv;
  const n=levels.length;const nAL1=Math.max(0,n-3);const nAL2=8-nAL1;
  const byLv={};levels.forEach(L=>byLv[L.lv]=L);
  const ord1=(R.lap1||[]).filter(l=>byLv[l]),ord2=(R.lap2||[]).filter(l=>byLv[l]);
  const slot1=i=>i<3?'Paid '+(i+1):'At-Large '+(i-2);const slot2=i=>i<nAL2?'At-Large '+(nAL1+i+1):'Out';
  const wrap=el('section','cs-rc-laps');const tabs=el('div','cs-rc-laptabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Laps');
  ['LAP 1','LAP 2'].forEach((t,i)=>{const b=el('button',st.lap===i?'cs-on':null,t);b.type='button';b.setAttribute('aria-pressed',st.lap===i?'true':'false');b.onclick=()=>{st.lap=i;redo()};tabs.append(b)});wrap.append(tabs);
  const box=el('div','cs-rc-box');box.append(el('span','cs-rc-boxdash'),el('span','cs-rc-boxflag'),rhtml('cs-rc-boxarr',RARR+RARR+RARR));
  const lap=st.lap;const lst=lap?ord2:ord1;
  const out2=ord2.length>nAL2?ord2[ord2.length-1]:null;
  box.append(el('div','cs-rc-boxsub',lap?nAL2+' bids for '+n+' levels'+(out2?' · Most likely to miss out: '+out2:''):'Every level gets a bid'));
  const ch=el('div','cs-rc-colh');ch.append(el('span',null,'Medal = level’s '+(lap?'2nd-best ':'top ')+'score'),el('span',null,lap?'Level’s chance of 2nd bid':'Level’s chance of Paid'));box.append(ch);
  lst.forEach((lv,i)=>{const L=byLv[lv];const m=lap?L.second:L.top;const p=lap?L.p_two:L.p_paid;const slot=lap?slot2(i):slot1(i);
    const mine=lv===R.our_lv;const row=el('div','cs-rc-lvrow'+(mine?' cs-rc-mine':'')+(st.sel===lv?' cs-rc-sel':'')+(slot==='Out'?' cs-rc-out':''));row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-label','See the Level '+lv.slice(1)+' heat');
    row.onclick=ev=>{if(ev.target.closest('.cs-tlink'))return;st.sel=lv;redo()};row.onkeydown=ev=>{if((ev.key==='Enter'||ev.key===' ')&&!ev.target.closest('.cs-tlink')){ev.preventDefault();st.sel=lv;redo()}};
    const pill=el('span','cs-rc-pill'+(slot.startsWith('Paid')?' cs-rc-paid':slot==='Out'?' cs-rc-outp':''));pill.innerHTML=esc(slot).replace('At-Large ','At-Large<br>');
    const nm=el('span','cs-rc-lvn');nm.append(el('span','cs-rc-lv',lv));nm.append(m?nameEl(m.team,m.ent):el('span','cs-rc-none','No scores'));
    {const tm=m&&T.find(x=>x.id===m.id);if(tm&&tm.how&&tm.how!=='none'){const L=RLAB[tm.how]||RLAB.avg;nm.append(el('span','cs-sl cs-sl-sm '+L[1],L[0]))}}
    const tr=rtrack();tr.append(rpiece(rmedal(m?f2(m.score):'?',mine?'cs-rc-mmine':(m?'':'cs-rc-mghost')),p,14,78));
    row.append(pill,nm,tr,el('span','cs-rc-pct',rpc(p)));box.append(row);
    {const q=m&&T.find(x=>x.id===m.id);const tg=q&&rptag(q);const bh=q&&!tg?rbehind(q,T.filter(x=>x.lv===lv).concat(P.filter(x=>x.lv===lv))):null;
      if(tg||bh){const nt=el('div','cs-rc-lvnote');nt.append(el('b',null,q.team));if(tg)nt.append(tg);if(bh)nt.append(bh);box.append(nt)}}});
  // swipe between laps
  let x0=null;box.addEventListener('pointerdown',ev=>{x0=ev.clientX});box.addEventListener('pointerup',ev=>{if(x0==null)return;const dx=ev.clientX-x0;x0=null;if(dx<-40&&!st.lap){st.lap=1;redo()}else if(dx>40&&st.lap){st.lap=0;redo()}});
  wrap.append(box,el('div','cs-rc-tapnote','Tap a level to see its heat'));e.append(wrap);

  // level heat
  const lv=st.sel;const L=byLv[lv]||{};const all=T.filter(t=>t.lv===lv);
  const inRace=all.filter(t=>t.h<4);const nRace=inRace.filter(t=>!t.xcl).length;
  const hs=el('section','cs-rc-heat');const hh=el('div','cs-rc-hh');const hl=el('div');
  const nb=L.p_two>=0.75?'likely 2 bids':L.p_two>=0.4?'1 or 2 bids':'likely 1 bid';
  hl.append(el('h3','cs-rc-h3','Level '+lv.slice(1)+' heat'),el('div','cs-rc-hsub',nRace+' teams, '+nb));
  hh.append(hl,rchanceDD(st,[['any','Any bid'],['fp','Full Paid'],['al','At-Large']],redo));hs.append(hh);
  const sc=inRace.filter(t=>t.show!=null).sort(day1?((a,b)=>b.show-a.show):((a,b)=>rpick(b,'any')-rpick(a,'any')||b.show-a.show));
  const un=inRace.filter(t=>t.show==null).sort((a,b)=>b.any-a.any);
  const hpool=all.concat(P.filter(p=>p.lv===lv));
  for(const t of sc)hs.append(...rheatRow(t,st,redo,isUs(t),hpool));
  for(const p of P.filter(p=>p.lv===lv))hs.append(...rpassRow(p,st,redo));
  if(un.length){const g=el('div','cs-rc-grp');const b=el('button','cs-rc-grph');b.type='button';b.setAttribute('aria-expanded',st.grp?'true':'false');
    const avg=k=>un.reduce((s,t)=>s+rpick(t,k),0)/un.length;const p=avg(st.cm);
    const lab=el('span','cs-rc-tn');lab.append(el('b',null,un.length+' team'+(un.length===1?'':'s')),el('span','cs-rc-tsub','no score yet · tap to list'));
    const tr=rtrack();const mg=rhtml('cs-rc-mega',RMEGA('#aab0b8'));tr.append(rpiece(mg,p,6,86));
    b.append(lab,tr,el('span','cs-rc-pct',rpc(p)));b.onclick=()=>{st.grp=!st.grp;redo()};g.append(b);
    if(st.grp){const w=el('div','cs-rc-grpl');for(const t of un){const r=el('div','cs-rc-unrow');const a=el('span','cs-rc-tn');a.append(nameEl(t.team,t.ent),el('span','cs-rc-tsub',t.division));r.append(a,el('b',null,rpc(rpick(t,st.cm))));w.append(r)}g.append(w)}
    hs.append(g)}
  e.append(hs);
  // the selected level's other lists
  const lp=P.filter(p=>p.lv===lv);const rb=T.filter(t=>t.lv===lv&&t.h>=4);
  raceBottom(e,st,redo,lp,rb,R);
}
function rheatRow(t,st,redo,mine,pool){
  const r=el('div','cs-rc-trow'+(mine?' cs-rc-mine':'')+(t.xcl?' cs-rc-xrow':''));
  const a=el('span','cs-rc-tn');a.append(nameEl(t.team,t.ent),el('span','cs-rc-tsub',t.division));
  const hp=rholds(t);if(hp)a.append(hp);const tg=rptag(t);if(tg)a.append(tg);
  a.append(rscore(t));const bh=rbehind(t,pool||[]);if(bh)a.append(bh);const ic=ricons(t,st,redo);
  const tr=rtrack();tr.append(rpiece(rhtml('cs-rc-mega',RMEGA(mine?'var(--cs-accent-text)':(t.xcl?'#b8bdc6':'#3a3f46'))),rpick(t,st.cm),6,86));
  r.append(a,tr,el('span','cs-rc-pct',rpc(rpick(t,st.cm))));if(ic){ic.classList.add('cs-rc-icrow');r.append(ic)}
  const out=[r];if(st.sheet===t.id&&(t.d1||t.d2))out.push(rsheet(t));return out}
function raceBottom(e,st,redo,lp,rb,R){
  const w=el('div','cs-rc-bottom');
  const lpb=[];if(lp.length){lpb.push(el('div','cs-rc-ls','Left out of the race and the chances. Add one back to see the race with it.'));
    for(const p of lp){const r=el('div','cs-rc-lprow');const a=el('span','cs-rc-tn');a.append(nameEl(p.team,p.ent),el('span','cs-rc-tsub',p.program+' · '+p.division+(p.show!=null?' · '+f2(p.show)+(p.how==='tsn'?' TSN':' avg'):'')));if(p.reason)a.append(el('span','cs-rc-tsub cs-rc-why',p.reason));
      const on=!!st.add[p.id];const canAdd=R.addback&&Object.keys(R.addback).some(k=>k.split('+').includes(p.id));
      r.append(a);if(canAdd){const b=el('button','cs-rc-addb'+(on?' cs-on':''),on?'Added':'Add back');b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.onclick=()=>{st.add[p.id]=!on;redo()};r.append(b)}
      lpb.push(r)}}else lpb.push(rempty('None known'));
  if(rb){const rbb=rb.length?rb.map(t=>{const r=el('div','cs-rc-lprow');const a=el('span','cs-rc-tn');a.append(nameEl(t.team,t.ent),el('span','cs-rc-tsub',t.division));r.append(a,chip('Holds '+t.holds));return r}):[rempty('None yet')];
    w.append(rdrop(st,'rb','Received bids',rb.length,rbb,redo))}
  w.append(rdrop(st,'ps','Passed',0,[rempty('None yet')],redo));
  e.append(w)}
function raceList(e,tab,comp,R,T,st,redo,isUs,day1,P,names,kind){
  const youth=kind==='youth_gn';const nb=youth?4:1;
  const inRace=T.filter(t=>t.h<4);
  const sc=inRace.filter(t=>t.show!=null).sort((a,b)=>b.show-a.show);const un=inRace.filter(t=>t.show==null).sort((a,b)=>b.any-a.any);
  const s=el('section','cs-rc-list');const hh=el('div','cs-rc-hh');
  hh.append(el('span','cs-rc-hsub','Medal = '+(R.our_how==='final'?'event score':(day1?'Day 1 score':'season average'))),rchanceDD(st,youth?[['any','Any bid'],['pp','Partial-Paid'],['al','At-Large']]:[['any','Any bid'],['al','At-Large']],redo));s.append(hh);
  const slots=youth?['Partial-\nPaid','At-Large\n1','At-Large\n2','At-Large\n3']:['At-Large'];
  // a holder of Wild Card / At-Large / Partial-Paid can't take At-Large, so it takes no slot here
  let k=0;
  sc.forEach(t=>{let slot='';if(t.h>0)slot='';else if(k<slots.length)slot=slots[k++];else slot=youth?'Out':'—';
    const mine=isUs(t);const r=el('div','cs-rc-yrow'+(mine?' cs-rc-mine':'')+(t.xcl?' cs-rc-xrow':''));
    const pill=el('span','cs-rc-pill'+(slot.startsWith('Partial')?' cs-rc-paid':slot==='Out'||!slot?' cs-rc-dimp':''));pill.textContent=slot||(youth?'Paid\nonly':'Holds\nbid');
    const a=el('span','cs-rc-tn');a.append(nameEl(t.team,t.ent));if(names[t.team]>1)a.append(el('span','cs-rc-tsub',t.program));a.append(el('span','cs-rc-tsub',t.division));
    const hp=rholds(t);if(hp)a.append(hp);const tg=rptag(t);if(tg)a.append(tg);
    a.append(rscore(t));const bh=rbehind(t,T.concat(P));if(bh)a.append(bh);const ic=ricons(t,st,redo);
    const tr=rtrack();tr.append(rpiece(rmedal(f2(t.show),mine?'cs-rc-mmine':(t.xcl?'cs-rc-mpass':'')),rpick(t,st.cm),12,80));
    r.append(pill,a,tr,el('span','cs-rc-pct',rpc(rpick(t,st.cm))));if(ic){ic.classList.add('cs-rc-icrow');r.append(ic)}s.append(r);if(st.sheet===t.id&&(t.d1||t.d2))s.append(rsheet(t))});
  if(un.length){const left=Math.max(0,slots.length-k);
    if(left)s.append(rhtml('cs-rc-divd','<i></i><span>'+(youth?(left===1?'At-Large 3':left===slots.length?'All 4 bids':'At-Large '+(4-left)+'-3'):'The bid')+': '+un.length+' teams, no score yet</span><i></i>'));
    else s.append(el('div','cs-rc-hsub',un.length+' teams with no score yet'));
    un.forEach(t=>{const mine=isUs(t);const r=el('div','cs-rc-yrow cs-rc-ghost'+(mine?' cs-rc-mine':''));const pill=el('span','cs-rc-pill cs-rc-dimp','?');
      const a=el('span','cs-rc-tn');a.append(nameEl(t.team,t.ent));if(names[t.team]>1)a.append(el('span','cs-rc-tsub',t.program));a.append(el('span','cs-rc-tsub',t.division));
      const tr=rtrack();tr.append(rpiece(rmedal('?','cs-rc-mghost'),rpick(t,st.cm),12,80));r.append(pill,a,tr,el('span','cs-rc-pct',rpc(rpick(t,st.cm))));s.append(r)})}
  if(P.length){s.append(el('div','cs-rc-hsub','Left out of the chances'));for(const p of P)s.append(...rpassRow(p,st,redo,true))}
  e.append(s);
  raceBottom(e,st,redo,[],youth?T.filter(t=>t.h>=4):null,R);
}
// After the event: the bids actually awarded (Varsity's reveal), our division's teams marked
function raceAwarded(e,tab,comp,R){const A=R.awarded||[];
  e.append(el('div','cs-h','Bids awarded at '+COMPN[comp]+' ('+COMPD[comp]+') · '+A.length));
  const order={'FULL PAID':0,'PAID':0,'PARTIAL PAID':1,'AT-LARGE':2,'AT LARGE':2,'WILD CARD':3};
  A.slice().sort((a,b)=>(order[String(a.bid).toUpperCase()]??9)-(order[String(b.bid).toUpperCase()]??9)).forEach(a=>{const ours=/san marcos/i.test(a.program)&&a.team===tab;
    const c=el('div','cs-card cs-slim'+(ours?' cs-ours':''));const row=el('div','cs-row');const m=el('div','cs-main');m.append(nameEl(a.program+' · '+a.team,null),el('div','cs-sub cs-small',a.division));row.append(m);
    const s=el('div','cs-score');s.append(el('div','cs-h0',a.bid));row.append(s);c.append(row);e.append(c)})}
(function(){if(document.getElementById('cs-race-css'))return;const st=document.createElement('style');st.id='cs-race-css';st.textContent=[
'.cs-team{--rc-hi:var(--cs-accent-text);--rc-lo:color-mix(in srgb,var(--cs-accent) 45%,#fff);--rc-tint:color-mix(in srgb,var(--cs-accent) 11%,#fff)}',
'.cs-rc-head,.cs-rc-call,.cs-rc-path,.cs-rc-laps,.cs-rc-heat,.cs-rc-list,.cs-rc-bottom{margin:0 0 12px}',
'.cs-rc-hrow{display:flex;justify-content:space-between;align-items:center;gap:8px}.cs-rc-h2{margin:0;font-family:var(--cs-hf);font-weight:800;font-size:16px}',
'.cs-rc-body{font-size:12.5px;line-height:1.4;color:#565b61;margin-top:4px}.cs-rc-body b{color:#1f1f1f}',
'.cs-rc-ibtn{flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid #565b61;background:transparent;color:#565b61;font:inherit;font-size:13px;font-weight:700;padding:0;cursor:pointer}',
'.cs-rc-ipanel{border:1px solid #dfe2e6;background:#f8f9fa;border-radius:10px;padding:10px 12px;margin-top:6px;font-size:12.5px;line-height:1.45;color:#3c4148}.cs-rc-ipanel p{margin:6px 0 0}',
'.cs-rc-call{border:2px solid var(--rc-hi);border-radius:12px;background:var(--rc-tint);padding:12px 14px;display:flex;flex-direction:column;gap:6px}',
'.cs-rc-call.cs-rc-grey{border-color:#9aa1aa;background:#f1f2f4}.cs-rc-grey .cs-rc-bigw{color:#4a4f55}',
'.cs-rc-bigrow{display:flex;align-items:center;gap:10px}.cs-rc-big{font-family:var(--cs-hf);font-weight:800;font-size:30px;line-height:1;color:var(--rc-hi)}',
'.cs-rc-bigt{display:flex;flex-direction:column}.cs-rc-bigw{font-size:15px;font-weight:700;color:#1f1f1f}.cs-rc-bigs{font-size:12px;color:#3c4148}',
'.cs-rc-bar{height:8px;border-radius:4px;background:#fff;overflow:hidden;display:flex}.cs-rc-path .cs-rc-bar,.cs-rc-lad .cs-rc-bar{height:10px;background:#eceef1}',
'.cs-rc-b1{background:var(--rc-hi)}.cs-rc-b2{background:var(--rc-lo)}',
'.cs-rc-leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:#1f1f1f}.cs-rc-leg>span{display:inline-flex;align-items:center;gap:6px}',
'.cs-rc-sw1,.cs-rc-sw2{width:10px;height:10px;border-radius:3px;display:inline-block}.cs-rc-sw1{background:var(--rc-hi)}.cs-rc-sw2{background:var(--rc-lo)}',
'.cs-rc-sub{font-size:13px;line-height:1.4;color:#3c4148}.cs-rc-dim{font-size:12px;color:#565b61}.cs-rc-addnote{font-size:12.5px;font-weight:700;color:#7a4a00}',
'.cs-rc-path,.cs-rc-drop{border:1px solid #dfe2e6;border-radius:12px;background:#f8f9fa}.cs-rc-drop{background:#fff}',
'.cs-rc-droph{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border:0;background:transparent;padding:0 12px;font:inherit;color:#1f1f1f;cursor:pointer}',
'.cs-rc-dropt{font-family:var(--cs-hf);font-weight:800;font-size:15px;text-align:left}.cs-rc-chev{display:inline-flex}.cs-rc-up{transform:rotate(180deg)}',
'.cs-rc-dropb{display:flex;flex-direction:column;gap:8px;padding:0 12px 12px}.cs-rc-ptxt{font-size:13px;line-height:1.45;color:#3c4148}',
'.cs-rc-lt{font-family:var(--cs-hf);font-weight:800;font-size:14px;margin-top:4px}.cs-rc-ls{font-size:12.5px;line-height:1.4;color:#565b61}',
'.cs-rc-lad{display:grid;grid-template-columns:40px minmax(0,1fr) 46px;align-items:center;gap:10px;min-height:34px}.cs-rc-ls1,.cs-rc-lp{font-family:var(--cs-hf);font-weight:800;font-size:15px}.cs-rc-lp{font-size:14px;text-align:right}',
'.cs-rc-laptabs{display:flex;gap:4px}.cs-rc-laptabs button{min-height:38px;min-width:88px;border:0;border-radius:12px 12px 0 0;padding:0 16px;font-family:var(--cs-hf);font-weight:800;font-size:14px;letter-spacing:.04em;background:#eceef1;color:#4a4f55;cursor:pointer}',
'.cs-rc-laptabs button.cs-on{background:var(--rc-lo);color:#1f1f1f}',
'.cs-rc-box{position:relative;border:12px solid var(--rc-lo);border-radius:0 34px 34px 34px;background:#fff;padding:12px 6px;display:flex;flex-direction:column;gap:5px;touch-action:pan-y}',
'.cs-rc-boxdash{position:absolute;inset:-7px;border:1.5px dashed #fff;border-radius:0 28px 28px 28px;pointer-events:none}',
'.cs-rc-boxflag{position:absolute;right:-12px;top:38%;width:12px;height:26px;background:conic-gradient(#1f1f1f 25%,#fff 0 50%,#1f1f1f 0 75%,#fff 0) 0 0/6px 6px}',
'.cs-rc-boxarr{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);height:12px;display:flex;align-items:center;gap:18px}',
'.cs-rc-boxsub{font-size:13px;font-weight:700;padding:0 4px}.cs-rc-colh{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;color:#565b61;padding:0 4px}',
'.cs-rc-lvrow{display:grid;grid-template-columns:48px 62px minmax(0,1fr) 38px;align-items:center;gap:5px;min-height:50px;padding:3px 6px;border-radius:10px;border:2px solid transparent;background:#f8f9fa;cursor:pointer}',
'.cs-rc-lvrow.cs-rc-mine{background:var(--rc-tint)}.cs-rc-lvrow.cs-rc-sel{border-color:var(--rc-hi)}.cs-rc-lvrow.cs-rc-out{background:#fef6e6;outline:1px solid #d9a441}',
'.cs-rc-pill{border-radius:6px;padding:3px 0;text-align:center;font-size:10.5px;font-weight:700;line-height:1.15;background:var(--rc-lo);color:#1f1f1f;white-space:pre-line}',
'.cs-rc-pill.cs-rc-paid{background:var(--rc-hi);color:#fff}.cs-rc-pill.cs-rc-outp{background:#7a4a00;color:#fff}.cs-rc-pill.cs-rc-dimp{background:#eceef1;color:#565b61}',
'.cs-rc-lvn{display:flex;flex-direction:column;gap:1px;min-width:0}.cs-rc-lv{font-family:var(--cs-hf);font-weight:800;font-size:14px}.cs-rc-mine .cs-rc-lv,.cs-rc-mine .cs-rc-pct{color:var(--rc-hi)}',
'.cs-rc-lvn .cs-name{font-size:11px;font-weight:400;line-height:1.2;color:#565b61;overflow-wrap:anywhere}.cs-rc-none{font-size:11px;color:#565b61}',
'.cs-rc-track{position:relative;height:42px;display:block}.cs-rc-lane{position:absolute;left:0;right:8px;top:50%;border-top:2px dashed #c3c8cf}',
'.cs-rc-flag{position:absolute;right:0;top:4px;bottom:4px;width:8px;background:conic-gradient(#1f1f1f 25%,#fff 0 50%,#1f1f1f 0 75%,#fff 0) 0 0/8px 8px;border-radius:2px}',
'.cs-rc-medal{position:absolute;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;--m:#3a3f46}',
'.cs-rc-medal.cs-rc-mmine{--m:var(--rc-hi)}.cs-rc-medal.cs-rc-mghost{--m:#9aa1aa}.cs-rc-medal.cs-rc-mpass{--m:#b07a1e}',
'.cs-rc-rib{display:flex;gap:3px;margin-bottom:-3px}.cs-rc-rib i{display:block;width:6px;height:9px;background:var(--m);transform:skewX(12deg)}.cs-rc-rib i+i{transform:skewX(-12deg)}',
'.cs-rc-coin{min-width:44px;height:26px;padding:0 4px;box-sizing:border-box;border-radius:13px;background:var(--m);border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.35);color:#fff;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800}',
'.cs-rc-mega{position:absolute;top:50%;transform:translate(-50%,-50%);display:flex;pointer-events:none}',
'.cs-rc-pct{font-family:var(--cs-hf);font-weight:800;font-size:14px;text-align:right}',
'.cs-rc-tapnote{font-size:12.5px;color:#565b61;text-align:center;margin-top:10px}',
'.cs-rc-heat,.cs-rc-list{display:flex;flex-direction:column;gap:6px;border-top:1px solid #dfe2e6;padding-top:12px}.cs-rc-list{border-top:0;padding-top:0}',
'.cs-rc-hh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.cs-rc-list .cs-rc-hh{align-items:flex-end}',
'.cs-rc-h3{margin:0;font-family:var(--cs-hf);font-weight:800;font-size:15px}.cs-rc-hsub{font-size:12.5px;color:#565b61}',
'.cs-rc-dd{position:relative;display:flex;flex-direction:column;align-items:flex-end;gap:2px}.cs-rc-ddl{font-size:11.5px;color:#565b61}',
'.cs-rc-ddb{display:flex;align-items:center;gap:8px;min-height:36px;border:1px solid #aab0b8;border-radius:8px;background:#fff;padding:0 10px;font:inherit;font-size:13.5px;font-weight:700;color:#1f1f1f;cursor:pointer}',
'.cs-rc-ddlist{position:absolute;top:100%;right:0;z-index:5;margin-top:4px;min-width:150px;border:1px solid #c3c8cf;border-radius:10px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.14);overflow:hidden}',
'.cs-rc-ddlist button{display:block;width:100%;min-height:40px;border:0;background:#fff;padding:0 12px;font:inherit;font-size:13.5px;text-align:left;color:#1f1f1f;cursor:pointer}.cs-rc-ddlist button.cs-on{background:#eef2f6;font-weight:700}',
'.cs-rc-trow,.cs-rc-yrow{display:grid;grid-template-columns:132px minmax(0,1fr) 40px;align-items:center;gap:8px;min-height:50px;padding:4px 8px;border-radius:10px;border:1px solid #dfe2e6;background:#f8f9fa}',
'.cs-rc-yrow{grid-template-columns:50px minmax(0,1.1fr) minmax(0,1fr) 38px;gap:6px}.cs-rc-yrow .cs-rc-pill{font-size:11px}',
'.cs-rc-trow.cs-rc-mine,.cs-rc-yrow.cs-rc-mine{border:2px solid var(--rc-hi);background:var(--rc-tint)}.cs-rc-ghost{background:#fff;border-style:dashed}.cs-rc-passrow{background:#fef6e6;border-color:#d9a441}.cs-rc-xrow{opacity:.55}.cs-rc-xrow .cs-rc-xb{opacity:1}.cs-rc-tn .cs-chip{align-self:flex-start}.cs-rc-lvnote{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-4px 0 6px 6px;padding:6px 10px;border-radius:10px;background:#fbf8f1;font-size:13px}.cs-rc-xb{align-self:flex-start;width:auto;margin:4px 0 0}.cs-rc-xb.cs-on{background:#fff;color:#7a4a00}.cs-rc-behind{color:#6b5a2e}.cs-passly{background:#eef0f4;color:#434a5a;border-color:#c5ccd8}.cs-xcl{background:#eceff3;color:#59606e;border-color:#cdd2db}.cs-rc-xb{min-height:28px;padding:0 12px;font-size:12px}',
'.cs-rc-tn{display:flex;flex-direction:column;gap:1px;min-width:0}.cs-rc-tn .cs-name{font-size:13.5px;font-weight:700;line-height:1.2;overflow-wrap:anywhere}',
'.cs-rc-tsub{font-size:11px;color:#565b61;line-height:1.3}.cs-rc-scl{display:flex;align-items:center;flex-wrap:wrap}.cs-rc-icons{display:flex;align-items:center;margin:0}.cs-rc-icrow{grid-column:1/-1;gap:12px;margin:-4px 0 2px}.cs-rc-yrow .cs-rc-icrow{padding-left:56px}',
'.cs-rc-icons .cs-ico{color:var(--rc-hi);border:0;background:none;padding:0}',
'.cs-rc-hold{display:flex;flex-wrap:wrap;align-items:center;gap:2px 5px;margin-top:2px}.cs-rc-holdp{background:var(--rc-lo);color:#1f1f1f;border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:700;line-height:1.4;white-space:nowrap}.cs-rc-holdn{font-size:10.5px;color:#565b61;white-space:nowrap}',
'.cs-rc-sheet{margin:-2px 0 2px}',
'.cs-rc-grp{border:1px dashed #aab0b8;border-radius:10px;background:#fff}.cs-rc-grph{display:grid;grid-template-columns:132px minmax(0,1fr) 40px;align-items:center;gap:8px;min-height:50px;width:100%;border:0;background:transparent;padding:4px 8px;font:inherit;text-align:left;color:#1f1f1f;cursor:pointer}',
'.cs-rc-grph b{font-size:13.5px}.cs-rc-grpl{display:flex;flex-direction:column;padding:0 8px 6px}.cs-rc-unrow,.cs-rc-lprow{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px;border-top:1px solid #dfe2e6;padding:4px}',
'.cs-rc-lprow{border:1px solid #d9a441;background:#fef6e6;border-radius:10px;padding:4px 10px}.cs-rc-drop .cs-rc-lprow .cs-chip{white-space:nowrap}',
'.cs-rc-addb{min-height:36px;border-radius:999px;padding:0 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap;border:1.5px solid #7a4a00;background:#fff;color:#7a4a00}.cs-rc-addb.cs-on{background:#7a4a00;color:#fff}',
'.cs-rc-bottom{display:flex;flex-direction:column;gap:8px;border-top:1px solid #dfe2e6;padding-top:12px}',
'.cs-rc-why{color:#7a4a00}',
'.cs-rc-empty{border:1px dashed #c3c8cf;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#565b61}',
'.cs-rc-divd{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:12.5px;font-weight:700;color:var(--rc-hi)}.cs-rc-divd i{flex:1 1 0;border-top:2px dashed var(--rc-lo)}',
'@media (max-width:380px){.cs-rc-trow,.cs-rc-grph{grid-template-columns:112px minmax(0,1fr) 38px}}'
].join('');document.head.append(st)})();
(function(){if(document.getElementById('cs-live-css'))return;const st=document.createElement('style');st.id='cs-live-css';st.textContent=
'.cs-live{border-radius:12px;padding:8px 12px;margin:4px 0 10px;background:var(--color-panel);border:1px solid var(--color-border-line)}'+
'.cs-live-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cs-live-st{font-family:var(--cs-hf);font-weight:800}.cs-live-upd{margin-left:auto}'+
'.cs-live-dot{width:9px;height:9px;border-radius:50%;background:#9ca3af;flex:none}.cs-live-day1 .cs-live-dot{background:#dc2626;animation:cslive 1.6s infinite}.cs-live-final .cs-live-dot{background:#16a34a}'+
'@keyframes cslive{50%{opacity:.25}}.cs-live-test{margin-top:4px;color:#92400e}'+
'.cs-live-tg .cs-sub{margin:4px 0 8px}.cs-tg-grid{display:grid;grid-template-columns:1fr auto auto;gap:6px 14px;align-items:baseline;font-variant-numeric:tabular-nums}.cs-tg-grid .cs-r{text-align:right}'+
'.cs-tg-goal{font-weight:600}.cs-live-days{display:flex;gap:10px;flex-wrap:wrap}.cs-lv-typ{display:block;margin-top:2px}.cs-lv-typ b{font-weight:700;color:var(--cs-accent-text)}.cs-lv-links{gap:10px;margin-top:2px}.cs-lv-vl{display:inline-flex;align-items:center;gap:1px}.cs-lv-vt{font-size:11px;color:#565b61;font-weight:600}'+
'.cs-lv-pdf{display:inline-flex;align-items:center;gap:5px;margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:.02em;color:var(--cs-accent-text);text-decoration:none;text-transform:uppercase}.cs-lv-pdf svg{width:20px;height:20px}'+
'.cs-lv-warn{background:#fef3c7;color:#78350f;border:1px solid #f59e0b;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:13px;line-height:1.4}'+
'.cs-lv-sheet{border:1px solid #c3c8cf;background:#fff;border-radius:10px;padding:6px 10px;margin-top:6px;font-size:12.5px;color:#3c4148;overflow-x:auto}.cs-lv-grid{display:grid;grid-template-columns:auto repeat(4,minmax(0,1fr));gap:3px 8px;align-items:baseline;font-variant-numeric:tabular-nums;white-space:nowrap}.cs-lv-evc{color:var(--cs-accent-text)}'+
'.cs-sl{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.02em;border-radius:5px;padding:1px 6px;margin-right:5px;text-transform:uppercase}.cs-sl-fin{background:#dcfce7;color:#166534}.cs-sl-d1{background:#dbeafe;color:#1e40af}.cs-sl-avg{background:#eef0f3;color:#4b5563}.cs-sl-sm{font-size:9.5px;padding:0 5px;margin:1px 0 0;width:max-content}.cs-sl-none{background:transparent;color:#6b7280;text-transform:none;padding:0}.cs-rc-sline{display:flex;align-items:center;margin-top:2px}.cs-sl-v{font-size:13px;color:#1f2328}.cs-rc-stat{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 12px;font-size:12.5px}.cs-rc-statt{font-weight:700;width:100%}.cs-rc-statc{display:inline-flex;align-items:center}.cs-rc-statc b{font-size:13px}.cs-lv-grid b{text-align:right;font-weight:700}.cs-lv-hd{font-size:11px;color:#6b7280;text-align:right}.cs-lv-shl{font-weight:600;white-space:nowrap}.cs-lv-ev{display:block;border-top:1px solid #e5e7eb;margin-top:5px;padding-top:4px;font-variant-numeric:tabular-nums}';document.head.append(st)})();
})();
