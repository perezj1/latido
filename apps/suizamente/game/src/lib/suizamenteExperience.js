import {roulettePath} from './suizamenteModes.js'
export const experienceOn=(config,key)=>config?.experiencia?.[key]===true
export const smallExperienceNotice=n=>['mision','logro','liga','nivel','carta_repetida','cartas_repetidas','duplicada'].includes(n.tipo)
const summaryKey=owner=>'suizamente:experiencia:resumen:'+owner
const summaries=new Map()
export function savedExperienceNotices(owner){if(!owner)return [];if(summaries.has(owner))return summaries.get(owner);try{const items=JSON.parse(localStorage.getItem(summaryKey(owner))||'[]'),safe=Array.isArray(items)?items.filter(n=>n.id!=null&&smallExperienceNotice(n)):[];summaries.set(owner,safe);return safe}catch{return []}}
export function saveExperienceNotices(owner,items){if(!owner)return;summaries.set(owner,items);try{localStorage.setItem(summaryKey(owner),JSON.stringify(items))}catch{/* The account-scoped in-memory summary remains available. */}}
export function nextTurn(matches=[]){return matches.filter(m=>m.estado==='jugando'&&m.teToca&&m.rival).sort((a,b)=>(b.tusSellos?.length||0)-(a.tusSellos?.length||0)||(b.tuBarra||0)-(a.tuBarra||0)||Date.parse(a.plazo)-Date.parse(b.plazo))[0]||null}
export function regionStates(config,map,decorations=[]){return config.mapa.regiones.map((region,index)=>{
 const done=region.cantones.reduce((n,k)=>n+(map.niveles[k.id]||0),0),total=region.cantones.length*config.mapa.nivelesPorCanton
 return {...region,index,done,total,current:index===map.region,complete:index<map.region&&done===total,decorations:decorations.filter(d=>d.vuelta===map.vuelta&&region.cantones.some(k=>k.id===d.canton)).length}
})}
export function firstSessionHero(hero,matches=[],history=[],config){
 if(!matches.length&&!history.length)return {id:'nueva',titulo:'Juega tu primera partida',linea:'Empiezas tú: gira la ruleta',to:roulettePath(config)}
 if(hero?.id==='misterio'&&!nextTurn(matches)){
  // Existing list is ordered by creation descending within each turn group.
  const waiting=matches.find(m=>m.estado==='jugando'&&!m.teToca&&m.rival)
  if(waiting)return {...hero,linea:'Mientras '+waiting.rival.apodo+' juega su turno'}
 }
 return hero
}
