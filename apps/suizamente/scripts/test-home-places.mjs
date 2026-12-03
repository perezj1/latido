import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cantonNames,placeText,withGermanPlaces} from '../game/src/lib/suizamentePlaces.js'
import {homeModes} from '../game/src/lib/suizamenteModes.js'

assert.equal(Object.keys(cantonNames).length,26)
assert.equal(placeText('Lucerna, Zug, Zúrich, Berna, Basilea-Ciudad, Basilea-Campiña, San Galo, Ginebra y Friburgo'),'Luzern, Zug, Zürich, Bern, Basel-Stadt, Basel-Landschaft, St. Gallen, Genf y Freiburg')
assert.equal(placeText('Lucernario, Bernaise y https://ejemplo.ch/Berna'),'Lucernario, Bernaise y https://ejemplo.ch/Berna')
assert.equal(placeText('¿El cantón de LUCERNA tiene más habitantes que Zug?'),'¿El cantón de Luzern tiene más habitantes que Zug?')
const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')),view=withGermanPlaces(config)
for(const canton of view.mapa.regiones.flatMap(r=>r.cantones))assert.equal(canton.nombre,cantonNames[canton.id])
assert.equal(view.mapa.regiones[0].nombre,'Zentralschweiz')
assert.equal(config.mapa.regiones[0].cantones[0].nombre,'Lucerna','Original data stays untouched')
const raw={id:'Berna',apodo:'Lucerna',nombre:'Café Ginebra',url:'https://ejemplo.ch/Berna',pregunta:{id:'Lucerna',frase:'Lucerna y Zug',a:{id:'Berna',cosa:'El cantón de Berna'},b:{id:'ZG',cosa:'Zug'},opciones:[{indice:2,t:'Ginebra'},{indice:0,t:'Lucerna'}]},dato:'Friburgo',pistas:['Está en Ginebra'],solucion:'Ginebra'}
const shown=withGermanPlaces(raw)
assert.equal(shown.pregunta.frase,'Luzern y Zug');assert.equal(shown.pregunta.a.cosa,'El cantón de Bern');assert.equal(shown.dato,'Freiburg');assert.deepEqual(shown.pistas,['Está en Genf']);assert.equal(shown.solucion,'Genf')
assert.deepEqual(shown.pregunta.opciones,[{indice:2,t:'Genf'},{indice:0,t:'Luzern'}])
for(const field of ['id','apodo','nombre','url'])assert.equal(shown[field],raw[field])
assert.equal(shown.pregunta.id,raw.pregunta.id);assert.equal(shown.pregunta.a.id,raw.pregunta.a.id)
assert.deepEqual(withGermanPlaces(shown),shown,'Formatting is idempotent')
const bank=JSON.parse(await readFile('server/suizamente/data/preguntas.json','utf8'))
for(const question of bank.preguntas||bank){
 const options=(question.opciones||[]).map(o=>o.t),german=options.map(placeText)
 assert.equal(new Set(german).size,new Set(options).size,'Distinct answers stay distinct: '+question.id)
}
const modes=['espejo','minuto','misterio','wortli','masmenos','verdadero'].map(id=>({id})),items=homeModes(modes)
assert.deepEqual(items.map(m=>m.id),['wortli','verdadero','masmenos','minuto','ruleta','misterio','espejo'])
assert.deepEqual(modes.map(m=>m.id),['espejo','minuto','misterio','wortli','masmenos','verdadero'])
assert.equal(homeModes(items).filter(m=>m.id==='ruleta').length,1)
assert.equal(homeModes([])[0].to,'/suizamente/nueva')
console.log('PASS: German place names, canonical ids/options preserved, carousel order and new roulette route')
