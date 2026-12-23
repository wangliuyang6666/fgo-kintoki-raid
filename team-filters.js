'use strict';

function recommendationFilters(player){
 return {dps:[],ce:player.ce,boost:player.g};
}
function filterTeams(teams,dps=[],size=0,partner=''){
 const counts=new Map(),sizes=[0,0,0,0],rows=[];
 for(const r of teams){
  const members=lineups[r.s];
  if(partner==='noO'?members.includes('O'):partner&&!members.includes(partner))continue;
  const id=heroId(r.p),n=teamSize(r.s),selected=!dps.length||dps.includes(id);
  if(selected){sizes[0]++;sizes[n]++}
  if(size&&n!==size)continue;
  counts.set(id,(counts.get(id)||0)+1);
  if(selected)rows.push(r);
 }
 return {rows,counts,sizes};
}
function recommendedTeams(t,i,player,filters){
 return filterTeams(gather(t,i,player,filters),filters.dps,filters.size,filters.partner);
}
