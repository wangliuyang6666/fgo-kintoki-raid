'use strict';
const simForm=$('simForm');
const simField=name=>simForm.elements.namedItem(name);
let currentTeam;
const simAtk=new Map();
function numberField(name,title,value,max,step=1,disabled=false){
 return `<label>${title}<input type="number" required name="${name}" min="0" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}" value="${value}" ${disabled?'disabled':''}></label>`;
}
function selectField(name,title,value,options,cl=''){
 return `<label class="${cl}">${title}<select name="${name}">${options.map(([v,label])=>`<option value="${v}" ${v===value?'selected':''}>${label}</option>`).join('')}</select></label>`;
}
function openSimulator(r){
 currentTeam=r;
 $('simContext').textContent=`${boss(r.t)} · 削弱 ${r.i*10}% · HP ${fmt(trees[r.t][2])}`;
 resetSimulator();
 $('simulator').showModal();
 simForm.scrollTop=0;
}
function resetSimulator(){
 const r=currentTeam,{p,s,cfg}=r,h=cardOf(r),id=heroId(p),members=lineups[s];
 simAtk.clear();
 simAtk.set(p.ce,p.main);
 const card=colorName(h),borrowedSolo=p.friend&&!members.length;
 const units=members.map((k,j)=>`<label class="bondUnit">${pic(supports[k].id)}<span><b>${memberLabel(r,j)}</b><small>${supports[k].bond}</small></span><input type="checkbox" name="bond${j}" ${cfg.bonds[j]?'checked':''} aria-label="${memberLabel(r,j)}携带羁绊礼装"></label>`).join('');
 const grandSkill=h.cls==='枪'?'枪冠 · 一刺穿城':h.cls==='弓'?'弓冠 · 雕之眼':'';
 simForm.innerHTML=`<section>
   <h3>${pic(h.id)}${p.friend?'好友':'自有'} · ${h.nick}<small>${members.length?teamName(s):'单人队'}</small></h3>
   <div class="fields">
    ${selectField('lv','从者等级',p.lv,range(100,120).map(v=>[v,'Lv.'+v]))}
    ${selectField('np','宝具等级',p.np,range(1,5).map(v=>[v,v+' 宝']))}
    ${numberField('fou','芙芙 ATK',p.fou,2000)}
    ${selectField('friendship','羁绊等级',cfg.friendship,range(0,10).map(v=>[v,v===10?'10 以上':v+' 级']))}
   </div>
  </section>
  <section>
   <h3>打手礼装</h3>
   <div class="fields">
    ${selectField('ce','普通礼装',p.ce,ceIds.map(v=>[v,ces[v][0]]))}
    ${numberField('main','普通礼装 ATK',p.main,ces[p.ce][2])}
    ${numberField('reward','报酬礼装 ATK',p.reward,2000)}
    ${selectField('mode','羁绊礼装',cfg.mode,[['off','不携带'],['effect','原效果'],['charge','初始 NP 50%']])}
   </div>
   <p class="simNote" id="ceHint"></p>
   ${units?`<h4>辅助羁绊礼装 <small>勾选启用原效果</small></h4><div class="bondUnits">${units}</div>`:''}
  </section>
  <section>
   <h3>星图与御主技能</h3>
   <div class="fields">
    ${numberField('cb','职阶'+card+' %',p.cb,20,.1)}
    ${numberField('cn','职阶宝威 %',p.cn,10,.1)}
    ${numberField('gb','冠位'+card+' %',p.gb,50,.1)}
    ${numberField('start','冠位初始 NP %',cfg.start,10,.1)}
    ${numberField('append','魔力装填 %',cfg.append,20)}
    ${selectField('mc','极地服技能',p.mc,range(0,10).map(v=>[v,v?'Lv.'+v:'不使用']))}
    ${numberField('g','御主强化 %',r.g,50,.1,borrowedSolo)}
    ${h.aff.includes(classes[r.t])?numberField('affinity','对'+trees[r.t][0]+'攻击适性 %',cfg.affinity,30):''}
   </div>
   ${grandSkill?`<label class="grandSwitch"><input type="checkbox" name="grand" checked>${grandSkill}</label>`:''}
   ${borrowedSolo?'<p class="simNote">借用打手单人时，御主强化固定为 0%。</p>':''}
  </section>
  <details class="limits"><summary>充能、伤害门槛与计算明细</summary><div id="simMath"></div></details>`;
 updateSimulation();
 simForm.scrollTop=0;
}
function updateSimulation(){
 const r=currentTeam,{t,i,s}=r,mode=simField('mode').value;
 const num=k=>Number(simField(k).value);
 const ce=num('ce');
 simField('main').max=ces[ce][2];
 simAtk.set(ce,simField('main').value);
 const effect=mode==='effect'?cardOf(r).bond:'初始 NP +50%';
 $('ceHint').textContent=(ce?'满破黑杯宝威 +80%。':'普通礼装只计 ATK。')+(mode==='off'?'未装备羁绊礼装。':'羁绊礼装 ATK +100，'+effect+'。');
 const result=$('simResult'),math=$('simMath');
 const invalid=simForm.querySelector('input:invalid');
 if(invalid){
  result.className='insufficient';
  result.textContent=invalid.labels[0].firstChild.textContent+' 请填写 0–'+invalid.max+(invalid.step==='1'?' 的整数':'，最多一位小数');
  math.textContent='请先检查输入值。';
  return;
 }
 const p={...r.p};
 for(const k of ['lv','np','fou','ce','main','reward','cb','cn','gb','g','mc'])p[k]=num(k);
 const bonds=lineups[s].map((_,j)=>simField('bond'+j).checked);
 const cfg={mode,bonds,friendship:num('friendship'),append:num('append'),start:num('start'),grand:simField('grand')?.checked??true};
 if(simField('affinity'))cfg.affinity=num('affinity');
 const v=simulate(t,i,s,p,cfg);
 if(v.stop){
  result.className='insufficient';
  result.textContent='无法完成首回合击杀 · '+v.stop;
  math.textContent='当前配置无法处理开场机制。';
  return;
 }
 const {gap,atk,pass,gauge,issue,factors:f}=v;
 const help=v.slot>0&&v.slot!==r.slot?'需借好友'+supports[lineups[s][v.slot-1]].nick+' · ':'';
 const pct=v=>Number((v*100).toFixed(2))+'%';
 const reason=issue==='充能不足'?'NP 还差 '+Number((100-gauge.total).toFixed(1))+'%':issue==='冠位绊位冲突'?'同职阶原效绊位需要空余助战':issue?issue+'，请取下羁绊礼装':pass?'可击杀':'伤害不足';
 result.className=pass?'':'insufficient';
 result.innerHTML=`<div class="simNumbers">
   <div><small>${issue?'理论最低伤害':'最低伤害'} · 乱数 0.9</small><strong>${fmt(v.dmg)}</strong></div>
   <div><small>${gap>=0?'超出 HP':'还差伤害'}</small><b>${gap>=0?'+':''}${fmt(Math.abs(gap))}</b></div>
   <div><small>首回合充能</small><b>${Number(gauge.total.toFixed(1))}%</b></div>
  </div>
  <div class="simVerdict"><b>${help}${reason}</b><span>ATK ${fmt(atk)} · ${v.minNP===-1?'5 宝仍不足':'伤害需 '+v.minNP+' 宝'}</span></div>`;
 math.innerHTML=`<p>${chargeText(v)}。首回合充能为可用总量，超过 100% 的部分不依赖额外 OC。</p>
   <p>固定 ${p.np} 宝需总 ATK ${fmt(v.minAtk)}。当前基础 ATK ${fmt(growth[heroId(p)][p.lv-100])}，冠位 +1,000，芙芙 +${fmt(p.fou)}，礼装合计 +${fmt(p.main+p.reward+(mode==='off'?0:100))}。</p>
   <p>卡性能提升 ${pct(f.card-1)}，攻击净提升 ${pct(f.attack-1)}，宝威 ${pct(f.np)} × ${f.amp}，威力与特攻状态合计 ${pct(f.power-1)}，固定伤害 +${f.flat}。</p>
   <p>职阶、天地人及宝具特攻倍率合计 ×${Number(f.eff.toFixed(4))}，光炮专属降防 ${pct(f.aoe)}，敌方剩余有效防御 ${pct(f.defense)}。</p>
   <p>沿用配队的技能、出星及嘲讽要求。最低伤害向下取整，击杀还需满足充能和礼装条件。</p>`;
}
simForm.oninput=e=>{
 if(e.target.name==='ce'){
  const ce=Number(e.target.value);
  simField('main').value=simAtk.get(ce)??ces[ce][2];
 }
 updateSimulation();
};
simForm.onsubmit=e=>e.preventDefault();
$('resetSim').onclick=resetSimulator;
$('simDone').onclick=()=>$('simulator').close();
