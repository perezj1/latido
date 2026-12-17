
import{chromium,webkit}from'@playwright/test';import{readFile,mkdir}from'node:fs/promises';import{fileURLToPath}from'node:url';import assert from'node:assert/strict';
const words=JSON.parse(await readFile(new URL('../src/data/palabras.json',import.meta.url),'utf8')).palabras;
const full=p=>['der','die','das'].includes(p.tipo)?p.tipo+' '+p.palabra:p.palabra;
const label=node=>{
 const copy=node.cloneNode(true);copy.querySelector('.study small')?.remove();
 return copy.textContent.trim();
};
import{mockAccounts,uid}from'./mock-accounts.mjs';
for(const[name,engine]of[['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  const ctx=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}});await ctx.addInitScript(()=>{localStorage.setItem('diccio:progress:guest',JSON.stringify({onb:1,pista:1,perfil:{nombre:'Ana',suizo:'si'}}));if(window.speechSynthesis)window.speechSynthesis.speak=utterance=>window.__testSpoken=utterance.text;});
  await mockAccounts(ctx,{authenticated:true});const page=await ctx.newPage();page.on('pageerror',error=>console.log('Error del juego:',error.stack));page.setDefaultTimeout(10000);await page.goto('http://127.0.0.1:5280/juega/ruta');await page.locator('#carga').waitFor({state:'attached'});await page.locator('#carga').waitFor({state:'detached'});
  await page.locator('[data-a=nodo][data-v="0|0"]').first().click();await page.locator('[data-a=girar]').focus();await page.keyboard.press('Enter');
  for(let i=0;i<20&&await page.locator('[data-a=tarjSi]').count();i++)await page.locator('[data-a=tarjSi]').click();
  await page.locator('[data-a=finQ]').click();
  for(let node=1;node<6;node++){
   await page.locator(`[data-a=nodo][data-v="0|${node}"]`).first().click();
   for(let i=0;i<12&&await page.locator('#quiz .op').count();i++){
    const mode=await page.locator('#quiz .modo').innerText();if(mode==='Escucha y elige')await page.locator('#quiz [data-a=oir]').click();
    const main=mode==='Escucha y elige'?await page.evaluate(()=>window.__testSpoken):await page.locator('#quiz .prompt .q').evaluate(label),sub=await page.locator('#quiz .prompt .sub').count()?await page.locator('#quiz .prompt .sub').textContent():'',options=await Promise.all((await page.locator('#quiz .op').all()).map(op=>op.evaluate(label)));
    let correct;
    if(mode==='¿Qué significa?')correct=words.find(p=>full(p)===main)?.es;
    else if(mode==='¿Cómo se dice?')correct=words.filter(p=>p.es===main).map(full).find(t=>options.includes(t));
    else if(mode==='Der, die, das')correct=words.find(p=>p.palabra===main)?.tipo;
    else if(mode==='El plural')correct='die '+words.find(p=>full(p)===main)?.extra;
    else if(mode==='Escucha y elige')correct=words.filter(p=>p.palabra===main).map(full).find(t=>options.includes(t));
    else if(mode==='Rellena el hueco')correct=/\*([^*]+)\*/.exec(words.find(p=>p.ejemploEs===sub&&options.includes(/\*([^*]+)\*/.exec(p.ejemplo)?.[1]))?.ejemplo||'')?.[1];
    assert.ok(correct&&options.includes(correct),`Pregunta reconocible: ${mode} ${main}`);
    const counter=await page.locator('#quiz .cnt').innerText();
    await page.locator('#quiz .op').nth(options.indexOf(correct)).press('Enter');try{await page.locator('#quiz .fb').waitFor()}catch(error){console.log({name,node,i,mode,counter,active:await page.evaluate(()=>document.activeElement?.outerHTML),text:(await page.locator('body').innerText()).slice(-1300)});throw error}assert.ok(await page.locator('#quiz .op.ok').count());await page.locator('[data-a=sigQ]').click();
    try{await page.waitForFunction(before=>!document.querySelector('#quiz .op')||document.querySelector('#quiz .cnt')?.textContent!==before,counter)}catch(error){console.log({node,i,counter,after:(await page.locator('#quiz').innerText()).slice(-1000)});throw error}
   }
   await page.locator('[data-a=finQ]').click();
   console.log(name+': casilla '+(node+1)+' completada');
  }
  await page.locator('#hoja.on .panel h3').waitFor();await page.locator('#hoja [data-a=cerrarHoja]').last().click();
  const progress=await page.evaluate(id=>JSON.parse(localStorage.getItem('diccio:progress:'+id)),uid);assert.equal(progress.camino[0],6);assert.ok(progress.stats.ok>=40);
  assert.equal((await page.locator('[data-a=nodo][data-v="1|0"]').first().getAttribute('aria-label')).includes('bloqueado'),false);
  const out=new URL('../output/diccio/04/',import.meta.url);await mkdir(out,{recursive:true});await page.screenshot({path:fileURLToPath(new URL(name+'-segunda-etapa-desbloqueada.png',out))});
  console.log(name+': seis casillas completadas con teclado y segunda etapa desbloqueada');
 }finally{await browser.close()}
}
