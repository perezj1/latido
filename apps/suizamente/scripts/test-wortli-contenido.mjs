import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir,mkdtemp,copyFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const root=await mkdtemp(join(tmpdir(),'suizamente-wortli-'))
try{
 for(const d of ['herramientas','data','server/suizamente/data','fuentes'])await mkdir(join(root,d),{recursive:true})
 for(const file of ['herramientas/generar-wortli.js','server/suizamente/data/juego.json','fuentes/vocabulario.txt','fuentes/wortli-aleman.txt'])await copyFile(file,join(root,file))
 const run=args=>spawnSync(process.execPath,[join(root,'herramientas/generar-wortli.js'),...args],{encoding:'utf8'}),result=run(['--escribir']);assert.equal(result.status,0,result.stderr)
 const original=await readFile(join(root,'data/wortli.json'),'utf8'),words=JSON.parse(original).palabras,published=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras
 assert.deepEqual(words,published);assert.equal(words.length,414);assert.equal(words.filter(w=>w.idioma==='suizo-aleman').length,114);assert.equal(words.filter(w=>w.idioma==='aleman').length,300);assert.ok(words.every(w=>! /\s/.test(w.palabra)&&w.significado&&w.emoji&&w.dato));assert.equal(words.find(w=>w.palabra==='Chuchichäschtli').palabra.length,15)
 const refs=JSON.parse(await readFile('fuentes/wortli-aleman-referencias.json','utf8')),source=await readFile('fuentes/wortli-aleman.txt','utf8')
 assert.equal(refs.sha256Fuente,createHash('sha256').update(source.replace(/\r\n/g,'\n')).digest('hex'));assert.equal(refs.palabras.length,300)
 assert.deepEqual(refs.palabras.map(w=>w.palabra),words.filter(w=>w.idioma==='aleman').map(w=>w.palabra));assert.ok(refs.palabras.every(w=>['der','die','das'].includes(w.articulo)&&w.referencias.length&&w.referencias.every(u=>/^https:\/\/(es|de)\.langenscheidt\.com\/|^https:\/\/www\.duden\.de\/|^https:\/\/(es|de)\.pons\.com\//.test(u))))
 assert.equal(JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')).mejoras.wortli.activo,true,'Wörtli must be visible in this release')
 const sample='DE|Fahrrad|bicicleta|🚲|En alemán estándar, Fahrrad significa bicicleta.'
 await writeFile(join(root,'fuentes/wortli-aleman.txt'),sample);assert.equal(run(['--escribir']).status,0);const mixed=await readFile(join(root,'data/wortli.json'),'utf8');assert.equal(JSON.parse(mixed).palabras.filter(w=>w.idioma==='aleman').length,1)
 for(const invalid of [sample+'\n'+sample,sample.replace('Fahrrad','ab'),sample.replace('Fahrrad','a'.repeat(17)),sample.replace('|bicicleta|','||'),sample.replace('|🚲|','||'),sample.replace('dato','<script>')+'\nDE|Fremd|significado|📝|<script>',sample.replace('Fahrrad','dos palabras')]){
  await writeFile(join(root,'fuentes/wortli-aleman.txt'),invalid);assert.notEqual(run(['--escribir']).status,0);assert.equal(await readFile(join(root,'data/wortli.json'),'utf8'),mixed)
 }
 assert.equal(spawnSync(process.execPath,[resolve('herramientas/generar-wortli.js')],{encoding:'utf8'}).status,0)
 console.log('PASS: approved DE words only, 3–16 letters, phrases excluded, mixed-language fixture, duplicate/field/length checks and no writes on invalid input')
}finally{await rm(root,{recursive:true,force:true})}
