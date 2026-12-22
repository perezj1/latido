import {chromium} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
await mockAccounts(context,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nombre:'Marta',nivel:'A2',suizo:'si',dia:90},seguir:['comida','tiempo']}});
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
for(const [width,height] of [[375,812],[390,844],[375,667],[1280,900]]){
 await page.setViewportSize({width,height});
 for(const theme of ['dia','noche']){
  for(const phase of process.argv.slice(2)){
   const shot=async(name,code='')=>{
    if(code)await run(code);
    await page.waitForTimeout(90);
    await page.screenshot({path:`output/diccio/23/${phase}/${width}x${height}-${theme}-${name}.png`});
   };
   await run(`FIESTAS=[];S.perfil.fondo='suave';S.g=gBase();S.perfil.nivel=phase==='1'?'A0':'A1';migrateLevel(S);S.w={};S.camino={};S.aj.tema='${theme}';aplicarTema();irTab('yo')`);
   if(phase==='1'){
    await shot('yo',"PAL.slice(0,135).forEach(p=>S.w[p.id]={c:3,ok:3});pintar()");
    await shot('estados','hEstados()');
    await run("cerrarHoja();palNivel('A1').slice(0,examGoal(palNivel('A1').length)).forEach(p=>S.w[p.id]={c:3,ok:3});pintar()");
    await page.locator('[data-a=examen]').click();
    assert.equal(await run("Q.pool.every(p=>p.niv==='A1')&&Q.vidas===3&&Q.n===10"),true);
    await shot('examen');
    await run('for(let i=0;i<10;i++){const k=Q.p.ops.indexOf(Q.p.ok);responder(i<8?k:(k+1)%3);siguiente()}fiestas()');
    assert.equal(await page.locator('#hoja.on,#quiz [data-a=otra]').count(),0);
    await page.locator('[data-a=finQ]').click();
    await shot('nivel');
    assert.equal(await run("hoja.innerText.includes('Nivel nuevo')"),true);
    await page.keyboard.press('Enter');await page.waitForTimeout(50);
    assert.equal(await run("hoja.innerText.includes('Nueva meta')"),true);
   }
   if(phase==='2'){
    await shot('ruta',"irTab('ruta')");
    await shot('fondos',"irTab('yo');abrirFondos()");
    assert.equal(await page.locator('.fnd.bloq').count(),9);
    await shot('postales',"irTab('yo');S.camino={0:6,1:6,2:6};pintar();document.querySelector('.posts').scrollIntoView({block:'center'})");
    await page.locator('.postc:not(.rs-yo) .posts button').first().press('Enter');
    await shot('detalle');
    await shot('postal',"cerrarHoja();S.camino={0:6,1:6,2:6,3:6,4:6,5:6,6:6,7:5};jugarNodo(7,5);Q.ok=10;fin();cerrar()");
    const buttons=await page.locator('#hoja .dos button').evaluateAll(bs=>bs.map(b=>b.offsetTop));
    assert.equal(buttons.length,2);assert.equal(buttons[0],buttons[1]);
    await page.keyboard.press('Enter');
    await shot('final');
    assert.match(await page.locator('#hoja').innerText(),/toda Suiza/);
   }
   if(phase==='3'){
    await shot('yo',"S.g.partidas=1;S.g.alea=10;revisar(true);pintar();document.querySelector('.medallasc').scrollIntoView({block:'center'})");
    await page.locator('.medallasc').press('Enter');
    await shot('medallas');
    assert.equal(await page.locator('.medg button').count(),14);
    await page.locator('.medg button').first().press('Enter');
    await shot('detalle');
    await shot('premio',"fiesta({k:'medalla',id:'erste'});fiesta({k:'medalla',id:'zug'});cerrarHoja()" );
    assert.equal(await run("document.activeElement.dataset.a"),'fiestaSig');
    await page.keyboard.press('Enter');await page.waitForTimeout(80);
    await page.keyboard.press('Enter');await page.waitForTimeout(80);
    assert.equal(await run("document.activeElement.dataset.a"),'medallas');
   }
   if(phase==='4'){
    const act=a=>page.locator('[data-a='+a+']').first().press('Enter');
    await shot('selector',"S.perfil.fondo='suave';irTab('descubre')");
    await act('spMenu');assert.match(await page.locator('#hoja').innerText(),/temas te interesan/);
    await run('cerrarHoja()');await act('spSitu');await shot('situaciones');
    await page.locator('[data-a=sitElegir][data-v=entrevista]').press('Enter');
    assert.ok(await run("cola.every(p=>situationFeed('entrevista').includes(p)&&p.niv<='A2')"));
    await shot('largo');
    await act('spTemas');assert.ok(await run("!S.g.sit&&!hoja.className&&document.activeElement.dataset.a==='spTemas'"));
    await act('spSitu');assert.ok(await run("S.g.sit==='entrevista'&&!hoja.className&&document.activeElement.dataset.a==='spSitu'"));
    await shot('oscuro',"S.perfil.fondo='valle';pintar()");
    await act('spMenu');assert.equal(await page.locator('.sitl').count(),1);
    await shot('semana',"irTab('juegos')");
    await act('temaNo');assert.equal(await page.locator('.temac').count(),0);
    await run("avisoEl.classList.remove('on')");
    await shot('bloqueada',"abrirChuleta('medico')");
    await shot('situacion',"cerrar();abrirSitu('medico')");
    await run("A.misPaso('medico|1');for(const p of T.ps)A.tarjSi();cerrar();A.misPaso('medico|2');for(let i=0;i<10;i++){responder(Q.p.ops.indexOf(Q.p.ok));siguiente()}cerrar();FIESTAS=[]");
    await run("S.perfil.nivel='A0';S.g.niv=[];A.misPaso('medico|3')");
    assert.equal(await page.locator('#dir .op').count(),2);
    await run("cerrar();S.perfil.nivel='A1';migrateLevel(S);A.misPaso('medico|3');window.audioCount=0;pronunciation.speak=()=>window.audioCount++");
    assert.equal(await page.locator('#dir .op').count(),3);
    await shot('dirias','dirResp(DQ.ops.indexOf(DQ.o[0]))');
    assert.equal(await run('window.audioCount'),0);
    await shot('premio',"for(let i=1;i<6;i++){A.dirSig();dirResp(DQ.ops.indexOf(DQ.o[i]))}A.dirSig();cerrar()");
    assert.equal(await run('S.g.mis.medico'),3);
    await shot('mochila',"FIESTAS=[];irTab('bolsillo');A.subB('chuletas')");
    assert.equal(await page.locator('[data-a=chuleta]').count(),8);
    await page.locator('[data-a=chuleta][data-v=medico]').press('Enter');
    await shot('chuleta');
   }
   assert.deepEqual(errors,[]);
  }
 }
}
}finally{await browser.close()}
