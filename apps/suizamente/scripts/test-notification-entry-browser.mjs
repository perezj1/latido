import assert from 'node:assert/strict'
import {chromium,webkit,expect as baseExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',expect=baseExpect.configure({timeout:20000})
let preview,browser
try{
 preview=await startSuizamentePreview(engine==='webkit'?5847:5846,{hmr:false,pushPrompt:true})
 await call(preview.db,A,'regalo');const match=await call(preview.db,A,'crear_partida',{rival:B});await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 async function context(){const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await ctx.addInitScript(s=>{if(!sessionStorage.getItem('qa-seeded')){localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');sessionStorage.setItem('qa-seeded','1')}},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')});return ctx}
 const normal=await context(),n=await normal.newPage();await n.goto(preview.origin+'/suizamente');await expect(n.locator('.sv-push-prompt')).toBeVisible();await normal.close()
 for(const path of ['/suizamente','/suizamente/partida/'+match.id]){
  const ctx=await context(),p=await ctx.newPage();await p.goto(preview.origin+path+'?desdeAviso=1');await expect(p).toHaveURL(preview.origin+path);await expect(p.locator(path.endsWith(match.id)?'.sv-light-wheel':'.sv-home-screen')).toBeVisible();await p.waitForTimeout(700);await expect(p.locator('.sv-push-prompt')).toHaveCount(0)
  if(path.endsWith(match.id)){await p.getByRole('button',{name:'Volver',exact:true}).click();await expect(p.locator('.sv-home-screen')).toBeVisible()}
  await p.reload();await expect(p.locator('.sv-home-screen')).toBeVisible();await p.waitForTimeout(700);await expect(p.locator('.sv-push-prompt')).toHaveCount(0)
  await p.getByRole('link',{name:'Menú',exact:true}).click();await p.getByRole('button',{name:'Notificaciones',exact:true}).click();await expect(p.getByRole('dialog',{name:'Notificaciones',exact:true})).toBeVisible();assert.equal(await p.evaluate(()=>localStorage.getItem('suizamente:push-recordatorio:'+JSON.parse(localStorage.getItem('sb-127-auth-token')).user.id)),null,'Notification entry does not change reminder preferences');await ctx.close()
 }
 console.log('PASS '+engine+': notification opens exact destination, no activation reminder on Home/return/reload, manual bell available, normal launch unchanged')
}finally{await browser?.close();await preview?.close()}
