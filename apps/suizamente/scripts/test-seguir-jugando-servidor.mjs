import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {modosDatabase,modoCall} from './lib/modos-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,C,call,profile} from './lib/suizamente-v2-test-db.mjs'
import {continuationsForHome} from '../game/src/lib/suizamenteContinuations.js'
let db
try{
 db=await modosDatabase();await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli,activo}','true')");for(const [id,name]of [[A,'Alex'],[B,'Lu'],[C,'Caro']]){await call(db,id,'guardar_jugador',profile(name));await call(db,id,'bienvenida');await call(db,id,'regalo')}
 const api=async(actor,action,args={})=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');return call(db,actor,action,args)},modes=async()=>(await api(A,'partidas')).enCurso,ids=r=>r.map(g=>g.modo).sort()
 assert.deepEqual(await modes(),[])
 const truth=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()}),numeric=await modoCall(db,A,'empezar',{modo:'masmenos',clave:crypto.randomUUID()})
 await modoCall(db,A,'responder',{modo:'verdadero',id:truth.id,posicion:0,respuesta:'V'})
 await modoCall(db,A,'responder',{modo:'masmenos',id:numeric.id,posicion:0,respuesta:'arriba'})
 const word=await mejoraCall(db,A,'wortli/empezar',{clave:crypto.randomUUID()})
 const minute=await mejoraCall(db,A,'minuto/empezar',{clave:crypto.randomUUID()});await db.query("UPDATE suizamente_private.minuto_partidas SET fin_previsto=clock_timestamp()+interval '10 minutes' WHERE id=$1",[minute.id])
 const mystery=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0];await db.query('INSERT INTO suizamente_private.misterios(fecha,payload) VALUES(suizamente_private.v7_hoy(),$1::jsonb) ON CONFLICT DO NOTHING',[JSON.stringify(mystery)]);await mejoraCall(db,A,'misterio/hoy')
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,B])
 const mirror=await mejoraCall(db,A,'espejo/crear',{amigo:B,clave:crypto.randomUUID()});await mejoraCall(db,A,'espejo/empezar',{id:mirror.id})
 const roulette=await api(A,'crear_partida',{rival:B});let list=await modes()
 assert.deepEqual(ids(list),['espejo','masmenos','minuto','misterio','verdadero','wortli']);assert.equal(list[0].modo,'minuto');assert.ok(list.every(g=>!g.esperando))
 assert.equal(list.find(g=>g.modo==='verdadero').to,'/suizamente/verdadero/'+truth.id);assert.match(list.find(g=>g.modo==='verdadero').linea,/Frase 2 de 10/)
 assert.equal(list.find(g=>g.modo==='masmenos').to,'/suizamente/masmenos/'+numeric.id);assert.match(list.find(g=>g.modo==='masmenos').linea,/Cifra 2 de 10/)
 assert.equal(list.find(g=>g.modo==='wortli').id,word.id);assert.equal(list.find(g=>g.modo==='wortli').caduca,null)
 assert.ok((await api(A,'partidas')).partidas.some(m=>m.id===roulette.id),'Existing roulette matches remain present')
 assert.equal((await api(A,'partidas',{terminadas:true})).enCurso,undefined,'Finished-game history is unchanged')
 const allowed=['id','modo','nombre','icono','to','linea','esperando','caduca','actividad'];assert.ok(list.every(g=>Object.keys(g).every(k=>allowed.includes(k))),'Only safe resume metadata is sent')
 const other=await modoCall(db,B,'empezar',{modo:'verdadero',clave:crypto.randomUUID()});assert.deepEqual((await api(B,'partidas',{persona:A})).enCurso.map(g=>g.id),[other.id])
 await assert.rejects(()=>db.transaction(async tx=>{await tx.exec('SET LOCAL ROLE authenticated');await tx.query('SELECT suizamente_private.v62_en_curso($1)',[A])}),/permission denied/)
 const ledgerBefore=(await db.query('SELECT count(*)::integer n FROM suizamente_private.suizamente_movimientos')).rows[0].n
 await db.query('SELECT suizamente_private.v62_en_curso($1)',[A]);assert.equal((await db.query('SELECT count(*)::integer n FROM suizamente_private.suizamente_movimientos')).rows[0].n,ledgerBefore,'Listing never pays or changes games')
 const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'));assert.equal(continuationsForHome(list,config).length,6)
 const off=structuredClone(config);off.modos.verdaderoFalso.activo=false;off.modos.masOMenos.activo=false;off.mejoras.minuto.activo=false;assert.deepEqual(ids(continuationsForHome(list,off)),['espejo','misterio','wortli'])
 // Completing my mirror half moves it to waiting; it cannot offer answered questions again.
 let mirrorState=await mejoraCall(db,A,'espejo/ver',{id:mirror.id});for(let n=0;n<mirrorState.total;n++){await db.exec('DELETE FROM suizamente_private.suizamente_limites');mirrorState=await mejoraCall(db,A,'espejo/respuesta',{id:mirror.id,n,opcion:0})}
 assert.equal((await modes()).find(g=>g.id===mirror.id).esperando,true)
 await db.query("UPDATE suizamente_private.minuto_partidas SET fin_previsto=clock_timestamp()-interval '1 second' WHERE id=$1",[minute.id]);assert.ok(!(await modes()).some(g=>g.id===minute.id),'The minute clock is never paused or extended by Home')
 await db.query('UPDATE suizamente_private.modos_rondas SET dia=dia-1 WHERE id=$1',[truth.id]);assert.ok(!(await modes()).some(g=>g.id===truth.id),'Yesterday\'s round is expired in Zurich')
 await db.query('UPDATE suizamente_private.modos_rondas SET terminada=clock_timestamp(),posicion=jsonb_array_length(elementos) WHERE id=$1',[numeric.id]);assert.ok(!(await modes()).some(g=>g.id===numeric.id))
 await db.query("UPDATE suizamente_private.wortli_partidas SET estado='rendida',fin=clock_timestamp() WHERE id=$1",[word.id]);assert.ok(!(await modes()).some(g=>g.id===word.id))
 await db.query('UPDATE suizamente_private.misterio_intentos SET terminado=true WHERE persona=$1',[A]);assert.ok(!(await modes()).some(g=>g.modo==='misterio'))
 await db.query("UPDATE suizamente_private.espejo_retos SET caduca=clock_timestamp()-interval '1 second' WHERE id=$1",[mirror.id]);assert.deepEqual(await modes(),[])
 const before=(await db.query('SELECT prosrc FROM pg_proc WHERE oid=\'suizamente_private.v62_api_base(text,jsonb,uuid,text)\'::regprocedure')).rows[0].prosrc
 await db.exec(await readFile('supabase/suizamente_v62_seguir_jugando.sql','utf8'));assert.equal((await db.query('SELECT prosrc FROM pg_proc WHERE oid=\'suizamente_private.v62_api_base(text,jsonb,uuid,text)\'::regprocedure')).rows[0].prosrc,before)
 assert.equal((await api(A,'retos_permanentes')).retos.length,4,'The previous permanent challenges endpoint stays intact')
 await mkdir('output/seguir-jugando',{recursive:true});await writeFile('output/seguir-jugando/servidor.json',JSON.stringify({sixResumableModes:true,exactOwnedRoundLinks:true,privacy:true,noRewardsOrClockChanges:true,completedAndExpiredExcluded:true,mirrorWaiting:true,flagsOff:true,additiveMigration:true},null,2))
 console.log('PASS: six owned resumable modes, safe metadata, exact round links, mirror waiting, completed/expired filtering, flags, no rewards/clock changes and additive migration')
}catch(error){console.error(error.stack,error.query||'');process.exitCode=1}finally{await db?.close()}
