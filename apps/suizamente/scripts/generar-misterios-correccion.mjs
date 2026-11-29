import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const seed=await readFile('supabase/suizamente_v43_misterios_anual.sql','utf8'),old=new Map([...seed.matchAll(/VALUES\('(\d{4}-\d{2}-\d{2})','((?:[^']|'')*)'::jsonb\)/g)].map(m=>[m[1],JSON.parse(m[2].replaceAll("''","'"))]))
const records=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios,changes=[]
assert.equal(old.size,records.length)
for(const m of records){const before=old.get(m.fecha);assert.ok(before);assert.deepEqual([m.opciones,m.correcta,m.dato],[before.opciones,before.correcta,before.dato]);const a={pregunta:before.pregunta,pistas:before.pistas},b={pregunta:m.pregunta,pistas:m.pistas};if(JSON.stringify(a)!==JSON.stringify(b))changes.push({fecha:m.fecha,antes:a,despues:b,opciones:m.opciones,correcta:m.correcta,dato:m.dato})}
const value=JSON.stringify(changes).replaceAll("'","''")
const sql=`-- Editorial correction authorized by Latido. Answers and existing attempts stay fixed.
BEGIN;
DO $correccion$ DECLARE c jsonb;actual jsonb;BEGIN
 FOR c IN SELECT value FROM jsonb_array_elements('${value}'::jsonb) LOOP
  SELECT payload INTO actual FROM suizamente_private.misterios WHERE fecha=(c->>'fecha')::date FOR UPDATE;
  IF actual IS NULL OR actual->'opciones' IS DISTINCT FROM c->'opciones' OR actual->'correcta' IS DISTINCT FROM c->'correcta' OR actual->'dato' IS DISTINCT FROM c->'dato' THEN RAISE EXCEPTION 'Calendario diferente en %. No se ha aplicado la corrección',c->>'fecha';END IF;
  IF jsonb_build_object('pregunta',actual->'pregunta','pistas',actual->'pistas') NOT IN(c->'antes',c->'despues') THEN RAISE EXCEPTION 'Otra revisión editorial en %. No se ha sobrescrito',c->>'fecha';END IF;
  UPDATE suizamente_private.misterios SET payload=jsonb_set(jsonb_set(payload,'{pregunta}',c#>'{despues,pregunta}'),'{pistas}',c#>'{despues,pistas}') WHERE fecha=(c->>'fecha')::date;
 END LOOP;
END $correccion$;
COMMIT;
`
const file='supabase/suizamente_v46_misterios_coherentes.sql',previous=await readFile(file,'utf8').catch(e=>{if(e.code!=='ENOENT')throw e;return null})
if(previous!==null&&previous!==sql)throw Error('Correction already frozen. Create a new migration.')
await writeFile(file,sql);console.log(changes.length+' complete questions/clues; all 366 dates, answer indexes and facts preserved')
