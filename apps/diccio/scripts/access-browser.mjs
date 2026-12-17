import{chromium,webkit}from'@playwright/test';import assert from'node:assert/strict';import{mockAccounts}from'./mock-accounts.mjs';import{mkdir}from'node:fs/promises';import{fileURLToPath}from'node:url';
const base=process.env.DICCIO_TEST_URL||'http://127.0.0.1:5280',out=new URL('../output/diccio/06/',import.meta.url);await mkdir(out,{recursive:true});
for(const[name,engine]of[['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  const ctx=await browser.newContext({reducedMotion:'reduce'});const calls=await mockAccounts(ctx);const page=await ctx.newPage();page.setDefaultTimeout(12000);
  for(const[width,height]of[[390,844],[375,667],[768,844],[1280,900]]){
   await page.setViewportSize({width,height});await page.goto(base);await page.locator('#welcome').waitFor();await page.locator('#carga').waitFor({state:'detached'});
   await page.screenshot({path:fileURLToPath(new URL(`${name}-${width}-inicio.png`,out))});
   await page.locator('#welcome [data-a=entrarCuenta]').click();await page.getByRole('heading',{name:'Hola de nuevo'}).waitFor();assert.equal(new URL(page.url()).pathname,'/entrar');
   await page.screenshot({path:fileURLToPath(new URL(`${name}-${width}-entrar.png`,out))});
   await page.locator('[data-a=accCerrar]').click();await page.locator('#welcome [data-a=crearCuenta]').click();await page.getByRole('heading',{name:'Crea tu cuenta'}).waitFor();assert.equal(new URL(page.url()).pathname,'/crear-cuenta');
   assert.equal(await page.getByText('Seguir sin cuenta',{exact:true}).count(),0);assert.ok(await page.locator('#barra').isHidden());
   await page.screenshot({path:fileURLToPath(new URL(`${name}-${width}-crear-cuenta.png`,out))});
   await page.locator('[data-a=accModo][data-v=entrar]').click();assert.equal(await page.locator('[data-a=accModo][data-v=entrar]').getAttribute('aria-selected'),'true');await page.keyboard.press('ArrowRight');assert.equal(await page.locator('[data-a=accModo][data-v=crear]').getAttribute('aria-selected'),'true');
   await page.locator('[data-a=accVia][data-v=correo]').click();await page.locator('#acE').fill('ana@example.test');await page.locator('#acP').fill('1234567');
   await page.locator('#acT').focus();await page.keyboard.press('Space');assert.ok(await page.locator('#acT').isChecked());assert.ok(await page.locator('#acBtn').isDisabled());
   await page.locator('#acP').fill('12345678');await page.locator('[data-a=ojo]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#acP').getAttribute('type'),'text');
   await page.locator('#acBtn').click();await page.getByRole('heading',{name:'Revisa tu correo',exact:true}).waitFor();assert.ok(calls.some(c=>c.action==='signup'&&c.terms&&c.password.length>=8));assert.equal(await page.locator('#feed').count(),0);
  }
  await page.goto(base+'/recuperar-contrasena');await page.locator('#carga').waitFor({state:'detached'});await page.locator('#acR').fill('unknown@example.test');await page.locator('[data-a=accEnviarRec]').click();await page.getByText('Si hay una cuenta con ese correo, te llegará un enlace en unos minutos. Usa el enlace más reciente.',{exact:true}).waitFor();
  await page.evaluate(()=>localStorage.setItem('diccio:progress:guest',JSON.stringify({onb:1,cuenta:{correo:'fake@example.test'}})));
  for(const path of['/descubre','/juega/ruta','/bolsillo','/yo','/mi-cuenta']){
   await page.goto(base+path);await page.getByRole('heading',{name:'Hola de nuevo'}).waitFor();await page.locator('#carga').waitFor({state:'detached'});assert.equal(await page.locator('#feed,#quiz,.lpal').count(),0);assert.ok(await page.locator('#barra').isHidden());
   await page.keyboard.press('Escape');assert.equal(await page.locator('#feed').count(),0);
  }
  console.log(name+': botones Entrar/Crear cuenta, rutas protegidas, identidad local falsa rechazada, registro y recuperación correctos');
 }finally{await browser.close()}
}
