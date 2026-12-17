// The caller supplies words already filtered for the exercise, in priority order.
export function alternateTopics(words,history=[],random=Math.random){
 const groups=new Map(),counts=new Map();
 const category=p=>p.cat??p.tema??'propias';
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
