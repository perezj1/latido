import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {practicePool,struggling} from '../src/levels.js';
import {discoveryOrder} from '../src/rotation.js';
import {applyAssessment,adaptLevel,passExam,examGoal,migrateLevel,examWords} from '../src/rewards.js';
const words=Object.entries({A1:90,A2:54,B1:27,B2:2}).flatMap(([niv,n])=>Array.from({length:n},(_,i)=>({niv,id:niv+i})));
test('Descubre 7/2/1 en bloques, sin perder palabras',()=>{
 for(const level of ['A0','A2']){
  const ordered=discoveryOrder(words,level);
  const block=ordered.slice(0,20).map(p=>p.niv);
  assert.deepEqual(['A1','A2','B1'].map(n=>block.filter(x=>x===n).length),level==='A0'?[16,4,0]:[2,14,4]);
  assert.deepEqual(new Set(ordered),new Set(words));
 }
 assert.equal(discoveryOrder(words,'A1',{A10:{v:1}}).at(-1).id,'A10');
});
test('mínimo y dificultad de los ejercicios',()=>{
 assert.deepEqual(practicePool(words.slice().reverse(),'A0',92).map(p=>p.niv),[...Array(90).fill('A1'),'A2','A2']);
 assert.equal(practicePool(words,'A2').length,144);
});
const initial=()=>({perfil:{nivel:'A0'},g:{niv:[]}});
test('primer test, repetición, conservación de colores y examen',()=>{
 const s=initial();assert.deepEqual(applyAssessment(s,'A2'),['A1','A2']);
 assert.deepEqual(applyAssessment(s,'B1'),[]);applyAssessment(s,'A0');
 assert.deepEqual(s.g.niv,['A1','A2']);assert.equal(adaptLevel(s.perfil.nivel,s.g),'A1');
 passExam(s,'B1');assert.equal(s.perfil.nivel,'B1');applyAssessment(s,'A1');
 assert.equal(adaptLevel(s.perfil.nivel,s.g),'B1');
 assert.deepEqual(applyAssessment(initial(),'A0'),[]);
 const old=initial();old.test=1;old.perfil.nivel='B2';migrateLevel(old);
 assert.deepEqual(old.g.niv,['A1','A2','B1','B2']);
});
test('metas y palabras vistas',()=>{
 assert.equal(examGoal(90),72);
 assert.deepEqual(['A1','A2','B1'].map(n=>examGoal(650,n)),[100,150,200]);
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
