const HOME='/suizamente'
// These routes are actions or saved game sessions, rather than destinations for Back.
export const transientGameRoute=path=>/^\/suizamente\/(?:perfil\/(?:nuevo|editar)|proponer|verdadero|masmenos|wortli|misterio|(?:partida|minuto|espejo|asalto)\/[^/?]+|negocios\/(?:alta|[^/?]+\/(?:datos|figura|oferta|pregunta|baja)))(?:[/?]|$)/.test(path)
export function previousScreenIndex(entries,index,departed){
 for(let next=index-1;next>0;next--){const entry=entries[next];if(entry&&!entry.transient&&entry.path!==departed)return next}
 return 0
}
export function readScreenHistory(storage){try{const value=JSON.parse(storage.getItem('suizamente:historial-pantallas')||'{}');return Object.fromEntries(Object.entries(value).filter(([index,item])=>/^\d+$/.test(index)&&typeof item?.path==='string'&&/^\/suizamente(?:[/?]|$)/.test(item.path)))}catch{return {0:{path:HOME,transient:false}}}}
