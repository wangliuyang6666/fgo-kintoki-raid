'use strict';
// Atlas Academy JP 从者等级 100–120 的裸 ATK。所有打手共用相同的配队与模拟入口。
const growth={
 70:[12452,12557,12663,12779,12884,12990,13096,13211,13317,13423,13529,13634,13750,13856,13961,14067,14183,14288,14394,14500,14615],
 115:[11889,11987,12093,12200,12298,12404,12511,12609,12715,12822,12920,13026,13133,13231,13337,13444,13542,13648,13755,13853,13959],
 27:[9576,9663,9743,9830,9910,9997,10078,10164,10245,10331,10412,10498,10579,10665,10746,10832,10913,10999,11080,11167,11247],
 163:[12799,12907,13016,13135,13243,13352,13461,13580,13688,13797,13906,14014,14133,14242,14351,14459,14578,14687,14795,14904,15023],
 235:[12556,12662,12769,12885,12992,13099,13205,13322,13428,13535,13642,13749,13865,13972,14078,14185,14301,14408,14515,14621,14738],
 51:[13915,14034,14152,14281,14399,14517,14635,14764,14883,15001,15119,15237,15366,15484,15603,15721,15850,15968,16086,16205,16334],
 143:[11800,11901,12001,12110,12210,12311,12411,12520,12621,12721,12821,12921,13031,13131,13231,13331,13441,13541,13641,13742,13851],
 200:[12470,12573,12685,12796,12899,13011,13122,13225,13337,13448,13551,13663,13775,13878,13989,14101,14204,14315,14427,14530,14641],
 13:[9088,9170,9246,9328,9405,9487,9563,9645,9722,9804,9880,9962,10039,10121,10198,10280,10356,10438,10515,10597,10673],
 106:[14498,14621,14744,14878,15002,15125,15248,15382,15505,15629,15752,15875,16009,16133,16256,16379,16513,16636,16760,16883,17017],
 445:[12897,13007,13116,13236,13346,13455,13565,13684,13794,13903,14013,14123,14242,14352,14461,14571,14690,14800,14910,15019,15139],
 153:[13176,13288,13400,13522,13634,13746,13858,13980,14092,14204,14316,14428,14550,14662,14774,14886,15008,15120,15232,15344,15466],
 296:[12509,12615,12721,12837,12943,13050,13156,13272,13378,13484,13591,13697,13813,13919,14025,14132,14248,14354,14460,14566,14682],
 242:[11786,11883,11989,12094,12191,12297,12402,12500,12605,12711,12808,12913,13019,13116,13222,13327,13424,13530,13635,13733,13838],
 418:[12761,12870,12978,13097,13205,13313,13422,13540,13649,13757,13865,13974,14092,14201,14309,14417,14536,14644,14753,14861,14979],
 431:[13645,13761,13877,14003,14119,14235,14351,14477,14593,14709,14825,14941,15068,15184,15299,15415,15542,15658,15774,15890,16016],
 386:[13283,13395,13508,13631,13744,13857,13970,14093,14206,14319,14432,14544,14667,14780,14893,15006,15129,15242,15355,15468,15591],
};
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
const heroData={
 70:{title:'枪冠斯卡哈',nick:'师匠',skills:'强化 2',charge:20,quick:true,up:true,bond:'绿卡 +15%',trees:[0,4],note:'2 技能给自己。不计神性和死灵特攻。'},
 115:{title:'骑冠坂田金时',nick:'骑金时',skills:'1、2',charge:50,quick:true,bond:'提升出星率，不增伤',trees:[0,2],note:'按宝具前置绿卡提升计算，孔明与旧梅可以提高 OC。'},
 27:{title:'骑冠牛若丸',nick:'牛若丸',skills:'强化 1、2',charge:0,quick:true,human:true,up:true,bond:'绿卡 +15%',trees:[0,2]},
 163:{title:'他冠溶解莉莉丝',nick:'莉莉丝',skills:'强化 1、2、3',charge:30,quick:true,up:true,bond:'绿卡 +20%',trees:[0,5,7],pierce:true,note:'宝具前置解除强化。3 技能须强化，首回合即可获得宝威提升。'},
 235:{title:'杀冠李书文',nick:'李书文',skills:'1、2、3',charge:0,stars:15,arts:true,up:true,human:true,pierce:true,bond:'蓝卡 +10%',trees:[0,1],note:'按终章时的 2 技能计算，出 15 星，不计后续强化的自充。'},
 51:{title:'狂冠坂田金时',nick:'金时',charge:50,bond:'宝威 +30%',skills:'1、2',up:true,human:true,trees:allTrees},
 143:{title:'枪冠恩奇都',nick:'小恩',charge:50,bond:'每回合回复 HP，不增伤',skills:'1、2、强化 3',up:true,trees:allTrees,cleanse:true,pierce:true},
 200:{title:'弓冠浅上藤乃',nick:'藤乃',skills:'1、强化 2',charge:30,up:true,human:true,bond:'红卡 +10%',trees:[0,5],pierce:true,note:'2 技能必中，宝具对超巨大特攻。'},
 13:{title:'弓冠罗宾汉',nick:'罗宾汉',skills:'1、强化 2、强化 3',charge:30,arts:true,human:true,bond:'蓝卡 +15%',trees:[0,5],pierce:true,note:'先上毒再开必中，按毒特攻计算。'},
 106:{title:'仇冠贞德〔Alter〕',nick:'黑贞',skills:'2、强化 3',charge:50,up:true,human:true,bond:'红卡 +15%',trees:[0,1,7],note:'2 技能只算全体攻击 +20%，不计龙属性追加加成。'},
 445:{title:'剑冠泳装帕森莉普',nick:'剑莉普',skills:'2、3 选自己',charge:50,bond:'红卡 +10%',trees:[0,6],note:'3 技能选自己取得宝威 +30%。计超巨大特攻，不计挨打加攻。'},
 153:{title:'剑冠宫本武藏',nick:'武藏',skills:'2、3',charge:0,up:true,human:true,bond:'宝威 +30%',trees:[0,6],cleanse:true,pierce:true,note:'按终章时的天眼计算，2 技能无敌贯通，3 技能解除弱化。不计后续强化的自充和 OC。'},
 296:{title:'骑冠尼莫',nick:'尼莫',skills:'强化 1、2、3',charge:30,arts:true,bond:'超巨大特攻 +15%',trees:[0,2],note:'按宝具超巨大特攻 150% 计算，不计水边或虚数空间。'},
 242:{title:'裁冠阿斯特赖亚',nick:'阿斯特赖亚',skills:'1、2、3',charge:20,up:true,arts:true,bond:'蓝卡 +10%',trees:[0,3,7],pierce:true,note:'先用 2 出星再开 3。宝具无敌贯通，不计恶特攻。'},
 418:{title:'月冠希耶尔',nick:'学姐',skills:'2、3',charge:50,human:true,bond:'宝威 +30%',trees:[0,6,7],pierce:true,note:'宝具自带必中。只用宝具首卡，不计重发牌后的连携和魔性特攻。'},
 431:{title:'伪冠幻想之月',nick:'幻想之月',skills:'1、2、3',charge:50,bond:'宝威 +30%',trees:[0,2,7],note:'不计暗闇场地和恶特攻。'},
 386:{title:'狂冠泳装阿尔托莉雅·卡斯特',nick:'狂呆',skills:'1、2、3',charge:70,arts:true,bond:'混沌、神性特攻均不触发',trees:allTrees,note:'2 技能给自己。按人类威胁特攻 150% 计算，混沌和神性特攻均不计。'}
};
const extraHeroes=t=>Object.keys(heroData).map(Number).filter(id=>![51,143].includes(id)&&heroData[id].trees.includes(t));
const supports={
 O:{id:316,nick:'奥伯龙',cls:'伪',steps:'1、2、3',charge:70,stars:20,bond:'秩序特攻，空想树不触发'},
 D:{id:458,nick:'仇龙娘',cls:'仇',steps:'2、3',stars:30,bond:'退场充能，首回合不触发'},
 K:{id:314,nick:'光狐',cls:'杀',steps:'1、2、3',charge:50,stars:20,bond:'人之力特攻 +15%（术、枪）'},
 S:{id:271,nick:'弓南丁',cls:'弓',steps:'1、2、3',bond:'绿卡 +10%'},
 W:{id:37,nick:'孔明',cls:'术',steps:'强化 1、2、3',charge:50,oc:2,bond:'红卡 +15%'},
 R:{id:181,nick:'枪赖光',cls:'枪',steps:'2、3',bond:'红卡、绿卡 +10%'},
 Z:{id:34,nick:'莎翁',cls:'术',steps:'1、强化 2、3',charge:30,bond:'NP 获得量，首回合不增伤'},
 A:{id:284,nick:'术呆',cls:'术',steps:'1、2、3',charge:50,bond:'攻击 +10%'},
 B:{id:90,nick:'花嫁',cls:'剑',steps:'1、2、强化 3',charge:30,bond:'蓝卡 +15%'},
 V:{id:393,nick:'旺吉娜',cls:'降',steps:'2',bond:'宝威 +15%，人之力打手再 +15%'},
 M:{id:150,nick:'梅林',cls:'术',steps:'1、强化 2、3',charge:30,bond:'红卡 +10%'},
 L:{id:353,nick:'旧梅',cls:'伪',steps:'1、2',charge:20,oc:1,bond:'蓝卡 +10%'},
 T:{id:215,nick:'术斯卡蒂',cls:'术',steps:'1、2、3',charge:50,bond:'绿卡 +10%'},
 U:{id:357,nick:'水斯卡蒂',cls:'裁',steps:'1、2、3',charge:50,stars:15,bond:'红卡暴击威力，宝具不增伤'},
 N:{id:389,nick:'诺克',cls:'降',steps:'3、2',bond:'NP 获得量，首回合不增伤'}
};
// 无序列举 0、1、2 名辅助。保留旧版组合的标识，操作顺序单独处理。
const pool=Object.keys(supports);
const lineups={solo:[]};
for(const [i,a] of pool.entries()){
 lineups['+'+a]=[a];
 for(const b of pool.slice(i)){
  if((a==='O'&&b==='M')||(a==='N'&&b==='N'))continue; // 梅林会被奥伯龙降低强化成功率，诺克互封技能。
  const key=a==='O'?b:a==='W'&&b==='R'?'J':a==='A'&&b==='A'?'C':a+b;
  lineups[key]=[a,b];
 }
}
const keys=Object.keys(lineups);
const teamSize=s=>lineups[s].length+1;
function teamName(s){
 const [a,b]=lineups[s];
 if(!a)return '单人';
 if(a===b)return '双'+supports[a].nick;
 return lineups[s].map(k=>supports[k].nick).join('＋');
}
const bondBonus=[0,0,0,0,0,.2,.4,.6,.75,.9,1];
const mult=[0,8,10,11,11.5,12];
const colorName=h=>h.quick?'绿卡':h.arts?'蓝卡':'红卡';
const npRates=h=>h.quick?(h.up?[0,16,20,22,23,24]:[0,12,16,18,19,20]):h.arts?(h.up?[0,12,15,16.5,17.25,18]:[0,9,12,13.5,14.25,15]):h.up?mult:[0,6,8,9,9.5,10];
const atkOf=(p,mode='effect')=>growth[heroId(p)][p.lv-100]+p.fou+1000+(mode==='off'?0:100)+p.reward+p.main;
const masterBoost=(p,s)=>p.friend&&!lineups[s].length?0:p.g;
const simDefaults={append:20,start:10,affinity:30,grand:true,friendship:10};
function conditions(t,i,s,p){
 const members=lineups[s],id=heroId(p),h=heroData[id];
 if(i<opening(t)||!h.trees.includes(t))return {stop:'未开放'};
 if(p.friend&&members.length===2&&members[0]===members[1])return {stop:'助战已占'};
 if(h.arts&&members.includes('N'))return {stop:'蓝卡封印'};
 if(t===0&&i<2&&!h.pierce&&!members.includes('S'))return {stop:'回避'};
 const sleep=t===5&&i<2&&(![51,13].includes(id)||members.some(k=>k!=='O'));
 if(sleep&&!members.includes('O'))return {stop:'睡眠'};
 const stars=(h.stars||0)+members.reduce((v,k)=>v+(supports[k].stars||0),0);
 const star=t===1&&i<4?Math.max(0,Math.ceil((30-stars)/20)):0;
 if(star>members.length)return {stop:'出星不足'};
 return {star,stars:stars+star*20,taunt:sleep};
}
// 每个职阶只有一个自有冠位。相同职阶的第二个原效绊位需要助战。
function friendSlot(s,p,bonds){
 const members=lineups[s];
 // 优先自有，双同名优先借第二位。也可能只有第一位需要借用冠位。
 const candidates=p.friend?[0]:[-1,...members.map((_,j)=>j+1).reverse()];
 for(const slot of candidates){
  if(members.length===2&&members[0]===members[1]&&slot<=0)continue;
  const used=new Set(p.friend?[]:[heroData[heroId(p)].title[0]]);
  let valid=true;
  for(const [j,k] of members.entries()){
   if(!bonds[j]||slot===j+1)continue;
   const cls=supports[k].cls;
   if(used.has(cls)){valid=false;break}
   used.add(cls);
  }
  if(valid)return slot;
 }
 return -2;
}
const contractApplies=p=>[51,106].includes(heroId(p));
function battery(t,i,s,p,mode,config){
 const self=heroData[heroId(p)].charge;
 const bonus=t===6&&i<2?30:0,loss=t===0&&i<4?30:0;
 const start=config.append+config.start+(mode==='charge'?50:0);
 const supply=lineups[s].reduce((v,k)=>v+(k==='N'&&contractApplies(p)?30:supports[k].charge||0),0);
 return {start,loss,bonus,self,supply,total:Math.max(0,start-loss)+bonus+self+supply};
}
function defaultMode(t,i,s,p){
 return [143,386].includes(heroId(p))||battery(t,i,s,p,'effect',simDefaults).total<100?'charge':'effect';
}


// 配队搜索与手动模拟共用此函数。手动模式绝不自动更换礼装或成员。
function simulate(t,i,s,p,settings={}){
 const h=heroData[heroId(p)],id=heroId(p),members=lineups[s],hp=trees[t][2];
 const gate=conditions(t,i,s,p);
 if(gate.stop)return {stop:gate.stop,s};
 const mode=settings.mode??defaultMode(t,i,s,p);
 const bonds=settings.bonds??members.map(()=>false);
 const slot=friendSlot(s,p,bonds);
 const cfg={...simDefaults,...settings,mode,bonds};
 const gauge=battery(t,i,s,p,mode,cfg),original=mode==='effect',arts=!!h.arts,quick=!!h.quick,buster=!arts&&!quick;
 const g=masterBoost(p,s);
 const lvBonus=[0,100,110,120,130,140,150,160,170,180,200][p.mc];
 const up=x=>Math.floor(lvBonus*x*(1000+Math.round(g*10))/1000)/1000;
 const oc=Math.min(5,1+members.reduce((v,k)=>v+(supports[k].oc||0),0));
 const human=t===2||t===6,sky=t===0||t===1||t===4;
 const archer=cfg.grand&&(id===13||id===200);
 let card=1+(p.cb+p.gb)/100,attack=1+up(2),np=p.cn/100+up(1)+ces[p.ce][4];
 let power=1+bondBonus[cfg.friendship],flat=0,eff=2;
 if(archer){card+=.2;np+=.2}
 if(t===0&&[143,153,115].includes(id))power+=cfg.affinity/100;
 switch(id){
  case 70:
   eff*=1.05;card+=.5+(original?.15:0);
   if(cfg.grand&&!(t===4&&i<2))power+=.5;
   break;
  case 115:eff*=t===2?1.1:.9;card+=.3+.1+.2*(oc-1);flat+=150;break;
  case 27:if(t===0)eff*=1.1;card+=.11+.2+(original?.15:0);attack+=.2;break;
  case 163:if(t===0)eff*=.9;card+=.08+(original?.2:0)+.1+.05*(oc-1);attack+=.3;np+=.3;flat+=225;break;
  case 235:eff*=.9*1.1;card+=.08+(original?.1:0);attack+=.5+.2+.05*(oc-1);break;
  case 51:eff=1.1*1.5*trees[t][3];card+=.02;attack+=.5;if(original)np+=.3;flat+=125;break;
  case 143:
   eff=1.05*2*trees[t][4];card+=.5;attack+=.3+.05*(oc-1);
   if(cfg.grand&&!(t===4&&i<2))power+=.5;
   break;
  case 200:eff*=.95*(t===0?1.1:1)*(1.5+.125*(oc-1));card+=.35+(original?.1:0);break;
  case 13:eff*=.95*(t===0?1.1:1)*(2+.125*(oc-1));card+=.2+(original?.15:0);break;
  case 106:eff*=1.1*(sky?1.1:1);card+=.5+(original?.15:0);attack+=.2;break;
  case 445:eff*=(t===6?1.1:.9)*1.5;card+=.3+(original?.1:0)+.1+.05*(oc-1);np+=.3;flat+=200;break;
  case 153:if(t===0)eff*=1.1;card+=.5;np+=(original?.3:0)+.3+.15*(oc-1);break;
  case 296:eff*=(t===2?.9:1)*1.5;card+=.2;attack+=.15;np+=.15+.1+.05*(oc-1);if(original)power+=.15;flat+=200;break;
  case 242:eff*=1.1*(t===3?1.1:1);card+=.1+(original?.1:0)+.3;attack+=.2;flat+=225;break;
  case 418:if(t===0)eff*=1.1;card+=.3;np+=(original?.3:0)+.3+.075*(oc-1);break;
  case 431:if(t===7)eff*=1.1;card+=.3;attack+=.2;np+=.2+(original?.3:0);break;
  case 386:eff=1.1*1.5*1.5*(t===7?1.1:1);card+=.5;break;
 }
 for(const [j,k] of members.entries()){
  const bond=bonds[j];
  switch(k){
   case 'O':np+=.3;if(buster)card+=.5;break;
   case 'D':if(buster)card+=.5;attack+=.2;break;
   case 'K':if(buster)card+=.5;if(human)power+=bond?.65:.5;break;
   case 'S':attack+=.2;np+=.3;if(bond&&quick)card+=.1;break;
   case 'T':attack+=.3;if(quick)card+=bond?.6:.5;break;
   case 'U':attack+=.2;if(quick)card+=.65;if(buster)card+=.15;break;
   case 'N':attack+=contractApplies(p)?.7:.2;np+=.2;break;
   case 'W':attack+=.3;np+=.3;flat+=500;if(bond&&buster)card+=.15;break;
   case 'R':attack+=.2;if(buster)card+=.4;if(bond&&!arts)card+=.1;break;
   case 'Z':if(buster)card+=.4;np+=.2;break;
   case 'A':attack+=bond?.3:.2;power+=.5;if(arts)card+=.5;break;
   case 'B':attack+=.4;if(sky)power+=.3;if(arts&&bond)card+=.15;break;
   case 'V':attack+=.2;if(h.human)np+=.3;if(bond)np+=h.human?.3:.15;break;
   case 'M':attack+=.2;if(buster)card+=bond?.6:.5;break;
   case 'L':attack+=.2;if(arts)card+=bond?.6:.5;break;
  }
 }
 let down=0;
 if(!h.cleanse&&!members.includes('R')){
  if(t===0&&i<4&&!members.includes('S'))down=.3;
  if(t===3&&i<2&&members.filter(k=>k==='S').length<2)down=.2;
 }
 attack-=down;
 if(t===4&&i<2&&id!==51&&!([143,70].includes(id)&&cfg.grand))attack-=.3;
 const atk=atkOf(p,mode),rates=npRates(h),amp=members.includes('O')?2:1;
 const rate=.23*.9*(quick?.8:arts?1:1.5)*eff*card*attack*(power+np*amp)*(1+i/10);
 const hit=(v,l)=>Math.floor(v*rates[l]*rate+1e-8)+flat;
 const dmg=hit(atk,p.np),gap=dmg-hp,demand=bonds.filter(Boolean).length;
 const issue=cfg.friendship<10&&mode!=='off'?'羁绊未满 10 级':slot===-2?'冠位绊位冲突':gauge.total<100?'充能不足':'';
 return {t,i,s,p,...gate,cfg,gauge,slot,g,oc,down,atk,dmg,gap,issue,pass:!issue&&gap>=0,
  demand,bond:demand,cost:gate.star+Number(p.ce!==0)+Number(gate.taunt),
  factors:{card,attack,np,amp,power,eff,flat,rate},
  minAtk:Math.ceil((hp-flat)/(rate*rates[p.np])-1e-9),minNP:rates.findIndex((_,l)=>l&&hit(atk,l)>=hp)};
}
function baseDamage(t,i,s,p,useBond=false){
 return simulate(t,i,s,p,{bonds:lineups[s].map((k,j)=>useBond&&j===(s==='J'?0:lineups[s].length-1))});
}
function evaluate(t,i,s,p){
 const plain=baseDamage(t,i,s,p);
 if(plain.stop)return plain;
 if(plain.issue)return {stop:plain.issue,s};
 if(plain.pass)return plain;
 const members=lineups[s],h=heroData[heroId(p)];
 const useful=members.map(k=>'AV'.includes(k)||(h.arts?'BL':h.quick?'SRT':'WRM').includes(k)||(k==='K'&&[2,6].includes(t)));
 // 先尝试单个有效绊位，再尝试两人同时携带。同一组合只返回一条记录。
 let best;
 for(let mask=1;mask<(1<<members.length);mask++){
  const bonds=members.map((_,j)=>Boolean(mask&(1<<j)));
  if(bonds.some((on,j)=>on&&!useful[j]))continue;
  const r=simulate(t,i,s,p,{bonds});
  if(r.pass&&(!best||r.demand<best.demand||r.demand===best.demand&&r.dmg>best.dmg))best=r;
 }
 return best||plain;
}
const requirements=r=>r.star+Number(r.taunt)+r.demand;
const priority=r=>r.p.k?0:r.p.id?2:1;
const ranking=(a,b)=>Number(!!requirements(a))-Number(!!requirements(b))||teamSize(a.s)-teamSize(b.s)||requirements(a)-requirements(b)||a.cost-b.cost||priority(a)-priority(b)||b.dmg-a.dmg;
function alternatives(t,i,p){
 return keys.map(s=>evaluate(t,i,s,p)).filter(r=>!r.stop);
}
function kintokiTeams(t,i,p){
 if(i<opening(t))return {rows:[],best:{stop:'未开放'}};
 const available=alternatives(t,i,p).sort((a,b)=>b.dmg-a.dmg);
 const rows=available.filter(r=>r.pass).sort((a,b)=>requirements(a)-requirements(b));
 return {best:rows[0]||available[0]||{stop:'无可用队伍'},rows};
}
function gather(t,i,player,{ce,boost,ownEnki=false}){
 const main=ces[ce][2];
 const kintoki={...player,ce,g:boost,main:ce===player.ce?player.main:main};
 const enki={...defaults,k:false,friend:!ownEnki,mc:player.mc,ce,main,g:boost};
 const rows=[...alternatives(t,i,kintoki),...alternatives(t,i,enki)];
 for(const id of extraHeroes(t))rows.push(...alternatives(t,i,{...enki,id,friend:false}));
 return rows.filter(r=>r.pass).sort(ranking);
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
