import {writeFile,mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {chromium} from '@playwright/test'
const out=(process.argv.includes('--bolsa')?'output/wortli-bolsa':'output/wortli')+'/comparaciones';await mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true})
try{const p=await browser.newPage({viewport:{width:1240,height:1100}});for(const name of ['Wortli','WortliJuego','WortliFin','WortliSinBote']){
 const html='<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#EEF1F5}main{display:flex;gap:16px;align-items:start}figure{margin:0}img{max-width:390px}</style><h1>'+name+'</h1><main><figure><figcaption>mejoras.html · #'+name+'</figcaption><img src="../../mejoras/referencia/'+name+'.png"></figure>'+[390,375].map(w=>'<figure><figcaption>App '+w+'</figcaption><img width="'+w+'" src="../chromium/'+name+'-'+w+'.png"></figure>').join('')+'</main>';await writeFile(out+'/'+name+'.html',html);await p.goto(pathToFileURL(resolve(out+'/'+name+'.html')).href);await p.screenshot({path:out+'/'+name+'.png',fullPage:true})}console.log('Four Wörtli screens beside original design at both mobile sizes')}finally{await browser.close()}
