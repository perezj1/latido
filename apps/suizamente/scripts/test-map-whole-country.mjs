import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=rawExpect.configure({timeout:20000}),out='disenos/capturas-mapa-toda-suiza/'+engine
let preview,browser,page
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5901:5900,{hmr:false,experiencia:true,barraCanton:true})
 const {db}=preview,config=await call(db,A,'config')
 await call(db,A,'regalo')
 for(const c of config.mapa.regiones[0].cantones)await db.query('INSERT INTO suizamente_private.suizamente_mapa(jugador_id,vuelta,canton,nivel) VALUES($1,1,$2,3) ON CONFLICT(jugador_id,vuelta,canton) DO UPDATE SET nivel=3',[A,c.id])
 await db.query("INSERT INTO suizamente_private.suizamente_mapa(jugador_id,vuelta,canton,nivel) VALUES($1,1,'ZH',1) ON CONFLICT(jugador_id,vuelta,canton) DO UPDATE SET nivel=1",[A])
 await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 const before=await call(db,A,'mapa'),wallet=await call(db,A,'jugador');assert.equal(before.region,1)
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true})
 await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 // Observe calls to the real renderer; no stub camera or replacement geometry.
 await context.route('**/game/src/components/suizamente/v2/world3d*',async route=>{const response=await route.fetch();let body=await response.text();body+='\nconst qaCreate=Mapa3D.crear;Mapa3D.crear=options=>{const world=qaCreate(options);if(options.mode==="map"){globalThis.__mapQA={cantons:Object.keys(options.datos.cantones),calls:[],select:options.alSeleccionar};for(const key of ["enfocar","verRegion"]){const method=world[key];world[key]=function(value){globalThis.__mapQA.calls.push({key,value});return method.call(this,value)}}}return world};';await route.fulfill({response,body})})
 page=await context.newPage();await page.goto(preview.origin+'/suizamente/mapa')
 await expect(page.locator('.sv-exp-region-name')).toHaveText('Zürich')
 await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA?.calls.at(-1)?.key)).toBe('verRegion')
 assert.equal(await page.evaluate(()=>globalThis.__mapQA.cantons.length),26)
 const title=page.locator('.sv-exp-region-title'),all=()=>page.locator('.sv-exp-regions>button').filter({has:page.getByText('Toda Suiza',{exact:true})})
 await title.click();await expect(page.locator('.sv-exp-regions>button')).toHaveCount(8);await expect(all()).toHaveAttribute('aria-pressed','false');await all().click()
 await expect(title).toHaveText('Toda Suiza');await expect(title).toBeFocused();await expect(page.getByRole('dialog',{name:'Tus regiones'})).toHaveCount(0)
 await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA.calls.at(-1))).toEqual({key:'enfocar',value:null})
 await expect(page.locator('.sv-map-loading')).toHaveCount(0);await expect(page.locator('.sv-map-frame canvas:not([data-static-frame])')).toHaveCount(1);await expect(page.locator('.sv-map-frame canvas').last()).toBeVisible()
 assert.equal(await page.getByRole('progressbar',{name:'Niveles de la región'}).getAttribute('aria-valuenow'),'1')
 for(const [width,height]of [[390,844],[375,667]])for(const theme of ['clara','oscura']){await page.setViewportSize({width,height});await page.evaluate(t=>{document.documentElement.dataset.suizamenteTheme=t;window.scrollTo(0,0)},theme);await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/toda-suiza-'+theme+'-'+width+'.png',fullPage:true})}
 await title.click();await expect(all()).toHaveAttribute('aria-pressed','true');await page.screenshot({path:out+'/selector.png'});await page.locator('.sv-exp-regions>button[aria-disabled=true]').first().evaluate(el=>el.click());await expect(page.getByRole('dialog',{name:'Tus regiones'})).toBeVisible()
 await page.locator('.sv-exp-regions>button[aria-disabled=false]').first().click();await expect(title).toHaveText('Zentralschweiz');await expect(page.locator('.sv-exp-return')).toBeVisible();await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA.calls.at(-1)?.key)).toBe('verRegion')
 await title.click();await all().click();await expect(title).toHaveText('Toda Suiza');await expect(page.locator('.sv-exp-return')).toHaveCount(0)
 // A future canton stays unavailable even though its geometry is now visible.
 await page.evaluate(()=>globalThis.__mapQA.select('BE'));await expect(page.getByRole('status').filter({hasText:'es de otra región'})).toBeVisible();await expect(page.locator('.sv-canton-build')).toHaveCount(0)
 await page.locator('.sv-canton-strip .sv-canton-card').first().click();await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA.calls.at(-1))).toEqual({key:'enfocar',value:'ZH'})
 await page.getByRole('button',{name:'Ver toda Suiza',exact:true}).click();await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA.calls.at(-1))).toEqual({key:'enfocar',value:null});await expect(title).toHaveText('Toda Suiza')
 await title.click();await page.locator('.sv-exp-regions>button[aria-current=step]').click();await expect(title).toHaveText('Zürich');await expect.poll(()=>page.evaluate(()=>globalThis.__mapQA.calls.at(-1)?.key)).toBe('verRegion')
 const after=await call(db,A,'mapa');after.jugador.ultimo_visto_en=before.jugador.ultimo_visto_en // Reading the page updates presence only.
 assert.deepEqual(after,before);assert.equal((await call(db,A,'jugador')).jugador.monedas,wallet.jugador.monedas)
 await writeFile(out+'/resultado.json',JSON.stringify({engine,wholeCountrySelectable:true,real26CantonRenderer:true,regionCameraRestored:true,cantonBackShowsWholeCountry:true,futureRegionsStillLocked:true,mapAndWalletUnchanged:true,themes:['clara','oscura'],sizes:[[390,844],[375,667]]},null,2))
 console.log('PASS '+engine+': whole-country selector, actual 26-canton renderer, regional and canton views, locked future regions, unchanged map/wallet, both mobile sizes/themes')
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
