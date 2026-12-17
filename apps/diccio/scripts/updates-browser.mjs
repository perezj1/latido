import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,cp,mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'output/diccio/actualizaciones');
await mkdir(out,{recursive:true});
const build=()=>execFileSync(process.env.ComSpec||'cmd.exe',['/d','/s','/c','npm run build'],{cwd:root,stdio:'pipe'});
build();await cp(path.join(root,'dist'),path.join(out,'nueva'),{recursive:true});
build();
const dirs={old:path.join(out,'anterior'),new:path.join(out,'nueva'),latest:path.join(root,'dist')};
const entry=async dir=>(await readFile(path.join(dir,'index.html'),'utf8')).match(/src="([^"]+\.js)"/)[1];
const entries=Object.fromEntries(await Promise.all(Object.entries(dirs).map(async([k,v])=>[k,await entry(v)])));
assert.notEqual(entries.new,entries.latest);
let active='old';
const server=createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),dir=dirs[active];
 res.setHeader('Cache-Control','no-store');
 if(pathname==='/version.json'&&active==='old'){res.writeHead(404);res.end('{}');return}
 let file=path.resolve(dir,'.'+pathname);
 if(!file.startsWith(dir+path.sep)&&file!==dir){res.writeHead(403);res.end();return}
 const mime={'.js':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.png':'image/png'};
 let data;try{data=await readFile(file)}catch{file=path.join(dir,'index.html');data=await readFile(file)}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data);
});
await new Promise(resolve=>server.listen(5292,'127.0.0.1',resolve));
const base='http://127.0.0.1:5292';
async function ready(page,expected){
 await page.waitForFunction(expected=>!!document.querySelector(`script[src="${expected}"]`),expected);
 await page.locator('#welcome').waitFor();await page.locator('#carga').waitFor({state:'detached'});
}
const checkStored=async page=>{
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('test:session')),'preservada');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('diccio:progress:guest')).listas[0].ids),['palabra-conservada']);
};
try{
 for(const[name,engine]of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch();try{
   for(const installed of [false,true]){
    active='old';const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'allow'});
    await ctx.addInitScript(installed=>{
     if(installed)Object.defineProperty(navigator,'standalone',{value:true});
     if(!localStorage.getItem('test:update-seeded')){
      localStorage.setItem('diccio:progress:guest',JSON.stringify({v3:1,onb:1,pista:1,listas:[{id:'repaso',n:'Guardadas',ids:['palabra-conservada']}]}));localStorage.setItem('test:update-seeded','1');
     }
     if(!sessionStorage.getItem('test:session'))sessionStorage.setItem('test:session','preservada');
     window.addEventListener('diccio:before-update',()=>sessionStorage.setItem('test:prepared','1'));
    },installed);
    // No real credentials or Supabase operations are used in this upgrade test.
    await ctx.route('**/*.supabase.co/**',route=>route.abort());
    const p1=await ctx.newPage(),p2=await ctx.newPage(),auth=await ctx.newPage();
    p1.setDefaultTimeout(35000);p2.setDefaultTimeout(35000);let reloads=0;p1.on('framenavigated',frame=>{if(frame===p1.mainFrame())reloads++});
    await p1.goto(base);await ready(p1,entries.old);await p1.evaluate(async()=>{await navigator.serviceWorker.ready});
    await p1.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await p2.goto(base);await ready(p2,entries.old);
    await auth.goto(base+'/entrar/correo');await auth.locator('#acE').fill('sin-enviar@example.test');await auth.locator('#carga').waitFor({state:'detached'});
    active='new';console.log(name+': comprobando activación desde la versión anterior');await p1.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration()).update()});
    await ready(p1,entries.new);await ready(p2,entries.new);await checkStored(p1);await checkStored(p2);
    assert.equal(await auth.locator('#acE').inputValue(),'sin-enviar@example.test','la actualización no interrumpe el formulario de acceso');
    await auth.close();
    active='latest';
    if(installed){await p1.evaluate(()=>window.dispatchEvent(new Event('focus')));await p2.evaluate(()=>window.dispatchEvent(new Event('focus')))}
    else console.log(name+': esperando la actualización automática, sin foco ni recarga manual');
    await ready(p1,entries.latest);await ready(p2,entries.latest);await checkStored(p1);await checkStored(p2);
    assert.equal(await p1.evaluate(()=>sessionStorage.getItem('test:prepared')),'1');
    await p1.waitForTimeout(1800);const stable=reloads;await p1.waitForTimeout(1200);assert.equal(reloads,stable,'no bucle de recargas');
    const cached=await p1.evaluate(async()=>{const files=[];for(const key of await caches.keys())for(const req of await(await caches.open(key)).keys())files.push(new URL(req.url).pathname);return files});
    assert.ok(cached.some(file=>file.startsWith('/assets/')));assert.equal(cached.some(file=>file==='/version.json'||file.startsWith('/auth')),false);
    await ctx.setOffline(true);await p1.goto(base);await ready(p1,entries.latest);await checkStored(p1);
    await p1.screenshot({path:path.join(out,`${name}-${installed?'instalada':'web'}-actualizada-offline.png`)});
    await ctx.setOffline(false);await p1.evaluate(()=>window.dispatchEvent(new Event('online')));await p1.waitForTimeout(500);await checkStored(p1);
    await ctx.close();console.log(`${name}: ${installed?'PWA simulada':'web'}, versión antigua → nueva → última, dos ventanas, acceso protegido y offline`);
   }
   active='new';const ctx=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'}),page=await ctx.newPage();
   await page.goto(base);await ready(page,entries.new);active='latest';await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await ready(page,entries.latest);await ctx.close();
   await writeFile(path.join(out,name+'-resultado.json'),JSON.stringify({ok:true,checks:['migración de versión publicada antigua','dos ventanas sin cerrarlas','PWA simulada y web','actualización al volver','sin perder almacenamiento local ni de sesión','formulario de acceso conservado','sin bucles','última versión sin conexión','web sin service worker']},null,2));
  }finally{await browser.close()}
 }
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
