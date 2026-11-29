import {readFile,writeFile} from 'node:fs/promises'
const args=process.argv.slice(2),out=args[args.indexOf('--salida')+1]
if(!args.includes('--salida')||!out?.endsWith('.sql'))throw Error('Uso: node scripts/generar-wortli-publicacion.mjs --salida supabase/NUEVA.sql [--activar]')
const words=JSON.parse(await readFile('server/suizamente/data/wortli.json','utf8')).palabras.filter(w=>w.idioma==='aleman'),q=v=>"'"+JSON.stringify(v).replaceAll("'","''")+"'::jsonb"
if(!words.length)throw Error('No hay palabras nuevas de alemán estándar')
let sql='-- Editorial release: additional standard German words; existing words and games stay unchanged.\nBEGIN;\n'
for(const w of words)sql+="INSERT INTO suizamente_private.wortli_palabras(id,payload) VALUES('"+w.id+"',"+q(w)+') ON CONFLICT DO NOTHING;\n'
if(args.includes('--activar'))sql+="UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli,activo}','true');\nUPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{mejoras,wortli,activo}','true'),economia_version=economia_version+1 WHERE juego#>>'{mejoras,wortli,activo}' IS DISTINCT FROM 'true';\n"
sql+="NOTIFY pgrst,'reload schema';\nCOMMIT;\n"
const previous=await readFile(out,'utf8').catch(e=>{if(e.code!=='ENOENT')throw e;return null})
if(previous&&previous!==sql)throw Error('Migración publicada congelada: utiliza un archivo nuevo')
await writeFile(out,sql);console.log(words.length+' palabras; '+(args.includes('--activar')?'activación explícita':'sin cambiar interruptores')+'; '+out)
