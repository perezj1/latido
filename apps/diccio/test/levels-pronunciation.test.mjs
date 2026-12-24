import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LEVELS,levelPool,assessVocabulary} from '../src/levels.js';
import {buildLevelTest,buildQuestion,nextQuestion} from '../src/game-rules.js';
const raw=JSON.parse(await readFile(new URL('../src/data/palabras.json',import.meta.url),'utf8')).palabras;
const words=raw.map(p=>({id:p.id,cat:p.tema,tipo:p.tipo,w:p.palabra,niv:p.nivel,es:p.es,ex:p.extra,ej:p.ejemplo}));
test('banco A1–C2: al menos 200 entradas por nivel, IDs únicos y ejemplos traducidos',()=>{
 assert.equal(new Set(raw.map(p=>p.id)).size,raw.length);assert.ok(raw.length>1200);
 for(const level of LEVELS)assert.ok(raw.filter(p=>p.nivel===level).length>=200,level);
 for(const word of raw){assert.ok(word.es&&word.ejemplo&&word.ejemploEs,word.id);assert.ok(LEVELS.includes(word.nivel));assert.equal((word.ejemplo.match(/\*/g)||[]).length,2,word.id);assert.equal(/[\p{L}]\?[\p{L}]|\ufffd/u.test(JSON.stringify(word)),false,word.id)}
});
test('el nivel limita el banco y A0 conserva acceso a A1; las propias siguen disponibles',()=>{
 for(const level of LEVELS)assert.ok(levelPool(words,level).every(p=>p.niv===level));
 assert.ok(levelPool(words,'A0').every(p=>p.niv==='A1'));
 assert.equal(levelPool([{niv:'',id:'propia'}],'C2').length,1);
});
test('24 preguntas distintas y cuatro por tramo con distractores del mismo nivel',()=>{
 const order=buildLevelTest(words);assert.equal(order.length,24);assert.equal(new Set(order.map(p=>p.id)).size,24);
 for(const [index,p] of order.entries()){
  assert.ok(LEVELS[Math.floor(index/4)]===p.niv);
  const valid=new Set(words.filter(w=>w.niv===p.niv).map(w=>w.es));
  const q=buildQuestion('significa',p,words);assert.ok(q);assert.ok(q.ops.every(o=>valid.has(o)));
 }
 assert.equal(assessVocabulary(Array(24).fill(true)),'C2');
 for(let fail=0;fail<6;fail++){const answers=Array(24).fill(true);answers[fail*4]=answers[fail*4+1]=false;assert.equal(assessVocabulary(answers),fail?LEVELS[fail-1]:'A0')}
});

test('evaluación ampliada: ocho por nivel, dos direcciones y seis aciertos para avanzar',()=>{
 const order=buildLevelTest(words,Math.random,8);
 assert.equal(order.length,48);
 assert.equal(new Set(order.map(p=>p.id)).size,48);
 const game={test:1,modo:'significa',perLevel:8,orden:order,pool:order,usadas:[]};
 for(const [i,p] of order.entries()){
  game.i=i;
  const q=nextQuestion(game,words);
  assert.equal(q.w,p);
  assert.equal(q.w.niv,LEVELS[Math.floor(i/8)]);
  assert.notEqual(q.w.cat,'suizo');
  assert.equal(q.modo,i%2?'dice':'significa');
  assert.equal(new Set(q.ops).size,3);
  assert.ok(q.ops.includes(q.ok));
  if(q.lemmas)for(const x of q.lemmas.values()){
   assert.equal(x.niv,p.niv);
   assert.notEqual(x.cat,'suizo');
  }
 }
 const answers=order.map((_,i)=>i%8<6);
 assert.equal(assessVocabulary(answers,8),'C2');
 answers[16]=false;
 assert.equal(assessVocabulary(answers,8),'A2');
 assert.equal(assessVocabulary(answers.slice(0,7),8),'A0');
});
