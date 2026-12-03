import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {modosDatabase,modoCall} from './lib/modos-test-db.mjs'
import {A,B,C,call,profile} from './lib/suizamente-v2-test-db.mjs'
let db
try{
 db=await modosDatabase();for(const [id,name]of [[A,'Alex'],[B,'Lu'],[C,'Caro']]){await call(db,id,'guardar_jugador',profile(name));await call(db,id,'bienvenida');await call(db,id,'regalo')}
 const play=(actor,mode,action,args={})=>modoCall(db,actor,action,{modo:mode,...args}),snapshot=async id=>(await db.query('SELECT * FROM suizamente_private.modos_rondas WHERE id=$1',[id])).rows[0],answerOf=q=>q.verdadera!==undefined?(q.verdadera?'V':'F'):((q.unidad==='año'?q.b.cifra<q.a.cifra:q.b.cifra>q.a.cifra)?'arriba':'abajo')
 await assert.rejects(()=>modoCall(db,null,'entrar',{modo:'verdadero'}))
 const before=(await call(db,A,'jugador')).jugador.monedas
 for(const mode of ['verdadero','masmenos']){
  assert.equal((await play(A,mode,'entrar',{clave:crypto.randomUUID()})).intro,true)
  const first=await play(A,mode,'empezar',{clave:crypto.randomUUID()});assert.ok(first.id);assert.equal(first.estado,'jugando');assert.equal((await play(A,mode,'entrar',{clave:crypto.randomUUID()})).id,first.id,'Resume on another device')
  const raw=await snapshot(first.id);assert.equal(raw.elementos.length,10)
  if(mode==='verdadero'){assert.ok(!('verdadera' in first.pregunta)&&!('dato' in first.pregunta));const truths=raw.elementos.filter(q=>q.verdadera).length;assert.ok(truths>=4&&truths<=6);for(const tema of new Set(raw.elementos.map(q=>q.tema)))assert.ok(raw.elementos.filter(q=>q.tema===tema).length<=3)}
  else{assert.ok(!('cifra' in first.pregunta.b));assert.equal(new Set(raw.elementos.map(q=>q.tema)).size,3);for(let i=1;i<10;i++)if(raw.elementos[i].bloque===raw.elementos[i-1].bloque)assert.equal(raw.elementos[i].a.id,raw.elementos[i-1].b.id,'New lower card stays');else assert.notEqual(raw.elementos[i].a.id,raw.elementos[i-1].b.id)}
  await assert.rejects(()=>play(B,mode,'ver',{id:first.id}));await assert.rejects(()=>play(A,mode,'responder',{id:first.id,posicion:2,respuesta:answerOf(raw.elementos[2])}))
  let end
  for(let i=0;i<10;i++){const correct=answerOf(raw.elementos[i]),wrong=mode==='verdadero'?(correct==='V'?'F':'V'):(correct==='arriba'?'abajo':'arriba'),args={id:first.id,posicion:i,respuesta:i===2?wrong:correct};end=await play(A,mode,'responder',args);const repeated=await play(A,mode,'responder',args);assert.deepEqual(repeated,end,'Retry returns exact result');assert.equal(end.resultado.porcentaje,null,'Hide small samples');if(i===2)assert.equal(end.racha,0);if(i<9)assert.equal(end.estado,'jugando')}
  assert.equal(end.aciertos,9);assert.equal(end.estado,'terminado');assert.equal(end.falladas.length,1);assert.equal(end.premio.monedas,9);assert.equal(end.premio.xp,18);assert.equal((await play(A,mode,'ver',{id:first.id})).aciertos,9)
  const movement=(await db.query('SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE jugador_id=$1 AND ref=$2',[A,first.id])).rows[0].n;assert.equal(movement,1)
  await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado') ON CONFLICT DO NOTHING",[A,B]);await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado') ON CONFLICT DO NOTHING",[B,A])
  const challenge=await play(A,mode,'retar',{id:first.id,amigo:B});assert.ok(challenge.codigo.startsWith('m-'));const accepted=await modoCall(db,B,'aceptar',{codigo:challenge.codigo});assert.deepEqual((await snapshot(accepted.id)).elementos,raw.elementos);assert.equal((await modoCall(db,B,'aceptar',{codigo:challenge.codigo})).id,accepted.id);await assert.rejects(()=>modoCall(db,C,'aceptar',{codigo:challenge.codigo}))
  const link=await play(A,mode,'retar',{id:first.id});const open=await modoCall(db,C,'aceptar',{codigo:link.codigo});assert.deepEqual((await snapshot(open.id)).elementos,raw.elementos)
  for(let round=2;round<=4;round++){let next=await play(A,mode,'empezar',{clave:crypto.randomUUID()}),row=await snapshot(next.id);for(let i=0;i<10;i++)next=await play(A,mode,'responder',{id:next.id,posicion:i,respuesta:answerOf(row.elementos[i])});assert.equal(next.premiada,round<=3);assert.equal(next.premio.monedas,round<=3?10:undefined)}
  await db.query('UPDATE suizamente_private.suizamente_jugadores SET en_ranking=false WHERE jugador_id=$1',[A]);assert.equal((await play(A,mode,'ver',{id:first.id})).clasificacion.some(p=>p.id===A),false);await db.query('UPDATE suizamente_private.suizamente_jugadores SET en_ranking=true WHERE jugador_id=$1',[A])
 }
 const now=(await call(db,A,'jugador')).jugador.monedas;assert.equal(now-before,58,'Only first three rounds per mode reward 9+10+10')
 // Shared bank exclusion: reserve an old V question in a solo round, then query the legacy picker repeatedly.
 const round=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()}),reserved=(await snapshot(round.id)).elementos.filter(q=>q.original).map(q=>q.id)
 for(let i=0;i<25;i++){const q=(await db.query("SELECT suizamente_private.v4_elegir($1,'dia') q",[A])).rows[0].q;assert.ok(!reserved.includes(q.id))}
 await db.query('UPDATE suizamente_private.modos_rondas SET dia=dia-1 WHERE id=$1',[round.id]);assert.equal((await modoCall(db,A,'ver',{modo:'verdadero',id:round.id})).estado,'caducado')
 // Percentage threshold: nineteen distinct accounts, then the twentieth account.
 const sample=(await snapshot(round.id)).elementos[0];await db.query('DELETE FROM suizamente_private.modos_respuestas WHERE elemento=$1',[sample.id]);
 for(let i=0;i<19;i++){const fake='fixture-stats-'+i;await db.query('INSERT INTO suizamente_private.suizamente_jugadores(jugador_id,apodo) VALUES($1,$2)',[fake,'Estadística '+i]);const seed=(await db.query("INSERT INTO suizamente_private.modos_rondas(persona,modo,clave,dia,elementos,reglas,terminada) VALUES($1,'verdadero',gen_random_uuid(),suizamente_private.v7_hoy(),'[]','{}',clock_timestamp()) RETURNING id",[fake])).rows[0].id;await db.query("INSERT INTO suizamente_private.modos_respuestas(ronda,posicion,elemento,respuesta,correcta,resultado) VALUES($1,0,$2,'V',true,'{}')",[seed,sample.id])}
 const twentieth=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()}),payload=await snapshot(twentieth.id);payload.elementos[0]=sample;await db.query('UPDATE suizamente_private.modos_rondas SET elementos=$2::jsonb WHERE id=$1',[twentieth.id,JSON.stringify(payload.elementos)]);const answer20=await modoCall(db,A,'responder',{modo:'verdadero',id:twentieth.id,posicion:0,respuesta:sample.verdadera?'V':'F'});assert.equal(answer20.resultado.porcentaje,100)
 // Date direction is inverted deliberately: up means an earlier year.
 const dates=(await db.query("SELECT payload FROM suizamente_private.modos_elementos WHERE modo='masmenos' AND tema='fechas' ORDER BY(payload->>'cifra')::numeric")).rows.map(x=>x.payload);await db.exec("UPDATE suizamente_private.modos_rondas SET dia=dia-1 WHERE persona='"+A+"' AND modo='masmenos' AND terminada IS NULL");const dateRound=await modoCall(db,A,'empezar',{modo:'masmenos',clave:crypto.randomUUID()}),dateRow=await snapshot(dateRound.id);dateRow.elementos[0]={id:dates.at(-1).id+':'+dates[0].id,tema:'fechas',unidad:'año',nombreTema:'Fechas',pregunta:'¿Antes o después?',a:dates.at(-1),b:dates[0]};await db.query('UPDATE suizamente_private.modos_rondas SET elementos=$2::jsonb WHERE id=$1',[dateRound.id,JSON.stringify(dateRow.elementos)]);assert.equal((await modoCall(db,A,'responder',{modo:'masmenos',id:dateRound.id,posicion:0,respuesta:'arriba'})).resultado.acierto,true)
 await db.exec(await readFile('supabase/suizamente_v55_modos.sql','utf8'));await db.exec(await readFile('supabase/suizamente_v56_modos_datos.sql','utf8'))
 await db.exec("UPDATE suizamente_private.modos_configuracion SET modos=jsonb_set(modos,'{verdaderoFalso,activo}','false')");await assert.rejects(()=>modoCall(db,A,'entrar',{modo:'verdadero',clave:crypto.randomUUID()}))
 console.log('PASS: both modes, private answers, cross-device resume, exact retries, order, 3 rewards/day, challenges, rankings, midnight, additive migrations and legacy exclusions')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db?.close()}
