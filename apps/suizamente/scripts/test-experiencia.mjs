import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {experienceOn,nextTurn,firstSessionHero,regionStates,smallExperienceNotice,savedExperienceNotices,saveExperienceNotices} from '../game/src/lib/suizamenteExperience.js'
import {publicSuizamenteConfig} from '../server/suizamente/config.mjs'
const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')),old=JSON.parse(execFileSync('git',['show','506b2c1:apps/suizamente/server/suizamente/data/juego.json'],{encoding:'utf8'})),without=structuredClone(config)
assert.deepEqual(config.experiencia,{mapaRegiones:true,juegaAhora:true,finales:true,compartir:true,primeraSesion:true,cofreEnInicio:true});delete without.negocios.llamadaInicio;delete without.experiencia;delete without.modos;assert.deepEqual(without,old);assert.deepEqual(publicSuizamenteConfig().experiencia,config.experiencia)
assert.equal(experienceOn(config,'mapaRegiones'),true);assert.equal(experienceOn({experiencia:{mapaRegiones:true}},'mapaRegiones'),true)
const make=(id,seals,bar,deadline,own=true)=>({id,estado:'jugando',teToca:own,rival:{apodo:id},tusSellos:Array.from({length:seals},(_,i)=>i),tuBarra:bar,plazo:deadline})
const matches=[make('urgent',0,0,'2026-12-02'),make('most-seals',5,0,'2026-12-04'),make('most-seals-bar',5,2,'2026-12-05'),make('not-my-turn',6,3,'2026-12-01',false)]
assert.equal(nextTurn(matches).id,'most-seals-bar');assert.equal(nextTurn([matches[3]]),null);assert.equal(nextTurn([]),null)
const hero={id:'misterio',titulo:'Descubre el misterio de hoy',linea:'Cuantas menos pistas, más ganas',to:'/suizamente/misterio'}
assert.equal(firstSessionHero(hero,[],[]).titulo,'Juega tu primera partida');assert.equal(firstSessionHero(hero,[],[{estado:'terminada'}]),hero)
assert.equal(firstSessionHero(hero,[make('recent',0,0,'2026-12-09',false),make('old',0,0,'2026-12-10',false)],[]).linea,'Mientras recent juega su turno');assert.equal(firstSessionHero(hero,[matches[0]],[]),hero)
const levels=Object.fromEntries(config.mapa.regiones[0].cantones.map(k=>[k.id,3])),map={region:1,vuelta:1,niveles:{...levels,ZH:1}},before=structuredClone(map),states=regionStates(config,map,[{canton:'LU',vuelta:1},{canton:'LU',vuelta:2},{canton:'ZH',vuelta:1}])
assert.equal(states.length,7);assert.equal(states[0].complete,true);assert.equal(states[0].decorations,1);assert.equal(states[1].current,true);assert.equal(states[1].done,1);assert.equal(states[2].complete,false);assert.deepEqual(map,before)
for(const tipo of ['mision','logro','liga','nivel','cartas_repetidas'])assert.equal(smallExperienceNotice({tipo}),true)
for(const tipo of ['sello','duelo','cofre','coleccion','decoracion','regalo','asalto'])assert.equal(smallExperienceNotice({tipo}),false)
const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}
saveExperienceNotices('a',[{id:'one',tipo:'mision',datos:{texto:'Misión cumplida'}}]);assert.equal(savedExperienceNotices('a').length,1);assert.deepEqual(savedExperienceNotices('b'),[])
const reloaded=await import('../game/src/lib/suizamenteExperience.js?reload');assert.equal(reloaded.savedExperienceNotices('a')[0].id,'one');reloaded.saveExperienceNotices('a',[]);assert.equal(JSON.parse(storage.get('suizamente:experiencia:resumen:a')).length,0)
storage.set('suizamente:experiencia:resumen:corrupt','{}');assert.deepEqual(savedExperienceNotices('corrupt'),[])
console.log('PASS: Experience enabled by explicit user request; only configuration addition; exact best-turn ordering; first/waiting/returning users; read-only region states; small vs important notices')
