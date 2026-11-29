import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase,mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,C,call,profile} from './lib/suizamente-v2-test-db.mjs'
const {db,config}=await mejorasDatabase({wortli:true}),bank=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras
// Keep exercising the published points economy through the V54 compatibility path.
delete config.wortli.bolsa;Object.assign(config.wortli,{fallo:10,significado:20,resolverMal:15})
await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
const api=async(p,a,b={})=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');return mejoraCall(db,p,'wortli/'+a,b)}
const noSecret=s=>{assert.ok(!('palabra' in s));assert.ok(!('dato'in s));assert.ok(!('payload'in s));assert.ok(!('significado'in s));assert.ok(!JSON.stringify(s).includes('wortli_'))}
const word=async p=>(await db.query('SELECT payload FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].payload
const guess=(p,a,b={})=>api(A,a,{id:p.id,version:p.version,clave:crypto.randomUUID(),...b})
const enter=()=>api(A,'entrar',{clave:crypto.randomUUID()})
// Deterministic approved-word fixtures for hint tests. Full no-repeat cycles are tested separately.
async function pick(term){const p=await enter(),w=bank.find(w=>w.palabra===term);assert.ok(w);await db.query('UPDATE suizamente_private.wortli_partidas SET palabra=$2,payload=$3::jsonb WHERE id=$1',[p.id,w.id,JSON.stringify(w)]);return api(A,'ver',{id:p.id})}
try{
 for(const [id,n]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(n));await call(db,id,'bienvenida')}
 const legacy=(await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo<>'wortli'")).rows[0].n
 assert.deepEqual((await db.query("SELECT juego#>'{mejoras,wortli}' rules FROM suizamente_private.suizamente_configuracion")).rows[0].rules,JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')).mejoras.wortli,'The published configuration keeps the latest bag rules')
 assert.equal((await db.query('SELECT count(*) n FROM suizamente_private.wortli_palabras')).rows[0].n,414)
 config.wortli.activo=false;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)]);await assert.rejects(()=>enter(),/SZV2:404:/)
 config.wortli.activo=true;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
 assert.equal((await mejoraCall(db,A,'resumen')).modos.find(m=>m.id==='wortli').linea,'Un toque y a jugar')
 await assert.rejects(()=>api(null,'entrar'),/SZV2:401:/);assert.equal((await enter()).explicacion,true)
 let p=await api(A,'empezar',{clave:crypto.randomUUID()});noSecret(p);assert.equal((await enter()).id,p.id,'Entering on another device resumes the same account game');assert.equal((await api(B,'entrar')).explicacion,true)
 const initialWord=(await word(p)).palabra.toUpperCase(),good=initialWord[0];p=await guess(p,'letra',{letra:good});assert.equal(p.bote,100);assert.ok(p.casillas.filter(c=>c===good).length>=1)
 await assert.rejects(()=>guess(p,'letra',{letra:good}),/SZV2:409:/)
 const bad=[...'QZXWY'].find(c=>!initialWord.includes(c));const body={id:p.id,version:p.version,clave:crypto.randomUUID(),letra:bad};const first=await api(A,'letra',body),again=await api(A,'letra',body);assert.deepEqual({...first,jugador:null},{...again,jugador:null});assert.equal(first.bote,90);p=first;noSecret(p)
 await assert.rejects(()=>api(B,'ver',{id:p.id}),/SZV2:404:/);await assert.rejects(()=>guess({...p,version:p.version-1},'letra',{letra:'O'}),/SZV2:409:/)
 p=await guess(p,'significado');assert.ok(p.significado);assert.ok(!('dato'in p));assert.equal(p.bote,70);await assert.rejects(()=>guess(p,'significado'),/SZV2:409:/)
 const actual=(await word(p)).palabra;p=await guess(p,'resolver',{palabra:' '+actual.toLowerCase().split('').join(' ')+' '});assert.equal(p.estado,'resuelta');assert.deepEqual(p.premio,{monedas:7,xp:5});assert.equal(p.monedasHoy,7)
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,estado,bote,fin) SELECT $2,gen_random_uuid(),p.palabra,1,p.payload,p.reglas,'rendida',0,now() FROM suizamente_private.wortli_partidas p CROSS JOIN generate_series(1,18) WHERE p.id=$1",[p.id,B])
 assert.equal((await api(A,'ver',{id:p.id})).porcentaje,null,'No percentage with 19 finished games')
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,estado,bote,fin) SELECT $2,gen_random_uuid(),palabra,1,payload,reglas,'rendida',0,now() FROM suizamente_private.wortli_partidas WHERE id=$1",[p.id,B]);assert.equal((await api(A,'ver',{id:p.id})).porcentaje,5,'Percentage appears with 20 finished games')
 await assert.rejects(()=>guess(p,'letra',{letra:'A'}),/SZV2:409:/)
 // No repeat until every approved word has appeared, across resumed sessions.
 const used=new Set([(await word(p)).id]);for(let i=1;i<bank.length;i++){p=await enter();const q=await word(p);assert.ok(!used.has(q.id));used.add(q.id);await guess(p,'rendir')}assert.equal(used.size,bank.length);p=await enter();assert.equal((await db.query('SELECT ciclo FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].ciclo,2);await guess(p,'rendir')
 p=await pick('Velo');assert.equal(p.costeCasilla,25);p=await guess(p,'casilla',{posicion:0});assert.equal(p.bote,75);assert.equal(p.casillas.filter(Boolean).length,1);p=await guess(p,'resolver',{palabra:'Velo'});assert.deepEqual(p.premio,{monedas:7,xp:5},'Fractional coins round down')
 p=await pick('Chuchichäschtli');assert.equal(p.letras,15);assert.equal(p.costeCasilla,7);p=await guess(p,'resolver',{palabra:'Chuchichaschtli'});assert.equal(p.bote,85,'Umlauts are distinct in full solutions');p=await guess(p,'letra',{letra:'A'});assert.equal(p.bote,75);p=await guess(p,'letra',{letra:'Ä'});assert.equal(p.bote,75);assert.ok(p.casillas.includes('Ä'));await guess(p,'rendir')
 p=await enter();while(p.estado==='jugando')p=await guess(p,'resolver',{palabra:'xxxxxxxxxxxxxxxx'});assert.equal(p.estado,'sin_bote');assert.deepEqual(p.premio,{monedas:0,xp:2})
 const paidBefore=(await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n,todayBefore=p.monedasHoy
 for(let i=0;i<10;i++){p=await enter();const q=await word(p);assert.equal(p.monedasSiResuelves,10);const finish={id:p.id,version:p.version,clave:crypto.randomUUID(),palabra:q.palabra};p=await api(A,'resolver',finish);assert.equal(p.estado,'resuelta');assert.deepEqual(p.premio,{monedas:10,xp:5});assert.equal(p.monedasHoy,todayBefore+(i+1)*10);const before=(await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n;await api(A,'resolver',finish);assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n,before)}
 assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n,paidBefore+10)
 assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo<>'wortli'")).rows[0].n,legacy)
 let lettersOnly=await api(B,'empezar',{clave:crypto.randomUUID()}),target=(await word(lettersOnly)).palabra.toUpperCase()
 for(const letra of new Set(target))lettersOnly=await api(B,'letra',{id:lettersOnly.id,version:lettersOnly.version,clave:crypto.randomUUID(),letra})
 assert.equal(lettersOnly.estado,'resuelta');assert.equal(lettersOnly.bote,100);assert.equal(lettersOnly.premio.monedas,10,'All correct letters resolve automatically without hints')
 await db.query("UPDATE suizamente_private.wortli_partidas SET fecha_resuelta=suizamente_private.v7_hoy()-1,fin=(suizamente_private.v7_hoy()-1)::timestamp AT TIME ZONE 'Europe/Zurich' WHERE id=$1",[lettersOnly.id]);lettersOnly=await api(B,'entrar',{clave:crypto.randomUUID()});assert.equal(lettersOnly.monedasHoy,0);lettersOnly=await api(B,'resolver',{id:lettersOnly.id,version:lettersOnly.version,clave:crypto.randomUUID(),palabra:(await word(lettersOnly)).palabra});assert.equal(lettersOnly.monedasHoy,10,'Only rewards in the current Zurich day are summed')
 p=await enter();p=await guess(p,'rendir');assert.deepEqual(p.premio,{monedas:0,xp:2});assert.equal(config.wortli.monedasAlDiaMax,null,'Daily cap is disabled by default')
 // Explicitly configured optional cap, with XP still paid on every game.
 config.wortli.monedasAlDiaMax=p.monedasHoy+3;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
 p=await enter();assert.equal(p.monedasSiResuelves,3);p=await guess(p,'resolver',{palabra:(await word(p)).palabra});assert.deepEqual(p.premio,{monedas:3,xp:5})
 p=await enter();assert.equal(p.monedasSiResuelves,0);p=await guess(p,'resolver',{palabra:(await word(p)).palabra});assert.deepEqual(p.premio,{monedas:0,xp:5});config.wortli.monedasAlDiaMax=null
 // A game started under V50 keeps its original rule snapshot and reward.
 await call(db,C,'guardar_jugador',profile('Caro'));await call(db,C,'bienvenida')
 const oldRules={...config.wortli,xp:10};for(const k of ['puntos','puntosPorMoneda','xpPerdida','monedasAlDiaMax'])delete oldRules[k]
 await db.query("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli}',$1::jsonb)",[JSON.stringify(oldRules)])
 let old=await api(C,'empezar',{clave:crypto.randomUUID()});assert.ok(!('puntos' in old.reglas))
 await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)]);assert.equal((await api(C,'entrar',{clave:crypto.randomUUID()})).id,old.id)
 old=await api(C,'resolver',{id:old.id.toUpperCase(),version:old.version,clave:crypto.randomUUID(),palabra:(await word(old)).palabra});assert.deepEqual(old.premio,{monedas:100,xp:10},'Never reprice a legacy game, including a case-insensitive UUID')
 assert.equal((await db.query("SELECT has_table_privilege('authenticated','suizamente_private.wortli_palabras','SELECT') allowed")).rows[0].allowed,false)
 const snapshot=(await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY creada')).rows
 const ledger=(await db.query("SELECT * FROM suizamente_private.suizamente_movimientos ORDER BY motivo,ref")).rows
 const configVersion=(await db.query('SELECT economia_version v FROM suizamente_private.suizamente_configuracion')).rows[0].v
 for(const file of ['50_wortli','51_wortli_datos','52_wortli_puntos','53_wortli_activar_300','54_wortli_bolsa_libreta'])await db.exec(await readFile('supabase/suizamente_v'+file+'.sql','utf8'));assert.deepEqual((await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY creada')).rows,snapshot);assert.deepEqual((await db.query('SELECT * FROM suizamente_private.suizamente_movimientos ORDER BY motivo,ref')).rows,ledger);assert.equal((await enter()).explicacion,false);assert.equal((await db.query('SELECT count(*) n FROM suizamente_private.wortli_palabras')).rows[0].n,414,'Release seed is idempotent')
 console.log('PASS: private words, account introduction, resume/ownership, no-repeat cycles, exact costs, umlauts, one-cell hint, loss/surrender XP, ten small consecutive rewards, Zurich daily coins, optional cap, immutable legacy economy, retry/late/stale protection, additive migration replay')
 assert.equal((await db.query('SELECT economia_version v FROM suizamente_private.suizamente_configuracion')).rows[0].v,configVersion,'Replaying the activation must not bump the config version again')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db.close()}
