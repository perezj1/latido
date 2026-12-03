// Labels can render with the public configuration; personal counters arrive later.
export const modesPageEnabled=config=>config?.modos?.nuevaPartida?.activo===true
export const roulettePath=config=>modesPageEnabled(config)?'/suizamente/nueva/ruleta':'/suizamente/nueva'
export const modeDescriptions={minuto:'Acierta todo lo que puedas en 60 s',wortli:'Adivina una palabra en alemán o suizo alemán',misterio:'Uno nuevo cada día. Descúbrelo con pistas',espejo:'Las mismas preguntas, cada persona cuando quiera',ruleta:'Gira la ruleta y juega contra un rival'}
export const modeDescription=m=>['verdadero','masmenos','minuto'].includes(m.id)?m.linea||modeDescriptions[m.id]:modeDescriptions[m.id]
export const modeChip=m=>m.ficha??(['verdadero','masmenos'].includes(m.id)?(m.nuevo?'Nuevo':''):m.id==='wortli'?'Letra a letra':m.id==='espejo'&&(!m.linea||m.linea==='Las mismas preguntas, cuando quieras')?'Sin turnos':m.linea)
export function homeModes(modes){
 const order=['wortli','verdadero','masmenos','minuto','ruleta','misterio','espejo']
 const items=[...modes.filter(m=>m.id!=='ruleta'),{id:'ruleta',nombre:'Ruleta',linea:'Empieza una partida nueva',icono:'dado',to:'/suizamente/nueva'}]
 const rank=id=>order.includes(id)?order.indexOf(id):order.length
 return items.sort((a,b)=>rank(a.id)-rank(b.id))
}
export function initialModes(config){
 const flags=config?.mejoras||{},modes=[]
 if(flags.minuto?.activo)modes.push({id:'minuto',nombre:'El minuto suizo',linea:flags.minuto.segundos+' segundos para jugar',icono:'crono',to:'/suizamente/minuto'})
 if(flags.espejo?.activo)modes.push({id:'espejo',nombre:'Reto espejo',linea:'Las mismas preguntas, cuando quieras',icono:'espejo',to:'/suizamente/espejo'})
 if(flags.misterio?.activo&&flags.misterio.disponibleHoy)modes.push({id:'misterio',nombre:'El misterio del día',linea:'Nuevo · '+flags.misterio.pistas+' pistas',icono:'misterio',to:'/suizamente/misterio'})
 if(flags.wortli?.activo)modes.push({id:'wortli',nombre:'Wörtli',linea:'Un toque y a jugar',icono:'wortli',to:'/suizamente/wortli'})
 return flags.wortli?.activo?modes.sort((a,b)=>['minuto','wortli','misterio','espejo'].indexOf(a.id)-['minuto','wortli','misterio','espejo'].indexOf(b.id)):modes
}
