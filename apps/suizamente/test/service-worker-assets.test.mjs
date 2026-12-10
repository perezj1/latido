import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
const source=await readFile(new URL('../public/sw.js',import.meta.url),'utf8')
const script=()=>new Response('export const ready=true',{headers:{'Content-Type':'text/javascript'}})
const html=()=>new Response('<!doctype html><title>SPA fallback</title>',{headers:{'Content-Type':'text/html'}})
function worker(fetchImpl,{cached,old,online=true}={}){
 const listeners={},stored=[];let calls=0
 runInNewContext(source,{URL,setTimeout,clearTimeout,Request,
  caches:{open:async()=>({match:async()=>cached,put:async(_request,response)=>stored.push(response)}),match:async()=>old},
  fetch:async request=>{calls++;return fetchImpl(request,calls)},
  self:{location:{origin:'https://suizamente.test'},navigator:{onLine:online},addEventListener:(name,fn)=>listeners[name]=fn}
 })
 async function get(path='/assets/screen-123.js'){
  let result;const pending=[]
  listeners.fetch({request:new Request('https://suizamente.test'+path),respondWith:p=>{result=p},waitUntil:p=>pending.push(p)})
  const response=await result;await Promise.all(pending);return response
 }
 return {get,stored,calls:()=>calls}
}
test('a discarded socket or transient gateway is retried before rejecting a module import',async()=>{
 for(const fault of ['socket',502,503,504]){
  const w=worker((_req,n)=>{if(n>1)return script();if(fault==='socket')throw new TypeError('Failed to fetch');return new Response('',{status:fault})})
  assert.match(await(await w.get()).text(),/ready/);assert.equal(w.calls(),2);assert.equal(w.stored.length,1)
 }
})
test('HTML fallback is never cached as JavaScript or CSS, including poisoned old caches',async()=>{
 for(const path of ['/assets/screen-123.js','/assets/screen-123.css']){
  const w=worker(()=>html(),{cached:html(),old:html()});assert.equal((await w.get(path)).headers.get('Content-Type'),'text/html');assert.equal(w.calls(),2);assert.equal(w.stored.length,0)
 }
 const healed=worker((_req,n)=>n===1?html():script());await healed.get();assert.equal(healed.calls(),2);assert.equal(healed.stored.length,1)
})
test('known good immutable assets from active old versions work without network',async()=>{
 const w=worker(()=>{throw new Error('Network must not be used')},{old:script()});assert.match(await(await w.get()).text(),/ready/);assert.equal(w.calls(),0)
})
test('persistent faults are bounded; server backoff and offline failures are not retried',async()=>{
 const broken=worker(()=>{throw new TypeError('Failed to fetch')});await assert.rejects(broken.get());assert.equal(broken.calls(),2)
 const offline=worker(()=>{throw new TypeError('Offline')},{online:false});await assert.rejects(offline.get());assert.equal(offline.calls(),1)
 const busy=worker(()=>new Response('',{status:503,headers:{'Retry-After':'2'}}));assert.equal((await busy.get()).status,503);assert.equal(busy.calls(),1)
})
