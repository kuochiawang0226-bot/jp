/* かなクエスト — 原創插畫（SVG）：吉祥物「飯糰君」、小鎮建築、世界地圖 */
"use strict";

/* ---- 吉祥物：飯糰君（mood: idle | happy | sad | wow） ---- */
function mascotSVG(mood='idle', size=72){
  const eyes = mood==='happy'
    ? '<path d="M35 47 q5 -7 10 0 M55 47 q5 -7 10 0" fill="none" stroke="#2a2420" stroke-width="3.2" stroke-linecap="round"/>'
    : mood==='sad'
    ? '<path d="M35 45 l9 3 M65 45 l-9 3" stroke="#2a2420" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="51" r="3.4" fill="#2a2420"/><circle cx="60" cy="51" r="3.4" fill="#2a2420"/>'
    : mood==='wow'
    ? '<circle cx="40" cy="47" r="5" fill="#2a2420"/><circle cx="60" cy="47" r="5" fill="#2a2420"/><circle cx="41.6" cy="45.4" r="1.6" fill="#fff"/><circle cx="61.6" cy="45.4" r="1.6" fill="#fff"/>'
    : '<ellipse cx="40" cy="47" rx="3.6" ry="4.6" fill="#2a2420"/><ellipse cx="60" cy="47" rx="3.6" ry="4.6" fill="#2a2420"/><circle cx="41.2" cy="45.4" r="1.3" fill="#fff"/><circle cx="61.2" cy="45.4" r="1.3" fill="#fff"/>';
  const mouth = mood==='happy' ? '<path d="M44 55 q6 8 12 0 z" fill="#c9433a" stroke="#2a2420" stroke-width="2" stroke-linejoin="round"/>'
    : mood==='sad' ? '<path d="M45 59 q5 -5 10 0" fill="none" stroke="#2a2420" stroke-width="2.6" stroke-linecap="round"/>'
    : mood==='wow' ? '<ellipse cx="50" cy="58" rx="3.6" ry="4.4" fill="#c9433a" stroke="#2a2420" stroke-width="2"/>'
    : '<path d="M45 55 q5 5 10 0" fill="none" stroke="#2a2420" stroke-width="2.6" stroke-linecap="round"/>';
  const extra = mood==='sad' ? '<path d="M74 34 q4 7 0 10 q-4 -3 0 -10z" fill="#8fd0f5" stroke="#2a2420" stroke-width="1.5"/>' : mood==='happy' ? '<path d="M14 26 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1z" fill="#ffd34d" stroke="#2a2420" stroke-width="1.4" stroke-linejoin="round"/>' : '';
  return `<svg class="mascot m-${mood}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="95" rx="30" ry="4" fill="rgba(0,0,0,.12)"/>
    <path d="M50 9 C58 9 62 14 66 21 L88 61 C95 75 88 90 72 90 L28 90 C12 90 5 75 12 61 L34 21 C38 14 42 9 50 9 Z" fill="#fffdf6" stroke="#2a2420" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M31 66 H69 V90 H31 Z" fill="#2f4a3a" stroke="#2a2420" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 70 l3 3 M58 74 l3 -3" stroke="#4d6b57" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="31" cy="55" rx="5.5" ry="3.4" fill="#ffb3b3" opacity=".85"/><ellipse cx="69" cy="55" rx="5.5" ry="3.4" fill="#ffb3b3" opacity=".85"/>
    ${eyes}${mouth}${extra}
  </svg>`;
}

/* ---- 建築（原點在建築底部中央，向上約 110） ---- */
const INK='#2a2420';
const B={
shrine:()=>`
  <rect x="-30" y="-74" width="60" height="30" fill="#f6e7c8" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-8" y="-66" width="16" height="22" fill="#b36a3c" stroke="${INK}" stroke-width="2"/>
  <path d="M-44 -72 Q0 -100 44 -72 L38 -66 Q0 -88 -38 -66 Z" fill="#3e6b57" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="-34" y="-56" width="8" height="56" rx="2" fill="#e2492e" stroke="${INK}" stroke-width="2.5"/>
  <rect x="26" y="-56" width="8" height="56" rx="2" fill="#e2492e" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-40" y="-46" width="80" height="6" fill="#e2492e" stroke="${INK}" stroke-width="2.2"/>
  <path d="M-50 -66 Q0 -54 50 -66 L48 -56 Q0 -48 -48 -56 Z" fill="#e2492e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-52 -70 Q0 -58 52 -70 L50 -64 Q0 -54 -50 -64 Z" fill="#2a2420"/>
  <rect x="-7" y="-58" width="14" height="10" fill="#fff6dc" stroke="${INK}" stroke-width="1.8"/>`,
street:()=>{ const shop=(x,c,n)=>`
  <rect x="${x-20}" y="-50" width="40" height="50" fill="${c}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M${x-25} -50 L${x-20} -62 L${x+20} -62 L${x+25} -50 Z" fill="#5b4a45" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="${x-14}" y="-40" width="28" height="40" fill="#fff8e8" stroke="${INK}" stroke-width="2"/>
  <path d="M${x-14} -40 h28 v13 h-28z" fill="${n}" stroke="${INK}" stroke-width="2"/>
  <path d="M${x-4.7} -40 v13 M${x+4.7} -40 v13" stroke="${INK}" stroke-width="1.6"/>`;
  const lan=x=>`<line x1="${x}" y1="-60" x2="${x}" y2="-54" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x}" cy="-47" rx="6" ry="8" fill="#ef5138" stroke="${INK}" stroke-width="2"/><path d="M${x-5} -49 h10 M${x-5} -45 h10" stroke="#ffd08a" stroke-width="1.2"/>`;
  return shop(-44,'#f6d7a7','#3f5fa0')+shop(0,'#cfe6f5','#d8463a')+shop(44,'#f9c7cf','#3f7a5a')+lan(-22)+lan(22); },
station:()=>`
  <rect x="-62" y="-8" width="124" height="8" fill="#c9c1b3" stroke="${INK}" stroke-width="2.2"/>
  <path d="M-58 -68 L58 -68 L50 -78 L-50 -78 Z" fill="#4a77b5" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="-48" y="-68" width="4" height="60" fill="#8b8b8b" stroke="${INK}" stroke-width="1.5"/><rect x="44" y="-68" width="4" height="60" fill="#8b8b8b" stroke="${INK}" stroke-width="1.5"/>
  <rect x="-52" y="-46" width="104" height="36" rx="12" fill="#5fbf83" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-52" y="-24" width="104" height="5" fill="#fff3c9" stroke="${INK}" stroke-width="1.5"/>
  ${[-40,-20,0,20].map(x=>`<rect x="${x}" y="-40" width="14" height="11" rx="3" fill="#bfe7ff" stroke="${INK}" stroke-width="1.8"/>`).join('')}
  <rect x="38" y="-40" width="10" height="16" rx="3" fill="#bfe7ff" stroke="${INK}" stroke-width="1.8"/>
  <circle cx="-34" cy="-9" r="5" fill="#555" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="-9" r="5" fill="#555" stroke="${INK}" stroke-width="2"/>
  <rect x="-16" y="-90" width="32" height="14" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="0" y="-79.5" text-anchor="middle" font-size="10" font-weight="800" fill="${INK}" font-family="sans-serif">えき</text>`,
library:()=>`
  <rect x="-52" y="-58" width="104" height="58" fill="#efe2c8" stroke="${INK}" stroke-width="2.5"/>
  <path d="M-60 -58 L0 -88 L60 -58 Z" fill="#c25a48" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="0" cy="-70" r="7" fill="#fff6dc" stroke="${INK}" stroke-width="2"/>
  ${[-40,-22,14,32].map(x=>`<rect x="${x}" y="-52" width="8" height="52" fill="#fffdf6" stroke="${INK}" stroke-width="1.8"/>`).join('')}
  <rect x="-10" y="-34" width="20" height="34" rx="9" fill="#7b4b2f" stroke="${INK}" stroke-width="2"/>
  <rect x="-58" y="-4" width="116" height="6" fill="#cbbfa8" stroke="${INK}" stroke-width="2"/>
  <g transform="translate(-6 -52)"><rect width="12" height="9" fill="#4a77b5" stroke="${INK}" stroke-width="1.3"/><path d="M6 0 v9" stroke="${INK}" stroke-width="1.2"/></g>`,
radio:()=>`
  <rect x="-48" y="-36" width="56" height="36" fill="#fff1d6" stroke="${INK}" stroke-width="2.5"/>
  <path d="M-54 -36 h68 l-6 -10 h-56 z" fill="#5f6fa8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="-38" y="-26" width="14" height="12" rx="2" fill="#bfe7ff" stroke="${INK}" stroke-width="1.8"/><rect x="-16" y="-26" width="14" height="26" fill="#9a6440" stroke="${INK}" stroke-width="1.8"/>
  <path d="M18 0 L32 -104 L46 0" fill="none" stroke="${INK}" stroke-width="3"/>
  <path d="M22 -30 L42 -30 M25 -55 L39 -55 M28 -80 L36 -80 M20 -15 L44 -45 M44 -15 L20 -45 M24 -45 L38 -70 M38 -45 L24 -70" stroke="#e2492e" stroke-width="2.2"/>
  <circle cx="32" cy="-106" r="4.5" fill="#ef5138" stroke="${INK}" stroke-width="2"/>
  <g class="waves" fill="none" stroke="#ef5138" stroke-width="2.4" stroke-linecap="round"><path d="M42 -116 q8 10 0 20"/><path d="M50 -122 q13 16 0 32"/><path d="M22 -116 q-8 10 0 20"/><path d="M14 -122 q-13 16 0 32"/></g>`,
castle:()=>`
  <path d="M-56 0 L-46 -32 L46 -32 L56 0 Z" fill="#a7a9ad" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-40 -16 h18 M-6 -24 h20 M24 -12 h16" stroke="#80848a" stroke-width="2"/>
  <rect x="-36" y="-56" width="72" height="24" fill="#fffdf6" stroke="${INK}" stroke-width="2.5"/>
  <path d="M-50 -54 Q0 -66 50 -54 L42 -62 Q0 -72 -42 -62 Z" fill="#355a6b" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
  <rect x="-26" y="-80" width="52" height="20" fill="#fffdf6" stroke="${INK}" stroke-width="2.5"/>
  <path d="M-38 -78 Q0 -90 38 -78 L30 -86 Q0 -95 -30 -86 Z" fill="#355a6b" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
  <rect x="-16" y="-102" width="32" height="18" fill="#fffdf6" stroke="${INK}" stroke-width="2.5"/>
  <path d="M-28 -100 Q0 -112 28 -100 L18 -112 Q0 -120 -18 -112 Z" fill="#355a6b" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
  <path d="M-18 -114 l-6 -6 M18 -114 l6 -6" stroke="#f2b632" stroke-width="4" stroke-linecap="round"/>
  ${[-28,-10,10].map(x=>`<rect x="${x}" y="-50" width="8" height="10" fill="#2a2420"/>`).join('')}<rect x="-8" y="-96" width="6" height="8" fill="#2a2420"/><rect x="4" y="-96" width="6" height="8" fill="#2a2420"/>
  <rect x="-6" y="-14" width="12" height="14" rx="5" fill="#5b4a45" stroke="${INK}" stroke-width="2"/>`,
};
function buildingSVG(id,scale=1){ return `<g transform="scale(${scale})">${B[id]()}</g>`; }
function buildingIcon(id,size=96){ return `<svg width="${size}" height="${size}" viewBox="-66 -128 132 136" aria-hidden="true">${B[id]()}</svg>`; }

/* ---- 小鎮世界（viewBox 400×1000） ---- */
const WORLD={W:400,H:1000,
  start:{x:200,y:968},
  spots:{shrine:{x:108,y:868}, street:{x:292,y:748}, station:{x:108,y:610}, library:{x:292,y:478}, radio:{x:104,y:340}, castle:{x:278,y:208}},
};
function worldSVG(){
  const S=WORLD.spots, pts=[WORLD.start, S.shrine, S.street, S.station, S.library, S.radio, S.castle];
  let road=`M${pts[0].x} ${pts[0].y}`;
  for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i], my=(a.y+b.y)/2; road+=` C${a.x} ${my+8} ${b.x} ${my-8} ${b.x} ${b.y+14}`; }
  const sak=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-6" width="5" height="14" fill="#8a5a3c" stroke="${INK}" stroke-width="1.6"/><circle cx="-8" cy="-12" r="9" fill="#ffc2d4" stroke="${INK}" stroke-width="1.8"/><circle cx="8" cy="-12" r="9" fill="#ffb0c6" stroke="${INK}" stroke-width="1.8"/><circle cx="0" cy="-20" r="10" fill="#ffd0de" stroke="${INK}" stroke-width="1.8"/></g>`;
  const pine=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-4" width="4" height="8" fill="#8a5a3c"/><path d="M0 -30 L12 -8 L-12 -8 Z M0 -22 L14 2 L-14 2 Z" fill="#5aa86a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
  const house=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect x="-11" y="-14" width="22" height="14" fill="#fff6e6" stroke="${INK}" stroke-width="1.8"/><path d="M-15 -14 L0 -25 L15 -14 Z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-3" y="-9" width="6" height="9" fill="#9a6440"/></g>`;
  const cloud=(x,y,s,d)=>`<g class="cloud" style="animation-duration:${d}s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="22" ry="11" fill="#fff"/><ellipse cx="-14" cy="3" rx="13" ry="9" fill="#fff"/><ellipse cx="15" cy="3" rx="14" ry="8" fill="#fff"/></g></g>`;
  const trees=[sak(40,930),sak(355,900,1.1),pine(30,780),sak(215,878,.9),pine(368,640),sak(192,752,.8),pine(40,520,1.1),sak(195,470),pine(356,380),sak(215,352,.9),sak(40,250),pine(232,300),pine(350,120,.9),sak(150,170,.8),pine(380,300,.8)].join('');
  const houses=[house(196,900,'#d8463a'),house(352,812,'#3f5fa0'),house(232,642,'#3f7a5a'),house(44,690,'#c25a48'),house(352,560,'#5b4a45'),house(222,524,'#3f5fa0'),house(42,420,'#d8463a'),house(352,250,'#3f7a5a')].join('');
  return `<svg class="world-svg" viewBox="0 0 400 1000" width="400" height="1000" aria-hidden="true">
  <defs><pattern id="wv" width="40" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 q10 -6 20 0 t20 0" fill="none" stroke="#bfeaff" stroke-width="2"/></pattern></defs>
  <rect width="400" height="1000" fill="#7fd0ef"/><rect width="400" height="1000" fill="url(#wv)" opacity=".6"/>
  <path d="M30 150 C 10 60, 140 20, 220 40 C 320 30, 400 70, 384 170 C 398 330, 388 520, 392 700 C 398 860, 380 990, 260 992 C 160 996, 30 996, 16 900 C 6 760, 14 600, 10 460 C 6 330, 40 240, 30 150 Z" fill="#f7e3a9" stroke="${INK}" stroke-width="3"/>
  <path d="M40 154 C 24 72, 146 36, 220 54 C 316 46, 382 84, 370 172 C 382 330, 374 520, 378 700 C 382 850, 368 970, 260 976 C 162 980, 46 978, 32 896 C 22 760, 30 600, 26 460 C 22 334, 52 240, 40 154 Z" fill="#a9db84"/>
  <g class="fuji"><path d="M30 196 L104 92 Q112 82 120 92 L196 196 Z" fill="#7c93c8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M84 120 L104 92 Q112 82 120 92 L140 120 L128 114 L118 124 L106 114 L96 124 Z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>
  ${trees}${houses}
  <path d="${road}" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round" opacity=".9"/>
  <path d="${road}" fill="none" stroke="#f6e8c6" stroke-width="22" stroke-linecap="round"/>
  <path d="${road}" fill="none" stroke="#e0c58e" stroke-width="2.5" stroke-dasharray="8 10" stroke-linecap="round"/>
  ${Object.entries(S).map(([id,p])=>`<g class="bld" data-z="${id}" transform="translate(${p.x} ${p.y})"><ellipse cx="0" cy="2" rx="62" ry="10" fill="rgba(0,0,0,.12)"/>${B[id]()}</g>`).join('')}
  <g transform="translate(${WORLD.start.x} ${WORLD.start.y})"><rect x="-26" y="-26" width="52" height="20" rx="10" fill="#ef5138" stroke="${INK}" stroke-width="2.5"/><text x="0" y="-11.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">START</text></g>
  ${cloud(60,60,1,46)}${cloud(300,140,.8,60)}${cloud(180,420,.7,52)}${cloud(330,620,.9,70)}${cloud(60,800,.8,58)}
  <g class="boat"><path d="M362 960 h26 l-5 8 h-16z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M375 958 v-18 l10 14z" fill="#ef5138" stroke="${INK}" stroke-width="1.6"/></g>
  </svg>`;
}
