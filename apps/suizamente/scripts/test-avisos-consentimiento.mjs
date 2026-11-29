import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase} from './lib/mejoras-test-db.mjs'
import {A,B,call,profile} from './lib/suizamente-v2-test-db.mjs'
const {db}=await mejorasDatabase(true)
try{
 for(const [id,n]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(n));await call(db,id,'bienvenida')}
 const today=(await db.query('SELECT suizamente_private.v7_hoy()::text d')).rows[0].d
 const schedule=hour=>db.query("SELECT public.suizamente_mejoras_avisos(($1::date+make_interval(hours=>$2)) AT TIME ZONE 'Europe/Zurich')",[today,hour])
 await schedule(12);assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_novedades WHERE tipo='reto_dia'")).rows[0].n,0,'No reminder without explicit opt-in')
 await db.query("UPDATE suizamente_private.suizamente_jugadores SET ajustes=jsonb_set(ajustes,'{avisos}','{\"turnos\":true,\"retoDia\":true,\"retos\":true,\"asaltos\":true,\"novedades\":true}') WHERE jugador_id=$1",[A])
 await schedule(23);assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_novedades WHERE tipo='reto_dia'")).rows[0].n,0)
 await schedule(12);await schedule(12)
 const notices=(await db.query("SELECT id,data FROM public.suizamente_notificaciones WHERE source_id=$1",['reto_dia:'+today])).rows
 assert.equal(notices.length,1);assert.equal(notices[0].data.href,'/suizamente/pregunta-del-dia');assert.ok(!/correcta|solucion|dato|opciones/.test(JSON.stringify(notices[0].data)))
 assert.ok((await db.query('SELECT public.suizamente_push_reclamar($1) v',[notices[0].id])).rows[0].v);assert.equal((await db.query('SELECT public.suizamente_push_reclamar($1) v',[notices[0].id])).rows[0].v,null)
 const add=async(kind,source)=>(await db.query("INSERT INTO public.suizamente_notificaciones(recipient_id,kind,source_id,data) VALUES($1,$2,$3,'{}') RETURNING id",[A,kind,source])).rows[0].id
 for(const [key,kind,source]of [['turnos','suizamente_turno','fixture-turn'],['retos','suizamente_comunidad','espejo_recibido:fixture'],['asaltos','suizamente_asalto','fixture-raid'],['asaltos','suizamente_comunidad','asalto:fixture'],['novedades','suizamente_comunidad','logro:fixture'],['retoDia','suizamente_comunidad','reto_dia:fixture']]){
  const id=await add(kind,source);await db.query("UPDATE suizamente_private.suizamente_jugadores SET ajustes=jsonb_set(ajustes,ARRAY['avisos',$2],'false') WHERE jugador_id=$1",[A,key]);assert.equal((await db.query('SELECT public.suizamente_push_reclamar($1) v',[id])).rows[0].v,null,key+' can be disabled')
 }
 await db.query("INSERT INTO suizamente_private.mejoras_ajustes(persona,ideas,misterio) VALUES($1,true,true) ON CONFLICT(persona) DO UPDATE SET ideas=true,misterio=true",[A])
 const mysteryNotice=await add('suizamente_comunidad','misterio_nuevo:fixture'),ideaNotice=await add('suizamente_comunidad','idea:fixture');assert.ok((await db.query('SELECT public.suizamente_push_reclamar($1) v',[mysteryNotice])).rows[0].v,'Daily mystery is independent of generic news')
 await db.query('UPDATE suizamente_private.mejoras_ajustes SET ideas=false WHERE persona=$1',[A]);assert.equal((await db.query('SELECT public.suizamente_push_reclamar($1) v',[ideaNotice])).rows[0].v,null,'Pending idea respects a later opt-out')
 await db.exec(await readFile('supabase/suizamente_v49_avisos_consentimiento.sql','utf8'))
 assert.equal((await db.query("SELECT has_function_privilege('authenticated','public.suizamente_push_reclamar(uuid)','EXECUTE') permitted")).rows[0].permitted,false)
 console.log('PASS: explicit daily consent, real published question, Zurich quiet hours, daily deduplication, once-only delivery, five individual preferences and service-role-only endpoints')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db.close()}
