import test from 'node:test';
import assert from 'node:assert/strict';
import {wordState,correctDays,adaptLevel,examGoal,mergeRewards} from '../src/rewards.js';
test('estados y fallo tras dominar',()=>{
 const w={};
 assert.equal(wordState(w),'nueva');w.v=1;assert.equal(wordState(w),'vista');
 w.ok=1;assert.equal(wordState(w),'aprendiendo');w.c=3;assert.equal(wordState(w),'sabes');
 w.d=correctDays([1,2,3],[3,4,5,6]);assert.deepEqual(w.d,[2,3,4,5,6]);
 assert.equal(wordState(w),'dominada');w.c=0;assert.equal(wordState(w),'aprendiendo');
});
test('nivel efectivo y examen',()=>{
 assert.equal(adaptLevel('A0'),'A1');assert.equal(adaptLevel('A2'),'B1');
 assert.equal(adaptLevel('A2',{niv:['B1']}),'B2');assert.equal(adaptLevel('C1',{niv:['A1']}),'C2');
 assert.equal(examGoal(10),8);assert.equal(examGoal(11),9);
});
test('unión de logros entre dispositivos',()=>{
 const g=mergeRewards({med:{a:'2026-02-03'},mis:{b:3},niv:['A1']},{med:{a:'2026-02-02'},mis:{b:1},niv:['A2']});
 assert.deepEqual(g.niv,['A1','A2']);assert.equal(g.med.a,'2026-02-02');assert.equal(g.mis.b,3);
});

import {unlocked} from '../src/rewards.js';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync('src/data/progreso.json','utf8'));
for(const n of [0,3,8])test('fondos con '+n+' postales',()=>{
 const free=id=>unlocked(id,data.ruta,i=>i<n);
 for(const id of ['suave','oscuro','foto'])assert.ok(free(id));
 data.ruta.lugares.forEach((l,i)=>assert.equal(free(l.fondo),i<n));
 assert.equal(free('valle'),n===8);
 assert.ok(unlocked('valle',data.ruta,i=>i<n,'valle'));
});

import {earnMedals} from '../src/rewards.js';
const examples={
 chuchi:[{rs:{0:6,1:6,2:6,3:6,4:6,5:6}}],
 erste:[{partidas:1}],grueezi:[{},{swiss:5}],puenktlich:[{manana:[1,2,3,4,5,6,7]}],
 gipfel:[{gipfel:1}],zug:[{alea:10}],papeles:[{},{documents:4,knownDocuments:4}],
 ausdauer:[{},{streak:7}],hundert:[{},{known:100}],blitz:[{},{record:15}],
 fehlerlos:[{cero:1}],wanderer:[{},{cards:4}],mision:[{mis:{piso:3}}],sammler:[{},{cards:8}]
};
for(const m of data.medallas)test('medalla única · '+m.nombre,()=>{
 const [values,stats={}]=examples[m.id],g={med:{},mis:{}};
 assert.deepEqual(earnMedals(g,{},'ayer'),[]);
 Object.assign(g,values);
 assert.ok(earnMedals(g,stats,'hoy').includes(m.id));
 assert.deepEqual(earnMedals(g,stats,'mañana'),[]);
 assert.equal(g.med[m.id],'hoy');
});

import {weeklyTopic,isoWeek,situationWords,optionCount} from '../src/rewards.js';
test('tema estable en la semana ISO, del nivel y pendiente',()=>{
 const g={mis:{medico:3}},key=isoWeek(new Date(2026,11,31));
 assert.equal(key,isoWeek(new Date(2027,0,1)));
 const id=weeklyTopic(data.situaciones,'A1',g,key);
 assert.ok(['super','tren'].includes(id));g.week={id,key};g.mis[id]=3;
 assert.equal(weeklyTopic(data.situaciones,'A2',g,key),id);
 assert.notEqual(weeklyTopic(data.situaciones,'A1',g,'2027-01'),id);
});
test('las ocho situaciones tienen suficientes palabras ordenadas y seis momentos',()=>{
 const ids=JSON.parse(readFileSync('src/data/situation-ids.json','utf8'));
 const catalog=JSON.parse(readFileSync('src/data/palabras.json','utf8')).palabras;
 for(const x of data.situaciones){
  const words=x.palabras.map(i=>({niv:catalog.find(p=>p.id===ids[i]).nivel}));
  const easy=situationWords(words,'A1').map(p=>p.niv);
  assert.deepEqual(easy,[...easy].sort());assert.ok(easy.length>=8);
  assert.equal(x.frases.length,6);
 }
 assert.equal(optionCount('A1'),2);assert.equal(optionCount('A2'),3);
});

import {mergeProgress} from '../src/progress.js';
test('se conservan los últimos cinco días acertados y el avance de los dos dispositivos',()=>{
 const progress=mergeProgress({w:{See:{d:[1,2,3]}},g:{mis:{tren:1},med:{zug:'2026-02-01'}}},
  {w:{See:{d:[2,4,5,6]}},g:{mis:{piso:2},med:{zug:'2026-01-01'}}});
 assert.deepEqual(progress.w.See.d,[2,3,4,5,6]);
 assert.deepEqual(progress.g.mis,{tren:1,piso:2});
 assert.equal(progress.g.med.zug,'2026-01-01');
});
