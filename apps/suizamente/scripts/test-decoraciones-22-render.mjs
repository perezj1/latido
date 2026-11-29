import {createServer} from 'vite'
import {chromium} from '@playwright/test'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolverHuecos} from '../server/suizamente/huecos.mjs'
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:5742,strictPort:true}});await server.listen();let browser
try{
 await mkdir('output/decoraciones-22',{recursive:true});browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1100,height:900}})
 await page.route('**/__render',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}#map{width:1100px;height:850px}</style><div id="map"></div>'}));await page.goto('http://127.0.0.1:5742/__render')
 const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')),catalog=resolverHuecos()
 const result=await page.evaluate(async({config,catalog})=>{
  Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});Object.defineProperty(navigator,'deviceMemory',{get:()=>4})
  const [{Mapa3D},{loadDecorations},datos]=await Promise.all([import('/game/src/components/suizamente/v2/world3d.js'),import('/game/src/lib/suizamenteDecoraciones.js'),fetch('/suizamente-assets/mapa3d.json').then(r=>r.json())]),engine=await loadDecorations(),world=Mapa3D.crear({datos,decoraciones:engine,regiones:config.mapa.regiones.map(r=>({c:r.cantones.map(c=>c.id)})),reduced:()=>false,interactive:()=>false})
  world.montar(document.querySelector('#map'));world.estado({v:1,r:config.mapa.regiones.length,niv:Object.fromEntries(config.mapa.regiones.flatMap(r=>r.cantones.map(c=>[c.id,3])))});world.enfocar(null);world.saltar()
  const used=new Set(),placed=catalog.tipos.map(t=>{const h=catalog.huecos.find(h=>h.tipo===t.hueco&&!used.has(h.id));used.add(h.id);return {...h,k:t.id,vuelta:1}})
  const frames=()=>new Promise(resolve=>{let n=0,last,sum=0;const frame=now=>{if(n>15&&last)sum+=now-last;last=now;if(++n<46)requestAnimationFrame(frame);else resolve(30000/sum)};requestAnimationFrame(frame)})
  world.decorar(placed.slice(0,8));const beforeFps=await frames();world.decorar(placed);const afterFps=await frames()
  const resources=()=>[...world._decoraciones.values()].flatMap(g=>{const a=[];g.traverse(o=>{if(o.isMesh)a.push([o.geometry.uuid,[].concat(o.material).map(m=>m.uuid),o.castShadow])});return a})
  const first=JSON.stringify(resources()),start=performance.now();for(let n=0;n<100;n++)world.decorar(placed);const updateMs=(performance.now()-start)/100
  const result={models:world._decoraciones.size,resourcesReused:first===JSON.stringify(resources()),slowMobileShadows:resources().some(r=>r[2]),beforeFps,afterFps,updateMs,note:'Local software-rendered reference; not a guarantee for physical mobile devices.'};world.destruir();return result
 },{config,catalog})
 assert.equal(result.models,22);assert.equal(result.resourcesReused,true);assert.equal(result.slowMobileShadows,false);await writeFile('output/decoraciones-22/rendimiento.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await browser?.close();await server.close()}
