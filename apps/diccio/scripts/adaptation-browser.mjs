import {chromium} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
await mockAccounts(context,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nombre:'Marta',nivel:'A0',suizo:'si',dia:90},seguir:['comida','tiempo']}});
await context.route('**/src/runtime.js*',async route=>{
 const response=await route.fetch();
 await route.fulfill({response,body:await response.text()+`
 window.check23=(code)=>eval(code);
 `});
});
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
page.setDefaultTimeout(5000);
await page.goto('http://127.0.0.1:5280/descubre');await page.waitForSelector('#feed .w');await page.waitForFunction(()=>!document.querySelector('#carga'));
const run=code=>page.evaluate(code=>window.check23(code),code);
for(const [width,height] of [[375,812],[390,844],[1280,900]]){
 await page.setViewportSize({width,height});
 for(const theme of ['dia','noche']){
  const shot=async name=>{
   await page.waitForTimeout(120);
   await page.screenshot({path:`output/diccio/26/${width}-${theme}-${name}.png`});
  };
  for(const choice of ['A0','test']){
   await run(`FIESTAS=[];irTab('descubre');delete S._onboarding;S.g=gBase();S.perfil.nivel='A0';S.w={};S.test=0;delete S.aj.reviewLevel;S.onb=0;S.aj.tema='${theme}';aplicarTema();abrirOnb()`);
   for(let i=0;i<22&&await run('!!O');i++){
    const step=await run('PASOS[O.i].id||PASOS[O.i].k');
    if(step==='inicioNivel'){
     await shot('bienvenida');
     await page.locator(`#onb [data-v="${choice}"]`).click();
    }else if(step==='nombre')await page.locator('#onbN').fill('Lucía');
    else if(await page.locator('#onbBtn').isDisabled())await page.locator('#onb [data-a=onbOp]').first().click();
    await page.locator('#onbBtn').click();
   }
   assert.equal(await run('S.perfil.nivel'),'A0');
   assert.equal(await page.locator('#quiz').count(),choice==='test'?1:0);
  }
  const answer=async count=>run(`for(let i=0;i<24;i++){const k=Q.p.ops.indexOf(Q.p.ok);responder(i<${count}?k:(k+1)%3);A.sigQ()}`);
  const verifyLevel=async level=>{
   const check=await run(`(()=>{
    const n=nivJug(),game=gamePool('mezcla'),chapter=chapterWords(PAL,CAPITULOS[0].cat,n);
    irTab('descubre');
    return [n,game.every(p=>p.niv<=n),chapter.every(p=>p.niv<=n),cola.slice(0,10).filter(p=>p.niv===n).length]
   })()`);
   assert.deepEqual(check.slice(0,3),[level==='A0'?'A1':level,true,true]);
   assert.ok(check[3]>=7,JSON.stringify(check));
   await page.screenshot({path:`output/diccio/26/${width}-${theme}-${level}.png`});
  };
  await answer(8);
  assert.equal(await run('S.perfil.nivel'),'A2');
  assert.deepEqual(await run('S.g.niv'),['A1','A2']);
  await shot('resultado');await page.locator('#quiz [data-a=finQ]').click();await shot('color');
  await run("FIESTAS=[];cerrarHoja()");
  await verifyLevel('B1');
  await run("S.w={};S.w[palNivel('B1')[0].id]={ok:9,ko:11,c:0};irTab('yo');document.querySelector('.nivc').scrollIntoView({block:'center'})");
  await shot('yo');
  await page.locator('.nivaviso button').click();
  assert.equal(await run('extraReview()'),true);
  await page.locator('.yt[data-a=test]').click();
  await answer(0);
  assert.equal(await run('S.perfil.nivel'),'A2');
  const previous=await run('Q.orden.map(p=>p.id)');
  await page.locator('#quiz [data-a=otra]').click();
  assert.equal(await page.locator('#quiz').count(),1);
  assert.ok((await run('Q.orden.map(p=>p.id)')).every(id=>!previous.includes(id)));
  await answer(12);
  assert.equal(await run('S.perfil.nivel'),'B1');assert.deepEqual(await run('S.g.niv'),['A1','A2','B1']);
  await run('FIESTAS=[];cerrar()');await verifyLevel('B2');
  await run("irTab('yo');A.practicarNivel()");
  assert.equal(await run("Q.pool.every(p=>p.niv==='B2')"),true);
  await run("cerrar();S.w={};palNivel('B2').slice(0,examGoal(palNivel('B2').length)-1).forEach(p=>S.w[p.id]={v:1,c:3,ok:3});irTab('yo')");
  assert.equal(await page.locator('[data-a=examen]').count(),0);
  await run("S.w[palNivel('B2').at(-1).id]={v:1,c:3,ok:3};irTab('yo')");
  await page.locator('[data-a=examen]').click();
  assert.equal(await run("Q.pool.every(p=>p.niv==='B2')"),true);
  await run("for(let i=0;i<10;i++){responder(Q.p.ops.indexOf(Q.p.ok));A.sigQ()}");
  assert.deepEqual(await run("[nivActual(),nivJug()]"),['B2','C1']);
  await run("FIESTAS=[];cerrar();irTab('yo');A.ajustes()");
  await shot('ajustes');
  await run("irTab('juegos');document.querySelector('.juegosV [data-a=test]').scrollIntoView({block:'center'})");
  await shot('juega');
  await run('A.test()');await answer(0);await run('FIESTAS=[];cerrar()');
  await verifyLevel('C1');
  for(const [level,n] of [['B2',16],['C1',20],['C2',24]]){
   await run('S.test=0;S.g=gBase();A.test()');
   await answer(n);
   assert.equal(await run('S.perfil.nivel'),level);
   assert.equal(await run('S.g.niv.length'),n/4);
   assert.equal(await page.locator('.assessment-result .aj').count(),6);
   await shot('resultado-'+level);
   await page.locator('[data-a=finQ]').click();
   await run('FIESTAS=[];cerrarHoja()');await verifyLevel(level==='B2'?'C1':'C2');
  }
  assert.deepEqual(errors,[]);
 }
}
}finally{await browser.close()}
