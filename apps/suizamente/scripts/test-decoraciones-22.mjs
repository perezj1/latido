import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase,mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,call,profile} from './lib/suizamente-v2-test-db.mjs'
import {qualifyDecorations} from './lib/decoraciones22-test.mjs'
const {db,config}=await mejorasDatabase(true),api=(a,args={})=>mejoraCall(db,A,'decorar/'+a,args)
try{
 for(const [id,n]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(n));await call(db,id,'bienvenida')}
 let d=await api('inicio');assert.equal(d.tipos.length,22);assert.equal(d.tipos.filter(t=>t.tuya).length,0)
 await qualifyDecorations(db,A,B);d=await api('inicio')
 const newIds=JSON.parse(await readFile('server/suizamente/data/decoraciones.json','utf8')).tipos.slice(8).map(t=>t.id)
 for(const id of newIds)assert.equal(d.tipos.find(t=>t.id===id)?.tuya,true,id+' unlocks from real counters')
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado')",[A,B])
 const friend=await mejoraCall(db,B,'decorar/visitar',{amigo:A});assert.equal(friend.totalDecoraciones,22);assert.equal(friend.tuSuiza.totalDecoraciones,22);assert.equal(friend.conseguidas,d.tipos.filter(t=>t.tuya).length)
 const before=(await db.query("SELECT * FROM suizamente_private.suizamente_movimientos WHERE motivo='decoracion' ORDER BY ref")).rows
 await api('inicio');assert.deepEqual((await db.query("SELECT * FROM suizamente_private.suizamente_movimientos WHERE motivo='decoracion' ORDER BY ref")).rows,before)
 const pending=d.tipos.filter(t=>t.momentoPendiente).map(t=>t.id),claim=await api('momento',{decoraciones:pending});assert.equal(claim.decoraciones.length,pending.length);assert.equal((await api('momento',{decoraciones:pending})).mostrar,false)
 for(const id of ['cisnes','velero','parapente']){
  const item=d.tipos.find(t=>t.id===id),slot=d.huecos.find(h=>h.canton==='ZH'&&h.tipo===item.hueco),wrong=d.huecos.find(h=>h.canton==='ZH'&&h.tipo==='tierra')
  await api('poner',{decoracion:id,hueco:slot.id,vuelta:1});await assert.rejects(()=>api('poner',{decoracion:id,hueco:wrong.id,vuelta:1}),/SZV2:400:/);await api('quitar',{decoracion:id})
 }
 const owned=(await db.query('SELECT * FROM suizamente_private.persona_decoraciones ORDER BY decoracion')).rows
 // Additive migration/catalog may be applied again without moving or re-awarding anything.
 await db.exec(await readFile('supabase/suizamente_v47_decoraciones_22.sql','utf8'));await db.exec(await readFile('supabase/suizamente_v48_decoraciones_catalogo.sql','utf8'));await db.exec(await readFile('supabase/suizamente_v48_decoraciones_catalogo.sql','utf8'))
 assert.deepEqual((await db.query('SELECT * FROM suizamente_private.persona_decoraciones ORDER BY decoracion')).rows,owned)
 for(const feature of ['minuto','espejo','misterio'])config[feature].activo=false
 await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
 d=await api('inicio');assert.equal(d.tipos.length,19);assert.equal(d.tipos.some(t=>['buho','fuente','parapente'].includes(t.id)),false)
 await assert.rejects(()=>api('poner',{decoracion:'parapente',hueco:'ZH-a1',vuelta:1}),/SZV2:403:/)
 await qualifyDecorations(db,B,A);await mejoraCall(db,B,'decorar/inicio')
 assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.persona_decoraciones WHERE persona=$1 AND decoracion IN('buho','fuente','parapente')",[B])).rows[0].n,0,'Disabled source modes cannot unlock new ownership even with qualifying history')
 config.decorar.activo=false;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)]);await assert.rejects(()=>api('inicio'),/SZV2:404:/)
 // Inclusive cross-month event range; activity dates are Zurich calendar days.
 const event=JSON.parse(await readFile('server/suizamente/data/decoraciones.json','utf8')).tipos.find(t=>t.id==='hoguera')
 for(const [date,expected]of [['2026-07-30',0],['2026-07-31',1],['2026-08-01',1],['2026-08-02',1],['2026-08-03',0]]){
  await db.query('DELETE FROM suizamente_private.suizamente_actividad_dias WHERE jugador_id=$1',[B]);await db.query('INSERT INTO suizamente_private.suizamente_actividad_dias(jugador_id,fecha) VALUES($1,$2)',[B,date]);assert.equal((await db.query("SELECT suizamente_private.mej_decorar_progreso($1,$2::jsonb,'{}') n",[B,JSON.stringify(event)])).rows[0].n,expected)
 }
 console.log('PASS: 14 new counters, existing data preserved, once-only grouped claim, water/air rules, inactive improvement gates, inclusive July/August event dates, repeat migrations and feature off')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db.close()}
