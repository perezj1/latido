/* global getComputedStyle, DOMMatrix, PointerEvent */
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve,extname,sep} from 'node:path'
import {chromium,webkit,expect as rawExpect} from '@playwright/test'
import {startSuizamentePreview,testToken,testUser} from './lib/suizamente-v2-preview.mjs'
import {modoCall} from './lib/modos-test-db.mjs'
import {A,call} from './lib/suizamente-v2-test-db.mjs'
const engine=process.argv.includes('--webkit')?'webkit':'chromium',out='disenos/capturas-gesto-tarjetas/'+engine,expect=rawExpect.configure({timeout:15000})
let preview,browser,page,reference
const checks=[],errors=[]
try{
 await mkdir(out,{recursive:true});preview=await startSuizamentePreview(engine==='webkit'?5911:5910,{hmr:false,mejoras:true,modos:true,nuevaPartida:true});const {db}=preview
 await call(db,A,'regalo');await db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
 browser=await(engine==='webkit'?webkit:chromium).launch({headless:true});const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'})
 await context.addInitScript(s=>{localStorage.setItem('sb-127-auth-token',JSON.stringify(s));sessionStorage.setItem('suizamente:apertura','1');Object.defineProperty(navigator,'standalone',{get:()=>true});window.vibrations=[];navigator.vibrate=n=>{window.vibrations.push(n);return true};window.commits=0;window.__REACT_DEVTOOLS_GLOBAL_HOOK__={supportsFiber:true,inject:()=>1,onCommitFiberRoot:()=>{window.commits++},onCommitFiberUnmount:()=>{}}},{access_token:testToken(A),refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+86400,user:testUser(A,'Alex')})
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));const posts=[];page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/responder'))posts.push(r.postDataJSON())})
 const rounds={};for(const mode of ['verdadero','masmenos'])rounds[mode]=await modoCall(db,A,'empezar',{modo:mode,clave:crypto.randomUUID()})
 const sample=(await db.query('SELECT elementos FROM suizamente_private.modos_rondas WHERE id=$1',[rounds.masmenos.id])).rows[0].elementos,block=sample.find(q=>q.unidad!=='año').bloque
 await db.query('UPDATE suizamente_private.modos_rondas SET elementos=$2::jsonb WHERE id=$1',[rounds.masmenos.id,JSON.stringify([...sample.filter(q=>q.bloque===block),...sample.filter(q=>q.bloque!==block)])])
 const go=async mode=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente/'+mode+'/'+rounds[mode].id);await expect(page.locator('.sv-solo-answer-buttons')).toBeVisible();await page.evaluate(()=>document.fonts.ready)}
 const hold=async(dx,dy,duration=700)=>page.locator('.sv-mode-swipe').evaluate((el,{dx,dy,duration})=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height*.4;el.__qa={x,y,dx,dy,t:1000+duration};for(const [type,xx,yy,t]of [['pointerdown',x,y,1000],['pointermove',x+dx,y+dy,1000+duration]]){const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:41,pointerType:'touch',isPrimary:true,button:0,clientX:xx,clientY:yy});Object.defineProperty(e,'timeStamp',{value:t});el.dispatchEvent(e)}},{dx,dy,duration})
 const end=async(cancel=false)=>page.locator('.sv-mode-swipe').evaluate((el,cancel)=>{const p=el.__qa,e=new PointerEvent(cancel?'pointercancel':'pointerup',{bubbles:true,cancelable:true,pointerId:41,pointerType:'touch',isPrimary:true,button:0,clientX:p.x+p.dx,clientY:p.y+p.dy});Object.defineProperty(e,'timeStamp',{value:p.t+20});el.dispatchEvent(e)},cancel)
 const metrics=()=>page.locator('.sv-mode-swipe').evaluate(el=>{const card=el.querySelector('[data-swipe-card]'),s=getComputedStyle(card),matrix=new DOMMatrix(s.transform),veil=el.querySelector('.sv-swipe-shade'),r=veil.getBoundingClientRect();return {x:matrix.m41,y:matrix.m42,scale:Math.hypot(matrix.a,matrix.b),angle:Math.atan2(matrix.b,matrix.a)*180/Math.PI,veil:+veil.style.opacity,cover:[r.x,r.y,r.width,r.height],origin:s.transformOrigin,status:el.querySelector('[role=status]').textContent,backs:[...el.querySelectorAll('.sv-swipe-back')].map(n=>({text:n.textContent,transform:n.style.transform})),word:[...el.querySelectorAll('.sv-swipe-word')].map(n=>+n.style.opacity),stamps:[...el.querySelectorAll('.sv-solo-stamp')].map(n=>({opacity:+n.style.opacity,hidden:n.getAttribute('aria-hidden')})),or:el.querySelector('.sv-solo-or')?.style.opacity,transition:s.transition,commits:window.commits}})
 for(const mode of ['verdadero','masmenos']){
  await go(mode)
  for(const [width,height]of [[390,844],[375,667]])for(const theme of ['clara','oscura'])for(const sign of [-1,1]){
   await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.suizamenteTheme=t,theme)
   await hold(mode==='verdadero'?sign*60:0,mode==='masmenos'?sign*60:0)
   let m=await metrics();assert.equal(m.veil,.5);assert.deepEqual(m.cover,[0,0,width,height]);assert.ok(m.backs.every(b=>b.text===''));assert.equal(m.status,'')
   if(mode==='verdadero'){assert.ok(Math.abs(m.x-sign*60)<.01);assert.ok(Math.abs(m.angle-sign*3.6)<.01);assert.equal(m.stamps[sign<0?0:1].opacity,.5)}else{assert.ok(Math.abs(m.y-sign*48)<.01);assert.ok(Math.abs(m.scale-1.015)<.001);assert.equal(m.or,'0');assert.equal(m.word[sign<0?0:1],.5);assert.equal(await page.locator('.moving .sv-solo-number-content').evaluate(e=>getComputedStyle(e).flexDirection),'column')}
   await page.screenshot({path:out+'/'+mode+'-'+(sign<0?'neg':'pos')+'-mitad-'+theme+'-'+width+'.png'})
   await end(true);await page.waitForTimeout(220)
   await hold(mode==='verdadero'?sign*120:0,mode==='masmenos'?sign*120:0)
   m=await metrics();assert.equal(m.veil,1);assert.match(m.status,/Suelta para decir/);assert.equal(await page.locator('[data-swipe-state=on]').count(),1)
   const contrast=await page.locator('.sv-mode-release').evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect(),root=el.closest('.sv-mode-swipe'),side=+root.dataset.side,horizontal=root.classList.contains('axis-x'),distance=horizontal?(side===0?r.left:innerWidth-r.right)/(innerWidth*.65):(side===0?r.top:innerHeight-r.bottom)/(innerHeight*.6),alpha=(horizontal&&side===0?.45:.5)*Math.max(0,1-distance),color=horizontal?(side===0?[250,47,53]:[3,170,152]):[74,118,239],bg=[15,26,43].map((v,i)=>(v*.66+255*.34)*(1-alpha)+color[i]*alpha),lum=bg.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);return 1.05/(lum+.05)});assert.ok(contrast>=4.5,'White release text contrast '+contrast)
   await page.screenshot({path:out+'/'+mode+'-'+(sign<0?'neg':'pos')+'-umbral-'+theme+'-'+width+'.png'});await end(true);await page.waitForTimeout(220)
  }
  checks.push(mode+' follows the pointer at half/threshold, both directions, themes and sizes; no future text in the stack')
 }
 assert.equal(posts.length,0,'All incomplete/cancelled drags leave the server untouched')
 await go('verdadero');await hold(0,150);await end();assert.equal(posts.length,0,'Wrong axis does not answer')
 const realBox=await page.locator('.sv-mode-swipe').boundingBox(),mx=realBox.x+realBox.width/2,my=realBox.y+realBox.height*.4
 await page.mouse.move(mx,my);await page.mouse.down();await page.mouse.move(mx+60,my,{steps:6});assert.ok(Math.abs((await metrics()).x-60)<.1);await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1})));await page.mouse.up();await page.waitForTimeout(220);assert.equal(posts.length,0)
 const commits=await page.evaluate(()=>window.commits);await hold(60,0);const during=await page.evaluate(()=>window.commits);assert.equal(during,commits,'Moving a card never re-renders React');await end(true);await page.waitForTimeout(220)
 await hold(50,0,40);await end();await expect(page.locator('[data-flying]')).toHaveCount(1);assert.match(await page.locator('[data-swipe-card]').evaluate(e=>e.style.transform),/550px|535px/);assert.match((await metrics()).transition,/300ms|0.3s/);await expect(page.locator('.sv-solo-result')).toBeVisible();assert.equal(posts.length,1)
 await page.getByRole('button',{name:'Siguiente ›',exact:true}).click();await page.waitForTimeout(410)
 // Ordinary mouse clicks remain answers and cannot submit a second time.
 await page.getByRole('button',{name:'Falso',exact:true}).click();await expect(page.locator('.sv-solo-result')).toBeVisible();assert.equal(posts.length,2);await page.getByRole('button',{name:'Siguiente ›',exact:true}).click()
 await page.getByRole('button',{name:'Verdadero',exact:true}).click();await expect(page.locator('.sv-solo-result')).toBeVisible();assert.equal(posts.length,3)
 await go('masmenos');await page.locator('.sv-solo-answer-buttons button').nth(0).click();await expect(page.locator('.sv-solo-result')).toBeVisible();await page.getByRole('button',{name:'Siguiente ›',exact:true}).click();await page.locator('.sv-solo-answer-buttons button').nth(1).click();await expect(page.locator('.sv-solo-result')).toBeVisible()
 // Inject only an authored date pair into the disposable round, never the public bank.
 const row=(await db.query('SELECT * FROM suizamente_private.modos_rondas WHERE id=$1',[rounds.masmenos.id])).rows[0],dates=(await db.query("SELECT payload FROM suizamente_private.modos_elementos WHERE modo='masmenos' AND tema='fechas' ORDER BY (payload->>'cifra')::numeric")).rows.map(r=>r.payload),a=dates.at(-1),b=dates[0]
 row.elementos[row.posicion]={id:a.id+':'+b.id,tema:'fechas',nombreTema:'Fechas e inventos',unidad:'año',pregunta:'¿'+b.cosa+' es de antes o de después que '+a.cosa+'?',a,b};await db.query('UPDATE suizamente_private.modos_rondas SET elementos=$2::jsonb WHERE id=$1',[row.id,JSON.stringify(row.elementos)]);await go('masmenos')
 await hold(0,-120);await expect(page.locator('.sv-mode-release')).toHaveText('Suelta para decir «Antes»');await page.screenshot({path:out+'/fechas-antes.png'});await end(true);await page.waitForTimeout(220);await hold(0,120);await expect(page.locator('.sv-mode-release')).toHaveText('Suelta para decir «Después»');await page.screenshot({path:out+'/fechas-despues.png'});await end(true);await page.waitForTimeout(220)
 await page.emulateMedia({reducedMotion:'reduce'});await hold(0,-120);assert.equal(await page.locator('[data-swipe-card]').evaluate(e=>getComputedStyle(e).transform),'none');await page.screenshot({path:out+'/menos-animaciones.png'});await end();await expect(page.locator('.sv-solo-result')).toBeVisible()
 if(engine==='chromium'){
  await page.getByRole('button',{name:'Siguiente ›',exact:true}).click();await page.emulateMedia({reducedMotion:'no-preference'});const r=await page.locator('.sv-mode-swipe').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.5,cdp=await context.newCDPSession(page),count=posts.length
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-140}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect(page.locator('.sv-solo-result')).toBeVisible();assert.equal(posts.length,count+1);await cdp.detach()
 }
 // Drag the supplied prototype with a real mouse too; its reset after release stays a demo-only behavior.
 const design=resolve('../../../latido/suizamente')
 reference=createServer(async(req,res)=>{try{const file=resolve(design,'.'+decodeURIComponent(req.url.split('?')[0]));if(!file.startsWith(design+sep))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});await new Promise(r=>reference.listen(0,'127.0.0.1',r))
 const ref=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'})
 const fonts=await Promise.all([400,500,600,700,800].map(async weight=>'@font-face{font-family:Poppins;font-weight:'+weight+';src:url(data:font/woff2;base64,'+(await readFile('node_modules/@fontsource/poppins/files/poppins-latin-'+weight+'-normal.woff2')).toString('base64')+') format("woff2")}'))
 await ref.route('https://fonts.googleapis.com/**',route=>route.fulfill({contentType:'text/css',body:fonts.join('')}))
 for(const [name,axis]of [['VerdadJuego','x'],['MasMenosJuego','y']]){
  await ref.goto('http://127.0.0.1:'+reference.address().port+'/disenos/modos.html?foto='+name+'&ancho=390&tema=claro');const surface=ref.locator('[data-gesto]'),r=await surface.boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.5
  await ref.mouse.move(x,y);await ref.mouse.down();await ref.mouse.move(axis==='x'?x+120:x,axis==='y'?y-120:y,{steps:10});await expect(surface.locator('[data-g-velo]')).toHaveCSS('opacity','1');await ref.screenshot({path:out+'/referencia-'+name+'-umbral.png'});await ref.mouse.up()
 }
 await ref.close()
 await db.exec('DELETE FROM suizamente_private.suizamente_limites');await page.goto(preview.origin+'/suizamente/misiones');await expect(page.getByText('El minuto suizo, Reto espejo y ¿Verdadero o falso? también cuentan para los aciertos y las rachas. ¿Más o menos? cuenta para las rachas.',{exact:true})).toBeVisible();await page.screenshot({path:out+'/misiones-compatibles.png',fullPage:true})
 checks.push('quick short swipe, cancellation, wrong axis, both ordinary buttons, exactly one POST, dates and reduced motion')
 assert.deepEqual(errors,[]);await writeFile(out+'/resultado.json',JSON.stringify({engine,checks,posts:posts.length,errors},null,2));console.log('PASS '+engine+': '+checks.join('; '))
}catch(error){console.error(error.stack);await page?.screenshot({path:out+'/fallo.png',fullPage:true}).catch(()=>{});process.exitCode=1}finally{await browser?.close();await preview?.close();await new Promise(r=>reference?reference.close(r):r())}
