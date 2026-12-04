import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='disenos/capturas-seguir-jugando/'+engine,expect=rawExpect.configure({timeout:20000})
let preview,browser,page,navigating=false
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5931:5930,{hmr:false,mejoras:{wortli:true,minuto:true,espejo:true,misterio:true,unToque:true},modos:true,nuevaPartida:true,experiencia:true,misterioHoy:true});const {db}=preview
 await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
 const session={access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')}
 async function signed(){const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});await c.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},session);return c}
 const context=await signed();page=await context.newPage();const errors=[],unloadWarnings=[];page.on('pageerror',e=>{if(engine==='webkit'&&navigating&&/api\/suizamente\/.*due to access control checks\.$/.test(e.message))unloadWarnings.push(e.message);else errors.push(e.message)})
 async function go(path=''){await db.exec('DELETE FROM suizamente_private.suizamente_limites');navigating=true;try{await page.goto(preview.origin+'/suizamente'+path)}finally{navigating=false}}
 const ids={}
 for(const mode of ['verdadero','masmenos']){
  await go('/'+mode);await expect(page.getByRole('button',{name:'Jugar',exact:true})).toBeVisible();await page.getByRole('button',{name:'Jugar',exact:true}).click();await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','1');ids[mode]=page.url().split('/').pop()
  await page.locator('.sv-solo-answer-buttons button').first().click();await expect(page.locator('.sv-solo-result')).toBeVisible();await page.getByRole('link',{name:'Salir de la ronda'}).click()
  const name=mode==='verdadero'?'¿Verdadero o falso?':'¿Más o menos?',link=page.getByRole('link',{name:'Continuar '+name+'.',exact:false});await expect(link).toBeVisible();await expect(link).toContainText(mode==='verdadero'?'Frase 2 de 10':'Cifra 2 de 10');await link.click();await expect(page).toHaveURL(new RegExp('/'+mode+'/'+ids[mode]+'$'));await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow','2');await expect(page.locator('.sv-solo-result')).toHaveCount(0)
 }
 const word=await mejoraCall(db,A,'wortli/empezar',{clave:crypto.randomUUID()}),minute=await mejoraCall(db,A,'minuto/empezar',{clave:crypto.randomUUID()})
 // Only the local fixture uses a long deadline so the UI assertions do not race the real minute.
 await db.query("UPDATE suizamente_private.minuto_partidas SET fin_previsto=clock_timestamp()+interval '10 minutes' WHERE id=$1",[minute.id])
 const mystery=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0];await db.query('INSERT INTO suizamente_private.misterios(fecha,payload) VALUES(suizamente_private.v7_hoy(),$1::jsonb) ON CONFLICT DO NOTHING',[JSON.stringify(mystery)]);await mejoraCall(db,A,'misterio/hoy')
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,B]);const mirror=await mejoraCall(db,A,'espejo/crear',{amigo:B,clave:crypto.randomUUID()});await mejoraCall(db,A,'espejo/empezar',{id:mirror.id})
 const roulette=await call(db,A,'crear_partida',{rival:B});await go()
 const panel=page.getByRole('tabpanel',{name:/Seguir jugando/}),continuations=panel.getByRole('link',{name:/^Continuar /})
 await expect(continuations).toHaveCount(6);await expect(continuations.first()).toContainText('El minuto suizo');await expect(page.getByText('Aún no tienes partidas',{exact:true})).toHaveCount(0)
 await expect(page.getByRole('tab',{name:/Seguir jugando:/})).toHaveAttribute('aria-label',/Seguir jugando: [67] partidas/)
 for(const [width,height]of [[390,844],[375,667]])for(const theme of ['clara','oscura']){
  await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  for(const link of await continuations.all())assert.ok((await link.boundingBox()).height>=44)
  await page.screenshot({path:out+'/inicio-'+theme+'-'+width+'.png',fullPage:true})
 }
 await page.setViewportSize({width:390,height:2400});for(const theme of ['clara','oscura']){await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);await page.locator('.sv-home-matches').screenshot({path:out+'/seguir-'+theme+'.png'})}await page.setViewportSize({width:390,height:844})
 const device=await signed(),other=await device.newPage();await db.exec('DELETE FROM suizamente_private.suizamente_limites');await other.goto(preview.origin+'/suizamente');await expect(other.getByRole('tabpanel',{name:/Seguir jugando/}).getByRole('link',{name:/^Continuar /})).toHaveCount(6);await other.getByRole('link',{name:/^Continuar ¿Verdadero o falso/}).click();await expect(other).toHaveURL(new RegExp('/verdadero/'+ids.verdadero+'$'));await expect(other.getByRole('progressbar')).toHaveAttribute('aria-valuenow','2');await device.close()
 await continuations.filter({hasText:'Wörtli'}).click();await expect(page.locator('.sv-wt-keyboard')).toBeVisible();assert.equal((await db.query("SELECT id FROM suizamente_private.wortli_partidas WHERE persona=$1 AND estado='jugando'",[A])).rows[0].id,word.id)
 await go();await continuations.filter({hasText:'El minuto suizo'}).click();await expect(page).toHaveURL(new RegExp('/minuto/'+minute.id+'$'));await expect(page.locator('.sv-mj-minute-game')).toBeVisible()
 let mirrorState=await mejoraCall(db,A,'espejo/ver',{id:mirror.id});for(let n=0;n<mirrorState.total;n++){await db.exec('DELETE FROM suizamente_private.suizamente_limites');mirrorState=await mejoraCall(db,A,'espejo/respuesta',{id:mirror.id,n,opcion:0})}
 await db.query("UPDATE suizamente_private.minuto_partidas SET fin_previsto=clock_timestamp()-interval '1 second' WHERE id=$1",[minute.id]);await db.query('UPDATE suizamente_private.modos_rondas SET terminada=clock_timestamp(),posicion=jsonb_array_length(elementos) WHERE id=$1',[ids.verdadero]);await go();await expect(continuations).toHaveCount(3)
 await page.getByRole('tab',{name:/En espera:/}).click();await expect(page.getByRole('link',{name:/Reto espejo\. Tu parte está terminada/})).toBeVisible();assert.ok((await call(db,A,'partidas')).partidas.some(m=>m.id===roulette.id))
 await context.route('**/api/suizamente/config',async route=>{const response=await route.fetch(),json=await response.json();json.modos.masOMenos.activo=false;await route.fulfill({response,json})});await go();await page.getByRole('tab',{name:/Seguir jugando:/}).click();await expect(continuations).toHaveCount(2);await expect(continuations.filter({hasText:'¿Más o menos?'})).toHaveCount(0)
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,exactRoundAndNextQuestion:true,unfinishedFeedbackResumesNext:true,sixModes:true,crossDevice:true,wordSameGame:true,minuteSameClock:true,completedExpiredExcluded:true,mirrorWaiting:true,roulettePreserved:true,flagsOff:true,sizes:[[390,844],[375,667]],themes:['clara','oscura'],errors,unloadWarnings},null,2));console.log('PASS '+engine+': Home resumes six modes, same question/word/clock, another device, waiting mirror, completed/expired filters and mobile themes')
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
