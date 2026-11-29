import {readFile} from 'node:fs/promises'
const records=JSON.parse(await readFile('server/suizamente/data/misterios.json','utf8')).misterios
const errors=[]
for(const m of records){
 const fail=why=>errors.push(m.fecha+': '+why)
 if(/qué significa|cómo se dice/i.test(m.pregunta)&&!/[«“][^»”]+[»”]/u.test(m.pregunta))fail('Falta la palabra o definición que hay que descubrir')
 if(/esta expresión|esta palabra|siguiente palabra|esta tradición/i.test(m.pregunta)&&!/[«“][^»”]+[»”]/u.test(m.pregunta))fail('Pregunta sin referente visible')
 if(!m.silueta&&/^(En (suizo alemán|romanche|el Tesino|la Suiza francesa)\.|Se usa en (suizo alemán|romanche|el Tesino|la Suiza francesa)\.|Su historia está relacionada con Suiza\.)$/.test(m.pistas[0]))fail('La primera pista no aporta contenido al misterio')
 if([m.pregunta,...m.pistas].some(s=>/\[…\]|\[Pista|pendiente|undefined/.test(s)))fail('Texto incompleto')
 if(new Set(m.pistas.map(p=>p.trim().toLocaleLowerCase('es'))).size!==3)fail('Pistas repetidas')
 if(m.tipo==='silueta'&&!m.silueta?.trazos?.length)fail('Falta la silueta')
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log(records.length+' mysteries with complete prompts, useful first clues and no placeholders')
