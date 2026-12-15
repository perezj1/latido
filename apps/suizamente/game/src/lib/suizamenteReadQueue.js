// A screen may request several summaries; do not turn them into a DB lock queue.
// Mutations bypass this read-only scheduler. Interactive reads precede preloads.
let active=0
const waiting=[]
function drain(){
 while(active<2&&waiting.length){
  const foreground=waiting.findIndex(job=>job.priority!=='low'),job=waiting.splice(foreground<0?0:foreground,1)[0]
  if(job.priority==='low'&&active){waiting.unshift(job);break}
  active++
  Promise.resolve().then(job.run).then(job.resolve,job.reject).finally(()=>{active--;drain()})
 }
}
export function scheduleSzRead(run,priority='auto'){return new Promise((resolve,reject)=>{waiting.push({run,priority,resolve,reject});drain()})}
