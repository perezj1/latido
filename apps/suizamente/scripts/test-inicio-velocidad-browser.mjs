import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='output/inicio-20261215/'+engine
let preview,browser
const releases=[]
const gate=()=>{let release;const promise=new Promise(resolve=>{release=resolve});releases.push(release);return {promise,release}}
try{
 await mkdir(out,{recursive:true})
 preview=await startSuizamentePreview(engine==='webkit'?5879:5878,{hmr:false,mejoras:true,modos:true,nuevaPartida:true})
 await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await ctx.addInitScript(session=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(session));sessionStorage.setItem('suizamente:apertura','1')},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 const entry=gate(),bootstrap=gate(),notebook=gate(),counts={},errors=[]
 await ctx.route('**/game/main.jsx',async route=>{await entry.promise;await route.continue()})
 await ctx.route('**/api/suizamente/arranque',async route=>{await bootstrap.promise;await route.continue()})
 await ctx.route('**/api/suizamente/libreta',async route=>{await notebook.promise;await route.continue()})
 const page=await ctx.newPage();page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{if(request.url().includes('/api/suizamente/')){const url=new URL(request.url()),path=url.pathname.split('/api/suizamente/')[1]+url.search;counts[path]=(counts[path]||0)+1}})
 await page.goto(preview.origin+'/suizamente',{waitUntil:'commit'})
 await expect(page.getByRole('progressbar',{name:'Cargando Suizamente',exact:true})).toBeVisible()
 assert.equal(await page.getByRole('progressbar').first().getAttribute('aria-valuenow'),null,'No invented numerical progress')
 entry.release();await expect.poll(()=>counts.arranque||0).toBe(1)
 await expect(page.locator('.sv-home-screen')).toBeVisible({timeout:15000})
 await expect(page.locator('.sv-page-progress').getByRole('progressbar')).toBeVisible()
 assert.equal(counts.entrada,1,'The shell paints without waiting for the blocked background snapshot')
 await page.screenshot({path:out+'/arranque.png'})
 bootstrap.release();await expect(page.locator('.sv-home-screen')).toBeVisible({timeout:20000})
 await expect(page.getByRole('link',{name:/^Misiones: \d/})).toBeVisible()
 await page.waitForTimeout(300)
 assert.equal(counts.arranque,1,'Warm entry and app mount share one bootstrap')
 for(const path of ['jugador','partidas','misiones','liga','dia','tienda'])assert.equal(counts[path]||0,0,'Home reuses the bootstrap snapshot: '+path)
 const ownerCache=await page.evaluate(async owner=>{const api=await import('/game/src/lib/suizamenteV2.js');const before=api.peekSzData('tienda',owner);await api.szApi('novedades/leer',{method:'POST',body:{ids:[]},silent:true});return {before:!!before,after:!!api.peekSzData('tienda',owner),other:api.peekSzData('tienda','another-account')}},A)
 assert.deepEqual(ownerCache,{before:true,after:true,other:null},'Notice reads preserve the snapshot; another account never sees it')
 await page.evaluate(()=>{history.pushState({},'','/suizamente/libreta');window.dispatchEvent(new window.PopStateEvent('popstate'))})
 await expect(page.locator('.sv-page-progress').getByRole('progressbar')).toBeVisible()
 await page.screenshot({path:out+'/carga-pantalla.png'})
 await page.evaluate(()=>{history.pushState({},'','/suizamente/como-se-juega');window.dispatchEvent(new window.PopStateEvent('popstate'))})
 await expect(page.getByRole('heading',{name:'Así se juega',exact:true})).toBeVisible()
 await expect(page.locator('.sv-page-progress')).toHaveCount(0)
 notebook.release()
 await page.evaluate(()=>{history.pushState({},'','/suizamente/libreta');window.dispatchEvent(new window.PopStateEvent('popstate'))})
 await expect(page.getByRole('heading',{name:'Libreta',exact:true})).toBeVisible()
 await expect(page.locator('.sv-page-progress')).toHaveCount(0)
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 assert.deepEqual(errors,[])
 await writeFile(out+'/resultado.json',JSON.stringify({engine,counts,htmlBar:true,startupBar:true,screenBar:true,noFakePercentage:true,oneHomeRequest:true,noticeCachePreserved:true,accountIsolation:true,abandonedRequestBarCleared:true,errors},null,2))
 console.log('PASS '+engine+': HTML/startup/screen bars; one Home bootstrap; no six duplicate reads; account isolation; notice cache; route cleanup; 320/390/1440px')
}catch(error){console.error(error.stack);process.exitCode=1}finally{releases.forEach(release=>release());await browser?.close();await preview?.close()}
