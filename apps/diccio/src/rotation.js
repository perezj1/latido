import {LEVELS} from './levels.js';
export const category=p=>p.cat??p.tema??'propias';

export function repeatedTopic(history){
 if(history.length<2)return null;
 const last=category(history.at(-1));
 return last===category(history.at(-2))?last:null;
}

// The caller supplies words already filtered for the exercise, in priority order.
export function alternateTopics(words,history=[],random=Math.random){
 const groups=new Map(),counts=new Map();
 for(const word of words){
  const key=category(word);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(word);
 }
 for(const word of history){
  const key=category(word);
  counts.set(key,(counts.get(key)||0)+1);
 }
 const result=[];
 const queues=Array.from(groups,([key,list])=>({list,i:0,used:counts.get(key)||0}));
 while(queues.length){
  for(let i=queues.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [queues[i],queues[j]]=[queues[j],queues[i]];
  }
  queues.sort((a,b)=>a.used-b.used);
  for(const q of queues){result.push(q.list[q.i++]);q.used++}
  for(let i=queues.length-1;i>=0;i--)if(queues[i].i===queues[i].list.length)queues.splice(i,1);
 }
 return result;
}

// The daily word and the end of the previous batch count towards the same run.
export function feedBatch(words,history=[],daily=null,random=Math.random){
 const batch=daily?[daily]:[];
 const tail=[...history,...batch];
 const recent=new Set(tail.slice(-10).map(p=>p.id));
 const ordered=alternateTopics(words.filter(p=>p.id!==daily?.id),tail,random);
 const fresh=ordered.filter(p=>!recent.has(p.id));
 const later=ordered.filter(p=>recent.has(p.id));
 const size=Math.min(12,words.length);
 while(batch.length<size){
  const blocked=repeatedTopic(tail);
  const available=p=>category(p)!==blocked;
  let next;
  for(const queue of [fresh,later]){
   const index=queue.findIndex(available);
   if(index>=0){[next]=queue.splice(index,1);break}
  }
  // A tiny topic can run out before the next batch. Reuse its oldest
  // candidate only when the alternative would be a third consecutive word.
  if(!next){
   const others=words.filter(available);
   if(others.length){
    const ids=tail.map(p=>p.id);
    next=others.reduce((a,b)=>ids.lastIndexOf(a.id)<=ids.lastIndexOf(b.id)?a:b);
   }else next=fresh.shift()??later.shift();
  }
  if(!next)break;
  batch.push(next);tail.push(next);
 }
 return batch;
}

// One pass through the selected vocabulary before recycling any seen words.
export function discoveryOrder(words,level,progress={},history=[]){
 const target=level==='A0'?'A1':level;
 const next=LEVELS.at(LEVELS.indexOf(target)+1);
 const groups=[[],[],[],[],[]];
 for(const p of words){
  const n=p.niv||target,w=progress[p.id];
  groups[w?.v||w?.c>=3?4:n===target?0:n===next?1:n<target?2:3].push(p);
 }
 // Round-robin within each difficulty keeps a large topic from crowding out smaller ones.
 for(const [i,group] of groups.entries())groups[i]=alternateTopics(group,[],()=>0.999999);
 const result=[],tail=history.slice(-2);
 const pattern=[0,0,0,1,0,0,0,0,1,2];
 while(result.length<words.length){
  const order=[pattern[result.length%10],0,1,2,3,4];
  const blocked=repeatedTopic(tail);
  let group=groups[order.find(k=>groups[k].length)];
  let index=blocked===null?0:group.findIndex(p=>category(p)!==blocked);
  if(index<0&&group!==groups[4]){
   for(const k of order){
    if(k===4)break;
    index=groups[k].findIndex(p=>category(p)!==blocked);
    if(index>=0){group=groups[k];break}
   }
  }
  const [word]=group.splice(Math.max(0,index),1);
  result.push(word);tail.push(word);if(tail.length>2)tail.shift();
 }
 return result;
}
