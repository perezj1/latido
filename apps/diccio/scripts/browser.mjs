import{chromium,webkit}from'@playwright/test';import{mkdir,writeFile}from'node:fs/promises';import{fileURLToPath}from'node:url';import assert from'node:assert/strict';
const out=new URL('../output/diccio/06/',import.meta.url);await mkdir(out,{recursive:true});
const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280';
import{mockAccounts,login,uid}from'./mock-accounts.mjs';
for(const [name,engine]of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',acceptDownloads:true}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>{console.log(name+' error en '+page.url()+': '+e.message);errors.push(e.message)});
  page.setDefaultTimeout(12000);
  await mockAccounts(context,{installationOffered:false});await login(page,base);await page.locator('#onb').waitFor();
  for(let i=0;i<22&&await page.locator('#onb').count();i++){
   if(await page.locator('#onbN').count())await page.locator('#onbN').fill('Ana');
   const next=page.locator('#onbBtn');
   if(await next.isDisabled())await page.locator('#onb [data-a=onbOp]').first().click();
   await next.click();
  }
  assert.equal(await page.locator('#onb').count(),0,'la bienvenida debe terminar');
  await page.locator('#install-banner').waitFor();await page.locator('[data-a=installLater]').click();
  console.log(name+': bienvenida terminada');
  await page.waitForTimeout(900);assert.ok(await page.locator('#feed article').count()>=12,'feed de palabras');
  await page.locator('#feed article').first().locator('[data-a=marcar]').click();
  await page.locator('#feed article').first().locator('[data-a=fav]').click();
  if(name==='chromium'){
   const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:690}]});
   for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:690-i*65}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForFunction(()=>document.querySelector('#feed').scrollTop>200);
   await page.keyboard.press('ArrowUp');await page.waitForFunction(()=>document.querySelector('#feed').scrollTop<100);
   await page.mouse.move(100,690);await page.mouse.down();await page.mouse.move(100,170,{steps:8});await page.mouse.up();await page.waitForFunction(()=>document.querySelector('#feed').scrollTop>200);
  }
  await page.locator('#barra [data-v=bolsillo]').click();await page.locator('.lpal').first().waitFor();
  console.log(name+': guardadas y controles táctiles correctos');
  await page.waitForTimeout(4500);
  await page.reload();await page.locator('.lpal').first().waitFor();assert.ok(await page.locator('.lpal').count());
  await page.locator('#barra [data-v=juegos]').click();
  await page.locator('[data-a=modo][data-v=significa]').click();await page.locator('#quiz .op').first().click();await page.locator('#quiz [role=status]').waitFor();await page.locator('[data-a=sigQ]').click();
  await page.locator('[data-a=salirQ]').click().catch(async()=>page.locator('#quiz .qtop button').first().click());
  const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('diccio:progress:'+id)),uid);
  console.log(name+': juego terminado');
  await page.locator('#barra [data-v=yo]').click();await page.locator('[data-a=ajustes]').click();await page.locator('[data-a=miCuenta]').click();await page.locator('[data-a=accSalir]').click();await page.locator('#hoja [data-a=si]').click();await page.locator('#welcome').waitFor();assert.ok(await page.locator('#barra').isHidden());await page.reload();await page.locator('#welcome').waitFor();await page.locator('#carga').waitFor({state:'detached'});await page.locator('#welcome [data-a=crearCuenta]').click();
  await page.locator('[data-a=accVia][data-v=correo]').click();await page.locator('#acE').fill('ana@example.test');await page.locator('#acP').fill('1234567');await page.locator('#acT').check();assert.ok(await page.locator('#acBtn').isDisabled());await page.locator('#acP').fill('12345678');assert.equal(await page.locator('#acBtn').isDisabled(),false);
  await page.locator('[data-a=ojo]').click();assert.equal(await page.locator('#acP').getAttribute('type'),'text');
  let signup=false;
  await page.route('**/functions/v1/diccio-auth',async route=>{const body=route.request().postDataJSON();if(body.action==='signup'){assert.equal(body.terms,true);assert.ok(body.password.length>=8);signup=true}await route.fulfill({json:{sent:true},headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.locator('#acBtn').click();await page.getByRole('heading',{name:'Revisa tu correo',exact:true}).waitFor();assert.ok(signup);
  const guest=saved;
  console.log(name+': salida y registro correctos');
  assert.ok(guest.onb);assert.equal(guest.perfil.nombre,'Ana');
  await context.close();
  const screenContext=await browser.newContext({reducedMotion:'reduce'}),screen=await screenContext.newPage();
  screen.setDefaultTimeout(12000);
  await mockAccounts(screenContext,{state:guest,authenticated:true});
  for(const [width,height]of [[390,844],[375,667],[768,844],[1280,900]]){
   await screen.setViewportSize({width,height});
   for(const path of ['/descubre','/ruta','/juega','/mochila','/yo','/entrar','/crear-cuenta/correo','/recuperar-contrasena','/mi-cuenta']){
    await screen.goto(base+path);await screen.locator('#vista > *').first().waitFor();await screen.locator('#carga').waitFor({state:'detached'});await screen.evaluate(()=>document.fonts.ready);await screen.waitForTimeout(150);
    assert.equal(await screen.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'desbordamiento: '+path);
    const id=path.slice(1).replaceAll('/','-');await screen.screenshot({path:fileURLToPath(new URL(`${name}-${width}-${id}.png`,out))});
   }
  }
  await writeFile(new URL(name+'-errors.json',out),JSON.stringify(errors,null,2));assert.deepEqual(errors,[]);
  console.log(name+': bienvenida, guardar/recargar, juego, Bolsillo, Yo, formulario y capturas correctos');
 }finally{await browser.close()}
}
