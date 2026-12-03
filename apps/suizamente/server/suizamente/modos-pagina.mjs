// The JSON file remains the deploy-time source for visibility and ordering.
export function modePageView(data,modos,mejoras){
 const settings=modos?.nuevaPartida||{},enabled=m=>['verdaderoFalso','masOMenos'].includes(m.clave)?modos?.[m.clave]?.activo===true:mejoras?.[m.clave]?.activo===true
 const ordered=(items,order=[])=>items.filter(enabled).sort((a,b)=>{const rank=m=>order.includes(m.clave)?order.indexOf(m.clave):order.length;return rank(a)-rank(b)})
 const solo=ordered(data.solo||[],settings.ordenSolo),paraDos=ordered(data.paraDos||[],settings.ordenParaDos)
 return {...data,solo,paraDos,totalRetos:[...solo,...paraDos].reduce((n,m)=>n+(typeof m.globo==='number'?m.globo:0),0)}
}
