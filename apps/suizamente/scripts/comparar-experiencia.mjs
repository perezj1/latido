import {createServer} from 'node:http'
import {readFile,writeFile,mkdir,access} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from '@playwright/test'
const design=resolve(process.env.SUIZAMENTE_DESIGN_ROOT||'../../../latido/suizamente'),out='output/experiencia/comparaciones',names=['Mapa','MapaRegiones','MapaVisita','MapaCantonVisita','Inicio','JuegaAhoraEstados','FinPartida','FinPartidaCofre','MinutoFin','MisterioResuelto','InicioResumen','ResumenHoja','CompartirAntes','ImagenAntesDespues','ImagenRecord','ImagenMisterio','OnbJuego','InicioPrimera','InicioPrimeraHecha']
const server=createServer(async(req,res)=>{try{const file=resolve(design,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(design+sep))throw Error('Path');res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true})
try{
 await mkdir(out,{recursive:true});const page=await browser.newPage({viewport:{width:1240,height:1400},reducedMotion:'reduce'})
 for(const name of names){
  await page.goto('http://127.0.0.1:'+server.address().port+'/disenos/experiencia.html?foto='+name+'&ancho=390&tema=claro');await page.locator('body>.marco').screenshot({path:out+'/'+name+'-diseno.png'})
  const appName=name==='Mapa'?'MapaActual':name==='JuegaAhoraEstados'?'Modos4':name,image=name.startsWith('Imagen')
  const files=image?[appName+'.png']:[appName+(appName.startsWith('Inicio')||appName.startsWith('Modos')?'-completa':'')+'-clara-390.png',appName+(appName.startsWith('Inicio')||appName.startsWith('Modos')?'-completa':'')+'-clara-375.png',appName+(appName.startsWith('Inicio')||appName.startsWith('Modos')?'-completa':'')+'-oscura-375.png']
  for(const file of files)await access('output/experiencia/chromium/'+file)
  const html='<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#EEF1F5;margin:20px}main{display:flex;gap:16px;align-items:start}figure{margin:0}img{max-width:390px}</style><h1>'+name+'</h1><main><figure><figcaption>experiencia.html #'+name+'</figcaption><img src="'+name+'-diseno.png"></figure>'+files.map(f=>'<figure><figcaption>App '+f+'</figcaption><img src="../chromium/'+f+'"></figure>').join('')+'</main>'
  await writeFile(out+'/'+name+'.html',html);await page.goto(pathToFileURL(resolve(out+'/'+name+'.html')).href);await page.screenshot({path:out+'/'+name+'.png',fullPage:true})
 }
 await writeFile(out+'/index.html','<!doctype html><meta charset="utf-8"><title>Experiencia · diseño y app</title><style>body{font:16px system-ui;margin:30px;background:#FBF9F6}li{padding:8px}a{color:#315BC9}</style><h1>Experiencia · diseño y app</h1><p>Datos de prueba locales. Los cinco interruptores se activan por petición de Latido; también se comprueba el estado apagado.</p><ul>'+names.map(n=>'<li><a href="'+n+'.html">'+n+'</a> · <a href="'+n+'.png">PNG</a></li>').join('')+'</ul>');console.log('Saved '+names.length+' design comparisons: '+out+'/index.html')
}finally{await browser.close();await new Promise(r=>server.close(r))}
