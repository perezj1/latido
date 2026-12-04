import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {modosDatabase,modoCall} from './lib/modos-test-db.mjs'
import {A,B,C,call,profile,step} from './lib/suizamente-v2-test-db.mjs'
let db
try{
 db=await modosDatabase()
 const people=[A,B,C,'44444444-4444-4444-8444-444444444444','55555555-5555-4555-8555-555555555555','66666666-6666-4666-8666-666666666666','77777777-7777-4777-8777-777777777777'],names=['Alex','Lu','Caro','Dani','Eli','Fran','Gabi']
 for(const [i,id]of people.entries()){await db.query('INSERT INTO auth.users(id) VALUES($1) ON CONFLICT DO NOTHING',[id]);await db.query('INSERT INTO public.profiles(id) VALUES($1) ON CONFLICT DO NOTHING',[id]);await call(db,id,'guardar_jugador',profile(names[i]));await call(db,id,'bienvenida');await call(db,id,'regalo')}
 const api=async(actor,action,args={})=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');return call(db,actor,action,args)},view=()=>api(A,'retos_permanentes'),find=(r,id)=>r.retos.find(x=>x.id===id),rewards=async()=>(await db.query("SELECT ref,monedas,inventario FROM suizamente_private.suizamente_movimientos WHERE jugador_id=$1 AND motivo='reto_permanente' ORDER BY ref",[A])).rows
 await assert.rejects(()=>api(null,'retos_permanentes'),/401/)
 let v=await view();assert.equal(v.retos.length,4);assert.ok(v.retos.every(r=>r.avance===0&&!r.cobrada));assert.equal(v.jugador.jugador_id,A)
 const invite=await api(A,'invitar_amigo');assert.equal(find(await view(),'invita-cinco').avance,0,'Creating or sharing a link does not claim recipients')
 await assert.rejects(()=>api(A,'aceptar_amigo',{codigo:invite.codigo}),/409/)
 for(const id of people.slice(1,6)){await api(id,'aceptar_amigo',{codigo:invite.codigo});await api(id,'aceptar_amigo',{codigo:invite.codigo})}
 v=await view();assert.equal(find(v,'invita-cinco').avance,5);assert.equal(find(v,'invita-cinco').cobrada,true);assert.equal(find(v,'invita-cinco').premio.monedas,120);assert.equal(find(v,'invita-cinco').premio.sobres,1)
 await view();await api(people[6],'aceptar_amigo',{codigo:invite.codigo});assert.equal(find(await view(),'invita-cinco').avance,5);assert.equal((await rewards()).filter(x=>x.ref==='invita-cinco').length,1)
 assert.equal(find(await api(B,'retos_permanentes',{persona:A}),'invita-cinco').avance,0,'Another account cannot request my progress')
 // Empty matches do not count. Each distinct friend must actually answer too.
 for(const [i,friend]of people.slice(1,6).entries()){
  let match=await api(A,'crear_partida',{rival:friend})
  await db.query("UPDATE suizamente_private.suizamente_partidas SET reglas=jsonb_set(reglas,'{ruleta,casillas}','[\"idioma\"]'::jsonb) WHERE id=$1",[match.id])
  assert.equal(find(await view(),'ruleta-cinco-amigos').avance,i)
  match=await api(A,'partida',{id:match.id});await step(db,A,match,false);assert.equal(find(await view(),'ruleta-cinco-amigos').avance,i,'Only one player answered')
  await db.exec('DELETE FROM suizamente_private.suizamente_limites');match=await api(friend,'partida',{id:match.id});await step(db,friend,match,false)
  assert.equal(find(await view(),'ruleta-cinco-amigos').avance,i+1)
 }
 assert.equal(find(await view(),'ruleta-cinco-amigos').cobrada,true)
 const replay=await api(A,'crear_partida',{rival:B}) // Reusing an active match or another game with Lu never adds a distinct friend.
 assert.ok(replay.id);assert.equal(find(await view(),'ruleta-cinco-amigos').avance,5)
 // Completed solo games count once per mode. No open game or surrender is a completed round.
 const m=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()});assert.equal(find(await view(),'prueba-cinco-modos').avance,0)
 await db.query('UPDATE suizamente_private.modos_rondas SET posicion=jsonb_array_length(elementos),terminada=clock_timestamp() WHERE id=$1',[m.id])
 const n=await modoCall(db,A,'empezar',{modo:'masmenos',clave:crypto.randomUUID()});await db.query('UPDATE suizamente_private.modos_rondas SET posicion=jsonb_array_length(elementos),terminada=clock_timestamp() WHERE id=$1',[n.id])
 const rules=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')).mejoras
 await db.query("INSERT INTO suizamente_private.minuto_partidas(persona,clave,inicio,fin_previsto,fin,estado,reglas,premiada,numero_dia) VALUES($1,gen_random_uuid(),clock_timestamp()-interval '2 minutes',clock_timestamp()-interval '1 minute',clock_timestamp(),'terminado',$2,false,1)",[A,JSON.stringify(rules.minuto)])
 assert.equal(find(await view(),'prueba-cinco-modos').avance,2,'An idle Minute with zero responses is excluded')
 const minute=(await db.query('SELECT id FROM suizamente_private.minuto_partidas WHERE persona=$1',[A])).rows[0].id,question=(await db.query("SELECT id,payload FROM suizamente_private.suizamente_preguntas WHERE payload->>'tipo'='real' LIMIT 1")).rows[0]
 await db.query('INSERT INTO suizamente_private.minuto_respuestas(partida,n,pregunta,payload,orden,opcion,acierto,respondida) VALUES($1,0,$2,$3,ARRAY[0,1]::smallint[],0,false,clock_timestamp())',[minute,question.id,JSON.stringify(question.payload)])
 const word=(await db.query('SELECT id,payload FROM suizamente_private.wortli_palabras LIMIT 1')).rows[0]
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,bote,estado,fin) VALUES($1,gen_random_uuid(),$2,1,$3,$4,0,'rendida',clock_timestamp())",[A,word.id,JSON.stringify(word.payload),JSON.stringify(rules.wortli)])
 assert.equal(find(await view(),'prueba-cinco-modos').avance,3,'Surrendering a word is excluded')
 await db.query("UPDATE suizamente_private.wortli_partidas SET estado='sin_bote' WHERE persona=$1",[A])
 const mystery=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0];await db.query('INSERT INTO suizamente_private.misterios(fecha,payload) VALUES(suizamente_private.v7_hoy(),$1::jsonb) ON CONFLICT DO NOTHING',[JSON.stringify(mystery)])
 await db.query("INSERT INTO suizamente_private.misterio_intentos(persona,fecha,terminado,resuelto,finalizado) VALUES($1,suizamente_private.v7_hoy(),true,false,clock_timestamp()) ON CONFLICT(persona,fecha) DO UPDATE SET terminado=true,finalizado=excluded.finalizado",[A])
 v=await view();assert.equal(find(v,'prueba-cinco-modos').avance,5);assert.equal(find(v,'prueba-cinco-modos').premio.monedas,60)
 await db.query("INSERT INTO suizamente_private.suizamente_actividad_dias VALUES($1,suizamente_private.v7_hoy()-3),($1,suizamente_private.v7_hoy()-8) ON CONFLICT DO NOTHING",[A])
 v=await view();assert.equal(find(v,'juega-tres-dias').avance,3);assert.equal(find(v,'juega-tres-dias').premio.monedas,40)
 assert.equal((await rewards()).length,4);assert.equal((await rewards()).reduce((n,r)=>n+r.monedas,0),340);assert.equal((await rewards()).reduce((n,r)=>n+(r.inventario.sobres||0),0),2)
 const paid=await rewards();for(let i=0;i<3;i++)await view();assert.deepEqual(await rewards(),paid)
 await db.exec("UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{retosPermanentes,activo}','false')")
 assert.deepEqual((await view()).retos,[])
 await db.exec(await readFile('supabase/suizamente_v61_retos_permanentes.sql','utf8'));assert.deepEqual((await view()).retos,[],'Reapplying preserves the off switch')
 await db.exec("UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{retosPermanentes,activo}','true')")
 assert.ok((await view()).retos.every(r=>r.cobrada));assert.deepEqual(await rewards(),paid)
 for(const role of ['anon','authenticated'])for(const table of ['retos_permanentes','invitaciones_aceptadas'])await assert.rejects(()=>db.transaction(async tx=>{await tx.exec('SET LOCAL ROLE '+role);await tx.exec('SELECT * FROM suizamente_private.'+table)}),/permission denied/)
 await mkdir('output/retos-permanentes',{recursive:true});await writeFile('output/retos-permanentes/servidor.json',JSON.stringify({acceptedUniqueInvites:true,bothFriendsActuallyPlayed:true,distinctFiveModes:true,threeNonConsecutiveDays:true,onceOnlyCoins:340,onceOnlyPacks:2,private:true,offSwitchAndRepeatMigration:true},null,2))
 console.log('PASS: 5 unique accepted invitations, 5 friends actually playing, 5 completed modes, 3 distinct days, one-time 340 coins/2 packs, privacy and additive idempotent deployment')
}catch(error){console.error(error.stack,error.query||'');process.exitCode=1}finally{await db?.close()}
