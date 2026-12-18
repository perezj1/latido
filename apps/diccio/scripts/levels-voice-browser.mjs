import {noun} from '../src/lema.js';
import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';
const base='http://127.0.0.1:5280',out=new URL('../output/diccio/niveles-y-voces/',import.meta.url);
await mkdir(out,{recursive:true});
const words=JSON.parse(await readFile(new URL('../src/data/palabras.json',import.meta.url),'utf8')).palabras;
const norm=s=>s.replace(/\s+/g,' ').trim().normalize('NFC');
async function ready(page){await page.locator('#barra').waitFor({state:'visible'});await page.locator('#carga').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready)}
for(const[name,engine]of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();try{
  for(const theme of ['dia','noche'])for(const[width,height]of [[390,844],[375,667],[1280,900]]){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
   await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1,perfil:{nombre:'Ana',nivel:'A1',dia:99},aj:{tema:theme,voz:'masculina',vozAviso:false}}});
   await ctx.addInitScript(()=>{
    window.__spoken=[];window.addEventListener('diccio:spoken',e=>window.__spoken.push(e.detail));
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Markus',lang:'de-CH'},{name:'Microsoft Hedda',lang:'de-DE'}],cancel:()=>{},speak:u=>queueMicrotask(()=>u.onend?.())}});
    window.Audio=class{constructor(src){this.src=src}play(){queueMicrotask(()=>this.onended?.());return Promise.resolve()}pause(){}};
   });
   const page=await ctx.newPage();page.setDefaultTimeout(12000);await page.goto(base+'/descubre');await ready(page);
   const shot=async label=>page.screenshot({path:fileURLToPath(new URL(`${name}-${theme}-${width}-${label}.png`,out)),style:'#aviso{visibility:hidden!important}'});
   await page.locator('#feed article').first().locator('[data-a=decir]').click();
   await page.waitForFunction(()=>window.__spoken.length===1);
   assert.equal((await page.evaluate(()=>window.__spoken))[0].lang,'de-CH');
   assert.equal(await page.locator('#hoja.on').count(),0);await shot('voz-automatica');
   await page.locator('#barra [data-v=yo]').click();assert.equal(await page.locator('[data-a=voz]').count(),0);await shot('yo-sin-selector');
   await page.locator('.scr .aj[data-a=test]').last().click();await page.locator('#quiz .op').first().waitFor();
   for(let i=0;i<24;i++){
    const study=page.locator('#quiz .prompt .study');
    const main=norm(await study.evaluate(el=>[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')));
    const word=words.find(p=>p.palabra===main);
    assert.ok(await study.locator('small').isVisible());
    if(noun(word)){
     assert.equal(await study.locator('.art').textContent(),word.tipo);
     if(i<4)await shot('prueba-articulo');
    }
    assert.ok(word,main);const options=page.locator('#quiz .op'),labels=await options.allTextContents(),answer=labels.findIndex(label=>norm(label)===norm(word.es));assert.ok(answer>=0,main);
    await options.nth(answer).click();
    if(i<23)await page.waitForFunction(i=>document.querySelector('#quiz .cnt')?.textContent.replace(/\s/g,'').startsWith((i+2)+'/'),i);
   }
   await page.getByRole('heading',{name:'Tu nivel: C2'}).waitFor();assert.equal(await page.locator('#quiz .grupo .aj').count(),6);await shot('resultado-c2');
   await page.locator('[data-a=finQ]').click();await page.waitForTimeout(1500);
   await page.reload();await ready(page);await page.locator('#barra [data-v=yo]').click();assert.ok((await page.locator('.scr .aj[data-a=test]').last().innerText()).includes('C2'));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await ctx.close();console.log(`${name}: A1–C2 y voces ${theme} ${width}`);
  }
  await writeFile(new URL(name+'-resultado.json',out),JSON.stringify({ok:true,checks:['24 preguntas completas, resultado C2','voz alemana automatica sin modal','Yo sin selector','nivel tras recarga','390/375/1280 Día/Noche','acciones visibles']},null,2));
 }finally{await browser.close()}
}
