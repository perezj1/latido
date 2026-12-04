import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {modosDatabase,modoCall} from './lib/modos-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,call,profile} from './lib/suizamente-v2-test-db.mjs'
let db
try{
 db=await modosDatabase()
 for(const [id,name]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(name));await call(db,id,'bienvenida');await call(db,id,'regalo')}
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,B])
 const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')),bank=JSON.parse(await readFile('server/suizamente/data/preguntas.json','utf8')).preguntas,q=bank.find(q=>q.tema==='idioma'&&q.tipo==='real'&&q.opciones.length===4)
 assert.ok(q)
 await db.query("DELETE FROM suizamente_private.suizamente_misiones WHERE jugador_id=$1",[A])
 for(const [difficulty,type,target,category]of [['facil','aciertos',4,'idioma'],['media','seguidas',4,null],['dificil','ganar',1,null]])await db.query("INSERT INTO suizamente_private.suizamente_misiones(jugador_id,fecha,dificultad,tipo,categoria,meta,texto,premio,desde) VALUES($1,suizamente_private.v7_hoy(),$2,$3,$4,$5,'Misión de prueba',$6::jsonb,suizamente_private.v7_hoy()::timestamp AT TIME ZONE 'Europe/Zurich')",[A,difficulty,type,category,target,JSON.stringify(config.misiones.premios[difficulty])])
 const money=async()=>(await call(db,A,'jugador')).jugador.monedas,before=await money(),progress=async difficulty=>(await db.query('SELECT suizamente_private.v11_mision_progreso(m) n FROM suizamente_private.suizamente_misiones m WHERE jugador_id=$1 AND dificultad=$2 AND fecha=suizamente_private.v7_hoy()',[A,difficulty])).rows[0].n
 let truth=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()}),row=(await db.query('SELECT * FROM suizamente_private.modos_rondas WHERE id=$1',[truth.id])).rows[0]
 const idiom=(await db.query("SELECT payload FROM suizamente_private.modos_elementos WHERE modo='verdadero' AND tema='idioma' LIMIT 4")).rows.map(r=>r.payload);assert.equal(idiom.length,4)
 row.elementos.splice(0,4,...idiom);await db.query('UPDATE suizamente_private.modos_rondas SET elementos=$2::jsonb WHERE id=$1',[truth.id,JSON.stringify(row.elementos)])
 for(let i=0;i<2;i++){const args={modo:'verdadero',id:truth.id,posicion:i,respuesta:idiom[i].verdadera?'V':'F'};truth=await modoCall(db,A,'responder',args);assert.deepEqual(await modoCall(db,A,'responder',args),truth)}
 assert.equal(await progress('facil'),2);assert.equal(await progress('media'),2)
 let minute=await mejoraCall(db,A,'minuto/empezar',{clave:crypto.randomUUID()})
 await db.query('UPDATE suizamente_private.minuto_respuestas SET payload=$2::jsonb,orden=ARRAY[0,1,2,3]::smallint[] WHERE partida=$1 AND respondida IS NULL',[minute.id,JSON.stringify(q)])
 minute=await mejoraCall(db,A,'minuto/respuesta',{id:minute.id,n:minute.pregunta.n,opcion:q.correcta});assert.equal(await progress('facil'),3)
 let mirror=await mejoraCall(db,A,'espejo/crear',{amigo:B,clave:crypto.randomUUID()})
 await db.query("UPDATE suizamente_private.espejo_retos SET preguntas=jsonb_set(preguntas,'{0}',$2::jsonb) WHERE id=$1",[mirror.id,JSON.stringify({...q,categoria:'idioma'})])
 mirror=await mejoraCall(db,A,'espejo/empezar',{id:mirror.id});const order=(await db.query('SELECT orden FROM suizamente_private.espejo_jugadas WHERE reto=$1 AND persona=$2',[mirror.id,A])).rows[0].orden
 const mirrorArgs={id:mirror.id,n:0,opcion:order.indexOf(q.correcta)};await mejoraCall(db,A,'espejo/respuesta',mirrorArgs);await mejoraCall(db,A,'espejo/respuesta',mirrorArgs)
 assert.equal(await progress('facil'),4);assert.equal(await progress('media'),4);assert.equal(await progress('dificil'),0,'Solo play never becomes a roulette win')
 assert.equal(await money()-before,config.misiones.premios.facil.monedas+config.misiones.premios.media.monedas)
 const missionLedger=await db.query("SELECT motivo,ref,monedas FROM suizamente_private.suizamente_movimientos WHERE jugador_id=$1 AND motivo='mision' ORDER BY ref",[A]);assert.equal(missionLedger.rows.length,2)
 const events=(await db.query('SELECT origen,count(*)::integer n FROM suizamente_private.progreso_respuestas WHERE persona=$1 GROUP BY origen ORDER BY origen',[A])).rows
 assert.deepEqual(events,[{origen:'espejo',n:1},{origen:'minuto',n:1},{origen:'verdadero',n:2}])
 // A changed mission starts now; earlier answers, tomorrow's answers and previous streaks do not count.
 await db.query("UPDATE suizamente_private.suizamente_misiones SET tipo='seguidas',meta=9,desde=clock_timestamp(),version=version+1 WHERE jugador_id=$1 AND dificultad='dificil'",[A])
 await modoCall(db,A,'responder',{modo:'verdadero',id:truth.id,posicion:2,respuesta:idiom[2].verdadera?'F':'V'})
 await modoCall(db,A,'responder',{modo:'verdadero',id:truth.id,posicion:3,respuesta:idiom[3].verdadera?'V':'F'})
 for(const stamp of ["(SELECT desde-interval '1 millisecond' FROM suizamente_private.suizamente_misiones WHERE jugador_id=$1 AND dificultad='dificil')","(suizamente_private.v7_hoy()+1)::timestamp AT TIME ZONE 'Europe/Zurich'"])await db.query("INSERT INTO suizamente_private.progreso_respuestas VALUES($1,'masmenos',gen_random_uuid(),0,NULL,true,"+stamp+")",[A])
 assert.equal(await progress('dificil'),1)
 // Numeric comparisons are compatible streak answers; no invented category is assigned.
 let numeric=await modoCall(db,A,'empezar',{modo:'masmenos',clave:crypto.randomUUID()}),raw=(await db.query('SELECT elementos FROM suizamente_private.modos_rondas WHERE id=$1',[numeric.id])).rows[0].elementos[0],up=raw.unidad==='año'?raw.b.cifra<raw.a.cifra:raw.b.cifra>raw.a.cifra
 numeric=await modoCall(db,A,'responder',{modo:'masmenos',id:numeric.id,posicion:0,respuesta:up?'arriba':'abajo'});assert.equal(await progress('dificil'),2)
 await db.exec("UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{misiones,incluirModos}','false')")
 assert.equal(await progress('dificil'),0,'Off delegates to the published roulette rules')
 const count=(await db.query('SELECT count(*)::integer n FROM suizamente_private.progreso_respuestas')).rows[0].n
 await db.exec(await readFile('supabase/suizamente_v60_misiones_modos.sql','utf8'));assert.equal((await db.query('SELECT count(*)::integer n FROM suizamente_private.progreso_respuestas')).rows[0].n,count)
 assert.equal(await progress('dificil'),0,'Reapplying never re-enables an explicitly disabled switch')
 await db.exec("UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{misiones,incluirModos}','true')")
 assert.equal(await progress('dificil'),2)
 await mejoraCall(db,A,'espejo/ver',{id:mirror.id});assert.deepEqual((await db.query("SELECT motivo,ref,monedas FROM suizamente_private.suizamente_movimientos WHERE jugador_id=$1 AND motivo='mision' ORDER BY ref",[A])).rows,missionLedger.rows)
 for(const role of ['anon','authenticated'])await assert.rejects(()=>db.transaction(async tx=>{await tx.exec('SET LOCAL ROLE '+role);await tx.exec('SELECT * FROM suizamente_private.progreso_respuestas')}),/permission denied/)
 await mkdir('output/auditoria-recompensas',{recursive:true});await writeFile('output/auditoria-recompensas/misiones.json',JSON.stringify({compatibleSources:events,unchangedGoalsAndRewards:true,exactlyOnce:true,wrongAnswersBreakStreak:true,changedMissionAndZurichDayBoundaries:true,noRouletteWinsFromSolo:true,private:true,idempotentMigrationAndOffSwitch:true},null,2))
 console.log('PASS: real truth/minute/mirror/numeric answers advance compatible missions; unchanged rewards, once-only claims, failures/day boundaries, no solo roulette wins, private events and idempotent switch')
}catch(error){console.error(error.stack,error.query||'');process.exitCode=1}finally{await db?.close()}
