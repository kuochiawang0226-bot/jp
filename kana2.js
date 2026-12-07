/* かなクエスト — 片假名濁音・半濁音・拗音
   由已驗證的平假名資料（HD、HY）以 Unicode 固定位移（＋0x60）轉成片假名，讀音完全相同；經 pykakasi 比對羅馬拼音。 */
"use strict";
const toKata=s=>[...s].map(c=>(c>='ぁ'&&c<='ゖ')?String.fromCharCode(c.charCodeAt(0)+0x60):c).join('');
const KD=HD.map(x=>[toKata(x[0]), x[1], '平假名「'+x[0]+'」的片假名']);
const KY=HY.map(x=>[toKata(x[0]), x[1], '平假名「'+x[0]+'」的片假名']);
GROUPS.kd={ name:'片假名 濁音・半濁音', type:'kana', data:KD, cols:5, layout:'plain' };
GROUPS.ky={ name:'片假名 拗音', type:'kana', data:KY, cols:3, layout:'plain' };
['kd','ky'].forEach(k=>itemsOf(k).forEach(it=>{ ALL[it.id]=it; }));
