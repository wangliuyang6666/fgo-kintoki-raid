'use strict';
importScripts('catalog.js','raid.js');
const ordinal=new Map(keys.map((s,i)=>[s,i]));
onmessage=({data:{t,i,player,config}})=>{
 const rows=gather(t,i,player,config);
 // 每组只传输打手、辅助组合、伤害和礼装标记。模拟详情按需展开。
 const players={},data=new Uint32Array(rows.length*4);
 let cursor=0;
 for(const r of rows){
  const id=heroId(r.p);
  players[id]=r.p;
  data[cursor++]=id;
  data[cursor++]=ordinal.get(r.s);
  data[cursor++]=r.dmg;
  data[cursor++]=r.mask|(r.star<<2)|(Number(r.taunt)<<4);
 }
 postMessage({players,data},[data.buffer]);
};
