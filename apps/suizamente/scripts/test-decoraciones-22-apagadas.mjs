import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium,expect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
let preview,browser
try{
 await mkdir('output/decoraciones-22/apagadas',{recursive:true});preview=await startSuizamentePreview(5743,{hmr:false,mejoras:{minuto:true,espejo:true,misterio:true,unToque:true,decorar:false}});await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 const page=await context.newPage(),requests=[],errors=[];page.on('request',r=>{if(/decoraciones3d|deco-[^/]+\.webp|api\/suizamente\/mejoras\/decorar/.test(r.url()))requests.push(r.url())});page.on('pageerror',e=>errors.push(e.message))
 for(const [path,name,ready]of [['','Inicio','.sv-home-screen'],['/menu','Menu','.sv-menu-features'],['/mapa','Mapa','.sv-map-frame']]){
  await page.goto(preview.origin+'/suizamente'+path);await expect(page.locator(ready)).toBeVisible();for(const [width,height]of [[390,844],[375,667]]){await page.setViewportSize({width,height});await page.screenshot({path:'output/decoraciones-22/apagadas/'+name+'-'+width+'.png'})}
 }
 await expect(page.getByRole('button',{name:'Opciones del mapa',exact:true})).toHaveCount(0);assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);console.log('PASS: decorating off loads no decoration API, models or thumbnails; other modes, Home, Menu and Map remain available; both sizes')
}finally{await browser?.close();await preview?.close()}
