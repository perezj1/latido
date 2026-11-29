import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='output/wortli-bolsa/'+engine,expect=rawExpect.configure({timeout:30000})
let preview,browser,page,navigating=false
const change=async fn=>{navigating=true;try{return await fn()}finally{navigating=false}}
try{
 await mkdir(out,{recursive:true})
 preview=await startSuizamentePreview(engine==='webkit'?5773:5772,{hmr:false,mejoras:{wortli:true,minuto:true,espejo:true,misterio:true,unToque:true},misterioHoy:true})
 const {db}=preview,bank=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras
 await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 const today=(await db.query('SELECT suizamente_private.v7_hoy()::text d')).rows[0].d,m=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0]
 await db.query('INSERT INTO suizamente_private.misterios VALUES($1,$2::jsonb)',[today,JSON.stringify(m)])
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true,args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]})
 const session={access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')}
 async function signed(motion='reduce'){
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:motion})
  await c.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},session)
  return c
 }
 const context=await signed('no-preference');page=await context.newPage();const errors=[],privateUrls=[],unloadWarnings=[]
 page.on('pageerror',e=>{if(engine==='webkit'&&navigating&&/api\/suizamente\/.*due to access control checks\.$/.test(e.message))unloadWarnings.push(e.message);else errors.push(e.message)})
 page.on('request',r=>{if(/data\/wortli|fuentes\//.test(r.url()))privateUrls.push(r.url())})
 const go=async path=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');await change(()=>page.goto(preview.origin+'/suizamente'+path))}
 const shots=async name=>{for(const [width,height]of [[390,844],[375,667]]){await page.setViewportSize({width,height});await expect.poll(()=>page.locator('.sv-wt-bag-drawing>img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);await expect(page.locator('.sv-wortli.is-finished .sv-wt-cost')).toHaveCount(0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/'+name+'-'+width+'.png'})}await page.setViewportSize({width:390,height:844})}
 const state=async()=>(await db.query("SELECT id FROM suizamente_private.wortli_partidas WHERE persona=$1 AND estado='jugando'",[A])).rows[0]
 const fixture=async term=>{const p=await state(),w=bank.find(w=>w.palabra===term);assert.ok(w);await db.query('UPDATE suizamente_private.wortli_partidas SET palabra=$2,payload=$3::jsonb WHERE id=$1',[p.id,w.id,JSON.stringify(w)]);await go('/wortli')}
 const amount=n=>expect(page.locator('.sv-wt-bag>strong')).toHaveText(String(n))
 const another=async()=>{await page.getByRole('button',{name:/Otra palabra/}).click();await expect(page.locator('.sv-wt-keyboard')).toBeVisible();await amount(10)}
 const complete=async word=>{for(const letter of new Set(word.trim().toLocaleUpperCase('de-CH').replaceAll(' ',''))){if(await page.locator('.sv-wt-finish').count())break;if(await page.getByRole('button',{name:letter+', acertada',exact:true}).count())continue;const key=page.getByRole('button',{name:letter,exact:true});await expect(key).toBeEnabled();await key.click();await expect.poll(async()=>await page.locator('.sv-wt-finish').count()||await page.getByRole('button',{name:letter+', acertada',exact:true}).count()).toBeGreaterThan(0)}}
 await go('');await expect(page.locator('.sv-mj-modes>a')).toHaveCount(4);await page.getByRole('link',{name:/Wörtli/}).click()
 await expect(page.getByRole('heading',{name:'Cómo se juega',exact:true})).toBeVisible();await expect(page.locator('.sv-wt-bag-drawing>img')).toBeVisible();await shots('Wortli')
 await page.getByRole('button',{name:/Empezar/}).click();await expect(page.locator('.sv-wt-keyboard')).toBeVisible();await expect(page.getByRole('button',{name:'Resolver',exact:true})).toHaveCount(0);await amount(10)
 await fixture('Gipfeli');await expect(page.locator('.sv-wt-language')).toHaveText('Suizo alemán')
 for(const l of ['I','E','L']){await page.getByRole('button',{name:l,exact:true}).click();await expect(page.getByRole('button',{name:l+', acertada',exact:true})).toBeDisabled()}
 await page.getByRole('button',{name:'A',exact:true}).click();await amount(9);await expect(page.locator('.sv-wt-cost')).toHaveText('−1')
 await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(1);await expect(page.locator('.sv-wt-flying-coin')).toHaveCSS('animation-name','sv-wt-coin-out')
 await page.getByRole('button',{name:'R',exact:true}).click();await amount(8)
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(0);await expect(page.locator('.sv-wt-cost')).toHaveText('−1')
 for(const key of await page.locator('.sv-wt-keyboard button').all())assert.ok((await key.boundingBox()).height>=44)
 await expect(page.getByRole('navigation',{name:'Navegación principal',exact:true})).toHaveCount(0);await shots('WortliJuego')
 await page.getByRole('button',{name:'Cómo se juega a Wörtli',exact:true}).click();await expect(page.getByRole('heading',{name:'Cómo se juega',exact:true})).toBeVisible();await page.getByRole('button',{name:'Volver a la palabra',exact:true}).click();await amount(8)
 await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:/^Una casilla/}).click();await page.getByRole('button',{name:/Casilla 1\. Sin descubrir/}).click();await amount(6);await expect(page.locator('.sv-wt-cost')).toHaveText('−2');await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(2);await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(0)
 await complete('Gipfeli');await expect(page.getByRole('heading',{name:'¡Resuelta!',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Conseguiste',exact:true})).toBeVisible();await amount(6);await expect(page.locator('.sv-wt-bag-summary')).toContainText('+5 XP');await shots('WortliFin')
 const save=()=>page.getByRole('button',{name:'Guardar la palabra en tu libreta',exact:true}),remove=()=>page.getByRole('button',{name:'Quitar la palabra de tu libreta',exact:true})
 await save().click();await expect(remove()).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('status').filter({hasText:'Guardado en tu libreta'})).toBeVisible()
 assert.equal((await call(db,A,'libreta')).datos[0].palabra,'Gipfeli')
 await remove().click();await expect(save()).toHaveAttribute('aria-pressed','false');await save().click();await expect(remove()).toHaveAttribute('aria-pressed','true')
 await another();await expect(page.locator('.sv-wt-top')).toContainText('+6');await fixture('Chuchichäschtli');await expect(page.locator('.sv-wt-cells>button')).toHaveCount(15);await expect(page.locator('.sv-wt-hints')).toContainText('10 ÷ 15 letras');await shots('PalabraLarga')
 await page.evaluate(()=>document.documentElement.setAttribute('data-suizamente-theme','oscura'));await shots('WortliOscuro');await page.evaluate(()=>document.documentElement.setAttribute('data-suizamente-theme','clara'))
 await page.getByRole('button',{name:/^Una casilla/}).click();await page.getByRole('button',{name:/Casilla 1\. Sin descubrir/}).click();await amount(9)
 const other=await signed(),device=await other.newPage();await device.goto(preview.origin+'/suizamente/wortli');await expect(device.locator('.sv-wt-keyboard')).toBeVisible();await expect(device.locator('.sv-wt-bag>strong')).toHaveText('9');await expect(device.getByRole('button',{name:/Empezar/})).toHaveCount(0);await other.close();await page.bringToFront()
 await page.getByRole('button',{name:'Me rindo',exact:true}).click();await expect(page.getByText(/por jugar · nunca pierdes monedas tuyas/)).toBeVisible();await amount(0)
 await another();await fixture('Velo');await shots('PalabraCorta');await page.keyboard.press('v');await expect(page.getByRole('button',{name:'V, acertada',exact:true})).toBeDisabled();await amount(10)
 await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:/^Una casilla/}).click();await page.getByRole('button',{name:/Casilla 2\. Sin descubrir/}).click();await amount(7);await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(3);for(const letter of ['X','Z']){await page.getByRole('button',{name:letter,exact:true}).click();await expect(page.getByRole('button',{name:letter+', no está en la palabra',exact:true})).toBeDisabled()}await amount(5);await expect(page.locator('.sv-wt-flying-coin')).toHaveCount(1);await page.emulateMedia({reducedMotion:'reduce'})
 await page.getByRole('button',{name:/^Qué significa/}).click();await amount(3);await expect(page.locator('.sv-wt-meaning')).toHaveText('bicicleta');await complete('Velo');await expect(page.getByRole('heading',{name:'¡Resuelta!',exact:true})).toBeVisible()
 await another();await fixture('Fahrrad');await expect(page.locator('.sv-wt-language')).toHaveText('Alemán');await shots('EtiquetaAleman');await page.getByRole('button',{name:'Me rindo',exact:true}).click();await amount(0);await expect(page.locator('.sv-wt-bag-summary')).toContainText('+2 XP')
 await another();await fixture('Chuchichäschtli');await page.getByRole('button',{name:'H',exact:true}).click();await expect(page.getByRole('button',{name:'H, acertada',exact:true})).toBeDisabled();const active=await state();await db.query('UPDATE suizamente_private.wortli_partidas SET bote=1 WHERE id=$1',[active.id]);await go('/wortli');await page.getByRole('button',{name:'Z',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Se vació la bolsa',exact:true})).toBeVisible();await amount(0);await expect(page.locator('.sv-wt-bag')).toHaveClass(/empty/);await expect(page.locator('.sv-wt-bag-summary')).toContainText('+2 XP');await shots('WortliSinBote')
 await save().click();await expect(remove()).toHaveAttribute('aria-pressed','true');await remove().click();await expect(save()).toHaveAttribute('aria-pressed','false')
 await page.getByRole('link',{name:'Volver',exact:true}).click();await expect(page.locator('.sv-home-screen')).toBeVisible();await go('/libreta');await expect(page.getByText(/Gipfeli · cruasán\./)).toBeVisible();await page.getByRole('button',{name:'Quitar de la libreta',exact:true}).click();await expect(page.getByText(/Aún no has guardado ningún dato/)).toBeVisible()
 await go('/menu');await expect(page.locator('.sv-mj-mode.compact')).toHaveCount(4);await page.getByRole('link',{name:/Wörtli/}).click();await expect(page.locator('.sv-wt-keyboard')).toBeVisible();await amount(10)
 assert.deepEqual(privateUrls,[]);for(const url of ['/data/wortli.json','/server/suizamente/data/wortli.json','/fuentes/vocabulario.txt'])assert.ok([403,404].includes((await context.request.get(preview.origin+url)).status()))
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,bag:true,flyOnCost:true,reducedMotion:true,bookmark:true,existingNotebook:true,secondDevice:true,languages:true,errors,unloadWarnings},null,2))
 console.log('PASS '+engine+': original bag, coin flight/reduced motion, exact costs, notes save/remove in existing notebook, second-device resume, language labels, word lengths, win/loss/surrender; both sizes')
}catch(e){console.error(e.message);await page?.screenshot({path:out+'/fallo.png'}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
