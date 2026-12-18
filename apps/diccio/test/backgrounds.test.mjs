import test from 'node:test';
import assert from 'node:assert/strict';
import { backgrounds, normalizeBackground, migrateBackgrounds } from '../src/backgrounds.js';
import { mergeProgress, createPersistence } from '../src/progress.js';

import {effectiveBackground} from '../src/backgrounds.js';
import {resized,isLight} from '../src/photo.js';
import {chapterWords,nextQuestion} from '../src/game-rules.js';
import {readFileSync} from 'node:fs';
test('fondos 20 y 21, orden, tono y migraciones',()=>{
 assert.deepEqual(backgrounds.map(b=>b.id),'foto suave oscuro alpino valle montana teleferico viaducto parapente prado nevada vapor'.split(' '));
 assert.ok(backgrounds.every(b=>b.libre));
 assert.deepEqual(backgrounds.filter(b=>b.claro).map(b=>b.id),'suave alpino montana teleferico parapente prado nevada'.split(' '));
 for(const [old,id] of Object.entries({alpes:'valle',bosque:'valle',lago:'montana',ciudad:'viaducto',banda:'suave',nieve:'suave',azul:'suave',unknown:'suave'}))assert.equal(normalizeBackground(old),id);
});
test('foto privada, escala y tono',()=>{
 assert.deepEqual(resized(4000,3000),[1600,1200]);
 assert.deepEqual(resized(3000,4000),[1200,1600]);
 for(const v of [0,153,255])assert.equal(isLight([v,v,v,255]),v>153);
 assert.equal(effectiveBackground('foto',null).id,'suave');
 assert.equal(effectiveBackground('foto',{light:true}).claro,true);
});
test('cada etapa ofrece preguntas del nivel seleccionado',()=>{
 const data=file=>JSON.parse(readFileSync('src/data/'+file+'.json','utf8'));
 const words=data('palabras').palabras.map(p=>({id:p.id,cat:p.tema,tipo:p.tipo,w:p.palabra,ex:p.extra,es:p.es,ej:p.ejemplo,niv:p.nivel}));
 for(const level of ['A1','A2','B1','B2','C1','C2'])data('juego').etapas.forEach(({tema,juegos},i)=>{
  const pool=chapterWords(words,tema,level,i);
  assert.ok(pool.length>=10&&pool.every(p=>p.niv<=level&&p.cat===tema),level+tema);
  for(const modo of juegos.slice(1,-1))assert.ok(nextQuestion({pool,modo,usadas:[]},words),level+tema+modo);
 });
});
test('Azul Latido local y el borrador de bienvenida pasan a Claro sin perder datos',()=>{
 const state={perfil:{nombre:'Álex',fondo:'azul'},_onboarding:{i:8,d:{fondo:'azul'}},listas:[{id:'repaso',ids:['haus']}]};
 const storage={getItem:key=>key==='diccio:progress:guest'?JSON.stringify(state):null};
 const loaded=createPersistence(storage).load({});
 assert.equal(loaded.perfil.fondo,'suave');assert.equal(loaded._onboarding.d.fondo,'suave');
 assert.equal(loaded.perfil.nombre,'Álex');assert.deepEqual(loaded.listas,state.listas);
 assert.equal(state.perfil.fondo,'azul');
});
test('Azul Latido de la cuenta se normaliza al fusionar, también tras un reinicio',()=>{
 const remote={perfil:{fondo:'azul'},favs:['haus'],_sync:{clocks:{perfil:20}}};
 const merged=mergeProgress({perfil:{fondo:'nieve'},_sync:{clocks:{perfil:10}}},remote);
 assert.equal(merged.perfil.fondo,'suave');assert.deepEqual(merged.listas[0].ids,['haus']);
 assert.equal(mergeProgress({}, {...remote,_sync:{resetAt:30}}).perfil.fondo,'suave');
 assert.equal(remote.perfil.fondo,'azul');
 for(const {id}of backgrounds)assert.equal(normalizeBackground(id),id);
 assert.equal(migrateBackgrounds(null),null);
});
