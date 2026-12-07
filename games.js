/* かなクエスト — 動作小遊戲：接住假名、迴轉壽司 */
"use strict";

/* ===================== 接住假名 ===================== */
const CATCH_LEVELS=[
  {id:'h1', g:'hs', from:0,  to:15, name:'あ〜そ', sub:'あ・か・さ行', need:null},
  {id:'h2', g:'hs', from:15, to:30, name:'た〜ほ', sub:'た・な・は行', need:'h1'},
  {id:'h3', g:'hs', from:30, to:46, name:'ま〜ん', sub:'ま・や・ら・わ行', need:'h2'},
  {id:'h4', g:'hs', from:0,  to:46, name:'ひらがな', sub:'平假名總複習', need:'h3'},
  {id:'k1', g:'ks', from:0,  to:15, name:'ア〜ソ', sub:'ア・カ・サ行', need:'h1'},
  {id:'k2', g:'ks', from:15, to:30, name:'タ〜ホ', sub:'タ・ナ・ハ行', need:'k1'},
  {id:'k3', g:'ks', from:30, to:46, name:'マ〜ン', sub:'マ・ヤ・ラ・ワ行', need:'k2'},
  {id:'k4', g:'ks', from:0,  to:46, name:'カタカナ', sub:'片假名總複習', need:'k3'},
  {id:'d1', g:'hd', from:0,  to:99, name:'が・ぱ', sub:'平假名 濁音・半濁音', need:'h4'},
  {id:'y1', g:'hy', from:0,  to:99, name:'きゃ', sub:'平假名 拗音', need:'d1'},
  {id:'d2', g:'kd', from:0,  to:99, name:'ガ・パ', sub:'片假名 濁音・半濁音', need:'k4'},
  {id:'y2', g:'ky', from:0,  to:99, name:'キャ', sub:'片假名 拗音', need:'d2'},
];
function catchStars(id){ return (P.games.catch||{})[id]||0; }
function catchOpen(L){ return P.games.catchAll || !L.need || catchStars(L.need)>0; }
function renderCatchLevels(main){
  document.body.style.setProperty('--zone', ZONE.shrine.color);
  main.appendChild(topbar('接住假名','z/shrine'));
  main.appendChild(h('div','howto',`<div class="ht-m">${mascotSVG('happy',96)}</div><h1>接住假名</h1>
    <div class="ht-steps"><div><span>👂</span>聽飯糰君<br>唸一個音</div><div><span>👈👉</span>手指左右滑<br>移動飯糰君</div><div><span>🙌</span>接住對的字<br>接滿 10 個過關</div></div>`));
  const grid=h('div','levels');
  CATCH_LEVELS.forEach((L,i)=>{
    const open=catchOpen(L), st=catchStars(L.id);
    const b=h('button','lv'+(open?'':' locked')+(st?' clear':''),`<b>${L.name}</b><small>${open?(st?'★'.repeat(st)+'☆'.repeat(3-st):'第 '+(i+1)+' 關'):'🔒 先過上一關'}</small><span class="lv-sub">${L.sub}</span>`);
    b.onclick=()=>{ if(!open){ sfx.ng(); toast('🔒 先過「'+CATCH_LEVELS.find(x=>x.id===L.need).name+'」'); return; } sfx.pop(); startCatch(L); };
    grid.appendChild(b);
  });
  main.appendChild(grid);
  const all=h('button','linkbtn', P.games.catchAll?'恢復依序解鎖':'已經會了？全部關卡打開');
  all.onclick=()=>{ P.games.catchAll=!P.games.catchAll; save(); render(); };
  main.appendChild(all);
}
function startCatch(L){
  const pool=GROUPS[L.g].data.slice(L.from,L.to).map(x=>({id:'k:'+x[0], front:x[0], read:x[1]}));
  S={type:'catch', title:'接住假名・'+L.name, L, pool, score:0, goal:10, lives:3, items:[], kind:'game', idx:0, last:null, raf:0, target:null, busy:false};
  S.retry=()=>startCatch(L);
  S.stop=()=>{ cancelAnimationFrame(S.raf); document.removeEventListener('visibilitychange',cgVis); document.removeEventListener('keydown',cgKey); };
  openPlay();
}
function catchRender(){
  const body=$('play-body'); body.innerHTML='';
  body.innerHTML=`<div class="cg" id="cg"><div class="cg-sky"></div>
    <button class="cg-prompt" id="cg-prompt"><span class="cg-sp">🔊</span><span>接住</span><b id="cg-rom">…</b></button>
    <div class="cg-me" id="cg-me">${mascotSVG('idle',78)}</div><div class="cg-ground"></div></div>
    <div class="cg-ctl"><button class="tbtn white" id="cg-l" aria-label="往左">◀</button><button class="tbtn white" id="cg-r" aria-label="往右">▶</button></div>`;
  const st=$('cg'); S.W=st.clientWidth; S.H=st.clientHeight; S.mx=S.tx=S.W/2; S.mw=78;
  S.catchY=S.H-30-78+18;
  const setT=e=>{ const r=st.getBoundingClientRect(); S.tx=Math.max(S.mw/2,Math.min(S.W-S.mw/2,e.clientX-r.left)); };
  st.onpointerdown=e=>{ setT(e); try{ st.setPointerCapture(e.pointerId); }catch(_){} };
  st.onpointermove=e=>{ if(e.buttons||e.pointerType!=='mouse') setT(e); };
  const hold=(id,dir)=>{ const b=$(id); let iv=null; const go=()=>{ S.tx=Math.max(S.mw/2,Math.min(S.W-S.mw/2,S.mx+dir*120)); };
    b.onpointerdown=e=>{ e.preventDefault(); go(); iv=setInterval(go,90); }; const up=()=>{ clearInterval(iv); }; b.onpointerup=up; b.onpointerleave=up; b.onpointercancel=up; };
  hold('cg-l',-1); hold('cg-r',1);
  $('cg-prompt').onclick=()=>{ if(S.target) say(S.target.front); };
  document.addEventListener('visibilitychange',cgVis); document.addEventListener('keydown',cgKey);
  cgHud();
  cgCountdown(()=>{ cgNewTarget(); S.raf=requestAnimationFrame(cgLoop); });
}
function cgKey(e){ if(!S||S.type!=='catch') return; if(e.key==='ArrowLeft'){ S.tx=Math.max(S.mw/2,S.mx-90); e.preventDefault(); } if(e.key==='ArrowRight'){ S.tx=Math.min(S.W-S.mw/2,S.mx+90); e.preventDefault(); } }
function cgVis(){ if(!S||S.type!=='catch'||S.done) return; if(document.hidden){ cancelAnimationFrame(S.raf); } else { S.last=null; S.raf=requestAnimationFrame(cgLoop); } }
function cgHud(){ setProg(S.score,S.goal,`${hearts(S.lives)}<span class="cnt">${S.score}/${S.goal}</span>`); }
function cgCountdown(cb){
  const st=$('cg'); const c=h('div','cg-count'); st.appendChild(c); let n=3;
  const step=()=>{ if(!S||S.type!=='catch') return; if(n===0){ c.remove(); cb(); return; } c.textContent=n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); sfx.tick(); n--; setTimeout(step,650); };
  step();
}
function cgNewTarget(keep){
  if(!keep){ let t; do{ t=S.pool[Math.random()*S.pool.length|0]; }while(S.pool.length>1 && S.target && t.front===S.target.front); S.target=t; }
  if(!$('cg-rom')) return;   // 畫面已切換（計時器晚到）
  $('cg-rom').textContent=S.target.read; const pr=$('cg-prompt'); pr.classList.remove('pop'); void pr.offsetWidth; pr.classList.add('pop');
  say(S.target.front);
  const sound=x=>x.read==='wo'?'o':x.read;
  const others=shuffle(S.pool.filter(x=>sound(x)!==sound(S.target))).slice(0,2);
  const lanes=shuffle([0,1,2,3]).slice(0,3), set=shuffle([S.target,...others]);
  const IW=62;
  set.forEach((k,i)=>{
    const x=S.W*(lanes[i]+.5)/4, y=-IW-Math.random()*140-i*40;
    const el=h('div','fall',`<span>${k.front}</span>`); $('cg').appendChild(el);
    S.items.push({k,x,y,el,ok:k===S.target});
  });
  S.busy=false;
}
function cgFloat(x,y,text,cls){ const f=h('div','cg-float '+(cls||''),text); f.style.left=x+'px'; f.style.top=y+'px'; $('cg').appendChild(f); setTimeout(()=>f.remove(),1100); }
function cgFace(m){ const me=$('cg-me'); if(!me) return; me.innerHTML=mascotSVG(m,78); clearTimeout(cgFace.t); cgFace.t=setTimeout(()=>{ const e=$('cg-me'); if(e) e.innerHTML=mascotSVG('idle',78); },700); }
function cgLoop(t){
  if(!S||S.type!=='catch'||S.done) return;
  const dt=Math.min(.05,(t-(S.last||t))/1000); S.last=t;
  const sp=1000*dt; S.mx+=Math.max(-sp,Math.min(sp,S.tx-S.mx));
  const me=$('cg-me'); if(me) me.style.transform=`translateX(${S.mx-S.mw/2}px)`;
  const speed=(78+S.score*6)*(S.H/560);
  for(const it of S.items){
    if(it.gone) continue;
    it.y+=speed*dt; it.el.style.transform=`translate(${it.x-31}px,${it.y}px)`;
    if(it.y+62>=S.catchY && it.y<S.catchY+28 && Math.abs(it.x-S.mx)<52){ cgCatch(it); continue; }
    if(it.y>S.H){ it.gone=true; it.el.remove(); if(it.ok && !S.busy) cgMiss(); }
  }
  S.items=S.items.filter(x=>!x.gone);
  if(!S.done) S.raf=requestAnimationFrame(cgLoop);
}
function cgClearWave(){ S.items.forEach(x=>{ x.gone=true; x.el.classList.add('fade'); setTimeout(()=>x.el.remove(),300); }); S.items=[]; }
function cgCatch(it){
  it.gone=true;
  if(it.ok){
    S.busy=true; S.score++; bumpStat(S.target.id,false); P.xp+=5; sfx.ok(); cgFace('happy');
    cgFloat(it.x,S.catchY-40,'+1 '+it.k.front,'ok'); it.el.remove(); cgClearWave(); cgHud();
    if(S.score>=S.goal) return cgEnd(true);
    setTimeout(()=>{ if(S&&S.type==='catch'&&!S.done) cgNewTarget(); },550);
  } else {
    S.lives--; bumpStat(S.target.id,true); sfx.ng(); cgFace('sad');
    cgFloat(it.x,S.catchY-40,`那是 ${it.k.front}（${it.k.read}）`,'ng'); it.el.classList.add('bad'); setTimeout(()=>it.el.remove(),300); cgHud();
    const st=$('cg'); st.classList.remove('hurt'); void st.offsetWidth; st.classList.add('hurt');
    if(S.lives<=0) return cgEnd(false);
  }
}
function cgMiss(){
  S.busy=true; S.lives--; bumpStat(S.target.id,true); sfx.ng(); cgFace('sad'); cgHud();
  cgFloat(S.W/2,S.H/2,`漏接了！「${S.target.read}」是 ${S.target.front}`,'ng');
  cgClearWave();
  if(S.lives<=0) return cgEnd(false);
  setTimeout(()=>{ if(S&&S.type==='catch'&&!S.done) cgNewTarget(true); },900);
}
function cgEnd(win){
  S.done=true; cancelAnimationFrame(S.raf); S.stop();
  const stars=win?S.lives:0, L=S.L;
  P.games.catch=P.games.catch||{}; if(stars>(P.games.catch[L.id]||0)) P.games.catch[L.id]=stars; save();
  const nx=CATCH_LEVELS.find(x=>x.need===L.id);
  setTimeout(()=>{ if(!S||S.type!=='catch') return;
    resultCard({correct:S.score,total:S.goal,kind:'game',threshold:1,stars:win?stars:0,retry:S.retry,
      title: win?'過關！':'沒有愛心了…',
      extra: win? `<div class="r-sub">${nx?`「${nx.name}」關卡已解鎖！`:'全部關卡都過了，好厲害！'}</div>`:`<div class="r-sub">別灰心，多玩幾次就記住了！答錯的字已加進弱點複習。</div>`,
      primary: win&&nx? {label:'下一關 ▶', fn:()=>startCatch(nx)} : null});
  }, win?500:900);
}

/* ===================== 迴轉壽司 ===================== */
const NETA=['🍣','🍤','🍙','🥟','🍡','🍥'];
function startSushi(k){
  const pool=itemsOf(k);
  S={type:'sushi', title:'迴轉壽司・'+(RP_SCENES[k]? RP_SCENES[k].shop.replace(/^\S+\s/,'') : GROUPS[k].name), les:k, pool, queue:shuffle(pool), score:0, goal:10, lives:3, plates:[], kind:'game', idx:0, last:null, raf:0, target:null};
  S.retry=()=>startSushi(k);
  S.stop=()=>{ cancelAnimationFrame(S.raf); document.removeEventListener('visibilitychange',suVis); };
  openPlay();
}
function sushiRender(){
  const body=$('play-body'); body.innerHTML='';
  body.innerHTML=`<div class="su">
    <div class="su-order" id="su-order"><span class="su-cus">🧑</span><div class="su-bub"><small>客人點餐</small><b id="su-want">…</b></div></div>
    <div class="belt" id="belt"><div class="belt-track"></div></div>
    <div class="su-counter"><div class="su-chef">${mascotSVG('idle',64)}<span class="hachi"></span></div><p>點輸送帶上<b>日文意思相符</b>的那一盤！</p></div></div>`;
  const belt=$('belt'); S.W=belt.clientWidth; S.PW=116; S.GAP=150;
  const n=Math.ceil(S.W/S.GAP)+2;
  for(let i=0;i<n;i++){ S.plates.push(suMakePlate(i*S.GAP-S.GAP*1.2)); }
  document.addEventListener('visibilitychange',suVis);
  suHud(); suNewTarget();
  S.plates.forEach(p=>{ if(Math.random()<.5) suFill(p); });
  suEnsureTarget();
  S.raf=requestAnimationFrame(suLoop);
}
function suVis(){ if(!S||S.type!=='sushi'||S.done) return; if(document.hidden) cancelAnimationFrame(S.raf); else { S.last=null; S.raf=requestAnimationFrame(suLoop); } }
function suHud(){ setProg(S.score,S.goal,`${hearts(S.lives)}<span class="cnt">${S.score}/${S.goal}</span>`); }
function suMakePlate(x){
  const el=h('button','plate'); $('belt').appendChild(el);
  const p={x,el,it:null,empty:false}; el.onclick=()=>suTap(p); suFill(p); return p;
}
function suFill(p,force){
  let it=force;
  if(!it){ const others=S.pool.filter(x=>!S.target || !vClash(S.target,x,'mean')); it=others[Math.random()*others.length|0]; }
  p.it=it; p.empty=false; p.el.className='plate';
  p.el.innerHTML=`<span class="neta">${NETA[Math.random()*NETA.length|0]}</span><span class="pw">${rubyHTML(it.front,it.read)}</span>`;
}
function suEnsureTarget(){
  const vis=S.plates.filter(p=>!p.empty && p.it===S.target);
  if(vis.length) return;
  // 把即將進場（最左邊、還沒出現）的盤子換成目標
  const cand=S.plates.filter(p=>p.x<S.W*0.5).sort((a,b)=>a.x-b.x);
  suFill(cand[0]||S.plates[0], S.target);
}
function suNewTarget(){
  if(!S.queue.length) S.queue=shuffle(S.pool);
  let t=S.queue.pop(); if(S.target && t===S.target && S.queue.length) t=S.queue.pop();
  S.target=t;
  // 輸送帶上已經有和新目標意思相同／相近的盤子時，換掉，避免兩盤都算對
  S.plates.forEach(p=>{ if(!p.empty && p.it!==t && vClash(t,p.it,'mean')) suFill(p); });
  const w=$('su-want'); if(!w) return; w.textContent='「'+t.meaning+'」'; const o=$('su-order'); o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop');
}
function suLoop(t){
  if(!S||S.type!=='sushi'||S.done) return;
  const dt=Math.min(.05,(t-(S.last||t))/1000); S.last=t;
  const v=(48+S.score*3)*(Math.max(S.W,320)/390);
  let minX=Math.min(...S.plates.map(p=>p.x));
  for(const p of S.plates){
    p.x+=v*dt;
    if(p.x>S.W+10){ p.x=minX-S.GAP; minX=p.x; suFill(p, (!S.plates.some(q=>q!==p&&!q.empty&&q.it===S.target) || Math.random()<.3)? S.target : null); }
    p.el.style.transform=`translateX(${p.x}px)`;
  }
  S.raf=requestAnimationFrame(suLoop);
}
function suFloat(p,text,cls){ const f=h('div','cg-float '+(cls||''),text); f.style.left=(p.x+S.PW/2)+'px'; f.style.top='8px'; $('belt').appendChild(f); setTimeout(()=>f.remove(),1200); }
function suTap(p){
  if(!S||S.type!=='sushi'||S.done||p.empty) return;
  if(p.it===S.target){
    S.score++; bumpStat(p.it.id,false); P.xp+=5; sfx.ok(); say(p.it.read);
    suFloat(p,`${p.it.front}＝${p.it.meaning}`,'ok');
    p.empty=true; p.el.classList.add('taken'); setTimeout(()=>{ if(p.empty){ p.el.innerHTML='<span class="neta">🍽️</span>'; p.el.classList.remove('taken'); } },350);
    const chef=document.querySelector('.su-chef'); if(chef){ chef.firstElementChild.outerHTML=mascotSVG('happy',64); setTimeout(()=>{ const c=document.querySelector('.su-chef'); if(c) c.firstElementChild.outerHTML=mascotSVG('idle',64); },700); }
    suHud();
    if(S.score>=S.goal) return suEnd(true);
    suNewTarget(); suEnsureTarget();
  } else {
    S.lives--; bumpStat(S.target.id,true); sfx.ng(); say(p.it.read);
    suFloat(p,`那是「${p.it.meaning}」`,'ng'); p.el.classList.remove('shake'); void p.el.offsetWidth; p.el.classList.add('shake');
    suHud(); if(S.lives<=0) return suEnd(false);
  }
}
function suEnd(win){
  S.done=true; cancelAnimationFrame(S.raf); S.stop();
  const stars=win?S.lives:0;
  P.games.sushi=P.games.sushi||{}; if(stars>(P.games.sushi[S.les]||0)) P.games.sushi[S.les]=stars; save();
  const k=S.les;
  setTimeout(()=>{ if(!S||S.type!=='sushi') return;
    resultCard({correct:S.score,total:S.goal,kind:'game',threshold:1,stars,retry:S.retry,
      title: win?'客人都吃飽了！':'今天先打烊…',
      extra: win? `<div class="r-sub">${RP_SCENES[k]?'記熟了嗎？去挑戰闖關測驗拿店章吧！':'記熟了嗎？去單字頁勾「記住」吧！'}</div>`:`<div class="r-sub">答錯的單字已加進弱點複習，再試一次！</div>`,
      primary: win&&RP_SCENES[k]&&!P.stamps['st-'+k]? {label:'去闖關測驗 ▶', fn:()=>stampTrial('st-'+k)} : null});
  }, win?500:900);
}
