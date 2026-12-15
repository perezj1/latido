import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {performance} from 'node:perf_hooks'
import {database,call,arranqueCall,entradaCall,profile,step,A,B} from './lib/suizamente-v2-test-db.mjs'
const db=await database({emparejamiento:true})
try{
 const configBefore=await call(db,null,'config')
 const base=(await db.query("SELECT pg_get_functiondef('suizamente_private.v10_config_base()'::regprocedure) definition")).rows[0].definition
 await db.exec(`ALTER FUNCTION suizamente_private.v10_config_base() RENAME TO fixture_config_base;
  CREATE FUNCTION suizamente_private.v10_config_base() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
  BEGIN PERFORM set_config('test.config_calls',(coalesce(nullif(current_setting('test.config_calls',true),''),'0')::integer+1)::text,false);
  RETURN suizamente_private.fixture_config_base();END $$;`)
 await db.exec("SELECT set_config('test.config_calls','0',false); SELECT suizamente_private.v7_config_publica()")
 const before=Number((await db.query("SELECT current_setting('test.config_calls') n")).rows[0].n)
 const migration=await readFile('supabase/suizamente_v65_inicio_agrupado.sql','utf8')
 await db.exec(migration);await db.exec(migration)
 await db.exec("SELECT set_config('test.config_calls','0',false); SELECT suizamente_private.v7_config_publica()")
 const after=Number((await db.query("SELECT current_setting('test.config_calls') n")).rows[0].n)
 assert.equal(after,1);assert.ok(before>after,'Public config no longer evaluates the entire config for every field')
 await db.exec(base)
 assert.deepEqual(await call(db,null,'config'),configBefore,'Exact public configuration, including versions and rules')
 await call(db,A,'guardar_jugador',profile('Alex'));await call(db,A,'bienvenida')
 const stats=await readFile('supabase/suizamente_v66_estadisticas_rapidas.sql','utf8');await db.exec(stats);await db.exec(stats)
 const entryMigration=await readFile('supabase/suizamente_v68_entrada_ligera.sql','utf8');await db.exec(entryMigration);await db.exec(entryMigration)
 const maintenance=await readFile('supabase/suizamente_v67_mantenimiento_tablas.sql','utf8');await db.exec(maintenance);await db.exec(maintenance)
 for(const actor of [A,B]){
  const comparison=(await db.query('SELECT suizamente_private.v3_avances($1) current,suizamente_private.v66_avances_anterior($1) previous',[actor])).rows[0]
  assert.deepEqual(comparison.current,comparison.previous,'Achievement progress is unchanged')
 }
 const expected={}
 for(const action of ['partidas','misiones','liga','dia','tienda'])expected[action]=await call(db,A,action)
 const ledgerBefore=(await db.query('SELECT count(*) n FROM suizamente_private.suizamente_movimientos')).rows[0].n
 const entry=await entradaCall(db,A),previous=await call(db,A,'jugador')
 assert.deepEqual(stable(entry.jugador),stable(previous.jugador),'The lightweight shell shows the same saved player')
 assert.deepEqual(entry.mapa,previous.mapa,'The lightweight map uses the same serializer')
 const start=performance.now(),data=await arranqueCall(db,A),ms=Math.round(performance.now()-start)
 assert.equal(data.jugador.jugador_id,A)
 function stable(value){
  if(Array.isArray(value))return value.map(stable)
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>!['servidorAhora','actualizado_en','ultimo_visto_en','online'].includes(key)).map(([key,item])=>[key,stable(item)]))
  if(typeof value==='string'&&/^\d{4}-\d\d-\d\dT/.test(value))return '<timestamp>'
  return value
 }
 for(const [action,value] of Object.entries(expected))assert.deepEqual(stable(data.lecturas[action]),stable(value),action+' preserves the existing authorized response')
 assert.equal((await db.query('SELECT count(*) n FROM suizamente_private.suizamente_movimientos')).rows[0].n,ledgerBefore,'One-time rewards remain idempotent')
 assert.equal((await arranqueCall(db,B)).jugador,null,'A new account still reaches profile creation')
 await call(db,B,'guardar_jugador',profile('Lu'))
 const match=await call(db,A,'crear_partida',{rival:B});await step(db,A,match,true,'idioma')
 await db.query("UPDATE suizamente_private.suizamente_partida_preguntas SET acierto=true,omitida=false,categoria='idioma' WHERE jugador_id=$1",[A])
 await db.query("INSERT INTO suizamente_private.suizamente_movimientos(jugador_id,motivo,ref,detalle) VALUES($1,'coleccion','stats-fixture','{}'),($1,'asalto_recibido','stats-fixture','{\"escudo\":true}')",[A])
 const rich=(await db.query('SELECT suizamente_private.v3_avances($1) current,suizamente_private.v66_avances_anterior($1) previous',[A])).rows[0]
 assert.deepEqual(rich.current,rich.previous,'Played questions, matches, collections and shields preserve progress')
 assert.ok(rich.current.poliglota>0);assert.ok(rich.current.llegada>0);assert.ok(rich.current.coleccionista>0);assert.ok(rich.current.muralla>0)
 await assert.rejects(arranqueCall(db,null),e=>e.code==='42501')
 await assert.rejects(entradaCall(db,null),e=>e.code==='42501')
 await db.query('UPDATE public.profiles SET banned=true WHERE id=$1',[A])
 await assert.rejects(arranqueCall(db,A),/403/)
 await assert.rejects(entradaCall(db,A),/403/)
 console.log(JSON.stringify({configEvaluationsBefore:before,configEvaluationsAfter:after,bootstrapMs:ms,exactConfig:true,homeParity:true,noDoubleReward:true,accountAndBanChecks:true,repeatMigration:true}))
}catch(error){console.error(error.message,error.detail||'',error.where||'');process.exitCode=1}finally{await db.close()}
