import assert from 'node:assert/strict'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=rawExpect.configure({timeout:20000})
let preview,browser
try{
 preview=await startSuizamentePreview(engine==='webkit'?5816:5815,{hmr:false,experiencia:{finales:true},mejoras:{minuto:true,espejo:true,wortli:true}});const {db}=preview
 for(const id of [A,B])await call(db,id,'regalo')
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,B])
 const pending=await call(db,A,'crear_partida',{rival:B}),reto=await mejoraCall(db,A,'espejo/crear',{amigo:B,clave:crypto.randomUUID()})
 const play=async actor=>{let game=await mejoraCall(db,actor,'espejo/empezar',{id:reto.id});while(game.pregunta)game=await mejoraCall(db,actor,'espejo/respuesta',{id:reto.id,n:game.pregunta.n,opcion:0});return game}
 await play(A);await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const context=await browser.newContext({viewport:{width:375,height:667},reducedMotion:'reduce'})
 await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>{if(!/access control checks/.test(e.message))errors.push(e.message)})
 const go=async path=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente'+path)}
 await go('/espejo/'+reto.id);await expect(page.getByRole('link',{name:'Sigue: tu turno contra Lu',exact:true})).toHaveAttribute('href','/suizamente/partida/'+pending.id)
 await db.query('UPDATE suizamente_private.suizamente_partidas SET turno=$2 WHERE id=$1',[pending.id,B]);await go('/espejo/'+reto.id);await expect(page.getByRole('link',{name:'Juega El minuto suizo',exact:true})).toHaveAttribute('href','/suizamente/minuto');await expect(page.getByRole('button',{name:'Compartir el reto',exact:true})).toHaveClass(/quiet/)
 await play(B);await go('/espejo/'+reto.id);await expect(page.getByRole('button',{name:'Pedir la revancha',exact:true})).toBeVisible();assert.equal(await page.locator('.sv-mj-content>.sv-button:not(.quiet)').count(),1)
 await db.query('SELECT suizamente_private.v2_cerrar($1,$2,$3)',[pending.id,B,'rendicion']);await go('/partida/'+pending.id);await page.getByRole('button',{name:'Omitir',exact:true}).waitFor({timeout:6000}).catch(()=>{});for(let i=0;i<8&&await page.getByRole('button',{name:'Omitir',exact:true}).count();i++)await page.getByRole('button',{name:'Omitir',exact:true}).click()
 const rematch=page.locator('.sv-exp-match-finish>.sv-content>button.sv-button');await expect(rematch).toHaveText('Revancha');await rematch.click();await expect(page).not.toHaveURL(preview.origin+'/suizamente/partida/'+pending.id);await expect(page.locator('.sv-game')).toBeVisible()
 assert.deepEqual(errors,[]);console.log('PASS '+engine+': mirror waiting next-turn/fallback, one result action, loss rematch starts the existing match operation')
}finally{await browser?.close();await preview?.close()}
