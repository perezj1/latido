import{chromium}from'@playwright/test';import{mkdir,writeFile}from'node:fs/promises';import{fileURLToPath}from'node:url';
import{mockAccounts}from'./mock-accounts.mjs';
const out=new URL('../output/diccio/06/comparaciones/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch();const gallery=[];
try{
 for(const theme of ['dia','noche'])for(const[width,height]of[[390,844],[375,667],[768,844],[1280,900]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  await mockAccounts(ctx,{authenticated:true});
  await ctx.addInitScript(theme=>{const seed={v3:1,onb:1,pista:1,perfil:{nombre:'Ana'},aj:{tema:theme}};localStorage.setItem('diccio:progress:guest',JSON.stringify(seed));localStorage.setItem('diccio-latido-v1',JSON.stringify(seed))},theme);
  const app=await ctx.newPage(),reference=await ctx.newPage();
  for(const[route,hash]of[['/descubre','descubre'],['/juega','juega'],['/ruta','ruta'],['/mochila','mochila'],['/yo','yo'],['/entrar','entrar'],['/crear-cuenta/correo','crear-cuenta-correo'],['/recuperar-contrasena','recuperar-contrasena']]){
   await Promise.all([app.goto('http://127.0.0.1:5280'+route),reference.goto('http://127.0.0.1:8000/disenos/diccio.html#'+hash)]);
   for(const page of [app,reference]){await page.locator('#vista > *').first().waitFor();await page.locator('#carga').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready)}
   const id=`${theme}-${width}-${hash}`,left=id+'-diseno.png',right=id+'-app.png';
   await Promise.all([reference.screenshot({path:fileURLToPath(new URL(left,out))}),app.screenshot({path:fileURLToPath(new URL(right,out))})]);
   gallery.push(`<section><h2>${theme} · ${width} × ${height} · ${hash}</h2><div><figure><figcaption>Diseño</figcaption><img loading="lazy" src="${left}"></figure><figure><figcaption>App</figcaption><img loading="lazy" src="${right}"></figure></div></section>`);
  }
  await ctx.close();console.log('Comparación: '+theme+' '+width);
 }
 await writeFile(new URL('index.html',out),'<!doctype html><html lang="es"><meta charset="utf-8"><title>Diccio · Comparación</title><style>body{font:16px system-ui;background:#eee;margin:24px}section{margin-bottom:40px}section>div{display:flex;gap:16px}figure{margin:0;min-width:0;width:50%}img{max-width:100%;height:auto}figcaption{padding:8px}</style><h1>Diccio: diseño y app</h1>'+gallery.join(''));
}finally{await browser.close()}
