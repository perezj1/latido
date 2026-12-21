import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {practicePool,struggling} from '../src/levels.js';
import {discoveryOrder} from '../src/rotation.js';
import {applyAssessment,adaptLevel,passExam,examGoal,migrateLevel,examWords} from '../src/rewards.js';
const words=Object.entries({A1:90,A2:54,B1:27,B2:2}).flatMap(([niv,n])=>Array.from({length:n},(_,i)=>({niv,id:niv+i})));
test('Descubre prioriza el curso y reserva una de cada cinco para repasar',()=>{
 for(const level of ['A0','A2']){
  const ordered=discoveryOrder(words,level);
  const block=ordered.slice(0,20).map(p=>p.niv);
  assert.deepEqual(['A1','A2','B1'].map(n=>block.filter(x=>x===n).length),level==='A0'?[20,0,0]:[4,16,0]);
  assert.deepEqual(new Set(ordered),new Set(words));
 }
 assert.equal(discoveryOrder(words,'A1',{A10:{v:1}})[89].id,'A10');
});
test('mínimo y dificultad de los ejercicios',()=>{
 assert.deepEqual(practicePool(words.slice().reverse(),'A0',92).map(p=>p.niv),[...Array(90).fill('A1'),'A2','A2']);
 assert.equal(practicePool(words,'A2').length,144);
});
const initial=()=>({perfil:{nivel:'A0'},g:{niv:[]}});
test('primer test, repetición, conservación de colores y examen',()=>{
 const s=initial();assert.deepEqual(applyAssessment(s,'A2'),['A1','A2']);
 assert.deepEqual(applyAssessment(s,'B1'),['B1']);applyAssessment(s,'A0');
 assert.deepEqual(s.g.niv,['A1','A2','B1']);assert.equal(adaptLevel(s.perfil.nivel,s.g),'B2');
 passExam(s,'B1');assert.equal(s.perfil.nivel,'B1');applyAssessment(s,'A1');
 assert.equal(adaptLevel(s.perfil.nivel,s.g),'B2');
 assert.deepEqual(applyAssessment(initial(),'A0'),[]);
 const old=initial();old.test=1;old.perfil.nivel='B2';migrateLevel(old);
 assert.deepEqual(old.g.niv,['A1','A2','B1','B2']);
});
test('metas y palabras vistas',()=>{
 assert.equal(examGoal(90),72);
 assert.deepEqual(['A1','A2','B1'].map(n=>examGoal(650,n)),[520,520,520]);
 const seen=Object.fromEntries(words.slice(0,10).map(p=>[p.id,{v:1}]));
 assert.equal(examWords(words,seen).length,10);assert.equal(examWords(words,{}).length,words.length);
});
test('aviso de dificultad y nivel automático',()=>{
 const w={A20:{ok:9,ko:10},A10:{ko:20}};
 assert.equal(struggling(words,w,'A2'),false);w.A20.ko++;
 assert.equal(struggling(words,w,'A2'),true);assert.equal(struggling(words,w,'A1'),false);
 assert.doesNotMatch(readFileSync('src/runtime.js','utf8'),/ajNivel|eligeNivel|guardarNivel|Guardar mi nivel/);
});

test('exámenes hasta C2 y colores acumulados',()=>{
 const {examen}=JSON.parse(readFileSync('src/data/progreso.json','utf8'));
 assert.deepEqual(examen.niveles,['A1','A2','B1','B2','C1','C2']);
 const state=initial();
 for(const level of examen.niveles){
  passExam(state,level);
  assert.equal(state.perfil.nivel,level);
 }
 assert.deepEqual(state.g.niv,examen.niveles);
 assert.deepEqual(applyAssessment(initial(),'C2'),examen.niveles);
});

import {LEVELS,discoverySituation} from '../src/levels.js';
test('Descubre limita las ocho situaciones al nivel efectivo, sin alterar las chuletas',()=>{
 const load=name=>JSON.parse(readFileSync('src/data/'+name+'.json','utf8'));
 const extras=load('descubre-situaciones'),ids=load('situation-ids');
 const catalog=load('palabras').palabras.map(p=>({...p,niv:p.nivel}));
 for(const situation of load('progreso').situaciones){
  const words=[...situation.palabras.map(key=>catalog.find(p=>p.id===ids[key])),
   ...extras[situation.id].map(word=>catalog.find(p=>p.palabra===word))];
  assert.ok(words.every(Boolean));
  assert.equal(new Set(words).size,words.length);
  for(const level of LEVELS){
   const deck=discoverySituation(words,level);
   assert.ok(deck.length>=8&&deck.every(p=>p.niv<=level),situation.id+level);
   assert.ok(deck.filter(p=>p.niv===level).length>deck.length/2);
  }
  assert.deepEqual(discoverySituation(words,'A0'),discoverySituation(words,'A1'));
  assert.deepEqual(discoverySituation(words,adaptLevel('A2',{exams:['C1']})),discoverySituation(words,'C2'));
 }
});

import {mergeProgress} from '../src/progress.js';
test('una cuenta antigua recupera su mejor nivel incluso con exámenes registrados y un test posterior más bajo',()=>{
 const a={perfil:{nivel:'A1'},g:{niv:['A1','A2'],exams:[]},test:1};
 const b={perfil:{nivel:'B1'},g:{niv:['A1'],exams:[]},test:1};
 migrateLevel(a);assert.equal(a.perfil.nivel,'A2');
 for(const state of [mergeProgress(a,b),mergeProgress(b,a)]){
  assert.deepEqual(state.g.niv,['A1','A2','B1']);
  assert.equal(state.perfil.nivel,'B1');
  assert.equal(adaptLevel(state.perfil.nivel,state.g),'B2');
 }
});
test('sin material del siguiente nivel se mantiene el repaso y C2 no genera otro nivel',()=>{
 assert.equal(adaptLevel('B1',{},['A1','A2','B1']),'B1');
 assert.equal(adaptLevel('C2'),'C2');
 assert.equal(adaptLevel('A0'),'A1');
});
test('más repaso alterna con el nivel inmediatamente anterior',()=>{
 const block=discoveryOrder(words,'B1',{},[],true).slice(0,10);
 assert.deepEqual(block.map(p=>p.niv),Array(5).fill(['B1','A2']).flat());
});
