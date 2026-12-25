'use strict';

function segments(name,options,prefix=name){
 return options.map(([value,label])=>`
  <input class="srOnly" type="radio" id="${prefix}-${value}" name="${name}" value="${value}">
  <label for="${prefix}-${value}">${label}</label>`).join('');
}

const roleClasses=['剑','弓','枪','骑','术','杀','狂','裁','仇','月','他','降','伪','兽'];
const defaultConfig=()=>({...recommendationFilters(player),ownEnki:0});
const currentSearch=()=>view.all?view.search:{...view.search,dps:[],color:0,area:'',cls:''};
function buildFilterPanel(){
 $('teamQuery').value='';
 $('filterPanel').hidden=true;
 $('filterToggle').setAttribute('aria-expanded','false');
 $('ceOptions').innerHTML=segments('ce',ceIds.map(id=>[id,ces[id][0]]));
 $('enkiOptions').innerHTML=segments('ownEnki',[[0,'借用'],[1,'自有']]);
 const boosts=player.g>0&&player.g<50?[0,player.g,50]:[0,50];
 $('boostOptions').innerHTML=segments('boost',boosts.map(v=>[v,v+'%']));
 $('colors').innerHTML=segments('color',[[0,'全部'],[2,'红'],[1,'蓝'],[3,'绿']]);
 $('areas').innerHTML=segments('area',[['','全部'],['one','单体'],['all','光炮']]);
 $('sizes').innerHTML=segments('size',[0,1,2,3].map(n=>[n,(n?n+' 人':'全部')+'<span></span>']));
 $('helperMode').innerHTML=segments('mode',[['include','指定'],['exclude','排除']]);
 for(const id of ['classSelect','pickerClass']){
  $(id).replaceChildren(new Option('全部职阶',''));
  for(const cls of roleClasses)add($(id),cls,cls+'阶');
 }
}
function token(label,key,index='',u){
 return `<button data-key="${key}" data-index="${index}" aria-label="移除${label}">${u?pic(u.id):''}${label}${icon('close-icon')}</button>`;
}
function unitTokens(f,role=''){
 const list=[];
 if(role!=='helpers')f.dps.forEach((id,j)=>list.push(token('打手 · '+heroData[id].nick,'dps',j,heroData[id])));
 if(role!=='heroes'){
  for(const key of ['include','exclude'])f[key].forEach((k,j)=>{
   if(key==='exclude'&&k==='O'&&!role)return;
   list.push(token((key==='include'?'辅助':'排除')+' · '+supports[k].nick,key,j,supports[k]));
  });
 }
 return list;
}
function updateControls(){
 const f=currentSearch(),cfg=view.filters,defaults=defaultConfig();
 $('pickHeroes').hidden=$('recommendOptions').hidden=!view.all;
 $('pickHeroes').classList.toggle('chosen',!!f.dps.length);
 $('pickHelpers').classList.toggle('chosen',!!(f.include.length+f.exclude.length));
 $('plainOnly').checked=f.plain;
 $('noBond').checked=f.noBond;
 $('withoutO').checked=f.exclude.includes('O');
 $('sortTeams').value=f.order;
 $('classSelect').value=f.cls;
 for(const input of $('teamSearch').querySelectorAll('input[type=radio]')){
  input.checked=String(cfg[input.name]??f[input.name])===input.value;
 }
 const tokens=unitTokens(f);
 const extra=[];
 if(view.all){
  if(cfg.ce!==defaults.ce)extra.push(token(ces[cfg.ce][0],'ce'));
  if(cfg.boost!==defaults.boost)extra.push(token('强化 '+cfg.boost+'%','boost'));
  if(cfg.ownEnki)extra.push(token('自有小恩','ownEnki'));
  if(f.color)extra.push(token(['','蓝卡','红卡','绿卡'][f.color],'color'));
  if(f.area)extra.push(token(f.area==='one'?'单体':'光炮','area'));
  if(f.cls)extra.push(token(f.cls+'阶','cls'));
 }
 if(f.plain)extra.push(token('辅助无需特殊礼装','plain'));
 $('filterNum').textContent=extra.length||'';
 $('filterToggle').classList.toggle('chosen',!!extra.length);
 $('activeFilters').innerHTML=tokens.concat(extra).join('');
 $('activeFilters').hidden=!(tokens.length+extra.length);
 $('resetSearch').disabled=!(tokens.length||extra.length||f.noBond||f.query||f.size||f.exclude.length||f.order!=='recommended'||view.all&&view.grouped);
}
function resetSearch(){
 view.search=searchDefaults();
 view.grouped=false;view.focusHero=null;
 view.filters=defaultConfig();
 $('teamQuery').value='';
 renderTeams();
}
function bindFilterPanel(){
 $('filterToggle').onclick=()=>{
  $('filterPanel').hidden=!$('filterPanel').hidden;
  $('filterToggle').setAttribute('aria-expanded',!$('filterPanel').hidden);
 };
 $('resetSearch').onclick=resetSearch;
 $('teamSearch').onchange=e=>{
  const {name,value,id,checked}=e.target,f=view.search;
  if(['ce','boost','ownEnki'].includes(name))view.filters[name]=+value;
  else if(name)f[name]=name==='area'?value:+value;
  else if(id==='withoutO'){
   f.exclude=f.exclude.filter(k=>k!=='O');
   if(checked){f.exclude.push('O');f.include=f.include.filter(k=>k!=='O')}
  }else if(id==='plainOnly')f.plain=checked;
  else if(id==='noBond')f.noBond=checked;
  else if(id==='classSelect')f.cls=value;
  else if(id==='sortTeams')f.order=value;
  else return;
  renderTeams();
 };
 $('activeFilters').onclick=e=>{
  const item=e.target.closest('[data-key]');
  if(!item)return;
  const {key,index}=item.dataset;
  if(index!==''){view.search[key].splice(+index,1);if(key==='dps')view.focusHero=null}
  else if(key in view.filters)view.filters[key]=defaultConfig()[key];
  else view.search[key]=searchDefaults()[key];
  renderTeams();
 };
 let timer;
 const update=()=>{
  clearTimeout(timer);
  if(view.search.query===$('teamQuery').value)return;
  view.search.query=$('teamQuery').value;renderTeams();
 };
 $('teamQuery').oninput=e=>{
  clearTimeout(timer);
  if(!e.isComposing)timer=setTimeout(update,90);
 };
 $('teamQuery').oncompositionend=update;
 $('teamQuery').onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();update()}
  if(e.key==='Escape'&&e.target.value){e.preventDefault();e.target.value='';update()}
 };
 $('picker').addEventListener('close',()=>{if(!$('picker').open)draft=null});
 $('pickHeroes').onclick=()=>openPicker('heroes');
 $('pickHelpers').onclick=()=>openPicker('helpers');
 $('unitQuery').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();$('unitGrid').querySelector('button:not(:disabled)')?.click()}};
 $('unitQuery').oninput=()=>{
  if($('unitQuery').value.trim())$('onlyHits').checked=false;
  drawPicker(true);
 };
 $('pickerClass').onchange=$('onlyHits').onchange=()=>drawPicker(true);
 $('helperMode').onchange=e=>{draft.mode=e.target.value;drawPicker()};
 $('unitGrid').onclick=e=>{
  const item=e.target.closest('[data-unit]');if(!item)return;
  const k=item.dataset.unit;
  if(draft.role==='heroes'){
   if(draft.dps.includes(+k))draft.dps=draft.dps.filter(v=>v!==+k);
   else draft.dps.push(+k);
  }else if(draft.mode==='exclude'){
   draft.include=draft.include.filter(v=>v!==k);
   if(draft.exclude.includes(k))draft.exclude=draft.exclude.filter(v=>v!==k);
   else draft.exclude.push(k);
  }else{
   draft.exclude=draft.exclude.filter(v=>v!==k);
   if(draft.include.length===2)draft.include=draft.include.filter(v=>v!==k);
   else draft.include.push(k);
  }
  drawPicker(false,k);
 };
 $('pendingUnits').onclick=e=>{
  const item=e.target.closest('[data-key]');if(!item)return;
  draft[item.dataset.key].splice(+item.dataset.index,1);drawPicker();
 };
 $('clearUnits').onclick=()=>{
  if(draft.role==='heroes')draft.dps=[];
  else {draft.include=[];draft.exclude=[]}
  drawPicker();
 };
 $('applyUnits').onclick=()=>{
  const {role,dps,include,exclude}=draft;
  Object.assign(view.search,role==='heroes'?{dps}:{include,exclude});
  $('picker').close();renderTeams(role==='heroes'?null:view.focusHero);
 };
}
let draft;

function openPicker(role){
 const heroes=role==='heroes',f=currentSearch();
 draft={role,mode:'include',dps:[...f.dps],include:[...f.include],exclude:[...f.exclude]};
 $('pickerTitle').textContent=heroes?'选择打手':'选择辅助';
 $('pickerHelp').textContent=heroes?'可多选，显示其中任一打手的配队':'最多指定两位，重复点选可指定双辅助';
 $('helperMode').hidden=heroes;
 $('mode-include').checked=true;
 $('unitQuery').value=$('pickerClass').value='';
 $('onlyHits').checked=true;
 if(heroes)draft.counts=searchTeams(view.choices,f,role).counts;
 else {
  // 先保留当前打手、人数和关键词，再根据已指定的第一位辅助计算第二位的可选数量。
  const params={...f,include:[],exclude:[],order:'recommended'};
  if(view.focusHero)params.dps=[view.focusHero];
  draft.lineups=searchTeams(view.choices,params).rows.map(r=>lineups[r.s]);
 }

 drawPicker(true);
 $('picker').showModal();
}
function drawPicker(reset=false,focusKey){
 const heroes=draft.role==='heroes',units=heroes?heroData:supports;
 const query=normalizeSearch($('unitQuery').value.trim()),cls=$('pickerClass').value;
 const picked=k=>heroes?draft.dps.includes(k):draft[draft.mode].includes(k);
 if(!heroes){
  const first=draft.mode==='include'&&draft.include.length===1?draft.include[0]:null;
  const key=first||'all';
  if(draft.countKey!==key){
   draft.countKey=key;
   draft.counts=new Map();
   const add=k=>{if(k)draft.counts.set(k,(draft.counts.get(k)||0)+1)};
   for(const [a,b] of draft.lineups){
    if(!first){add(a);if(a!==b)add(b)}
    else if(a===first)add(b);
    else if(b===first)add(a);
   }
  }
  $('pickerHelp').textContent=first?'下方显示与'+supports[first].nick+'搭配的组数，可再选一位':draft.mode==='exclude'?'排除含有所选辅助的配队':'最多指定两位，重复点选可指定双辅助';
 }
 const count=k=>draft.counts.get(k)||0;
 const ids=(heroes?heroIds:pool).filter(k=>{
  const unit=units[k];
  return (!cls||unit.cls===cls)&&searchMatch(unit,query)&&(!$('onlyHits').checked||count(k)||picked(k));
 }).sort((a,b)=>Number(normalizeSearch(units[b].nick)===query)-Number(normalizeSearch(units[a].nick)===query)||count(b)-count(a)||units[a].id-units[b].id);
 const tokens=unitTokens(draft,draft.role);
 $('pendingUnits').hidden=!tokens.length;
 $('pendingUnits').innerHTML=tokens.join('');
 $('clearUnits').disabled=!tokens.length;
 $('unitTotal').textContent=heroes?'已选 '+draft.dps.length+' 位':'指定 '+draft.include.length+'/2 · 排除 '+draft.exclude.length;
 $('unitGrid').innerHTML=ids.map(k=>{
  const u=units[k],active=picked(k),full=!heroes&&draft.mode==='include'&&draft.include.length===2&&!active;
  const twice=active&&!heroes&&draft.mode==='include'&&draft.include[0]===draft.include[1];
  return `<button data-unit="${k}" aria-pressed="${active}" ${full?'disabled':''} title="${u.title} · #${u.id}">
    <img src="assets/${u.id}.png" alt="" loading="lazy" width="40" height="40">
    <span><b>${u.nick}${twice?' ×2':''}</b><small>${u.cls} · ${fmt(count(k))} 组</small></span>
    </button>`;
 }).join('')||'<p>没有匹配的从者，请更换关键词或职阶。</p>';
 if(reset)$('unitGrid').scrollTop=0;
 if(focusKey)$('unitGrid').querySelector('[data-unit="'+focusKey+'"]')?.focus({preventScroll:true});
}
