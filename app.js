'use strict';
const $=id=>document.getElementById(id);
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const treeOrder=[4,1,0,2,6,3,5,7];
const icon=(id,cl='')=>`<svg class="${cl}" aria-hidden="true"><use href="#${id}"/></svg>`;
const pic=(id,cl='')=>`<img class="${cl}" src="assets/${id}.png" alt="">`;
const emblems=[
 'M4 3l16 16-1 2L2 5zM13 4l7-1-1 7-3-2-3 3-2-2 4-3zM3 14l5 5-6 3zM6 17l4-4M14 15l-3 6M4 10l-2 2',
 'M4 21c1-7 9-6 8-13L6 13l-3-3 7-6 1-3 3 3c6 1 7 7 6 17ZM14 8q6 4 2 10M9 21h10',
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m-4 3 4 1m7-4 3-1m-3 5 3-1',
 'M9 19v-3C1 14 3 3 12 3s11 11 3 13v3ZM8 11l2 1m6-1-2 1m-2 6v3m-3-2v2m6-2v2',
 'M4 3q0 17 17 17L4 3ZM4 20 21 3m-6 0h6v6M10 10l4 4m-7 1-3 1m5 1-1 3',
 'm5 19 5-5M3 17l4 4m-1-9 6 6m-4-5L17 3l5-1-1 5-10 9',
 'M3 21 15 9m-4 0 4 4m-2-6 9-5-5 9ZM4 17l3 3M16 8l5-5',
 'M12 2 3 12l9 10 9-10Zm0 0v20M3 12h18M12 6l-4 6 4 6 4-6Z'
];
const badge=t=>`<span class="badge b${t}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${emblems[t]}"/></svg></span>`;
const duo=s=>lineups[s].map(k=>supports[k].id);
const pair=s=>`<span class="pair">${duo(s).map(id=>pic(id)).join('')}</span>`;
const storageKey='kintoki.settings.v1';
const form=$('config'), field=name=>form.elements.namedItem(name);
const narrow=matchMedia('(max-width: 800px)');
let player={...defaults}, stage=narrow.matches?0:-1;
const add=(el,value,label=value)=>el.add(new Option(label,value));
for(const [name,min,max] of [['lv',100,120],['mc',1,10]]){
 for(const v of range(min,max))add(field(name),v,'Lv.'+v);
}
$('sourceChoices').innerHTML=segments('friend',[[0,'自有'],[1,'好友']]);
$('npChoices').innerHTML=segments('np',range(1,5).map(v=>[v,v]));
$('cardChoices').innerHTML=segments('ce',ceIds.map(id=>{
 const [label,,max,img]=ces[id];
 return [id,`${pic(img)}<span>${label}<small>ATK ≤ ${fmt(max)}</small></span>`];
}),'config-ce');
for(const name of ['friend','np','ce'])field(name)[0].required=true;
for(const t of treeOrder)add($('lootTree'),t,boss(t)+' · 掉落');
for(const i of range(-1,7)){
 add($('stage'),i,i<0?'全部阶段':'削弱 '+i*10+'%');
 const b=document.createElement('button'); b.value=i; b.textContent=i<0?'全部':i*10+'%';
 $('rail').append(b);
}
document.querySelectorAll('.links a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 let outside=false;
 const beyond=e=>{
  const r=dialog.getBoundingClientRect();
  return e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom;
 };
 dialog.onpointerdown=e=>{outside=beyond(e)};
 dialog.onclick=e=>{if(e.target===dialog&&outside&&beyond(e))dialog.close()};
}

// 同一次编辑内，切回原选项时还原手填值。只有提交才写入主页。
const draftAtk=new Map(), draftBoost=new Map();
function syncForm(){
 const friend=field('friend').value, ce=field('ce').value;
 field('main').max=ces[ce][2];
 draftAtk.set(ce,field('main').value);
 draftBoost.set(friend,field('g').value);
 $('friendNote').textContent=+friend?'已借用金时，无法再借奥伯龙。御主强化取决于自有前排的冠位辅助。':'可借用好友奥伯龙，组成双奥伯龙队伍。';
 $('skillBrief').textContent=`强化 ${field('g').value||'—'}% · 极地服 Lv.${field('mc').value}`;
 const invalid=form.querySelector('input:invalid,select:invalid');
 if(invalid){
  const label=invalid.labels[0].firstChild.textContent.replace(' %','');
  const unit=invalid.inputMode==='decimal'?'最多一位小数':'整数';
  $('preview').textContent=invalid.type==='number'
   ?`${label}范围 ${invalid.min}–${invalid.max}（${unit}）`:'请检查从者配置';
  return;
 }
 const p=readForm(), i=Math.max(0,stage);
 const available=treeOrder.filter(t=>opening(t)<=i);
 const count=available.filter(t=>kintokiTeams(t,i,p).rows.length).length;
 $('preview').innerHTML=`<span>ATK <b>${fmt(atkOf(p))}</b></span><span>削弱 ${i*10}% 可击杀 <b>${count} / ${available.length}</b> 棵</span>`;
}
function fill(p){
 form.reset();
 draftAtk.clear();
 draftBoost.clear();
 for(const [k,v] of Object.entries(p)){
  if(k==='k')continue;
  field(k).value=String(k==='friend'?Number(v):v);
 }
 syncForm();
}
function readForm(){
 const p={k:true};
 for(const k of Object.keys(defaults)){
  if(k==='k')continue;
  const f=field(k);
  p[k]=k==='friend'?Boolean(+f.value):+f.value;
 }
 return p;
}
function save(p){
 player=p;
 try{localStorage.setItem(storageKey,JSON.stringify(p))}catch{}
 draw();
}
try{
 const stored=JSON.parse(localStorage.getItem(storageKey));
 const restored=savedPlayer(stored);
 if(restored){
  fill(restored);
  if(form.checkValidity()&&Array.from(form.querySelectorAll('select')).every(e=>e.selectedIndex>=0)){
   player=readForm();
   if(stored.ce!==player.ce||['bond','team','stars','bait'].some(key=>key in stored))localStorage.setItem(storageKey,JSON.stringify(player));
  }
 }
}catch{}
$('edit').onclick=()=>{
 fill(player);
 $('advanced').open=matchMedia('(min-width: 761px) and (min-height: 670px)').matches;
 $('settings').showModal();
 $('settings').scrollTop=form.querySelector('.scrollpad').scrollTop=0;
};
$('advanced').ontoggle=()=>{
 if($('advanced').open&&$('advanced').querySelector('summary')===document.activeElement){
  $('advanced').scrollIntoView({block:'nearest'});
 }
};
$('resetConfig').onclick=()=>{
 fill(defaults);
 $('settings').scrollTop=form.querySelector('.scrollpad').scrollTop=0;
};
$('cancel').onclick=()=>$('settings').close();
form.oninput=e=>{
 const {name,value}=e.target;
 if(name==='friend')field('g').value=draftBoost.get(value)??(+value?0:50);
 if(name==='ce')field('main').value=draftAtk.get(value)??ces[value][2];
 syncForm();
};
form.addEventListener('invalid',e=>{
 if($('advanced').contains(e.target))$('advanced').open=true;
},true);
form.onsubmit=e=>{e.preventDefault();save(readForm());$('settings').close()};
$('stage').onchange=e=>{stage=+e.target.value;draw()};
$('rail').onclick=e=>{if(e.target.matches('button')){stage=+e.target.value;draw()}};
narrow.onchange=()=>{stage=narrow.matches?0:-1;draw();if($('settings').open)syncForm()};

function cell(t,i,r,first){
 const {s,stop,dmg,gap}=r, pass=!stop&&gap>=0;
 const status=stop?'受限':!pass?'伤害不足':first?'首次达标':'可击杀';
 const diff=stop?'':(pass?'超出 ':'还差 ')+fmt(Math.abs(gap));
 const tip=boss(t)+'，削弱 '+10*i+'%，'+(stop||teamName(s)+' 保底 '+fmt(dmg)+'，'+status+'，'+diff)+'。查看配队';
 const compact=stage<0;
 const value=stop?`<span class="reason">${stop}</span>`:`<strong>${wan(dmg)}</strong>`;
 const support=stop||compact?'':`<span class="partners">${pair(s)}${teamName(s)}</span>`;
 const delta=Math.abs(gap);
 const amount=delta<100?fmt(delta):((pass?Math.floor(delta/100):Math.ceil(delta/100))/100).toFixed(2)+' 万';
 const margin=stop?'':`<span class="gap">${pass?'超':'差'} ${amount}</span>`;
 return `<td class="${stop?'blocked':pass?first?'first':'pass':'miss'}">
 <button data-t="${t}" data-i="${i}" aria-haspopup="dialog" aria-label="${tip}" title="${tip}">${value}${support}${!compact?margin:''}</button></td>`;
}
function draw(){
 $('playerName').textContent=(player.friend?'好友':'狂冠')+' · 坂田金时';
 $('stats').innerHTML=`<span>Lv.${player.lv}</span><span>${player.np} 宝</span><span>ATK ${fmt(atkOf(player))}</span><span>${pic(ces[player.ce][3])}${ces[player.ce][0]}</span>`;
 $('stage').value=stage;
 for(const b of $('rail').children)b.setAttribute('aria-pressed',+b.value===stage);
 const single=stage>=0;
 $('grid').classList.toggle('single',single);
 const headers=single?`<th scope="col"><div class="singleHead"><span>削弱 ${stage*10}%</span><span>辅助组合</span><span>与 HP 差值</span></div></th>`:range(0,7).map(i=>`<th scope="col" title="已通关 ${i} 场决断战">${i*10}%</th>`).join('');
 let html=`<thead><tr><th scope="col">空想树 <span>/ HP</span></th>${headers}</tr></thead><tbody>`,count=0;
 for(const t of treeOrder){
  const results=range(0,7).map(i=>kintokiTeams(t,i,player).best);
  const first=results.findIndex(r=>!r.stop&&r.gap>=0);
  const [cls,name,hp]=trees[t];
  html+=`<tr><th scope="row"><button class="tree" data-loot="${t}" title="查看${name}掉落" aria-haspopup="dialog" aria-label="${boss(t)}，HP ${fmt(hp)}，查看掉落">${badge(t)}<span>${cls} · ${name}<small>${fmt(hp)}</small></span>${icon('chest-icon','chest')}</button></th>`;
  if(t===7&&stage<4)html+=`<td class="locked" colspan="${single?1:4}"><span>${icon('lock')}${single?'40% 开放':'通关 4 场决断战后开放'}</span></td>`;
  for(const i of range(opening(t),7)){
   if(single&&i!==stage)continue;
   const r=results[i];if(!r.stop&&r.gap>=0)count++;
   html+=cell(t,i,r,i===first);
  }
  html+='</tr>';
 }
 $('grid').innerHTML=html+'</tbody>';
 $('stageInfo').textContent=stage===7?'70% 仅适用于最后一棵空想树':single?`削弱 ${stage*10}% · 可击杀 ${count} 棵`:'每通关 1 场决断战，特殊耐性降低 10%';
}
$('grid').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-loot'))openLoot(+b.dataset.loot);
 else openTeams(+b.dataset.t,+b.dataset.i);
};
function openLoot(t){
 const quest=lootQuests[t],qp=quest.qp/quest.runs/1e6;
 const makeTable=(data,title)=>`<table><thead><tr><th>${title}</th><th>掉落率</th><th>10 场期望</th><th>AP / 件</th></tr></thead>
 <tbody>${data.map(([id,n])=>{
  const rate=n/quest.runs;
  return `<tr><th scope="row"><span>${pic('item-'+id)}${lootNames[id]}</span></th><td>${(rate*100).toFixed(2)}%</td><td>${(rate*10).toFixed(2)}</td><td>${(quest.ap/rate).toFixed(2)}</td></tr>`;
 }).join('')}</tbody></table>`;
 $('lootTree').value=t;$('lootIcon').innerHTML=badge(t);
 $('sample').textContent='日服 · '+quest.ap+' AP · '+fmt(quest.runs)+' 场样本';
 $('materials').innerHTML=makeTable(quest.materials,'养成素材');
 $('otherLoot').innerHTML=makeTable(quest.extra,'其他物品')+`<div class="qp">${pic('item-1')}场均 ${(qp*100).toFixed(2)} 万 QP <span>每百万约 ${(quest.ap/qp).toFixed(2)} AP</span></div>`;
 $('lootSource').href='https://api.atlasacademy.io/nice/JP/quest/'+quest.id+'/1';
 if(!$('loot').open){$('lootDetails').open=false;$('loot').showModal()}
 $('loot').querySelector('.scrollpad').scrollTop=0;
}
$('lootTree').onchange=e=>openLoot(+e.target.value);
$('loot').onkeydown=e=>{
 if(e.target.tagName==='SELECT'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();openLoot(treeOrder[(treeOrder.indexOf(+$('lootTree').value)+(e.key==='ArrowLeft'?7:1))%8]);
};
draw();

// 主页配置仅在主页修改，推荐筛选只在本次弹窗内生效。
const view={rows:[],pick:0,choices:[]};
bindFilterPanel();
function selectScope(all){
 view.all=all;view.focusHero=null;
 $('teamBody').scrollTop=0;
 renderTeams();
}
function openTeams(t,i){
 const filters=defaultConfig(),primary=kintokiTeams(t,i,player);
 Object.assign(view,{t,i,filters,search:searchDefaults(),grouped:false,focusHero:null,cache:null,primary,primaryStage:i,small:null});
 buildFilterPanel();
 $('teamIcon').innerHTML=badge(t);
 $('treeTitle').textContent=boss(t);
 $('treeHp').textContent='HP '+fmt(trees[t][2]);
 $('detailStage').replaceChildren();
 for(const v of range(opening(t),7))add($('detailStage'),v,'削弱 '+v*10+'%');
 $('detailStage').value=i;
 selectScope(!primary.rows.length);
 $('teams').showModal();
 scrollToPick();
}
let pending;
function cancelJob(){
 pending?.worker?.terminate();pending=null;
}
$('teams').addEventListener('close',()=>{
 if($('teams').open)return;
 cancelJob();view.rows=[];view.choices=[];view.cache=null;
});
function recommendations(t,i,filters){
 const key=[t,i,filters.ce,filters.boost,!!filters.ownEnki].join();
 if(view.cache?.key===key){cancelJob();return view.cache.rows}
 if(pending?.key===key)return null;
 cancelJob();
 const job=pending={key};
 const complete=rows=>{
  if(pending!==job)return;
  cancelJob();view.cache={key,rows};renderTeams();
 };
 const fallback=()=>setTimeout(()=>{
  if(pending===job)complete(gather(t,i,player,filters));
 },0);
 try{
  const worker=job.worker=new Worker('team-worker.js');
  worker.onerror=e=>{e.preventDefault();worker.terminate();fallback()};
  worker.onmessage=({data:{players,data}})=>{
   if(pending!==job)return;
   const rows=[];
   for(let j=0;j<data.length;j+=4){
    const p=players[data[j]],s=keys[data[j+1]],dmg=data[j+2],flags=data[j+3];
    const mask=flags&3,star=(flags>>2)&3,taunt=!!(flags&16);
    rows.push({p,t,i,s,dmg,mask,star,taunt,demand:mask===3?2:+!!mask,pass:true,gap:dmg-trees[t][2],cost:star+Number(taunt)+Number(p.ce!==0)});
   }
   complete(rows);
  };
  worker.postMessage({t,i,player,config:filters});
 }catch{fallback()}
 return null;
}

function mechanic(t,i){
 if(t===0)return i<2?'开场回避、减攻 30% 并扣除 30 NP。枪龙娘可解除回避，弓南丁还可解除减攻。':i<4?'开场减攻 30%，扣除 30 NP。':'';
 if(t===1)return i<4?'首回合需 30 星。已检查技能和出星礼装。':'';
 if(t===2)return i<2?'打手必须第一个使用技能，避免宝具被封印。':'';
 if(t===3)return i<2?'开场减攻 20%。恩奇都先开 3 技能解除弱化。':'';
 if(t===4)return i<2?'金时宝具无视防御。恩奇都按枪冠解除防御强化计算。':'';
 if(t===5)return i<2?'开场随机睡眠。需要挡睡眠时，请按详情为奥伯龙装备嘲讽礼装。':'';
 if(t===6)return i<4?'开场获得 30 NP，已计入充能。':'';
 return i<=5?'光谱 40% 至 50% 阶段会限制非冠位从者，本表按冠位打手计算。':'额外职阶打手对光谱按 2 倍克制计算。';
}
$('groupToggle').onclick=()=>{view.grouped=!view.grouped;renderTeams(null)};
$('backGroups').onclick=()=>renderTeams(null);
function renderTeams(focusHero=view.focusHero){
 const {t,i,all,filters}=view,f=currentSearch();
 if(view.primaryStage!==i){
  view.primary=kintokiTeams(t,i,player);view.primaryStage=i;view.small=null;
 }
 const primary=view.primary,original=primary.best;
 $('mechanic').textContent=mechanic(t,i);
 $('shortfall').textContent=original.stop?'主页金时受限 · '+original.stop:original.gap<0?
  `主页金时还差 ${fmt(-original.gap)} 伤害（${teamName(original.s)}）。`:'';
 $('kintoki').setAttribute('aria-pressed',!all);
 $('everyone').setAttribute('aria-pressed',all);
 updateControls();
 if(!all)cancelJob();
 const choices=all?recommendations(t,i,filters):primary.rows;
 $('fewTeams').hidden=true;
 $('pickHeroes').disabled=$('pickHelpers').disabled=!choices;
 view.choices=choices||[];
 const {rows:matches,sizes}=searchTeams(view.choices,focusHero?{...f,dps:[focusHero]}:f);
 const group=all&&view.grouped;
 const grouped=group?groupTeams(matches):null;
 view.groups=grouped&&grouped.groups.size>1&&!focusHero?grouped.groups:null;
 view.focusHero=focusHero;
 const rows=view.groups?grouped.first:matches;
 $('groupToggle').hidden=!all;
 $('groupToggle').setAttribute('aria-pressed',group);
 $('backGroups').hidden=!focusHero;
 if(focusHero)$('backGroups').textContent='返回打手分组 · '+heroData[focusHero].nick+' '+fmt(rows.length)+' 组';
 for(const input of $('sizes').querySelectorAll('input')){
  input.nextElementSibling.querySelector('span').textContent=choices?fmt(sizes[input.value]):'';
 }
 view.rows=rows;
 $('matchCount').innerHTML=choices?`<b>${fmt(focusHero?rows.length:matches.length)}</b> 组可击杀`:'正在计算配队…';
 $('pager').hidden=rows.length<=pageSize;
 $('resultsPane').hidden=!rows.length;
 document.querySelector('.split').classList.toggle('empty',!rows.length);
 $('mobileList').replaceChildren();$('list').replaceChildren();
 if(!choices){
  $('detail').innerHTML='<div class="noTeam waiting"><span></span>正在计算所有打手的可用组合…</div>';
  return;
 }
 const active=!$('resetSearch').disabled;
 if(!all&&!active){
  const small=view.small??=gather(t,i,player,defaultConfig(),2).filter(r=>!r.p.k);
  if(small.length){
   const n=Math.min(...small.map(r=>teamSize(r.s)));
   $('fewTeams').hidden=false;
   $('fewTeams').textContent='其他打手有 '+fmt(small.filter(r=>teamSize(r.s)===n).length)+' 组'+n+' 人队，查看推荐';
   $('fewTeams').onclick=()=>{view.search.size=n;selectScope(true)};
  }
 }
 if(!rows.length){
  const ownSolo=all&&f.size===1&&!filters.ownEnki&&(!f.dps.length||f.dps.includes(143))&&!f.include.length&&!f.query&&!f.cls&&!f.color&&!f.area&&simulate(t,i,'solo',{...defaults,ce:filters.ce,main:ces[filters.ce][2],mc:player.mc,g:filters.boost,k:false}).pass;
  const title=!all&&!primary.rows.length?'当前金时配置无法击杀':'没有匹配的配队';
  const desc=ownSolo?'借用打手单人无法享受御主强化，可切换为自有小恩。':!all?'当前仅搜索金时配队。可在配队推荐中搜索全部打手。':f.query?'检查队员名称或编号，多位队员用空格分开。':'可尝试减少限制、更换礼装或调整削弱阶段。';
  $('detail').innerHTML=`<div class="noTeam"><h3>${title}</h3><p>${desc}</p><div id="emptyActions"></div></div>`;
  const action=(text,fn)=>{
   const b=document.createElement('button');b.textContent=text;b.onclick=fn;$('emptyActions').append(b);
  };
  if(ownSolo)action('切换为自有小恩',()=>{filters.ownEnki=1;renderTeams()});
  if(!all)action('在配队推荐中查找',()=>selectScope(true));
  if(focusHero)action('返回打手分组',()=>renderTeams(null));
  if(active)action('清空筛选',resetSearch);
  return;
 }
 showPage(0);
}
const pageSize=60;
$('prevPage').onclick=()=>showPage(view.offset-pageSize);
$('nextPage').onclick=()=>showPage(view.offset+pageSize);
function jumpPage(){
 const max=Math.ceil(view.rows.length/pageSize);
 const page=Math.min(max,Math.max(1,Math.trunc(+$('pageIndex').value)||1));
 if(max)showPage((page-1)*pageSize);
}
$('pageIndex').onchange=jumpPage;
$('pageIndex').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jumpPage();e.target.select()}};
function showPage(selected){
 const {rows,all}=view;
 if(selected<0||selected>=rows.length)return;
 view.offset=Math.floor(selected/pageSize)*pageSize;
 const end=Math.min(rows.length,view.offset+pageSize);
 $('prevPage').disabled=!view.offset;
 $('nextPage').disabled=end===rows.length;
 $('pageCount').textContent=$('pageIndex').max=Math.ceil(rows.length/pageSize);
 $('pageIndex').value=Math.floor(selected/pageSize)+1;
 const cards=[],options=[];
 for(let j=view.offset;j<end;j++){
  const r=rows[j]=expandTeam(rows[j]);
  const name=teamName(r.s),damage=wan(r.dmg)+' 万',h=cardOf(r);
  const top=all?`<b>${h.nick}</b><small class="origin">${r.p.friend?'助战':'自有'}</small><span>${name}</span>`:`<b>${name}</b>`;
  const extra=[r.cfg.mode==='charge'&&![143,386].includes(heroId(r.p))&&'初始 NP 绊礼装',r.star&&'出星',r.taunt&&'嘲讽',r.demand&&'辅助绊'].filter(Boolean).join('、');
  const sub=damage+(extra?' · 需'+extra:'');
  const label=view.groups?fmt(view.groups.get(heroId(r.p)))+' 组':teamSize(r.s)+' 人';
  options.push(`<option value="${j}">${label} · ${all?h.nick+' · ':''}${name}　${sub}</option>`);
  cards.push(`<button data-row="${j}">${all||teamSize(r.s)===1?pic(h.id,'face'):pair(r.s)}<span>${top}<small class="sub">${sub}</small></span><small class="sizeTag">${label}</small></button>`);
 }
 $('mobileList').innerHTML=options.join('');
 $('list').innerHTML=cards.join('');
 pickTeam(selected);
 scrollToPick();
}
function scrollToPick(){
 const chosen=$('list').children[view.pick-view.offset];
 if(chosen)$('list').scrollTop=chosen.offsetTop-9;
}
function pickTeam(j){
 const buttons=$('list').children;
 if(buttons[view.pick-view.offset])buttons[view.pick-view.offset].setAttribute('aria-pressed','false');
 view.pick=j;$('mobileList').value=j;
 buttons[j-view.offset].setAttribute('aria-pressed','true');
 renderDetail();
 $('detail').scrollTop=0;
}
const memberLabel=(r,j)=>(r.slot===j+1?'好友':'')+supports[lineups[r.s][j]].nick;
function chargeText(r){
 const {start,loss,bonus,self,supply}=r.gauge;
 return [`初始 ${start}`,loss&&`开场扣 ${Math.min(loss,start)}`,bonus&&`关卡 +${bonus}`,self&&`自充 +${self}`,supply&&`辅助 +${supply}`].filter(Boolean).join('，');
}
function teamNotes(r){
 const {p,s,t,i,star,g,cfg,oc,down,gauge}=r,id=heroId(p),h=cardOf(r),members=lineups[s];
 const notes=[];
 notes.push(`充能合计 ${gauge.total}%（${chargeText(r)}）。初始含魔力装填 ${cfg.append}%、冠位 ${cfg.start}%。`);
 if(h.note)notes.push(h.note);
 if(h.id===386&&members.includes('N'))notes.push('狂呆不受诺克 3 的蓝卡封印影响。');
 if(h.id===391||h.id===312||h.id===394||h.id===448)notes.push('当前按'+(h.aoe?'全体':'单体')+'宝具计算，请按上方流程选择对应形态。');
 if(h.aff.includes(classes[t]))notes.push('对'+trees[t][0]+'攻击适性按满级 +30% 计算。');
 if(h.aoe&&i>=3)notes.push('光炮额外降防 '+(i===3?20:50)+'%，降防合计最多计 100%。');
 if(members.includes('E'))notes.push('枪龙娘 1 技能加攻 20%'+(h.traits.includes(2)?'，女性打手再加 20%':'')+'。2 技能降防 20% 并解除一个强化。3 技能只对她自己生效。');
 if(members.includes('x289'))notes.push('水阿比 3 先开，按睡眠及降防命中计算。');
 if(t===2&&i<2)notes.push('打手先用技能，避免宝具封印。');
 if(t===0&&i<2&&members.includes('S'))notes.push('弓南丁 1 解除回避和减攻。');
 if(r.taunt)notes.push('奥伯龙须带开场嘲讽礼装，以精神异常无效挡睡眠。');
 if(t===1&&i<4)notes.push(`出星合计 ${r.stars}，${star?'含 '+star+' 张出场 20 星礼装。':'无需出星礼装。'}`);
 if(p.friend&&!members.length)notes.push('借用打手单人不计自有前排御主强化，按 0% 计算。');
 else if(g>0)notes.push((p.friend?'自有前排至少一位冠位辅助':'自有冠位'+h.nick)+'须提供 '+g+'% 御主强化。');
 if(members.includes('N'))notes.push('其他从者技能用完再开诺克 2。'+(contractApplies(p)?'随后开诺克 1 充能 30%。'+(p.k?'金时别开 3。':''):'打手可能抵抗封印，不计 50% 攻击和额外充能。'));
 if(oc>1)notes.push('宝具效果按 OC'+oc+' 计算。');
 if(down)notes.push('已扣除开场减攻 '+down*100+'%。');
 if(r.demand)notes.push('标注羁绊礼装的辅助须为冠位，额外绊位选原效果。');
 return notes;
}
function renderDetail(){
 const r=view.rows[view.pick],{p,s,star,cfg}=r;
 const {ce,main,reward}=p,id=heroId(p),h=cardOf(r),hero=h.nick;
 const heroSteps=id===143&&r.t===3&&r.i<2?'强化 3、1、2':h.skills==='任一技能'&&!(r.t===2&&r.i<2)?'可跳过':h.skills;
 const members=lineups[s];
 const support=members.map((k,j)=>{
  const slot=r.taunt&&k==='O'&&j===members.indexOf('O')?'嘲讽礼装（如看板娘）':j<star?'出场 20 星礼装（如满破至锦鲤鱼图）':'任意加成礼装';
  return `<div class="unit">${pic(supports[k].id)}<span><b>${memberLabel(r,j)}</b><small>${slot}${cfg.bonds[j]?'<br>羁绊礼装 · '+supports[k].bond:''}</small></span></div>`;
 }).join('');
 const sequence=[[hero,heroSteps],...members.map((k,j)=>[memberLabel(r,j),k==='N'&&contractApplies(p)?'3、2、1':supports[k].steps,k]).sort((a,b)=>Number(a[2]==='N')-Number(b[2]==='N')),['极地服','2'],[hero,'宝具']];
 const color=colorName(h);
 $('detail').innerHTML=`
  ${view.groups?`<div class="groupLead"><span>${h.nick} · ${fmt(view.groups.get(id))} 组，当前显示首组</span><button id="openGroup">查看全部配队</button></div>`:''}
  <div class="score"><div><small>保底伤害</small><strong>${fmt(r.dmg)}</strong></div><div><small>超出 HP</small><b>+${fmt(r.gap)}</b></div>
   <div><small>达标门槛</small><b>${r.minNP} 宝</b> <small>ATK ${fmt(r.atk)}</small></div>
  </div>
  <div class="hero">${pic(h.id)}<div><b>${p.friend?'好友':'自有'} · ${h.title}</b>
  <small><span>Lv.${p.lv} · ${p.np} 宝 · 芙芙 +${p.fou}</span><span>${colorName(h)+(h.aoe?'光炮':'单体')} · 绊 10+ · 御主强化 ${r.g}%</span></small></div>
  <button class="primary" id="openSim" aria-haspopup="dialog">${icon('tune-icon')}伤害模拟</button></div>
  <div class="equipment"><div class="equip">${pic(ces[ce][3])}<div><small>普通 · ATK +${main}</small>${ces[ce][1]}${ce===0?'等':''}</div></div>
   <div class="equip">${pic('ce1565')}<div><small>报酬 · ATK +${reward}</small>狼的故事等</div></div>
   <div class="equip"><div><small>羁绊 · ATK +100</small>${cfg.mode==='charge'?'初始 NP 50%':h.bond}</div></div>
  </div>
  <div class="helpers">${support||'<span>单人队 · 无需辅助</span>'}</div>
  <section class="run"><h3>首回合操作 <small>技能 Lv.10${members.length?'，单体增益给'+hero:''}</small></h3>
   <ol style="--actions:${sequence.length}">${sequence.map(([who,action])=>`<li><span>${who}</span><b>${action}</b></li>`).join('')}</ol>
   <ul>${teamNotes(r).map(note=>`<li>${note}</li>`).join('')}</ul>
  </section>
  <details class="limits"><summary>伤害门槛与星图</summary>
   <p>固定 ${p.np} 宝时需 ATK ${fmt(r.minAtk)}，固定 ATK ${fmt(r.atk)} 时${r.minNP>0?'需 '+r.minNP+' 宝':'5 宝仍不足'}。两项门槛分别计算。</p>
   <p>职阶${color} ${p.cb}%、宝威 ${p.cn}%，冠位${color} ${p.gb}%，极地服 Lv.${p.mc}，御主强化 ${r.g}%。${h.cls==='枪'?'按枪冠效果计算。':''}</p></details>`;
 if(view.groups)$('openGroup').onclick=()=>renderTeams(id);
 $('openSim').onclick=()=>openSimulator(r);
}
$('list').onclick=e=>{const row=e.target.closest('button');if(row)pickTeam(+row.dataset.row)};
$('mobileList').onchange=e=>pickTeam(+e.target.value);
$('detailStage').onchange=e=>{view.i=+e.target.value;$('teamBody').scrollTop=0;renderTeams()};
for(const id of ['kintoki','everyone'])$(id).onclick=()=>{
 if(view.all===(id==='everyone'))return;
 selectScope(id==='everyone');
};
