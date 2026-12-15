import assert from 'node:assert/strict'
import {chromium,webkit,expect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium'
let preview,browser,releasePlayer,releaseConfig
try{
 preview=await startSuizamentePreview(engine==='webkit'?5859:5858,{hmr:false})
 await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await ctx.addInitScript(session=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(session));sessionStorage.setItem('suizamente:apertura','1')},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 let capabilities=0,playerRequested=false
 const gate=new Promise(resolve=>{releasePlayer=resolve})
 const configGate=new Promise(resolve=>{releaseConfig=resolve})
 await ctx.route('**/api/suizamente/config',async route=>{await configGate;await route.continue()})
 await ctx.route('**/api/suizamente/{jugador,entrada,arranque}',async route=>{playerRequested=true;await gate;await route.continue()})
 await ctx.route('**/api/suizamente/capacidades',route=>{capabilities++;return route.continue()})
 let page=await ctx.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message))
 await page.goto(preview.origin+'/suizamente')
 await expect.poll(()=>playerRequested).toBe(true);await page.waitForTimeout(500)
 assert.equal(capabilities,0,'Administration checks yield to the initial player load')
 releasePlayer();await page.waitForTimeout(500)
 assert.deepEqual(errors,[],'A player response arriving before config never crashes invitation preloading')
 await expect(page.locator('.standalone-recovery')).toHaveCount(0)
 releaseConfig();await expect(page.locator('.sv-home-screen')).toBeVisible({timeout:20000})
 await ctx.unroute('**/api/suizamente/{jugador,entrada,arranque}')
 await ctx.unroute('**/api/suizamente/config')
 assert.deepEqual(errors,[])
 await page.close();errors.length=0
 page=await ctx.newPage();page.on('pageerror',error=>errors.push(error.message))
 let fail=true
 await ctx.route('**/api/suizamente/config',route=>fail?route.fulfill({status:503,headers:{'Retry-After':'2'},json:{error:'Configuración temporalmente no disponible'}}):route.continue())
 await page.goto(preview.origin+'/suizamente')
 await expect(page.getByRole('heading',{name:'No se pudo abrir Suizamente',exact:true})).toBeVisible()
 await expect(page.getByRole('alert')).toContainText('Configuración temporalmente no disponible')
 fail=false;await page.evaluate(()=>window.dispatchEvent(new window.Event('online')))
 await expect(page.locator('.sv-home-screen')).toBeVisible({timeout:20000})
 assert.deepEqual(errors,[])
 console.log('PASS '+engine+': player precedes administration, config failure remains visible, connectivity recovery restores Home without reload')
}finally{releasePlayer?.();releaseConfig?.();await browser?.close();await preview?.close()}
