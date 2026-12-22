import {noun} from './lema.js';

export function regionalRound(words,games,index,progress={}){
 if(index===0)return words.slice(0,10);
 if(games[index]==='repaso'){
  // Revisit mistakes and unfamiliar words first. Keep the regional order within the round.
  const score=p=>progress[p.id]?.c||0;
  const selected=new Set([...words].sort((a,b)=>score(a)-score(b)).slice(0,10));
  return words.filter(p=>selected.has(p));
 }
 const remaining=words.slice(10);
 const articles=games.indexOf('articulo');
 const reserved=articles<0?[]:remaining.filter(noun).slice(0,8);
 if(index===articles)return reserved;
 const others=remaining.filter(p=>!reserved.includes(p));
 const start=(index-1-(articles>0&&index>articles?1:0))*8;
 const round=others.slice(start,start+8);
 return round.concat(words.slice(0,8-round.length));
}

// Coordinates are relative to the bottom edge of the compact header.
export function visibleStage(rects,edge){
 const i=rects.findLastIndex(rect=>rect.bottom<edge);
 return rects[i+1]?.top<edge+110?-1:i;
}

export function stageOpen(g,i){
 return i===0||(g.niv.includes('B1')&&g.rs?.[i-1]===6);
}
export function stamps(g){
 return Array.from({length:6},(_,i)=>g.rs?.[i]===6).filter(Boolean).length;
}
export function advanceSwiss(g,[stage,game]){
 const progress=g.rs??={};
 if(stage<0||stage>=6||game<0||game>=6||!stageOpen(g,stage)||(progress[stage]||0)!==game)return [];
 progress[stage]=game+1;
 if(game!==5)return [];
 const rewards=[{k:'sello',ci:stage}];
 if(stamps(g)===6)rewards.push({k:'fichaCH'});
 return rewards;
}

export function stampStatus(g,i){
 if(g.rs?.[i]===6)return 'earned';
 return stageOpen(g,i)?'next':'locked';
}

export function swissHint(g,hasTest){
 if(g.rs?.[0]===6||g.niv.includes('B1'))return '';
 return !hasTest&&!g.niv.length?'Haz el test de nivel: con B1 se abren al momento.':'La primera ya puedes jugarla.';
}
