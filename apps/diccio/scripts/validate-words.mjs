import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {LEVELS} from '../src/levels.js';
const data=file=>JSON.parse(readFileSync('src/data/'+file+'.json','utf8'));
const words=data('palabras').palabras;
const topics=new Set(data('temas').temas.map(t=>t.id));
const ids=new Set(),keys=new Set(),issues=new Map();
function report(rule,p){
 if(!issues.has(rule))issues.set(rule,[]);
 issues.get(rule).push(p.id);
}
for(const p of words){
 const key=p.palabra?.normalize('NFC').toLowerCase()+'|'+p.tipo;
 if(ids.has(p.id))report('ID repetido',p);
 if(keys.has(key))report('Palabra y tipo repetidos',p);
 ids.add(p.id);keys.add(key);
 for(const k of ['id','tema','tipo','palabra','es','ejemplo','ejemploEs','nivel','ipa']){
  if(!p[k]?.trim())report('Falta '+k,p);
 }
 if(!LEVELS.includes(p.nivel)||!topics.has(p.tema))report('Nivel o tema',p);
 if(!['der','die','das','v','a','e','d','i'].includes(p.tipo))report('Tipo',p);
 if(/ß/i.test(JSON.stringify(p)))report('Ortografía suiza',p);
 if(!/^[^*]*\*[^*]+\*[^*]*$/.test(p.ejemplo))report('Resaltado',p);
 if(p.ejemplo?.trim().split(/\s+/).length>10)report('Ejemplo largo',p);
 if(['der','die','das'].includes(p.tipo)&&!p.extra)report('Plural pendiente',p);
 if(p.tipo==='v'&&!p.extra)report('Pasado pendiente',p);
}
mkdirSync('output/diccio/26',{recursive:true});
writeFileSync('output/diccio/26/validacion.json',JSON.stringify(Object.fromEntries(issues),null,2));
console.log(words.length,'entradas');
for(const [rule,list] of issues)console.log(rule,list.length);
if(issues.size)process.exitCode=1;
