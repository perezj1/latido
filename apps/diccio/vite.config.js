import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile,writeFile,readdir } from 'node:fs/promises';
import {createHash} from 'node:crypto';
const buildId=new Date().toISOString();
export default defineConfig({
  define:{'import.meta.env.DICCIO_BUILD_ID':JSON.stringify(buildId)},
  plugins:[react(),{name:'diccio-offline',async closeBundle(){
    const root=new URL('./dist/',import.meta.url),files=[];
    async function walk(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const path=prefix+e.name,url=new URL(e.name+(e.isDirectory()?'/':''),dir);if(e.isDirectory())await walk(url,path+'/');else if(!['sw.js','version.json'].includes(path))files.push('/'+path)}}
    await walk(root);const hash=createHash('sha256');for(const file of files.sort())hash.update(file).update(await readFile(new URL('.'+file,root)));
    const version=hash.digest('hex').slice(0,16),source=await readFile(new URL('./public/sw.js',import.meta.url),'utf8');
    // The optional installation video streams only when opened; never precache it.
    await writeFile(new URL('version.json',root),JSON.stringify({version:buildId}));
    await writeFile(new URL('sw.js',root),source.replaceAll('__VERSION__',version).replaceAll('__BUILD_ID__',buildId).replace('/*PRECACHE*/[]',JSON.stringify(['/',...files.filter(file=>!file.startsWith('/videos/')&&file!=='/lexikon26.json')])));
  }}],
  css:{postcss:{plugins:[]}},build:{outDir:'dist',emptyOutDir:true,rollupOptions:{output:{manualChunks(id){if(id.replaceAll('\\','/').includes('/src/data/palabras.json'))return'vocabulario'}}}},
  server:{host:'127.0.0.1',port:5280,strictPort:true},preview:{host:'127.0.0.1',port:5281,strictPort:true}
});
