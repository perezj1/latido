import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase,mejoraCall} from './lib/mejoras-test-db.mjs'
import {A,B,call,profile} from './lib/suizamente-v2-test-db.mjs'
const {db,config}=await mejorasDatabase({wortli:true}),bank=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras
const api=async(p,a,b={})=>{await db.exec('DELETE FROM suizamente_private.suizamente_limites');return mejoraCall(db,p,'wortli/'+a,b)}
const noSecret=s=>{assert.ok(!('palabra' in s));assert.ok(!('dato'in s));assert.ok(!('payload'in s));assert.ok(!('significado'in s));assert.ok(!JSON.stringify(s).includes('wortli_'))}
const word=async p=>(await db.query('SELECT payload FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].payload
const guess=(p,a,b={})=>api(A,a,{id:p.id,version:p.version,clave:crypto.randomUUID(),...b})
const enter=()=>api(A,'entrar',{clave:crypto.randomUUID()})
async function pick(term){let p=await enter();for(let i=0;i<bank.length*2;i++){if((await word(p)).palabra===term)return p;await guess(p,'rendir');p=await enter()}throw Error('No word '+term)}
try{
 for(const [id,n]of [[A,'Alex'],[B,'Lu']]){await call(db,id,'guardar_jugador',profile(n));await call(db,id,'bienvenida')}
 const legacy=(await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo<>'wortli'")).rows[0].n
 config.wortli.activo=false;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)]);await assert.rejects(()=>enter(),/SZV2:404:/)
 config.wortli.activo=true;await db.query('UPDATE suizamente_private.mejoras_configuracion SET mejoras=$1::jsonb',[JSON.stringify(config)])
 await assert.rejects(()=>api(null,'entrar'),/SZV2:401:/);assert.equal((await enter()).explicacion,true)
 let p=await api(A,'empezar',{clave:crypto.randomUUID()});noSecret(p);assert.equal((await enter()).id,p.id,'Entering on another device resumes the same account game');assert.equal((await api(B,'entrar')).explicacion,true)
 const initialWord=(await word(p)).palabra.toUpperCase(),good=initialWord[0];p=await guess(p,'letra',{letra:good});assert.equal(p.bote,100);assert.ok(p.casillas.filter(c=>c===good).length>=1)
 await assert.rejects(()=>guess(p,'letra',{letra:good}),/SZV2:409:/)
 const bad=[...'QZXWY'].find(c=>!initialWord.includes(c));const body={id:p.id,version:p.version,clave:crypto.randomUUID(),letra:bad};const first=await api(A,'letra',body),again=await api(A,'letra',body);assert.deepEqual({...first,jugador:null},{...again,jugador:null});assert.equal(first.bote,90);p=first;noSecret(p)
 await assert.rejects(()=>api(B,'ver',{id:p.id}),/SZV2:404:/);await assert.rejects(()=>guess({...p,version:p.version-1},'letra',{letra:'O'}),/SZV2:409:/)
 p=await guess(p,'significado');assert.ok(p.significado);assert.ok(!('dato'in p));assert.equal(p.bote,70);await assert.rejects(()=>guess(p,'significado'),/SZV2:409:/)
 const actual=(await word(p)).palabra;p=await guess(p,'resolver',{palabra:' '+actual.toLowerCase().split('').join(' ')+' '});assert.equal(p.estado,'resuelta');assert.equal(p.premio.monedas,70)
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,estado,bote,fin) SELECT $2,gen_random_uuid(),p.palabra,1,p.payload,p.reglas,'rendida',0,now() FROM suizamente_private.wortli_partidas p CROSS JOIN generate_series(1,18) WHERE p.id=$1",[p.id,B])
 assert.equal((await api(A,'ver',{id:p.id})).porcentaje,null,'No percentage with 19 finished games')
 await db.query("INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,estado,bote,fin) SELECT $2,gen_random_uuid(),palabra,1,payload,reglas,'rendida',0,now() FROM suizamente_private.wortli_partidas WHERE id=$1",[p.id,B]);assert.equal((await api(A,'ver',{id:p.id})).porcentaje,5,'Percentage appears with 20 finished games')
 await assert.rejects(()=>guess(p,'letra',{letra:'A'}),/SZV2:409:/)
 // No repeat until every approved word has appeared, across resumed sessions.
 const used=new Set([(await word(p)).id]);for(let i=1;i<bank.length;i++){p=await enter();const q=await word(p);assert.ok(!used.has(q.id));used.add(q.id);await guess(p,'rendir')}assert.equal(used.size,bank.length);p=await enter();assert.equal((await db.query('SELECT ciclo FROM suizamente_private.wortli_partidas WHERE id=$1',[p.id])).rows[0].ciclo,2);await guess(p,'rendir')
 p=await pick('Velo');assert.equal(p.costeCasilla,25);p=await guess(p,'casilla',{posicion:0});assert.equal(p.bote,75);assert.equal(p.casillas.filter(Boolean).length,1);await guess(p,'rendir')
 p=await pick('Chuchichäschtli');assert.equal(p.letras,15);assert.equal(p.costeCasilla,7);p=await guess(p,'resolver',{palabra:'Chuchichaschtli'});assert.equal(p.bote,85,'Umlauts are distinct in full solutions');p=await guess(p,'letra',{letra:'A'});assert.equal(p.bote,75);p=await guess(p,'letra',{letra:'Ä'});assert.equal(p.bote,75);assert.ok(p.casillas.includes('Ä'));await guess(p,'rendir')
 p=await enter();while(p.estado==='jugando')p=await guess(p,'resolver',{palabra:'xxxxxxxxxxxxxxxx'});assert.equal(p.estado,'sin_bote');assert.deepEqual(p.premio,{})
 for(let i=0;i<5;i++){p=await enter();const q=await word(p);const finish={id:p.id,version:p.version,clave:crypto.randomUUID(),palabra:q.palabra};p=await api(A,'resolver',finish);assert.equal(p.estado,'resuelta');if(i<4)assert.equal(p.premio.monedas,100);else assert.deepEqual(p.premio,{});const before=(await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n;await api(A,'resolver',finish);assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n,before)}
 assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo='wortli'")).rows[0].n,5)
 assert.equal((await db.query("SELECT count(*) n FROM suizamente_private.suizamente_movimientos WHERE motivo<>'wortli'")).rows[0].n,legacy)
 let lettersOnly=await api(B,'empezar',{clave:crypto.randomUUID()}),target=(await word(lettersOnly)).palabra.toUpperCase()
 for(const letra of new Set(target))lettersOnly=await api(B,'letra',{id:lettersOnly.id,version:lettersOnly.version,clave:crypto.randomUUID(),letra})
 assert.equal(lettersOnly.estado,'resuelta');assert.equal(lettersOnly.bote,100);assert.equal(lettersOnly.premio.monedas,100,'All correct letters resolve automatically without hints')
 await db.query('UPDATE suizamente_private.wortli_partidas SET fecha_resuelta=suizamente_private.v7_hoy()-1 WHERE id=$1',[lettersOnly.id]);lettersOnly=await api(B,'entrar',{clave:crypto.randomUUID()});lettersOnly=await api(B,'resolver',{id:lettersOnly.id,version:lettersOnly.version,clave:crypto.randomUUID(),palabra:(await word(lettersOnly)).palabra});assert.equal(lettersOnly.premiadasHoy,1,'A new Zurich day has its own reward counter')
 assert.equal((await db.query("SELECT has_table_privilege('authenticated','suizamente_private.wortli_palabras','SELECT') allowed")).rows[0].allowed,false)
 const snapshot=(await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY creada')).rows
 await db.exec(await readFile('supabase/suizamente_v50_wortli.sql','utf8'));await db.exec(await readFile('supabase/suizamente_v51_wortli_datos.sql','utf8'));assert.deepEqual((await db.query('SELECT * FROM suizamente_private.wortli_partidas ORDER BY creada')).rows,snapshot);assert.equal((await enter()).explicacion,false)
 console.log('PASS: private words, account introduction, resume/ownership, no-repeat cycles, exact costs, umlauts, one-cell hint, zero pot, surrender, first-five daily rewards, retry/late/stale protection, additive migration replay')
}catch(e){console.error(e.message,e.where||'');process.exitCode=1}finally{await db.close()}
