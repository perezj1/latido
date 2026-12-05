import {hasPendingAppWrites} from './updateSafety.js'

// A reload never leaves an active question, editor, dialog or unconfirmed write.
const safePath=path=>/^\/suizamente\/?$/.test(path)||/^\/suizamente\/(?:menu|amigos|mapa|album|tienda|misiones|ranking|ajustes)\/?$/.test(path)
const editable=el=>el instanceof HTMLElement&&(el.matches('textarea,select,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([readonly])')||el.isContentEditable)
export function startAppUpdates({pageVersion=document.querySelector('meta[name="suizamente-version"]')?.content}={}){
 if(!('serviceWorker'in navigator)||!pageVersion)return()=>{}
 const sw=navigator.serviceWorker,dirty=new Set(),original=new WeakMap(),seenKey='suizamente:actualizacion-aplicada'
 let registration,checking=false,queued=false,stopped=false,reloading=false,pending=null,lastInteraction=0,retry,observer
 const on=(target,name,fn,options)=>{target.addEventListener(name,fn,options);cleanups.push(()=>target.removeEventListener(name,fn,options))},cleanups=[]
 function safe(){
  for(const el of dirty)if(!el.isConnected)dirty.delete(el)
  return !document.hidden&&navigator.onLine&&safePath(location.pathname)&&!new URLSearchParams(location.search).has('p')&&!hasPendingAppWrites()&&!dirty.size&&!Array.from(document.querySelectorAll('form,[role=dialog],[aria-busy=true],.sv-moment')).some(el=>el.getClientRects().length)
 }
 function later(){clearTimeout(retry);retry=setTimeout(apply,500)}
 function apply(){
  if(stopped||reloading||!pending)return
  if(!safe()||Date.now()-lastInteraction<1500){later();return}
  try{const last=JSON.parse(sessionStorage.getItem(seenKey)||'null');if(last?.version===pending&&Date.now()-last.at<300000)return;sessionStorage.setItem(seenKey,JSON.stringify({version:pending,at:Date.now()}))}catch{/* A storage restriction must not prevent delivery. */}
  reloading=true;location.reload()
 }
 function workerVersion(){return new Promise(resolve=>{
  if(!sw.controller){resolve(null);return}
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},2000)
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.version||null)}
  sw.controller.postMessage({type:'SUIZAMENTE_VERSION',clientVersion:pageVersion},[channel.port2])
 })}
 async function check(){
  if(stopped||document.hidden||!navigator.onLine)return
  if(checking){queued=true;return}
  checking=true
  try{
   if(!registration)registration=await sw.register('/sw.js',{scope:'/',updateViaCache:'none'})
   // Do not use the HTTP cache for release metadata or the worker script.
   const [response]=await Promise.all([fetch('/app-version.json',{cache:'no-store',credentials:'same-origin'}),registration.update()])
   if(!response.ok)return
   const {version}=await response.json()
   if(typeof version!=='string'||!/^[a-f0-9]{12,64}$/.test(version))return
   if(version===pageVersion){pending=null;observer?.disconnect();return}
   // Only reload after the new worker has successfully installed its shell.
   if(await workerVersion()!==version)return
   pending=version
   if(!observer){observer=new MutationObserver(later)}
   observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-busy','hidden','open']})
   later()
  }catch{/* Offline or an incomplete deployment: keep the current working app. */}
  finally{checking=false;if(queued&&!stopped){queued=false;setTimeout(check,0)}}
 }
 on(sw,'controllerchange',check)
 on(sw,'message',event=>{
  if(event.data?.type!=='SUIZAMENTE_UPDATE_READY')return
  event.ports?.[0]?.postMessage({handled:true,version:pageVersion})
  check()
 })
 on(document,'focusin',event=>{if(editable(event.target)&&!original.has(event.target))original.set(event.target,event.target.value??event.target.textContent)})
 on(document,'input',event=>{
  const el=event.target;if(!editable(el))return
  const value=el.value??el.textContent;if(value===''||value===original.get(el))dirty.delete(el);else dirty.add(el)
  lastInteraction=Date.now();if(pending)later()
 },true)
 const interacting=()=>{lastInteraction=Date.now();if(pending)later()}
 on(document,'pointerdown',interacting,true);on(document,'keydown',interacting,true)
 on(window,'suizamente:actualizacion-segura',later)
 for(const name of ['focus','pageshow','online'])on(window,name,check)
 on(document,'visibilitychange',check)
 const interval=setInterval(check,60000);check()
 return()=>{stopped=true;clearInterval(interval);clearTimeout(retry);observer?.disconnect();cleanups.forEach(cleanup=>cleanup())}
}
