/* global getComputedStyle */
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import postcss from 'postcss'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'

const engine=process.argv.includes('--webkit')?'webkit':'chromium'
const expect=rawExpect.configure({timeout:15000}),out='disenos/capturas-modos/colores-solo/'+engine
const previous=name=>execFileSync('git',['show','76e86f1:apps/suizamente/'+name],{encoding:'utf8'}).replaceAll('\r\n','\n')
const order=['misterio','wortli','verdadero','masmenos','minuto']
const light=['#EEF1F5','#DFE7FC','#FEEDD1','#CDEEEA','#D3F2F9']
const dark=['#161C26','#24365B','#463723','#123D36','#123D4D']
const edges=['#9AA6B8','#4A76EF','#F9A719','#03AA98','#24BFE2']
const rgb=hex=>'rgb('+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')'
const configuration=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'))
const priorConfig=JSON.parse(previous('server/suizamente/data/juego.json'))
assert.deepEqual(configuration.modos.nuevaPartida.ordenSolo,['misterio','wortli','verdaderoFalso','masOMenos','minuto'])
priorConfig.modos.nuevaPartida.ordenSolo=configuration.modos.nuevaPartida.ordenSolo
priorConfig.misiones.incluirModos=configuration.misiones.incluirModos
priorConfig.retosPermanentes=configuration.retosPermanentes
assert.deepEqual(configuration,priorConfig,'Only the solo order changes in configuration; all switches stay on')
// Expanding grouped selectors proves all CSS except tile backgrounds/shadows stays identical.
function unchangedCss(source){
 const declarations=[]
 postcss.parse(source).walkDecls(d=>{for(const selector of d.parent.selectors||[]){if(selector.includes('.sv-mode-tile')&&['background','box-shadow'].includes(d.prop))continue;declarations.push([d.parent.parent.type==='atrule'?d.parent.parent.toString().split('{')[0]:'',selector,d.prop,d.value].join('|'))}})
 return declarations.sort()
}
assert.deepEqual(unchangedCss(await readFile('game/src/components/suizamente/v2/modePage.css','utf8')),unchangedCss(previous('game/src/components/suizamente/v2/modePage.css')))
let preview,browser,page
const checks=[]
try{
 await mkdir(out,{recursive:true})
 preview=await startSuizamentePreview(engine==='webkit'?5891:5890,{hmr:false,mejoras:{minuto:true,espejo:true,misterio:true,unToque:true,wortli:true},misterioHoy:true,experiencia:true,modos:true,nuevaPartida:true})
 const {db}=preview
 await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 const mystery=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0]
 await db.query('INSERT INTO suizamente_private.misterios(fecha,payload) VALUES(suizamente_private.v7_hoy(),$1::jsonb) ON CONFLICT DO NOTHING',[JSON.stringify(mystery)])
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true})
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true})
 await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true})},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 page=await context.newPage()
 async function go(){await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente/nueva')}
 async function audit(theme,expectedOrder){
  const section=page.getByRole('region',{name:'Para jugar solo',exact:true})
  await expect(section.locator('.sv-mode-tile')).toHaveCount(expectedOrder.length)
  await expect(section.locator('.sv-mode-section-title>span')).toHaveCount(0)
  await expect(page.locator('[aria-labelledby="sv-mode-two"] .sv-mode-section-title>span')).toHaveText('También 1 contra 1')
  const result=await section.evaluate(root=>{
   const rgba=s=>s.match(/[\d.]+/g).map(Number),lum=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[0.2126,0.7152,0.0722][i],0)
   return [...root.querySelectorAll('.sv-mode-tile')].map(tile=>{
    const style=getComputedStyle(tile),bg=rgba(style.backgroundColor),r=tile.getBoundingClientRect()
    const contrasts=[...tile.querySelectorAll('.sv-mode-copy>b,.sv-mode-copy small,.sv-mode-copy em')].map(el=>{const s=getComputedStyle(el),c=rgba(s.backgroundColor),alpha=c[3]??1,effective=c.slice(0,3).map((v,i)=>v*alpha+bg[i]*(1-alpha)),a=lum(rgba(s.color)),b=lum(effective);return {text:el.textContent,ratio:(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)}})
    return {id:tile.classList[1],background:style.backgroundColor,shadow:style.boxShadow,x:r.x,y:r.y,width:r.width,height:r.height,contrasts}
   })
  })
  assert.deepEqual(result.map(t=>t.id),expectedOrder)
  assert.equal(new Set(result.map(t=>t.background)).size,expectedOrder.length)
  for(const tile of result){const index=order.indexOf(tile.id);assert.equal(tile.background,rgb((theme==='clara'?light:dark)[index]));assert.equal(tile.shadow,rgb(edges[index])+' 0px 4px 0px 0px');assert.ok(tile.height>=44);for(const c of tile.contrasts)assert.ok(c.ratio>=4.5,`${theme} ${tile.id} ${c.text}: ${c.ratio}`)}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  if(result.length===5){assert.ok(result[0].width>result[1].width*1.9);assert.equal(result[1].y,result[2].y);assert.equal(result[3].y,result[4].y);assert.equal(result[1].x,result[3].x)}
  else assert.ok(result.every(t=>Math.abs(t.width-result[0].width)<1),'Four modes reflow into equal columns')
  return result
 }
 await go()
 for(const [width,height]of [[390,844],[375,667]])for(const theme of ['clara','oscura']){
  await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);await page.evaluate(()=>document.fonts.ready)
  const tiles=await audit(theme,order)
  await page.screenshot({path:out+'/nueva-partida-'+theme+'-'+width+'.png',fullPage:true})
  // A tall viewport keeps the persistent bottom navigation outside the section capture.
  await page.setViewportSize({width,height:1400});await page.evaluate(()=>window.scrollTo(0,0));const box=await page.getByRole('region',{name:'Para jugar solo',exact:true}).boundingBox();await page.screenshot({path:out+'/para-jugar-solo-'+theme+'-'+width+'.png',clip:{x:box.x-8,y:box.y-8,width:box.width+16,height:box.height+20}})
  checks.push({width,height,theme,tiles})
 }
 await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli,activo}','false')")
 await go()
 for(const theme of ['clara','oscura']){await page.setViewportSize({width:375,height:667});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme);const tiles=await audit(theme,order.filter(id=>id!=='wortli'));checks.push({wortliOff:true,theme,tiles});await page.screenshot({path:out+'/wortli-apagado-'+theme+'-375.png',fullPage:true})}
 await writeFile(out+'/resultado.json',JSON.stringify({engine,unchangedOtherCss:true,unchangedOtherConfiguration:true,checks},null,2))
 console.log('PASS '+engine+': five exact mode colors/edges, configured order, title, contrast >=4.5, two mobile sizes/themes and Wörtli-off reflow; other CSS/config unchanged')
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close()}
