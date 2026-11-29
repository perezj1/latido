import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase,mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,C,call,profile} from './lib/suizamente-v2-test-db.mjs'
const {db,config}=await mejorasDatabase({wortli:true}),bank=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras
const api=async(actor,action,args={})=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');return mejoraCall(db,actor,'wortli/'+action,args)}
const enter=()=>api(A,'entrar',{clave:crypto.randomUUID()}),step=(p,action,args={})=>api(A,action,{id:p.id,version:p.version,clave:crypto.randomUUID(),...args})
const target=async p=>(await db.query('SELECT payload FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].payload
async function fixture(word){const p=await enter(),w=bank.find(w=>w.palabra===word);assert.ok(w);await db.query('UPDATE suizamente_private.wortli_partidas SET palabra=$2,payload=$3::jsonb WHERE id=$1',[p.id,w.id,JSON.stringify(w)]);return api(A,'ver',{id:p.id})}
const secretFree=p=>{for(const k of ['palabra','dato','payload','guardada'])assert.ok(!(k in p));assert.ok(!JSON.stringify(p).includes('wortli_'))}
try{
 for(const [id,name]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(name));await call(db,id,'bienvenida')}
 assert.equal(config.wortli.bolsa,10);assert.equal(config.wortli.monedasAlDiaMax,null);assert.equal((await enter()).explicacion,true)
 let p=await api(A,'empezar',{clave:crypto.randomUUID()});assert.equal(p.bolsa,10);secretFree(p);assert.equal((await enter()).id,p.id)
 await assert.rejects(()=>api(A,'libreta',{id:p.id,guardar:true}),/409:Termina/)
 p=await step(p,'rendir');assert.deepEqual(p.premio,{monedas:0,xp:2})
 p=await fixture('Gipfeli');assert.equal(p.costeCasilla,2)
 p=await step(p,'letra',{letra:'I'});assert.equal(p.bolsa,10);assert.equal(p.casillas.filter(x=>x==='I').length,2)
 const wrong={id:p.id,version:p.version,clave:crypto.randomUUID(),letra:'A'},once=await api(A,'letra',wrong),twice=await api(A,'letra',wrong)
 assert.equal(once.bolsa,9);assert.equal(once.coste,1);assert.deepEqual({...once,jugador:null},{...twice,jugador:null});p=once
 await assert.rejects(()=>step(p,'letra',{letra:'A'}),/409:/)
 p=await step(p,'casilla',{posicion:0});assert.equal(p.bolsa,7);assert.equal(p.coste,2)
 p=await step(p,'significado');assert.equal(p.bolsa,5);assert.ok(p.significado);assert.ok(!p.dato);await assert.rejects(()=>step(p,'significado'),/409:/)
 p=await step(p,'resolver',{palabra:'noesesa'});assert.equal(p.bolsa,3);assert.equal(p.coste,2)
 const end={id:p.id,version:p.version,clave:crypto.randomUUID(),palabra:' g i p f e l i '};p=await api(A,'resolver',end);assert.equal(p.estado,'resuelta');assert.deepEqual(p.premio,{monedas:3,xp:5});assert.equal(p.guardada,false)
 const ledgerBefore=(await db.query("SELECT * FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli' ORDER BY ref")).rows
 await api(A,'resolver',end);await assert.rejects(()=>step(p,'letra',{letra:'X'}),/409:/)
 await assert.rejects(()=>api(B,'libreta',{id:p.id,guardar:true}),/404:/)
 await assert.rejects(()=>api(A,'libreta',{id:p.id,guardar:'true'}),/400:/)
 assert.equal((await api(A,'libreta',{id:p.id,guardar:true,palabra:'falsa',dato:'falso'})).guardada,true)
 await api(A,'libreta',{id:p.id,guardar:true});assert.equal((await api(A,'ver',{id:p.id})).guardada,true)
 let notes=await call(db,A,'libreta');assert.equal(notes.datos.length,1);const saved=notes.datos[0]
 assert.equal(saved.tema,'idioma');assert.equal(saved.palabra,'Gipfeli');assert.equal(saved.significado,'cruasán');assert.ok(saved.dato.includes('Gipfeli · cruasán.'));assert.ok(!saved.dato.includes('falso'))
 assert.equal((await call(db,B,'libreta')).datos.length,0)
 await api(A,'libreta',{id:p.id,guardar:false});assert.equal((await call(db,A,'libreta')).datos.length,0)
 await api(A,'libreta',{id:p.id,guardar:true});await call(db,A,'guardar_dato',{preguntaId:saved.id,guardar:false});assert.equal((await api(A,'ver',{id:p.id})).guardada,false,'Existing notebook controls can remove the word')
 assert.deepEqual((await db.query("SELECT * FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli' ORDER BY ref")).rows,ledgerBefore,'Saving/removing never pays or charges')
 p=await fixture('Velo');assert.equal(p.costeCasilla,3);p=await step(p,'casilla',{posicion:0});assert.equal(p.bolsa,7);await step(p,'rendir')
 p=await fixture('Chuchichäschtli');assert.equal(p.costeCasilla,1);p=await step(p,'resolver',{palabra:'Chuchichaschtli'});assert.equal(p.bolsa,8);p=await step(p,'letra',{letra:'Ä'});assert.equal(p.bolsa,8);p=await step(p,'casilla',{posicion:0});assert.equal(p.bolsa,7);await step(p,'rendir')
 p=await fixture('Velo');await db.query('UPDATE suizamente_private.wortli_partidas SET bote=1 WHERE id=$1',[p.id]);p=await api(A,'ver',{id:p.id});p=await step(p,'casilla',{posicion:0});assert.equal(p.estado,'sin_bote');assert.equal(p.bolsa,0);assert.equal(p.coste,1,'Only coins actually in the bag can fly out');assert.deepEqual(p.premio,{monedas:0,xp:2})
 const unique=new Set();for(let i=0;i<10;i++){p=await enter();const w=await target(p);assert.ok(!unique.has(w.id));unique.add(w.id);p=await step(p,'resolver',{palabra:w.palabra});assert.deepEqual(p.premio,{monedas:10,xp:5})}
 // Fill the rest of this cycle locally, leaving two approved unseen words to verify exhaustion.
 const cycle=(await db.query('SELECT max(ciclo) n FROM suizamente_private.wortli_partidas WHERE persona=$1',[A])).rows[0].n
 const unseen=(await db.query('SELECT b.id FROM suizamente_private.wortli_palabras b WHERE NOT EXISTS(SELECT 1 FROM suizamente_private.wortli_partidas p WHERE p.persona=$1 AND p.ciclo=$2 AND p.palabra=b.id) ORDER BY id',[A,cycle])).rows
 const last=unseen.slice(-2).map(w=>w.id)
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,estado,bote) SELECT $1,gen_random_uuid(),b.id,$2,b.payload,$3::jsonb,'rendida',0 FROM suizamente_private.wortli_palabras b WHERE b.id<>ALL($4::text[]) AND NOT EXISTS(SELECT 1 FROM suizamente_private.wortli_partidas p WHERE p.persona=$1 AND p.ciclo=$2 AND p.palabra=b.id)",[A,cycle,JSON.stringify(config.wortli),last])
 for(let i=0;i<2;i++){p=await enter();const w=await target(p);assert.ok(last.includes(w.id));last.splice(last.indexOf(w.id),1);await step(p,'rendir')}
 p=await enter();assert.equal((await db.query('SELECT ciclo n FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].n,cycle+1);await step(p,'rendir')
 // The existing notebook capacity applies to word notes as well.
 const limit=(await db.query("SELECT (suizamente_private.v2_config()#>>'{comunidad,libretaMax}')::int n")).rows[0].n
 await db.query("INSERT INTO suizamente_private.suizamente_libreta(jugador_id,pregunta_id,contenido) SELECT $1,'fixture:'||n,'{}'::jsonb FROM generate_series(1,$2) n",[A,limit])
 p=await enter();p=await step(p,'resolver',{palabra:(await target(p)).palabra});await assert.rejects(()=>api(A,'libreta',{id:p.id,guardar:true}),/409:Tu libreta/)
 await db.query("DELETE FROM suizamente_private.suizamente_libreta WHERE jugador_id=$1 AND pregunta_id='fixture:1'",[A]);await api(A,'libreta',{id:p.id,guardar:true});await api(A,'libreta',{id:p.id,guardar:true})
 // Both published engines retain their own snapshots when the bag release is installed.
 await call(db,C,'guardar_jugador',profile('Caro'));await call(db,C,'bienvenida')
 for(const oldVersion of ['v50','v52']){
  const oldRules={...config.wortli,fallo:10,significado:20,resolverMal:15};delete oldRules.bolsa
  if(oldVersion==='v50'){for(const k of ['puntos','puntosPorMoneda','xpPerdida','monedasAlDiaMax'])delete oldRules[k];oldRules.xp=10}
  await db.query("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli}',$1::jsonb)",[JSON.stringify(oldRules)])
  let old=await api(C,'empezar',{clave:crypto.randomUUID()});const word=(await target(old)).palabra
  await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
  if(oldVersion==='v52'){old=await api(C,'significado',{id:old.id.toUpperCase(),version:old.version,clave:crypto.randomUUID()});assert.equal(old.bote,80)}
  old=await api(C,'resolver',{id:old.id.toUpperCase(),version:old.version,clave:crypto.randomUUID(),palabra:word})
  assert.deepEqual(old.premio,oldVersion==='v50'?{monedas:100,xp:10}:{monedas:8,xp:5});assert.ok(!('bolsa'in old.reglas))
 }
 const snapshot=(await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY id')).rows,version=(await db.query('SELECT economia_version v FROM suizamente_private.suizamente_configuracion')).rows[0].v
 await db.exec(await readFile('supabase/suizamente_v54_wortli_bolsa_libreta.sql','utf8'));assert.deepEqual((await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY id')).rows,snapshot);assert.equal((await db.query('SELECT economia_version v FROM suizamente_private.suizamente_configuracion')).rows[0].v,version)
 console.log('PASS: ten-coin bag, free hits, exact hint/miss costs, umlauts, empty/surrender XP, ten rewards, no repeats through cycle exhaustion, late/retry safety, private words, own finished notes only, save/remove and capacity, idempotent migration')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db.close()}
