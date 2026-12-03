import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {modosDatabase,modePageCall,modoCall} from './lib/modos-test-db.mjs'
import {mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,C,call,profile} from './lib/suizamente-v2-test-db.mjs'
import {modePageView} from '../server/suizamente/modos-pagina.mjs'
import {roulettePath} from '../game/src/lib/suizamenteModes.js'
import {firstSessionHero} from '../game/src/lib/suizamenteExperience.js'
assert.equal(roulettePath({modos:{nuevaPartida:{activo:true}}}),'/suizamente/nueva/ruleta')
assert.equal(roulettePath({modos:{nuevaPartida:{activo:false}}}),'/suizamente/nueva')
assert.equal(firstSessionHero(null,[],[],{modos:{nuevaPartida:{activo:true}}}).to,'/suizamente/nueva/ruleta')
let db
try{
 db=await modosDatabase();for(const [id,name] of [[A,'Alex'],[B,'Lu'],[C,'Caro']]){await call(db,id,'guardar_jugador',profile(name));await call(db,id,'bienvenida');await call(db,id,'regalo')}
 await db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,B])
 await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli,activo}','true')")
 const mystery=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios[0];await db.query('INSERT INTO suizamente_private.misterios(fecha,payload) VALUES(suizamente_private.v7_hoy(),$1::jsonb) ON CONFLICT DO NOTHING',[JSON.stringify(mystery)])
 await assert.rejects(()=>modePageCall(db,null),/permission denied|401/)
 const money=async()=>(await db.query('SELECT jugador_id,monedas,xp FROM suizamente_private.suizamente_jugadores ORDER BY jugador_id')).rows,before=await money();let page=await modePageCall(db,A)
 assert.deepEqual(page.solo.map(m=>m.clave),['misterio','verdaderoFalso','masOMenos','minuto','wortli']);assert.deepEqual(page.paraDos.map(m=>m.id),['espejo']);assert.equal(page.totalRetos,0);assert.equal(page.solo[0].globo,'!');assert.equal(page.solo[1].ficha,'Nuevo');assert.deepEqual(await money(),before,'Reading modes never awards or spends')
 const minute=await mejoraCall(db,A,'minuto/empezar',{clave:crypto.randomUUID()});await db.query("UPDATE suizamente_private.minuto_partidas SET puntos=180,estado='terminado' WHERE id=$1",[minute.id]);assert.equal((await modePageCall(db,A)).solo.find(m=>m.id==='minuto').ficha,'Récord 180')
 const truth=await modoCall(db,A,'empezar',{modo:'verdadero',clave:crypto.randomUUID()});await db.query('UPDATE suizamente_private.modos_rondas SET posicion=3 WHERE id=$1',[truth.id]);page=await modePageCall(db,A);assert.equal(page.solo.find(m=>m.id==='verdadero').ficha,'Sigue: frase 4 de 10');assert.equal(page.solo.find(m=>m.id==='verdadero').to,'/suizamente/verdadero/'+truth.id)
 const mirror=await mejoraCall(db,B,'espejo/crear',{amigo:A,clave:crypto.randomUUID()});page=await modePageCall(db,A);assert.equal(page.totalRetos,1);assert.equal(page.paraDos[0].retos[0].persona.apodo,'Lu');assert.equal(page.paraDos[0].retos[0].to,'/suizamente/espejo/'+mirror.id);assert.equal((await modePageCall(db,C)).totalRetos,0,'Another account sees no private challenge')
 await mejoraCall(db,A,'espejo/empezar',{id:mirror.id});for(let n=0;n<10;n++)await mejoraCall(db,A,'espejo/respuesta',{id:mirror.id,n,opcion:0});assert.equal((await modePageCall(db,A)).totalRetos,0)
 const ended=await modoCall(db,B,'empezar',{modo:'masmenos',clave:crypto.randomUUID()});await db.query('UPDATE suizamente_private.modos_rondas SET terminada=clock_timestamp() WHERE id=$1',[ended.id]);const challenge=await modoCall(db,B,'retar',{modo:'masmenos',id:ended.id,amigo:A});page=await modePageCall(db,A);assert.equal(page.totalRetos,1);const card=page.solo.find(m=>m.id==='masmenos');assert.equal(card.ficha,'Lu te ha retado');assert.match(card.to,/\/suizamente\/reto\/m-/);assert.equal(card.to,challenge.enlace)
 await db.exec('UPDATE suizamente_private.modos_retos SET caduca=clock_timestamp()-interval \'1 minute\'');assert.equal((await modePageCall(db,A)).totalRetos,0,'Expired challenges disappear')
 const current=await mejoraCall(db,A,'misterio/hoy');const payload=(await db.query('SELECT payload FROM suizamente_private.misterios WHERE fecha=$1',[current.fecha])).rows[0].payload;await mejoraCall(db,A,'misterio/respuesta',{fecha:current.fecha,opcion:payload.correcta});assert.equal((await modePageCall(db,A)).solo.find(m=>m.id==='misterio').globo,null)
 const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'));page=modePageView(await modePageCall(db,A),{...config.modos,nuevaPartida:{ordenSolo:['wortli','minuto']}},{...config.mejoras,wortli:{activo:false}});assert.deepEqual(page.solo.map(m=>m.id),['minuto','misterio','verdadero','masmenos'])
 await db.exec("UPDATE suizamente_private.modos_configuracion SET modos=jsonb_set(modos,'{nuevaPartida,activo}','false')");await db.exec(await readFile('supabase/suizamente_v58_nueva_partida.sql','utf8'));await assert.rejects(()=>modePageCall(db,A),/404/)
 console.log('PASS: private live mode page, order, records, resume, mystery badge, received/expired/completed challenges, totals, disabled modes, no rewards and idempotent off switch')
}finally{await db?.close()}
