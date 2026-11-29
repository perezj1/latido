import {readFile,writeFile,copyFile} from 'node:fs/promises'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import * as THREE from 'three'
const reference=process.env.SUIZAMENTE_DESIGN_ROOT||'../../../latido/suizamente'
const old=await readFile('public/suizamente-assets/decoraciones3d.js','utf8'),next=await readFile(reference+'/disenos/decoraciones3d.js','utf8')
const load=code=>{const ctx={THREE};ctx.window=ctx;vm.runInNewContext(code,ctx);return ctx.Decoraciones3D}
const a=load(old),b=load(next)
const fingerprint=g=>{g.updateMatrixWorld(true);const rows=[];g.traverse(o=>{if(o.isMesh)rows.push({matrix:o.matrixWorld.toArray(),geometry:Object.fromEntries(Object.entries(o.geometry.attributes).map(([k,v])=>[k,Array.from(v.array)])),index:o.geometry.index&&Array.from(o.geometry.index.array),material:[].concat(o.material).map(m=>({color:m.color?.getHex(),opacity:m.opacity,roughness:m.roughness,metalness:m.metalness}))})});return JSON.stringify(rows)}
for(const t of a.TIPOS.slice(0,8)){assert.equal(fingerprint(a.modelo(t.k)),fingerprint(b.modelo(t.k)),'Original shape and colors: '+t.k)}
assert.equal(b.TIPOS.length,22)
const conditions={
 cremallera:{contador:'vueltas',meta:1,texto:'Termina una vuelta del mapa'},
 sanBernardo:{contador:'asaltos',meta:5,texto:'Gana 5 asaltos'},
 ibices:{contador:'regionCompleta',region:'Suiza oriental',meta:1,texto:'Completa la región Suiza oriental'},
 colmenas:{contador:'racha',meta:14,texto:'Juega 14 días seguidos'},
 buho:{contador:'misterioRacha',mejora:'misterio',meta:7,texto:'Resuelve El misterio del día 7 días seguidos'},
 cisnes:{contador:'aciertosCategoria',categoria:'dia',meta:100,texto:'Acierta 100 preguntas de Día a día'},
 parapente:{contador:'minutoRecord',mejora:'minuto',meta:200,texto:'Llega a 200 en El minuto suizo'},
 velero:{contador:'victorias',meta:50,texto:'Gana 50 partidas'},
 chalet:{contador:'cantones',meta:5,texto:'Completa 5 cantones'},
 vinedo:{contador:'regionCompleta',region:'Región del Lemán',meta:1,texto:'Completa la Región del Lemán'},
 fuente:{contador:'espejoVictorias',mejora:'espejo',meta:5,texto:'Gana 5 retos espejo'},
 cuernoAlpino:{contador:'aciertosCategoria',categoria:'cultura',meta:100,texto:'Acierta 100 preguntas de Cultura'},
 fondue:{contador:'aciertosCategoria',categoria:'comida',meta:100,texto:'Acierta 100 preguntas de Comida y naturaleza'},
 hoguera:{contador:'evento',meta:1,texto:'Juega del 31 de julio al 2 de agosto',desde:'07-31',hasta:'08-02'}
}
const data=JSON.parse(await readFile('server/suizamente/data/decoraciones.json','utf8')),original=data.tipos.slice(0,8)
data.tipos=[...original,...b.TIPOS.slice(8).map(({k,...t})=>({...t,id:k,condicion:conditions[k]}))]
for(const file of ['server/suizamente/data/decoraciones.json','data/decoraciones.json'])await writeFile(file,JSON.stringify(data,null,2)+'\n')
await writeFile('public/suizamente-assets/decoraciones3d.js',next)
for(const t of b.TIPOS.slice(8))await copyFile(reference+'/disenos/decoraciones/deco-'+t.k+'.webp','public/suizamente-assets/decoraciones/deco-'+t.k+'.webp')
// A release seed only appends new types; existing conditions and placements are untouched.
const additions=JSON.stringify(data.tipos.slice(8)).replaceAll("'","''")
await writeFile('supabase/suizamente_v48_decoraciones_catalogo.sql',`BEGIN;\nUPDATE suizamente_private.mejoras_configuracion SET decoraciones=jsonb_set(decoraciones,'{tipos}',(decoraciones->'tipos')||(SELECT coalesce(jsonb_agg(n),'[]') FROM jsonb_array_elements('${additions}'::jsonb) n WHERE NOT EXISTS(SELECT 1 FROM jsonb_array_elements(decoraciones->'tipos') t WHERE t->>'id'=n->>'id')));\nCOMMIT;\n`)
console.log('22 models; original eight geometry/material fingerprints preserved; 14 exact thumbnails; slot references unchanged')
