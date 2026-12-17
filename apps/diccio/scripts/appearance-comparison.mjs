import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';
const out=new URL('../output/diccio/11-15/pantallas/',import.meta.url),gallery=[];
await mkdir(out,{recursive:true});const browser=await chromium.launch();
try{
 for(const theme of ['dia','noche'])for(const[width,height]of [[390,844],[375,667],[1280,900]]){
  const state={v3:1,onb:1,pista:1,perfil:{nombre:'Ana',fondo:'suave',dia:99},aj:{tema:theme}};
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});await mockAccounts(ctx,{authenticated:true,state});
  await ctx.addInitScript(state=>{if(location.port==='8002')localStorage.setItem('diccio-latido-v1',JSON.stringify({...state,cuenta:{correo:'ana@example.test'}}))},state);
  const app=await ctx.newPage(),design=await ctx.newPage();
  for(const screen of ['temas','fondos']){
   await app.goto('http://127.0.0.1:5280/'+(screen==='temas'?'descubre':'yo'));await app.locator('#barra').waitFor({state:'visible'});await app.locator('#carga').waitFor({state:'detached'});
   await design.goto('http://127.0.0.1:8002/disenos/diccio.html#'+(screen==='temas'?'descubre':'yo'));await design.locator('#carga').waitFor({state:'detached'});
   const action=screen==='temas'?'temasFeed':'fondos';await app.locator(`[data-a=${action}]`).first().click();await design.locator(`[data-a=${action}]`).first().click();
   const files=[];for(const[kind,page]of [['diseno',design],['app',app]]){await page.evaluate(()=>document.fonts.ready);const file=`${theme}-${width}-${screen}-${kind}.png`;await page.screenshot({path:fileURLToPath(new URL(file,out))});files.push(file)}
   gallery.push(`<section><h2>${theme} · ${width} · ${screen}</h2><div>${files.map(file=>`<img src="${file}" loading="lazy">`).join('')}</div></section>`);
  }await ctx.close();
 }
}finally{await browser.close()}
await writeFile(new URL('index.html',out),'<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · temas y fondos</title><style>body{font:16px system-ui;background:#eee}section>div{display:flex;gap:14px}img{width:48%;align-self:start}section{margin-bottom:30px}</style><h1>Diseño / app · Temas y Fondos</h1>'+gallery.join(''));
console.log('Temas y Fondos comparados en Día/Noche a 390, 375 y 1280.');
