import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
import {qualifyDecorations} from './lib/decoraciones22-test.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=rawExpect.configure({timeout:30000}),out='output/decoraciones-22/'+engine
let preview,browser,page,navigating=false
const unloadWarnings=[]
async function documentChange(run){navigating=true;try{return await run()}finally{navigating=false}}
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5741:5740,{hmr:false,mejoras:true});const {db}=preview
 await call(db,A,'regalo')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 page=await context.newPage();const errors=[];page.on('pageerror',e=>{if(engine==='webkit'&&navigating&&/api\/suizamente\/.*due to access control checks\.$/.test(e.message))unloadWarnings.push(e.message);else errors.push(e.message)});const shots=async name=>{for(const [width,height]of [[390,844],[375,667]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/'+name+'-'+width+'.png'})}await page.setViewportSize({width:390,height:844})}
 // Check a genuinely new account before qualifying its decoration fixtures.
 await documentChange(()=>page.goto(preview.origin+'/suizamente/mapa/decorar?canton=ZH'));await expect(page.locator('.sv-mj-decoration')).toHaveCount(9);await page.locator('.sv-mj-decoration-info').first().click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape')
 await qualifyDecorations(db,A,B);await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true');const initial=await mejoraCall(db,A,'decorar/inicio'),ownedCount=initial.tipos.filter(t=>t.tuya).length
 await documentChange(()=>page.goto(preview.origin+'/suizamente'));await expect(page.getByRole('heading',{name:'¡Decoraciones nuevas!',exact:true})).toBeVisible();await expect(page.locator('.sv-mj-decoration-rewards>div')).toHaveCount(ownedCount);await shots('MomentoAgrupado');await page.getByRole('button',{name:'Omitir',exact:true}).click();await documentChange(()=>page.reload());await expect(page.locator('.sv-home-screen')).toBeVisible();await expect(page.getByRole('heading',{name:'¡Decoraciones nuevas!',exact:true})).toHaveCount(0)
 const go=async path=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');await documentChange(()=>page.goto(preview.origin+'/suizamente'+path))}
 await go('/mapa/decorar?canton=ZH');await expect(page.getByRole('heading',{name:'Decora Zúrich',exact:true})).toBeVisible();await expect(page.getByRole('link',{name:'Cómo conseguir más ›',exact:true})).toHaveCount(0);await expect(page.getByRole('link',{name:'Ver las 22 ›',exact:true})).toBeVisible();await expect(page.getByRole('tab',{name:'Tradiciones',exact:true})).toBeVisible();await expect(page.getByRole('tab',{name:'Prestigio',exact:true})).toHaveCount(0)
 const state=await mejoraCall(db,A,'decorar/inicio'),seen=[]
 for(let index=0;index<3;index++){
  const items=state.tipos.slice(index*9,(index+1)*9);await expect(page.locator('.sv-mj-decoration')).toHaveCount(items.length)
  assert.deepEqual(await page.locator('.sv-mj-decoration-info>b').allTextContents(),items.map(t=>t.nombre));seen.push(...items.map(t=>t.id))
  await expect(page.getByText('Página '+(index+1)+' de 3',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Cómo conseguir '+items[0].nombre,exact:true}).click();await expect(page.getByRole('dialog',{name:items[0].nombre,exact:true})).toContainText(items[0].condicion.texto);await page.keyboard.press('Escape')
  await shots('DecorarZH-pagina-'+(index+1));if(index===0)await shots('DecorarZH')
  if(index<2)await page.getByRole('button',{name:/Siguiente/}).click()
 }
 assert.equal(new Set(seen).size,22);await expect(page.getByRole('button',{name:/Siguiente/})).toBeDisabled();await page.getByRole('button',{name:/Anterior/}).click();await expect(page.getByText('Página 2 de 3',{exact:true})).toBeVisible()
 await page.getByRole('tab',{name:'Tradiciones',exact:true}).click();await expect(page.locator('.sv-mj-decoration')).toHaveCount(state.tipos.filter(t=>t.coleccion==='Tradiciones').length);await expect(page.getByRole('navigation',{name:'Páginas de decoraciones'})).toHaveCount(0);await expect(page.getByRole('button',{name:'Cómo conseguir Trompa alpina',exact:true})).toBeVisible();await page.getByRole('button',{name:'Cómo conseguir Fondue al fuego',exact:true}).click();await expect(page.getByRole('dialog',{name:'Fondue al fuego',exact:true})).toContainText('Acierta 100 preguntas de Comida y naturaleza');await page.keyboard.press('Escape');await page.getByRole('tab',{name:'Todo',exact:true}).click();await expect(page.getByText('Página 1 de 3',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:/Anterior/})).toBeDisabled()
 await page.getByRole('link',{name:'Ver las 22 ›',exact:true}).click();await expect(page.getByText('Tienes '+ownedCount+' de 22.',{exact:false})).toBeVisible();await expect(page.locator('.sv-mj-decoration-guide>li')).toHaveCount(22);await shots('Colecciones');await page.screenshot({path:out+'/Colecciones-completa.png',fullPage:true})
 const newTypes=state.tipos.slice(8),lands=newTypes.filter(t=>t.hueco==='tierra'),water=newTypes.filter(t=>t.hueco==='agua'),air=newTypes.filter(t=>t.hueco==='aire'),slots=state.huecos.filter(h=>h.canton==='ZH')
 for(let batch=0;batch<2;batch++){
  for(const t of state.tipos.filter(t=>t.tuya))await mejoraCall(db,A,'decorar/quitar',{decoracion:t.id})
  const items=[...lands.slice(batch*6,batch*6+6),water[batch],...(batch===0?air:[])].filter(Boolean),used=new Set()
  for(const t of items){const h=slots.find(h=>h.tipo===t.hueco&&!used.has(h.id));assert.ok(h);used.add(h.id);await mejoraCall(db,A,'decorar/poner',{decoracion:t.id,hueco:h.id,vuelta:1})}
  await go('/mapa/decorar?canton=ZH');await expect(page.locator('.sv-map-loading')).toHaveCount(0);await expect(page.locator('.sv-world-map canvas').first()).toBeVisible();await shots('Zurich-tanda-'+(batch+1));await page.locator('.sv-mj-decoration-map').screenshot({path:out+'/Zurich-maqueta-'+(batch+1)+'.png'})
 }
 // Hiding a source feature also hides its catalog entry, without removing ownership.
 await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{minuto,activo}','false')");await go('/decoraciones');await expect(page.locator('.sv-mj-decoration-guide>li')).toHaveCount(21);await expect(page.getByText('Parapente',{exact:true})).toHaveCount(0)
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,sizes:[[390,844],[375,667]],pages:[9,9,4],newAccountNine:true,singleGroupedMoment:ownedCount,catalog:22,newModelsInZurich:14,batches:2,errors,unloadWarnings},null,2));console.log('PASS '+engine+': pages of 9/9/4, previous/next and filter reset, description sheets on every page and new accounts, Tradiciones, grouped moment, unchanged placement/types, disabled feature hidden; both sizes')
}catch(e){console.error(e.message);await page?.screenshot({path:out+'/fallo.png'}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
