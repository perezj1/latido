import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEVELS} from '../src/levels.js';
import {alternateTopics,feedBatch} from '../src/rotation.js';
import {buildLevelTest,eligible,modes,nextQuestion} from '../src/game-rules.js';
import {dueAlerts} from '../src/daily-alerts.js';

const data=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url)));
const words=data('palabras').palabras.map(p=>({...p,w:p.palabra,niv:p.nivel,cat:p.tema,ex:p.extra,ej:p.ejemplo,ejEs:p.ejemploEs}));
const topics=data('temas').temas.filter(t=>!LEVELS.includes(t.id));
test('17 temas en seis niveles, con recuentos reales y sin expresiones',()=>{
 assert.equal(topics.length,17);
 assert.ok(words.filter(p=>p.origen==='temas22').length>=2100);
 for(const {id,palabras} of topics){
  const deck=words.filter(w=>id==='helvetismos'?w.enAlemania:w.tema===id||w.gramatica===id);
  assert.equal(deck.length,palabras,id);
  for(const level of LEVELS){
   const n=deck.filter(w=>w.niv===level).length;
   assert.ok(n>=1&&n<=321,id+level);
   if(id==='sustantivos')assert.equal(n,321);
  }
 }
 for(const word of words.filter(p=>p.origen==='temas22')){
  assert.ok(word.ej.includes('*'+word.w+'*'),word.id);
  assert.doesNotMatch(word.es+word.ejEs,/ de el | a el |[_#~@]/,word.id);
  if(word.cat==='suizo')assert.ok(word.estandar);
  else if(word.tipo==='v')assert.match(word.ex,/^(hat|ist) /);
 }
});
test('la ronda distribuye temas independientemente del tamaño del banco',()=>{
 const bank=[...Array(90).fill({cat:'a'}),...Array(8).fill({cat:'b'}),...Array(4).fill({cat:'c'})];
 const chosen=alternateTopics(bank).slice(0,12);
 for(const cat of ['a','b','c'])assert.equal(chosen.filter(p=>p.cat===cat).length,4);
});
test('los siete modos y los retos rotan objetivos aptos sin mezclar niveles',()=>{
 for(const level of LEVELS){
  const pool=words.filter(p=>p.niv===level&&p.origen==='temas22');
  for(const modo of [...modes,'mezcla']){
   const game={pool,modo,usadas:[]};
   for(let i=0;i<15;i++){
    const q=nextQuestion(game,words);
    assert.ok(q&&eligible(q.modo,q.w)&&q.w.niv===level);
    assert.equal(new Set(q.ops).size,3);
    if(q.modo==='escucha')assert.notEqual(q.w.cat,'suizo');
   }
   assert.equal(new Set(game.usadas).size,15);
  }
 }
});
test('evaluación y avisos también se reparten por temas',()=>{
 const test=buildLevelTest(words);
 for(const nivel of LEVELS){
  assert.equal(new Set(test.filter(p=>p.niv===nivel).map(p=>p.cat)).size,4);
  const state={perfil:{nivel:LEVELS[LEVELS.indexOf(nivel)-1]||'A0',suizo:'no',aviso:{on:false,pal:5,desde:'10:00',hasta:'10:00'}}};
  const alerts=dueAlerts(words,state,new Date(2026,11,14,10),'2026-12-14',{});
  const selected=alerts.map(a=>words.find(p=>p.id===a.id));
  assert.equal(new Set(selected.map(p=>p.cat)).size,5);
  assert.ok(selected.every(p=>p.niv===nivel&&p.cat!=='suizo'));
 }
});

function assertTopicLimit(list){
 for(let i=2;i<list.length;i++){
  assert.ok(list[i].cat!==list[i-1].cat||list[i].cat!==list[i-2].cat,'Tres preguntas de '+list[i].cat+' en '+i);
 }
}
test('Descubre cuenta palabra del día, historial, tandas y temas pequeños',()=>{
 const many=words.filter(p=>p.cat==='trabajo'&&p.niv==='B1');
 const only=words.find(p=>p.cat==='familia'&&p.niv==='B1');
 const base=[...many,only],history=[];
 for(let i=0;i<15;i++){
  const batch=feedBatch(base,history.slice(-24),i===0?only:null,()=>0);
  assert.equal(batch.length,12);
  history.push(...batch);
 }
 assert.equal(history[0],only);
 assertTopicLimit(history);
 assert.equal(feedBatch(many).length,12);
});
test('dos como máximo en cada modo incluso cuando hay que repetir una palabra',()=>{
 for(const mode of [...modes,'mezcla']){
  const candidates=words.filter(p=>p.niv==='B1'&&eligible(mode,p));
  const pool=[...candidates.filter(p=>p.cat==='trabajo'),candidates.find(p=>p.cat==='familia')];
  const game={pool,modo:mode,usadas:[]};
  const sequence=Array.from({length:28},()=>nextQuestion(game,candidates,true,()=>0.25).w);
  assertTopicLimit(sequence);
 }
});
test('un ejercicio sin otra categoría apta se mantiene jugable',()=>{
 const nouns=words.filter(p=>p.cat==='trabajo'&&p.niv==='A2'&&eligible('plural',p));
 const game={pool:[...nouns,...words.filter(p=>p.tipo==='v')],modo:'plural',usadas:[]};
 for(let i=0;i<10;i++)assert.equal(nextQuestion(game,words).w.cat,'trabajo');
});

test('una ronda de nivel avanzado prioriza ese nivel y deja turnos de repaso',()=>{
 const state={pool:words.filter(p=>p.cat!=='suizo'),targetLevel:'C2',modo:'significa',usadas:[]};
 for(let i=0;i<12;i++){
  state.i=i;
  const question=nextQuestion(state,words);
  assert.equal(question.w.niv==='C2',i%4!==3);
 }
});
test('la ampliación aporta ejemplos breves y pronunciación en los seis niveles',()=>{
 const fresh=words.filter(p=>p.origen==='vida26');
 assert.equal(fresh.length,60);
 for(const level of LEVELS)assert.ok(fresh.some(p=>p.niv===level));
 for(const p of fresh){
  assert.ok(p.ipa&&p.ejEs&&p.ej.split(/\s+/).length<=10,p.w);
  assert.match(p.ej,/\*[^*]+\*/);
 }
});

test('los ejemplos revisados se publican con su traducción y sirven para rellenar el hueco',()=>{
 const rows=readFileSync(new URL('../content/ejemplos33.txt',import.meta.url),'utf8').trim().split(/\r?\n/);
 const byWord=new Map(words.map(p=>[p.w,p]));
 const seen=new Set();
 for(const row of rows){
  const [word,de,es,meaning]=row.split('|');
  const p=byWord.get(word);
  assert.ok(p&&!seen.has(word),word);
  seen.add(word);
  assert.ok(de.includes('*'+word+'*')&&de.split(/\s+/).length<=10,word);
  assert.ok(es&&es.split(/\s+/).length<=15,word);
  assert.doesNotMatch(de+es,/[_~#@%ß]/u,word);
  assert.equal(p.ej,de,word);
  assert.equal(p.ejEs,es,word);
  if(meaning)assert.equal(p.es,meaning,word);
  assert.ok(eligible('hueco',p),word);
 }
});
