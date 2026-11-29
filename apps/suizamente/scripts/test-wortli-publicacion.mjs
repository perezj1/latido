import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {mejorasDatabase} from './lib/mejoras-test-db.mjs'
const {db}=await mejorasDatabase({wortli:true})
try{
 const seed=await readFile('supabase/suizamente_v53_wortli_activar_300.sql','utf8')
 const state=async()=>{
  const c=(await db.query('SELECT mejoras FROM suizamente_private.mejoras_configuracion')).rows[0].mejoras
  const g=(await db.query('SELECT juego,economia_version,economia_override FROM suizamente_private.suizamente_configuracion')).rows[0]
  return {c,g}
 }
 const words=(await db.query('SELECT payload FROM suizamente_private.wortli_palabras ORDER BY id')).rows
 assert.equal(words.length,414);assert.equal(words.filter(w=>w.payload.idioma==='aleman').length,300);assert.equal(words.filter(w=>w.payload.idioma==='suizo-aleman').length,114)
 await db.exec("UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli,activo}','false');UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{mejoras,wortli,activo}','false')")
 const before=await state()
 await db.exec(seed)
 const after=await state()
 assert.equal(after.c.wortli.activo,true);assert.equal(after.g.juego.mejoras.wortli.activo,true);assert.equal(after.g.economia_version,before.g.economia_version+1)
 assert.deepEqual({...after.c,wortli:undefined},{...before.c,wortli:undefined})
 assert.deepEqual({...after.g.juego,mejoras:{...after.g.juego.mejoras,wortli:undefined}},{...before.g.juego,mejoras:{...before.g.juego.mejoras,wortli:undefined}})
 assert.deepEqual(after.g.economia_override,before.g.economia_override)
 await db.exec(seed)
 assert.deepEqual(await state(),after,'Reapplying the release is idempotent, including its version bump')
 assert.deepEqual((await db.query('SELECT payload FROM suizamente_private.wortli_palabras ORDER BY id')).rows,words,'Every existing word remains unchanged')
 console.log('PASS: 414 private words, 300 new standard German entries, explicit activation, one config-version bump for existing devices, idempotent release, unchanged other modes and economy')
}finally{await db.close()}
