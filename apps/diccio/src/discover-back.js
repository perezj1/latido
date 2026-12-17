// Un solo paso de historial en la entrada a Descubre. La segunda pulsación
// queda en manos del sistema, sin cerrar ventanas ni retroceder a la fuerza.
export function createDiscoverBack({win=window,closeLayer,warn,delay=2300}){
 const {history,location}=win;
 const atFeed=()=>location.pathname==='/descubre';
 let active=false,watcher=null,timer=null;
 // El arranque pasa temporalmente por /entrar mientras se restaura la sesión.
 let restored=atFeed()?history.state?.diccioBack:null;

 function stop(){
  win.clearTimeout(timer);
  timer=null;
  watcher?.destroy();
  watcher=null;
  active=false;
 }

 function arm(){
  if(!active||!atFeed())return;
  if(history.state?.diccioBack!=='armed'){
   history.replaceState({...history.state,diccioBack:'base'},'');
   history.pushState({...history.state,diccioBack:'armed'},'');
  }
  // Android también puede emitir una solicitud de cierre sin recorrer el
  // historial, por ejemplo antes de que se haya tocado la primera tarjeta.
  if(win.CloseWatcher&&/Android/i.test(win.navigator.userAgent)){
   watcher=new win.CloseWatcher();
   watcher.onclose=()=>{if(active&&atFeed())history.back()};
  }
 }

 function sync(ready){
  stop();
  if(!ready)return;
  const previous=restored;
  restored=null;
  if(!atFeed())return;
  if(previous&&!history.state?.diccioBack)history.replaceState({...history.state,diccioBack:previous},'');
  // Si se llegó desde otra sección, Atrás conserva su destino normal.
  if(history.state?.diccioBack==='internal')return;
  active=true;
  arm();
 }

 function consume(){
  if(!active||!atFeed()||history.state?.diccioBack!=='base')return false;
  watcher?.destroy();
  watcher=null;
  if(closeLayer())arm();
  else{
   warn('Pulsa Atrás otra vez para salir');
   timer=win.setTimeout(arm,delay);
  }
  return true;
 }
 return {sync,consume,stop};
}
