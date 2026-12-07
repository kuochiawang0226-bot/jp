/* かなクエスト — 日本小鎮集章之旅：主程式（地圖世界、導覽、各區、題目、集章） */
"use strict";

/* ===================== 小工具 ===================== */
const $=id=>document.getElementById(id);
function h(tag,cls,html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
function sampleN(a,n){ return shuffle(a).slice(0,n); }
function toast(m){ const t=$('toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),1900); }
const today=()=>new Date().toISOString().slice(0,10);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===================== 新玩法題目併入總表 ===================== */
const RD_ITEMS={};
for(const k in RD_Q) RD_ITEMS[k]=RD_Q[k].map((x,i)=>({id:'r:'+k+':'+i, type:'exam', ask:'看資料，選出正確答案', q:x.q, opts:x.opts, a:x.a, exp:x.exp, mat:x.mat}));
const LS_ITEMS=LS_SCENES.map(x=>({id:'s:'+x.id, type:'listen', ask:x.ask, audio:x.lines.map(l=>l.t).join(' '), lines:x.lines, opts:x.opts, a:x.a, exp:x.exp, place:x.place, icon:x.icon}));
function sbSentence(x){ return [x.pre, x.chunks.map(c=>c.join('')).join(' '), x.post].filter(Boolean).join(' ')+(x.post?'':'。'); }
const SB_ITEMS=SB.map(x=>Object.assign({}, x, {id:'b:'+x.id, type:'sb', front:sbSentence(x), meaning:x.zh}));
const RP_ITEMS={};
for(const k in RP_SCENES) RP_ITEMS[k]=RP_SCENES[k].steps.map((s,i)=>Object.assign({}, s, {id:'p:'+k+':'+i, type:'rp', front:s.choices.find(c=>c.ok).t, meaning:s.zh}));
[...Object.values(RD_ITEMS).flat(), ...LS_ITEMS, ...SB_ITEMS, ...Object.values(RP_ITEMS).flat()].forEach(it=>{ ALL[it.id]=it; });

/* ===================== 進度（與經典版共用） ===================== */
const KEY='kanaQuest.v3';
let P=load();
function load(){
  let d={}; try{ d=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){}
  d.xp=d.xp||0; d.best=d.best||0;
  if(d.dailyDate!==today()){ d.dailyDate=today(); d.dailyCount=0; }
  d.dailyCount=d.dailyCount||0; d.stats=d.stats||{}; d.passed=d.passed||{}; d.stamps=d.stamps||{}; d.games=d.games||{};
  d.theme=d.theme||'auto'; d.sound=d.sound!==false;
  d.mem=d.mem||{}; d.streak=d.streak||{n:0,last:''}; d.hist=d.hist||[];
  for(const k in d.passed){ if(d.passed[k] && GROUPS[k] && !d.stamps['st-'+k]) d.stamps['st-'+k]=today(); }
  return d;
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} }
function stat(id){ return P.stats[id]||{s:0,w:0}; }
function touchStreak(){ const t=today(); if(P.streak.last===t) return; const y=new Date(Date.now()-864e5).toISOString().slice(0,10); P.streak.n= P.streak.last===y? P.streak.n+1 : 1; P.streak.last=t; }
function bumpStat(id,wrong){ touchStreak(); const s=P.stats[id]||{s:0,w:0}; s.s++; if(wrong) s.w++; P.stats[id]=s; P.dailyCount++; if(P.dailyCount===GOAL) toast('🎉 達成今日目標 20 題！'); save(); }
function markLevel(w){ return w>=4?3 : w>=2?2 : 1; }
const GOAL=20;
const RANKS=[[0,'新手旅人','🎒'],[150,'見習旅人','🗺️'],[400,'小鎮常客','🎫'],[800,'集章達人','🏮'],[1500,'忍者旅人','🥷'],[2600,'小鎮名人','🏯']];
function rank(xp){ let r=RANKS[0]; for(const x of RANKS){ if(xp>=x[0]) r=x; } return r; }
function nextRank(xp){ for(const x of RANKS){ if(xp<x[0]) return x; } return null; }
function addXP(n){ P.xp+=n; save(); }

/* ===================== 主題・發音・音效 ===================== */
function applyTheme(){ if(P.theme==='auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', P.theme); }
let jaVoice=null;
function pickVoice(){ const vs=speechSynthesis.getVoices(); const had=jaVoice; jaVoice=vs.find(v=>/ja[-_]?JP/i.test(v.lang))||vs.find(v=>/^ja/i.test(v.lang))||null;
  if(vs.length && !jaVoice && !had && ['talk','read','set','z'].includes(document.body.dataset.view)) render(); }
// 日語語音狀態：ok 有、missing 確定沒有、noapi 瀏覽器不支援、unknown 還在載入
function jaVoiceState(){ if(!('speechSynthesis' in window)) return 'noapi'; const vs=speechSynthesis.getVoices(); if(!vs.length) return 'unknown'; return jaVoice?'ok':'missing'; }
function voiceNotice(){
  const s=jaVoiceState(); if(s==='ok'||s==='unknown') return null;
  return h('div','vnotice',`<b>🔇 找不到日語語音，所以聽不到發音</b>
    <p>${s==='noapi'?'這個瀏覽器不支援語音朗讀，請改用 Chrome、Safari 或 Edge。':'請在裝置上安裝「日文（日本語）」語音，裝好後重新開啟網站：'}</p>
    ${s==='noapi'?'':`<ul><li><b>iPhone／iPad</b>：設定 → 輔助使用 → 朗讀內容 → 聲音 → 日文</li><li><b>Android</b>：在「設定」搜尋「文字轉語音」→ 安裝日文語音資料</li><li><b>Windows</b>：設定 → 時間與語言 → 語音 → 新增語音 → 日本語</li><li><b>Mac</b>：系統設定 → 輔助使用 → 朗讀內容 → 系統語音 → 管理語音 → 日文</li></ul><p class="fine">各品牌的選單名稱可能略有不同。</p>`}`);
}
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; }
function utter(text,pitch){ const u=new SpeechSynthesisUtterance(text); u.lang='ja-JP'; if(jaVoice) u.voice=jaVoice; u.rate=P.slow?.55:.82; if(pitch) u.pitch=pitch; return u; }
function say(text){ if(!P.sound || !('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); speechSynthesis.speak(utter(text)); }catch(e){} }
const PITCH={'女':1.3,'男':.8,'客人':1.15,'店員':1,'老師':.9,'廣播':1};
function sayLines(lines){ if(!P.sound || !('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); lines.forEach(l=>speechSynthesis.speak(utter(l.t, PITCH[l.who]||1))); }catch(e){} }
function speakItem(it){
  if(it.type==='vocab') say(it.read);
  else if(it.type==='grammar') say(it.q.replace('＿', it.a));
  else if(it.type==='listen') it.lines? sayLines(it.lines) : say(it.audio);
  else if(it.type==='sb') say(it.front.replace(/\s/g,''));
  else if(it.type==='exam'||it.type==='rp') say(it.a||it.front);
  else say(it.front);
}
// 短音效（Web Audio，不用外部檔案）
let AC=null;
function tone(freqs,dur=.12,type='sine',gap=.09,vol=.16){
  if(!P.sound) return; try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)(); const t0=AC.currentTime;
    freqs.forEach((f,i)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f;
      g.gain.setValueAtTime(0,t0+i*gap); g.gain.linearRampToValueAtTime(vol,t0+i*gap+.01); g.gain.exponentialRampToValueAtTime(.001,t0+i*gap+dur);
      o.connect(g); g.connect(AC.destination); o.start(t0+i*gap); o.stop(t0+i*gap+dur+.02); });
  }catch(e){}
}
const sfx={ ok:()=>tone([784,1175],.16,'triangle',.08), ng:()=>tone([220,180],.2,'square',.1,.08), pop:()=>tone([660],.07,'triangle',0,.12),
  win:()=>tone([523,659,784,1047],.22,'triangle',.11), stamp:()=>tone([130,98],.25,'square',.05,.14), tick:()=>tone([1200],.04,'square',0,.05) };
function confetti(n=60){
  if(reduceMotion) return; const box=h('div','confetti'); document.body.appendChild(box);
  const C=['#ef5138','#ffc93c','#5fbf83','#4a90e2','#ff8fb1','#a77bf3'];
  for(let i=0;i<n;i++){ const p=h('i'); p.style.left=Math.random()*100+'%'; p.style.background=C[i%C.length]; p.style.animationDelay=(Math.random()*.5)+'s'; p.style.animationDuration=(1.6+Math.random()*1.4)+'s'; p.style.transform=`rotate(${Math.random()*360}deg)`; box.appendChild(p); }
  setTimeout(()=>box.remove(),3600);
}

/* ===================== 小鎮與印章 ===================== */
const ZONES=[
  {id:'shrine', icon:'⛩️', name:'五十音神社', sub:'平假名・片假名', color:'#ffe3dc', tip:'第一站是五十音神社！在這裡把平假名、片假名認熟，後面每一站都會用到喔。', desc:'接住假名、翻牌、聽音找字'},
  {id:'street', icon:'🏮', name:'單字商店街', sub:'10 間店・144 個單字', color:'#fff1cf', tip:'商店街有 10 間店，一間店就是一課單字。通過闖關測驗，下一間店才會開門！', desc:'迴轉壽司、和店員對話'},
  {id:'station', icon:'🚉', name:'文法車站', sub:'助詞・句型・組句', color:'#dcf3e4', tip:'把字卡當成車廂，連成一列正確的句子電車！官方的排序題也在這裡。', desc:'句子電車、助詞填空'},
  {id:'library', icon:'📚', name:'讀解圖書館', sub:'菜單・公告・短文', color:'#f3e6d6', tip:'看菜單、公告、時刻表和短文，練習一眼找出重點。', desc:'生活資料、短文閱讀'},
  {id:'radio', icon:'📻', name:'廣播電台', sub:'聽力情境', color:'#e3e6fb', tip:'記得打開聲音！聽車站廣播和對話，抓出時間、地點、數字。', desc:'情境聽力、即時應答'},
  {id:'castle', icon:'🏯', name:'考場城堡', sub:'官方題・模擬考', color:'#dceaf5', tip:'最後一站！官方公開試題和計時模擬考，考過就拿到合格章。', desc:'官方題、模擬考'},
];
const ZONE=Object.fromEntries(ZONES.map(z=>[z.id,z]));
const VLES=Object.keys(GROUPS).filter(k=>GROUPS[k].type==='vocab' && RP_SCENES[k]);   // 商店街的 10 間店（第1～10課）
function lessonUnlocked(k){ const i=VLES.indexOf(k); return i<=0 || !!P.stamps['st-'+VLES[i-1]] || !!P.passed[VLES[i-1]]; }
const STAMPS=[
  {id:'st-hs', zone:'shrine', mark:'あ', name:'平假名', how:'平假名試煉 20 題，答對 80%'},
  {id:'st-ks', zone:'shrine', mark:'ア', name:'片假名', how:'片假名試煉 20 題，答對 80%'},
  {id:'st-hd', zone:'shrine', mark:'が', name:'濁音・半濁音', how:'濁音試煉 20 題（平假名＋片假名），答對 80%'},
  {id:'st-hy', zone:'shrine', mark:'きゃ', name:'拗音', how:'拗音試煉 20 題（平假名＋片假名），答對 80%'},
  ...VLES.map((k,i)=>({id:'st-'+k, zone:'street', mark:String(i+1), name:RP_SCENES[k].shop.replace(/^\S+\s/,''), how:GROUPS[k].name+' 闖關測驗，答對 80%'})),
  {id:'st-gpart', zone:'station', mark:'は', name:'助詞', how:'助詞試煉，答對 80%'},
  {id:'st-gconj', zone:'station', mark:'ます', name:'句型', how:'句型試煉，答對 80%'},
  {id:'st-sb', zone:'station', mark:'組', name:'組句', how:'句子電車試煉 16 題，一次排對 80%'},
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
function stampCount(){ return STAMPS.filter(s=>P.stamps[s.id]).length; }
function nextStamp(){ return STAMPS.find(s=>!P.stamps[s.id] && (s.zone!=='street' || lessonUnlocked(s.id.slice(3)))); }
function award(id){
  if(P.stamps[id]) return false;
  P.stamps[id]=today(); P.xp+=30;
  if(id.startsWith('st-les')) P.passed[id.slice(3)]=true;
  save(); return true;
}
function stampTrial(id){
  const T={
    'st-hs':()=>startQuiz({title:'平假名試煉', items:sampleN(itemsOf('hs'),20), bag:itemsOf('hs'), kind:'trial', stampId:id}),
    'st-ks':()=>startQuiz({title:'片假名試煉', items:sampleN(itemsOf('ks'),20), bag:itemsOf('ks'), kind:'trial', stampId:id}),
    'st-hd':()=>startQuiz({title:'濁音試煉', items:sampleN([...itemsOf('hd'),...itemsOf('kd')],20), bag:[...itemsOf('hd'),...itemsOf('kd')], kind:'trial', stampId:id}),
    'st-hy':()=>startQuiz({title:'拗音試煉', items:sampleN([...itemsOf('hy'),...itemsOf('ky')],20), bag:[...itemsOf('hy'),...itemsOf('ky')], kind:'trial', stampId:id}),
    'st-gpart':()=>startQuiz({title:'助詞試煉', items:shuffle(itemsOf('gpart')), kind:'trial', stampId:id}),
    'st-gconj':()=>startQuiz({title:'句型試煉', items:shuffle(itemsOf('gconj')), kind:'trial', stampId:id}),
    'st-sb':()=>startSB(shuffle(SB_ITEMS.filter(x=>!x.official)), {title:'句子電車試煉', stampId:id}),
    'st-rlife':()=>startQuiz({title:'生活資料試煉', items:shuffle([...RD_ITEMS.rlife,...RD_ITEMS.rmsg]), kind:'trial', stampId:id}),
    'st-read':()=>startQuiz({title:'短文試煉', items:shuffle([...itemsOf('exread'),...itemsOf('oread')]), kind:'trial', stampId:id}),
    'st-ls':()=>startQuiz({title:'情境聽力試煉', items:shuffle(LS_ITEMS), kind:'trial', stampId:id}),
    'st-li':()=>startQuiz({title:'應答試煉', items:sampleN([...itemsOf('liresp'),...itemsOf('lihear')],15), kind:'trial', stampId:id}),
    'st-vocab':()=>startQuiz({title:'文字・語彙試煉', items:sampleN([...itemsOf('exyomi'),...itemsOf('exyomi2'),...itemsOf('exhyoki'),...itemsOf('exword'),...itemsOf('exword2'),...itemsOf('ov')],20), kind:'trial', stampId:id}),
    'st-gram':()=>startQuiz({title:'文法試煉', items:sampleN([...itemsOf('exgram'),...itemsOf('exgram2'),...itemsOf('og')],20), kind:'trial', stampId:id}),
    'st-mock':()=>startMock(),
  };
  if(T[id]) return T[id]();
  if(id.startsWith('st-les')){ const k=id.slice(3); if(!lessonUnlocked(k)){ toast('🔒 先通過前一間店的闖關測驗'); return; }
    return startQuiz({title:RP_SCENES[k].shop.replace(/^\S+\s/,'')+' 闖關測驗', items:shuffle(itemsOf(k)), bag:itemsOf(k), kind:'trial', stampId:id}); }
}

/* ===================== 路由 ===================== */
let S=null;
function go(r){ if(location.hash!=='#'+r) location.hash=r; else render(); }
window.addEventListener('hashchange', render);
function leavePlay(){ if(S){ if(S.timer) clearInterval(S.timer); if(S.stop) S.stop(); } S=null; hideSheet(); if('speechSynthesis' in window) try{ speechSynthesis.cancel(); }catch(e){} }
function render(){
  const r=location.hash.slice(1)||'home';
  if(r!=='play' && S) leavePlay();
  if(r==='play' && !S){ history.replaceState(null,'','#home'); return render(); }
  const [a,b]=r.split('/');
  const main=$('main'); main.innerHTML=''; main.className='main'+(TABS.some(t=>t.id===a)?' tab':'');
  document.body.dataset.view=a; document.body.style.removeProperty('--zone');
  hideSheet(); renderChrome(a,b);
  if(a==='home') renderHome(main);
  else if(a==='kana') renderKana(main);
  else if(a==='vocab') renderVocab(main);
  else if(a==='grammar') renderGrammar(main);
  else if(a==='talk') renderTalk(main);
  else if(a==='read') renderRead(main,b);
  else if(a==='practice') renderPractice(main,b);
  else if(a==='progress') renderProgress(main);
  else if(a==='map') renderMap(main);
  else if(a==='z' && ZONE[b]) renderZone(main,b);
  else if(a==='shop') renderShop(main,b);
  else if(a==='catch') renderCatchLevels(main);
  else if(a==='book') renderBook(main);
  else if(a==='weak') renderWeak(main);
  else if(a==='set') renderSettings(main);
  else if(a==='play') renderPlay();
  else { history.replaceState(null,'','#home'); return render(); }
  if(a!=='play' && a!=='map'){ const an=b&&document.getElementById('sec-'+b); if(an) requestAnimationFrame(()=>an.scrollIntoView({block:'start'})); else window.scrollTo(0,0); }
}
function back(){ if(history.length>1) history.back(); else go('home'); }

/* ===================== 共用元件 ===================== */
function topbar(title,backTo,extra=''){
  const t=h('div','topbar');
  const lb=(backTo||'map')==='map'?'🗺️ <span>小鎮</span>':'← <span>返回</span>';
  t.innerHTML=`<button class="pill home" aria-label="返回">${lb}</button><div class="tb-title">${title}</div>${extra}`;
  t.querySelector('.home').onclick=()=>go(backTo||'map');
  return t;
}
function gameCard({art,title,desc,tag,onClick,locked,badge,seal}){
  const b=h('button','gcard2'+(locked?' locked':''));
  b.innerHTML=`<span class="gc-art">${locked?'🔒':art}</span><span class="gc-body"><b>${title}</b><small>${desc}</small>${tag?`<em class="tag">${tag}</em>`:''}</span>${seal?`<span class="gc-seal${seal.on?' on':''}">${seal.on?seal.mark:'印'}</span>`:''}${badge?`<span class="badge">${badge}</span>`:''}`;
  b.onclick=()=>{ sfx.pop(); onClick(); }; return b;
}
function sec(title,note){ const s=h('section','sec'); s.innerHTML=`<h3>${title}</h3>${note?`<p class="note">${note}</p>`:''}`; return s; }
function guideBubble(text,mood='idle'){ return `<div class="guide"><div class="g-m">${mascotSVG(mood,64)}</div><div class="g-b">${text}</div></div>`; }

/* ===================== 首頁：可操作的小鎮世界 ===================== */
const CAM={x:200,y:820,s:1,s0:1,drag:null,moved:false};
let tourIdx=-1, introSeen=false;
function renderMap(main){
  main.className='main mapview';
  const got=stampCount(), r=rank(P.xp);
  const hud=h('div','hud');
  hud.innerHTML=`<button class="pill brand" data-go="home"><span class="logo">かな</span><span class="rk">${r[2]} ${r[1]}</span></button>
    <div class="hud-r"><button class="pill" data-go="book" aria-label="集章冊">🎫 <b>${got}</b><small>/${STAMPS.length}</small></button>
    <button class="pill" data-go="weak" aria-label="弱點複習">🎯</button>
    <button class="pill" id="hud-snd" aria-label="聲音">${P.sound?'🔊':'🔇'}</button></div>`;
  hud.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  hud.querySelector('#hud-snd').onclick=()=>{ P.sound=!P.sound; save(); hud.querySelector('#hud-snd').textContent=P.sound?'🔊':'🔇'; if(P.sound) say('こんにちは'); };
  const stage=h('div','stage'); stage.id='stage';
  const world=h('div','world'); world.id='world'; world.innerHTML=worldSVG();
  const nx=nextStamp();
  ZONES.forEach((z,i)=>{
    const p=WORLD.spots[z.id], g=zoneGot(z.id), t=zoneStamps(z.id).length;
    const hit=h('button','hit'); hit.style.left=(p.x-62)+'px'; hit.style.top=(p.y-124)+'px'; hit.setAttribute('aria-label',z.name);
    hit.onclick=()=>{ if(CAM.moved) return; sfx.pop(); openTour(i); };
    const sign=h('div','sign'+(g===t?' done':'')+(nx&&nx.zone===z.id?' next':''));
    sign.style.left=p.x+'px'; sign.style.top=(p.y-128)+'px';
    sign.innerHTML=`<span class="sn">${i+1}</span><b>${z.name}</b><small>${g===t?'✔ 集滿':g+'/'+t+' 章'}</small>`;
    world.appendChild(hit); world.appendChild(sign);
  });
  if(nx){ const p=WORLD.spots[nx.zone]; const me=h('div','me'); me.innerHTML=mascotSVG('idle',46); me.style.left=(p.x+(p.x<200?52:-52))+'px'; me.style.top=(p.y-6)+'px'; world.appendChild(me); }
  stage.appendChild(world);
  const sheet=h('div','gsheet'); sheet.id='gsheet';
  main.append(stage,hud,sheet);
  CAM.stage=stage; CAM.world=world;
  camInit(nx);
  bindCamera(stage);
  if(tourIdx>=0) openTour(tourIdx,false); else if(!introSeen && got===0) sheetIntro(); else sheetNext();
}
function camFit(){ const W=CAM.stage.clientWidth, H=CAM.stage.clientHeight; return Math.min(W/400, Math.max(H/620, .6)); }
function camInit(nx){
  CAM.s0=camFit(); CAM.s=CAM.s0;
  const p= nx? WORLD.spots[nx.zone] : WORLD.start; CAM.x=200; CAM.y=p.y-40;
  camApply(false);
}
function camApply(anim){
  const st=CAM.stage, W=st.clientWidth, H=st.clientHeight, s=CAM.s, vw=W/s, vh=H/s;
  CAM.x= vw>=400? 200 : Math.min(400-vw/2, Math.max(vw/2, CAM.x));
  const top=-60, bottom=1000+ (CAM.pad||0)/s;
  CAM.y= vh>=bottom-top? (top+bottom)/2 : Math.min(bottom-vh/2, Math.max(top+vh/2, CAM.y));
  CAM.world.style.transition= anim&&!reduceMotion? 'transform .85s cubic-bezier(.25,.8,.3,1)':'none';
  CAM.world.style.transform=`translate(${W/2-CAM.x*s}px,${H/2-CAM.y*s}px) scale(${s})`;
}
function camFocus(zid,anim=true){
  const p=WORLD.spots[zid], sheetH=($('gsheet')?.offsetHeight||220);
  CAM.s=Math.min(CAM.s0*1.75, 2.6); CAM.pad=sheetH;
  CAM.x=p.x; CAM.y=p.y-60+ (sheetH/2-30)/CAM.s;
  camApply(anim);
}
// 讓下一站（或起點）出現在導覽面板上方的可見區域
function camShow(sh){ const nx=nextStamp(), p=nx?WORLD.spots[nx.zone]:WORLD.start; CAM.pad=sh.offsetHeight; CAM.s=CAM.s0; CAM.y=p.y-40+(CAM.pad/2)/CAM.s; camApply(false); }
function camOverview(){ CAM.s=CAM.s0; CAM.pad=($('gsheet')?.offsetHeight||0); camApply(true); }
function bindCamera(stage){
  stage.onpointerdown=e=>{ CAM.drag={x:e.clientX,y:e.clientY,cx:CAM.x,cy:CAM.y,id:e.pointerId}; CAM.moved=false; };
  stage.onpointermove=e=>{ const d=CAM.drag; if(!d) return;
    const dx=e.clientX-d.x, dy=e.clientY-d.y;
    if(!CAM.moved && Math.hypot(dx,dy)>7){ CAM.moved=true; try{ stage.setPointerCapture(d.id); }catch(_){} stage.classList.add('dragging'); }
    if(CAM.moved){ CAM.x=d.cx-dx/CAM.s; CAM.y=d.cy-dy/CAM.s; camApply(false); } };
  const end=()=>{ CAM.drag=null; stage.classList.remove('dragging'); setTimeout(()=>{ CAM.moved=false; },30); };
  stage.onpointerup=end; stage.onpointercancel=end;
  stage.onwheel=e=>{ e.preventDefault(); CAM.y+=e.deltaY/CAM.s; CAM.x+=e.deltaX/CAM.s; camApply(false); };
  window.onresize=()=>{ if(document.body.dataset.view!=='map') return; const z=CAM.s/CAM.s0; CAM.s0=camFit(); CAM.s=CAM.s0*z; camApply(false); };
}
function sheetIntro(){
  const sh=$('gsheet'); sh.className='gsheet';
  sh.innerHTML=`<div class="gs-head">${mascotSVG('happy',70)}<div><span class="who">飯糰君</span><p>歡迎來到<b>日語小鎮</b>！我是飯糰君🍙。<br>跟著路線逛 6 個地方、收集 ${STAMPS.length} 枚印章，N5 就準備好了！</p></div></div>
   <div class="gs-btns"><button class="tbtn pink" id="gs-tour">▶ 開始導覽</button><button class="tbtn white" id="gs-free">🗺️ 自己逛逛</button></div>`;
  $('gs-tour').onclick=()=>{ introSeen=true; openTour(0); };
  $('gs-free').onclick=()=>{ introSeen=true; sheetNext(); camOverview(); };
  camShow(sh);
}
function sheetNext(){
  tourIdx=-1; const sh=$('gsheet'); if(!sh) return; sh.className='gsheet mini';
  const nx=nextStamp(), z=nx&&ZONE[nx.zone];
  sh.innerHTML= nx? `<div class="gs-mini">${mascotSVG('idle',48)}<div class="gm-t"><small>下一站</small><b>${z.icon} ${z.name}・${nx.name}</b></div><button class="tbtn pink sm" id="gs-go">出發 ▶</button></div>`
    : `<div class="gs-mini">${mascotSVG('happy',48)}<div class="gm-t"><small>旅程完成</small><b>🎊 全部印章都集滿了！</b></div><button class="tbtn pink sm" id="gs-go">模擬考</button></div>`;
  $('gs-go').onclick=()=>{ if(!nx) return startMock(); openTour(ZONES.findIndex(x=>x.id===nx.zone)); };
  camShow(sh);
}
function openTour(i,anim=true){
  tourIdx=i; const z=ZONES[i], g=zoneGot(z.id), t=zoneStamps(z.id).length;
  const sh=$('gsheet'); sh.className='gsheet tour';
  sh.innerHTML=`<button class="gs-x" aria-label="收起">▾</button>
    <div class="gs-head">${mascotSVG(g===t?'happy':'idle',64)}<div><span class="who">飯糰君</span><div class="gs-zone"><span class="ztag">第 ${i+1} 站</span><b>${z.icon} ${z.name}</b><span class="zst">${g}/${t} 章</span></div><p>${z.tip}</p></div></div>
    <div class="gs-btns three"><button class="tbtn white" id="gs-prev" ${i===0?'disabled':''}>◀ 上一站</button><button class="tbtn pink" id="gs-play">開始玩 →</button><button class="tbtn white" id="gs-next" ${i===ZONES.length-1?'disabled':''}>下一站 ▶</button></div>
    <div class="gs-dots">${ZONES.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>`;
  sh.querySelector('.gs-x').onclick=()=>{ sheetNext(); camOverview(); };
  $('gs-prev').onclick=()=>openTour(i-1); $('gs-next').onclick=()=>openTour(i+1);
  $('gs-play').onclick=()=>{ go('z/'+z.id); };
  requestAnimationFrame(()=>camFocus(z.id,anim));
}

/* ===================== 各區頁面 ===================== */
function renderZone(main,id){
  const z=ZONE[id]; document.body.style.setProperty('--zone', z.color);
  main.appendChild(topbar(z.name,'map',`<button class="pill" onclick="go('book')">🎫 ${zoneGot(id)}/${zoneStamps(id).length}</button>`));
  const hero=h('div','zhero');
  hero.innerHTML=`<div class="zh-art">${buildingIcon(id,128)}</div><div class="zh-txt"><h1>${z.name}</h1><p>${z.sub}</p><div class="seals-row">${zoneStamps(id).map(s=>`<span class="mini-seal${P.stamps[s.id]?' on':''}" title="${s.name}">${P.stamps[s.id]?s.mark:''}</span>`).join('')}</div></div>`;
  main.appendChild(hero);
  ({shrine:zShrine, street:zStreet, station:zStation, library:zLibrary, radio:zRadio, castle:zCastle})[id](main);
}
function trialCards(main,zone){
  const s=sec('🔴 集章試煉','通過就能把印章蓋進集章冊');
  zoneStamps(zone).filter(st=>zone!=='street').forEach(st=>{ const on=!!P.stamps[st.id];
    s.appendChild(gameCard({art:'📜', title:st.name+' 試煉', desc:st.how, tag:on?'已集章':'挑戰', seal:{on,mark:st.mark}, onClick:()=>stampTrial(st.id)})); });
  main.appendChild(s);
}
/* ---- 五十音神社 ---- */
let shrineGroup='hs';
function zShrine(main){
  main.insertAdjacentHTML('beforeend', guideBubble('建議順序：先玩「接住假名」熟悉發音，再用翻牌、聽音找字加強，最後挑戰試煉拿印章！'));
  const s0=sec('🎮 遊戲');
  const done=Object.keys(P.games.catch||{}).length;
  s0.appendChild(gameCard({art:'🍙', title:'接住假名', desc:'聽飯糰君唸，左右移動接住正確的假名！', tag:'入門・10 關', badge:done?`${done}/${CATCH_LEVELS.length} 關`:'推薦', onClick:()=>go('catch')}));
  const KG={hs:'平假名',ks:'片假名',hd:'濁音',hy:'拗音'};
  const seg=h('div','seg'); for(const k in KG){ const b=h('button','',KG[k]); b.setAttribute('aria-pressed',k===shrineGroup); b.onclick=()=>{ shrineGroup=k; render(); }; seg.appendChild(b); }
  s0.appendChild(seg);
  const label=KG[shrineGroup], g=shrineGroup;
  s0.appendChild(gameCard({art:'🃏', title:label+'翻牌配對', desc:'翻開兩張牌，把假名和讀音配成一對', tag:'記憶', onClick:()=>startMatch(()=>kanaPairs(g),{title:label+'翻牌'})}));
  s0.appendChild(gameCard({art:'👂', title:label+'聽音找字', desc:'聽發音，從 6 個字裡找出正確的那一個', tag:'聽力', onClick:()=>startFind(g)}));
  s0.appendChild(gameCard({art:'✏️', title:label+'快問快答', desc:'10 題四選一，看講解', tag:'練習', onClick:()=>startQuiz({title:label+'快問快答', items:sampleN(itemsOf(g),10), bag:itemsOf(g)})}));
  main.appendChild(s0);
  trialCards(main,'shrine');
  const s1=sec('📜 五十音字表','點字聽發音、看記憶小撇步；有點點的是你答錯過的字。');
  s1.appendChild(kanaChart(shrineGroup)); main.appendChild(s1);
}
function gojuonLayout(data){
  const map={}; data.forEach(d=>map[d[1]]=d);
  const rows=[['a','i','u','e','o'],['ka','ki','ku','ke','ko'],['sa','shi','su','se','so'],['ta','chi','tsu','te','to'],['na','ni','nu','ne','no'],['ha','hi','fu','he','ho'],['ma','mi','mu','me','mo'],['ya',null,'yu',null,'yo'],['ra','ri','ru','re','ro'],['wa',null,null,null,'wo'],[null,null,'n',null,null]];
  const out=[]; for(const row of rows) for(const r of row) out.push(r&&map[r]?map[r]:null); return out;
}
function kanaChart(key){
  const g=GROUPS[key], cols=g.cols||5, cells= g.layout==='gojuon'? gojuonLayout(g.data) : g.data;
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
function kanaPairs(key){ return pickDistinct(itemsOf(key),6,'kana').map(it=>({id:it.id, a:`<span class="mj">${it.front}</span>`, b:`<span class="ml">${it.read}</span>`, speak:it.front})); }

/* ---- 單字商店街 ---- */
function zStreet(main){
  main.insertAdjacentHTML('beforeend', guideBubble('一間店＝一課單字。進店先玩「迴轉壽司」記單字，再跟店員聊天，最後通過闖關測驗拿店章、打開下一間店！'));
  const s=sec('🏮 店家（依序開門）');
  const grid=h('div','shops');
  VLES.forEach((k,i)=>{
    const sc=RP_SCENES[k], open=lessonUnlocked(k), got=!!P.stamps['st-'+k];
    const [ic,...nm]=sc.shop.split(' ');
    const b=h('button','shop'+(open?'':' locked')+(got?' got':''));
    b.innerHTML=`<span class="awning"></span><span class="noren">${i+1}</span><span class="sh-ic">${open?ic:'🔒'}</span><b>${nm.join(' ')}</b><small>${GROUPS[k].name.replace(/^第\d+課\s*/,'')}</small>${got?'<span class="sh-seal">済</span>':''}${!open?'<em>先過上一間</em>':''}`;
    b.onclick=()=>{ if(!open){ sfx.ng(); toast('🔒 先通過「'+RP_SCENES[VLES[i-1]].shop.replace(/^\S+\s/,'')+'」的闖關測驗'); return; } sfx.pop(); go('shop/'+k); };
    grid.appendChild(b);
  });
  s.appendChild(grid); main.appendChild(s);
}
function renderShop(main,k){
  if(!GROUPS[k]||!RP_SCENES[k]){ go('z/street'); return; }
  if(!lessonUnlocked(k)){ toast('🔒 這間店還沒開門'); history.replaceState(null,'','#z/street'); return render(); }
  document.body.style.setProperty('--zone', ZONE.street.color);
  const sc=RP_SCENES[k], items=itemsOf(k), got=!!P.stamps['st-'+k], nm=sc.shop.replace(/^\S+\s/,'');
  main.appendChild(topbar(sc.shop,'z/street'));
  const best=(P.games.sushi||{})[k];
  main.insertAdjacentHTML('beforeend', `<div class="zhero small"><div class="zh-art big-emoji">${sc.shop.split(' ')[0]}</div><div class="zh-txt"><h1>${nm}</h1><p>${GROUPS[k].name}・${items.length} 個單字</p></div></div>`);
  const s0=sec('🎮 店內活動');
  s0.appendChild(gameCard({art:'🍣', title:'迴轉壽司', desc:'客人點什麼，就在輸送帶上抓對的單字盤！', tag:'推薦・單字', badge:best?('★'.repeat(best)):'', onClick:()=>startSushi(k)}));
  s0.appendChild(gameCard({art:'💬', title:'和店員對話：'+sc.title, desc:'用這課的日文回應店員（'+sc.steps.length+' 句）', tag:'會話', onClick:()=>startRP(k)}));
  s0.appendChild(gameCard({art:'🃏', title:'單字翻牌', desc:'把單字和中文意思配成一對', tag:'記憶', onClick:()=>startMatch(()=>pickDistinct(items,6,'mean').map(it=>({id:it.id, a:`<span class="mw">${rubyHTML(it.front,it.read)}</span>`, b:`<span class="mm">${it.meaning}</span>`, speak:it.read})),{title:nm+' 翻牌'})}));
  s0.appendChild(gameCard({art:'🏁', title:'闖關測驗', desc:'全部 '+items.length+' 題，答對 80% 拿店章、開下一間店', tag:got?'已集章':'挑戰', seal:{on:got,mark:STAMP['st-'+k].mark}, onClick:()=>stampTrial('st-'+k)}));
  main.appendChild(s0);
  const s1=sec('📇 單字卡','假名小字是讀音，點 🔊 聽發音；左邊有色條的是答錯過的字。');
  const list=h('div','vlist');
  items.forEach(it=>{ const w=stat(it.id).w;
    const row=h('div','vrow',(w>0?`<span class="mark" data-lv="${markLevel(w)}"></span>`:'')+`<span class="vword">${rubyHTML(it.front,it.read)}</span><span class="vmean">${it.meaning}</span><button class="speak" aria-label="發音">🔊</button>`);
    row.querySelector('.speak').onclick=()=>say(it.read); list.appendChild(row); });
  s1.appendChild(list); main.appendChild(s1);
}
/* ---- 文法車站 ---- */
function zStation(main){
  main.insertAdjacentHTML('beforeend', guideBubble('句子就像電車：每個字卡是一節車廂，連對了電車就會出發！不會的話先看下面的文法看板。'));
  const s0=sec('🎮 月台');
  s0.appendChild(gameCard({art:'🚃', title:'句子電車', desc:'把字卡車廂連成正確的日文句子', tag:'推薦・組句', onClick:()=>startSB(sampleN(SB_ITEMS.filter(x=>!x.official),8),{title:'句子電車'})}));
  s0.appendChild(gameCard({art:'⭐', title:'官方 ★ 排序題', desc:'JLPT 官方公開試題改編的完整排序', tag:'官方', onClick:()=>startSB(shuffle(SB_ITEMS.filter(x=>x.official)),{title:'官方排序題'})}));
  s0.appendChild(gameCard({art:'🔤', title:'助詞填空', desc:'は・を・に・で・へ…選出正確的助詞', tag:'練習', onClick:()=>startQuiz({title:'助詞填空', items:sampleN(itemsOf('gpart'),10)})}));
  s0.appendChild(gameCard({art:'🔁', title:'句型填空', desc:'動詞變化・形容詞・常用句型', tag:'練習', onClick:()=>startQuiz({title:'句型填空', items:sampleN(itemsOf('gconj'),8)})}));
  main.appendChild(s0);
  trialCards(main,'station');
  for(const k of ['gpart','gconj']){
    const s=sec('📋 文法看板：'+(k==='gpart'?'助詞':'句型'),'點開看說明和例句；有紅點的是答錯過的文法。');
    for(const p of GROUPS[k].points){
      const wrong=p.qs.some((q,i)=>stat(p.id+'#'+i).w>0);
      const det=h('details','gram');
      det.innerHTML=`<summary>${wrong?'<span class="gmark"></span>':''}${p.title}<span class="pat">${p.pat}</span></summary><div class="gbody"><p class="cn">${p.cn}</p>${p.ex.map(e=>`<div class="gex"><div class="s">${e.s}<button class="speak sm" aria-label="發音">🔊</button></div><div class="r">${e.r}</div><div class="m">${e.m}</div></div>`).join('')}</div>`;
      det.querySelectorAll('.speak').forEach((b,i)=> b.onclick=e=>{ e.preventDefault(); say(p.ex[i].r); });
      s.appendChild(det);
    }
    main.appendChild(s);
  }
}
/* ---- 讀解圖書館 ---- */
function zLibrary(main){
  main.insertAdjacentHTML('beforeend', guideBubble('先看問題要找什麼（價錢？時間？地點？），再回資料裡找，會快很多喔！'));
  const s0=sec('📖 閱覽室');
  s0.appendChild(gameCard({art:'🗒️', title:'生活資料', desc:'菜單・公告・時刻表・便條・訊息（'+(RD_ITEMS.rlife.length+RD_ITEMS.rmsg.length)+' 題）', tag:'推薦', onClick:()=>startQuiz({title:'生活資料', items:shuffle([...RD_ITEMS.rlife,...RD_ITEMS.rmsg])})}));
  s0.appendChild(gameCard({art:'📄', title:'短文閱讀', desc:'日常生活短文（'+itemsOf('exread').length+' 題）', tag:'練習', onClick:()=>startQuiz({title:'短文閱讀', items:shuffle(itemsOf('exread'))})}));
  s0.appendChild(gameCard({art:'⭐', title:'官方讀解', desc:'JLPT 官方公開試題（'+itemsOf('oread').length+' 題）', tag:'官方', onClick:()=>startQuiz({title:'官方讀解', items:itemsOf('oread')})}));
  main.appendChild(s0);
  trialCards(main,'library');
}
/* ---- 廣播電台 ---- */
function zRadio(main){
  main.insertAdjacentHTML('beforeend', guideBubble('手機記得把靜音關掉！每題都可以重聽，答完會顯示逐字稿。','wow'));
  const vn=voiceNotice(); if(vn) main.appendChild(vn);
  const s0=sec('🎙️ 節目表');
  s0.appendChild(gameCard({art:'🚉', title:'生活情境', desc:'車站廣播・購物・電話・邀約（'+LS_ITEMS.length+' 題）', tag:'推薦', onClick:()=>startQuiz({title:'生活情境', items:shuffle(LS_ITEMS)})}));
  s0.appendChild(gameCard({art:'💬', title:'即時應答', desc:'聽一句話，選最自然的回應', tag:'練習', onClick:()=>startQuiz({title:'即時應答', items:sampleN(itemsOf('liresp'),10)})}));
  s0.appendChild(gameCard({art:'🎧', title:'聽取重點', desc:'聽一段話，抓出時間・地點・數字', tag:'練習', onClick:()=>startQuiz({title:'聽取重點', items:sampleN(itemsOf('lihear'),10)})}));
  main.appendChild(s0);
  trialCards(main,'radio');
}
/* ---- 考場城堡 ---- */
function zCastle(main,bubble=true){
  if(bubble) main.insertAdjacentHTML('beforeend', guideBubble('模擬考會照真正考試的順序：文字語彙→文法→讀解→聽解，12 分鐘內答完 21 題，60% 合格！'));
  const s0=sec('🏁 正式模擬');
  s0.appendChild(gameCard({art:'⏱️', title:'模擬考', desc:'21 題・12 分鐘・60% 合格', tag:'挑戰', seal:{on:!!P.stamps['st-mock'],mark:'合'}, onClick:()=>startMock()}));
  main.appendChild(s0);
  const s1=sec('⭐ 官方公開試題','出自 JLPT 官方 N5 公開問題集（需看圖、看表的題目未收錄）');
  s1.appendChild(gameCard({art:'⭐', title:'官方・文字語彙', desc:itemsOf('ov').length+' 題', tag:'官方', onClick:()=>startQuiz({title:'官方・文字語彙', items:shuffle(itemsOf('ov'))})}));
  s1.appendChild(gameCard({art:'⭐', title:'官方・文法', desc:itemsOf('og').length+' 題', tag:'官方', onClick:()=>startQuiz({title:'官方・文法', items:shuffle(itemsOf('og'))})}));
  main.appendChild(s1);
  const s2=sec('✏️ 分科特訓');
  const YP=[...itemsOf('exyomi'),...itemsOf('exyomi2')], WP=[...itemsOf('exword'),...itemsOf('exword2')], GP=[...itemsOf('exgram'),...itemsOf('exgram2')], HP=itemsOf('exhyoki');
  s2.appendChild(gameCard({art:'🈶', title:'漢字讀音', desc:`看漢字選讀音（${YP.length} 題）`, tag:'問題1', onClick:()=>startQuiz({title:'漢字讀音', items:sampleN(YP,10)})}));
  s2.appendChild(gameCard({art:'✍️', title:'表記', desc:`看假名選寫法（${HP.length} 題）`, tag:'問題2', onClick:()=>startQuiz({title:'表記', items:sampleN(HP,10)})}));
  s2.appendChild(gameCard({art:'🔤', title:'語彙選詞', desc:`選出放進括號最適合的詞（${WP.length} 題）`, tag:'問題3', onClick:()=>startQuiz({title:'語彙選詞', items:sampleN(WP,10)})}));
  s2.appendChild(gameCard({art:'📐', title:'文法句子', desc:`句子文法四選一（${GP.length} 題）`, tag:'文法', onClick:()=>startQuiz({title:'文法句子', items:sampleN(GP,10)})}));
  main.appendChild(s2);
  trialCards(main,'castle');
}

/* ===================== 遊玩畫面框架 ===================== */
function openPlay(){ hideSheet(); if(location.hash==='#play') renderPlay(); else location.hash='play'; }
function renderPlay(){
  const main=$('main'); main.innerHTML=''; main.className='main play'; document.body.dataset.view='play';
  if(!S) return;
  const top=h('div','play-top');
  top.innerHTML=`<button class="x" aria-label="離開">✕</button><div class="pbar"><i id="pbar"></i></div><div class="pt-r" id="pt-r"></div>`;
  top.querySelector('.x').onclick=()=>{ if(S && !S.done && (S.idx>0||S.score>0) && !confirm('確定要離開嗎？這一輪的進度不會保留。')) return; back(); };
  main.appendChild(top);
  const title=h('div','play-title',S.title); main.appendChild(title);
  const body=h('div','play-body'); body.id='play-body'; main.appendChild(body);
  ({quiz:qNext, sb:sbRender, rp:rpRender, match:mRender, find:fRender, catch:catchRender, sushi:sushiRender})[S.type]();
}
function setProg(done,total,right){ const b=$('pbar'); if(b) b.style.width=Math.min(100,done/total*100)+'%'; const c=$('pt-r'); if(c&&right!=null) c.innerHTML=right; }
function hearts(n,max=3){ return `<span class="hearts">${'<i class="on">❤</i>'.repeat(Math.max(0,n))}${'<i>❤</i>'.repeat(Math.max(0,max-n))}</span>`; }

/* ---- 答題回饋面板 ---- */
function showSheet({ok,title,html='',btn,onNext}){
  const sh=$('sheet'); sh.className='sheet show '+(ok?'ok':'ng');
  sh.innerHTML=`<div class="sh-in"><div class="sh-m">${mascotSVG(ok?'happy':'sad',58)}</div><div class="sh-t"><b>${title}</b><div class="sh-x">${html}</div></div></div><button class="tbtn ${ok?'green':'red'} wide" id="sh-next">${btn||'繼續'}</button>`;
  $('sh-next').onclick=()=>{ sfx.pop(); hideSheet(); onNext&&onNext(); };
  setTimeout(()=>{ const b=$('sh-next'); if(b) b.focus({preventScroll:true}); },50);
}
function hideSheet(){ const sh=$('sheet'); if(sh){ sh.className='sheet'; clearTimeout(hideSheet.t); hideSheet.t=setTimeout(()=>{ if(!sh.classList.contains('show')) sh.innerHTML=''; },320); } }

/* ---- 結果 ---- */
function resultCard({correct,total,kind,stampId,threshold,retry,wrongItems,extra,stars,title,primary}){
  S.done=true; hideSheet();
  const pct=Math.round(correct/total*100), graded=kind==='trial'||kind==='mock'||kind==='game', pass=graded && correct/total>=threshold;
  let newly=false; if(pass&&stampId) newly=award(stampId);
  const body=$('play-body'); body.innerHTML='';
  const st=stampId&&STAMP[stampId];
  const c=h('div','result');
  const starHTML= stars!=null? `<div class="stars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}" style="animation-delay:${i*.18}s">★</span>`).join('')}</div>`:'';
  c.innerHTML=`${pass&&st?`<div class="seal-big${newly?' stamp-in':''}"><span>${st.mark}</span><small>${st.name}</small></div>`:`<div class="r-m">${mascotSVG(!graded||pass?'happy':'sad',110)}</div>`}
    ${starHTML}
    <div class="r-title">${title|| (!graded?'練習完成！':pass?(newly?'集章成功！':'過關了！'):'差一點點！')}</div>
    <div class="r-score">${correct} / ${total}<small>（${pct}%）</small></div>
    <div class="r-sub">${graded&&kind!=='game'?(pass?(newly?'印章已蓋進集章冊　+30 XP':'這枚印章你已經有了 👍'):`需要 ${Math.round(threshold*100)}% 才能過關，複習一下再挑戰！`):kind==='game'?'':'練習不計分，但答錯的會記進弱點複習。'}</div>
    ${extra||''}<div class="r-actions"></div>`;
  const act=c.querySelector('.r-actions');
  const mk=(cls,t,fn)=>{ const b=h('button','tbtn '+cls,t); b.onclick=()=>{ sfx.pop(); fn(); }; act.appendChild(b); };
  if(newly && stampId.startsWith('st-les')){ const i=VLES.indexOf(stampId.slice(3)), nx=VLES[i+1];
    if(nx){ toast('🔓 '+RP_SCENES[nx].shop.replace(/^\S+\s/,'')+' 開門了！'); mk('pink','前往下一間店 ▶',()=>{ leavePlay(); history.replaceState(null,'','#shop/'+nx); render(); }); } }
  if(primary) mk('pink',primary.label,primary.fn);
  if(kind!=='game'){ P.hist.push({d:today(),t:S.title,c:correct,n:total}); if(P.hist.length>15) P.hist.shift(); }
  if(pass){ sfx.win(); if(newly){ setTimeout(sfx.stamp,350); confetti(); if(!stampId.startsWith('st-les')) toast('🔴 獲得印章「'+st.name+'」！'); } else if(kind==='game') confetti(30); }
  else if(graded) sfx.ng();
  if(wrongItems&&wrongItems.length) mk(newly?'white':'pink','🎯 複習錯題（'+wrongItems.length+'）',()=>startQuiz({title:'錯題複習', items:wrongItems}));
  if(retry) mk('white', graded?'再挑戰一次':'再來一組', retry);
  mk('white','返回',()=>back());
  body.appendChild(c); setProg(1,1,''); save();
}

/* ---- 四選一題 ---- */
function startQuiz({title,items,kind='practice',stampId=null,bag=null,threshold=0.8,secs=null,mode=null}){
  if(S&&S.timer) clearInterval(S.timer);
  S={type:'quiz', title, items, idx:0, correct:0, kind, stampId, bag, threshold, secs, wrong:[], perSec:{}, streak:0, locked:false, force:mode};
  const again={title,items,kind,stampId,bag,threshold,secs,mode};
  S.retry=()=> stampId? stampTrial(stampId) : startQuiz(Object.assign({}, again, {items: bag&&items.length<bag.length? sampleN(bag,items.length) : shuffle(items)}));
  openPlay();
}
function buildMock(){
  const pick=[]; const add=(list,n,sec)=> sampleN(list,n).forEach(it=>pick.push({it,sec}));
  add([...itemsOf('exyomi'),...itemsOf('exyomi2')],4,'文字・語彙'); add(itemsOf('exhyoki'),2,'文字・語彙'); add([...itemsOf('exword'),...itemsOf('exword2')],3,'文字・語彙'); add([...itemsOf('exgram'),...itemsOf('exgram2')],5,'文法');
  add([...itemsOf('exread'),...RD_ITEMS.rlife,...RD_ITEMS.rmsg],3,'讀解'); add(itemsOf('liresp'),2,'聽解'); add([...itemsOf('lihear'),...LS_ITEMS],2,'聽解');
  const out=[]; for(const s of ['文字・語彙','文法','讀解','聽解']) out.push(...shuffle(pick.filter(x=>x.sec===s)));
  return out;
}
function fmtTime(s){ return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function startMock(){
  const list=buildMock();
  startQuiz({title:'模擬考', items:list.map(x=>x.it), secs:list.map(x=>x.sec), kind:'mock', stampId:'st-mock', threshold:0.6});
  S.start=Date.now(); S.limit=720;
  S.timer=setInterval(()=>{ if(!S||S.kind!=='mock') return; const rem=S.limit-Math.floor((Date.now()-S.start)/1000);
    if(rem<=0){ clearInterval(S.timer); qFinish(); } else if(!S.done) setProg(S.idx,S.items.length,`<span class="timer${rem<60?' low':''}">⏱ ${fmtTime(rem)}</span>`); },1000);
}
function qRight(){ if(S.kind==='mock') return `<span class="timer">⏱ ${fmtTime(Math.max(0,S.limit-Math.floor((Date.now()-S.start)/1000)))}</span>`;
  return S.streak>1?`<span class="combo">🔥${S.streak}</span>`:`<span class="cnt">${Math.min(S.idx+1,S.items.length)}/${S.items.length}</span>`; }
function qNext(){
  if(S.idx>=S.items.length) return qFinish();
  const c=S.items[S.idx]; S.cur=c; S.locked=false;
  setProg(S.idx,S.items.length,qRight());
  const body=$('play-body'); body.innerHTML='';
  const card=h('div','qcard');
  const meta=S.kind==='mock'?`<span class="q-sec">${S.secs[S.idx]}</span>`: S.kind==='trial'?`<span class="q-sec trial">試煉・需 ${Math.round(S.threshold*100)}%</span>`:'';
  let ask, main='', cls='', correct, opts, jp=true;
  if(c.type==='kana'){
    if(S.force? S.force==='k2r' : Math.random()<.5){ ask='這個假名怎麼唸？'; main=c.front; cls='big'; correct=c.read; jp=false; S.mode='k2r'; }
    else { ask=`哪個是「${c.read}」？`; main=c.read; cls='big latin'; correct=c.front; S.mode='r2k'; }
  } else if(c.type==='vocab'){
    const ms=['w2m','m2w']; if(hasKanji(c.front)) ms.push('w2r'); S.mode= S.force&&(S.force!=='w2r'||hasKanji(c.front))? S.force : ms[Math.random()*ms.length|0];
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
    main=`${c.place?`<div class="scene">${c.icon} ${c.place}</div>`:''}<button class="speaker" aria-label="播放">🔊</button><div class="listen-tip">點喇叭可以重聽</div>`;
    const vn=voiceNotice(); if(vn) body.appendChild(vn);
  }
  card.innerHTML=`<div class="q-meta">${meta}</div><div class="q-ask">${ask}</div><div class="q-main ${cls}">${main}</div><div class="q-stamp">正</div>`;
  body.appendChild(card);
  if(S.mode==='listen'){ const b=card.querySelector('.speaker'); b.onclick=()=>{ b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); speakItem(c); }; setTimeout(()=>{ if(S&&S.cur===c){ b.classList.add('ring'); speakItem(c); } },400); }
  let list;
  if(opts) list=shuffle(opts);
  else {
    const valOf=it=> (S.mode==='k2r'||S.mode==='w2r')?it.read : S.mode==='w2m'?it.meaning : it.front;
    let bag=(S.bag||S.items).filter(x=>x.type===c.type); if(bag.length<4) bag=Object.values(ALL).filter(x=>x.type===c.type);
    if(S.mode==='r2k') bag=bag.filter(x=>x.read!==c.read);
    // 單字題：排除「也算對」的干擾項（JMdict 的其他讀音、中文意思相同或相近的詞）
    if(c.type==='vocab'){ const md=S.mode==='w2r'?'read':'mean'; bag=bag.filter(x=>!vClash(c,x,md));
      if(bag.length<3) bag=Object.values(ALL).filter(x=>x.type==='vocab' && !vClash(c,x,md)); }
    const set=new Set([correct]); for(const x of shuffle(bag)){ if(set.size>=4) break; set.add(valOf(x)); }
    list=shuffle([...set]);
  }
  const box=h('div','opts'+(list.some(v=>v.length>10)?' long':''));
  list.forEach((v,i)=>{ const b=h('button','opt',`<span class="${jp?'oj':''}">${v}</span>`); b.dataset.val=v; b.onclick=()=>qAnswer(b,correct); box.appendChild(b); b.style.animationDelay=(i*.05)+'s'; });
  body.appendChild(box);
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
  if(ok){ S.correct++; S.streak++; if(S.streak>P.best) P.best=S.streak; P.xp+=10+(S.streak>=3?Math.min(S.streak,8):0); btn.classList.add('correct','pop'); document.querySelector('.q-stamp').classList.add('show'); sfx.ok(); }
  else { S.streak=0; S.wrong.push(c); btn.classList.add('wrong','shake'); [...box.children].forEach(b=>{ if(b.dataset.val===correct) b.classList.add('correct'); }); sfx.ng(); }
  [...box.children].forEach(b=>b.disabled=true); save();
  setProg(S.idx+1,S.items.length,qRight());
  if(S.mode!=='listen') setTimeout(()=>speakItem(c),250);
  const next=()=>{ S.idx++; qNext(); };
  if(S.kind==='mock'){ setTimeout(()=>{ if(S&&S.cur===c) next(); }, ok?650:1150); return; }
  const praise=['答對了！','太棒了！','完全正確！','好厲害！'];
  showSheet({ok, title: ok? (S.streak>=3?`🔥 ${S.streak} 連對！`:praise[Math.random()*praise.length|0]) : '再記一下就好！', html:explainHTML(c), btn:S.idx===S.items.length-1?'看結果':'繼續', onNext:next});
}
function qFinish(){
  if(!S||S.done) return; if(S.timer) clearInterval(S.timer);
  let extra='';
  if(S.kind==='mock'){ const used=Math.min(S.limit, Math.floor((Date.now()-S.start)/1000));
    extra=`<div class="r-table">${['文字・語彙','文法','讀解','聽解'].map(s=>{ const d=S.perSec[s]||{c:0}; return `<div><span>${s}</span><b>${d.c}/${S.secs.filter(x=>x===s).length}</b></div>`; }).join('')}<div><span>用時</span><b>${fmtTime(used)}</b></div></div>`; }
  resultCard({correct:S.correct,total:S.items.length,kind:S.kind,stampId:S.stampId,threshold:S.threshold,retry:S.retry,wrongItems:S.wrong.slice(),extra});
}
function matHTML(m){
  if(!m) return '';
  if(m.kind==='menu') return `<div class="mat menu"><div class="m-title">${m.title}</div>${m.rows.map(r=>`<div class="m-row"><span>${r[0]}</span><i></i><span>${r[1]}</span></div>`).join('')}</div>`;
  if(m.kind==='notice') return `<div class="mat notice"><div class="m-title">${m.title}</div>${m.lines.map(l=>`<p>${l}</p>`).join('')}</div>`;
  if(m.kind==='memo') return `<div class="mat memo"><p class="to">${m.to}</p>${m.lines.map(l=>`<p>${l}</p>`).join('')}<p class="from">${m.from}</p></div>`;
  if(m.kind==='timetable') return `<div class="mat table"><div class="m-title">${m.title}</div><div class="tt">${m.rows.map(t=>`<span>${t}</span>`).join('')}</div></div><div class="mat-note">${m.note}</div>`;
  if(m.kind==='message') return `<div class="mat msg"><div class="m-from">${m.from}　→　${m.to}</div><div class="bubble">${m.lines.map(l=>`<p>${l}</p>`).join('')}</div></div>`;
  return '';
}

/* ---- 句子電車（組句） ---- */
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
const LOCO=`<svg class="loco" viewBox="0 0 70 44" aria-hidden="true"><rect x="4" y="8" width="58" height="26" rx="9" fill="#5fbf83" stroke="#2a2420" stroke-width="2.6"/><rect x="4" y="22" width="58" height="4" fill="#fff3c9"/><rect x="12" y="12" width="14" height="9" rx="2" fill="#bfe7ff" stroke="#2a2420" stroke-width="1.8"/><rect x="31" y="12" width="14" height="9" rx="2" fill="#bfe7ff" stroke="#2a2420" stroke-width="1.8"/><path d="M62 14 q6 2 6 10 v6 h-6z" fill="#ffd34d" stroke="#2a2420" stroke-width="2"/><circle cx="18" cy="36" r="5" fill="#555" stroke="#2a2420" stroke-width="2"/><circle cx="48" cy="36" r="5" fill="#555" stroke="#2a2420" stroke-width="2"/></svg>`;
function sbRender(){
  if(S.idx>=S.items.length) return resultCard({correct:S.correct,total:S.items.length,kind:S.kind,stampId:S.stampId,threshold:S.threshold,retry:S.retry,wrongItems:null});
  const it=S.items[S.idx]; setProg(S.idx,S.items.length,`<span class="cnt">${S.idx+1}/${S.items.length}</span>`);
  const cards=it.chunks.flat(); let tiles=shuffle(cards.map((t,i)=>({t,i})));
  for(let k=0;k<6 && sbAccepted(it).has(tiles.map(x=>x.t).join('')) && cards.length>1;k++) tiles=shuffle(tiles);
  S.sb={it, bank:tiles.map(x=>x.i), ans:[], cards, checked:false};
  const body=$('play-body'); body.innerHTML='';
  body.innerHTML=`<div class="qcard sbcard"><div class="q-meta">${it.official?'<span class="q-sec">⭐ 官方試題改編</span>':''}${S.kind==='trial'?'<span class="q-sec trial">試煉・需 80%</span>':''}</div>
    <div class="q-ask">把車廂連成這個意思的句子</div><div class="sb-zh">${it.zh}</div>
    ${it.pre||it.post?`<div class="sb-fix">${it.pre?`<span>${it.pre}</span>`:''}<span class="slot">＿＿＿</span>${it.post?`<span>${it.post}</span>`:''}</div>`:''}
    <div class="rail"><div class="train" id="train">${LOCO}<div class="sb-ans" id="sb-ans"></div></div></div>
    <div class="sb-hint">點車廂連上電車；拖曳可以換順序，再點一次就拆下來。</div></div>
    <div class="yard"><div class="sb-bank" id="sb-bank"></div></div>
    <div class="sb-btns"><button class="tbtn white" id="sb-reset">全部拆下</button><button class="tbtn green" id="sb-check" disabled>發車！</button></div>`;
  $('sb-reset').onclick=()=>{ if(S.sb.checked) return; S.sb.bank=S.sb.bank.concat(S.sb.ans); S.sb.ans=[]; sbDraw(); };
  $('sb-check').onclick=sbCheck;
  sbDraw();
}
function sbDraw(){
  const st=S.sb, ans=$('sb-ans'), bank=$('sb-bank'); ans.innerHTML=''; bank.innerHTML='';
  const mk=(i,where)=>{ const b=h('button','car',`<span>${st.cards[i]}</span>`); b.dataset.i=i; b.dataset.where=where; sbDrag(b); return b; };
  st.ans.forEach(i=>ans.appendChild(mk(i,'ans'))); st.bank.forEach(i=>bank.appendChild(mk(i,'bank')));
  if(!st.ans.length) ans.innerHTML='<span class="sb-ph">← 連到這裡</span>';
  const ck=$('sb-check'); if(ck) ck.disabled=st.checked || st.bank.length>0;
}
function sbMove(i,to,beforeIdx){
  const st=S.sb; if(st.checked) return;
  st.ans=st.ans.filter(x=>x!==i); st.bank=st.bank.filter(x=>x!==i);
  const arr=to==='ans'?st.ans:st.bank;
  if(beforeIdx==null||beforeIdx<0||beforeIdx>arr.length) arr.push(i); else arr.splice(beforeIdx,0,i);
  sfx.tick(); sbDraw();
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
      if(!ghost){ sbMove(i, from==='ans'?'bank':'ans'); return; }
      ghost.remove(); el.classList.remove('dragging');
      const t=document.elementFromPoint(ev.clientX,ev.clientY);
      const ansBox=$('sb-ans'), bankBox=$('sb-bank'), train=$('train');
      if(t && (ansBox.contains(t)||train.contains(t))){
        const tiles=[...ansBox.querySelectorAll('.car')].filter(x=>+x.dataset.i!==i);
        let pos=tiles.length;
        for(let k=0;k<tiles.length;k++){ const r=tiles[k].getBoundingClientRect(); if(ev.clientY<r.bottom && (ev.clientY<r.top || ev.clientX<r.left+r.width/2)){ pos=k; break; } }
        sbMove(i,'ans',pos);
      } else if(t && bankBox.parentNode.contains(t)) sbMove(i,'bank');
      else sbDraw();
    };
    el.onpointercancel=()=>{ if(ghost) ghost.remove(); el.classList.remove('dragging'); el.onpointermove=null; el.onpointerup=null; };
  };
}
function sbCheck(){
  const st=S.sb; if(st.checked||st.bank.length) return; st.checked=true;
  const it=st.it, built=st.ans.map(i=>st.cards[i]).join(''), ok=sbAccepted(it).has(built);
  bumpStat(it.id,!ok);
  if(ok){ S.correct++; P.xp+=12; sfx.ok(); } else { S.wrong.push(it); sfx.ng(); }
  save(); sbDraw();
  const train=$('train');
  if(ok){ train.classList.add('depart'); } else { train.classList.add('shake'); }
  say(it.front.replace(/\s/g,''));
  setTimeout(()=>showSheet({ok, title: ok?'發車成功！🚃':'這班車連錯了', html:`${ok?'':'正確的句子：<br>'}<span class="sb-right">${it.front}</span><div class="sb-m">${it.zh}</div>`, btn:S.idx===S.items.length-1?'看結果':'下一班', onNext:()=>{ S.idx++; sbRender(); }}), ok?700:350);
}

/* ---- 店員對話 ---- */
const CLERK={les1:'👩‍🏫',les2:'🧑‍💼',les3:'👩‍🍳',les4:'🚌',les5:'👨‍🍳',les6:'👮',les7:'📚',les8:'💁',les9:'👩‍⚕️',les10:'🧓'};
function startRP(k){ const sc=RP_SCENES[k]; S={type:'rp', title:sc.shop.replace(/^\S+\s/,'')+'・'+sc.title, les:k, items:RP_ITEMS[k], idx:0, correct:0, log:[], kind:'practice'}; S.retry=()=>startRP(k); openPlay(); }
function rpRender(){
  if(S.idx>=S.items.length){
    const perfect=S.correct===S.items.length; if(perfect) addXP(15);
    return resultCard({correct:S.correct,total:S.items.length,kind:'practice',retry:S.retry, title:perfect?'店員很滿意！':'對話完成',
      extra:`<div class="r-sub">${perfect?'全部回答正確　+15 XP':'答錯的句子已經加進弱點複習。'}</div>`});
  }
  const st=S.items[S.idx]; setProg(S.idx,S.items.length,`<span class="cnt">${S.idx+1}/${S.items.length}</span>`);
  const body=$('play-body'); body.innerHTML='';
  const chat=h('div','chat');
  S.log.forEach(l=>chat.appendChild(h('div','row '+l.who, (l.who==='npc'?`<span class="av">${CLERK[S.les]||'🙂'}</span>`:'')+`<div class="bub">${l.html}</div>`+(l.who==='mine'?`<span class="av mine">${mascotSVG('happy',34)}</span>`:''))));
  const npc=h('div','row npc cur');
  npc.innerHTML=`<span class="av">${CLERK[S.les]||'🙂'}</span><div class="bub">${st.listen ? `<div class="bj">🔊 <i>（請聽店員說的話）</i></div><button class="speak sm" aria-label="重聽">🔁</button>`
    : `<div class="bj">${st.npc}</div><button class="speak sm" aria-label="發音">🔊</button><button class="zh-t">中文</button><div class="bz" hidden>${st.zh}</div>`}</div>`;
  npc.querySelector('.speak').onclick=()=>say(st.npc);
  const zt=npc.querySelector('.zh-t'); if(zt) zt.onclick=()=>{ npc.querySelector('.bz').hidden=false; zt.remove(); };
  chat.appendChild(npc); body.appendChild(chat);
  body.appendChild(h('div','rp-ask',`${mascotSVG('idle',30)}<span>${st.ask}</span>`));
  const box=h('div','opts long');
  shuffle(st.choices).forEach(c=>{ const b=h('button','opt',`<span class="oj">${c.t}</span>`); b.onclick=()=>rpPick(b,c,st,npc,box); box.appendChild(b); });
  body.appendChild(box);
  setTimeout(()=>{ if(S&&S.items[S.idx]===st) say(st.npc); },350);
  npc.scrollIntoView({block:'center'});
}
function rpPick(btn,c,st,npc,box){
  if(box.dataset.done) return; box.dataset.done=1;
  const ok=!!c.ok; bumpStat(st.id,!ok); if(ok){ S.correct++; P.xp+=10; sfx.ok(); } else sfx.ng(); save();
  [...box.children].forEach(b=>{ b.disabled=true; if(b.textContent===st.front) b.classList.add('correct'); });
  if(!ok) btn.classList.add('wrong','shake');
  const bub=npc.querySelector('.bub'); bub.innerHTML=`<div class="bj">${st.npc}</div><div class="bz">${st.zh}</div>`;
  setTimeout(()=>say(st.front),200);
  S.log.push({who:'npc', html:`<div class="bj">${st.npc}</div><div class="bz">${st.zh}</div>`},{who:'mine', html:`<div class="bj">${st.front}</div>`});
  showSheet({ok, title: ok?'回答得很自然！':(c.why||'這樣回答不自然'), html: ok?`「${st.front}」`:`正確回答：<b>${st.front}</b>`, btn:S.idx===S.items.length-1?'看結果':'繼續', onNext:()=>{ S.idx++; rpRender(); }});
}

/* ---- 翻牌配對 ---- */
function startMatch(gen,{title}){
  const pairs=gen();
  const cards=shuffle(pairs.flatMap((p,i)=>[{pair:i,html:p.a,speak:p.speak,id:p.id},{pair:i,html:p.b,speak:p.speak,id:p.id}]));
  S={type:'match', title, pairs, cards, open:[], matched:0, moves:0, idx:0, kind:'practice'};
  S.retry=()=>startMatch(gen,{title});
  openPlay();
}
function mRender(){
  setProg(S.matched,S.pairs.length,`<span class="cnt">翻 ${S.moves} 次</span>`);
  const body=$('play-body'); body.innerHTML=guideBubble('翻開兩張牌，找出成對的兩張！');
  const grid=h('div','mgrid');
  S.cards.forEach((c,i)=>{ const b=h('button','mcard'+(c.done?' up done':''),`<span class="m-back">？</span><span class="m-face">${c.html}</span>`); b.onclick=()=>mFlip(i,b,grid); grid.appendChild(b); });
  body.appendChild(grid);
}
function mFlip(i,el,grid){
  const c=S.cards[i]; if(c.done||S.open.includes(i)||S.open.length>=2) return;
  el.classList.add('up'); S.open.push(i); sfx.tick();
  if(S.open.length<2) return;
  S.moves++; const [a,b]=S.open, A=S.cards[a], B=S.cards[b], els=grid.children;
  if(A.pair===B.pair){
    A.done=B.done=true; S.matched++; say(A.speak); sfx.ok(); S.open=[];
    els[a].classList.add('done'); els[b].classList.add('done');
    setProg(S.matched,S.pairs.length,`<span class="cnt">翻 ${S.moves} 次</span>`);
    if(S.matched===S.pairs.length){ addXP(10); const stars=S.moves<=S.pairs.length+2?3:S.moves<=S.pairs.length*2?2:1;
      setTimeout(()=>{ if(S&&S.type==='match') resultCard({correct:S.pairs.length,total:S.pairs.length,kind:'game',threshold:0,stars,retry:S.retry,title:'全部配對完成！',extra:`<div class="r-sub">共翻了 ${S.moves} 次（最少 ${S.pairs.length} 次）　+10 XP</div>`}); },700); }
  } else {
    setProg(S.matched,S.pairs.length,`<span class="cnt">翻 ${S.moves} 次</span>`);
    setTimeout(()=>{ if(!S||S.type!=='match') return; els[a].classList.remove('up'); els[b].classList.remove('up'); S.open=[]; },850);
  }
}

/* ---- 聽音找字 ---- */
const soundOf=x=> x.read==='wo'?'o' : x.read;
function startFind(key){ const bag=itemsOf(key); S={type:'find', title:'聽音找字', bag, items:sampleN(bag,10), idx:0, correct:0, kind:'practice', wrong:[]}; S.retry=()=>startFind(key); openPlay(); }
function fRender(){
  if(S.idx>=S.items.length) return resultCard({correct:S.correct,total:S.items.length,kind:'practice',retry:S.retry,wrongItems:S.wrong});
  const it=S.items[S.idx]; setProg(S.idx,S.items.length,`<span class="cnt">${S.idx+1}/${S.items.length}</span>`);
  const opts=[it]; for(const x of shuffle(S.bag)){ if(opts.length>=6) break; if(!opts.some(o=>soundOf(o)===soundOf(x))) opts.push(x); }
  const body=$('play-body'); body.innerHTML='';
  const card=h('div','qcard'); card.innerHTML=`<div class="q-ask">聽聽看，是哪一個字？</div><div class="q-main listen"><button class="speaker" aria-label="再聽一次">🔊</button></div>`;
  const sp=card.querySelector('.speaker'); sp.onclick=()=>{ sp.classList.remove('ring'); void sp.offsetWidth; sp.classList.add('ring'); say(it.front); }; body.appendChild(card);
  const grid=h('div','fgrid'); let done=false;
  shuffle(opts).forEach(o=>{ const b=h('button','ftile',o.front); b.onclick=()=>{
    if(done) return; done=true; const ok=o===it; bumpStat(it.id,!ok); if(ok){ S.correct++; P.xp+=8; sfx.ok(); } else { S.wrong.push(it); sfx.ng(); } save();
    [...grid.children].forEach(x=>{ x.disabled=true; if(x.textContent===it.front) x.classList.add('correct'); }); if(!ok) b.classList.add('wrong','shake');
    showSheet({ok, title: ok?'聽得很準！':'聽到的是…', html:`「${it.front}」唸作 <b>${it.read}</b>`, btn:S.idx===S.items.length-1?'看結果':'繼續', onNext:()=>{ S.idx++; fRender(); }});
  }; grid.appendChild(b); });
  body.appendChild(grid);
  setTimeout(()=>{ if(S&&S.items[S.idx]===it){ sp.classList.add('ring'); say(it.front); } },350);
}

/* ===================== 集章冊 ===================== */
function renderBook(main){
  main.appendChild(topbar('集章冊','progress'));
  const got=stampCount();
  main.appendChild(h('div','bookhead',`${mascotSVG(got?'happy':'idle',70)}<div><h2>已蓋 <b>${got}</b> / ${STAMPS.length} 枚</h2><div class="bar"><i style="width:${got/STAMPS.length*100}%"></i></div><p>點空白的格子，直接去挑戰！</p></div>`));
  ZONES.forEach(z=>{
    const s=sec(z.icon+' '+z.name, zoneGot(z.id)+' / '+zoneStamps(z.id).length);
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
  main.appendChild(topbar('弱點複習','progress'));
  const entries=Object.entries(P.stats).filter(([id,s])=>s.w>0&&ALL[id]).map(([id,s])=>({it:ALL[id],w:s.w,s:s.s})).sort((a,b)=>b.w-a.w||(b.w/b.s)-(a.w/a.s));
  let tS=0,tW=0; for(const id in P.stats){ tS+=P.stats[id].s; tW+=P.stats[id].w; }
  main.appendChild(h('div','kpis',`<div><b>${tS}</b><small>總作答</small></div><div><b>${tS?Math.round((tS-tW)/tS*100)+'%':'—'}</b><small>正確率</small></div><div><b>${entries.length}</b><small>弱點項目</small></div>`));
  if(!entries.length){ main.insertAdjacentHTML('beforeend', guideBubble('還沒有答錯的紀錄 👍 到小鎮各站玩一玩，這裡會自動整理出你最常錯的地方。','happy')); return; }
  const act=h('div','row-btns');
  const qz=entries.filter(e=>QUIZ_TYPES.has(e.it.type)).map(e=>e.it), sb=entries.filter(e=>e.it.type==='sb').map(e=>e.it);
  if(qz.length){ const b=h('button','tbtn pink','🎯 練這些弱點（'+Math.min(qz.length,20)+'）'); b.onclick=()=>startQuiz({title:'弱點複習', items:qz.slice(0,20)}); act.appendChild(b); }
  if(sb.length){ const b=h('button','tbtn white','🚃 組句錯題（'+sb.length+'）'); b.onclick=()=>startSB(sb,{title:'組句錯題'}); act.appendChild(b); }
  const clr=h('button','tbtn white','清除紀錄'); clr.onclick=()=>{ if(confirm('確定清除所有答錯紀錄？')){ P.stats={}; save(); render(); } }; act.appendChild(clr);
  main.appendChild(act);
  const list=h('div','wlist');
  const TAG={kana:'假名',vocab:'單字',grammar:'文法',exam:'考題',listen:'聽力',rp:'對話',sb:'組句'};
  for(const e of entries){ const it=e.it;
    const front= it.type==='exam'||it.type==='listen'||it.type==='grammar' ? it.a : it.front;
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
  main.appendChild(topbar('設定','progress'));
  const r=rank(P.xp), nr=nextRank(P.xp); let tot=0; for(const id in P.stats) tot+=P.stats[id].s;
  const ua=navigator.userAgent, isIOS=/iphone|ipad|ipod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document);
  const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  main.appendChild(h('div','bookhead',`${mascotSVG('happy',70)}<div><h2>${r[2]} ${r[1]}</h2><p>${P.xp} XP${nr?`・再 ${nr[0]-P.xp} XP 升到「${nr[1]}」`:''}<br>最高連對 ${P.best}・共作答 ${tot} 題・今日 ${Math.min(P.dailyCount,GOAL)}/${GOAL}</p></div>`));
  const box=h('div','settings');
  box.innerHTML=`<div class="set-row"><span>外觀</span><div class="seg" id="seg-theme"><button data-v="auto">自動</button><button data-v="light">淺色</button><button data-v="dark">深色</button></div></div>
   <div class="set-row"><span>聲音・發音</span><div class="seg" id="seg-sound"><button data-v="on">開</button><button data-v="off">關</button></div></div>
   <div class="set-block"><b>📲 加到手機主畫面</b><p>${standalone?'✅ 你已經以 App 模式開啟。':isIOS?'iPhone / iPad：用 <b>Safari</b> 開啟 → 點「分享」→「加入主畫面」。':'Android / 電腦 Chrome：瀏覽器選單（⋮）→「安裝應用程式」或「加到主畫面」。'}</p>${deferredPrompt?'<button class="tbtn pink" id="btn-install">安裝 App</button>':''}</div>
   <div class="set-block"><b>📚 內容來源與檢查</b><p>單字讀音、漢字振假名、假名拼音已用 JMdict／KANJIDIC2 辭典與自動拼音工具逐筆比對，所有題目再經獨立審查員「盲測作答＋稽核」兩輪交叉檢查。⭐ 標示的題目出自 JLPT 官方公開的 N5 問題集。</p></div>
   <div class="set-block"><b>🗂️ 經典版</b><p>想用原本的分頁版介面，可以<a href="classic/">切換到經典版</a>。兩邊的進度是共用的。</p></div>
   <div class="set-block danger"><b>重置進度</b><p>XP、印章、遊戲關卡、答錯紀錄、課程解鎖全部清空，無法復原。</p><button class="tbtn white" id="btn-reset">重置全部進度</button></div>`;
  const vn=voiceNotice(); if(vn) box.prepend(vn);
  main.appendChild(box);
  box.querySelectorAll('#seg-theme button').forEach(b=>{ b.setAttribute('aria-pressed',b.dataset.v===P.theme); b.onclick=()=>{ P.theme=b.dataset.v; save(); applyTheme(); render(); }; });
  box.querySelectorAll('#seg-sound button').forEach(b=>{ b.setAttribute('aria-pressed',b.dataset.v===(P.sound?'on':'off')); b.onclick=()=>{ P.sound=b.dataset.v==='on'; save(); render(); if(P.sound) say('こんにちは'); }; });
  const ib=box.querySelector('#btn-install'); if(ib) ib.onclick=async()=>{ deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; render(); };
  box.querySelector('#btn-reset').onclick=()=>{ if(confirm('確定重置全部進度？')){ const th=P.theme, sd=P.sound; localStorage.removeItem(KEY); P=load(); P.theme=th; P.sound=sd; save(); introSeen=false; tourIdx=-1; toast('已重置，重新出發！'); go('home'); } };
}

/* ===================== 啟動 ===================== */
document.addEventListener('keydown',e=>{
  const nb=$('sh-next');
  if(nb && $('sheet').classList.contains('show') && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); nb.click(); return; }
  if(!S||S.type!=='quiz') return;
  const n=parseInt(e.key,10); if(n>=1&&n<=4){ const b=document.querySelectorAll('.opts .opt')[n-1]; if(b&&!b.disabled) b.click(); }
});
window.addEventListener('DOMContentLoaded',()=>{ applyTheme(); applyPrefs(); save(); const av=$('av2'); if(av) av.innerHTML=mascotSVG('happy',38); render(); });
if('serviceWorker' in navigator){ window.addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); }
