// Real browser transport under controlled latency; every account is local.
import assert from 'node:assert/strict'
import {chromium,webkit,expect} from '@playwright/test'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium'
let preview,browser
const releases=[]
try{
 preview=await startSuizamentePreview(engine==='webkit'?5497:5496,{hmr:false,mejoras:true,negocios:true,modos:true,nuevaPartida:true})
 await preview.db.exec(await readFile('supabase/suizamente_v63_carga_y_bloqueos.sql','utf8'))
 await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await ctx.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1')},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 await ctx.route('**/__read-queue',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Local transport test</title>'}))
 const page=await ctx.newPage();await page.goto(preview.origin+'/__read-queue')
 let active=0,maximum=0;const started=[],blocked=new Map(),counts={}
 await ctx.route('**/api/suizamente/__queue/*',async r=>{
  const name=new URL(r.request().url()).pathname.split('/').at(-1);counts[name]=(counts[name]||0)+1
  started.push(name)
  if(name==='busy')return r.fulfill({status:503,headers:{'Retry-After':'2'},json:{error:'Servidor ocupado',codigo:'DB_TIMEOUT'}})
  if(name==='gateway'&&counts[name]===1)return r.fulfill({status:502,json:{error:'Gateway'}})
  if(name==='write-error')return r.fulfill({status:503,json:{error:'Desconocido'}})
  if(r.request().method()==='GET'){
   active++;maximum=Math.max(maximum,active)
   await new Promise(resolve=>{blocked.set(name,resolve);releases.push(resolve)})
   active--
  }
  await r.fulfill({json:{name}})
 })
 await page.evaluate(async()=>{window.api=await import('/game/src/lib/suizamenteV2.js');window.jobs={};window.start=(n,o={})=>{window.jobs[n]=window.api.szApi('__queue/'+n,o).then(v=>({value:v}),e=>({error:e.message}));return null}})
 await page.evaluate(()=>{start('a');start('b');start('preload',{priority:'low'});start('foreground');start('foreground')})
 await expect.poll(()=>started.length).toBe(2);assert.deepEqual(started,['a','b'])
 await page.evaluate(()=>start('write',{method:'POST',body:{clave:'local'},silent:true}))
 await expect.poll(()=>started.includes('write')).toBe(true)
 assert.equal(active,2,'A mutation proceeds even while both read slots are occupied')
 blocked.get('a')();await expect.poll(()=>started.includes('foreground')).toBe(true)
 assert.equal(started.includes('preload'),false,'Foreground precedes pending preload')
 blocked.get('b')();assert.equal(started.includes('preload'),false,'Speculative data waits until foreground reads finish')
 blocked.get('foreground')();await expect.poll(()=>started.includes('preload')).toBe(true);blocked.get('preload')()
 await page.evaluate(()=>Promise.all(Object.values(jobs)))
 assert.equal(maximum,2);assert.equal(counts.foreground,1,'Same revision/path shares one request')
 await page.evaluate(()=>start('busy'));await page.evaluate(()=>jobs.busy);assert.equal(counts.busy,1,'Known DB cancellation is not immediately retried')
 await page.evaluate(()=>start('gateway'));await expect.poll(()=>counts.gateway).toBe(2);blocked.get('gateway')();await page.evaluate(()=>jobs.gateway)
 await page.evaluate(()=>start('write-error',{method:'POST',body:{},silent:true}));await page.evaluate(()=>jobs['write-error']);assert.equal(counts['write-error'],1,'Unknown mutation outcome is never replayed')
 // Headers can arrive while the JSON body never finishes. The deadline must
 // cover both, or two broken mobile sockets can occupy every read slot forever.
 const stalled=await page.evaluate(async()=>{
  const originalFetch=window.fetch,originalTimer=window.setTimeout,streams=[];let calls=0
  window.setTimeout=(fn,ms,...args)=>originalTimer(fn,ms===15000?80:ms,...args)
  window.fetch=(url,options)=>String(url).includes('/__queue/truncated')?Promise.resolve(new Response(new ReadableStream({start(controller){calls++;streams.push(controller);controller.enqueue(new TextEncoder().encode('{"partial":'));options.signal.addEventListener('abort',()=>controller.error(new DOMException('Timed out','AbortError')),{once:true})}}),{headers:{'Content-Type':'application/json'}})):originalFetch(url,options)
  try{
   start('truncated');start('truncated-write',{method:'POST',body:{},silent:true})
   const result=await Promise.race([Promise.all([jobs.truncated,jobs['truncated-write']]),new Promise(resolve=>originalTimer(()=>resolve(null),1500))])
   return {result,calls}
  }finally{window.fetch=originalFetch;window.setTimeout=originalTimer;for(const stream of streams)try{stream.error(new Error('Fixture cleanup'))}catch{}}
 })
 assert.ok(stalled.result,'A stalled JSON body releases the read queue and mutation hold')
 assert.ok(stalled.result.every(r=>r.error),'Incomplete responses report recoverable errors')
 assert.equal(stalled.calls,2,'Neither a timed-out read nor an unconfirmed mutation gets another full timeout: '+JSON.stringify(stalled))
 await page.evaluate(()=>{start('old-a');start('old-b');start('old-queued')});await expect.poll(()=>blocked.has('old-b')).toBe(true)
 await page.evaluate(async()=>{const {supabase}=await import('/game/src/lib/supabase.js');await supabase.auth.signOut({scope:'local'})})
 blocked.get('old-a')();blocked.get('old-b')();const stale=await page.evaluate(()=>jobs['old-queued']);assert.match(stale.error,/cuenta/);assert.equal(counts['old-queued'],undefined,'Queued work never runs with a replacement account')
 const app=await ctx.newPage();await app.goto(preview.origin+'/__suizamente_qa?cuenta=alex')
 await expect(app.locator('.sv-home-screen')).toBeVisible({timeout:20000})
 for(const [path,heading]of [['tienda','Tienda'],['album','Álbum'],['nueva','Nueva partida']]){
  await app.goto(preview.origin+'/suizamente/'+path)
  await expect(app.getByRole('heading',{name:heading,exact:true}).first()).toBeVisible({timeout:15000})
  await expect(app.getByRole('alert')).toHaveCount(0)
 }
 await mkdir('output/incidente-57014',{recursive:true});await writeFile('output/incidente-57014/lecturas-'+engine+'.json',JSON.stringify({engine,maximum,counts,foregroundPriority:true,mutationsBypass:true,accountIsolation:true,screenSmoke:true},null,2))
 console.log(engine+': two reads maximum, foreground priority, deduplication, write bypass, timeout backoff, safe gateway retry, account isolation, Home/Shop/Album/New game')
}finally{releases.forEach(r=>r());await browser?.close();await preview?.close()}
