import {readFile,readdir,writeFile} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const read=path=>readFile(resolve(root,path),'utf8')
export const hash=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
const lines=s=>s.split(/\r?\n/).map((s,i)=>({n:i+1,s:s.trim()})).filter(x=>x.s&&!x.s.startsWith('#'))
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim()
const temas=new Set('comida casa papeles trabajo dinero salud transporte idioma social fiestas naturaleza cultura'.split(' '))
export const comparison=(t,a,b)=>t.pregunta.replace('{a}',a.cosa.replace(/^(El|La|Los|Las) /,s=>s.toLowerCase())).replace('{b}',b.cosa)
export const validPair=(t,a,b)=>a.id!==b.id&&Math.abs(a.cifra-b.cifra)>0&&Math.abs(a.cifra-b.cifra)>=(t.porcentaje?Math.max(Math.abs(a.cifra),Math.abs(b.cifra))*t.minimo/100:t.minimo)
export async function generate({partial=false}={}){
 const errors=[],warnings=[],frases=[],things=[],topics=[],novel=[]
 const bank=JSON.parse(await read('server/suizamente/data/preguntas.json')).preguntas,byText=new Map(bank.map(q=>[q.pregunta,q]))
 for(const name of (await readdir(resolve(root,'fuentes'))).filter(n=>/^manual-.*\.txt$/.test(n)).sort()){
  for(const {s,n}of lines(await read('fuentes/'+name))){if(!s.startsWith('V|'))continue;const c=s.split('|').map(s=>s.trim()),q=byText.get('¿Verdad o mito? '+c[3]);if(!q){errors.push(name+':'+n+': no existe en el banco publicado');continue}frases.push({id:q.id,tema:c[1],emoji:c[2],frase:c[3],verdadera:c[4]==='V',dato:c[5],fuente:'Latido · fuentes/'+name+':'+n,revisado:true,original:true})}
 }
 for(const {s,n}of lines(await read('fuentes/verdadero-falso.txt'))){
  const c=s.split('|').map(s=>s.trim());if(c.length!==8||c[0]!=='V'||!['V','M'].includes(c[4])||!['no','sí'].includes(c[7])){errors.push('verdadero-falso.txt:'+n+': formato incorrecto');continue}
  const q={id:'vf_'+hash(c[3]),tema:c[1],emoji:c[2],frase:c[3],verdadera:c[4]==='V',dato:c[5],fuente:c[6],revisado:c[7]==='sí',original:false};frases.push(q);novel.push(q)
 }
 for(const {s,n}of lines(await read('fuentes/cifras.txt'))){
  const c=s.split('|').map(s=>s.trim())
  if(c[0]==='T'&&c.length===6){topics.push({id:c[1],nombre:c[2],unidad:c[3],pregunta:c[4],minimo:Number(c[5].replace('%','')),porcentaje:c[5].endsWith('%')});continue}
  if(c[0]!=='C'||c.length!==9||!['no','sí'].includes(c[8])){errors.push('cifras.txt:'+n+': formato incorrecto');continue}
  if(!/^-?\d+(?:\.\d+)?$/.test(c[4]))errors.push('cifras.txt:'+n+': número no válido')
  things.push({id:'c_'+hash(c[1]+'|'+c[3]),tema:c[1],emoji:c[2],cosa:c[3],cifra:Number(c[4]),detalle:c[5],fecha:c[6],fuente:c[7],revisado:c[8]==='sí'})
 }
 const unique=(items,key)=>{const seen=new Set();for(const x of items){const k=key(x);if(seen.has(k))errors.push('Repetido: '+k);seen.add(k)}}
 unique(frases,q=>norm(q.frase));unique(frases,q=>q.id);unique(topics,t=>t.id);unique(things,c=>c.id)
 for(const q of frases){if(!temas.has(q.tema)||!q.emoji||!q.frase||q.frase.length>140||!q.dato||q.dato.length>300||!q.fuente)errors.push('Frase no válida: '+q.id)}
 for(let i=0;i<frases.length;i++)for(let j=i+1;j<frases.length;j++){if(frases[i].original&&frases[j].original)continue;const a=new Set(norm(frases[i].frase).split(' ')),b=new Set(norm(frases[j].frase).split(' ')),same=[...a].filter(w=>b.has(w)).length;if(same/Math.max(a.size,b.size)>=.88)errors.push('Casi repetidas: '+frases[i].id+' / '+frases[j].id)}
 let pairs=0;const counts={}
 for(const t of topics){const items=things.filter(c=>c.tema===t.id);counts[t.id]=items.length;if(!t.nombre||!t.unidad||!(t.minimo>0)||!t.pregunta.includes('{a}')||!t.pregunta.includes('{b}'))errors.push('Tema no válido: '+t.id);if(!partial&&(items.length<15||items.length/things.length>.15))errors.push('Reparto de cifras: '+t.id);for(const a of items)for(const b of items)if(validPair(t,a,b)){pairs++;if(comparison(t,a,b).length>140)errors.push('Pregunta larga: '+a.id+'/'+b.id)}}
 for(const c of things)if(!topics.some(t=>t.id===c.tema)||!c.emoji||!c.cosa||c.cosa.length>40||!/^(El|La|Los|Las) /u.test(c.cosa)||!Number.isFinite(c.cifra)||!c.fuente||!/^\d{4}(?:[/-]\d{2,4})?$/.test(c.fecha)||c.detalle.length>40)errors.push('Cifra no válida: '+c.id)
 const truth=frases.filter(q=>q.verdadera).length/frases.length,newsTruth=novel.filter(q=>q.verdadera).length/novel.length
 if(!partial){if(frases.length<300||novel.length<100||things.length<300||topics.length<12||pairs<300)errors.push('Faltan mínimos: 300 frases, 100 nuevas, 300 cifras, 12 temas, 300 comparaciones');if(Math.abs(truth-.55)>.02||Math.abs(newsTruth-.55)>.02)errors.push('Reparto de verdaderas/mitos fuera de 55/45');for(const tema of temas)if(frases.filter(q=>q.tema===tema).length/frases.length>.2)errors.push('Tema de frases supera 20%: '+tema)}
 const reviewed=frases.filter(q=>q.revisado).length,reviewedThings=things.filter(c=>c.revisado).length
 if(reviewed<300||reviewedThings<300)warnings.push('Con soloRevisadas: true quedan '+reviewed+' frases y '+reviewedThings+' cifras; hacen falta 300 por juego.')
 return {errors:[...new Set(errors)],warnings,verdad:{version:1,frases},cifras:{version:1,temas:topics,cosas:things},summary:{frases:frases.length,nuevas:novel.length,verdaderas:Math.round(truth*10000)/100,cifras:things.length,temas:counts,comparaciones:pairs,urlsNuevas:[...novel,...things].filter(q=>/^https:\/\//.test(q.fuente)).length,soloNombre:[...novel,...things].filter(q=>!/^https:\/\//.test(q.fuente)).length}}
}
export async function writeGenerated(result){for(const [name,data]of [['verdadero-falso',result.verdad],['cifras',result.cifras]]){const text=JSON.stringify(data,null,2)+'\n';await writeFile(resolve(root,'data/'+name+'.json'),text);await writeFile(resolve(root,'server/suizamente/data/'+name+'.json'),text)}const groups={};for(const q of [...result.verdad.frases.filter(q=>!q.original),...result.cifras.cosas]){(groups[q.tema]??=[]).push(q)}let report='# Contenido nuevo para revisar · modos\n\nTodo lo nuevo lleva `revisado: no`. Cambia a `sí` en el TXT cuando lo compruebes y vuelve a generar. Las fechas estadísticas se muestran durante el juego.\n\n';for(const [tema,items]of Object.entries(groups)){report+='## '+tema+' · '+items.length+'\n\n';for(const q of items)report+='- [ ] '+q.id+' · '+(q.frase||q.cosa+' · '+q.cifra+' ('+q.fecha+')')+' — '+q.fuente+'\n';report+='\n'}await writeFile(resolve(root,'fuentes/REVISAR-MODOS.md'),report.trimEnd()+'\n')}
