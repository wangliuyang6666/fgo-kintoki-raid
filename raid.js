'use strict';
const trees=[
['狂','大蛇',5395424,1.1,2],
['骑','阔边帽',5398362,1.1,1],
['术','马亚尔',5395143,1,.9],
['杀','漩涡',5400621,.9,1.1],
['弓','麦哲伦',5401192,1.1,2],
['剑','赛弗特',5404108,1,.5],
['枪','类星体',5399747,1,.9],
['M','光谱',5397892,1,1]
];
const ces={
 0:['不带黑杯','名侦探芙尔摩斯',2000,'ce1080',0],
 80:['满破黑杯','满破黑圣杯',2400,'ce48',.8]
};
const ceIds=Object.keys(ces).map(Number);
const defaults={k:true,friend:false,lv:120,np:5,fou:2000,mc:10,cb:20,gb:50,cn:10,g:50,ce:80,main:ces[80][2],reward:2000};
function savedPlayer(stored){
 if(!stored||!Object.keys(defaults).every(k=>typeof stored[k]===typeof defaults[k]))return null;
 const p=Object.fromEntries(Object.keys(defaults).map(k=>[k,stored[k]]));
 // 旧版伤害礼装已移除，切换时与主页手动换礼装一样带入参考 ATK。
 if(!ceIds.includes(p.ce))return {...p,ce:defaults.ce,main:defaults.main};
 return p;
}
const fmt=v=>v.toLocaleString('en-US'), wan=v=>(Math.floor(v/100)/100).toFixed(2);

const opening=t=>t===7?4:0;
const boss=t=>trees[t][0]+' · '+trees[t][1];
const heroId=p=>p.id||(p.k?51:143);
const cardOf=r=>heroData[heroId(r.p)];
const allTrees=[0,1,2,3,4,5,6,7];
const heroIds=Object.keys(heroData).map(Number);
const extraHeroes=()=>heroIds.filter(id=>id!==51&&id!==143);
const growth={};
const pool=Object.keys(supports);
const lineups={solo:[]};
for(const [i,a] of pool.entries()){
 lineups['+'+a]=[a];
 for(const b of pool.slice(i)){
  if((a==='O'&&b==='M')||(a==='N'&&b==='N'))continue;
  const key=a==='O'?b:a==='W'&&b==='R'?'J':a==='A'&&b==='A'?'C':a.length+b.length===2?a+b:a+'|'+b;
  lineups[key]=[a,b];
 }
}
const keys=Object.keys(lineups);
const teamSize=s=>lineups[s].length+1;
const teamName=s=>{
 const [a,b]=lineups[s];
 return !a?'单人':a===b?'双'+supports[a].nick:lineups[s].map(k=>supports[k].nick).join('＋');
};
const bondBonus=[0,0,0,0,0,.2,.4,.6,.75,.9,1];
const colorName=h=>h.quick?'绿卡':h.arts?'蓝卡':'红卡';
const atkOf=(p,mode='effect')=>growth[heroId(p)][p.lv-100]+p.fou+1000+(mode==='off'?0:100)+p.reward+p.main;
const simDefaults={append:20,start:10,affinity:30,grand:true,friendship:10};
const classes=[106,103,104,105,102,100,101,120];
const attributes=[200,200,202,201,200,203,202,204];
const attrIds={sky:200,earth:201,human:202,star:203,beast:204};
const hitClass={
 剑:[2,1,1,1,.5,1,2,1],弓:[2,1,1,1,1,2,.5,1],枪:[2,1,1,1,2,.5,1,1],
 骑:[2,1,2,.5,1,1,1,1],术:[2,.5,1,2,1,1,1,1],杀:[2,2,.5,1,1,1,1,1],
 狂:[1.5,1.5,1.5,1.5,1.5,1.5,1.5,1.5],他:[2,1.5,1.5,1.5,.5,2,.5,2],
 伪:[2,.5,2,.5,1.5,1.5,1.5,2],裁:[2,1,1,2,1,1,1,2],仇:[2,2,1,1,1,1,1,2],
 月:[2,1,1,1,1,1,2,2],降:[2,1,1,1,2,1,1,2],兽:[2,1,1,1,1,1,1,2]
};
function effectiveness(h,t){
 const a=attrIds[h.attr],b=attributes[t];
 const attr=a===b?1:a>=203||b>=203?(a+b===407?1.1:1):(a+1-200)%3===b-200?1.1:.9;
 const cls=({弓:.95,枪:1.05,术:.9,杀:.9,狂:1.1,裁:1.1,仇:1.1})[h.cls]||1;
 const advantage=h.id===377?(t===7?.5:1.5):h.id===417?(t===0?2:t===7?1:1):hitClass[h.cls][t];
 return cls*advantage*attr;
}
const immuneSleep=u=>u.id===316||u.traits.includes(2667)||u.traits.includes(2810);
const wild=u=>u.traits.includes(2632)||u.traits.includes(2821);
const contractApplies=p=>[51,106].includes(heroId(p));
for(const [id,h] of Object.entries(heroData)){
 growth[id]=h.growth;
 h.quick=h.color===3;h.arts=h.color===1;
 h.up=h.rates[1]>=(h.aoe?[0,6,4,8]:[0,12,8,16])[h.color];
 if(h.skills==='可跳过')h.skills='任一技能';
 h.trees=allTrees;
}
function bondText(u){
 const labels={card:'卡性能',np:'宝威',power:'特攻',atk:'攻击',charge:'充能',stars:'出星',flat:'固定伤害'};
 return u.be.map(([k,v,a,b,c])=>{
  const label=({4001:'蓝卡',4002:'红卡',4003:'绿卡'})[c?.[0]]||labels[k];
  return label?' '+label+' +'+(['flat','stars','charge'].includes(k)?v:Math.round(v*100)+'%')+(a?.length||b?.length||c?.length>1?'（有条件）':''):'';
 }).filter(Boolean).join('、').trim()||'未计首回合加成';
}
for(const u of [...Object.values(heroData),...Object.values(supports)])u.bond=bondText(u);
function traitsMatch(req,traits){
 if(!req?.length)return true;
 let positive=false,match=false;
 for(const id of req){
  if(id<0){if(traits.includes(-id))return false}
  else {positive=true;if(traits.includes(id))match=true}
 }
 return !positive||match;
}
const blank=()=>({atk:0,def:0,card:0,power:0,np:0,charge:0,stars:0,flat:0,oc:0,hit:0,sure:0,remove:0,strip:0,cleanse:0,ignore:0,evadeClear:0});
function effects(list,h,foe,oc=1){
 const totals=blank();
 for(const [key,value,who,target,cards] of list){
  if(!traitsMatch(who,h.traits)||!traitsMatch(target,foe))continue;
  if(cards?.length&&!cards.every(id=>id===4000+h.color||id===4007||id===(h.aoe?4101:4102)||h.traits.includes(id)))continue;
  totals[key]+=Array.isArray(value)?value[oc-1]:value;
 }
 return totals;
}
const plus=(a,b)=>{const v=blank();for(const k in v)v[k]=a[k]+b[k];return v};
const empty=blank();
const positions=Object.fromEntries(pool.map((k,i)=>[k,i+1]));
const pairs=keys.map((s,index)=>{
 const [a,b]=lineups[s],u=supports[a],v=supports[b];
 return {s,index,a:positions[a]||0,b:positions[b]||0,n:lineups[s].length,u:u?.id||0,v:v?.id||0,
  double:!!b&&a===b,oberon:a==='O'||b==='O',nok:a==='N'||b==='N',merlin:a==='M'||b==='M',
  sleep:!!(u&&!immuneSleep(u)||v&&!immuneSleep(v))};
});
pairs.sort((a,b)=>a.n-b.n);const byName=Object.fromEntries(pairs.map(q=>[q.s,q]));
function friendSlot(s,p,bonds){
 const members=lineups[s],h=heroData[heroId(p)];
 for(const slot of p.friend?[0]:members.length===2?[-1,2,1]:members.length?[-1,1]:[-1]){
  const ids=new Set(p.friend?[]:[h.id]),used=new Set(p.friend?[]:[h.cls]);
  let valid=true;
  for(const [j,k] of members.entries()){
   if(slot===j+1)continue;
   const u=supports[k];
   if(ids.has(u.id)||bonds[j]&&used.has(u.cls)){valid=false;break}
   ids.add(u.id);if(bonds[j])used.add(u.cls);
  }
  if(valid)return slot;
 }
 return -2;
}
// 按打手、目标和练度编译一次静态效果，配队遍历与手动模拟走同一套数值逻辑。
function prepare(t,i,p,settings={}){
 const cfg={...simDefaults,...settings},id=heroId(p),h=heroData[id];
 const foe=[classes[t],attributes[t],1172,2076,5000,5010];
 if(id===13)foe.push(3011);
 const base=effects(h.fx,h,foe),bond=effects(h.be,h,foe);
 const self=[null];
 for(let oc=1;oc<=5;oc++){
  const stats=oc===1?base:effects(h.fx,h,foe,oc);
  const special=h.special&&foe.includes(h.special[0])?h.special[1][oc-1]:1;
  self.push({stats,original:plus(stats,bond),special});
 }
 const sup=[{plain:empty,original:empty,useful:false}];
 for(const k of pool){
  const u=supports[k],plain=effects(u.fx,h,foe),extra=effects(u.be,h,foe);
  if(k==='N'&&contractApplies(p)){plain.charge+=30;plain.atk+=.5}
  sup.push({plain,original:plus(plain,extra),useful:!!(extra.card||extra.np||extra.atk||extra.power||extra.flat||extra.charge||extra.stars)});
 }
 const loss=t===0&&i<4&&!wild(h)?30:0,bonus=t===6&&i<4?30:0;
 const initial=cfg.append+cfg.start;
 const mc=[0,100,110,120,130,140,150,160,170,180,200][p.mc];
 const up=(x,g)=>Math.floor(mc*x*(1000+Math.round(g*10))/1000)/1000;
 const archer=cfg.grand&&h.cls==='弓';
 const aoe=h.aoe&&i>=3?(i===3?.2:.5):0;
 return {t,i,p,id,h,cfg,hp:trees[t][2],sup,self,initial,loss,bonus,archer,aoe,
  lancer:cfg.grand&&h.cls==='枪',sleep:!immuneSleep(h),evade:t===0&&i<2,guard:t===4&&i<2,
  atk:atkOf(p,cfg.mode),eff:effectiveness(h,t),
  card:1+(p.cb+p.gb)/100+(archer?.2:0),power:1+bondBonus[cfg.friendship]+(h.aff.includes(classes[t])?cfg.affinity/100:0),
  atkBuff:1+up(2,p.g),soloAtk:1+up(2,0),np:p.cn/100+ces[p.ce][4],mcNp:up(1,p.g),soloNp:up(1,0)};
}
function gate(c,q){
 if(c.i<opening(c.t))return '未开放';
 if(c.p.friend&&q.double||c.h.id===q.u&&c.h.id===q.v)return '助战已占';
 if(c.h.arts&&q.nok&&c.id!==386)return '蓝卡封印';
 if(c.id===389&&q.nok)return '技能封印';
 if(c.id===316&&q.merlin)return '强化成功率';
 if(c.t===5&&c.i<2&&(q.sleep||c.sleep)&&!q.oberon)return '睡眠';
 return '';
}
function run(c,q,mask,detail=false){
 const a=mask&1?c.sup[q.a].original:c.sup[q.a].plain,b=mask&2?c.sup[q.b].original:c.sup[q.b].plain;
 const {h,cfg,t,i,id}=c;
 const oc=Math.min(5,1+c.self[1].stats.oc+a.oc+b.oc);
 const member=c.self[oc],supply=a.charge+b.charge;
 const mode=cfg.mode??(id===143||id===386||Math.max(0,c.initial-c.loss)+c.bonus+member.original.charge+supply<100?'charge':'effect');
 const u=mode==='effect'?member.original:member.stats;
 const start=c.initial+(mode==='charge'?50:0),total=Math.max(0,start-c.loss)+c.bonus+u.charge+supply;
 if(!detail&&total<100)return 0;
 const dispel=u.remove+a.remove+b.remove,strip=u.strip+a.strip+b.strip;
 if(c.evade&&!c.lancer&&!dispel&&!strip&&!u.hit&&!a.hit&&!b.hit)return detail?{stop:'回避',s:q.s}:0;
 const stars=u.stars+a.stars+b.stars,star=t===1&&i<4?Math.max(0,Math.ceil((30-stars)/20)):0;
 if(star>q.n)return detail?{stop:'出星不足',s:q.s}:0;
 const cleanse=u.cleanse+a.cleanse+b.cleanse;
 const down=c.loss&&!cleanse?.3:t===3&&i<2&&cleanse<2?.2:0;
 const defense=c.guard&&!dispel&&!c.lancer&&!u.ignore&&!a.ignore&&!b.ignore?Math.max(0,2-strip)*.15:0;
 const solo=c.p.friend&&!q.n;
 const card=c.card+u.card+a.card+b.card;
 const attack=(solo?c.soloAtk:c.atkBuff)+u.atk+a.atk+b.atk+Math.min(1,c.aoe+u.def+a.def+b.def)-down-defense;
 const np=c.np+(solo?c.soloNp:c.mcNp)+u.np+a.np+b.np+(c.archer&&(u.sure||a.sure||b.sure)?h.aoe?.4:.2:0);
 const amp=q.oberon||id===316?2:1;
 const power=c.power+u.power+a.power+b.power+(c.lancer&&(dispel||!(c.guard&&strip<2||c.evade&&!strip&&!u.evadeClear))?.5:0);
 const flat=u.flat+a.flat+b.flat;
 const eff=c.eff*member.special*(id===246&&c.evade&&!dispel&&!strip?2:1);
 const rate=.23*.9*(h.quick?.8:h.arts?1:1.5)*eff*card*attack*(power+np*amp)*(1+i/10);
 const dmg=Math.floor(c.atk*h.rates[c.p.np]*rate+1e-8)+flat;
 if(!detail)return dmg;
 const bonds=lineups[q.s].map((_,j)=>!!(mask&(1<<j)));
 const slot=friendSlot(q.s,c.p,bonds),demand=bonds.filter(Boolean).length;
 const taunt=t===5&&i<2&&(q.sleep||c.sleep);
 const issue=cfg.friendship<10&&mode!=='off'?'羁绊未满 10 级':slot===-2?'冠位绊位冲突':total<100?'充能不足':'';
 return {t,i,s:q.s,p:c.p,slot,demand,bond:demand,star,stars:stars+20*star,taunt,oc,down,atk:c.atk,g:solo?0:c.p.g,
  gauge:{start,loss:c.loss,bonus:c.bonus,self:u.charge,supply,total},cfg:{...cfg,mode,bonds},dmg,gap:dmg-c.hp,issue,pass:!issue&&dmg>=c.hp,
  cost:star+Number(c.p.ce!==0)+Number(taunt),factors:{card,attack,np,amp,power,eff,flat,rate,aoe:c.aoe,defense},
  minAtk:Math.ceil((c.hp-flat)/(rate*h.rates[c.p.np])-1e-9),
  minNP:h.rates.findIndex((r,l)=>l&&Math.floor(c.atk*r*rate+1e-8)+flat>=c.hp)};
}
const prepared=new WeakMap();
function context(t,i,p){
 const last=prepared.get(p);
 if(last&&last.t===t&&last.i===i)return last;
 const c=prepare(t,i,p);prepared.set(p,c);return c;
}
function simulate(t,i,s,p,settings={}){
 const c=Object.keys(settings).some(k=>k!=='bonds')?prepare(t,i,p,settings):context(t,i,p),q=byName[s];
 const stop=gate(c,q);
 if(stop)return {s,stop};
 return run(c,q,(settings.bonds?.[0]?1:0)+(settings.bonds?.[1]?2:0),true);
}
function baseDamage(t,i,s,p,useBond=false){
 return simulate(t,i,s,p,{bonds:lineups[s].map((k,j)=>useBond&&j===(s==='J'?0:lineups[s].length-1))});
}
// 优先无绊位，再比较单绊，最后尝试双绊。两名同职阶辅助的额外位置需要助战。
function bestMask(c,q,d){
 if(d>=c.hp)return 0;
 if(!d)return -1;
 const x=c.sup[q.a].useful,y=c.sup[q.b].useful;
 const first=x?run(c,q,1):0,second=y?run(c,q,2):0;
 if(first>=c.hp&&first>=second&&friendSlot(q.s,c.p,[true,false])!==-2)return 1;
 if(second>=c.hp&&friendSlot(q.s,c.p,[false,true])!==-2)return 2;
 if(first>=c.hp&&friendSlot(q.s,c.p,[true,false])!==-2)return 1;
 if(x&&y&&run(c,q,3)>=c.hp&&friendSlot(q.s,c.p,[true,true])!==-2)return 3;
 return -1;
}
function evaluate(t,i,s,p){
 const c=context(t,i,p),q=byName[s],stop=gate(c,q);
 if(stop)return {s,stop};
 const mask=bestMask(c,q,run(c,q,0));
 const r=run(c,q,Math.max(0,mask),true);
 return r.issue?{stop:r.issue,s}:r;
}
const requirements=r=>r.star+Number(r.taunt)+r.demand;
const priority=r=>r.p.k?0:r.p.id?2:1;
const ranking=(a,b)=>Number(!!requirements(a))-Number(!!requirements(b))||teamSize(a.s)-teamSize(b.s)||requirements(a)-requirements(b)||a.cost-b.cost||priority(a)-priority(b)||b.dmg-a.dmg;
function scan(c,rows,limit=3,keepMiss=false){
 let best=0,miss;
 for(const q of pairs){
  if(q.n>=limit)break;
  if(gate(c,q))continue;
  const d=run(c,q,0);
  if(!d)continue;
  const mask=bestMask(c,q,d);
  if(mask<0){
   if(keepMiss&&d>best){best=d;miss=q}
   continue;
  }
  const dmg=mask?run(c,q,mask):d;
  const star=c.t===1&&c.i<4?Math.max(0,Math.ceil((30-c.self[1].stats.stars-c.sup[q.a].plain.stars-c.sup[q.b].plain.stars)/20)):0;
  const taunt=c.t===5&&c.i<2&&(q.sleep||c.sleep);
  rows.push({p:c.p,t:c.t,i:c.i,s:q.s,mask,dmg,gap:dmg-c.hp,pass:true,star,taunt,demand:mask===3?2:+!!mask,cost:star+Number(c.p.ce!==0)+Number(taunt)});
 }
 return miss?run(c,miss,0,true):null;
}
function expandTeam(r){
 return r.cfg?r:run(context(r.t,r.i,r.p),byName[r.s],r.mask,true);
}
function kintokiTeams(t,i,p){
 if(i<opening(t))return {rows:[],best:{stop:'未开放'}};
 const rows=[],miss=scan(context(t,i,p),rows,3,true);
 rows.sort((a,b)=>requirements(a)-requirements(b)||b.dmg-a.dmg);
 if(rows.length)rows[0]=expandTeam(rows[0]);
 return {best:rows[0]||miss||{stop:'无可用队伍'},rows};
}
function gather(t,i,player,{ce,boost,ownEnki=false},limit=3){
 if(i<opening(t))return [];
 const main=ces[ce][2];
 const kintoki={...player,ce,g:boost,main:ce===player.ce?player.main:main};
 const enki={...defaults,k:false,friend:!ownEnki,mc:player.mc,ce,main,g:boost};
 const rows=[];
 for(const id of [51,143,...extraHeroes()]){
  const p=id===51?kintoki:id===143?enki:{...enki,id,friend:false};
  scan(context(t,i,p),rows,limit);
 }
 return rows.sort(ranking);
}
// 日服追忆战 α。每对数字依次为素材 ID、样本内掉落总件数（已合并每组数量）。
const lootQuests=[
 {"id":4000806,"ap":40,"runs":11113,"materials":[[6518,4021],[6528,5240],[6514,10093],[6535,10617],[6516,15535],[6534,14743]],"extra":[[2107,2318],[6207,6421],[6107,6538],[6007,6489],[102,14589],[9770500,57487]],"qp":85665410000},
 {"id":4000812,"ap":40,"runs":9344,"materials":[[6519,5200],[6548,3293],[6508,9991],[6536,10112],[6537,8955],[6551,13152]],"extra":[[2104,1914],[6204,5449],[6104,5240],[6004,5449],[102,12163],[9770500,49277]],"qp":72093330000},
 {"id":4000818,"ap":40,"runs":10173,"materials":[[6525,4011],[6539,5740],[6511,10868],[6538,10744],[6559,10949],[6527,12915]],"extra":[[2105,2183],[6205,5793],[6105,5920],[6005,5888],[102,13386],[9770500,52387]],"qp":78461210000},
 {"id":4000824,"ap":40,"runs":9042,"materials":[[6523,4319],[6542,3416],[6509,7536],[6541,8141],[6552,13444],[6555,11994]],"extra":[[2106,1904],[6206,5299],[6106,5228],[6006,5241],[102,11822],[9770500,47004]],"qp":69794640000},
 {"id":4000830,"ap":40,"runs":9039,"materials":[[6544,3195],[6546,4993],[6543,8582],[6545,9884],[6547,9589],[6530,12590]],"extra":[[2102,1900],[6202,5265],[6102,5204],[6002,5324],[102,11842],[9770500,46706]],"qp":69832680000},
 {"id":4000836,"ap":40,"runs":9016,"materials":[[6520,5029],[6560,3231],[6513,9492],[6524,8576],[6550,9762],[6549,12604]],"extra":[[2101,1906],[6201,5274],[6101,5121],[6001,5233],[102,11847],[9770500,46633]],"qp":69617970000},
 {"id":4000842,"ap":40,"runs":14256,"materials":[[6521,7279],[6562,5444],[6501,11632],[6502,17065],[6553,14203],[6554,21220]],"extra":[[2103,3105],[6203,8243],[6103,8332],[6003,8207],[102,18778],[9770500,73379]],"qp":110090070000},
 {"id":4000848,"ap":40,"runs":13526,"materials":[[6507,7106],[6558,5766],[6556,15400],[6557,15533],[6561,13348],[6505,16443]],"extra":[[2108,2214],[2109,2177],[6204,2192],[6205,2064],[6206,2128],[6207,1994],[6104,2174],[6105,1990],[6106,2202],[6107,2024],[6004,2167],[6005,2002],[6006,2152],[6007,2001],[102,17712],[9770500,68821]],"qp":104056020000}
];
const lootNames={"9770500":"五星种火（全）","1":"QP","102":"赤铜果实","2107":"兽之足迹〔狂战士〕","6007":"狂之辉石","6107":"狂之魔石","6207":"狂之秘石","6514":"人工生命体幼体","6516":"祸骨","6518":"精灵根","6528":"起源的胎毛","6534":"振荡火药","6535":"永远结冰","2104":"兽之足迹〔骑兵〕","6004":"骑之辉石","6104":"骑之魔石","6204":"骑之秘石","6508":"鬼魂提灯","6519":"战马的幼角","6536":"极光之钢","6537":"巨人的戒指","6548":"鬼炎鬼灯","6551":"黄昏的仪式剑","2105":"兽之足迹〔魔术师〕","6005":"术之辉石","6105":"术之魔石","6205":"术之秘石","6511":"禁断书页","6525":"智慧之圣甲虫像","6527":"万死的毒针","6538":"闲古铃","6539":"晓光炉心","6559":"宇宙立方形","2106":"兽之足迹〔暗匿者〕","6006":"暗之辉石","6106":"暗之魔石","6206":"暗之秘石","6509":"蛇之宝玉","6523":"封魔之灯","6541":"祸罪之箭头","6542":"真理之卵","6552":"不忘之灰","6555":"疯狂的残渣","2102":"兽之足迹〔弓兵〕","6002":"弓之辉石","6102":"弓之魔石","6202":"弓之秘石","6530":"魔术髓液","6543":"光银之冠","6544":"煌星碎片","6545":"神脉灵子","6546":"悠久果实","6547":"虹之线球","2101":"兽之足迹〔剑士〕","6001":"剑之辉石","6101":"剑之魔石","6201":"剑之秘石","6513":"陨蹄铁","6520":"血之泪石","6524":"大骑士勋章","6549":"赦免的小钟","6550":"梦幻的鳞粉","6560":"月光核","2103":"兽之足迹〔枪兵〕","6003":"枪之辉石","6103":"枪之魔石","6203":"枪之秘石","6501":"凤凰羽毛","6502":"世界树之种","6521":"黑兽脂","6553":"太阳皮","6554":"黑曜锐刃","6562":"天命圣水","2108":"兽之足迹〔额外职阶Ⅰ〕","2109":"兽之足迹〔额外职阶Ⅱ〕","6505":"虚影之尘","6507":"混沌之爪","6556":"以太收光体","6557":"终之花","6558":"黄金釜","6561":"神彩透镜"};
