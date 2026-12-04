/* global getComputedStyle */
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='disenos/capturas-retos-permanentes/'+engine,expect=rawExpect.configure({timeout:15000})
let preview,browser,page
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5921:5920,{hmr:false,mejoras:true,modos:true,nuevaPartida:true,experiencia:true})
 const {db}=preview;await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true');const invite=await call(db,A,'invitar_amigo');await call(db,B,'aceptar_amigo',{codigo:invite.codigo})
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
 const session={access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')}
 async function context(){const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});await c.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},session);return c}
 const c=await context();page=await c.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 async function go(path='/misiones'){await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente'+path)}
 await go();const section=page.getByRole('region',{name:'Retos para compartir y jugar',exact:true}),cards=section.locator('.sv-permanent-challenge')
 await expect(cards).toHaveCount(4);await expect(cards.locator('h3')).toHaveText(['Invita a 5 personas','Ruleta con 5 amigos','Prueba los 5 modos','Juega en 3 días distintos']);await expect(section.getByRole('progressbar',{name:'Invita a 5 personas'})).toHaveAttribute('aria-valuenow','1')
 await expect(section.getByText('Sin prisa: no caducan. Cada premio se cobra una sola vez.',{exact:true})).toBeVisible()
 for(const [width,height]of [[390,844],[375,667]])for(const theme of ['clara','oscura']){
  await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  for(const link of await section.getByRole('link').all())assert.ok((await link.boundingBox()).height>=44)
  await page.screenshot({path:out+'/misiones-'+theme+'-'+width+'.png',fullPage:true})
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));const last=await cards.last().boundingBox(),nav=await page.locator('.sv-nav-pill').boundingBox();assert.ok(last.y+last.height<=nav.y-16,'Last challenge stays above the navigation')
 }
 for(const theme of ['clara','oscura']){await page.setViewportSize({width:390,height:2400});await page.evaluate(t=>{document.documentElement.dataset.suizamenteTheme=t;window.scrollTo(0,0)},theme);await section.screenshot({path:out+'/retos-'+theme+'-390.png'})}
 await page.setViewportSize({width:390,height:844})
 // Progress belongs to the account, including on another device.
 const other=await context(),otherPage=await other.newPage();await db.exec('DELETE FROM suizamente_private.suizamente_limites');await otherPage.goto(preview.origin+'/suizamente/misiones');await expect(otherPage.getByRole('progressbar',{name:'Invita a 5 personas'})).toHaveAttribute('aria-valuenow','1');await other.close()
 await section.getByRole('link',{name:'Invitar',exact:true}).click();await expect(page).toHaveURL(/\/amigos\?invitar=1$/);await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('button',{name:/Copiar enlace$/})).toBeEnabled();await page.screenshot({path:out+'/invitar.png'});await page.keyboard.press('Escape')
 assert.equal((await db.query('SELECT count(*)::integer n FROM suizamente_private.invitaciones_aceptadas WHERE persona=$1',[A])).rows[0].n,1,'Opening the share sheet is not a successful invitation')
 await go();await section.getByRole('link',{name:'Elegir rival',exact:true}).click();await expect(page.getByRole('heading',{name:'Elige rival',exact:true})).toBeVisible()
 await go();await section.getByRole('link',{name:'Probar modos',exact:true}).click();await expect(page.getByRole('heading',{name:'Nueva partida',exact:true})).toBeVisible()
 // Isolated receipts let the actual claim endpoint complete the first challenge.
 for(let n=4;n<=7;n++)await db.query('INSERT INTO suizamente_private.invitaciones_aceptadas(persona,invitado) VALUES($1,$2) ON CONFLICT DO NOTHING',[A,String(n).repeat(8)+'-aaaa-4aaa-8aaa-aaaaaaaaaaaa'])
 const before=(await call(db,A,'jugador')).jugador.monedas;await go();await expect(cards.first().getByText('Premio recibido',{exact:true})).toBeVisible();await expect(section.getByRole('progressbar',{name:'Invita a 5 personas'})).toHaveAttribute('aria-valuenow','5');assert.equal((await call(db,A,'jugador')).jugador.monedas,before+120)
 await page.screenshot({path:out+'/premio-recibido.png',fullPage:true});await go();assert.equal((await call(db,A,'jugador')).jugador.monedas,before+120)
 await db.exec("UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{retosPermanentes,activo}','false')");await go();await expect(section).toHaveCount(0);await expect(page.locator('.sv-mission')).toHaveCount(3)
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,fourPermanentChallenges:true,accountProgressAcrossDevices:true,realInvitationSheet:true,realGameRoutes:true,automaticOnceOnlyReward:true,independentOfDailyMissions:true,sizes:[[390,844],[375,667]],themes:['clara','oscura'],errors},null,2))
 console.log('PASS '+engine+': four permanent challenges, progress on another device, invitation/rival/mode routes, once-only prize, light/dark mobile layout and off switch')
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
