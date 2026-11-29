import {writeFile,mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {chromium} from '@playwright/test'
const out='output/decoraciones-22/comparaciones';await mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true})
try{
 const page=await browser.newPage({viewport:{width:1220,height:1100}})
 for(const [name,reference,source]of [['Decorar','MapaDecorar','DecorarZH'],['Colecciones','Decoraciones','Colecciones'],['Zurich-1','MapaDecorar','Zurich-tanda-1'],['Zurich-2','MapaDecorar','Zurich-tanda-2'],['Momento','MomentoDecoracion','MomentoAgrupado']]){
  const html='<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#EEF1F5}main{display:flex;gap:16px;align-items:start}figure{margin:0}img{max-width:390px}</style><h1>'+name+'</h1><p>Cuenta de pruebas · Zúrich nivel 3 · huecos originales, sin cambios.</p><main><figure><figcaption>mejoras.html · #'+reference+'</figcaption><img src="../../mejoras/referencia/'+reference+'.png"></figure>'+[390,375].map(w=>'<figure><figcaption>App '+w+'</figcaption><img width="'+w+'" src="../chromium/'+source+'-'+w+'.png"></figure>').join('')+'</main>'
  await writeFile(out+'/'+name+'.html',html);await page.goto(pathToFileURL(resolve(out+'/'+name+'.html')).href);await page.screenshot({path:out+'/'+name+'.png',fullPage:true})
 }
 console.log('Five side-by-side comparisons with supplied design, both mobile sizes')
}finally{await browser.close()}
