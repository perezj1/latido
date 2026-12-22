import { esCH, altTxt } from '../src/lema.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mergeProgress } from '../src/progress.js';
import { guide } from '../src/guide.js';
import { buildQuestion } from '../src/game-rules.js';

const catalog=JSON.parse(readFileSync(new URL('../src/data/palabras.json',import.meta.url))).palabras;

// The regional route explicitly restores its greetings and expressions.
const words=catalog.filter(w=>w.origen!=='ruta30');
const archive=JSON.parse(readFileSync(new URL('../content/expresiones-ocultas.json',import.meta.url)));
test('El banco activo tiene una palabra por tarjeta y conserva niveles y variedades',()=>{
 const ids=new Set(words.map(w=>w.id));
 assert.equal(words.filter(w=>!['temas22','situaciones23','vida26'].includes(w.origen)).length,3089);
 assert.equal(new Set(words.map(w=>w.palabra.toLowerCase())).size,words.length);
 assert.equal(archive.length,1404);
 for(const p of archive)assert.ok(!ids.has(p.id)&&/\s/.test(p.palabra));
 for(const p of words){
  assert.ok(p.tipo!=='e'&&!/\s/.test(p.palabra));
  assert.doesNotMatch(p.ejemplo+p.ejemploEs,/[~#@%]/);
  assert.ok(p.ejemploEs&&p.ejemplo);
 }
 for(const dialect of [true,false]){
  const matches=w=>(w.tema==='suizo')===dialect;
  assert.equal(words.filter(w=>w.origen==='serie20'&&matches(w)).length,archive.filter(matches).length);
 }
});

test('La guía de lectura usa grafía sencilla',()=>{
 assert.equal(guide('See'),'sé');
 assert.equal(guide('fein'),'fáin');
 assert.equal(guide('Uf Widerluege'),'uf víder-luegue');
 for(const w of words)assert.doesNotMatch(guide(w.palabra),/[ˈːəɛɪʊʃç]/);
});

test('El juego de traducir evita ofrecer la misma respuesta en dos variedades',()=>{
 const bank=['das Radio hören','s’Radio lose','das Lied hören','das Buch lesen'].map((w,id)=>({w,id,tipo:'e',es:['escuchar la radio','escuchar la radio','escuchar la canción','leer el libro'][id]}));
 assert.ok(!buildQuestion('dice',bank[0],bank).ops.includes(bank[1].w));
});

test('Guardadas une datos antiguos del móvil y la cuenta sin duplicar ni recuperar bajas posteriores',()=>{
 const a={favs:['See','Tram'],listas:[{id:'repaso',ids:['See']}]};
 const b={favs:['Tram','Brot'],_sync:{sets:{'fav:Tram':{on:true,at:10}}}};
 const state=mergeProgress(a,b);
 assert.deepEqual(state.favs,[]);
 assert.deepEqual(state.listas[0].ids,['See','Tram','Brot']);
 assert.deepEqual(mergeProgress(state,b).listas,state.listas);
 const removed=mergeProgress(state,{_sync:{sets:{'list:repaso:Tram':{on:false,at:20}}}});
 assert.deepEqual(mergeProgress(removed,b).listas[0].ids,['See','Brot']);
});

test('La esquina identifica dialecto, helvetismos y notas de alemán estándar',()=>{
 assert.equal(esCH({cat:'suizo'}),true);
 assert.equal(esCH({cat:'helvetismos'}),true);
 assert.equal(esCH({cat:'comida',alt:'DE:lecker'}),true);
 assert.equal(esCH({cat:'basicos'}),false);
 assert.equal(altTxt({alt:'DE:lecker'}),'En alemán se dice «lecker»');
 assert.equal(altTxt({alt:'STD:Hallo'}),'En alemán estándar: «Hallo»');
});

test('El significado y el ejemplo se mantienen en ambas variedades del alemán',()=>{
 for(const term of ['den Ertragsausfall ausgleichen','de Ertragsuusfall uusgliiche']){
  const entry=archive.find(p=>p.palabra===term);
  assert.equal(entry.es,'compensar la pérdida de ingresos');
  assert.equal(entry.ejemploEs,'Podríamos compensar la pérdida de ingresos.');
 }
 assert.equal(words.find(p=>p.palabra==='Ertragsausfall').es,'pérdida de ingresos');
 assert.equal(archive.find(p=>p.palabra==='den Pullover anziehen').ejemploEs,'Tenemos que ponernos el jersey.');
});

test('Las tarjetas dan contexto y mantienen el hueco de una sola palabra',()=>{
 for(const p of words){
  assert.doesNotMatch(p.ejemplo,/In der Debatte wird|Der Bericht geht auf|Der Text setzt sich mit|Die Stellungnahme befasst sich|Bei der Entscheidung berücksichtigen/);
  assert.match(p.ejemplo,/\*[^*\s]+\*/);
 }
 const loss=words.find(p=>p.palabra==='Ertragsausfall');
 assert.match(loss.ejemplo,/Hagel/);
 assert.match(loss.ejemploEs,/granizada/);
 assert.match(loss.ejemploEs,/pérdida de ingresos/);
});
