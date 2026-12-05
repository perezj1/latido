import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {MessageChannel} from 'node:worker_threads'

const version='cccccccccccc',old='aaaaaaaaaaaa',origin='https://suizamente.latido.ch'
const source=(await readFile(new URL('../public/sw.js',import.meta.url),'utf8')).replaceAll('__BUILD_ID__',version)
function worker({keys=[],clients=[]}={}){
 const listeners={},deleted=[],navigated=[];let claimed=false,fetches=0
 const windows=clients.map((c,i)=>({...c,id:String(i),postMessage(_data,ports){if(c.version)ports[0].postMessage({handled:true,version:c.version})},navigate:async target=>{navigated.push(target)}}))
 runInNewContext(source,{URL,MessageChannel,setTimeout,clearTimeout,Request,
  caches:{keys:async()=>keys,delete:async key=>deleted.push(key)},
  fetch:async()=>{fetches++;return Response.json({version})},
  self:{location:{origin},addEventListener:(name,fn)=>listeners[name]=fn,clients:{claim:async()=>{claimed=true},matchAll:async()=>windows,get:async id=>windows.find(c=>c.id===id)}}
 })
 async function activate(){await new Promise((resolve,reject)=>listeners.activate({waitUntil:p=>p.then(resolve,reject)}))}
 function request(path,{referrer=origin+'/suizamente',method='GET'}={}){let response;const pending=[];listeners.fetch({clientId:'0',request:{url:origin+path,referrer,method,mode:'cors'},waitUntil:p=>pending.push(p),respondWith:p=>{response=p}});return {done:Promise.all(pending),response}}
 return {activate,request,deleted,navigated,claimed:()=>claimed,fetches:()=>fetches}
}
test('only unused game caches are pruned; active old versions and other apps stay intact',async()=>{
 const w=worker({keys:['suizamente-game-'+old,'suizamente-game-bbbbbbbbbbbb','suizamente-game-'+version,'other-app-cache'],clients:[{url:origin+'/suizamente/verdadero/round',version:old}]})
 await w.activate();assert.deepEqual(w.deleted,['suizamente-game-bbbbbbbbbbbb']);assert.deepEqual(w.navigated,[]);assert.equal(w.claimed(),true)
})
test('unknown legacy clients keep their assets; games, accounts and editors are never navigated on activation',async()=>{
 const w=worker({keys:['suizamente-game-'+old,'suizamente-game-'+version],clients:[{url:origin+'/suizamente/partida/round'},{url:origin+'/auth?mode=register'},{url:origin+'/suizamente/perfil/nuevo'}]})
 await w.activate();assert.deepEqual(w.deleted,[]);assert.deepEqual(w.navigated,[])
})
test('first installation does not reload an open window',async()=>{
 const w=worker({keys:['suizamente-game-'+version],clients:[{url:origin+'/suizamente',version}]});await w.activate();assert.deepEqual(w.navigated,[])
})
test('legacy SPA upgrade uses a fresh passive Home referrer, preserving the real destination',async()=>{
 const w=worker({clients:[{url:origin+'/suizamente/partida/creation-url'}]})
 const home=w.request('/api/suizamente/partidas');assert.equal(home.response,undefined,'Personal reads are not intercepted/cached');await home.done;assert.deepEqual(w.navigated,[origin+'/suizamente'])
 const playing=worker({clients:[{url:origin+'/suizamente'}]});const pending=playing.request('/api/suizamente/partidas');playing.request('/api/suizamente/partidas/round',{referrer:origin+'/suizamente'});playing.request('/api/suizamente/liga');await pending.done;assert.deepEqual(playing.navigated,[],'Preloading/starting a game cancels the legacy reload even if a background Home read follows')
})
test('mutation passthrough makes one request and never caches or retries it; release metadata bypasses caches',async()=>{
 const w=worker({clients:[{url:origin+'/suizamente'}]});const write=w.request('/api/suizamente/jugador',{method:'PUT'});assert.equal((await write.response).status,200);assert.equal(w.fetches(),1)
 assert.equal(w.request('/app-version.json').response,undefined);assert.equal(w.request('/auth/callback').response,undefined)
})
