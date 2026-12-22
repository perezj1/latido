import {chromium} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';
const passport=process.argv.includes('--passport');
const sizes=passport?[[320,568],[375,812],[390,844],[1280,900]]:[[375,812,true],[375,812],[390,844],[375,667],[1280,900]];
const browser=await chromium.launch();
try{
 for(const [width,height,fullRun] of sizes){
  for(const theme of fullRun?['dia']:['dia','noche']){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   await mockAccounts(context,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nombre:'Lucía',nivel:'A0'}}});
   await context.route('**/src/runtime.js*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:await response.text()+'\nwindow.routeCheck=code=>eval(code);'});
   });
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   page.setDefaultTimeout(4000);
   await page.goto('http://127.0.0.1:5280/ruta');
   await page.waitForSelector('#cam');
   await page.waitForFunction(()=>!document.querySelector('#carga'));
   const run=code=>page.evaluate(code=>window.routeCheck(code),code);
   const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
   const checkTiles=async()=>{
    const detailPath=passport?`31/detalles/${width}-`:'30/3/detalles/';
    for(const letter of ['T','M','W']){
     for(const [name,size,selector,render] of [
      ['ruta',52,'.nodo.ahora .ficha',"subR='ruta';irTab('ruta')"],
      ['yo',64,'.yo-cab .ficha',"irTab('yo')"],
      ['meta',104,'.rs-meta .ficha',"A.subR('suiza');$('#cam').scrollTop=$('#cam').scrollHeight"],
      ['premio',104,'.f-dobla .ficha',"abrirHoja(htmlFiesta({k:'fichaCH'}),true)"]
     ]){
      await run(`cerrarHoja();S.perfil.nombre='${letter}';${render}`);
      await settle();
      const tile=page.locator(selector);
      assert.equal(await tile.locator('b').innerText(),letter);
      const rect=await tile.boundingBox();
      assert.equal(rect.width,size);
      const cross=await tile.locator('.fch svg').boundingBox();
      assert.ok(Math.abs((cross.x-rect.x+cross.width/2)/size-.19)<.01);
      assert.ok(Math.abs((cross.y-rect.y+cross.height/2)/size-.19)<.01);
      assert.ok(Math.abs(cross.width/size-.179)<.01);
      assert.equal(await tile.evaluate(el=>getComputedStyle(el).backgroundClip),'border-box, padding-box, border-box');
      assert.equal(await tile.locator('.fch svg').evaluate(el=>getComputedStyle(el).animationName),'none');
      await tile.screenshot({path:`output/diccio/${detailPath}${theme}-${name}-${letter}.png`});
     }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await page.locator('.f-dobla .fch svg').evaluate(el=>getComputedStyle(el).animationName),'cruzCH');
   }
   if(passport){
    const save=async name=>{
     await settle();
     await page.screenshot({path:`output/diccio/31/${width}x${height}-${theme}-${name}.png`});
    };
    await run(`S.aj.tema='${theme}';aplicarTema();subR='suiza'`);
    for(const [level,n,label] of [['A0',0,'sin-test'],['A2',0,'a2'],['A2',1,'espera'],['B1',1,'siguiente'],['B1',6,'completa']]){
     await run(`S.g=gBase();S.perfil.nivel='A0';S.test=0;if('${level}'!=='A0')applyAssessment(S,'${level}');S.g.rs=Object.fromEntries(RS.slice(0,${n}).map((_,i)=>[i,6]));irTab('ruta');$('#cam').scrollTop=0`);
     await settle();
     const card=page.locator('.rs-pas'),buttons=card.locator('button');
     assert.equal(await buttons.count(),n);
     assert.equal(await card.locator('[role=img].vacio').count(),6-n);
     assert.equal(await card.locator('.act').count(),Number(!n||(n===1&&level==='B1')));
     assert.equal(await page.locator('.rs-req').count(),Number(level!=='B1'));
     assert.equal(await page.locator('.rs-req p').count(),Number(!n));
     const bounds=await card.boundingBox();
     assert.ok(bounds.x>=0&&bounds.width<=360&&bounds.x+bounds.width<=width);
     for(const slot of await card.locator('.rs-s').all()){
      const rect=await slot.boundingBox();
      assert.ok(rect.width===44&&rect.height===52&&rect.x>=bounds.x&&rect.x+44<=bounds.x+bounds.width);
     }
     await save(label);
     if(!n){
      const level=await page.locator('.rs-req button').boundingBox();
      const play=await page.locator('.sig2').boundingBox();
      assert.ok(level.y+level.height<=play.y,JSON.stringify({level,play}));
     }
     if(label==='siguiente'){
      assert.equal(await card.locator('.act').getAttribute('aria-label'),'Sello de Bärn, el siguiente');
      await page.locator('.subtabs [aria-selected=true]').focus();
      await page.keyboard.press('Tab');
      assert.ok(await buttons.first().evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'));
      await save('foco');
      await page.keyboard.press('Enter');
      await page.waitForSelector('#hoja.on .f-sello');
      assert.equal(await page.locator('#hoja h3').innerText(),'Sello de Züri');
      await save('detalle');
      await run('cerrarHoja()');
     }
     if(n===6){
      await buttons.last().click();
      assert.equal(await page.locator('#hoja h3').innerText(),'Sello de Wallis');
      await run("cerrarHoja();S.camino={0:2};A.subR('ruta')");
     }
    }
    await checkTiles();
    assert.deepEqual(errors,[]);
    await context.close();
    continue;
   }
   const shot=async (phase,name)=>{
    await settle();
    await page.screenshot({path:`output/diccio/30/${phase}/${width}x${height}-${theme}-${name}.png`});
   };
   const scroll=async phase=>{
    await settle();
    assert.equal(await page.locator('.cab.oculta').count(),0);
    const node=await page.locator('.nodo.ahora .disco').boundingBox();
    const pill=await page.locator('.sig2').boundingBox();
    assert.ok(node.y>150&&node.y+node.height<pill.y);
    await shot(phase,'abierta');
    await run("$('#cam').scrollTop+=100");
    await settle();
    await page.waitForSelector('.oculta .etbar.on');
    assert.match(await page.locator('.etbar').innerText(),/Berna.*3 de 6/);
    assert.ok((await page.locator('.nodo.ahora .disco').boundingBox()).y>65);
    await shot(phase,'franja');
    await run("$('#cam').scrollTop-=80");
    await settle();
    assert.equal(await page.locator('.cab.oculta').count(),0);
    await shot(phase,'subir');
   };
   if(fullRun){
    // Real game handlers, isolated account. Play all 36 nodes in order.
    await run("applyAssessment(S,'B1');A.subR('suiza')");
    for(let stage=0;stage<6;stage++){
     for(let i=0;i<6;i++){
      assert.equal(await page.locator('.sig2 button').getAttribute('data-v'),stage+'|'+i);
      await page.locator('.sig2 button').press('Enter');
      if(i===0)await run('while(T.i<T.ps.length)A.tarjSi()');
      else await run('for(let j=0;j<Q.n;j++){responder(Q.p.ops.indexOf(Q.p.ok));A.sigQ()}');
      await run('A.finQ()');
      if(i===5)assert.equal(await page.locator('#hoja .f-sello').count(),1);
      await run('FIESTAS=[];cerrarHoja()');
     }
    }
    assert.equal(await run('rsN()'),6);
    await run('persistence.flush()');
    assert.deepEqual(errors,[]);
    await page.reload();await page.waitForSelector('#cam.rs');
    assert.equal(await run('rsN()'),6);
    await context.close();
    continue;
   }
   await run(`FIESTAS=[];cerrarHoja();S.g=gBase();S.test=0;S.perfil.nivel='A0';S.aj.tema='${theme}';S.camino={0:6,1:3};subR='ruta';aplicarTema();irTab('ruta')`);
   await scroll(1);
   await run('S.camino={};pintar()');
   await shot(1,'inicio');
   await page.locator('.sig2 button').press('Enter');
   await page.waitForSelector('#tarj');
   await run("cerrar();S.camino=Object.fromEntries(CAPITULOS.map((_,i)=>[i,6]));pintar()");
   await shot(1,'completa');
   await page.locator('.sig2 button').press('Enter');
   assert.equal(await run('subR'),'suiza');
   await shot(2,'sin-test');
   assert.equal(await page.locator('.rs-pas .rs-s').count(),6);
   await run("applyAssessment(S,'A2');pintar()");
   await shot(2,'a2');
   assert.equal(await page.locator('.rs-words').count(),1);
   await page.locator('.rs-words').press('Enter');
   await shot(2,'bloques');
   await page.locator('[data-a=rsCards]').last().press('Enter');
   assert.deepEqual(await run('T.ps.map(p=>p.id)'),await run('RS[0].w.slice(30)'));
   await run("while(T.i<T.ps.length)A.tarjSi();A.finQ();FIESTAS=[];cerrarHoja()");
   assert.equal(await run('S.g.rs[0]||0'),0);
   await page.locator('.sig2 button').press('Enter');
   assert.deepEqual(await run("T.ps.map(p=>p.id)"),await run("RS[0].w.slice(0,10)"));
   await run("while(T.i<T.ps.length)A.tarjSi();A.finQ()");
   assert.equal(await run('S.g.rs[0]'),1);
   await run("FIESTAS=[];cerrarHoja();S.g.rs={0:6};pintar()");
   await shot(2,'bloqueada');
   assert.equal(await page.locator('.sig2 button').count(),0);
   await run("applyAssessment(S,'B1');S.g.rs[1]=3;pintar()");
   await scroll(2);
   await page.locator('.sig2 button').press('Enter');
   await run("for(let i=0;i<8;i++){responder(Q.p.ops.indexOf(Q.p.ok));A.sigQ()}");
   assert.equal(await run('S.g.rs[1]'),4);
   await run("FIESTAS=[];cerrar();irTab('yo');irTab('ruta')");
   assert.equal(await page.locator('.rs').count(),1);
   await page.locator('.subtabs button').last().press('ArrowLeft');
   assert.equal(await run('subR'),'ruta');
   await page.keyboard.press('ArrowRight');
   assert.equal(await run('subR'),'suiza');
   await run("S.g.rs=Object.fromEntries(RS.map((_,i)=>[i,6]));pintar()");
   await shot(2,'completa');
   await run("$('#cam').scrollTop=$('#cam').scrollHeight");
   await shot(2,'meta');
   const finish=async ci=>{
    await run("FIESTAS=[];cerrarHoja();S.g.rs=Object.fromEntries(RS.slice(0,"+ci+").map((_,i)=>[i,6]));S.g.rs["+ci+"]=5;pintar()");
    await page.locator('.sig2 button').press('Enter');
    await run("for(let i=0;i<10;i++){responder(Q.p.ops.indexOf(Q.p.ok));A.sigQ()}");
    assert.equal(await page.locator('#hoja.on').count(),0);
    await page.locator('#quiz [data-a=finQ]').press('Enter');
    await page.waitForSelector('#hoja.on .f-sello');
   };
   await finish(1);
   await shot(3,'sello');
   await run("FIESTAS=[];cerrarHoja();irTab('yo');document.querySelector('.nivc').scrollIntoView({block:'center'})");
   await shot(3,'nivel');
   await page.locator('.nivc [data-a=irRS]').press('Enter');
   await page.waitForSelector('#cam.rs');
   await finish(5);
   await shot(3,'wallis');
   await page.locator('[data-a=fiestaSig]').press('Enter');
   await page.waitForSelector('#hoja.on .fch');
   await shot(3,'ficha');
   await page.locator('[data-a=fiestaSig]').press('Enter');
   await page.waitForSelector('#hoja.on .f-clavo');
   assert.match(await page.locator('#hoja').innerText(),/Chuchichäschtli/);
   await shot(3,'medalla');
   await page.locator('[data-a=fiestaSig]').press('Enter');
   await run("FIESTAS=[];cerrarHoja();irTab('yo')");
   assert.equal(await page.locator('.yo-cab .fch').count(),1);
   assert.equal(await page.locator('.medr span').count(),14);
   await shot(3,'yo');
   await run("document.querySelector('.rs-yo').scrollIntoView({block:'center'})");
   await shot(3,'sellos');
   const stamp=page.getByRole('button',{name:'Sello de Bärn',exact:true});
   await stamp.focus();
   await page.keyboard.press('Enter');
   await page.waitForSelector('#hoja.on .f-sello');
   await shot(3,'detalle');
   await page.locator('#hoja [data-a=irRS]').press('Enter');
   await page.waitForSelector('#cam.rs');
   await run("S.camino={0:2};A.subR('ruta')");
   assert.equal(await page.locator('.nodo.ahora .fch').count(),1);
   await shot(3,'ruta');
   if(width===375&&height===812)await checkTiles();
   assert.deepEqual(errors,[]);
   await context.close();
  }
 }
}finally{await browser.close()}
