/* かなクエスト v2 — 日本小鎮集章之旅：程式邏輯 */
"use strict";

/* ===================== 小工具 ===================== */
const $=id=>document.getElementById(id);
function h(tag,cls,html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
function sampleN(a,n){ return shuffle(a).slice(0,n); }
function toast(m){ const t=$('toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),1800); }
const today=()=>new Date().toISOString().slice(0,10);

/* ===================== 新玩法題目併入總表（弱點統計用） ===================== */
const RD_ITEMS={};
for(const k in RD_Q) RD_ITEMS[k]=RD_Q[k].map((x,i)=>({id:'r:'+k+':'+i, type:'exam', ask:'看資料，選出正確答案', q:x.q, opts:x.opts, a:x.a, exp:x.exp, mat:x.mat}));
const LS_ITEMS=LS_SCENES.map(x=>({id:'s:'+x.id, type:'listen', ask:x.ask, audio:x.lines.map(l=>l.t).join(' '), lines:x.lines, opts:x.opts, a:x.a, exp:x.exp, place:x.place, icon:x.icon}));
function sbSentence(x){ return [x.pre, x.chunks.map(c=>c.join('')).join(' '), x.post].filter(Boolean).join(' ')+(x.post?'':'。'); }
const SB_ITEMS=SB.map(x=>Object.assign({}, x, {id:'b:'+x.id, type:'sb', front:sbSentence(x), meaning:x.zh}));
const RP_ITEMS={};
for(const k in RP_SCENES) RP_ITEMS[k]=RP_SCENES[k].steps.map((s,i)=>Object.assign({}, s, {id:'p:'+k+':'+i, type:'rp', front:s.choices.find(c=>c.ok).t, meaning:s.zh}));
[...Object.values(RD_ITEMS).flat(), ...LS_ITEMS, ...SB_ITEMS, ...Object.values(RP_ITEMS).flat()].forEach(it=>{ ALL[it.id]=it; });

/* ===================== 進度（與經典版共用同一份紀錄） ===================== */
const KEY='kanaQuest.v3';
let P=load();
function load(){
  let d={}; try{ d=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){}
  d.xp=d.xp||0; d.best=d.best||0;
  if(d.dailyDate!==today()){ d.dailyDate=today(); d.dailyCount=0; }
  d.dailyCount=d.dailyCount||0; d.stats=d.stats||{}; d.passed=d.passed||{}; d.stamps=d.stamps||{};
  d.theme=d.theme||'auto'; d.sound=d.sound!==false;
  for(const k in d.passed){ if(d.passed[k] && GROUPS[k] && !d.stamps['st-'+k]) d.stamps['st-'+k]=today(); } // 經典版已過關的課 → 補發印章
  return d;
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} }
function stat(id){ return P.stats[id]||{s:0,w:0}; }
function bumpStat(id,wrong){ const s=P.stats[id]||{s:0,w:0}; s.s++; if(wrong) s.w++; P.stats[id]=s; save(); }
function markLevel(w){ return w>=4?3 : w>=2?2 : 1; }
const GOAL=20;
const RANKS=[[0,'新手旅人','🎒'],[150,'見習旅人','🗺️'],[400,'小鎮常客','🎫'],[800,'集章達人','🏮'],[1500,'忍者旅人','🥷'],[2600,'小鎮名人','🏯']];
function rank(xp){ let r=RANKS[0]; for(const x of RANKS){ if(xp>=x[0]) r=x; } return r; }
function nextRank(xp){ for(const x of RANKS){ if(xp<x[0]) return x; } return null; }
function addXP(n){ P.xp+=n; save(); }

/* ===================== 主題 & 發音 ===================== */
function applyTheme(){ if(P.theme==='auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', P.theme); }
let jaVoice=null;
function pickVoice(){ const vs=speechSynthesis.getVoices(); jaVoice=vs.find(v=>/ja[-_]?JP/i.test(v.lang))||vs.find(v=>/^ja/i.test(v.lang))||null; }
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; }
function utter(text,pitch){ const u=new SpeechSynthesisUtterance(text); u.lang='ja-JP'; if(jaVoice) u.voice=jaVoice; u.rate=.82; if(pitch) u.pitch=pitch; return u; }
function say(text){ if(!P.sound || !('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); speechSynthesis.speak(utter(text)); }catch(e){} }
const PITCH={'女':1.3,'男':.8,'客人':1.15,'店員':1,'老師':.9,'廣播':1};
function sayLines(lines){ if(!P.sound || !('speechSynthesis' in window)) return;
  try{ speechSynthesis.cancel(); lines.forEach(l=>speechSynthesis.speak(utter(l.t, PITCH[l.who]||1))); }catch(e){} }
function speakItem(it){
  if(it.type==='vocab') say(it.read);
  else if(it.type==='grammar') say(it.q.replace('＿', it.a));
  else if(it.type==='listen') it.lines? sayLines(it.lines) : say(it.audio);
  else if(it.type==='exam') say(it.a);
  else if(it.type==='sb') say(it.front);
  else if(it.type==='rp') say(it.front);
  else say(it.front);
}

/* ===================== 小鎮與印章 ===================== */
const ZONES=[
  {id:'shrine', icon:'⛩️', name:'五十音神社', sub:'平假名・片假名', x:24, y:83, desc:'旅程的起點。先在神社把假名認熟，後面每一站都會用到。'},
  {id:'street', icon:'🏮', name:'單字商店街', sub:'10 間店・單字＋對話', x:73, y:69, desc:'每間店是一課單字。學會單字、跟店員對話、通過闖關測驗就能拿到店章，並打開下一間店。'},
  {id:'station', icon:'🚉', name:'文法車站', sub:'助詞・句型・組句', x:27, y:54, desc:'看文法看板、把字卡排成正確的句子，練到能自己組句。'},
  {id:'library', icon:'📚', name:'讀解圖書館', sub:'菜單・公告・短文', x:73, y:40, desc:'讀真實生活會看到的菜單、公告、便條和短文，找出關鍵資訊。'},
  {id:'radio', icon:'📻', name:'廣播電台', sub:'聽力情境', x:27, y:26, desc:'聽車站廣播、店員和朋友對話，抓出重點。（請開聲音）'},
  {id:'castle', icon:'🏯', name:'考場城堡', sub:'官方題・模擬考', x:66, y:11, desc:'最後一站。用官方公開試題和計時模擬考檢驗實力。'},
];
const VLES=Object.keys(GROUPS).filter(k=>GROUPS[k].type==='vocab');
function lessonUnlocked(k){ const i=VLES.indexOf(k); return i<=0 || !!P.stamps['st-'+VLES[i-1]] || !!P.passed[VLES[i-1]]; }
const STAMPS=[
  {id:'st-hs', zone:'shrine', mark:'あ', name:'平假名', how:'平假名試煉 20 題，答對 80%'},
  {id:'st-ks', zone:'shrine', mark:'ア', name:'片假名', how:'片假名試煉 20 題，答對 80%'},
  {id:'st-hd', zone:'shrine', mark:'が', name:'濁音・半濁音', how:'濁音試煉 15 題，答對 80%'},
  {id:'st-hy', zone:'shrine', mark:'きゃ', name:'拗音', how:'拗音試煉 15 題，答對 80%'},
  ...VLES.map((k,i)=>({id:'st-'+k, zone:'street', mark:String(i+1), name:RP_SCENES[k].shop.replace(/^\S+\s/,''), how:GROUPS[k].name+' 闖關測驗，答對 80%'})),
  {id:'st-gpart', zone:'station', mark:'は', name:'助詞', how:'助詞試煉，答對 80%'},
  {id:'st-gconj', zone:'station', mark:'ます', name:'句型', how:'句型試煉，答對 80%'},
  {id:'st-sb', zone:'station', mark:'組', name:'組句', how:'組句試煉 16 題，一次排對 80%'},
  {id:'st-rlife', zone:'library', mark:'看', name:'生活資料', how:'菜單・公告・便條 全部題目，答對 80%'},
  {id:'st-read', zone:'library', mark:'讀', name:'短文', how:'短文＋官方讀解 全部題目，答對 80%'},
  {id:'st-ls', zone:'radio', mark:'聞', name:'情境聽力', how:'6 個聽力情境，答對 80%'},
  {id:'st-li', zone:'radio', mark:'答', name:'即時應答', how:'應答＋聽取 15 題，答對 80%'},
  {id:'st-vocab', zone:'castle', mark:'字', name:'文字・語彙', how:'文字語彙試煉 20 題（含官方題），答對 80%'},
  {id:'st-gram', zone:'castle', mark:'文', name:'文法', how:'文法試煉 20 題（含官方題），答對 80%'},
  {id:'st-mock', zone:'castle', mark:'合', name:'模擬考合格', how:'模擬考 21 題・12 分鐘，答對 60%'},
];
const STAMP=Object.fromEntries(STAMPS.map(s=>[s.id,s]));
function zoneStamps(z){ return STAMPS.filter(s=>s.zone===z); }
function zoneGot(z){ return zoneStamps(z).filter(s=>P.stamps[s.id]).length; }
function nextStamp(){ return STAMPS.find(s=>!P.stamps[s.id] && (s.zone!=='street' || lessonUnlocked(s.id.slice(3)))); }
function award(id){
  if(P.stamps[id]) return false;
  P.stamps[id]=today(); P.xp+=30;
  if(id.startsWith('st-les')) P.passed[id.slice(3)]=true;
  save(); return true;
}
// 每個印章對應的挑戰
function stampTrial(id){
  const T={
    'st-hs':()=>startQuiz({title:'⛩️ 平假名試煉', items:sampleN(itemsOf('hs'),20), bag:itemsOf('hs'), kind:'trial', stampId:id}),
    'st-ks':()=>startQuiz({title:'⛩️ 片假名試煉', items:sampleN(itemsOf('ks'),20), bag:itemsOf('ks'), kind:'trial', stampId:id}),
    'st-hd':()=>startQuiz({title:'⛩️ 濁音試煉', items:sampleN(itemsOf('hd'),15), bag:itemsOf('hd'), kind:'trial', stampId:id}),
    'st-hy':()=>startQuiz({title:'⛩️ 拗音試煉', items:sampleN(itemsOf('hy'),15), bag:itemsOf('hy'), kind:'trial', stampId:id}),
    'st-gpart':()=>startQuiz({title:'🚉 助詞試煉', items:shuffle(itemsOf('gpart')), kind:'trial', stampId:id}),
    'st-gconj':()=>startQuiz({title:'🚉 句型試煉', items:shuffle(itemsOf('gconj')), kind:'trial', stampId:id}),
    'st-sb':()=>startSB(shuffle(SB_ITEMS.filter(x=>!x.official)), {title:'🚉 組句試煉', stampId:id}),
    'st-rlife':()=>startQuiz({title:'📚 生活資料試煉', items:shuffle([...RD_ITEMS.rlife,...RD_ITEMS.rmsg]), kind:'trial', stampId:id}),
    'st-read':()=>startQuiz({title:'📚 短文試煉', items:shuffle([...itemsOf('exread'),...itemsOf('oread')]), kind:'trial', stampId:id}),
    'st-ls':()=>startQuiz({title:'📻 情境聽力試煉', items:shuffle(LS_ITEMS), kind:'trial', stampId:id}),
    'st-li':()=>startQuiz({title:'📻 應答試煉', items:sampleN([...itemsOf('liresp'),...itemsOf('lihear')],15), kind:'trial', stampId:id}),
    'st-vocab':()=>startQuiz({title:'🏯 文字・語彙試煉', items:sampleN([...itemsOf('exyomi'),...itemsOf('exword'),...itemsOf('ov')],20), kind:'trial', stampId:id}),
    'st-gram':()=>startQuiz({title:'🏯 文法試煉', items:sampleN([...itemsOf('exgram'),...itemsOf('og')],20), kind:'trial', stampId:id}),
    'st-mock':()=>startMock(),
  };
  if(T[id]) return T[id]();
  if(id.startsWith('st-les')){ const k=id.slice(3); if(!lessonUnlocked(k)){ toast('🔒 先通過前一間店的闖關測驗'); return; }
    return startQuiz({title:RP_SCENES[k].shop+' 闖關測驗', items:shuffle(itemsOf(k)), bag:itemsOf(k), kind:'trial', stampId:id}); }
}

/* ===================== 路由 ===================== */
let S=null;            // 目前進行中的活動
let route='map';
function go(r){ if(location.hash!=='#'+r) location.hash=r; else render(); }
window.addEventListener('hashchange', render);
function leavePlay(){ if(S&&S.timer) clearInterval(S.timer); S=null; if('speechSynthesis' in window) try{ speechSynthesis.cancel(); }catch(e){} }
function render(){
  const r=location.hash.slice(1)||'map';
  if(r!=='play' && S) leavePlay();
  if(r==='play' && !S){ history.replaceState(null,'','#map'); return render(); }
  route=r; const [a,b]=r.split('/');
  const main=$('main'); main.innerHTML=''; main.className='main';
  document.body.classList.toggle('in-play', a==='play');
  const tab=a==='book'?'book':a==='weak'?'weak':a==='set'?'set':'map';
  document.querySelectorAll('.nav button').forEach(x=>x.setAttribute('aria-current', x.dataset.go===tab?'page':'false'));
  if(a==='map') renderMap(main);
  else if(a==='z') renderZone(main,b);
  else if(a==='shop') renderShop(main,b);
  else if(a==='book') renderBook(main);
  else if(a==='weak') renderWeak(main);
  else if(a==='set') renderSettings(main);
  else if(a==='play') renderPlay();
  else { history.replaceState(null,'','#map'); return render(); }
  if(a!=='play') window.scrollTo(0,0);
}
function back(){ if(history.length>1) history.back(); else go('map'); }

/* ===================== 共用元件 ===================== */
function topbar(title,sub,backTo){
  const t=h('div','topbar');
  t.innerHTML=`<button class="back" aria-label="返回">‹</button><div class="tb-txt"><div class="tb-title">${title}</div>${sub?`<div class="tb-sub">${sub}</div>`:''}</div>`;
  t.querySelector('.back').onclick=()=>go(backTo||'map');
  return t;
}
function booth(icon,title,desc,fn,opt={}){
  const b=h('button','booth'+(opt.locked?' locked':'')+(opt.got?' got':''));
  const right= opt.stamp ? `<span class="b-seal${opt.got?' on':''}">${opt.got?STAMP[opt.stamp].mark:'印'}</span>` : `<span class="b-arrow">›</span>`;
  b.innerHTML=`<span class="b-ic">${opt.locked?'🔒':icon}</span><span class="b-txt"><b>${title}</b><small>${desc}</small></span>${right}`;
  b.onclick=fn; return b;
}
function section(title,note){ const s=h('div','sec'); s.innerHTML=`<h3>${title}</h3>${note?`<p class="sec-note">${note}</p>`:''}`; return s; }
function zoneHero(z){
  const got=zoneGot(z.id), tot=zoneStamps(z.id).length;
  const d=h('div','hero');
  d.innerHTML=`<div class="hero-ic">${z.icon}</div><div class="hero-txt"><p>${z.desc}</p><div class="hero-seals">${zoneStamps(z.id).map(s=>`<span class="mini-seal${P.stamps[s.id]?' on':''}" title="${s.name}">${P.stamps[s.id]?s.mark:''}</span>`).join('')}<span class="hero-count">${got}/${tot}</span></div></div>`;
  return d;
}

/* ===================== 地圖首頁 ===================== */
function renderMap(main){
  const r=rank(P.xp), nr=nextRank(P.xp), got=Object.keys(P.stamps).filter(k=>STAMP[k]).length;
  const head=h('div','map-head');
  head.innerHTML=`<div class="mh-brand"><span class="mh-logo">かな</span><div><div class="mh-title">小鎮集章之旅</div><div class="mh-sub">JLPT N5 互動學習</div></div></div>
    <div class="mh-stats"><div><b>${r[2]} ${r[1]}</b><small>${P.xp} XP${nr?` · 再 ${nr[0]-P.xp} 升級`:''}</small></div>
    <div><b>${got}<span class="of">/${STAMPS.length}</span></b><small>印章</small></div>
    <div><b>${Math.min(P.dailyCount,GOAL)}<span class="of">/${GOAL}</span></b><small>今日題數</small></div></div>`;
  main.appendChild(head);

  const nx=nextStamp();
  const cont=h('div','continue');
  if(nx){ const z=ZONES.find(z=>z.id===nx.zone);
    cont.innerHTML=`<div class="ct-l"><small>下一站</small><b>${z.icon} ${z.name}・${nx.name}</b><span>${nx.how}</span></div><button class="btn solid">出發 ▶</button>`;
    cont.querySelector('button').onclick=()=> nx.zone==='street'? go('shop/'+nx.id.slice(3)) : go('z/'+nx.zone);
  } else { cont.innerHTML=`<div class="ct-l"><small>旅程完成</small><b>🎊 你集滿了全部印章！</b><span>可以到考場城堡多做幾回模擬考保持手感。</span></div>`; }
  main.appendChild(cont);

  const map=h('div','town');
  const W=360,H=600, pts=[{x:50,y:97},...ZONES.map(z=>({x:z.x,y:z.y}))].map(p=>({x:p.x*W/100,y:p.y*H/100}));
  let d=`M${pts[0].x} ${pts[0].y}`;
  for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i], my=(a.y+b.y)/2; d+=` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`; }
  const trees=[[40,470],[300,520],[320,300],[30,330],[200,140],[320,170],[60,120],[180,560],[150,250],[230,420],[110,400],[250,60]];
  map.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="var(--m-grass)"/>
    <path d="M0 40 Q 90 0 180 30 T 360 20 L360 0 L0 0Z" fill="var(--m-hill)"/>
    <path d="M-10 380 C 80 350, 120 430, 200 400 S 330 360, 370 395 L370 430 C 320 400, 250 450, 200 440 S 70 395, -10 425Z" fill="var(--m-river)"/>
    ${trees.map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="11" fill="var(--m-tree)"/><circle cx="8" cy="5" r="8" fill="var(--m-tree2)"/></g>`).join('')}
    <path d="${d}" fill="none" stroke="var(--m-road)" stroke-width="16" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="var(--m-dash)" stroke-width="2.5" stroke-dasharray="7 8" stroke-linecap="round"/>
  </svg><div class="pin start" style="left:50%;top:97%"><span>出發</span></div>`;
  ZONES.forEach((z,i)=>{
    const g=zoneGot(z.id), t=zoneStamps(z.id).length;
    const p=h('button','pin'+(g===t?' done':'')+(nx&&nx.zone===z.id?' next':''));
    p.style.left=z.x+'%'; p.style.top=z.y+'%';
    p.innerHTML=`<span class="pin-n">${i+1}</span><span class="pin-ic">${z.icon}</span><span class="pin-lb"><b>${z.name}</b><small>${g}/${t} 章</small></span>`;
    p.onclick=()=>go('z/'+z.id); map.appendChild(p);
  });
  main.appendChild(map);

  const tools=h('div','quick');
  tools.appendChild(booth('🎯','弱點複習','整理你最常答錯的字和題目',()=>go('weak')));
  tools.appendChild(booth('🏁','模擬考','21 題・12 分鐘，跨科目計時',()=>startMock()));
  main.appendChild(tools);
}

/* ===================== 各區 ===================== */
function renderZone(main,id){
  const z=ZONES.find(x=>x.id===id); if(!z){ go('map'); return; }
  main.appendChild(topbar(z.icon+' '+z.name, z.sub));
  main.appendChild(zoneHero(z));
  ({shrine:zShrine, street:zStreet, station:zStation, library:zLibrary, radio:zRadio, castle:zCastle})[id](main);
}
function stampBooths(main,zone){
  const s=section('🔴 集章試煉','通過就能把印章收進集章冊');
  zoneStamps(zone).forEach(st=>{ const got=!!P.stamps[st.id];
    s.appendChild(booth('📜', st.name+(got?'（已集章）':''), st.how, ()=>stampTrial(st.id), {stamp:st.id, got})); });
  main.appendChild(s);
}

/* ---- 五十音神社 ---- */
let shrineGroup='hs';
function zShrine(main){
  const KG={hs:'平假名',ks:'片假名',hd:'濁音',hy:'拗音'};
  const seg=h('div','seg');
  for(const k in KG){ const b=h('button','',KG[k]); b.setAttribute('aria-pressed',k===shrineGroup); b.onclick=()=>{ shrineGroup=k; render(); }; seg.appendChild(b); }
  const s1=section('📜 字表參拜','點一個字聽發音、看記憶小撇步。有紅點的是你答錯過的字。');
  s1.appendChild(seg); s1.appendChild(kanaChart(shrineGroup)); main.appendChild(s1);
  const s2=section('🎮 小遊戲');
  const label=KG[shrineGroup];
  s2.appendChild(booth('🃏',label+'・翻牌配對','翻開兩張牌，把假名和它的讀音配成一對',()=>{ const g=shrineGroup; startMatch(()=>kanaPairs(g),{title:'🃏 '+label+' 翻牌'}); }));
  s2.appendChild(booth('👂',label+'・聽音找字','聽發音，從 6 個字裡找出正確的那一個',()=>startFind(shrineGroup)));
  s2.appendChild(booth('✏️',label+'・自由練習','10 題四選一，不計分、看講解',()=>startQuiz({title:'✏️ '+label+' 練習', items:sampleN(itemsOf(shrineGroup),10), bag:itemsOf(shrineGroup)})));
  main.appendChild(s2);
  stampBooths(main,'shrine');
}
function gojuonLayout(data){
  const map={}; data.forEach(d=>map[d[1]]=d);
  const rows=[['a','i','u','e','o'],['ka','ki','ku','ke','ko'],['sa','shi','su','se','so'],['ta','chi','tsu','te','to'],['na','ni','nu','ne','no'],['ha','hi','fu','he','ho'],['ma','mi','mu','me','mo'],['ya',null,'yu',null,'yo'],['ra','ri','ru','re','ro'],['wa',null,null,null,'wo'],[null,null,'n',null,null]];
  const out=[]; for(const row of rows) for(const r of row) out.push(r&&map[r]?map[r]:null); return out;
}
function kanaChart(key){
  const g=GROUPS[key], cols=g.cols||5;
  const cells= g.layout==='gojuon'? gojuonLayout(g.data) : g.data;
  const box=h('div','chart'); box.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;
  cells.forEach((c,i)=>{
    if(!c){ box.appendChild(h('div','cell empty')); return; }
    const w=stat('k:'+c[0]).w;
    const b=h('button','cell',`<span class="ck">${c[0]}</span><span class="cr">${c[1]}</span>${w>0?`<span class="mark" data-lv="${markLevel(w)}"></span>`:''}`);
    b.onclick=()=>{
      const open=b.classList.contains('on');
      box.querySelectorAll('.cell.on').forEach(e=>e.classList.remove('on'));
      const old=box.querySelector('.cell-detail'); if(old) old.remove();
      say(c[0]); if(open) return; b.classList.add('on');
      const all=[...box.children]; const row=Math.floor(i/cols); const anchor=all[Math.min((row+1)*cols-1, all.length-1)];
      const d=h('div','cell-detail',`<div class="big">${c[0]}</div><div class="info"><b>唸作 <span class="rom">${c[1]}</span></b><p>${c[2]?'💡 '+c[2]:'多唸幾次、跟著手寫，很快就記住！'}${w>0?` · <span class="warn">曾答錯 ${w} 次</span>`:''}</p></div><button class="speak" aria-label="發音">🔊</button>`);
      d.querySelector('.speak').onclick=e=>{ e.stopPropagation(); say(c[0]); };
      anchor.after(d);
    };
    box.appendChild(b);
  });
  return box;
}
function kanaPairs(key){ return sampleN(itemsOf(key),6).map(it=>({id:it.id, a:`<span class="mj">${it.front}</span>`, b:`<span class="ml">${it.read}</span>`, speak:it.front})); }

/* ---- 單字商店街 ---- */
function zStreet(main){
  const s=section('🏮 店家一覽','依序逛：通過一間店的闖關測驗，下一間店才會開門。');
  const grid=h('div','shops');
  VLES.forEach((k,i)=>{
    const sc=RP_SCENES[k], open=lessonUnlocked(k), got=!!P.stamps['st-'+k];
    const [ic,...nm]=sc.shop.split(' ');
    const b=h('button','shop'+(open?'':' locked')+(got?' got':''));
    b.innerHTML=`<span class="noren">${i+1}</span><span class="sh-ic">${open?ic:'🔒'}</span><b>${nm.join(' ')}</b><small>${GROUPS[k].name.replace(/^第\d+課\s*/,'')}</small>${got?'<span class="sh-seal">済</span>':''}`;
    b.onclick=()=>{ if(!open){ toast('🔒 先通過「'+RP_SCENES[VLES[i-1]].shop+'」的闖關測驗'); return; } go('shop/'+k); };
    grid.appendChild(b);
  });
  s.appendChild(grid); main.appendChild(s);
}
function renderShop(main,k){
  if(!GROUPS[k]||!RP_SCENES[k]){ go('z/street'); return; }
  if(!lessonUnlocked(k)){ toast('🔒 這間店還沒開門'); history.replaceState(null,'','#z/street'); return render(); }
  const sc=RP_SCENES[k], items=itemsOf(k), got=!!P.stamps['st-'+k];
  main.appendChild(topbar(sc.shop, GROUPS[k].name, 'z/street'));
  const s0=section('🎮 店內活動');
  s0.appendChild(booth('🃏','單字翻牌','把單字和中文意思配成一對',()=>startMatch(()=>sampleN(items,6).map(it=>({id:it.id, a:`<span class="mw">${rubyHTML(it.front,it.read)}</span>`, b:`<span class="mm">${it.meaning}</span>`, speak:it.read})),{title:'🃏 '+sc.shop+' 翻牌'})));
  s0.appendChild(booth('💬','和店員對話：'+sc.title,'用這課學到的話回應店員（共 '+sc.steps.length+' 句）',()=>startRP(k)));
  s0.appendChild(booth('✏️','自由練習','10 題：意思・讀音・漢字，不計分',()=>startQuiz({title:'✏️ '+sc.shop+' 練習', items:sampleN(items,10), bag:items})));
  s0.appendChild(booth('🏁','闖關測驗'+(got?'（已集章）':''),'全部 '+items.length+' 題，答對 80% 拿店章、開下一間店',()=>stampTrial('st-'+k),{stamp:'st-'+k, got}));
  main.appendChild(s0);
  const s1=section('📇 單字卡','假名小字是讀音。點 🔊 聽發音；左邊有色條的是答錯過的字。');
  const list=h('div','vlist');
  items.forEach(it=>{ const w=stat(it.id).w;
    const row=h('div','vrow',(w>0?`<span class="mark" data-lv="${markLevel(w)}"></span>`:'')+`<span class="vword">${rubyHTML(it.front,it.read)}</span><span class="vmean">${it.meaning}</span><button class="speak" aria-label="發音">🔊</button>`);
    row.querySelector('.speak').onclick=()=>say(it.read); list.appendChild(row); });
  s1.appendChild(list); main.appendChild(s1);
}

/* ---- 文法車站 ---- */
function zStation(main){
  const s0=section('🎮 月台活動');
  s0.appendChild(booth('🧩','組句練習','把字卡拖曳（或點選）排成正確的日文句子',()=>startSB(sampleN(SB_ITEMS.filter(x=>!x.official),8),{title:'🧩 組句練習'})));
  s0.appendChild(booth('⭐','官方 ★ 排序題','JLPT 官方公開試題改編的完整排序',()=>startSB(shuffle(SB_ITEMS.filter(x=>x.official)),{title:'⭐ 官方排序題'})));
  s0.appendChild(booth('✏️','助詞填空','は・を・に・で・へ…選出正確的助詞',()=>startQuiz({title:'✏️ 助詞填空', items:sampleN(itemsOf('gpart'),10)})));
  s0.appendChild(booth('✏️','句型填空','動詞變化・形容詞・常用句型',()=>startQuiz({title:'✏️ 句型填空', items:sampleN(itemsOf('gconj'),8)})));
  main.appendChild(s0);
  for(const k of ['gpart','gconj']){
    const s=section('📋 文法看板：'+(k==='gpart'?'助詞':'句型'),'點開看說明和例句；有紅點的是答錯過的文法。');
    for(const p of GROUPS[k].points){
      const wrong=p.qs.some((q,i)=>stat(p.id+'#'+i).w>0);
      const det=h('details','gcard');
      det.innerHTML=`<summary>${wrong?'<span class="gmark"></span>':''}${p.title}<span class="pat">${p.pat}</span></summary><div class="gbody"><p class="cn">${p.cn}</p>${p.ex.map(e=>`<div class="gex"><div class="s">${e.s}<button class="speak sm" aria-label="發音">🔊</button></div><div class="r">${e.r}</div><div class="m">${e.m}</div></div>`).join('')}</div>`;
      det.querySelectorAll('.speak').forEach((b,i)=> b.onclick=e=>{ e.preventDefault(); say(p.ex[i].r); });
      s.appendChild(det);
    }
    main.appendChild(s);
  }
  stampBooths(main,'station');
}

/* ---- 讀解圖書館 ---- */
function zLibrary(main){
  const s0=section('📖 閱覽室');
  s0.appendChild(booth('🗒️','生活資料','菜單・公告・時刻表・便條・訊息（'+(RD_ITEMS.rlife.length+RD_ITEMS.rmsg.length)+' 題）',()=>startQuiz({title:'🗒️ 生活資料', items:shuffle([...RD_ITEMS.rlife,...RD_ITEMS.rmsg])})));
  s0.appendChild(booth('📄','短文閱讀','日常生活短文（'+itemsOf('exread').length+' 題）',()=>startQuiz({title:'📄 短文閱讀', items:shuffle(itemsOf('exread'))})));
  s0.appendChild(booth('⭐','官方讀解','JLPT 官方公開試題（'+itemsOf('oread').length+' 題）',()=>startQuiz({title:'⭐ 官方讀解', items:itemsOf('oread')})));
  main.appendChild(s0);
  stampBooths(main,'library');
}

/* ---- 廣播電台 ---- */
function zRadio(main){
  const s0=section('🎙️ 收聽節目','手機請把靜音關掉。每題可以重聽，答完會顯示逐字稿。');
  s0.appendChild(booth('🚉','生活情境','車站廣播・購物・電話・邀約（'+LS_ITEMS.length+' 題）',()=>startQuiz({title:'🚉 生活情境', items:shuffle(LS_ITEMS)})));
  s0.appendChild(booth('💬','即時應答','聽一句話，選最自然的回應（'+itemsOf('liresp').length+' 題）',()=>startQuiz({title:'💬 即時應答', items:sampleN(itemsOf('liresp'),10)})));
  s0.appendChild(booth('🎧','聽取重點','聽一段話，抓出時間・地點・數字（'+itemsOf('lihear').length+' 題）',()=>startQuiz({title:'🎧 聽取重點', items:sampleN(itemsOf('lihear'),10)})));
  main.appendChild(s0);
  stampBooths(main,'radio');
}

/* ---- 考場城堡 ---- */
function zCastle(main){
  const s0=section('🏁 正式模擬');
  s0.appendChild(booth('🏁','模擬考','文字語彙→文法→讀解→聽解，21 題・12 分鐘・60% 合格',()=>startMock(),{stamp:'st-mock', got:!!P.stamps['st-mock']}));
  main.appendChild(s0);
  const s1=section('⭐ 官方公開試題','出自 JLPT 官方 N5 公開問題集（需看圖、看表的題目未收錄）');
  s1.appendChild(booth('⭐','官方・文字語彙',itemsOf('ov').length+' 題',()=>startQuiz({title:'⭐ 官方・文字語彙', items:shuffle(itemsOf('ov'))})));
  s1.appendChild(booth('⭐','官方・文法',itemsOf('og').length+' 題',()=>startQuiz({title:'⭐ 官方・文法', items:shuffle(itemsOf('og'))})));
  main.appendChild(s1);
  const s2=section('✏️ 分科特訓');
  s2.appendChild(booth('🈶','漢字讀音','畫線的漢字怎麼唸',()=>startQuiz({title:'🈶 漢字讀音', items:sampleN(itemsOf('exyomi'),10)})));
  s2.appendChild(booth('🔤','語彙選詞','選出放進括號最適合的詞',()=>startQuiz({title:'🔤 語彙選詞', items:sampleN(itemsOf('exword'),10)})));
  s2.appendChild(booth('📐','文法句子','句子文法四選一',()=>startQuiz({title:'📐 文法句子', items:sampleN(itemsOf('exgram'),10)})));
  main.appendChild(s2);
  stampBooths(main,'castle');
}

/* ===================== 遊玩畫面 ===================== */
function openPlay(){ if(location.hash==='#play') renderPlay(); else location.hash='play'; }
function renderPlay(){
  const main=$('main'); main.innerHTML=''; main.className='main play';
  if(!S) return;
  const top=h('div','play-top');
  top.innerHTML=`<button class="x" aria-label="離開">✕</button><div class="pt-title">${S.title}</div><div class="pt-count" id="pt-count"></div>`;
  top.querySelector('.x').onclick=()=>{ if(S && !S.done && S.idx>0 && !confirm('確定要離開嗎？這一輪的進度不會保留。')) return; back(); };
  main.appendChild(top);
  main.appendChild(h('div','pbar','<i id="pbar"></i>'));
  const body=h('div','play-body'); body.id='play-body'; main.appendChild(body);
  ({quiz:qNext, sb:sbRender, rp:rpRender, match:mRender, find:fRender})[S.type]();
}
function setProg(done,total,label){ const b=$('pbar'); if(b) b.style.width=Math.min(100,done/total*100)+'%'; const c=$('pt-count'); if(c) c.textContent=label!=null?label:`${Math.min(done+1,total)}/${total}`; }

/* ---- 結果卡（各玩法共用） ---- */
function resultCard({correct,total,kind,stampId,threshold,retry,wrongItems,extra}){
  S.done=true;
  const pct=Math.round(correct/total*100), graded=kind==='trial'||kind==='mock', pass=graded && correct/total>=threshold;
  let newly=false; if(pass&&stampId) newly=award(stampId);
  const body=$('play-body'); body.innerHTML='';
  const st=stampId&&STAMP[stampId];
  const c=h('div','result');
  c.innerHTML=`${pass&&st?`<div class="seal-big${newly?' stamp-in':''}"><span>${st.mark}</span><small>${st.name}</small></div>`:`<div class="r-emoji">${!graded?'🙌':pass?'🎉':'💪'}</div>`}
    <div class="r-title">${!graded?'練習完成':pass?(newly?'集章成功！':'再次通過 👍'):'差一點點'}</div>
    <div class="r-score" style="color:${!graded||pass?'var(--good)':'var(--bad)'}">${correct} / ${total}<small>（${pct}%）</small></div>
    <div class="r-sub">${graded?(pass?(newly?'印章已收進集章冊　+30 XP':'這枚印章你已經有了'):`需要 ${Math.round(threshold*100)}% 才能過關，複習一下再挑戰！`):'練習不計分，但答錯的會記進弱點複習。'}</div>
    ${extra||''}<div class="r-actions"></div>`;
  const act=c.querySelector('.r-actions');
  const mk=(cls,t,fn)=>{ const b=h('button','btn '+cls,t); b.onclick=fn; act.appendChild(b); };
  if(newly && stampId.startsWith('st-les')){ const i=VLES.indexOf(stampId.slice(3)), nx=VLES[i+1];
    if(nx){ toast('🔓 '+RP_SCENES[nx].shop+' 開門了！'); mk('solid','前往下一間店 ▶',()=>{ leavePlay(); history.replaceState(null,'','#shop/'+nx); render(); }); } }
  else if(newly) toast('🔴 獲得印章「'+st.name+'」！');
  if(wrongItems&&wrongItems.length) mk(newly?'line':'solid','🎯 複習錯題（'+wrongItems.length+'）',()=>startQuiz({title:'🎯 錯題複習', items:wrongItems}));
  if(retry) mk('line', graded?'再挑戰一次':'再來一組', retry);
  mk('line','返回',()=>back());
  body.appendChild(c); setProg(1,1,'完成'); save();
}

/* ---- 四選一題（五十音・單字・文法・考題・聽力） ---- */
function startQuiz({title,items,kind='practice',stampId=null,bag=null,threshold=0.8,secs=null}){
  if(S&&S.timer) clearInterval(S.timer);
  S={type:'quiz', title, items, idx:0, correct:0, kind, stampId, bag, threshold, secs, wrong:[], perSec:{}, streak:0, locked:false};
  const again={title,items,kind,stampId,bag,threshold,secs};
  S.retry=()=> stampId? stampTrial(stampId) : startQuiz(Object.assign({}, again, {items: bag&&items.length<bag.length? sampleN(bag,items.length) : shuffle(items)}));
  openPlay();
}
function buildMock(){
  const pick=[]; const add=(list,n,sec)=> sampleN(list,n).forEach(it=>pick.push({it,sec}));
  add(itemsOf('exyomi'),5,'文字・語彙'); add(itemsOf('exword'),4,'文字・語彙'); add(itemsOf('exgram'),5,'文法');
  add([...itemsOf('exread'),...RD_ITEMS.rlife,...RD_ITEMS.rmsg],3,'讀解'); add(itemsOf('liresp'),2,'聽解'); add([...itemsOf('lihear'),...LS_ITEMS],2,'聽解');
  const out=[]; for(const s of ['文字・語彙','文法','讀解','聽解']) out.push(...shuffle(pick.filter(x=>x.sec===s)));
  return out;
}
function fmtTime(s){ return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function startMock(){
  const list=buildMock();
  startQuiz({title:'🏁 模擬考', items:list.map(x=>x.it), secs:list.map(x=>x.sec), kind:'mock', stampId:'st-mock', threshold:0.6});
  S.start=Date.now(); S.limit=720;
  S.timer=setInterval(()=>{ if(!S||S.kind!=='mock'){ return; } const rem=S.limit-Math.floor((Date.now()-S.start)/1000);
    if(rem<=0){ clearInterval(S.timer); qFinish(); } else if(!S.done) setProg(S.idx,S.items.length,`⏱ ${fmtTime(rem)}`); },1000);
}
function qNext(){
  if(S.idx>=S.items.length) return qFinish();
  const c=S.items[S.idx]; S.cur=c; S.locked=false;
  setProg(S.idx,S.items.length, S.kind==='mock'?`⏱ ${fmtTime(Math.max(0,S.limit-Math.floor((Date.now()-S.start)/1000)))}`:null);
  const body=$('play-body'); body.innerHTML='';
  const card=h('div','qcard');
  const meta=S.kind==='mock'?`<span class="q-sec">${S.secs[S.idx]}</span>`: S.kind==='trial'?`<span class="q-sec trial">試煉・需 ${Math.round(S.threshold*100)}%</span>`:'';
  const combo=S.streak>1&&S.kind!=='mock'?`<span class="combo">🔥 ${S.streak} 連對</span>`:'';
  let ask, main='', cls='', correct, opts, jp=true;
  if(c.type==='kana'){
    if(Math.random()<.5){ ask='這個假名怎麼唸？'; main=c.front; cls='big'; correct=c.read; jp=false; S.mode='k2r'; }
    else { ask=`哪個是「${c.read}」？`; main=c.read; cls='big latin'; correct=c.front; S.mode='r2k'; }
  } else if(c.type==='vocab'){
    const ms=['w2m','m2w']; if(hasKanji(c.front)) ms.push('w2r'); S.mode=ms[Math.random()*ms.length|0];
    if(S.mode==='w2m'){ ask='這個單字是什麼意思？'; main=c.front; cls='big'; correct=c.meaning; jp=false; }
    else if(S.mode==='m2w'){ ask=`「${c.meaning}」的日文是哪個？`; main=c.meaning; cls='big latin'; correct=c.front; }
    else { ask=`「${c.front}」怎麼唸？`; main=c.front; cls='big'; correct=c.read; }
  } else if(c.type==='grammar'){ S.mode='gram'; ask='填入正確的字（'+c.title+'）'; main=c.q; cls='sentence'; correct=c.a; opts=c.opts; }
  else if(c.type==='exam'){ S.mode='exam'; ask=c.ask; correct=c.a; opts=c.opts; cls='sentence';
    const parts=c.q.split('\n\n問：');
    if(c.mat) main=matHTML(RD_MATS[c.mat])+`<div class="q-q">${c.q}</div>`;
    else if(parts.length===2) main=`<div class="passage">${parts[0]}</div><div class="q-q">問：${parts[1]}</div>`;
    else main=c.q;
  } else { S.mode='listen'; ask=c.ask; correct=c.a; opts=c.opts; cls='listen';
    main=`${c.place?`<div class="scene">${c.icon} ${c.place}</div>`:''}<button class="listen-btn">🔊 播放</button><div class="listen-tip">可以重複播放</div>`;
  }
  card.innerHTML=`<div class="q-meta">${meta}${combo}</div><div class="q-ask">${ask}</div><div class="q-main ${cls}">${main}</div><div class="q-stamp">正</div>`;
  body.appendChild(card);
  if(S.mode==='listen'){ const b=card.querySelector('.listen-btn'); b.onclick=()=>speakItem(c); setTimeout(()=>{ if(S&&S.cur===c) speakItem(c); },400); }
  let list;
  if(opts) list=shuffle(opts);
  else {
    const valOf=it=> (S.mode==='k2r'||S.mode==='w2r')?it.read : S.mode==='w2m'?it.meaning : it.front;
    let bag=(S.bag||S.items).filter(x=>x.type===c.type); if(bag.length<4) bag=Object.values(ALL).filter(x=>x.type===c.type);
    if(S.mode==='r2k'||S.mode==='w2r') bag=bag.filter(x=>x.read!==c.read);
    if(S.mode==='m2w'||S.mode==='w2m') bag=bag.filter(x=>x.meaning!==c.meaning);
    const set=new Set([correct]); for(const x of shuffle(bag)){ if(set.size>=4) break; set.add(valOf(x)); }
    list=shuffle([...set]);
  }
  const box=h('div','opts'+(list.some(v=>v.length>12)?' long':''));
  list.forEach((v,i)=>{ const b=h('button','opt',`<span class="${jp?'oj':''}">${v}</span><span class="kbd">${i+1}</span>`); b.dataset.val=v; b.onclick=()=>qAnswer(b,correct); box.appendChild(b); });
  body.appendChild(box);
  body.appendChild(h('div','q-exp'));
  const nb=h('button','btn solid wide q-next','下一題 ▶'); nb.hidden=true; nb.onclick=()=>{ S.idx++; qNext(); }; body.appendChild(nb);
  window.scrollTo(0,0);
}
function explainHTML(it){
  if(it.type==='kana') return `「${it.front}」唸作 <b>${it.read}</b>`;
  if(it.type==='vocab') return `<span class="xw">${rubyHTML(it.front,it.read)}</span>（${it.read}）＝${it.meaning}`;
  if(it.type==='listen') return `正解：<b>${it.a}</b>${it.exp?'<br>'+it.exp:''}<div class="script">${(it.lines||[{who:'',t:it.audio}]).map(l=>`<div>${l.who?`<b>${l.who}：</b>`:'🔊 '}${l.t}</div>`).join('')}</div>`;
  return `正解：<b>${it.a}</b>${it.exp?'<br>'+it.exp:''}`;
}
function qAnswer(btn,correct){
  if(S.locked) return; S.locked=true;
  const c=S.cur, ok=btn.dataset.val===correct, box=btn.parentNode;
  bumpStat(c.id,!ok);
  if(S.kind==='mock'){ const sec=S.secs[S.idx]; const ps=S.perSec[sec]||(S.perSec[sec]={c:0,t:0}); ps.t++; if(ok) ps.c++; }
  if(ok){ S.correct++; S.streak++; if(S.streak>P.best) P.best=S.streak; P.xp+=10+(S.streak>=3?Math.min(S.streak,8):0); btn.classList.add('correct'); document.querySelector('.q-stamp').classList.add('show'); }
  else { S.streak=0; S.wrong.push(c); btn.classList.add('wrong','shake'); [...box.children].forEach(b=>{ if(b.dataset.val===correct) b.classList.add('correct'); }); }
  P.dailyCount++; if(P.dailyCount===GOAL) toast('🎉 達成今日目標 20 題！');
  [...box.children].forEach(b=>b.disabled=true); save();
  if(S.mode!=='listen') speakItem(c);
  if(S.kind==='mock'){ const exp=document.querySelector('.q-exp'); exp.className='q-exp '+(ok?'ok':'ng'); exp.innerHTML=ok?'✓ 答對':'✗ 正解：'+correct; setTimeout(()=>{ if(S&&S.cur===c){ S.idx++; qNext(); } }, ok?650:1100); return; }
  const exp=document.querySelector('.q-exp'); exp.className='q-exp show '+(ok?'ok':'ng');
  exp.innerHTML=(ok?'<b class="t">✓ 答對！</b>':'<b class="t">✗ 再記一下</b>')+explainHTML(c);
  const nb=document.querySelector('.q-next'); nb.hidden=false; if(S.idx===S.items.length-1) nb.textContent='看結果 ▶';
  nb.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function qFinish(){
  if(!S||S.done) return; if(S.timer) clearInterval(S.timer);
  let extra='';
  if(S.kind==='mock'){ const used=Math.min(S.limit, Math.floor((Date.now()-S.start)/1000));
    extra=`<div class="r-table">${['文字・語彙','文法','讀解','聽解'].map(s=>{ const d=S.perSec[s]||{c:0,t:S.secs.filter(x=>x===s).length}; return `<div><span>${s}</span><b>${d.c}/${S.secs.filter(x=>x===s).length}</b></div>`; }).join('')}<div><span>用時</span><b>${fmtTime(used)}</b></div></div>`; }
  resultCard({correct:S.correct,total:S.items.length,kind:S.kind,stampId:S.stampId,threshold:S.threshold,retry:S.retry,wrongItems:S.wrong.slice(),extra});
}

/* ---- 擬真素材 ---- */
function matHTML(m){
  if(!m) return '';
  if(m.kind==='menu') return `<div class="mat menu"><div class="m-title">${m.title}</div>${m.rows.map(r=>`<div class="m-row"><span>${r[0]}</span><i></i><span>${r[1]}</span></div>`).join('')}</div>`;
  if(m.kind==='notice') return `<div class="mat notice"><div class="m-title">${m.title}</div>${m.lines.map(l=>`<p>${l}</p>`).join('')}</div>`;
  if(m.kind==='memo') return `<div class="mat memo"><p class="to">${m.to}</p>${m.lines.map(l=>`<p>${l}</p>`).join('')}<p class="from">${m.from}</p></div>`;
  if(m.kind==='timetable') return `<div class="mat table"><div class="m-title">${m.title}</div><div class="tt">${m.rows.map(t=>`<span>${t}</span>`).join('')}</div></div><div class="mat-note">${m.note}</div>`;
  if(m.kind==='message') return `<div class="mat msg"><div class="m-from">${m.from}　→　${m.to}</div><div class="bubble">${m.lines.map(l=>`<p>${l}</p>`).join('')}</div></div>`;
  return '';
}

/* ---- 組句 ---- */
function startSB(items,{title,stampId=null}){
  S={type:'sb', title, items, idx:0, correct:0, stampId, threshold:0.8, wrong:[], kind:stampId?'trial':'practice'};
  S.retry=()=> stampId? stampTrial(stampId) : startSB(shuffle(items),{title});
  openPlay();
}
function permutations(a){ if(a.length<=1) return [a.slice()]; const out=[]; a.forEach((x,i)=>{ permutations(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>out.push([x,...p])); }); return out; }
function sbAccepted(it){
  const ch=it.chunks.map(c=>c.join('')), free=it.free||[], set=new Set();
  for(const p of permutations(free)){ const arr=ch.slice(); free.forEach((pos,i)=>{ arr[pos]=ch[p[i]]; }); set.add(arr.join('')); }
  (it.alts||[]).forEach(a=>set.add(a.replace(/\s/g,''))); return set;
}
function sbRender(){
  if(S.idx>=S.items.length) return resultCard({correct:S.correct,total:S.items.length,kind:S.kind,stampId:S.stampId,threshold:S.threshold,retry:S.retry});
  const it=S.items[S.idx]; setProg(S.idx,S.items.length);
  const cards=it.chunks.flat(); let tiles=shuffle(cards.map((t,i)=>({t,i})));
  // 避免洗牌後剛好是正確順序
  for(let k=0;k<5 && sbAccepted(it).has(tiles.map(x=>x.t).join('')) && cards.length>1;k++) tiles=shuffle(tiles);
  S.sb={it, bank:tiles.map(x=>x.i), ans:[], cards, checked:false};
  const body=$('play-body'); body.innerHTML='';
  body.innerHTML=`<div class="qcard sbcard"><div class="q-meta">${it.official?'<span class="q-sec">⭐ 官方試題改編</span>':''}${S.kind==='trial'?'<span class="q-sec trial">試煉・需 80%</span>':''}</div>
    <div class="q-ask">把字卡排成這個意思的句子</div><div class="sb-zh">${it.zh}</div>
    <div class="sb-line">${it.pre?`<span class="fix">${it.pre}</span>`:''}<div class="sb-ans" id="sb-ans"></div>${it.post?`<span class="fix">${it.post}</span>`:''}</div>
    <div class="sb-hint">點字卡放進框裡；拖曳可以調整順序，再點一次放回去。</div></div>
    <div class="sb-bank" id="sb-bank"></div><div class="q-exp"></div>
    <div class="sb-btns"><button class="btn line" id="sb-reset">重排</button><button class="btn solid" id="sb-check" disabled>確認</button></div>`;
  $('sb-reset').onclick=()=>{ if(S.sb.checked) return; S.sb.bank=S.sb.bank.concat(S.sb.ans); S.sb.ans=[]; sbDraw(); };
  $('sb-check').onclick=sbCheck;
  sbDraw();
}
function sbDraw(){
  const st=S.sb, ans=$('sb-ans'), bank=$('sb-bank'); ans.innerHTML=''; bank.innerHTML='';
  const mk=(i,where)=>{ const b=h('button','tile',st.cards[i]); b.dataset.i=i; b.dataset.where=where; sbDrag(b); return b; };
  st.ans.forEach(i=>ans.appendChild(mk(i,'ans'))); st.bank.forEach(i=>bank.appendChild(mk(i,'bank')));
  if(!st.ans.length) ans.innerHTML='<span class="sb-ph">把字卡放到這裡</span>';
  const ck=$('sb-check'); if(ck) ck.disabled=st.checked || st.bank.length>0;
}
function sbMove(i,to,beforeIdx){
  const st=S.sb; if(st.checked) return;
  st.ans=st.ans.filter(x=>x!==i); st.bank=st.bank.filter(x=>x!==i);
  const arr=to==='ans'?st.ans:st.bank;
  if(beforeIdx==null||beforeIdx<0||beforeIdx>arr.length) arr.push(i); else arr.splice(beforeIdx,0,i);
  sbDraw();
}
function sbDrag(el){
  el.onpointerdown=e=>{
    if(S.sb.checked) return;
    const i=+el.dataset.i, from=el.dataset.where, x0=e.clientX, y0=e.clientY; let ghost=null;
    el.setPointerCapture(e.pointerId);
    el.onpointermove=ev=>{
      if(!ghost && Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){ ghost=el.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost); el.classList.add('dragging'); }
      if(ghost){ ghost.style.left=ev.clientX+'px'; ghost.style.top=ev.clientY+'px'; }
    };
    el.onpointerup=ev=>{
      el.onpointermove=null; el.onpointerup=null;
      if(!ghost){ sbMove(i, from==='ans'?'bank':'ans'); return; }   // 沒拖動 → 當作點擊
      ghost.remove(); el.classList.remove('dragging');
      const t=document.elementFromPoint(ev.clientX,ev.clientY);
      const ansBox=$('sb-ans'), bankBox=$('sb-bank');
      if(t && ansBox.contains(t)){
        const tiles=[...ansBox.querySelectorAll('.tile')].filter(x=>+x.dataset.i!==i);
        let pos=tiles.length;
        for(let k=0;k<tiles.length;k++){ const r=tiles[k].getBoundingClientRect(); if(ev.clientY<r.bottom && (ev.clientY<r.top || ev.clientX<r.left+r.width/2)){ pos=k; break; } }
        sbMove(i,'ans',pos);
      } else if(t && bankBox.contains(t)) sbMove(i,'bank');
      else sbDraw();
    };
    el.onpointercancel=()=>{ if(ghost) ghost.remove(); el.classList.remove('dragging'); el.onpointermove=null; el.onpointerup=null; };
  };
}
function sbCheck(){
  const st=S.sb; if(st.checked||st.bank.length) return; st.checked=true;
  const it=st.it, built=st.ans.map(i=>st.cards[i]).join(''), ok=sbAccepted(it).has(built);
  bumpStat(it.id,!ok); P.dailyCount++;
  if(ok){ S.correct++; P.xp+=12; } else S.wrong.push(it);
  save();
  $('sb-ans').classList.add(ok?'ok':'ng');
  const exp=document.querySelector('.q-exp'); exp.className='q-exp show '+(ok?'ok':'ng');
  exp.innerHTML=(ok?'<b class="t">✓ 排對了！</b>':'<b class="t">✗ 正確的句子是</b>')+`<div class="sb-right">${it.front}<button class="speak sm" aria-label="發音">🔊</button></div><div class="sb-m">${it.zh}</div>`;
  exp.querySelector('.speak').onclick=()=>say(it.front.replace(/\s/g,''));
  say(it.front.replace(/\s/g,''));
  const btns=document.querySelector('.sb-btns'); btns.innerHTML='';
  const nb=h('button','btn solid wide', S.idx===S.items.length-1?'看結果 ▶':'下一題 ▶'); nb.onclick=()=>{ S.idx++; sbRender(); }; btns.appendChild(nb);
  sbDraw();
}

/* ---- 店員對話 ---- */
function startRP(k){ const sc=RP_SCENES[k]; S={type:'rp', title:sc.shop+'・'+sc.title, les:k, items:RP_ITEMS[k], idx:0, correct:0, log:[], kind:'practice'}; S.retry=()=>startRP(k); openPlay(); }
function rpRender(){
  if(S.idx>=S.items.length){
    if(S.correct===S.items.length){ addXP(15); }
    return resultCard({correct:S.correct,total:S.items.length,kind:'practice',retry:S.retry,
      extra:`<div class="r-sub">${S.correct===S.items.length?'全部回答正確，店員很滿意！　+15 XP':'答錯的句子已經加進弱點複習。'}</div>`});
  }
  const st=S.items[S.idx]; setProg(S.idx,S.items.length);
  const body=$('play-body'); body.innerHTML='';
  const chat=h('div','chat');
  S.log.forEach(l=>chat.appendChild(h('div','bub '+l.who, l.html)));
  const npc=h('div','bub npc cur');
  npc.innerHTML= st.listen ? `<div class="bj">🔊 <i>（請聽店員說的話）</i></div><button class="speak sm" aria-label="重聽">🔁</button>`
    : `<div class="bj">${st.npc}</div><button class="speak sm" aria-label="發音">🔊</button><button class="zh-t">中文</button><div class="bz" hidden>${st.zh}</div>`;
  npc.querySelector('.speak').onclick=()=>say(st.npc);
  const zt=npc.querySelector('.zh-t'); if(zt) zt.onclick=()=>{ npc.querySelector('.bz').hidden=false; zt.remove(); };
  chat.appendChild(npc); body.appendChild(chat);
  body.appendChild(h('div','rp-ask','👉 '+st.ask));
  const box=h('div','opts long');
  shuffle(st.choices).forEach(c=>{ const b=h('button','opt',`<span class="oj">${c.t}</span>`); b.onclick=()=>rpPick(b,c,st,npc,box); box.appendChild(b); });
  body.appendChild(box); body.appendChild(h('div','q-exp'));
  setTimeout(()=>{ if(S&&S.items[S.idx]===st) say(st.npc); },350);
  npc.scrollIntoView({block:'center'});
}
function rpPick(btn,c,st,npc,box){
  if(box.dataset.done) return; box.dataset.done=1;
  const ok=!!c.ok; bumpStat(st.id,!ok); P.dailyCount++; if(ok){ S.correct++; P.xp+=10; } save();
  [...box.children].forEach(b=>{ b.disabled=true; if(b.textContent===st.front) b.classList.add('correct'); });
  if(!ok) btn.classList.add('wrong','shake');
  if(st.listen){ npc.querySelector('.bj').innerHTML=st.npc; }
  const bz=npc.querySelector('.bz'); if(bz) bz.hidden=false; else npc.insertAdjacentHTML('beforeend',`<div class="bz">${st.zh}</div>`);
  const zt=npc.querySelector('.zh-t'); if(zt) zt.remove();
  const exp=document.querySelector('.q-exp'); exp.className='q-exp show '+(ok?'ok':'ng');
  exp.innerHTML= ok? `<b class="t">✓ 很自然！</b>` : `<b class="t">✗ ${c.why||'這樣回答不自然'}</b>正確回答：<b>${st.front}</b>`;
  say(st.front);
  S.log.push({who:'npc', html:`<div class="bj">${st.npc}</div><div class="bz">${st.zh}</div>`},{who:'me', html:`<div class="bj">${st.front}</div>`});
  const nb=h('button','btn solid wide', S.idx===S.items.length-1?'看結果 ▶':'繼續 ▶'); nb.onclick=()=>{ S.idx++; rpRender(); };
  exp.after(nb); nb.scrollIntoView({block:'nearest',behavior:'smooth'});
}

/* ---- 翻牌配對 ---- */
function startMatch(gen,{title}){
  const pairs=gen();
  const cards=shuffle(pairs.flatMap((p,i)=>[{pair:i,html:p.a,speak:p.speak,id:p.id},{pair:i,html:p.b,speak:p.speak,id:p.id}]));
  S={type:'match', title, pairs, cards, open:[], matched:0, moves:0, idx:0, kind:'practice', miss:{}};
  S.retry=()=>startMatch(gen,{title});
  openPlay();
}
function mRender(){
  setProg(S.matched,S.pairs.length,`翻了 ${S.moves} 次`);
  const body=$('play-body'); body.innerHTML='<div class="q-ask center">翻開兩張牌，找出成對的兩張</div>';
  const grid=h('div','mgrid');
  S.cards.forEach((c,i)=>{
    const b=h('button','mcard'+(c.done?' up done':''),`<span class="m-back">？</span><span class="m-face">${c.html}</span>`);
    b.onclick=()=>mFlip(i,b,grid); grid.appendChild(b);
  });
  body.appendChild(grid);
}
function mFlip(i,el,grid){
  const c=S.cards[i]; if(c.done||S.open.includes(i)||S.open.length>=2) return;
  el.classList.add('up'); S.open.push(i);
  if(S.open.length<2) return;
  S.moves++; const [a,b]=S.open, A=S.cards[a], B=S.cards[b], els=grid.children;
  if(A.pair===B.pair){
    A.done=B.done=true; S.matched++; say(A.speak); S.open=[];
    els[a].classList.add('done'); els[b].classList.add('done');
    setProg(S.matched,S.pairs.length,`翻了 ${S.moves} 次`);
    if(S.matched===S.pairs.length){ addXP(10); setTimeout(()=>{ if(S&&S.type==='match') resultCard({correct:S.pairs.length,total:S.pairs.length,kind:'practice',retry:S.retry,extra:`<div class="r-sub">共翻了 ${S.moves} 次（最少 ${S.pairs.length} 次）　+10 XP</div>`}); },700); }
  } else {
    setProg(S.matched,S.pairs.length,`翻了 ${S.moves} 次`);
    setTimeout(()=>{ if(!S||S.type!=='match') return; els[a].classList.remove('up'); els[b].classList.remove('up'); S.open=[]; },850);
  }
}

/* ---- 聽音找字 ---- */
const soundOf=x=> x.read==='wo'?'o' : x.read;   // を 單獨唸時和お同音，避免同時出現
function startFind(key){ const bag=itemsOf(key); S={type:'find', title:'👂 聽音找字', bag, items:sampleN(bag,10), idx:0, correct:0, kind:'practice', wrong:[]}; S.retry=()=>startFind(key); openPlay(); }
function fRender(){
  if(S.idx>=S.items.length) return resultCard({correct:S.correct,total:S.items.length,kind:'practice',retry:S.retry,wrongItems:S.wrong});
  const it=S.items[S.idx]; setProg(S.idx,S.items.length);
  const opts=[it]; for(const x of shuffle(S.bag)){ if(opts.length>=6) break; if(!opts.some(o=>soundOf(o)===soundOf(x))) opts.push(x); }
  const body=$('play-body'); body.innerHTML='';
  const card=h('div','qcard'); card.innerHTML=`<div class="q-ask">聽聽看，是哪一個字？</div><div class="q-main listen"><button class="listen-btn">🔊 再聽一次</button></div>`;
  card.querySelector('.listen-btn').onclick=()=>say(it.front); body.appendChild(card);
  const grid=h('div','fgrid'); let done=false;
  shuffle(opts).forEach(o=>{ const b=h('button','ftile',o.front); b.onclick=()=>{
    if(done) return; done=true; const ok=o===it; bumpStat(it.id,!ok); P.dailyCount++; if(ok){ S.correct++; P.xp+=8; } else S.wrong.push(it); save();
    [...grid.children].forEach(x=>{ x.disabled=true; if(x.textContent===it.front) x.classList.add('correct'); }); if(!ok) b.classList.add('wrong','shake');
    const exp=body.querySelector('.q-exp'); exp.className='q-exp show '+(ok?'ok':'ng'); exp.innerHTML=(ok?'<b class="t">✓ 答對！</b>':'<b class="t">✗ 聽到的是</b>')+`「${it.front}」唸作 <b>${it.read}</b>`;
    const nb=h('button','btn solid wide', S.idx===S.items.length-1?'看結果 ▶':'下一題 ▶'); nb.onclick=()=>{ S.idx++; fRender(); }; exp.after(nb);
  }; grid.appendChild(b); });
  body.appendChild(grid); body.appendChild(h('div','q-exp'));
  setTimeout(()=>{ if(S&&S.items[S.idx]===it) say(it.front); },350);
}

/* ===================== 集章冊 ===================== */
function renderBook(main){
  const got=STAMPS.filter(s=>P.stamps[s.id]).length;
  const head=h('div','page-head',`<h2>📒 集章冊</h2><p>已收集 <b>${got}</b> / ${STAMPS.length} 枚印章。點空白的格子直接去挑戰。</p><div class="bar"><i style="width:${got/STAMPS.length*100}%"></i></div>`);
  main.appendChild(head);
  ZONES.forEach(z=>{
    const s=section(z.icon+' '+z.name, zoneGot(z.id)+' / '+zoneStamps(z.id).length);
    const g=h('div','seals');
    zoneStamps(z.id).forEach(st=>{ const on=P.stamps[st.id];
      const b=h('button','seal'+(on?' on':''),`<span class="sl">${on?st.mark:''}</span><b>${st.name}</b><small>${on?on.slice(5).replace('-','/'):'未集章'}</small>`);
      b.onclick=()=>{ if(on){ toast('🔴 '+st.name+'：'+on+' 取得'); return; } if(st.zone==='street') go('shop/'+st.id.slice(3)); else go('z/'+st.zone); };
      g.appendChild(b); });
    s.appendChild(g); main.appendChild(s);
  });
}

/* ===================== 弱點 ===================== */
const QUIZ_TYPES=new Set(['kana','vocab','grammar','exam','listen']);
function renderWeak(main){
  const entries=Object.entries(P.stats).filter(([id,s])=>s.w>0&&ALL[id]).map(([id,s])=>({it:ALL[id],w:s.w,s:s.s})).sort((a,b)=>b.w-a.w||(b.w/b.s)-(a.w/a.s));
  let tS=0,tW=0; for(const id in P.stats){ tS+=P.stats[id].s; tW+=P.stats[id].w; }
  main.appendChild(h('div','page-head',`<h2>🎯 弱點複習</h2><p>答錯過的字和題目會自動整理在這裡，錯越多次排越前面。</p>
    <div class="kpis"><div><b>${tS}</b><small>總作答</small></div><div><b>${tS?Math.round((tS-tW)/tS*100)+'%':'—'}</b><small>正確率</small></div><div><b>${entries.length}</b><small>弱點項目</small></div></div>`));
  if(!entries.length){ main.appendChild(h('div','empty','還沒有答錯的紀錄 👍<br>到小鎮各站練習，這裡會自動整理出你最常錯的地方。')); return; }
  const act=h('div','row-btns');
  const qz=entries.filter(e=>QUIZ_TYPES.has(e.it.type)).map(e=>e.it), sb=entries.filter(e=>e.it.type==='sb').map(e=>e.it);
  if(qz.length){ const b=h('button','btn solid','🎯 練這些弱點（'+Math.min(qz.length,20)+'）'); b.onclick=()=>startQuiz({title:'🎯 弱點複習', items:qz.slice(0,20)}); act.appendChild(b); }
  if(sb.length){ const b=h('button','btn line','🧩 組句錯題（'+sb.length+'）'); b.onclick=()=>startSB(sb,{title:'🧩 組句錯題'}); act.appendChild(b); }
  const clr=h('button','btn line','清除紀錄'); clr.onclick=()=>{ if(confirm('確定清除所有答錯紀錄？')){ P.stats={}; save(); render(); } }; act.appendChild(clr);
  main.appendChild(act);
  const list=h('div','wlist');
  const TAG={kana:'假名',vocab:'單字',grammar:'文法',exam:'考題',listen:'聽力',rp:'對話',sb:'組句'};
  for(const e of entries){ const it=e.it;
    const front= it.type==='exam'||it.type==='listen' ? it.a : it.type==='grammar' ? it.a : it.front;
    const sub= it.type==='grammar'?`${it.title} · ${it.q}` : it.type==='vocab'?`<b>${it.read}</b> · ${it.meaning}` : it.type==='kana'?`唸作 <b>${it.read}</b>`
      : it.type==='rp'?`店員：${it.npc}` : it.type==='sb'? it.zh : (it.q||it.ask||'').replace(/\n/g,' ').slice(0,30)+'…';
    const row=h('button','witem',`<span class="wt">${TAG[it.type]}</span><span class="wf">${it.type==='vocab'?rubyHTML(it.front,it.read):front}</span><span class="wr">${sub}</span><span class="wc">錯 ${e.w}/${e.s}</span>`);
    row.onclick=()=>speakItem(it); list.appendChild(row); }
  main.appendChild(list);
}

/* ===================== 設定 ===================== */
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); deferredPrompt=e; });
function renderSettings(main){
  const r=rank(P.xp); let tot=0; for(const id in P.stats) tot+=P.stats[id].s;
  const ua=navigator.userAgent, isIOS=/iphone|ipad|ipod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document);
  const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  main.appendChild(h('div','page-head',`<h2>⚙️ 設定</h2><p>${r[2]} ${r[1]} · ${P.xp} XP · 最高連對 ${P.best} · 共作答 ${tot} 題</p>`));
  const box=h('div','settings');
  box.innerHTML=`<div class="set-row"><span>外觀</span><div class="seg" id="seg-theme"><button data-v="auto">自動</button><button data-v="light">淺色</button><button data-v="dark">深色</button></div></div>
   <div class="set-row"><span>發音</span><div class="seg" id="seg-sound"><button data-v="on">開</button><button data-v="off">關</button></div></div>
   <div class="set-block"><b>📲 加到手機主畫面</b><p>${standalone?'✅ 你已經以 App 模式開啟。':isIOS?'iPhone / iPad：用 <b>Safari</b> 開啟 → 點「分享」→「加入主畫面」。':'Android / 電腦 Chrome：瀏覽器選單（⋮）→「安裝應用程式」或「加到主畫面」。'}</p>${deferredPrompt?'<button class="btn solid" id="btn-install">安裝 App</button>':''}</div>
   <div class="set-block"><b>📚 內容來源與檢查</b><p>單字讀音、漢字振假名、假名拼音已用 JMdict／KANJIDIC2 辭典與自動拼音工具逐筆比對，並由獨立審查員再檢查一次。⭐ 標示的題目出自 JLPT 官方公開的 N5 問題集。</p></div>
   <div class="set-block"><b>🗂️ 經典版</b><p>想用原本的分頁版介面，可以<a href="classic/">切換到經典版</a>。兩邊的進度是共用的。</p></div>
   <div class="set-block danger"><b>重置進度</b><p>XP、印章、答錯紀錄、課程解鎖全部清空，無法復原。</p><button class="btn line" id="btn-reset">重置全部進度</button></div>`;
  main.appendChild(box);
  box.querySelectorAll('#seg-theme button').forEach(b=>{ b.setAttribute('aria-pressed',b.dataset.v===P.theme); b.onclick=()=>{ P.theme=b.dataset.v; save(); applyTheme(); render(); }; });
  box.querySelectorAll('#seg-sound button').forEach(b=>{ b.setAttribute('aria-pressed',b.dataset.v===(P.sound?'on':'off')); b.onclick=()=>{ P.sound=b.dataset.v==='on'; save(); render(); if(P.sound) say('こんにちは'); }; });
  const ib=box.querySelector('#btn-install'); if(ib) ib.onclick=async()=>{ deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; render(); };
  box.querySelector('#btn-reset').onclick=()=>{ if(confirm('確定重置全部進度？')){ const th=P.theme, sd=P.sound; localStorage.removeItem(KEY); P=load(); P.theme=th; P.sound=sd; save(); toast('已重置，重新出發！'); go('map'); } };
}

/* ===================== 啟動 ===================== */
document.querySelectorAll('.nav button').forEach(b=> b.onclick=()=>go(b.dataset.go));
document.addEventListener('keydown',e=>{
  if(!S||S.type!=='quiz') return;
  const nb=document.querySelector('.q-next');
  if(nb&&!nb.hidden&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); nb.click(); return; }
  const n=parseInt(e.key,10); if(n>=1&&n<=4){ const b=document.querySelectorAll('.opts .opt')[n-1]; if(b&&!b.disabled) b.click(); }
});
applyTheme(); save(); render();
if('serviceWorker' in navigator){ window.addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); }
