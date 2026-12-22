import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleStage} from '../src/route.js';

test('la franja evita duplicar el título de la etapa siguiente',()=>{
 const stage=top=>({top,bottom:top+40});
 assert.equal(visibleStage([stage(60)],60),-1);
 assert.equal(visibleStage([stage(-100),stage(170)],60),0);
 assert.equal(visibleStage([stage(-100),stage(169)],60),-1);
 assert.equal(visibleStage([stage(-100),stage(19)],60),1);
});

import {readFileSync} from 'node:fs';
import {stampStatus,swissHint,regionalRound,stageOpen,stamps,advanceSwiss} from '../src/route.js';
import {applyAssessment,passExam} from '../src/rewards.js';
import {mergeProgress} from '../src/progress.js';
import {nextQuestion,eligible,buildQuestion} from '../src/game-rules.js';
const data=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url)));
const bank=data('palabras').palabras.map(p=>({...p,w:p.palabra,cat:p.tema,ex:p.extra,niv:p.nivel,ej:p.ejemplo}));
const stages=data('ruta-suiza').etapas;
const deck=e=>e.palabras.map(id=>bank.find(p=>p.id===id));

test('la primera región es libre, las demás exigen B1 y la anterior',()=>{
 const state={g:{niv:[]},perfil:{}};
 for(const level of ['A0','A2','B1']){
  applyAssessment(state,level);
  assert.ok(stageOpen(state.g,0));
  for(let i=1;i<6;i++){
   state.g.rs={[i-1]:5};assert.ok(!stageOpen(state.g,i));
   state.g.rs[i-1]=6;assert.equal(stageOpen(state.g,i),level==='B1');
  }
 }
 const exam={g:{niv:['A1','A2'],rs:{0:6}}};
 passExam(exam,'B1');assert.ok(stageOpen(exam.g,1));
});

test('240 entradas de la Ruta suiza sin repetir, con cuatro bloques por región',()=>{
 assert.equal(stages.length,6);
 const ids=stages.flatMap(e=>e.palabras);
 assert.equal(new Set(ids).size,240);
 assert.equal(new Set(bank.map(p=>p.id)).size,bank.length);
 assert.equal(new Set(bank.map(p=>p.w.toLowerCase())).size,bank.length);
 const words=stages.flatMap(deck);
 assert.equal(words.filter(p=>p.cat==='suizo'||p.enAlemania).length,240);
 assert.equal(words.filter(p=>p.cat==='suizo').length,227);
 const added=words.filter(p=>p.id.startsWith('ch-'));
 assert.equal(added.length,48);
 for(const p of added)assert.ok(p.estandar&&p.ej.includes('*'+p.w+'*')&&p.ejemploEs&&p.es,p.id);
 for(const e of stages)assert.ok(readFileSync(new URL('../public/'+e.sello,import.meta.url)).length);
});

test('juegos regionales en orden, sin audio dialectal ni distractores de otra variedad',()=>{
 for(const e of stages){
  const pool=deck(e);
  for(const mode of e.juegos.slice(1)){
   const game={rs:[e.numero-1,1],pool,modo:mode==='repaso'?'mezcla':mode,usadas:[]};
   const valid=pool.filter(p=>eligible(game.modo,p));
   for(let i=0;i<10;i++){
    const q=nextQuestion(game,bank,true);
    assert.equal(q.w.id,valid[i%valid.length].id,mode);
    if(q.modo==='escucha')assert.notEqual(q.w.cat,'suizo');
   }
  }
 }
 const chalt=bank.find(p=>p.w==='chalt'),kalt={...chalt,id:'kalt',w:'kalt',es:'frío alternativo',cat:'tiempo'};
 const options=buildQuestion('dice',chalt,[kalt,...bank],()=>0.999,true);
 assert.ok(!options.ops.includes('kalt'));
 assert.ok([...options.lemmas.values()].every(p=>p.cat==='suizo'||p.enAlemania));
 assert.equal(buildQuestion('dice',kalt,[...bank.filter(p=>p.cat==='suizo')],()=>0,true),null);
});

test('progreso por región, sin premios repetidos al repetir ni al sincronizar',()=>{
 const g={niv:['A1','A2','B1'],rs:{}};
 assert.deepEqual(advanceSwiss(g,[1,0]),[]);
 for(let ci=0;ci<6;ci++){
  for(let i=0;i<6;i++){
   const earned=advanceSwiss(g,[ci,i]);
   assert.equal(g.rs[ci],i+1);
   assert.deepEqual(earned.map(o=>o.k),i<5?[]:ci===5?['sello','fichaCH']:['sello']);
   assert.deepEqual(advanceSwiss(g,[ci,i]),[]);
  }
  assert.equal(stamps(g),ci+1);
 }
 const other={g:{rs:{0:5,1:1}}};
 for(const [a,b] of [[other,{g}],[{g},other]])assert.deepEqual(mergeProgress(a,b).g.rs,g.rs);
});

test('cada itinerario usa las 40 entradas en partidas cortas y recupera los fallos',()=>{
 for(const e of stages){
  const words=deck(e);
  assert.equal(words.length,40);
  assert.equal(e.bloques.length,4);
  const seen=new Set();
  for(const [i,mode] of e.juegos.entries()){
   const pool=regionalRound(words,e.juegos,i);
   assert.equal(pool.length,i===0||i===5?10:8);
   if(i===0){pool.forEach(p=>seen.add(p.id));continue}
   const game={rs:[e.numero-1,i],pool,modo:i===5?'mezcla':mode,usadas:[]};
   for(const p of pool){
    const q=nextQuestion(game,bank,false);
    assert.equal(q.w.id,p.id,mode+' '+p.w);
    seen.add(q.w.id);
   }
  }
  assert.equal(seen.size,40);
  const progress=Object.fromEntries(words.slice(0,30).map(p=>[p.id,{c:3}]));
  assert.deepEqual(regionalRound(words,e.juegos,5,progress),words.slice(-10));
 }
});

test('solo se destaca la siguiente región si está abierta',()=>{
 const g={niv:[],rs:{}};
 const slots=()=>stages.map((_,i)=>stampStatus(g,i));
 assert.deepEqual(slots(),['next',...Array(5).fill('locked')]);
 g.rs[0]=6;g.niv=['A1','A2'];
 assert.deepEqual(slots(),['earned',...Array(5).fill('locked')]);
 g.niv.push('B1');
 for(let i=1;i<6;i++){
  g.rs[i]=5;
  assert.deepEqual(slots(),[...Array(i).fill('earned'),'next',...Array(5-i).fill('locked')]);
  g.rs[i]=6;
 }
 assert.deepEqual(slots(),Array(6).fill('earned'));
});

test('la pista de acceso desaparece al acabar Züri, incluso sin test',()=>{
 const g={niv:[],rs:{}};
 assert.equal(swissHint(g,false),'Haz el test de nivel: con B1 se abren al momento.');
 assert.equal(swissHint(g,true),'La primera ya puedes jugarla.');
 g.niv=['A1','A2'];g.rs[0]=5;
 assert.equal(swissHint(g,false),'La primera ya puedes jugarla.');
 g.rs[0]=6;
 assert.equal(swissHint(g,true),'');
 g.niv=[];
 assert.equal(swissHint(g,false),'');
});
