import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import { migrateNotifications, notificationSettings, notificationTimes, chooseNotification } from '../src/notifications.js';
import { comparison, correctCount, obtenerReparto, recordCorrect } from '../src/comparison.js';
import { mergeProgress } from '../src/progress.js';
import { nextQuestion, modes } from '../src/game-rules.js';

test('1–5 palabras, redondeo, intervalos cortos y Desde = Hasta',()=>{
 const expected=[
  ['09:00'],['09:00','21:00'],['09:00','15:00','21:00'],
  ['09:00','13:00','17:00','21:00'],['09:00','12:00','15:00','18:00','21:00']
 ];
 expected.forEach((times,i)=>assert.deepEqual(notificationTimes({pal:i+1}),times));
 assert.deepEqual(notificationTimes({hasta:'09:20',pal:4}),['09:00','09:05','09:15','09:20']);
 assert.deepEqual(notificationTimes({desde:'14:07',hasta:'14:07'}),Array(3).fill('14:07'));
 assert.deepEqual(notificationTimes({desde:'23:58',hasta:'23:59',pal:2}),['23:59','23:59']);
 assert.deepEqual(notificationTimes({npal:false}),[]);
});

test('perfil y bienvenida antiguos conservan la racha y limitan las palabras',()=>{
 const old={on:false,hora:'17:45',dias:[3,6]};
 const state=migrateNotifications({perfil:{aviso:old},_onboarding:{d:{aviso:{pal:100}}}});
 assert.deepEqual(state.perfil.aviso,{...old,npal:true,pal:3,desde:'09:00',hasta:'21:00',que:'mix'});
 assert.equal(state._onboarding.d.aviso.pal,5);
 assert.equal(mergeProgress({perfil:{aviso:{pal:-2}}}).perfil.aviso.pal,1);
 for(const pal of [0,1.5,'9',null,NaN,Infinity,100,-5]){
  const n=notificationSettings({pal}).pal;
  assert.ok(Number.isInteger(n)&&n>=1&&n<=5);
 }
});

test('recargar no recupera un borrador de bienvenida antiguo',()=>{
 const draft=(pal,time)=>({_onboarding:{i:11,d:{aviso:{pal}}},_sync:{clocks:{_onboarding:time}}});
 assert.equal(mergeProgress(draft(3,1),draft(5,2))._onboarding.d.aviso.pal,5);
 assert.equal(mergeProgress({onb:1,_sync:{clocks:{_onboarding:3}}},draft(5,2))._onboarding,undefined);
});

test('palabras de tus temas, nuevas, repaso, alternativa y suizo desactivado',()=>{
 const words=['suizo','otro','casa','casa','casa'].map((cat,id)=>({id,cat,niv:id===4?'B2':'A1'}));
 const state={perfil:{temas:['suizo','casa'],suizo:'no',nivel:'A1'},w:{2:{v:1,ko:1},3:{v:0}}};
 const pick=(que,id)=>chooseNotification(words,{...state,perfil:{...state.perfil,aviso:{que}}},id,()=>0).id;
 assert.equal(pick('nuevas'),3);
 assert.equal(pick('repaso'),2);
 assert.equal(pick('mix',2),3);
 state.w[2].ko=0;
 assert.equal(pick('repaso'),2);
 state.w[3].v=1;state.w[4]={v:1};
 assert.equal(pick('nuevas'),2);
 state.seguir=['otro'];
 assert.equal(pick('mix'),1);
});

test('Aleatorio registra el modo de la pregunta y cada palabra cuenta una sola vez',()=>{
 const pool=['Haus','Bus','Tag'].map((w,id)=>({id,w,es:String(id),tipo:'der'}));
 const q=nextQuestion({pool,modo:'mezcla',usadas:[]},pool,true,()=>.99);
 assert.ok(modes.includes(q.modo));
 const word={ok:2};
 recordCorrect(word,q);recordCorrect(word,q);
 assert.deepEqual(word.am,{[q.modo]:1});
 const w={new:word,old:{ok:3},error:{ko:1}};
 assert.equal(correctCount(w),2);
 assert.equal(correctCount(w,q.modo),1);
 assert.equal(correctCount(w,'mezcla'),0);
});

test('dos dispositivos conservan los aciertos de todos los juegos',()=>{
 const state=modo=>({w:{id:{ok:1,am:{[modo]:1}}}});
 const merged=mergeProgress(state('plural'),state('dice'));
 assert.deepEqual(merged.w.id.am,{plural:1,dice:1});
 assert.equal(correctCount(merged.w),1);
 assert.deepEqual(mergeProgress(merged,state('plural')).w,merged.w);
});

test('percentil interpolado por barras, media y privacidad del reparto',()=>{
 const data={personas:200,maximo:200,barras:Array(20).fill(10)};
 assert.equal(obtenerReparto('todos'),null);
 assert.equal(comparison(1,null),null);
 assert.equal(comparison(20,{...data,personas:49}),null);
 assert.equal(comparison(20,{...data,barras:[100]}),null);
 assert.equal(comparison(20,{...data,barras:Array(20).fill(0)}),null);
 assert.equal(comparison(22,data).percent,11);
 assert.equal(comparison(22,data).bin,2);
 assert.equal(comparison(0,data).percent,0);
 assert.equal(comparison(200,data).percent,100);
 assert.equal(comparison(0,data).mean,100);
 assert.equal(comparison(0,{...data,media:43}).mean,43);
});

import {dueAlerts} from '../src/daily-alerts.js';
test('avisos locales por turno, nivel, significado y límite entre recargas',()=>{
 const words=Array.from({length:8},(_,i)=>({id:'w'+i,niv:i<6?'C1':'B2',w:'Termin'+i,tipo:'der',es:'cita',ej:'ejemplo'}));
 const aviso={on:false,pal:5,desde:'09:00',hasta:'21:00'},state={perfil:{nivel:'C1',aviso}},sent={};
 for(const hour of [9,12,15,18,21]){
  const now=new Date(2026,11,14,hour),due=()=>dueAlerts(words,state,now,'2026-12-14',sent);
  const [alert]=due();assert.match(alert.title,/^Termin[0-5]$/);assert.equal(alert.body,'cita');
  sent[alert.slot]=alert.id;assert.deepEqual(due(),[]);
 }
 assert.equal(new Set(Object.values(sent)).size,5);
 aviso.npal=false;aviso.on=true;aviso.dias=[0];
 const reminder=()=>dueAlerts(words,state,new Date(2026,11,14,19),'2026-12-14',sent);
 assert.equal(reminder()[0].slot,'reminder');state.dias=['2026-12-14'];assert.deepEqual(reminder(),[]);
});

test('el aviso y la vista previa usan el curso siguiente al mejor color',()=>{
 const state={perfil:{nivel:'A1',aviso:{pal:3,desde:'09:00',hasta:'21:00'}},g:{niv:['A1','A2']},seguir:['casa']};
 const words=[{id:1,niv:'A2',cat:'casa'},{id:2,niv:'B1',cat:'viajes'}];
 assert.equal(chooseNotification(words,state).id,2);
 assert.equal(dueAlerts(words,state,new Date(2026,11,14,9),'2026-12-14',{})[0].id,2);
});

test('el icono de los avisos coincide con la marca suiza de la tarjeta',()=>{
 const day='2026-12-14',now=new Date(2026,11,14,9);
 const state={perfil:{nivel:'A0',aviso:{pal:3,desde:'09:00',hasta:'21:00'}}};
 for(const [word,swiss] of [
  [{cat:'suizo'},true],[{cat:'helvetismos'},true],[{cat:'comida',alt:'DE:Karotte'},true],
  [{cat:'comida',swiss:true},true],[{cat:'comida',enAlemania:'Karotte'},true],[{cat:'comida'},false]
 ]){
  const [alert]=dueAlerts([{id:'example',w:'Test',es:'prueba',niv:'A1',...word}],state,now,day,{});
  assert.equal(alert.icon,swiss?'/marca/icon-ch-192.png':'/marca/icon-192.png');
  assert.equal(alert.title,'Test');
  assert.equal(alert.body,'prueba');
 }
});

test('el service worker conserva el logo normal en recordatorios y avisos antiguos',async()=>{
 const handlers={},seen=[];
 const self={addEventListener:(name,fn)=>{handlers[name]=fn},registration:{
  showNotification:async(title,options)=>seen.push(options.icon)
 }};
 runInNewContext(readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'),{self});
 const standard='/marca/icon-192.png',swiss='/marca/icon-ch-192.png';
 for(const icon of [swiss,standard,undefined,'https://example.com/img.png']){
  await handlers.push({data:{json:()=>({title:'Diccio',body:'Prueba',icon})},waitUntil:p=>p});
 }
 assert.deepEqual(seen,[swiss,standard,standard,standard]);
});
