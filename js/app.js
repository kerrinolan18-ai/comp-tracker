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
const NVV={'steeleathleticscoloradosprings|hydro':['https://youtu.be/WCLRw8mUsXE','TSN · Nov 8, 2026'],'rockcheercompany|lavagirls':['https://youtu.be/Kqybb3vHNXI','TSN · Nov 8, 2026'],'steeleathleticsnorthernco|poprocks':['https://youtu.be/lcBkJEUoc6Y','TSN · Nov 8, 2026'],'steeleathleticsnorthernco|bombshells':['https://youtu.be/i106jwu8dCw','TSN · Nov 8, 2026'],'steeleathleticsdenver|cobalt':['https://youtu.be/hZMl2YIXFaw','TSN · Nov 8, 2026'],'rockcheercompany|lovebugs':['https://youtu.be/2Hu74PgDCIo','TSN · Nov 8, 2026']};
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
  if(src)mark(a,src,field,key);return a}
// last season's video shown where this season's would be: grey icon with a 25-26 badge (position unchanged)
function isLastLab(l){return /\(last season\)|^\s*2025-26/i.test(String(l||''))}
function lastSzn(a){if(a){a.classList.add('cs-ico-last');const t='Last season’s video (2025-26)'+(a.title?' · '+a.title.replace(/^Watch video · /,'').replace(/\s*\(last season\)/i,''):'');a.title=t;a.setAttribute('aria-label',t)}return a}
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
function wscore(avg,n,m){if(avg==null)return null;n=n||0;return (n*avg+WK*m)/(n+WK)}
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
  if(us){e.append(document.createTextNode(tab+' ranks '),el('b',null,ord(us.rank)),document.createTextNode(' of '+D.now.length+' teams with a 2026-27 score in '+DIVNAME[tab]+' by weighted average ('),el('b',null,f2(us.w)),document.createTextNode('; season average '+f2(us.s.avg)),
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
    el('p',null,'This season and last season are kept separate. “This season” ranks every D1 Elite team in '+DIVNAME[tab]+' that has a 2026-27 score by a weighted score: its average event score this season, pulled toward the division average by the equivalent of '+WK+' events, so a team with one high score does not outrank a team that scored almost as high across many events. The weighted average is shown in large type, with the plain average below it. Varsity events count for every team; for '+tab+', non-Varsity scores entered in Our Season count until it has a Varsity score. Green is how far the average is above the team’s lowest 2026-27 score, red how far below its highest. Tap a section heading to collapse it, and any team name for its overview.'),
    el('p',null,'“Last season” lists teams on a team list or the Division Teams sheet that have not competed yet this season, with their 2025-26 average in this division. Dashed cards were in a different division last season. Amber cards may decline bids. Teams of the other size are left out; teams with no known size are tagged.'));
  const wantN=true,wantL=true;
  const secN=el('details','cs-sec cs-now');secN.open=true;secN.append(el('summary','cs-h','This season · 2026-27 · '+D.now.length+' teams'));
  if(!D.now.length)secN.append(el('p','cs-sub','No 2026-27 scores yet.'));
  for(const x of D.now)secN.append(teamCard(x.r,x,D.P));if(wantN)e.append(secN);
  if(wantL&&D.last.length){const secL=el('details','cs-sec');secL.open=true;secL.append(el('summary','cs-h','Last season · 2025-26 · not yet competed this season · '+D.last.length));for(const r of D.last)secL.append(lastCard(r));e.append(secL)}
  {const us=D.now.find(x=>x.r.ours);if(us)pinUs(e,tab,ord(us.rank)+' of '+D.now.length,f2(us.w),'weighted avg');}
  if(wantL&&D.none.length){const d=el('details','cs-card cs-detail');d.append(el('summary',null,D.none.length+' teams with no scores yet (2025-26 or 2026-27)'));for(const r of D.none)d.append(lastCard(r));e.append(d)}
});
function topThree(tab,D){
  const box=el('div','cs-card cs-top3');box.append(el('div','cs-h0','Top 3 this season · '+DIVNAME[tab]),el('div','cs-sub cs-small','Ranked by weighted average'));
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
  const sub=el('div','cs-sub');sub.append(val('span',null,r.location||'','teams','location',r.key),document.createTextNode(r.location?' · ':''),val('span',null,r.size==='Unknown'?'size unknown':r.size,'teams','size',r.key));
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
      if(!x.r.other_size&&(x.r.size==='Unknown'||!x.r.size)){const c=el('div','cs-chips');c.append(chip('size unknown'));td.append(c)}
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
function evtBlock(name,date,place,brk,es,rd,src,key){
  rd=JA(rd);
  const b=el('div','cs-evt');b.append(el('div','cs-evt-name',name));const kv=el('dl','cs-kv');
  const add=(k,v,f)=>{const dd=el('dd',null,v);if(src&&f)mark(dd,src,f,key);kv.append(el('dt',null,k),dd)};
  add('Date',date,'date');add('Place',place?ord(place)+(brk?' (break '+brk+')':''):'—','rank');add('Event score',f2(es),'es');
  const fin=rd.filter(x=>x.round==='Finals'||x.round==='Day 2');const pre=rd.filter(x=>!(x.round==='Finals'||x.round==='Day 2'));
  if(fin.length)add(fin[0].round==='Day 2'?'Day 2 score':'Finals score',rdLine(fin[0]));
  for(const x of pre)add(x.round==='Day 1'?'Day 1 score':(x.round+' score'),rdLine(x));
  if(!pre.length&&fin.length)add('Prelims score','— (one-round event)');
  if(!fin.length&&!pre.length)add('Scores','—');
  b.append(kv);return b}
function teamCard(r,x,P){
  const s=x.s;const c=el('div','cs-card'+(r.ours?' cs-ours':'')+(r.passing?' cs-pass':''));c.id=cardId('team',r.key);
  const row=el('div','cs-row');row.append(el('div','cs-rank',String(x.rank)));
  const m=el('div','cs-main');teamHead(r,m);
  const ch=compChips(r);if(s.manual.length)ch.unshift(chip('includes non-Varsity'));chips(m,ch);
  const n=el('div','cs-sub');n.append(el('span','cs-good','+'+f2(s.avg-s.lo)+' vs low'),document.createTextNode('  ·  '),el('span','cs-bad',f2(s.avg-s.hi)+' vs high'));m.append(n);
  links(m,r,'teams');
  if(s.ev.length||s.manual.length){const d=el('details','cs-detail');d.append(sheetSum(s.n+' event'+(s.n>1?'s':'')+' this season'));
    for(const p of s.ev)d.append(evtBlock(p.event,p.date,p.rank,p.brk,p.es,p.rd||[],'results_2627',p.key));
    for(const mr of s.manual){const rd=mr.ps2!=null?[{round:'Day 1',ps:mr.ps1,ded:mr.ded1||0},{round:'Day 2',ps:mr.ps2,ded:mr.ded2||0}]:[{round:'Finals',ps:mr.ps1,ded:mr.ded1||0}];
      d.append(evtBlock((COMPN[mr.comp]||mr.comp)+' (non-Varsity)',COMPD[mr.comp]||'',mr.place,'',mr.es,rd,null,null))}
    m.append(d)}
  row.append(m);
  const sc=el('div','cs-score');if(x.w!=null)sc.append(el('div','cs-big',f2(x.w)),el('div','cs-sub','weighted avg · '+s.n+' event'+(s.n>1?'s':'')),el('div','cs-sub cs-small','avg '+f2(s.avg)));else sc.append(el('div','cs-big',f2(s.avg)),el('div','cs-sub','avg · '+s.n+' event'+(s.n>1?'s':'')));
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
dash.draw('comp',e=>{
  const tab=e.dataset.tab;if(!status(e,['competitions','bids','bidfield','bidinfo','lastcomp','lastbids']))return;
  const sec=e.closest('.cs-team');const comp=compOf(sec);
  const mode=(sec.querySelector('.cs-mode button[aria-pressed="true"]')||{dataset:{mode:'division'}}).dataset.mode;
  const yr=seasonSel(sec);
  {const bt=sec.querySelector('.cs-btype');if(bt)bt.hidden=mode!=='bid'||comp==='SUPER6'}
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
  }else bidView(e,tab,comp,sec);
});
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
  for(const mr of man){const rd=mr.ps2!=null?[{round:'Day 1',ps:mr.ps1,ded:mr.ded1||0},{round:'Day 2',ps:mr.ps2,ded:mr.ded2||0}]:[{round:'Finals',ps:mr.ps1,ded:mr.ded1||0}];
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
    el('p',null,'Teams are listed by weighted season average: the average event score pulled toward this field’s average by the equivalent of '+WK+' events, so one high score does not outrank a steadier record. Grey numbers are last season’s, for teams with no 2026-27 score yet. A team that already holds a bid can only compete for a better one. Amber cards may decline bids; they stay in the list and are left out of the chances.'));
  if(tab==='Blush')w.append(el('p',null,'Blush is in Level 1, which uses a 46-point raw score. Varsity converts every level to the same 100-point performance score, so the scores here compare directly. Bids at Champs rotate by level, so Blush competes with the other L1 teams for the L1 spot.'));
  hrow.append(d);e.append(hrow);
  const sortF=(a,b)=>((b.__w.cur)-(a.__w.cur))||((b.__w.v!=null)-(a.__w.v!=null))||((b.__w.v||0)-(a.__w.v||0));
  const ES=elig.sort(sortF);ES.forEach((f,k)=>e.append(bidCard(f,tab,false,k+1)));
  {const k=ES.findIndex(f=>f.ours);if(k>=0)pinUs(e,tab,ord(k+1)+' of '+ES.length,f2(ES[k].__w.v),'weighted '+ES[k].__w.lab)}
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
  if(h.v!=null)s.append(el('div','cs-big'+(h.cur?'':' cs-dim'),f2(h.v)),el('div','cs-sub','weighted '+h.lab),el('div','cs-sub cs-small','avg '+f2(h.a)));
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
      const kv=el('dl','cs-kv');
      const add=(k,v,f)=>{kv.append(el('dt',null,k),markId(el('dd',null,v),f,mr.id))};
      add('Day 1 raw',f2(mr.raw1),'raw1');add('Day 1 deductions',f2(mr.ded1),'ded1');add('Day 1 performance',f2(mr.ps1),'ps1');
      if(mr.raw2!=null){add('Day 2 raw',f2(mr.raw2),'raw2');add('Day 2 deductions',f2(mr.ded2),'ded2');add('Day 2 performance',f2(mr.ps2),'ps2');add('Weighting',Math.round(mr.w1)+'% / '+(100-Math.round(mr.w1))+'%','w1')}
      add('Event score',f2(mr.es),'es');if(mr.place)add('Place',String(mr.place),'place');
      det.append(kv);m.append(det);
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
  infoRow(e,el('p',null,'Last season’s D1 Elite teams in '+DIVNAME[tab]+'. “All comps” ranks by a weighted 2025-26 score: the season average of event scores (The Summit or Youth Summit included), pulled toward the division average by the equivalent of '+WK+' events, so one high score from a single event does not outrank a slightly lower average across many events. The weighted score is shown in large type, with the plain season average and the highest single performance score below it. Placements note A/B/C breaks (with the overall place across the whole division) and ties; a single competition ranks by event score across the whole division (A/B breaks combined, the break placement is shown too); “All Nationals” ranks by the best event score at Jamfest, CHEERSPORT or NCA. A team keeps one card even if it was listed under two names or has been renamed since. Tags show what we know about each team this season: “Competing in …” when it has a 2026-27 score or is on a team list in another division; grey “Not seen yet this season” when it has no 2026-27 Varsity score at any level, is not on the Champs or NCA team list and is not on the Division Teams sheet (most teams have not competed yet this early); rose “Not competing this season” only once confirmed. Dashed cards were in a different division last season. Amber cards may decline bids.'));
  const C=f==='ALL'||f==='NAT'?null:(f==='YE'?yeInfo(tab):LCOMP[f]);
  let rows;
  if(f==='ALL'){const pool=L.filter(r=>r.same_division&&r.avg_2526!=null);const m=pool.length?pool.reduce((a,r)=>a+r.avg_2526,0)/pool.length:0;
    rows=L.map(r=>({r,sc:r.avg_2526,w:wscore(r.avg_2526,r.n_2526,m),lab:'season avg · '+(r.n_2526||0)+' event'+(r.n_2526===1?'':'s'),hi:r.high_ps})).sort((a,b)=>((+!!(b.r.same_division||b.r.ours))-(+!!(a.r.same_division||a.r.ours)))||((a.w==null)-(b.w==null))||((b.w||0)-(a.w||0)))}
  else if(f==='NAT')rows=L.map(r=>{const xs=['jamfest_es','cheersport_es','nca_es'].map(k=>r[k]).filter(x=>x!=null);return {r,sc:xs.length?Math.max(...xs):null,lab:'best Nationals'}}).filter(x=>x.sc!=null).sort((a,b)=>b.sc-a.sc);
  else rows=L.filter(r=>r[C[1]]!=null||r[C[0]]).map(r=>({r,sc:r[C[1]],lab:'event score'})).sort((a,b)=>(b.sc||0)-(a.sc||0));
  const gone=L.filter(r=>stOf(r)==='unseen').length;
  e.append(el('div','cs-h',(C?C[2]+' · '+C[3]:(f==='NAT'?'All Nationals · Jamfest, CHEERSPORT, NCA':'All competitions · 2025-26'))+' · '+rows.length+' teams'));
  if(f==='ALL'&&gone)e.append(el('p','cs-sub',gone+' of these teams have not been seen yet this season (grey tag). That means no 2026-27 Varsity score at any level through Dec 6, 2026 and not on the Champs or NCA team list or the Division Teams sheet. Most teams have not competed yet this early, so this does not mean they are not competing.'));
  if(!rows.length)e.append(el('p','cs-sub','No teams from this division at this competition.'));
  {const k=rows.findIndex(x=>x.r.ours);if(k>=0&&rows[k].sc!=null)pinUs(e,tab,ord(k+1)+' of '+rows.length,Number(rows[k].w!=null?rows[k].w:rows[k].sc).toFixed(2),(rows[k].w!=null?'weighted ':'')+rows[k].lab);}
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
    row.append(m);const s=el('div','cs-score');if(x.w!=null)s.append(el('div','cs-big',Number(x.w).toFixed(2)),el('div','cs-sub','weighted '+x.lab),el('div','cs-sub cs-small','avg '+Number(x.sc).toFixed(2)));else s.append(el('div','cs-big',x.sc==null?'—':Number(x.sc).toFixed(2)),el('div','cs-sub',x.lab));if(x.hi!=null)s.append(el('div','cs-sub cs-small','high '+Number(x.hi).toFixed(2)));row.append(s);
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
function liveBanner(e,r){const b=el('div','cs-live cs-live-'+r.status);
  const t=el('div','cs-live-top');t.append(el('span','cs-live-dot'),el('span','cs-live-st',r.status==='predicted'?'Waiting for scores':LVSTAT[r.status]));
  t.append(el('span','cs-sub cs-live-upd','Updated '+liveTime(r.updated)));b.append(t);
  if(r.test)b.append(el('div','cs-sub cs-live-test','Test: '+r.event+' ('+r.dates+'), with '+r.us_program+' · '+r.us_team+' standing in for '+r.tab+'.'));
  else if(r.status==='predicted')b.append(el('div','cs-sub','Predictions below. Actual scores replace them as Varsity posts '+r.tab+'’s division.'));
  e.append(b)}
function tgtVal(x){if(x==null)return '—';if(x>100)return 'Not possible';if(x<80)return 'Any score';return f2(x)}
function liveTargets(e,r){const T=r.targets;if(!T||!T.items||!T.items.length)return;const us=(r.teams||[]).find(t=>t.ours);if(!us||!us.d1)return;
  const c=el('div','cs-card cs-live-tg');const hr=el('div','cs-ov-hrow');hr.append(el('div','cs-h0','Day 2 targets'));
  const d=el('details','cs-info cs-ov-info');const s=el('summary');s.setAttribute('aria-label','How Day 2 targets work');const w=el('div','cs-ipop');
  w.append(el('p',null,'The event score is 25% Day 1 and 75% Day 2. Each target is the Day 2 score (after deductions) '+r.tab+' needs for that finish.'),
    el('p',null,'Other teams’ Day 2 scores are simulated 10,000 times from their Day 1: last season, Day 2 averaged 0.24 above Day 1, plus most of any Day 1 deductions back, give or take about 1.2 points (2,279 Level 2-4 teams at two-day Varsity events).'),
    el('p',null,'Even chance: about 1 in 2. Likely: about 8 in 10.'));
  d.append(s,w);hr.append(d);c.append(hr);
  c.append(el('div','cs-sub',r.tab+' is '+ord(T.place_now)+' of '+T.n+' after Day 1 with '+f2(us.d1.ps)+(us.d1.ded?' (−'+f2(us.d1.ded)+')':'')+'. A typical Day 2 would be about '+f2(T.typical)+'.'));
  const tb=el('div','cs-tg-grid');tb.append(el('span','cs-sub','Goal'),el('span','cs-sub cs-r','Even chance'),el('span','cs-sub cs-r','Likely'));
  for(const it of T.items){tb.append(el('span','cs-tg-goal',it.goal),el('b','cs-r',tgtVal(it.even)),el('span','cs-r',tgtVal(it.likely)))}
  c.append(tb);e.append(c)}
function liveDivision(e,tab,r){
  liveTargets(e,r);
  const T=r.teams||[];e.append(el('div','cs-h',(r.division||'Division')+' · '+T.length+(r.status==='final'?' · final':' · after Day 1')));
  for(const t of T){const c=el('div','cs-card'+(t.ours?' cs-ours':''));const row=el('div','cs-row');row.append(el('div','cs-rank',t.place?String(t.place):'·'));
    const m=el('div','cs-main');m.append(nameEl(t.program+' · '+t.team,null));
    const sub=el('div','cs-sub cs-live-days');
    if(t.d1&&!t.d2)sub.append(el('span',null,t.d1.ded?'−'+f2(t.d1.ded)+' deductions':'No deductions'));
    else if(t.d1)sub.append(el('span',null,'Day 1 '+f2(t.d1.ps)+(t.d1.ded?' (−'+f2(t.d1.ded)+')':'')));
    if(t.d2)sub.append(el('span',null,(t.d1?'Day 2 ':'')+f2(t.d2.ps)+(t.d2.ded?' (−'+f2(t.d2.ded)+')':'')));
    m.append(sub);const a=link(t.video,'▶ Watch Video');if(a){const L=el('div','cs-links');L.append(a);m.append(L)}
    row.append(m);const sc=el('div','cs-score');
    if(t.final!=null)sc.append(el('div','cs-big',f2(t.final)),el('div','cs-sub','event score'));
    else if(t.d1)sc.append(el('div','cs-big',f2(t.d1.ps)),el('div','cs-sub','Day 1'));
    row.append(sc);c.append(row);e.append(c);
    if(t.ours&&t.place)pinUs(e,tab,ord(t.place)+' of '+T.length,f2(t.final!=null?t.final:t.d1.ps),r.status==='final'?'event score':'Day 1')}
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
function liveView(e,tab,mode,sec,r){liveBanner(e,r);if(r.status==='predicted')return false;
  if(mode==='division')liveDivision(e,tab,r);else liveBids(e,tab,r,sec);return true}
(function(){if(document.getElementById('cs-live-css'))return;const st=document.createElement('style');st.id='cs-live-css';st.textContent=
'.cs-live{border-radius:12px;padding:8px 12px;margin:4px 0 10px;background:var(--color-panel);border:1px solid var(--color-border-line)}'+
'.cs-live-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cs-live-st{font-family:var(--cs-hf);font-weight:800}.cs-live-upd{margin-left:auto}'+
'.cs-live-dot{width:9px;height:9px;border-radius:50%;background:#9ca3af;flex:none}.cs-live-day1 .cs-live-dot{background:#dc2626;animation:cslive 1.6s infinite}.cs-live-final .cs-live-dot{background:#16a34a}'+
'@keyframes cslive{50%{opacity:.25}}.cs-live-test{margin-top:4px;color:#92400e}'+
'.cs-live-tg .cs-sub{margin:4px 0 8px}.cs-tg-grid{display:grid;grid-template-columns:1fr auto auto;gap:6px 14px;align-items:baseline;font-variant-numeric:tabular-nums}.cs-tg-grid .cs-r{text-align:right}'+
'.cs-tg-goal{font-weight:600}.cs-live-days{display:flex;gap:10px;flex-wrap:wrap}';document.head.append(st)})();
})();
