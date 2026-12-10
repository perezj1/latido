// Real screens and SQL, including all enabled modes. No production accounts.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as baseExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=baseExpect.configure({timeout:20000}),out='output/estabilidad/'+engine
let preview,browser,page
const errors=[],checks=[]
try{
 await mkdir(out,{recursive:true})
 preview=await startSuizamentePreview(engine==='webkit'?5837:5836,{hmr:false,mejoras:true,negocios:true,negociosGratis:true,modos:true,nuevaPartida:true,experiencia:true,retoques:true})
 await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1')},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message))
 await page.goto(preview.origin+'/suizamente');await expect(page.locator('.sv-home-screen')).toBeVisible()
 for(const path of ['menu','tienda','album','amigos','perfil','misiones','ranking','libreta','pregunta-del-dia','nueva','nueva/ruleta','minuto','espejo','misterio','mapa/decorar','decoraciones','mapa','ajustes','como-se-juega','']){
  await preview.db.exec('DELETE FROM suizamente_private.suizamente_limites')
  await page.evaluate(path=>{history.pushState({},'', '/suizamente/'+path);window.dispatchEvent(new PopStateEvent('popstate'))},path)
  await expect(page.locator('.standalone-recovery')).toHaveCount(0)
  await expect(page.locator('.sv-root h1:visible').first()).toBeVisible()
  await page.waitForTimeout(350)
  await expect(page.locator('.standalone-recovery')).toHaveCount(0)
  assert.deepEqual(errors,[],path)
  checks.push(path||'inicio')
 }
 await writeFile(out+'/resultado.json',JSON.stringify({engine,checks,errors},null,2));console.log('PASS '+engine+': '+checks.length+' screens, all features enabled, no render errors')
}catch(e){if(page)await page.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});console.error('Screen:',page?.url(),'Errors:',errors);throw e}finally{await browser?.close();await preview?.close()}
