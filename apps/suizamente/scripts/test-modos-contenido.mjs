import assert from 'node:assert/strict'
/* global structuredClone */
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {generate,comparison,validPair} from '../herramientas/modos-contenido.mjs'
import {modeNumber,comparisonDifference} from '../game/src/lib/soloModes.js'
const r=await generate();assert.deepEqual(r.errors,[]);assert.equal(r.summary.nuevas,100);assert.equal(r.summary.cifras,301);assert.equal(r.summary.urlsNuevas,401);assert.equal(r.summary.soloNombre,0)
const prefix='apps/suizamente/',old=path=>execFileSync('git',['show','b221947:'+prefix+path],{encoding:'utf8'}).replaceAll('\r\n','\n'),read=async path=>(await readFile(path,'utf8')).replaceAll('\r\n','\n')
assert.equal(await read('server/suizamente/data/preguntas.json'),old('server/suizamente/data/preguntas.json'),'Published bank is byte-for-byte unchanged')
const now=JSON.parse(await read('server/suizamente/data/juego.json')),before=JSON.parse(old('server/suizamente/data/juego.json')),copy=structuredClone(now);delete copy.modos;delete copy.retosPermanentes;delete copy.misiones.incluirModos;delete copy.experiencia.cofreEnInicio;delete copy.negocios.llamadaInicio;assert.deepEqual(copy,before,'Every existing configuration key and value is preserved')
for(const m of ['verdaderoFalso','masOMenos'])assert.equal(now.modos[m].activo,true)
assert.equal(r.verdad.frases.filter(q=>!q.original&&q.verdadera).length,55);assert.ok(r.verdad.frases.filter(q=>!q.original).every(q=>q.revisado===false));assert.ok(r.cifras.cosas.every(q=>q.revisado===false))
const bank=new Map(JSON.parse(old('server/suizamente/data/preguntas.json')).preguntas.map(q=>[q.id,q]));for(const q of r.verdad.frases.filter(q=>q.original)){assert.equal(bank.get(q.id).pregunta,'¿Verdad o mito? '+q.frase);assert.equal(bank.get(q.id).dato,q.dato)}
const parse=s=>new Map([...s.matchAll(/<symbol\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)].map(m=>[m[1],m[2]])),sprite=await read('public/suizamente-assets/iconos/iconos.svg'),symbols=parse(sprite),prior=parse(old('public/suizamente-assets/iconos/iconos.svg'));assert.equal([...sprite.matchAll(/<symbol\b/g)].length,symbols.size);assert.equal(symbols.size,prior.size+8);const noCoin=s=>s.replace(/<g transform="translate\(3\.95 5\.23\) scale\(0\.85\)">([\s\S]*?)<\/g>/g,'$1').replace(/<circle[^>]*cx=["]42["][^>]*cy=["]43["][^>]*>/g,'');for(const [id,body]of prior)assert.equal(id.startsWith('sz-sello-papeles')?noCoin(symbols.get(id)):symbols.get(id),id.startsWith('sz-sello-papeles')?noCoin(body):body,'Preserve original except approved paper coin '+id)
for(const id of ['verdadero-falso','mas-o-menos','verdadero','falso','arriba','abajo','desliza','ruleta'])assert.ok(symbols.has('sz-'+id))
assert.equal(modeNumber(12345.1),'12 345,1');assert.equal(modeNumber(4478),'4478');assert.equal(modeNumber(57.1),'57,1');assert.equal(modeNumber(36.95),'36,95');assert.equal(comparisonDifference({unidad:'año',a:{cosa:'El tren'}},25,'arriba'),'25 años antes que el tren')
for(const t of r.cifras.temas){const items=r.cifras.cosas.filter(x=>x.tema===t.id);for(const a of items)for(const b of items)if(validPair(t,a,b))assert.ok(comparison(t,a,b).length<=140)}
console.log('PASS: content minima, 55/45 new phrases, sources, immutable original bank/configuration, eight additive SVG symbols and Spanish number/date formatting')
