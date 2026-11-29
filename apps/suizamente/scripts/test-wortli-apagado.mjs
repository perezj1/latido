import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium,expect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
let preview,browser
try{
 await mkdir('output/wortli/apagado',{recursive:true});preview=await startSuizamentePreview(5764,{hmr:false,mejoras:true,misterioHoy:false});await call(preview.db,A,'regalo');await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await c.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')});const p=await c.newPage(),requests=[];p.on('request',r=>{if(/MejorasWortli|mejoras\/wortli/.test(r.url()))requests.push(r.url())})
 for(const [path,name]of [['','Inicio'],['/menu','Menu']]){await p.goto(preview.origin+'/suizamente'+path);await expect(p.locator(path?'.sv-menu-features':'.sv-home-screen')).toBeVisible();await expect(p.getByRole('link',{name:/Wörtli/})).toHaveCount(0);for(const [width,height]of [[390,844],[375,667]]){await p.setViewportSize({width,height});await p.screenshot({path:'output/wortli/apagado/'+name+'-'+width+'.png'})}}
 await p.goto(preview.origin+'/suizamente/wortli');await expect(p).toHaveURL(/\/suizamente$/);assert.deepEqual(requests,[]);console.log('PASS: Wortli can still be switched off, no Home/Menu entry, no game module/API load and direct route returns Home; both sizes')
}finally{await browser?.close();await preview?.close()}
