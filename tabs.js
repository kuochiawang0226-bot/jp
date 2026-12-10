/* かなクエスト — 分頁介面：首頁、五十音、單字、文法、會話、閱讀、練習、進度 */
"use strict";

const TABS=[
  {id:'home', icon:'🏠', name:'首頁'},
  {id:'kana', icon:'あ', name:'五十音'},
  {id:'vocab', icon:'📚', name:'單字'},
  {id:'grammar', icon:'✏️', name:'文法'},
  {id:'talk', icon:'💬', name:'會話'},
  {id:'read', icon:'📖', name:'閱讀'},
  {id:'practice', icon:'🎯', name:'練習'},
  {id:'progress', icon:'⭐', name:'進度'},
];
// 各路由對應到哪個分頁亮起
function tabOf(a,b){
  if(TABS.some(t=>t.id===a)) return a;
  if(a==='catch') return 'kana';
  if(a==='shop') return 'vocab';
  if(a==='z') return {shrine:'kana',street:'vocab',station:'grammar',library:'read',radio:'talk',castle:'practice'}[b]||'home';
  if(a==='book'||a==='weak'||a==='set') return 'progress';
  return '';
}
function renderChrome(a,b){
  const t=tabOf(a,b);
  const nav=$('tabbar'), top=$('topnav');
  const html=TABS.map(x=>`<a href="#${x.id}" class="${x.id===t?'on':''}" ${x.id===t?'aria-current="page"':''}><span class="ti${x.icon.length===1&&/[ぁ-ん]/.test(x.icon)?' kana':''}">${x.icon}</span><span class="tl">${x.name}</span></a>`).join('');
  nav.innerHTML=html; top.innerHTML=html;
}

/* ---- 共用：標題、切換鈕、遮罩 ---- */
function pageHead(title,sub){ return h('div','phead',`<h1>${title}</h1>${sub?`<p>${sub}</p>`:''}`); }
function pills(items,cur,onPick,cls=''){
  const w=h('div','pills '+cls);
  items.forEach(([v,label])=>{ const b=h('button','',label); if(v===cur) b.classList.add('on'); b.onclick=()=>{ sfx.tick(); onPick(v); }; w.appendChild(b); });
  if(cls.includes('scroll')) requestAnimationFrame(()=>{ const on=w.querySelector('.on'); if(on) w.scrollLeft=on.offsetLeft-w.clientWidth/2+on.offsetWidth/2; });
  return w;
}
function toggles(keys){
  const w=h('div','toggles');
  const L={hideKana:'隱藏假名', hideZh:'隱藏中文', slow:'🐢 慢速'};
  keys.forEach(k=>{ const b=h('button','tg'+(P[k]?' on':''),(P[k]?'✓ ':'')+L[k]); b.onclick=()=>{ P[k]=!P[k]; save(); applyPrefs(); render(); }; w.appendChild(b); });
  return w;
}
function applyPrefs(){ document.body.classList.toggle('hide-kana',!!P.hideKana); document.body.classList.toggle('hide-zh',!!P.hideZh); }
// 被遮住的中文：點一下顯示
document.addEventListener('click',e=>{ const z=e.target.closest('.zh'); if(z && document.body.classList.contains('hide-zh')) z.classList.toggle('peek'); });
function playBtn(text,cls=''){ const b=h('button','pbtn '+cls,'▶'); b.setAttribute('aria-label','播放'); b.onclick=e=>{ e.stopPropagation(); say(text); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); }; return b; }
function splitSentences(t){ return t.replace(/\n+/g,'\n').split(/(?<=[。！？])|\n/).map(s=>s.trim()).filter(Boolean); }

/* ---- 統計 ---- */
const KANA_KEYS=['hs','ks','hd','hy','kd','ky'];
function kanaMastered(keys=KANA_KEYS){ let n=0,t=0; keys.forEach(k=>itemsOf(k).forEach(it=>{ t++; const s=stat(it.id); if(s.s-s.w>=2) n++; })); return {n,t}; }
const VALL=()=>Object.keys(GROUPS).filter(k=>GROUPS[k].type==='vocab');   // 全部 32 課
function vocabAll(){ return VALL().flatMap(k=>itemsOf(k).map(it=>Object.assign({les:k},it))); }
function memCount(list){ return list.filter(it=>P.mem[it.id]).length; }
function statTiles(){
  const va=vocabAll(), km=kanaMastered();
  return h('div','stat3',`<div class="st y"><b>${P.streak.n||0}</b><small>連續學習天數</small></div>
    <div class="st p"><b>${memCount(va)}<span>/${va.length}</span></b><small>已記住單字</small></div>
    <div class="st g"><b>${km.n}<span>/${km.t}</span></b><small>已掌握假名</small></div>`);
}

/* ===================== 首頁 ===================== */
function todayPick(){
  const d=today(), seed=[...d].reduce((a,c)=>(a*31+c.charCodeAt(0))%100003,7);
  const kana=[...itemsOf('hs'),...itemsOf('ks')], va=vocabAll();
  return seed%2? {type:'kana', it:kana[seed%kana.length]} : {type:'vocab', it:va[seed%va.length]};
}
// 首頁：學習主頁（今日一字＋標語＋統計＋七大分類）；小遊戲與小鎮冒險放在最下面當輔助入口
function renderHome(main){
  const t=todayPick(), it=t.it;
  const home=h('section','home');
  const card=h('button','today');
  const len=t.type==='kana'?it.front.length:it.front.length;
  card.innerHTML=`<span class="peek-m">${mascotSVG('happy',86)}</span>${t.type==='kana'?'<span class="grid-lines"></span>':''}
    <span class="tw ${t.type}" style="--len:${len}">${t.type==='kana'?it.front:rubyHTML(it.front,it.read)}</span>
    <span class="tfoot"><span class="tl2">今日一字・點一下聽發音 🔊</span><span class="tbadge">${t.type==='kana'?it.read:it.meaning}</span></span>`;
  card.setAttribute('aria-label','今日一字：'+it.front+'，點一下聽發音');
  card.onclick=()=>{ say(t.type==='kana'?it.front:it.read); card.classList.remove('boing'); void card.offsetWidth; card.classList.add('boing'); };
  const box=h('div','hero-box');
  const txt=h('div','hero-txt',`<span class="chip">にほんご・JLPT N5</span><h1>每天十分鐘，<br><mark>N5</mark> 一步一步拿下！</h1>
    <div class="cta"><button class="tbtn pink" id="h-go">開始今天的練習 →</button><button class="tbtn white" id="h-kana">從五十音開始</button></div>`);
  box.append(txt,statTiles());
  txt.querySelector('#h-go').onclick=()=>startDaily();
  txt.querySelector('#h-kana').onclick=()=>go('kana');
  const tiles=h('div','tiles');
  const T=[['あ','五十音','平假名、片假名、濁音、拗音','kana','pink'],['語','N5 單字',`${vocabAll().length} 字・${VALL().length} 課・字卡模式`,'vocab','blue'],['文','文法句型','助詞、句型、例句與練習','grammar','green'],
    ['話','生活會話','情境對話、店員對話、聽力','talk','yellow'],['読','日語閱讀','生活資料、短文、官方讀解','read','purple'],['試','練習・測驗','快問快答、模擬考、官方試題','practice','mint'],['録','學習進度','記住的單字、測驗紀錄、弱點複習','progress','peach wide']];
  T.forEach(([k,n,d,r,c])=>{ const b=h('button','tile '+c,`<span class="kc">${k}</span><span class="tx"><b>${n}</b><small>${d}</small></span>`); b.onclick=()=>{ sfx.pop(); go(r); }; tiles.appendChild(b); });
  home.append(card,box,tiles); main.appendChild(home);
  // 輔助入口：想輕鬆一下再去玩
  const fun=h('div','fun-row',`<span>想輕鬆一下？</span>`);
  [['🎮 小遊戲','practice/games'],[`🗺️ 小鎮冒險・🎫 ${stampCount()}/${STAMPS.length}`,'map']].forEach(([l,r])=>{ const b=h('button','fun-b',l); b.onclick=()=>{ sfx.pop(); go(r); }; fun.appendChild(b); });
  main.appendChild(fun);
}
// 今日練習：混合 10 題（弱點優先＋各類）
function startDaily(){
  const weak=Object.entries(P.stats).filter(([id,s])=>s.w>0&&ALL[id]&&QUIZ_TYPES.has(ALL[id].type)).sort((a,b)=>b[1].w-a[1].w).slice(0,3).map(([id])=>ALL[id]);
  const pool=[...sampleN([...itemsOf('hs'),...itemsOf('ks')],2), ...sampleN(vocabAll(),3), ...sampleN([...itemsOf('gpart'),...itemsOf('gconj')],2), ...sampleN(itemsOf('liresp'),1)];
  const items=[...weak, ...pool].slice(0,10);
  startQuiz({title:'今天的練習', items:shuffle(items)});
}

/* ===================== 五十音 ===================== */
let kanaScript='h';
function renderKana(main){
  main.appendChild(pageHead('五十音','點一個字聽發音、看記憶小撇步；有點點的是你答錯過的字。'));
  main.appendChild(pills([['h','平假名'],['k','片假名']],kanaScript,v=>{ kanaScript=v; render(); },'seg2'));
  const secs= kanaScript==='h'? [['清音','hs'],['濁音・半濁音','hd'],['拗音','hy']] : [['清音','ks'],['濁音・半濁音','kd'],['拗音','ky']];
  secs.forEach(([t,k])=>{ const s=h('section','card sec2'); s.innerHTML=`<h2>${t}</h2>`; s.appendChild(kanaChart(k)); main.appendChild(s); });
  const g=h('section','sec2'); g.innerHTML='<h2>✏️ 練習</h2>';
  const grid=h('div','mini-tiles');
  const key=kanaScript==='h'?'hs':'ks', label=kanaScript==='h'?'平假名':'片假名';
  [['✏️','快問快答','10 題四選一',()=>startQuiz({title:label+'快問快答', items:sampleN(itemsOf(key),10), bag:itemsOf(key)})],['👂','聽音找字','聽發音找字',()=>startFind(key)],
   ['🃏','翻牌配對','假名配讀音',()=>startMatch(()=>kanaPairs(key),{title:label+'翻牌'})],['🍙','接住假名','小遊戲・10 關',()=>go('catch')]]
   .forEach(([i,n,d,f])=>{ const b=h('button','mt',`<span>${i}</span><b>${n}</b><small>${d}</small>`); b.onclick=()=>{ sfx.pop(); f(); }; grid.appendChild(b); });
  g.appendChild(grid); main.appendChild(g);
  trialCards(main,'shrine');
}

/* ===================== 單字 ===================== */
const VF={les:'all', pos:'all', q:'', mode:'list', i:0, flip:false, pg:0};
const VPER=24;   // 列表模式每頁幾個字
const POSN={n:'名詞',v:'動詞',i:'い形',na:'な形',adv:'副詞',etc:'其他',exp:'招呼語'};
function vocabFiltered(){
  const q=VF.q.trim().toLowerCase();
  return vocabAll().filter(it=>(VF.les==='all'||it.les===VF.les) && (VF.pos==='all'||(VPOS[it.front]||'n')===VF.pos)
    && (!q || it.front.includes(q) || it.read.includes(q) || it.meaning.toLowerCase().includes(q)));
}
function renderVocab(main){
  main.appendChild(pageHead('N5 單字',`共 ${VALL().length} 課、${vocabAll().length} 個字，每課一個主題。勾「記住」會算進學習進度。`));
  main.appendChild(pills([['all','全部'],...VALL().map((k,i)=>[k,`${i+1} ${GROUPS[k].name.replace(/^第\d+課\s*/,'')}`])],VF.les,v=>{ VF.les=v; VF.i=0; VF.pg=0; render(); },'scroll'));
  main.appendChild(pills([['all','全部'],...Object.entries(POSN)],VF.pos,v=>{ VF.pos=v; VF.i=0; VF.pg=0; render(); },'small'));
  const bar=h('div','vbar');
  bar.innerHTML=`<input class="search" type="search" placeholder="搜尋：日文、讀音或中文" value="${VF.q.replace(/"/g,'&quot;')}" aria-label="搜尋單字"><button class="tbtn white sm" id="vmode">${VF.mode==='list'?'🃏 字卡模式':'📋 列表模式'}</button>`;
  main.appendChild(bar);
  main.appendChild(toggles(['hideKana','hideZh','slow']));
  const inp=bar.querySelector('input'); inp.oninput=()=>{ VF.q=inp.value; VF.i=0; VF.pg=0; drawVocab(); };
  bar.querySelector('#vmode').onclick=()=>{ VF.mode=VF.mode==='list'?'flash':'list'; VF.i=0; VF.pg=0; VF.flip=false; render(); };
  const box=h('div',''); box.id='vbox'; main.appendChild(box);
  drawVocab();
  if(VF.les!=='all'){ const k=VF.les, its=itemsOf(k);
    if(RP_SCENES[k] && lessonUnlocked(k)){ const b=h('button','adv slim',`<span class="adv-art big-emoji">🍣</span><span class="adv-t"><small>${RP_SCENES[k].shop}</small><b>到店裡玩迴轉壽司、考闖關</b><em>通過闖關拿店章，下一課的店就會開門</em></span><span class="adv-seal">›</span>`); b.onclick=()=>go('shop/'+k); main.appendChild(b); }
    else if(!RP_SCENES[k]){ const g=h('div','mini-tiles'); g.style.marginTop='14px';
      [['🍣','迴轉壽司','這課的單字',()=>startSushi(k)],['✏️','小測驗',its.length+' 題',()=>startQuiz({title:GROUPS[k].name, items:shuffle(its), bag:its})]].forEach(([i,n,d,f])=>{ const b=h('button','mt',`<span>${i}</span><b>${n}</b><small>${d}</small>`); b.onclick=()=>{ sfx.pop(); f(); }; g.appendChild(b); });
      main.appendChild(g); } }
}
function drawVocab(){
  const box=$('vbox'); if(!box) return; box.innerHTML='';
  const list=vocabFiltered();
  const mem=memCount(list);
  const pages=Math.max(1,Math.ceil(list.length/VPER)); VF.pg=Math.min(Math.max(0,VF.pg),pages-1);
  const pager=()=>{ const w=h('div','pager',`<button class="pg-b" aria-label="上一頁" ${VF.pg===0?'disabled':''}>‹</button><span>${VF.pg+1} / ${pages}</span><button class="pg-b" aria-label="下一頁" ${VF.pg>=pages-1?'disabled':''}>›</button>`);
    const [p,nx]=w.querySelectorAll('button'); const mv=d=>{ VF.pg+=d; sfx.tick(); drawVocab(); const t=$('vbox'); if(t) t.scrollIntoView({block:'start'}); };
    p.onclick=()=>mv(-1); nx.onclick=()=>mv(1); return w; };
  const head=h('div','vhead'); head.appendChild(h('p','fine',`共 ${list.length} 個字・已記住 ${mem} 個`));
  if(VF.mode==='list' && pages>1) head.appendChild(pager());
  box.appendChild(head);
  if(!list.length){ box.appendChild(h('div','empty2','找不到符合的單字')); return; }
  if(VF.mode==='flash') return drawFlash(box,list);
  const grid=h('div','vgrid');
  list.slice(VF.pg*VPER,(VF.pg+1)*VPER).forEach(it=>{
    const w=stat(it.id).w, on=!!P.mem[it.id];
    const c=h('div','vc'+(on?' mem':''));
    c.innerHTML=`${w>0?`<span class="mark" data-lv="${markLevel(w)}"></span>`:''}<div class="vw">${it.front}</div>${it.front!==it.read?`<div class="vr kana-line">${it.read}</div>`:''}<div class="vm zh">${it.meaning}</div><span class="pos">${POSN[VPOS[it.front]||'n']}</span><label class="memck"><input type="checkbox" ${on?'checked':''}><span>記住</span></label>`;
    c.prepend(playBtn(it.read,'abs'));
    c.querySelector('input').onchange=e=>{ if(e.target.checked) P.mem[it.id]=1; else delete P.mem[it.id]; save(); c.classList.toggle('mem',e.target.checked); sfx.tick(); };
    grid.appendChild(c);
  });
  box.appendChild(grid);
  if(pages>1){ const f=pager(); f.classList.add('bottom'); box.appendChild(f); }
}
function drawFlash(box,list){
  VF.i=(VF.i+list.length)%list.length; const it=list[VF.i], on=!!P.mem[it.id];
  const card=h('button','flash'+(VF.flip?' flip':''));
  card.innerHTML=`<span class="fl-front"><span class="fw">${it.front}</span><small>點一下翻面</small></span>
    <span class="fl-back"><span class="fw sm">${it.front}</span><span class="fr">${it.read}</span><span class="fm">${it.meaning}</span><span class="pos">${POSN[VPOS[it.front]||'n']}</span></span>`;
  card.onclick=()=>{ VF.flip=!VF.flip; card.classList.toggle('flip',VF.flip); if(VF.flip) say(it.read); };
  box.appendChild(card);
  const ctl=h('div','fl-ctl');
  ctl.innerHTML=`<button class="tbtn white" id="fp">◀</button><button class="tbtn white" id="fs">🔊</button><button class="tbtn ${on?'green':'white'}" id="fm">${on?'✓ 已記住':'標記已記住'}</button><button class="tbtn pink" id="fn">▶</button>`;
  box.appendChild(ctl); box.appendChild(h('p','fine center',`${VF.i+1} / ${list.length}`));
  const mv=d=>{ VF.i+=d; VF.flip=false; drawVocab(); };
  ctl.querySelector('#fp').onclick=()=>mv(-1); ctl.querySelector('#fn').onclick=()=>mv(1);
  ctl.querySelector('#fs').onclick=()=>say(it.read);
  ctl.querySelector('#fm').onclick=()=>{ if(P.mem[it.id]) delete P.mem[it.id]; else { P.mem[it.id]=1; sfx.ok(); } save(); if(P.mem[it.id]) mv(1); else drawVocab(); };
}

/* ===================== 文法 ===================== */
let gramCat='all';
function renderGrammar(main){
  const GK=Object.keys(GROUPS).filter(k=>GROUPS[k].type==='grammar'), nPts=GK.reduce((a,k)=>a+GROUPS[k].points.length,0);
  main.appendChild(pageHead('文法句型',`N5 必考的助詞與句型，共 ${nPts} 條。每條都有說明、例句和練習題。`));
  const top=h('div','qchips',`<span class="qc-l">練習</span>`);
  [['🚃','句子電車','把字卡排成句子',()=>startSB(sampleN(SB_ITEMS.filter(x=>!x.official),8),{title:'句子電車'})],['⭐','官方排序題','官方 ★ 題改編',()=>startSB(shuffle(SB_ITEMS.filter(x=>x.official)),{title:'官方排序題'})],
   ['🔤','助詞填空','10 題',()=>startQuiz({title:'助詞填空', items:sampleN([...itemsOf('gpart'),...itemsOf('gpart2')],10)})],['🔁','句型填空','10 題',()=>startQuiz({title:'句型填空', items:sampleN([...itemsOf('gconj'),...itemsOf('gverb'),...itemsOf('gadj')],10)})]]
   .forEach(([i,n,d,f])=>{ const b=h('button','qc',`${i} ${n}`); b.title=d; b.onclick=()=>{ sfx.pop(); f(); }; top.appendChild(b); });
  main.appendChild(top);
  main.appendChild(pills([['all','全部'],...GK.map(k=>[k,{gpart:'助詞①',gconj:'基本句型'}[k]||GROUPS[k].name])],gramCat,v=>{ gramCat=v; render(); },'small'));
  main.appendChild(toggles(['hideKana','hideZh','slow']));
  const keys=gramCat==='all'?GK:[gramCat];
  keys.forEach(k=>GROUPS[k].points.forEach(p=>{
    const wrong=p.qs.some((q,i)=>stat(p.id+'#'+i).w>0);
    const c=h('details','gcard3');
    c.innerHTML=`<summary><span class="gp">${p.pat}</span><b>${p.title}</b>${wrong?'<span class="gmark"></span>':''}</summary>
      <div class="gx">${p.ex.map((e,i)=>`<div class="ex"><div class="es">${e.s}</div><div class="er kana-line">${e.r}</div><div class="em zh">${e.m}</div><span class="slot" data-i="${i}"></span></div>`).join('')}</div>
      <div class="gexp"><p>${p.cn}</p></div>`;
    c.querySelectorAll('.slot').forEach(sl=>sl.replaceWith(playBtn(p.ex[+sl.dataset.i].r,'abs')));
    const b=h('button','tbtn white sm','✏️ 練習這條（'+p.qs.length+' 題）');
    b.onclick=()=>startQuiz({title:p.title, items:itemsOf(k).filter(x=>x.id.startsWith(p.id+'#'))});
    c.querySelector('.gexp').appendChild(b);
    main.appendChild(c);
  }));
  trialCards(main,'station');
}

/* ===================== 會話 ===================== */
let talkSc='t-food';
function renderTalk(main){
  main.appendChild(pageHead('生活會話','先聽整段對話（每句都能單獨播放），再到「實戰」親自回答店員。'));
  const opts=[...TALKS.map(t=>[t.id,t.icon+' '+t.topic+'・'+t.title]),...VLES.map(k=>[k,RP_SCENES[k].shop]),['ls','📻 聽力情境']];
  main.appendChild(pills(opts,talkSc,v=>{ talkSc=v; render(); },'scroll'));
  const vn=voiceNotice(); if(vn) main.appendChild(vn);
  const T=TALKS.find(t=>t.id===talkSc);
  if(T) return renderDialog(main,T);
  if(talkSc==='ls'){
    main.appendChild(toggles(['hideZh','slow']));
    LS_ITEMS.forEach(it=>{
      const c=h('section','card dlg');
      c.innerHTML=`<div class="dlg-h"><span class="dh-i">${it.icon}</span><b>${it.place}</b></div>`;
      const all=h('button','tbtn pink sm','▶ 播放整段'); all.onclick=()=>sayLines(it.lines); c.appendChild(all);
      it.lines.forEach(l=>{ const r=h('div','line '+(['客人','女'].includes(l.who)?'r':'l'),`<span class="spk">${l.who}</span><div class="lb"><div class="lj">${l.t}</div></div>`); r.querySelector('.lb').prepend(playBtn(l.t,'abs')); c.appendChild(r); });
      const q=h('div','dlg-q',`<b>問：</b>${it.ask}<details><summary>看答案</summary><p>${it.a}・${it.exp}</p></details>`); c.appendChild(q);
      main.appendChild(c);
    });
    const b=h('button','tbtn pink wide','🎧 開始聽力測驗'); b.onclick=()=>startQuiz({title:'生活情境', items:shuffle(LS_ITEMS)}); main.appendChild(b);
    return;
  }
  const sc=RP_SCENES[talkSc], k=talkSc;
  main.appendChild(toggles(['hideZh','slow']));
  const c=h('section','card dlg');
  c.innerHTML=`<div class="dlg-h"><span class="dh-i">${sc.shop.split(' ')[0]}</span><b>${sc.shop.replace(/^\S+\s/,'')}・${sc.title}</b></div>`;
  const lines=[]; sc.steps.forEach(st=>{ lines.push({who:'店員',t:st.npc,zh:st.zh}); lines.push({who:'我',t:st.choices.find(x=>x.ok).t}); });
  const all=h('button','tbtn pink sm','▶ 播放整段'); all.onclick=()=>sayLines(lines.map(l=>({who:l.who==='我'?'客人':'店員',t:l.t}))); c.appendChild(all);
  lines.forEach(l=>{ const r=h('div','line '+(l.who==='我'?'r':'l'),`<span class="spk">${l.who}</span><div class="lb"><div class="lj">${l.t}</div>${l.zh?`<div class="lz zh">${l.zh}</div>`:''}</div>`); r.querySelector('.lb').prepend(playBtn(l.t,'abs')); c.appendChild(r); });
  main.appendChild(c);
  const b=h('button','tbtn pink wide','💬 換你上場：和店員對話'); b.onclick=()=>startRP(k); main.appendChild(b);
}

/* ===================== 閱讀 ===================== */
const READS=[
  {id:'menu', lv:'生活', title:'きっさてん「さくら」の メニュー', zh:'「櫻花」咖啡店的菜單', mat:'menu', qs:()=>RD_ITEMS.rlife.filter(x=>x.mat==='menu')},
  {id:'pool', lv:'生活', title:'プールの おしらせ', zh:'游泳池的公告', mat:'pool', qs:()=>RD_ITEMS.rlife.filter(x=>x.mat==='pool')},
  {id:'bus', lv:'生活', title:'バスの じこくひょう', zh:'公車時刻表', mat:'bus', qs:()=>RD_ITEMS.rlife.filter(x=>x.mat==='bus')},
  {id:'memo', lv:'生活', title:'リーさんへの メモ', zh:'寫給李的便條', mat:'memo', qs:()=>RD_ITEMS.rmsg.filter(x=>x.mat==='memo')},
  {id:'msg', lv:'生活', title:'マリさんの メッセージ', zh:'瑪莉的訊息', mat:'msg', qs:()=>RD_ITEMS.rmsg.filter(x=>x.mat==='msg')},
  {id:'r1', lv:'短文', title:'わたしの あさ', zh:'我的早晨', text:()=>itemsOf('exread')[0].q.split('\n\n問：')[0], qs:()=>itemsOf('exread').slice(0,3)},
  {id:'r2', lv:'短文', title:'えいがの やくそく', zh:'看電影的約定', text:()=>itemsOf('exread')[3].q.split('\n\n問：')[0], qs:()=>itemsOf('exread').slice(3,6)},
  {id:'r3', lv:'短文', title:'わたしの がっこう', zh:'我的學校', text:()=>itemsOf('exread')[6].q.split('\n\n問：')[0], qs:()=>itemsOf('exread').slice(6,9)},
  {id:'o1', lv:'⭐官方', title:'けさの あさごはん', zh:'今天的早餐', text:()=>itemsOf('oread')[0].q.split('\n\n問：')[0], qs:()=>itemsOf('oread').slice(0,1)},
  {id:'o2', lv:'⭐官方', title:'大学の おしらせ', zh:'大學的公告', text:()=>itemsOf('oread')[1].q.split('\n\n問：')[0], qs:()=>itemsOf('oread').slice(1,2)},
  {id:'o3', lv:'⭐官方', title:'まちがえました', zh:'我弄錯了', text:()=>itemsOf('oread')[2].q.split('\n\n問：')[0], qs:()=>itemsOf('oread').slice(2,4)},
];
function renderRead(main,id){
  if(id){ const A=ARTICLES.find(x=>x.id===id); if(A) return renderArticle2(main,A); const r=READS.find(x=>x.id===id); if(r) return renderArticle(main,r); }
  main.appendChild(pageHead('日語閱讀','N5 程度的文章與生活資料。每段都能點 ▶ 聽、可切換假名和中文；讀完做閱讀測驗。'));
  ARTICLES.forEach((a,i)=>{
    const done=artQs(a).every(q=>stat(q.id).s>0);
    const c=h('button','rcard',`<span class="rtop"><span class="no">No.${String(i+1).padStart(3,'0')}</span><span class="lvb">N5</span><span class="lvb soft">${a.tag}</span>${done?'<span class="rdone">✓ 讀過</span>':''}</span><b class="rt">${a.title}</b><span class="rz">${a.zh}</span><span class="rm">${a.desc}</span><span class="rm">📝 ${a.paras.length} 段・❓ ${a.qs.length} 題</span>`);
    c.onclick=()=>{ sfx.pop(); go('read/'+a.id); }; main.appendChild(c);
  });
  main.appendChild(h('h2','subh','📋 生活資料・短文・官方讀解'));
  READS.forEach((r,i)=>{
    const done=r.qs().every(q=>stat(q.id).s>0);
    const c=h('button','rcard',`<span class="rtop"><span class="no">No.${String(ARTICLES.length+i+1).padStart(3,'0')}</span><span class="lvb">${r.lv}</span>${done?'<span class="rdone">✓ 讀過</span>':''}</span><b class="rt">${r.title}</b><span class="rz">${r.zh}</span><span class="rm">❓ ${r.qs().length} 題</span>`);
    c.onclick=()=>{ sfx.pop(); go('read/'+r.id); }; main.appendChild(c);
  });
  trialCards(main,'library');
}
function renderArticle(main,r){
  const back=h('button','tbtn white sm','← 文章列表'); back.onclick=()=>go('read'); main.appendChild(back);
  main.appendChild(h('div','art-h',`<span class="lvb">${r.lv}</span><h1>${r.title}</h1><p class="zh">${r.zh}</p>`));
  main.appendChild(toggles(['slow']));
  const body=h('section','card article');
  if(r.mat){ body.innerHTML=matHTML(RD_MATS[r.mat]); }
  else {
    const sents=splitSentences(r.text());
    const all=h('button','tbtn pink sm','▶ 朗讀全文'); all.onclick=()=>sayLines(sents.map(t=>({who:'',t}))); body.appendChild(all);
    sents.forEach(t=>{ const s=h('div','sent',`<span>${t}</span>`); s.prepend(playBtn(t)); body.appendChild(s); });
  }
  main.appendChild(body);
  const qs=r.qs();
  const qbox=h('section','card rq'); qbox.innerHTML=`<h2>❓ 閱讀測驗（${qs.length} 題）</h2>`;
  qs.forEach((q,qi)=>{
    const d=h('div','rq1'); const qt=q.q.includes('\n\n問：')? q.q.split('\n\n問：')[1] : q.q;
    d.innerHTML=`<p class="qq">${qi+1}. ${qt}</p>`;
    const os=h('div','opts long');
    shuffle(q.opts).forEach(o=>{ const b=h('button','opt',`<span class="oj">${o}</span>`); b.onclick=()=>{
      if(os.dataset.done) return; os.dataset.done=1; const ok=o===q.a; bumpStat(q.id,!ok); ok?sfx.ok():sfx.ng();
      [...os.children].forEach(x=>{ x.disabled=true; if(x.textContent===q.a) x.classList.add('correct'); }); if(!ok) b.classList.add('wrong','shake');
      d.appendChild(h('div','rexp '+(ok?'ok':'ng'),(ok?'✓ 答對！':'✗ 正解：'+q.a)+(q.exp?'　'+q.exp:'')));
    }; os.appendChild(b); });
    d.appendChild(os); qbox.appendChild(d);
  });
  main.appendChild(qbox);
}

/* ===================== 練習 ===================== */
function renderPractice(main){
  main.appendChild(pageHead('練習・測驗','快問快答、模擬考、官方試題、分科特訓；想輕鬆一下，最下面有小遊戲。'));
  const q=h('section','card'); q.innerHTML='<h2>⚡ 快問快答（10 題）</h2>';
  const grid=h('div','qmodes');
  const vk=vocabAll().filter(x=>hasKanji(x.front));
  [['あ→a','平假名 → 拼音',()=>startQuiz({title:'平假名 → 拼音', items:sampleN(itemsOf('hs'),10), bag:itemsOf('hs'), mode:'k2r'})],
   ['ア→a','片假名 → 拼音',()=>startQuiz({title:'片假名 → 拼音', items:sampleN(itemsOf('ks'),10), bag:itemsOf('ks'), mode:'k2r'})],
   ['語→中','單字 → 中文',()=>startQuiz({title:'單字 → 中文', items:sampleN(vocabAll(),10), bag:vocabAll(), mode:'w2m'})],
   ['中→語','中文 → 單字',()=>startQuiz({title:'中文 → 單字', items:sampleN(vocabAll(),10), bag:vocabAll(), mode:'m2w'})],
   ['漢→よみ','漢字 → 讀音',()=>startQuiz({title:'漢字 → 讀音', items:sampleN(vk,10), bag:vk, mode:'w2r'})],
   ['は・を','助詞填空',()=>startQuiz({title:'助詞填空', items:sampleN(itemsOf('gpart'),10)})],
   ['🎧','聽力應答',()=>startQuiz({title:'即時應答', items:sampleN(itemsOf('liresp'),10)})],
   ['🎯','弱點複習',()=>go('weak')]]
   .forEach(([k,n,f])=>{ const b=h('button','qm',`<span>${k}</span><b>${n}</b>`); b.onclick=()=>{ sfx.pop(); f(); }; grid.appendChild(b); });
  q.appendChild(grid); main.appendChild(q);
  zCastle(main,false);
  const g=h('section','sec2'); g.id='sec-games'; g.innerHTML='<h2>🎮 小遊戲・小鎮冒險</h2>';
  const mg=h('div','mini-tiles');
  [['🍙','接住假名','10 關',()=>go('catch')],['🍣','迴轉壽司','選一間店',()=>go('z/street')],['🚃','句子電車','組句',()=>startSB(sampleN(SB_ITEMS.filter(x=>!x.official),8),{title:'句子電車'})],['🃏','單字翻牌','記憶',()=>startMatch(()=>pickDistinct(vocabAll(),6,'mean').map(it=>({id:it.id, a:`<span class="mw">${rubyHTML(it.front,it.read)}</span>`, b:`<span class="mm">${it.meaning}</span>`, speak:it.read})),{title:'單字翻牌'})],
   ['🗺️','小鎮冒險',`集章 ${stampCount()}/${STAMPS.length}`,()=>go('map')],['📒','集章冊','看印章、去挑戰',()=>go('book')]]
   .forEach(([i,n,d,f])=>{ const b=h('button','mt',`<span>${i}</span><b>${n}</b><small>${d}</small>`); b.onclick=()=>{ sfx.pop(); f(); }; mg.appendChild(b); });
  g.appendChild(mg); main.appendChild(g);
}

/* ===================== 進度 ===================== */
function renderProgress(main){
  main.appendChild(pageHead('學習進度'));
  main.appendChild(statTiles());
  const r=rank(P.xp), nr=nextRank(P.xp);
  main.appendChild(h('section','card rankc',`${mascotSVG('happy',64)}<div><b>${r[2]} ${r[1]}</b><p>${P.xp} XP${nr?`・再 ${nr[0]-P.xp} XP 升到「${nr[1]}」`:''}・今日 ${Math.min(P.dailyCount,GOAL)}/${GOAL} 題</p><div class="bar"><i style="width:${Math.min(100,P.dailyCount/GOAL*100)}%"></i></div></div>`));
  const v=h('section','card'); v.innerHTML='<h2>📚 單字記憶進度</h2>';
  VALL().forEach((k,i)=>{ const its=itemsOf(k), m=memCount(its); v.insertAdjacentHTML('beforeend',`<div class="prow"><span>${i+1}. ${GROUPS[k].name.replace(/^第\d+課\s*/,'')}</span><div class="bar"><i style="width:${m/its.length*100}%"></i></div><em>${m}/${its.length}</em></div>`); });
  main.appendChild(v);
  const kc=h('section','card'); kc.innerHTML='<h2>あ 假名掌握度</h2><p class="fine">同一個字答對 2 次以上算「掌握」</p>';
  [['hs','平假名 清音'],['ks','片假名 清音'],['hd','平假名 濁音'],['kd','片假名 濁音'],['hy','平假名 拗音'],['ky','片假名 拗音']].forEach(([k,n])=>{ const m=kanaMastered([k]); kc.insertAdjacentHTML('beforeend',`<div class="prow"><span>${n}</span><div class="bar g"><i style="width:${m.n/m.t*100}%"></i></div><em>${m.n}/${m.t}</em></div>`); });
  main.appendChild(kc);
  const hs=h('section','card'); hs.innerHTML='<h2>📝 最近的測驗</h2>';
  if(!P.hist.length) hs.insertAdjacentHTML('beforeend','<p class="fine">還沒有測驗紀錄。做一回練習，成績就會出現在這裡。</p>');
  P.hist.slice().reverse().forEach(x=>hs.insertAdjacentHTML('beforeend',`<div class="hrow"><span>${x.d.slice(5).replace('-','/')}</span><b>${x.t}</b><em class="${x.c/x.n>=.8?'ok':''}">${x.c}/${x.n}</em></div>`));
  main.appendChild(hs);
  const links=h('div','mini-tiles');
  [['📒','集章冊',`${stampCount()}/${STAMPS.length} 枚`,'book'],['🎯','弱點複習','常錯的字和題目','weak'],['⚙️','設定','外觀・聲音・重置','set'],['🗺️','小鎮冒險','回到地圖','map']]
    .forEach(([i,n,d,r])=>{ const b=h('button','mt',`<span>${i}</span><b>${n}</b><small>${d}</small>`); b.onclick=()=>go(r); links.appendChild(b); });
  main.appendChild(links);
}

/* ---- 完整情境對話 ---- */
function renderDialog(main,T){
  main.appendChild(toggles(['hideKana','hideZh','slow']));
  const c=h('section','card dlg');
  c.innerHTML=`<div class="dlg-h"><span class="dh-i">${T.icon}</span><b>${T.topic}・${T.title}</b><span class="lvb soft">${T.place}</span></div>
    <div class="wchips">${T.words.map(w=>`<span class="wchip"><b>${w[0]}</b><small class="kana-line">${w[1]}</small><em class="zh">${w[2]}</em></span>`).join('')}</div>`;
  const left=T.lines[0].who;
  const pitch=who=> who===left? 1 : 1.25;
  const all=h('button','tbtn pink sm','▶ 播放整段');
  all.onclick=()=>{ if(!P.sound||!('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); T.lines.forEach(l=>speechSynthesis.speak(utter(l.r||l.t,pitch(l.who)))); }catch(e){} };
  c.appendChild(all);
  T.lines.forEach(l=>{
    const r=h('div','line '+(l.who===left?'l':'r'),`<span class="spk">${l.who}</span><div class="lb"><div class="lj">${l.t}</div>${l.r?`<div class="lr kana-line">${l.r}</div>`:''}<div class="lz zh">${l.zh}</div></div>`);
    r.querySelector('.lb').prepend(playBtn(l.r||l.t,'abs')); c.appendChild(r);
  });
  main.appendChild(c);
}
/* ---- N5 閱讀文章 ---- */
const ART_ITEMS={};
ARTICLES.forEach(a=>{ ART_ITEMS[a.id]=a.qs.map((q,i)=>({id:'a:'+a.id+':'+i, type:'exam', ask:'閱讀測驗：'+a.title, q:q.q, opts:q.opts, a:q.a, exp:q.exp})); ART_ITEMS[a.id].forEach(it=>{ ALL[it.id]=it; }); });
function artQs(a){ return ART_ITEMS[a.id]; }
function renderArticle2(main,a){
  const back=h('button','tbtn white sm','← 文章列表'); back.onclick=()=>go('read'); main.appendChild(back);
  main.appendChild(h('div','art-h',`<span class="lvb">N5・${a.tag}</span><h1>${a.title}</h1><p>${a.zh}</p><p class="fine">💡 ${a.desc}</p>`));
  main.appendChild(toggles(['hideKana','hideZh','slow']));
  const vn=voiceNotice(); if(vn) main.appendChild(vn);
  const body=h('section','card article');
  const all=h('button','tbtn pink sm','▶ 朗讀全文'); all.onclick=()=>sayLines(a.paras.map(p=>({who:'',t:p.r}))); body.appendChild(all);
  a.paras.forEach(p=>{ const d=h('div','para',`<div class="pj">${p.t}</div><div class="pr kana-line">${p.r}</div><div class="pz zh">${p.zh}</div>`); d.prepend(playBtn(p.r,'abs')); body.appendChild(d); });
  main.appendChild(body);
  main.appendChild(h('section','card',`<h2>📌 重點單字</h2><div class="wchips">${a.words.map(w=>`<span class="wchip"><b>${w[0]}</b><small class="kana-line">${w[1]}</small><em class="zh">${w[2]}</em></span>`).join('')}</div>`));
  main.appendChild(quizBox(artQs(a)));
}
function quizBox(qs){
  const qbox=h('section','card rq'); qbox.innerHTML=`<h2>❓ 閱讀測驗（${qs.length} 題）</h2>`;
  qs.forEach((q,qi)=>{
    const d=h('div','rq1'); const qt=q.q.includes('\n\n問：')? q.q.split('\n\n問：')[1] : q.q;
    d.innerHTML=`<p class="qq">${qi+1}. ${qt}</p>`;
    const os=h('div','opts long');
    shuffle(q.opts).forEach(o=>{ const b=h('button','opt',`<span class="oj">${o}</span>`); b.onclick=()=>{
      if(os.dataset.done) return; os.dataset.done=1; const ok=o===q.a; bumpStat(q.id,!ok); ok?sfx.ok():sfx.ng();
      [...os.children].forEach(x=>{ x.disabled=true; if(x.textContent===q.a) x.classList.add('correct'); }); if(!ok) b.classList.add('wrong','shake');
      d.appendChild(h('div','rexp '+(ok?'ok':'ng'),(ok?'✓ 答對！':'✗ 正解：'+q.a)+(q.exp?'　'+q.exp:'')));
    }; os.appendChild(b); });
    d.appendChild(os); qbox.appendChild(d);
  });
  return qbox;
}
