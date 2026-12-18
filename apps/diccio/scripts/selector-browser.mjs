import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';

for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nivel:'B2',dia:90}}});
  await ctx.route('**/src/runtime.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
   window.setupSelector=([theme,background])=>{
    S.aj.tema=theme;S.perfil.fondo=background;S.g.sit=S.g.sitUlt='';
    S.seguir=['papeles','salud','vivienda','trabajo'];aplicarTema();irTab('descubre');
   };`});
  });
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4500);
  await page.goto('http://127.0.0.1:5280/descubre');await page.waitForSelector('.sp-info');
  await page.waitForFunction(()=>!document.querySelector('#carga'));await page.evaluate(()=>document.fonts.ready);
  const action=name=>page.locator('[data-a='+name+']');
  const menu=action('spMenu'),topics=action('spTemas'),situations=action('spSitu');
  const focus=async name=>assert.equal(await page.evaluate(()=>document.activeElement.dataset.a),name);
  const closed=async()=>assert.equal(await page.locator('#hoja.on').count(),0);
  const box=sel=>page.locator(sel).first().boundingBox();
  const state=async(label,active)=>{
   await closed();
   assert.equal(await menu.innerText(),label);
   assert.equal(await menu.getAttribute('aria-label'),active===topics?label+'. Elegir temas':'Situación: '+label+'. Cambiar de situación');
   assert.equal(await active.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.sp-b svg').count(),2);
   assert.equal(await situations.innerText(),'Situaciones');
   const bar=await box('.selpal'),info=await menu.boundingBox(),ring=await box('.feedtop .anillo');
   assert.equal(info.height,22);assert.ok(info.width<=bar.width-43.9);
   assert.ok(Math.abs(info.y-bar.y-bar.height)<0.6);
   assert.ok(Math.abs(info.x+info.width/2-bar.x-bar.width/2)<0.6);
   assert.ok(Math.abs(ring.y+ring.height/2-bar.y-bar.height/2)<0.6);
   assert.ok(await menu.evaluate(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+5,r.bottom+10)?.closest('button')===b}));
  };
  for(const [width,height] of [[375,812],[390,844],[375,667],[1280,900]]){
   await page.setViewportSize({width,height});
   for(const theme of ['dia','noche'])for(const bg of ['suave','oscuro']){
    const shot=async name=>{
     if(engine===chromium)await page.screenshot({path:`output/diccio/27/${width}x${height}-${theme}-${bg}-${name}.png`});
    };
    await page.evaluate(args=>window.setupSelector(args),[theme,bg]);
    await topics.click();await state('4 temas',topics);await shot('temas');
    await topics.focus();await page.keyboard.press('Tab');await focus('spSitu');
    await page.keyboard.press('Tab');await focus('spMenu');
    await page.keyboard.press('Enter');await page.getByText('¿Qué temas te interesan?',{exact:true}).waitFor();
    await page.locator('[data-a=chipTema][data-v=salud]').click();
    await page.locator('#hoja .btn[data-a=cerrarHoja]').click();
    await state('3 temas',topics);await focus('spMenu');
    await situations.click();await page.locator('.sitl').waitFor();
    await page.locator('[data-a=sitElegir][data-v=medico]').click();
    await state('Ir al médico',situations);await focus('spMenu');
    await situations.click();await state('Ir al médico',situations);await shot('medico');
    await menu.press('Space');await page.getByText('¿En qué situación estás?',{exact:true}).waitFor();
    await shot('hoja');
    await page.locator('[data-a=sitElegir][data-v=entrevista]').click();
    await focus('spMenu');await state('Entrevista de trabajo',situations);
    await topics.click();await state('3 temas',topics);await focus('spTemas');
    await situations.click();await state('Entrevista de trabajo',situations);await focus('spSitu');
    await shot('entrevista');
   }
   console.log(engine.name(),width,height,'OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
