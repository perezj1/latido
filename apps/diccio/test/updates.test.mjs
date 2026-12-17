import test from 'node:test';
import assert from 'node:assert/strict';
import {isAccessPath,startAutomaticUpdates} from '../src/updates.js';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture({path='/descubre',online=true,version='old',hidden=false,focused=false,worker=false}={}){
 const win=new EventTarget(),doc=new EventTarget();let reloads=0,saved=0,calls=0,checks=0,current=version,timer,schedule;
 win.location={pathname:path,reload(){reloads++}};win.setInterval=(fn,ms)=>(timer=fn,schedule=ms,1);win.clearInterval=()=>{};win.setTimeout=setTimeout;
 doc.hidden=hidden;doc.activeElement={matches:()=>focused};
 win.addEventListener('diccio:before-update',()=>saved++);
 const nav={onLine:online};if(worker){nav.serviceWorker=new EventTarget();nav.serviceWorker.register=async()=>({update:async()=>{checks++}})}
 const api=startAutomaticUpdates({build:'old',win,nav,doc,fetcher:async(url,options)=>{calls++;assert.equal(url,'/version.json');assert.equal(options.cache,'no-store');return{ok:true,json:async()=>({version:current})}}});
 return{api,win,doc,nav,timer:()=>timer(),schedule:()=>schedule,setVersion:v=>current=v,setFocused:v=>focused=v,counts:()=>({reloads,saved,calls,checks})};
}
test('una versión nueva guarda antes de recargar una vez, sin tocar almacenamiento',async()=>{
 const f=fixture();await tick();assert.equal(f.counts().reloads,0);f.setVersion('new');await f.api.check();await f.api.check();
 assert.equal(f.counts().reloads,1);assert.equal(f.counts().saved,1);f.api.stop();
});
test('sin conexión o suspendida espera; al volver comprueba y actualiza',async()=>{
 const f=fixture({online:false,version:'new'});await tick();assert.equal(f.counts().calls,0);f.nav.onLine=true;f.win.dispatchEvent(new Event('online'));await tick();assert.equal(f.counts().reloads,1);
 const h=fixture({hidden:true,version:'new'});await tick();assert.equal(h.counts().calls,0);h.doc.hidden=false;h.doc.dispatchEvent(new Event('visibilitychange'));await tick();assert.equal(h.counts().reloads,1);
});
test('aplaza durante acceso o edición; comprueba automáticamente cada 15 segundos',async()=>{
 assert.equal(fixture().schedule(),15000);
 const f=fixture({path:'/auth/callback',version:'new'});await tick();assert.equal(f.counts().reloads,0);f.win.location.pathname='/yo';await f.timer();assert.equal(f.counts().reloads,1);
 const edit=fixture({focused:true,version:'new'});await tick();assert.equal(edit.counts().reloads,0);edit.setFocused(false);await edit.api.check();assert.equal(edit.counts().reloads,1);
 for(const path of ['/entrar','/crear-cuenta/correo','/auth/restablecer','/recuperar-contrasena','/revisa-tu-correo','/con-latido'])assert.ok(isAccessPath(path));
});
test('worker actual evita una segunda recarga; el anterior prepara el progreso',async()=>{
 const f=fixture({worker:true});await tick();const answers=[];
 const send=version=>{const e=new Event('message');e.data={type:'DICCIO_PREPARE_UPDATE',version};e.ports=[{postMessage:v=>answers.push(v)}];f.nav.serviceWorker.dispatchEvent(e)};
 f.win.dispatchEvent(new Event('focus'));await tick();assert.ok(f.counts().checks>0);send('old');send('new');assert.deepEqual(answers,['current','handled']);assert.equal(f.counts().saved,1);assert.equal(f.counts().reloads,1);
});
test('respuesta vacía o fallo de red no provoca bucles de recarga',async()=>{
 const f=fixture({version:''});await tick();await f.timer();assert.equal(f.counts().reloads,0);
 const win=new EventTarget(),doc=new EventTarget();Object.assign(win,{location:{pathname:'/yo',reload(){throw Error('no debe recargar')}},setInterval:()=>1,clearInterval:()=>{}});doc.activeElement=null;
 const api=startAutomaticUpdates({build:'old',win,doc,nav:{onLine:true},fetcher:async()=>{throw Error('offline')}});await tick();await api.check();api.stop();
});
test('con worker espera a que la nueva versión esté descargada antes de recargar',async()=>{
 const f=fixture({worker:true});await tick();let active='old';
 f.nav.serviceWorker.controller={postMessage(_message,ports){ports[0].postMessage({version:active});ports[0].close()}};
 f.setVersion('new');await f.api.check();assert.equal(f.counts().reloads,0);
 active='new';await f.api.check();assert.equal(f.counts().reloads,1);f.api.stop();
});
