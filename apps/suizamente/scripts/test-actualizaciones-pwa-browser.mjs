// Real service workers and the production update modules, across two releases.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='output/actualizaciones-pwa/'+engine,expect=rawExpect.configure({timeout:20000})
const A='aaaaaaaaaaaa',B='bbbbbbbbbbbb',C='cccccccccccc',source=await readFile('public/sw.js','utf8'),updates=await readFile('game/appUpdates.js','utf8'),safety=await readFile('game/updateSafety.js','utf8')
let version=A,legacy=false,server,browser,page
const origin=()=>`http://127.0.0.1:${server.address().port}`
try{
 await mkdir(out,{recursive:true})
 server=createServer(async(req,res)=>{
  const path=new URL(req.url,origin()).pathname;res.setHeader('Cache-Control','no-store')
  if(path==='/sw.js'){
   res.setHeader('Content-Type','text/javascript');res.setHeader('Service-Worker-Allowed','/')
   if(legacy&&version===A)return res.end(`self.addEventListener('install',e=>e.waitUntil(caches.open('suizamente-game-${A}').then(c=>c.addAll(['/index.html'])).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))`)
   return res.end(source.replaceAll('__BUILD_ID__',version).replace('/*PRECACHE*/[]',JSON.stringify(['/index.html','/fixture.js','/asset.svg'])))
  }
  if(path==='/app-version.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({version}))}
  if(path==='/appUpdates.js'||path==='/updateSafety.js'){res.setHeader('Content-Type','text/javascript');return res.end(path==='/appUpdates.js'?updates:safety)}
  if(path==='/fixture.js'){
   res.setHeader('Content-Type','text/javascript')
   const code=`document.documentElement.dataset.release='${version}';sessionStorage.setItem('boots',String(Number(sessionStorage.getItem('boots')||0)+1));document.getElementById('root').innerHTML='<h1>Suizamente ${version}</h1>';window.fixtureNavigate=(path,html='<h1>Inicio</h1>')=>{history.pushState({},'',path);document.getElementById('root').innerHTML=html;window.dispatchEvent(new PopStateEvent('popstate'))}`
   return res.end(legacy&&version===A?code+`;navigator.serviceWorker.register('/sw.js')`:`import{startAppUpdates}from'/appUpdates.js';${code};window.stopUpdates=startAppUpdates()`)
  }
  if(path==='/asset.svg'){res.setHeader('Cache-Control','public,max-age=31536000,immutable');res.setHeader('Content-Type','image/svg+xml');return res.end(`<svg xmlns="http://www.w3.org/2000/svg"><title>${version}</title></svg>`)}
  if(path==='/assets/previous.js'){res.setHeader('Content-Type','text/javascript');if(version===A)return res.end('previous-code');res.statusCode=404;return res.end('gone')}
  if(path.startsWith('/api/')){res.setHeader('Content-Type','application/json');return res.end('{"partidas":[],"private":true}')}
  res.setHeader('Content-Type','text/html');res.end(`<!doctype html><html><head>${legacy&&version===A?'':`<meta name="suizamente-version" content="${version}">`}<meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/fixture.js?v=${version}"></script></body></html>`)
 });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 async function fresh(path='/suizamente',{old=false}={}){
  version=A;legacy=old;const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});await context.addInitScript(()=>{localStorage.setItem('account','preserved');Object.defineProperty(navigator,'standalone',{get:()=>true})});page=await context.newPage();await page.goto(origin()+path);await expect(page.locator('html')).toHaveAttribute('data-release',A);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);return context
 }
 async function changed(next=B){version=next;await page.evaluate(()=>window.dispatchEvent(new Event('focus')))}
 async function boots(){return page.evaluate(()=>Number(sessionStorage.getItem('boots')))}
 async function held(){await page.waitForTimeout(2500);assert.equal(await boots(),1)}
 const basic=await fresh();await page.waitForTimeout(1000);assert.equal(await boots(),1,'No first-install reload');await page.evaluate(()=>caches.open('other-app-cache'));assert.ok((await page.evaluate(()=>fetch('/asset.svg').then(r=>r.text()))).includes(A))
 await changed();await expect(page.locator('html')).toHaveAttribute('data-release',B);assert.equal(await boots(),2);assert.equal(await page.evaluate(()=>localStorage.getItem('account')),'preserved');assert.ok((await page.evaluate(()=>caches.keys())).includes('other-app-cache'));assert.ok((await page.evaluate(()=>fetch('/asset.svg').then(r=>r.text()))).includes(B),'Unversioned artwork refreshes despite its long HTTP cache');await page.waitForTimeout(2200);assert.equal(await boots(),2,'No reload loop on the current version');await basic.close()
 const game=await fresh('/suizamente/verdadero/11111111-1111-4111-8111-111111111111');await page.evaluate(()=>fetch('/assets/previous.js'));await changed();await held();await changed(C);await held();assert.equal(await page.evaluate(()=>fetch('/assets/previous.js').then(r=>r.text())),'previous-code','Previous immutable assets stay available across multiple releases while playing');await page.evaluate(()=>window.fixtureNavigate('/suizamente'));await expect(page.locator('html')).toHaveAttribute('data-release',C);await game.close()
 const form=await fresh('/auth?mode=register&next=%2Fsuizamente');await page.evaluate(()=>document.getElementById('root').innerHTML='<form><input aria-label="Email"><button>Crear cuenta</button></form>');await page.getByRole('textbox').fill('pending@example.test');await changed();await held();await expect(page.getByRole('textbox')).toHaveValue('pending@example.test');await page.evaluate(()=>window.fixtureNavigate('/suizamente'));await expect(page.locator('html')).toHaveAttribute('data-release',B);await form.close()
 const write=await fresh();await page.evaluate(async()=>{window.releaseWrite=(await import('/updateSafety.js')).holdAppUpdate()});await changed();await held();await page.evaluate(()=>window.releaseWrite());await expect(page.locator('html')).toHaveAttribute('data-release',B);await write.close()
 const dialog=await fresh();await page.evaluate(()=>document.getElementById('root').innerHTML='<div role="dialog">Confirmar</div>');await changed();await held();await page.evaluate(()=>document.querySelector('[role=dialog]').remove());await expect(page.locator('html')).toHaveAttribute('data-release',B);await dialog.close()
 const dirty=await fresh('/suizamente/amigos');await page.evaluate(()=>document.getElementById('root').innerHTML='<input aria-label="Buscar">');await page.getByRole('textbox').fill('un texto pendiente');await changed();await held();await expect(page.getByRole('textbox')).toHaveValue('un texto pendiente');await page.getByRole('textbox').fill('');await expect(page.locator('html')).toHaveAttribute('data-release',B);await dirty.close()
 const offline=await fresh();await offline.setOffline(true);await changed();await held();await offline.setOffline(false);await expect(page.locator('html')).toHaveAttribute('data-release',B);await offline.close()
 const installed=await fresh('/suizamente',{old:true});version=B;legacy=false;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await page.waitForTimeout(2000);await page.evaluate(()=>fetch('/api/suizamente/partidas'));await expect(page.locator('html')).toHaveAttribute('data-release',B);assert.equal(await boots(),2);await installed.close()
 const oldGame=await fresh('/suizamente/partida/11111111-1111-4111-8111-111111111111',{old:true});await page.evaluate(()=>document.getElementById('root').innerHTML='<h1>Pregunta pendiente</h1>');version=B;legacy=false;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await held();await expect(page.getByRole('heading')).toHaveText('Pregunta pendiente');await page.evaluate(()=>{window.fixtureNavigate('/suizamente');return fetch('/api/suizamente/partidas')});await expect(page.locator('html')).toHaveAttribute('data-release',B)
 await page.evaluate(()=>fetch('/api/suizamente/jugador'));assert.equal(await page.evaluate(()=>caches.match('/api/suizamente/jugador').then(Boolean)),false);await oldGame.close()
 await writeFile(out+'/resultado.json',JSON.stringify({engine,realWorkerUpgrade:true,noFirstInstallReload:true,foregroundDetection:true,noLoop:true,sessionAndOtherCachesPreserved:true,publicAssetsRefreshed:true,questionsFormsWritesAndDialogsDeferred:true,dirtyTextPreserved:true,offlineWaitAndOnlineUpdate:true,legacyInstalledClientUpgrade:true,legacyQuestionPreserved:true,noPrivateCache:true},null,2));console.log('PASS '+engine+': real A → B PWA delivery, safe automatic reload, installed legacy clients, offline recovery, no loops or account/progress loss')
}catch(error){console.error(error.stack);if(page){console.error('Fixture page:',page.url());for(const worker of page.context().serviceWorkers())console.error(await worker.evaluate(async()=>({handled:[...handledClients],announcing:[...announcingClients],refreshing:[...refreshingClients],clients:(await self.clients.matchAll()).map(c=>({id:c.id,url:c.url})),caches:await caches.keys()})).catch(()=>({oldWorker:true})))}process.exitCode=1}finally{await browser?.close();await new Promise(resolve=>server?.close(resolve)||resolve())}
