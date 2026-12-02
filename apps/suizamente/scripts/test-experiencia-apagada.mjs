// Compare the OFF branches against actual pre-feature source, not a second copy
// of the implementation. All requests and accounts use the isolated local DB.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,unlink} from 'node:fs/promises'
import {chromium,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,B,call} from './lib/suizamente-v2-test-db.mjs'
const expect=rawExpect.configure({timeout:30000}),base='506b2c1',dir='game/src/components/suizamente/v2/',out='output/experiencia/apagada',temporary=[],results=[]
const files=['Game.jsx','Home.jsx','MapPage3D.jsx','MejorasEspejo.jsx','MejorasMinuto.jsx','MejorasMisterio.jsx','MejorasShared.jsx','Onboarding.jsx','Rewards.jsx','ShareImage.jsx','SuizamenteApp.jsx','mapPhotos.js']
let preview,browser
try{
 await mkdir(out,{recursive:true})
 for(const file of files){const path=dir+file.replace(/(\.jsx?)$/,'BaselineQa$1');temporary.push(path);await writeFile(path,execFileSync('git',['show',base+':apps/suizamente/'+dir+file]))}
 preview=await startSuizamentePreview(5812,{hmr:false,mejoras:{minuto:true,espejo:true,misterio:true,decorar:true,unToque:true,wortli:true}})
 await call(preview.db,A,'regalo');const finished=await call(preview.db,A,'crear_partida',{rival:B});await preview.db.query('SELECT suizamente_private.v2_cerrar($1,$2,$3)',[finished.id,A,'rendicion']);await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']})
 const samples=new Map(),styleOrders=new Map()
 for(const version of ['actual','anterior']){
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
  await context.route('**/api/suizamente/config',async route=>{const response=await route.fetch(),json=await response.json();await route.fulfill({response,json:{...json,experiencia:Object.fromEntries(Object.keys(json.experiencia).map(k=>[k,false]))}})})
  if(version==='anterior')for(const file of files)await context.route('**/'+dir+file+'*',async route=>route.fulfill({response:await route.fetch({url:preview.origin+'/'+dir+file.replace(/(\.jsx?)$/,'BaselineQa$1')})}))
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
  for(const [path,name,selector]of [['','Inicio','.sv-home-new'],['/mapa?canton=LU','Mapa','.sv-map-page'],['/primera-vez?repetir=1&paso=2','Bienvenida','.sv-onboarding'],['/partida/'+finished.id,'FinPartida','.sv-game']]){
   await preview.db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente'+path);await expect(page.locator(selector)).toBeVisible()
   if(name==='FinPartida'){await page.getByRole('button',{name:'Omitir',exact:true}).waitFor({timeout:5000}).catch(()=>{});for(let i=0;i<8&&await page.getByRole('button',{name:'Omitir',exact:true}).count();i++)await page.getByRole('button',{name:'Omitir',exact:true}).click()}
   if(name==='Inicio')await expect(page.locator('.sv-home-photo>img')).toBeVisible()
   if(name==='Mapa'){await expect(page.locator('.sv-world-map canvas:visible').first()).toBeVisible();await expect(page.locator('.sv-map-loading')).toHaveCount(0)}
   // Hold stylesheet order constant: redirected baseline modules otherwise finish their parallel preloads in a different order.
   if(version==='actual')styleOrders.set(name,await page.locator('style[data-vite-dev-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.viteDevId)));else await page.evaluate(order=>{const styles=[...document.querySelectorAll('style[data-vite-dev-id]')];for(const id of order){const style=styles.find(s=>s.dataset.viteDevId===id);if(style)document.head.append(style)}},styleOrders.get(name))
   for(const theme of ['clara','oscura'])for(const [width,height]of [[390,844],[375,667]]){
    await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300)
    const key=name+'-'+theme+'-'+width,pixels=await page.locator(selector).screenshot({path:out+'/'+version+'-'+key+'.png',animations:'disabled'})
    const layout=await page.locator(selector+' button,'+selector+' a').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {text:el.textContent,label:el.getAttribute('aria-label'),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),color:s.color,background:s.backgroundColor}}))
    if(version==='actual')samples.set(key,{pixels,layout});else{const prior=samples.get(key);assert.deepEqual(layout,prior.layout,'OFF layout and controls: '+key);const difference=prior.pixels.equals(pixels)?0:await page.evaluate(async([a,b])=>{const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+src}),images=await Promise.all([load(a),load(b)]),data=images.map(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height).data});let n=0;for(let i=0;i<data[0].length;i+=4)if(Math.max(...[0,1,2].map(j=>Math.abs(data[0][i+j]-data[1][i+j])))>16)n++;return n/(data[0].length/4)},[prior.pixels.toString('base64'),pixels.toString('base64')]);results.push({screen:name,theme,width,rasterDifference:difference});assert.ok(difference<0.0015,'OFF raster difference '+difference+': '+key)}
   }
  }
  assert.deepEqual(errors,[]);await context.close()
 }
 await writeFile(out+'/resultado.json',JSON.stringify({base,results},null,2));console.log('PASS: OFF layouts/controls identical and raster within 0.15% of '+base+' for Home, Map, finish and onboarding in both sizes/themes')
}finally{await browser?.close();await preview?.close();await Promise.all(temporary.map(file=>unlink(file).catch(()=>{})))}
