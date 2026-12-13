import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import vm from 'node:vm'
const source=await readFile('dist/sw.js','utf8'),listeners={},stores=new Map(),downloads=[]
let network=true,fetches=0
const key=value=>typeof value==='string'?value:new URL(value.url).pathname
const assetResponse=path=>new Response(path,{headers:{'Content-Type':path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':'text/plain'}})
const caches={async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)},async open(name){if(!stores.has(name))stores.set(name,new Map());const values=stores.get(name);return {async addAll(files){const paths=files.map(key);downloads.push(...paths);for(const file of paths)values.set(file,assetResponse(file))},async match(request){return values.get(key(request))?.clone()},async put(request,response){values.set(key(request),response)}}},async match(request){for(const values of stores.values())if(values.has(key(request)))return values.get(key(request)).clone()}}
const self={location:{origin:'https://suizamente.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>{listeners[name]=fn}}
class WorkerRequest{constructor(value,options){this.url=typeof value==='string'?new URL(value,self.location.origin).href:value.url;this.cache=options?.cache}}
vm.runInNewContext(source,{self,caches,URL,setTimeout,Request:WorkerRequest,fetch:async request=>{fetches++;if(!network)throw Error('offline');return assetResponse(key(request))}})
let pending=[];listeners.install({waitUntil:p=>pending.push(p)});await Promise.all(pending)
assert.ok(!downloads.some(file=>/\/(Admin|Community|Game|Economy|Rewards|world3d)-/.test(file)),'Installation does not download unopened routes or 3D')
assert.ok(downloads.some(file=>file.endsWith('.js')))
const fetchEvent=async path=>{pending=[];let response;listeners.fetch({request:{method:'GET',url:'https://suizamente.test'+path,mode:'cors'},respondWith:p=>{response=p},waitUntil:p=>pending.push(p)});const result=await response;await Promise.all(pending);return result}
assert.equal(await fetchEvent('/api/suizamente/jugador'),undefined,'Personal API responses never enter service worker caches')
assert.equal(await fetchEvent('/auth/callback'),undefined)
assert.equal(await fetchEvent('/app-version.json'),undefined,'Release metadata is always fetched from the network')
const release=JSON.parse(await readFile('dist/app-version.json','utf8')).version,html=await readFile('dist/index.html','utf8')
assert.match(release,/^[a-f0-9]{12}$/);assert.ok(html.includes('name="suizamente-version" content="'+release+'"'));assert.ok(source.includes("const VERSION='"+release+"'"));assert.ok(!source.includes('__BUILD_ID__'))
await fetchEvent('/assets/Admin-example.js');const count=fetches;network=false;assert.equal((await fetchEvent('/assets/Admin-example.js')).status,200);assert.equal(fetches,count,'A previously opened route works from its runtime cache')
const files=await readdir('dist/assets'),app=files.find(file=>/^SuizamenteApp-.*\.js$/.test(file)),gameChunks=new Set()
// Code warming extracts shared game chunks. Count the same game code across
// those files rather than letting a smaller entry hide growth in its imports.
// Platform entry/constants/push were separate from the original game budget.
async function collectGame(name){
 if(gameChunks.has(name)||/^(index|constants|pushNotifications)-/.test(name))return
 gameChunks.add(name)
 const text=await readFile('dist/assets/'+name,'utf8')
 for(const match of text.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g))await collectGame(match[1])
}
await collectGame(app)
const bytes=(await Promise.all([...gameChunks].map(name=>stat('dist/assets/'+name)))).reduce((sum,file)=>sum+file.size,0)
// Published baseline plus at most 1 KiB for startup guards/connectivity recovery.
// Keep the route-splitting and minimal precache budgets enforced above.
assert.ok(bytes<=135314+1024,'Startup recovery must fit within 1 KiB of the published game budget')
console.log('Delivery: main game '+bytes+' bytes; minimal precache, on-demand route caching, no API/auth caching passed.')
