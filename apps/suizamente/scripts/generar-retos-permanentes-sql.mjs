import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8')).retosPermanentes
assert.equal(config.retos.length,new Set(config.retos.map(r=>r.id)).size)
for(const r of config.retos){assert.ok(Number.isInteger(r.meta)&&r.meta>0);assert.ok(r.accion.ruta.startsWith('/suizamente'));for(const n of Object.values(r.premio))assert.ok(Number.isInteger(n)&&n>=0)}
const source=await readFile('supabase/suizamente_v61_retos_permanentes.sql.in','utf8'),sql=source.replace('/*RETOS_CONFIG*/',"'"+JSON.stringify(config).replaceAll("'","''")+"'::jsonb")
await writeFile('supabase/suizamente_v61_retos_permanentes.sql',sql)
console.log('Generated v61 from the approved challenge configuration')
