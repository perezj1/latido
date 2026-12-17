export const isAccessPath=path=>/^\/(auth(?:\/|$)|entrar(?:\/|$)|crear-cuenta(?:\/|$)|recuperar-contrasena(?:\/|$)|revisa-tu-correo(?:\/|$)|con-latido(?:\/|$))/.test(path);
export function startAutomaticUpdates({build,win=window,nav=navigator,doc=document,fetcher=fetch,interval=15000}={}){
 let registration,flight=null,reloading=false,pending=false;
 const canReload=()=>!isAccessPath(win.location.pathname)&&!doc.activeElement?.matches('input,textarea,select');
 function prepare(){win.dispatchEvent(new Event('diccio:before-update'))}
 function reload(){pending=true;if(reloading||!canReload())return false;reloading=true;prepare();win.location.reload();return true}
 function workerVersion(worker){return new Promise(resolve=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},2000);
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.version)};
  try{worker.postMessage({type:'DICCIO_GET_VERSION'},[channel.port2])}catch{clearTimeout(timer);channel.port1.close();resolve(null)}
 })}
 function check(){
  if(reloading)return Promise.resolve('reloading');
  if(flight)return flight;
  if(doc.hidden||nav.onLine===false)return Promise.resolve('offline');
  if(pending)return Promise.resolve(reload()?'reloading':'deferred');
  flight=(async()=>{
   try{
    registration?.update().catch(()=>{});
    const response=await fetcher('/version.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
    if(!response.ok)return'failed';
    const latest=await response.json();if(typeof latest.version!=='string'||!latest.version)return'failed';
    if(latest.version===build)return'current';
    if(registration&&nav.serviceWorker?.controller){await registration.update();if(await workerVersion(nav.serviceWorker.controller)!==latest.version)return'updating'}
    return reload()?'reloading':'deferred';
   }catch{return'failed'}finally{flight=null}
  })();return flight;
 }
 const message=event=>{
  if(event.data?.type!=='DICCIO_PREPARE_UPDATE')return;
  if(event.data.version===build)return event.ports[0]?.postMessage('current');
  if(!canReload()){pending=true;event.ports[0]?.postMessage('defer');return}
  event.ports[0]?.postMessage('handled');reload();
 };
 if(nav.serviceWorker){nav.serviceWorker.addEventListener('message',message);nav.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(reg=>{registration=reg;check()}).catch(()=>{});nav.serviceWorker.addEventListener('controllerchange',check)}
 const visible=()=>{if(!doc.hidden)check()},blur=()=>{if(pending)win.setTimeout(check,0)};
 doc.addEventListener('visibilitychange',visible);doc.addEventListener('focusout',blur);
 win.addEventListener('focus',check);win.addEventListener('online',check);win.addEventListener('pageshow',check);
 const timer=win.setInterval(check,interval);
 const api={check,stop:()=>{win.clearInterval(timer);doc.removeEventListener('visibilitychange',visible);doc.removeEventListener('focusout',blur);win.removeEventListener('focus',check);win.removeEventListener('online',check);win.removeEventListener('pageshow',check);nav.serviceWorker?.removeEventListener('message',message);nav.serviceWorker?.removeEventListener('controllerchange',check);}};
 check();return api;
}
