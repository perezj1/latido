// Editorial adaptation of the existing Latido bank. No network or runtime AI.
// The game bank and every published option order remain untouched.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const bank=JSON.parse(await readFile('server/suizamente/data/preguntas.json','utf8')).preguntas
const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'))
const source=await readFile('fuentes/misterios.txt','utf8'),start='2026-11-29',days=365
const real=bank.filter(q=>q.tipo==='real'),quoted=s=>s.match(/«([^»]+)»/)?.[1]
const fit=s=>{if(s.length<=180)return s;const sentence=s.match(/^(.{1,179}[.!?])(?:\s|$)/)?.[1];if(sentence)return sentence;throw Error('Edit this clue before publishing: '+s)}
const initial=word=>'Empieza por «'+[...word.replace(/^(El|La|Los|Las|Un|Una) /,'')][0]+'».'
const segmenter=new Intl.Segmenter('es',{granularity:'sentence'})
const normalized=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es')
const containsAnswer=(s,answer)=>{const a=normalized(answer.replace(/^(El|La|Los|Las|Un|Una) /,''));return a.length>=4&&new RegExp('(^|[^\\p{L}\\p{N}])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^\\p{L}\\p{N}])','u').test(normalized(s))}
const facts=q=>[...segmenter.segment(q.dato)].map(s=>s.segment.trim()).filter(s=>s.length<=180&&!containsAnswer(s,q.opciones[q.correcta].t))
const exclude=(q,n=0)=>'Descarta «'+q.opciones.filter((_,i)=>i!==q.correcta)[n].t+'».'
const wordClues=q=>{const f=facts(q);return [f[0]||exclude(q),f[1]||exclude(q,f.length?0:1),initial(q.opciones[q.correcta].t)]}
const item=(q,tipo,pregunta,pistas,opciones=q.opciones.map(o=>o.t),correcta=q.correcta,imagen='-')=>({origen:q.id,tipo,pregunta,pistas:pistas.map(fit),opciones,correcta,dato:q.dato,imagen})
const groups=[]
groups.push(real.filter(q=>q.id.startsWith('voc_')).map(q=>{
 const term=quoted(q.pregunta)
 const tradition=['Bénichon','Rabadan','Chalandamarz','Schwingen','Alpabzug','Torrée'].includes(term)
 return item(q,tradition?'tradicion':'palabra',q.pregunta,wordClues(q))
}))
groups.push(real.filter(q=>q.id.startsWith('vocr_')).map(q=>{
 return item(q,'palabra',q.pregunta,wordClues(q))
}))
const people=real.filter(q=>q.id.startsWith('per_')),names=new Map(people.map(q=>[q.opciones[q.correcta].t,q.pregunta.replace(/^¿Quién (?:fue|es) /,'').replace(/\?$/,'')]))
groups.push(people.map(q=>{const name=names.get(q.opciones[q.correcta].t),options=q.opciones.map(o=>{const n=names.get(o.t);if(!n)throw Error('Unknown approved person '+o.t);return n}),fact=[...segmenter.segment(q.dato)].map(s=>s.segment.trim()).find(s=>s.length<=180&&!containsAnswer(s,name));return item(q,'personaje','¿Qué personaje es?',[q.opciones[q.correcta].t+'.',fact||'Descarta «'+options.find((_,i)=>i!==q.correcta)+'».',initial(name)],options)}))
const places=real.filter(q=>q.id.startsWith('ciu_')),town=q=>q.pregunta.replace(/^¿En qué cantón está /,'').replace(/\?$/,'')
const choices=(answer,pool,index)=>{const others=[...new Set(pool)].filter(s=>s!==answer);const list=[others[index%others.length],others[(index+1)%others.length],others[(index+2)%others.length]];list.splice(index%4,0,answer);return list}
groups.push(places.map((q,i)=>{const name=town(q);return item(q,'palabra','¿Qué lugar de Suiza buscamos?',[fit(q.dato),'Está en el cantón de '+q.opciones[q.correcta].t+'.',initial(name)],choices(name,places.map(town),i),i%4)}))
const capitals=real.filter(q=>q.id.startsWith('cap_'))
groups.push(capitals.map(q=>item(q,'palabra',q.pregunta,wordClues(q))))
groups.push(real.filter(q=>q.id.startsWith('inv_')).map(q=>item(q,'palabra','¿Qué invento o creación buscamos?',wordClues(q))))
const cantons=config.mapa.regiones.flatMap(r=>r.cantones.map(c=>({...c,region:r.nombre})))
groups.push(cantons.map((c,i)=>{
 const q=capitals.find(q=>q.pregunta.includes('de '+c.nombre+'?'))||places.find(q=>q.opciones[q.correcta].t===c.nombre)
 const labels=choices(c.nombre,cantons.map(c=>c.nombre),i)
 const capital=capitals.find(q=>q.pregunta.includes('de '+c.nombre+'?'))
 return {origen:'mapa:'+c.id+(q?' / '+q.id:''),tipo:'silueta',pregunta:'¿De qué cantón es esta silueta?',imagen:c.id,
  pistas:['Es el contorno de un cantón suizo.',capital?'Su capital es '+capital.opciones[capital.correcta].t+'.':'En el mapa del juego está en '+c.region+'.',initial(c.nombre)],
  opciones:labels,correcta:i%4,dato:q?q.dato:'En el mapa de Suizamente, '+c.nombre+' pertenece a la región '+c.region+'.'}
}))
// Alternate topics and language directions; don't schedule 191 vocabulary days in a row.
const pool=[];while(groups.some(g=>g.length))for(const g of groups)if(g.length)pool.push(g.shift())
if(pool.length<days)throw Error('Not enough distinct approved adaptations')
const records=pool.slice(0,days),lines=['# BEGIN CALENDARIO 2026-2027 · adaptación del banco existente, solicitada por Latido.']
const audit=[]
for(const [i,m]of records.entries()){
 const fecha=new Date(Date.parse(start+'T12:00:00Z')+i*86400000).toISOString().slice(0,10)
 const fields=[fecha,m.tipo,m.pregunta,m.imagen,...m.pistas,...m.opciones.map((s,n)=>(n===m.correcta?'*':'')+s),m.dato]
 if(fields.some(s=>!s||s.includes('|')||/[\r\n<>]/.test(s)))throw Error('Invalid source field '+m.origen)
 if(new Set(m.opciones.map(s=>s.toLocaleLowerCase('es'))).size!==4)throw Error('Repeated options '+m.origen)
 if(m.pistas.some(p=>p.length>180)||m.dato.length>500)throw Error('Text limit '+m.origen)
 lines.push('# Origen: '+m.origen,fields.join(' | '))
 audit.push({fecha,origen:m.origen,tipo:m.tipo,sha256:createHash('sha256').update(fields.join(' | ')).digest('hex')})
}
lines.push('# END CALENDARIO 2026-2027')
const block=lines.join('\n'),previous=source.match(/# BEGIN CALENDARIO 2026-2027[\s\S]*?# END CALENDARIO 2026-2027/)?.[0]
if(previous&&previous!==block){
 if(!process.argv.includes('--corregir'))throw Error('Calendar already frozen. Use the explicit editorial correction workflow.')
 const old=previous.split(/\r?\n/).filter(l=>l&&!l.startsWith('#')).map(l=>l.split('|').map(s=>s.trim())),next=lines.filter(l=>!l.startsWith('#')).map(l=>l.split('|').map(s=>s.trim()))
 if(old.length!==next.length||old.some((r,i)=>r[0]!==next[i][0]||JSON.stringify(r.slice(7))!==JSON.stringify(next[i].slice(7))))throw Error('A correction cannot change dates, answer options, their order or the fact')
}
if(process.argv.includes('--escribir')){
 if(!previous)await writeFile('fuentes/misterios.txt',source.trimEnd()+'\n\n'+block+'\n')
 else if(previous!==block)await writeFile('fuentes/misterios.txt',source.replace(previous,block))
 await writeFile('fuentes/misterios-calendario-2026-2027.json',JSON.stringify({version:1,desde:start,hasta:audit.at(-1).fecha,entradas:audit},null,2)+'\n')
}
console.log(JSON.stringify({dias:records.length,desde:start,hasta:audit.at(-1).fecha,tipos:Object.fromEntries([...new Set(records.map(m=>m.tipo))].map(t=>[t,records.filter(m=>m.tipo===t).length])),escrito:process.argv.includes('--escribir')}))
