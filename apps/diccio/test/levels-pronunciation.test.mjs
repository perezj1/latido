import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {LEVELS,levelPool,assessVocabulary} from '../src/levels.js';
import {buildLevelTest,buildQuestion} from '../src/game-rules.js';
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
test('24 preguntas distintas, cuatro por nivel, con distractores del mismo nivel',()=>{
 const order=buildLevelTest(words);assert.equal(order.length,24);assert.equal(new Set(order.map(p=>p.id)).size,24);
 for(const[levelIndex,level]of LEVELS.entries()){
  const block=order.slice(levelIndex*4,levelIndex*4+4);assert.ok(block.every(p=>p.niv===level));
  const valid=new Set(words.filter(p=>p.niv===level).map(p=>p.es));
  for(const p of block){const q=buildQuestion('significa',p,words);assert.ok(q);assert.ok(q.ops.every(o=>valid.has(o)))}
 }
 assert.equal(assessVocabulary(Array(24).fill(true)),'C2');
 for(let fail=0;fail<6;fail++){const answers=Array(24).fill(true);answers[fail*4]=answers[fail*4+1]=false;assert.equal(assessVocabulary(answers),fail?LEVELS[fail-1]:'A0')}
});
