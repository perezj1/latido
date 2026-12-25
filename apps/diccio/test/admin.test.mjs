import test from 'node:test';
import assert from 'node:assert/strict';
import {dashboard,showAdminEntry,totals} from '../src/admin.js';
import {createPersistence} from '../src/progress.js';

const report={
  asOf:'2026-12-25T18:00:00Z',active:{1:2,7:4,30:8},
  days:Array.from({length:30},(_,i)=>({day:'2026-11-'+String(i+1).padStart(2,'0'),joined:i===29?2:1,active:2,answers:4,correct:3})),
  games:[],views:null,errors:null
};

test('El resumen incluye hoy y usa personas únicas por periodo',()=>{
  for(const span of [1,7,30]) assert.deepEqual(totals(report,span),{
    joined:span+1,active:report.active[span],answers:4*span,accuracy:'75 %'
  });
  assert.equal(totals({...report,days:[{answers:0,correct:0,joined:0}]},1).accuracy,'—');
});
test('El panel admite listas vacías y solo muestra palabras del catálogo',()=>{
  const state={span:7,words:'views',games:'solved'};
  assert.match(dashboard(report,new Map(),state),/Todavía no hay datos/);
  const html=dashboard({...report,views:[['privada',30],['See',10]]},
    new Map([['See',{w:'See',niv:'A1',es:'lago <ejemplo>'}]]),state);
  assert.match(html,/lago &lt;ejemplo&gt;/);
  assert.doesNotMatch(html,/privada|<ejemplo>/);
});
test('La entrada se oculta sin sesión o con otra cuenta',async()=>{
  assert.equal(await showAdminEntry(null),false);
  assert.equal(await showAdminEntry({email:'member@example.test',id:'member'}),false);
});
test('El tipo de ejercicio se guarda con cada respuesta nueva',()=>{
  const state={};
  const p=createPersistence({});
  p.configure({getState:()=>state});
  p.answer('See',true,'articulo');
  p.answer('See',false,'tarjetas');
  assert.deepEqual(Object.values(state._sync.events).map(e=>[e.word,e.ok,e.mode]),[['See',true,'articulo'],['See',false,'tarjetas']]);
});
