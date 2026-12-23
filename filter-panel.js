'use strict';

function segments(name,options,prefix=name){
 return options.map(([value,label])=>`
  <input class="srOnly" type="radio" id="${prefix}-${value}" name="${name}" value="${value}">
  <label for="${prefix}-${value}">${label}</label>`).join('');
}

function buildFilterPanel(t,player){
 $('heroOptions').innerHTML=[51,143,...extraHeroes(t)].map(id=>`
  <input class="srOnly" type="checkbox" name="dps" id="hero-${id}" value="${id}">
  <label for="hero-${id}">${pic(id)}${heroData[id].nick}<span></span></label>`).join('');
 $('ceOptions').innerHTML=segments('ce',ceIds.map(id=>[id,ces[id][0]]));
 $('enkiOptions').innerHTML=segments('ownEnki',[[0,'借用'],[1,'自有']]);
 const boosts=player.g>0&&player.g<50?[0,player.g,50]:[0,50];
 $('boostOptions').innerHTML=segments('boost',boosts.map(v=>[v,v+'%']));
}

function updateFilterPanel({dps,ce,boost,ownEnki=0},counts){
 $('anyDps').setAttribute('aria-pressed',!dps.length);
 for(const input of $('heroOptions').querySelectorAll('input')){
  const id=+input.value,count=counts.get(id)||0;
  input.checked=dps.includes(id);
  input.nextElementSibling.querySelector('span').textContent=count;
  input.setAttribute('aria-label',heroData[id].nick+' '+count+' 组配队');
 }
 $('ce-'+ce).checked=true;
 $('ownEnki-'+Number(ownEnki)).checked=true;
 $('boost-'+boost).checked=true;
}

function bindFilterPanel(change){
 $('anyDps').onclick=()=>change('dps',[]);
 $('filterPanel').onchange=e=>{
  const {name,value}=e.target;
  if(name==='dps'){
   const selected=$('heroOptions').querySelectorAll('input:checked');
   change(name,Array.from(selected,el=>+el.value));
  }else change(name,+value);
 };
}
