// Real concurrent PostgreSQL, disposable local accounts; no remote credentials.
// Optional local tools: npm install --prefix output/pg-incidente --no-save embedded-postgres@17.6.0-beta.15 pg
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import childProcess from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {database,A,B,C,profile} from './lib/suizamente-v2-test-db.mjs'
const originalSpawn=childProcess.spawn;childProcess.spawn=(cmd,args,options)=>originalSpawn(cmd,args,{...options,windowsHide:true});syncBuiltinESMExports()
const modules=resolve(process.env.SUIZAMENTE_NATIVE_MODULES||'output/pg-incidente/node_modules')
const {default:EmbeddedPostgres}=await import(pathToFileURL(modules+'/embedded-postgres/dist/index.js'))
const {default:pg}=await import(pathToFileURL(modules+'/pg/lib/index.js'))
const port=15483,password=crypto.randomUUID(),logs=[],server=new EmbeddedPostgres({databaseDir:resolve('output/pg-incidente-db-'+Date.now()),port,user:'postgres',password,persistent:true,initdbFlags:['--encoding=UTF8','--locale=C'],postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:m=>logs.push(String(m))})
let pool,held,weekly
try{
 await server.initialise();await server.start();pool=new pg.Pool({host:'127.0.0.1',port,user:'postgres',password,database:'postgres',max:12})
 const db={query:(s,v)=>pool.query(s,v),exec:s=>pool.query(s),close:async()=>{}}
 await db.exec('CREATE EXTENSION IF NOT EXISTS pg_trgm');await database({emparejamiento:true,engine:db})
 for(const name of ['27_mejoras_base','28_minuto','29_espejo','30_misterio','31_decorar','32_un_toque','33_mejoras_datos','34_huecos','35_negocios','36_negocios_datos','39_inicio_rapido','41_lecturas_rapidas','42_decoraciones_nivel_cero','44_negocios_gratis','47_decoraciones_22','48_decoraciones_catalogo','49_avisos_consentimiento','50_wortli','51_wortli_datos','52_wortli_puntos','53_wortli_activar_300','54_wortli_bolsa_libreta','55_modos','56_modos_datos','57_masmenos_cambio_tema','58_nueva_partida','59_retoques_inicio','60_misiones_modos','61_retos_permanentes','62_seguir_jugando'])await db.exec(await readFile('supabase/suizamente_v'+name+'.sql','utf8'))
 await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(jsonb_set(mejoras,'{wortli,activo}','true'),'{decorar,activo}','true')")
 const withActor=async(actor,work,timeout='8s')=>{const c=await pool.connect();try{await c.query('BEGIN');await c.query("SELECT set_config('statement_timeout',$1,true),set_config('test.uid',$2,true)",[timeout,actor]);await c.query('SET LOCAL ROLE authenticated');const result=await work(c);await c.query('COMMIT');return result}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
 const api=(actor,action,args={})=>withActor(actor,async c=>(await c.query('SELECT public.suizamente_v2($1,$2::jsonb,NULL,NULL) result',[action,JSON.stringify(args)])).rows[0].result)
 const improvement=(actor,action,args={},timeout)=>withActor(actor,async c=>(await c.query('SELECT public.suizamente_mejoras($1,$2::jsonb,NULL,NULL) result',[action,JSON.stringify(args)])).rows[0].result,timeout)
 for(const [id,name]of [[A,'Alex'],[B,'Lu'],[C,'Caro']]){await api(id,'guardar_jugador',profile(name));await api(id,'bienvenida')}
 await db.exec('DELETE FROM suizamente_private.suizamente_limites')
 held=await pool.connect()
 const holdWord=async()=>{await held.query('BEGIN');await held.query("SELECT set_config('test.uid',$1,true)",[A]);await held.query('SET LOCAL ROLE authenticated');await held.query("SELECT public.suizamente_mejoras('wortli/entrar',$1::jsonb,NULL,NULL)",[JSON.stringify({clave:crypto.randomUUID()})])}
 await holdWord();await assert.rejects(improvement(B,'decorar/inicio',{},'400ms'),e=>e.code==='57014');await held.query('ROLLBACK')
 const migration=await readFile('supabase/suizamente_v63_carga_y_bloqueos.sql','utf8');await db.exec(migration);await db.exec(migration)
 await holdWord();const start=performance.now();const ownOther=await improvement(B,'decorar/inicio',{},'3s');const differentAccountMs=performance.now()-start;assert.ok(ownOther.tipos)
 await assert.rejects(improvement(A,'wortli/entrar',{clave:crypto.randomUUID()},'350ms'),e=>e.code==='57014');await held.query('ROLLBACK');held.release();held=null
 const before=(await db.query('SELECT jugador_id,articulo,cantidad,ctid::text version FROM suizamente_private.suizamente_inventario ORDER BY 1,2')).rows
 for(let n=0;n<4;n++)await db.query('SELECT suizamente_private.v3_sincronizar($1)',[A])
 assert.deepEqual((await db.query('SELECT jugador_id,articulo,cantidad,ctid::text version FROM suizamente_private.suizamente_inventario ORDER BY 1,2')).rows,before,'Unchanged stock is never rewritten')
 const original=before.find(r=>r.jugador_id===A);await db.query('UPDATE suizamente_private.suizamente_inventario SET cantidad=cantidad+9 WHERE jugador_id=$1 AND articulo=$2',[A,original.articulo]);await db.query('SELECT suizamente_private.v3_sincronizar($1)',[A]);assert.equal((await db.query('SELECT cantidad FROM suizamente_private.suizamente_inventario WHERE jugador_id=$1 AND articulo=$2',[A,original.articulo])).rows[0].cantidad,original.cantidad)
 await db.exec('DELETE FROM suizamente_private.suizamente_limites');const key=crypto.randomUUID(),coins=(await api(A,'jugador')).jugador.monedas
 await Promise.all([api(A,'comprar',{articulo:'quita',clave:key}),api(A,'comprar',{articulo:'quita',clave:key})]);const conf=await api(A,'config');assert.equal(coins-(await api(A,'jugador')).jugador.monedas,conf.comodines.find(c=>c.id==='quita').precio)
 assert.equal(Number((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE jugador_id=$1 AND motivo='compra' AND ref=$2",[A,key])).rows[0].n),1)
 // A burst of real transactions from separate accounts, with the pool imposing
 // the same finite connection budget a hosted database has. No serialized WASM.
 const players=Array.from({length:32},()=>crypto.randomUUID())
 for(const [index,actor]of players.entries()){
  await db.query('INSERT INTO auth.users(id) VALUES($1)',[actor]);await db.query('INSERT INTO public.profiles(id) VALUES($1)',[actor]);await api(actor,'guardar_jugador',profile('Carga'+index));await api(actor,'bienvenida')
 }
 await db.exec('DELETE FROM suizamente_private.suizamente_limites')
 for(const name of ['65_inicio_agrupado','66_estadisticas_rapidas','67_mantenimiento_tablas','68_entrada_ligera'])await db.exec(await readFile('supabase/suizamente_v'+name+'.sql','utf8'))
 const startupStart=performance.now()
 const entries=await Promise.all(players.map(actor=>withActor(actor,async c=>(await c.query('SELECT public.suizamente_entrada() result')).rows[0].result)))
 assert.ok(entries.every((entry,index)=>entry.jugador.jugador_id===players[index]),'Concurrent lightweight entries are isolated by account')
 const startup=await Promise.all(players.map(actor=>withActor(actor,async c=>(await c.query('SELECT public.suizamente_arranque() result')).rows[0].result)))
 assert.ok(startup.every((entry,index)=>entry.jugador.jugador_id===players[index]&&entry.lecturas.tienda&&entry.lecturas.partidas),'Concurrent Home bundles use authorized snapshots')
 console.log('PASS native startup: '+players.length+' isolated entries and Home bundles in '+Math.round(performance.now()-startupStart)+'ms')
 const timings=[],burstStart=performance.now(),actions=['jugador','partidas','misiones','liga','tienda','album']
 const burst=await Promise.all(players.flatMap(actor=>actions.map(action=>(async()=>{const start=performance.now();const result=await api(actor,action);timings.push(performance.now()-start);return result})())))
 assert.equal(burst.length,192);assert.ok(burst.every(result=>result&&typeof result==='object'))
 const burstMs=Math.round(performance.now()-burstStart),p95Ms=Math.round(timings.sort((a,b)=>a-b)[Math.ceil(timings.length*.95)-1])
 // An unfinished weekly settlement still takes precedence over account work.
 await db.exec("INSERT INTO suizamente_private.suizamente_liga_semanas SELECT date_trunc('week',clock_timestamp() AT TIME ZONE 'Europe/Zurich')::date-7,reglas,false FROM suizamente_private.suizamente_liga_semanas ORDER BY semana DESC LIMIT 1 ON CONFLICT(semana) DO UPDATE SET cerrada=false")
 weekly=await pool.connect();await weekly.query('BEGIN;SELECT pg_advisory_xact_lock(7217840)');await assert.rejects(improvement(B,'wortli/entrar',{clave:crypto.randomUUID()},'350ms'),e=>e.code==='57014');await weekly.query('ROLLBACK');weekly.release();weekly=null;await improvement(B,'wortli/entrar',{clave:crypto.randomUUID()})
 // A minute's background mission preparation must never queue behind a player.
 await db.query('DELETE FROM suizamente_private.suizamente_misiones_dias WHERE jugador_id=$1',[A])
 held=await pool.connect();await held.query('BEGIN');await held.query("SELECT pg_advisory_xact_lock(hashtextextended('suizamente:api:'||$1,0))",[A]);await held.query('SELECT 1 FROM suizamente_private.suizamente_jugadores WHERE jugador_id=$1 FOR UPDATE',[A])
 await assert.rejects(withActor(C,c=>c.query('RESET ROLE; SELECT suizamente_private.v12_tick()'),'350ms'),e=>e.code==='57014')
 const maintenance=await readFile('supabase/suizamente_v64_mantenimiento_sin_esperas.sql','utf8');await db.exec(maintenance);await db.exec(maintenance)
 const tick=await withActor(C,async c=>{await c.query('RESET ROLE');return (await c.query('SELECT suizamente_private.v12_tick() result')).rows[0].result},'3s')
 assert.equal(tick.perfilesPreparados,0,'Busy account is deferred, not waited on')
 await held.query('ROLLBACK');held.release();held=null
 assert.equal((await db.query('SELECT suizamente_private.v12_tick() result')).rows[0].result.perfilesPreparados,1,'Next tick prepares the deferred account')
 weekly=await pool.connect();await weekly.query('BEGIN;SELECT pg_advisory_xact_lock(7217840)')
 const deferred=await withActor(C,async c=>{await c.query('RESET ROLE');return(await c.query('SELECT suizamente_private.v12_tick() result')).rows[0].result},'350ms');assert.equal(deferred.perfilesPreparados,0)
 await weekly.query('ROLLBACK');weekly.release();weekly=null
 await db.query('DELETE FROM suizamente_private.suizamente_misiones_dias WHERE jugador_id=ANY($1::text[])',[players])
 assert.equal((await db.query('SELECT suizamente_private.v12_tick() result')).rows[0].result.perfilesPreparados,25)
 assert.equal((await db.query('SELECT suizamente_private.v12_tick() result')).rows[0].result.perfilesPreparados,7)
 await assert.rejects(withActor(A,c=>c.query('SELECT suizamente_private.v12_tick()')),e=>e.code==='42501')
 await assert.rejects(withActor(A,c=>c.query('SELECT suizamente_private.v3_sincronizar($1)',[A])),e=>e.code==='42501')
 await mkdir('output/incidente-57014',{recursive:true});await writeFile('output/incidente-57014/postgres.json',JSON.stringify({postgres:'17.6',globalBlockReproduced:true,independentAccounts:true,differentAccountMs,sameAccountSerialized:true,weeklyLockPreserved:true,noUnchangedInventoryWrites:true,repairPreserved:true,oneCharge:true,privatePermissions:true,idempotentMigration:true,players:players.length,concurrentRequests:burst.length,burstMs,p95Ms},null,2));console.log('PASS PostgreSQL 17.6: original global blocking reproduced; independent account '+Math.round(differentAccountMs)+'ms; same-account/weekly locks retained; no-op stock; one charge; ACLs; repeat migration; '+players.length+' players, '+burst.length+' concurrent requests, '+burstMs+'ms total, p95 '+p95Ms+'ms')
}catch(e){console.error(logs.slice(-4).join('\n'));throw e}finally{for(const c of [held,weekly])if(c){await c.query('ROLLBACK').catch(()=>{});c.release()}await pool?.end();await server.stop()}
