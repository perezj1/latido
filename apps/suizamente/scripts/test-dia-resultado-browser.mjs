import assert from 'node:assert/strict'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve,extname,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium,webkit,expect as baseExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=baseExpect.configure({timeout:20000}),out='output/dia-resultado/'+engine
let preview,browser,page,reference,refServer
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5793:5792,{hmr:false});const {db}=preview
 await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true})
 await context.addInitScript(session=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(session));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 let modern=true
 await context.route('**/api/suizamente/config',async route=>{const response=await route.fetch(),json=await response.json();assert.equal(json.preguntaDia.resultadoNuevo,true);await route.fulfill({response,json:{...json,preguntaDia:{resultadoNuevo:modern}}})})
 page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const go=async()=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente/pregunta-del-dia');await expect(page.locator('.sv-day')).toBeVisible()}
 const shots=async name=>{for(const theme of ['clara','oscura'])for(const [width,height]of [[390,844],[375,667]]){await page.setViewportSize({width,height});await page.evaluate(theme=>document.documentElement.dataset.suizamenteTheme=theme,theme);await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(modern){assert.equal(await page.locator('.sv-day-result').evaluate(el=>getComputedStyle(el).backgroundColor),theme==='clara'?'rgb(251, 249, 246)':'rgb(13, 17, 24)');assert.equal(await page.locator('.sv-day-result a,.sv-day-result button').evaluateAll(nodes=>nodes.every(el=>el.getBoundingClientRect().height>=44)),true)}await page.screenshot({path:out+'/'+name+'-'+theme+'-'+width+'.png',fullPage:true})}await page.evaluate(()=>document.documentElement.dataset.suizamenteTheme='clara');await page.setViewportSize({width:390,height:844})}
 await go();await expect(page.locator('.sv-options>button').first()).toBeVisible();assert.equal(await page.locator('.sv-day-result').count(),0,'Voting screen unchanged')
 const before=(await call(db,A,'jugador')).jugador.monedas
 await page.locator('.sv-options>button').first().click();await expect(page.getByRole('heading',{name:'¡Primer voto!',exact:true})).toBeVisible()
 const day=await call(db,A,'dia'),pid=day.id,reward=day.premio.monedas
 assert.equal((await call(db,A,'jugador')).jugador.monedas,before+reward);assert.equal(reward,5)
 await expect(page.getByRole('progressbar',{name:'Votos para ver el resultado'})).toHaveAttribute('aria-valuenow','1')
 await expect(page.getByText(/Avísame/)).toHaveCount(0);await expect(page.getByRole('button',{name:'Compartir para que voten',exact:true})).toHaveCount(1)
 assert.equal(await page.locator('.sv-day-result-options>li[aria-label*="%\"]').count(),0);await shots('PrimerVoto')
 const fixture=async(total,own)=>{
  await db.query('DELETE FROM suizamente_private.suizamente_votos WHERE pregunta_id=$1 AND jugador_id<>$2',[pid,A])
  await db.query("INSERT INTO suizamente_private.suizamente_votos(pregunta_id,jugador_id,opcion) SELECT $1,'fixture-'||i,CASE WHEN i<=$3 THEN 0 ELSE 1 END FROM generate_series(1,$2::integer) i",[pid,total-1,own-1]);await db.query("UPDATE suizamente_private.suizamente_votos SET pais=CASE WHEN substring(jugador_id from 9)::integer<=9 THEN 'CO' ELSE 'ES' END,anos_suiza=CASE WHEN substring(jugador_id from 9)::integer<=9 THEN 'menos1' ELSE '1a3' END WHERE pregunta_id=$1 AND jugador_id LIKE 'fixture-%'",[pid]);await go()
 }
 await fixture(7,4);await expect(page.getByRole('heading',{name:'Tu voto cuenta',exact:true})).toBeVisible();await expect(page.getByText('7 de 20',{exact:true})).toBeVisible();await shots('PocosVotos')
 await page.getByRole('button',{name:'Guardar en la libreta',exact:true}).click();await expect(page.getByRole('button',{name:'Quitar de la libreta',exact:true})).toHaveAttribute('aria-pressed','true');assert.ok((await call(db,A,'libreta')).datos.some(q=>q.id===pid))
 await page.getByRole('button',{name:'Proponer corrección',exact:true}).click();await expect(page.getByRole('dialog',{name:'Proponer corrección'})).toBeVisible();await page.getByRole('textbox',{name:'Qué está mal'}).fill('Revisión local de prueba');await page.getByRole('button',{name:'Enviar aviso',exact:true}).click();await expect(page.getByText('Gracias por avisar',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Compartir para que voten',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape')
 for(const [name,own,title]of [['Mayoria',26,'¡Eres mayoría!'],['Minoria',10,'Eres minoría'],['Empate',20,'¡Empate!']]){
  await fixture(40,own);await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();await expect(page.locator('.sv-day-percent')).toContainText(String(Math.round(100*own/40)));await expect(page.getByText('40 votos',{exact:true})).toBeVisible()
  await expect(page.getByRole('tabpanel',{name:'País'})).toContainText('España');await expect(page.getByText('Colombia',{exact:true})).toHaveCount(0)
  const tab=page.getByRole('tab',{name:'País',exact:true});await tab.focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Años en Suiza',exact:true})).toBeFocused();await expect(page.getByRole('tabpanel',{name:'Años en Suiza'})).toContainText('De 1 a 3 años');await expect(page.getByText('Menos de 1 año',{exact:true})).toHaveCount(0);await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('button',{name:'Compartir el resultado',exact:true})).toHaveCount(1);await shots(name)
 }
 assert.equal((await call(db,A,'jugador')).jugador.monedas,before+reward,'Revisits never pay again')
 const hours=await page.evaluate(async()=>{const {hoursUntilTomorrow}=await import('/game/src/components/suizamente/v2/DayResult.jsx');return [hoursUntilTomorrow(new Date('2026-03-28T23:00:00Z')),hoursUntilTomorrow(new Date('2026-10-24T22:00:00Z')),hoursUntilTomorrow(new Date('2026-12-02T22:30:00Z'))]});assert.deepEqual(hours,[23,25,1])
 modern=false;await go();await expect(page.locator('.sv-day-result')).toHaveCount(0);await expect(page.locator('.sv-day-headline')).toBeVisible();await shots('AnteriorResultado');await fixture(7,4);await expect(page.locator('.sv-privacy')).toBeVisible();await shots('AnteriorPocos')
 // Save the unchanged supplied references, then put the new app captures beside them.
 const design=resolve(process.env.SUIZAMENTE_DESIGN_ROOT||'../../../latido/suizamente')
 refServer=createServer(async(req,res)=>{try{const file=resolve(design,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(design+sep))throw new Error('Path');const body=await readFile(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');res.end(body)}catch{res.statusCode=404;res.end()}});await new Promise(r=>refServer.listen(0,'127.0.0.1',r))
 reference=await browser.newPage({viewport:{width:1280,height:1500},reducedMotion:'reduce'});await reference.goto('http://127.0.0.1:'+refServer.address().port+'/disenos/mejoras.html')
 for(const [id,name]of [['ResultadoPocos','PocosVotos'],['Resultado','Mayoria']]){
  await reference.locator('#p-'+id).screenshot({path:out+'/'+id+'-diseno.png'})
  const html='<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#EEF1F5}main{display:flex;gap:16px;align-items:start}figure{margin:0}img{max-width:390px}</style><h1>'+id+' · diseño y app (sin botón de aviso)</h1><main><figure><figcaption>mejoras.html #'+id+'</figcaption><img src="'+id+'-diseno.png"></figure>'+[390,375].map(w=>'<figure><figcaption>App '+w+'</figcaption><img src="'+name+'-clara-'+w+'.png"></figure>').join('')+'</main>'
  await writeFile(out+'/'+id+'-comparacion.html',html)
 }
 await reference.close();reference=await browser.newPage({viewport:{width:1240,height:1500},reducedMotion:'reduce'});for(const id of ['ResultadoPocos','Resultado']){await reference.goto(pathToFileURL(resolve(out+'/'+id+'-comparacion.html')).href);await reference.screenshot({path:out+'/'+id+'-comparacion.png',fullPage:true})}
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,cases:['first','few','majority','minority','tie','legacy'],themes:['clara','oscura'],sizes:[[390,844],[375,667]],singleShare:true,noReminder:true,privacy:true,bookmark:true,correction:true,rewardOnce:true,zurichDST:hours,errors},null,2));console.log('PASS '+engine+': daily result cases, privacy, reward once, bookmark/correction/share, legacy, both sizes/themes, Zurich DST')
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close();await new Promise(r=>refServer?refServer.close(r):r())}
