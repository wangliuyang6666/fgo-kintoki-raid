'use strict';

function recommendationFilters(player){
 return {dps:[],ce:player.ce,boost:player.g};
}
function filterTeams(teams,dps=[],size=0,partner='',partner2=''){
 const counts=new Map(),sizes=[0,0,0,0],rows=[];
 for(const r of teams){
  const members=lineups[r.s];
  if(partner==='noO'?members.includes('O'):partner&&!members.includes(partner))continue;
  if(partner2&&(!members.includes(partner2)||partner===partner2&&members.filter(k=>k===partner).length<2))continue;
  const id=heroId(r.p),n=teamSize(r.s),selected=!dps.length||dps.includes(id);
  if(selected){sizes[0]++;sizes[n]++}
  if(size&&n!==size)continue;
  counts.set(id,(counts.get(id)||0)+1);
  if(selected)rows.push(r);
 }
 return {rows,counts,sizes};
}
function recommendedTeams(t,i,player,filters){
 return filterTeams(gather(t,i,player,filters),filters.dps,filters.size,filters.partner,filters.partner2);
}

// 搜索只在已达标的队伍内工作，别名与编号先匹配从者，再匹配各队成员。
const aliases={
 66:'双子 骑双子',18:'四星枪龙娘 枪龙 枪伊丽莎白 枪伊丽莎',51:'狂金时 大金时 坂田金時',62:'C狐 狐狸',70:'斯卡哈',115:'小金时 摩托金时',
 143:'恩奇都 恩奇杜 泥人 锁链',150:'梅老师 花之魔术师',170:'武则天',215:'CBA 斯卡蒂 丝卡蒂',
 241:'莱妮丝',258:'陈宫',271:'圣诞南丁',284:'C呆 CASTORIA 术傻',
 314:'杀狐 光兔 光之狐 光明狐',316:'奥宝 奥伯隆 奥狗 Oberon',334:'暗兔',353:'水梅林 女梅林',
 357:'RBA 泳装斯卡蒂 泳装丝卡蒂',386:'狂术呆 水呆 水C呆',418:'希耶尔',457:'五星龙娘 SSR龙娘',458:'终龙娘 仇伊丽莎白'
};
const normalizeSearch=value=>String(value).normalize('NFKC').toLowerCase().replace(/[·・〔〕【】\-]/g,'');
const unitIndex=new WeakMap();
function searchMatch(unit,term){
 if(!term)return true;
 if(/^#?\d+$/.test(term))return unit.id===Number(term.replace('#',''));
 let name=unitIndex.get(unit);
 if(!name){
  name=normalizeSearch([unit.nick,unit.title,aliases[unit.id]||''].join(' '));
  unitIndex.set(unit,name);
 }
 return name.includes(term);
}
function searchTerms(text){
 return normalizeSearch(text).split(/[\s+,，、/]+/).filter(Boolean).flatMap(s=>s.startsWith('双')&&s.length>1&&s!=='双子'?[s.slice(1),s.slice(1)]:[s]);
}
function compileSearch(text){
 const words=searchTerms(text);
 if(!words.length)return null;
 if(words.length>3)return ()=>false;
 const heroes={},helpers={};
 function mask(u){
  let bits=0;
  for(let i=0;i<words.length;i++)if(searchMatch(u,words[i]))bits|=1<<i;
  return bits;
 }
 for(const id of heroIds)heroes[id]=mask(heroData[id]);
 for(const k of pool)helpers[k]=mask(supports[k]);
 // 每个词分配一个不同的队员，例如「奥伯龙 奥伯龙」必须有两位。
 const pair=(a,b)=>((a&1)&&(b&2))||((a&2)&&(b&1));
 return (id,m)=>{
  const h=heroes[id],a=helpers[m[0]]||0,b=helpers[m[1]]||0;
  if(words.length===1)return h||a||b;
  if(words.length===2)return pair(h,a)||pair(h,b)||pair(a,b);
  return (h&4)&&pair(a,b)||(a&4)&&pair(h,b)||(b&4)&&pair(h,a);
 };
}
function searchDefaults(){
 return {query:'',size:0,dps:[],include:[],exclude:[],plain:false,noBond:false,color:0,area:'',cls:'',order:'recommended'};
}
function searchTeams(teams,f,scope='results'){
 const matches=compileSearch(f.query),selected=new Set(f.dps),banned=new Set(f.exclude);
 const sizes=[0,0,0,0],rows=[],counts=new Map(),[one,two]=f.include;
 const add=k=>counts.set(k,(counts.get(k)||0)+1);
 for(const r of teams){
  const id=heroId(r.p),h=heroData[id],m=lineups[r.s],n=m.length+1;
  if(matches&&!matches(id,m)||f.noBond&&r.demand||f.plain&&requirements(r))continue;
  if(f.cls&&h.cls!==f.cls||f.color&&h.color!==f.color||f.area&&(h.aoe?'all':'one')!==f.area)continue;
  if(scope!=='heroes'&&selected.size&&!selected.has(id))continue;
  if(scope!=='helpers'){
   if(banned.size&&(banned.has(m[0])||banned.has(m[1])))continue;
   if(one&&!m.includes(one)||two&&(!m.includes(two)||one===two&&m[0]!==m[1]))continue;
  }
  sizes[0]++;sizes[n]++;
  if(f.size&&f.size!==n)continue;
  if(scope==='heroes')add(id);
  else if(scope==='helpers'){
   if(m[0])add(m[0]);
   if(m[1]&&m[1]!==m[0])add(m[1]);
  }else rows.push(r);
 }
 if(f.order==='damage')rows.sort((a,b)=>b.dmg-a.dmg);
 if(f.order==='small')rows.sort((a,b)=>teamSize(a.s)-teamSize(b.s)||b.dmg-a.dmg);
 if(f.order==='close')rows.sort((a,b)=>a.dmg-b.dmg);
 return {rows,sizes,counts};
}

function groupTeams(rows){
 const groups=new Map(),first=[];
 for(const row of rows){
  const id=heroId(row.p);
  if(!groups.has(id)){groups.set(id,0);first.push(row)}
  groups.set(id,groups.get(id)+1);
 }
 return {groups,first};
}
