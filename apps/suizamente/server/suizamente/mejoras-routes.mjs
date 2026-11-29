// Only new endpoints. Legacy routes and operations retain their original mapping.
export function mejoraRoute(method,route){
 const routes={
  'POST mejoras/wortli/entrar':'wortli/entrar','POST mejoras/wortli/empezar':'wortli/empezar',
  'GET mejoras/resumen':'resumen','GET mejoras/minuto':'minuto/inicio','POST mejoras/minuto':'minuto/empezar',
  'GET mejoras/espejo':'espejo/inicio','POST mejoras/espejo':'espejo/crear','POST mejoras/espejo/aceptar':'espejo/aceptar',
  'GET mejoras/misterio':'misterio/hoy','POST mejoras/misterio/pista':'misterio/pista','POST mejoras/misterio/respuesta':'misterio/respuesta',
  'GET mejoras/misterio/avisos':'misterio/avisos','PUT mejoras/misterio/avisos':'misterio/avisos_guardar',
  'GET mejoras/decorar':'decorar/inicio','POST mejoras/decorar/poner':'decorar/poner','POST mejoras/decorar/quitar':'decorar/quitar','POST mejoras/decorar/visto':'decorar/visto',
  'POST mejoras/decorar/momento':'decorar/momento',
  'GET mejoras/decorar/amigo':'decorar/visitar','PUT mejoras/decorar/gusto':'decorar/gustar',
  'GET mejoras/avisos':'avisos/inicio','PUT mejoras/avisos':'avisos/guardar',
  'PUT mejoras/libreta':'libreta/guardar',
 }
 const action=routes[method+' '+route];if(action)return {action,args:{}}
 const word=route.match(/^mejoras\/wortli\/([0-9a-f-]{36})(?:\/(letra|casilla|significado|resolver|rendir|libreta))?$/i)
 if(word&&(method==='GET'&&!word[2]||method==='POST'&&word[2]&&word[2]!=='libreta'||method==='PUT'&&word[2]==='libreta'))return {action:'wortli/'+(word[2]||'ver'),args:{id:word[1]}}
 const m=route.match(/^mejoras\/(minuto|espejo)\/([0-9a-f-]{36})(?:\/(respuesta|terminar|retar|empezar|revancha))?$/i)
 if(m&&(method==='GET'&&!m[3]||method==='POST'&&({minuto:['respuesta','terminar','retar'],espejo:['respuesta','empezar','revancha']})[m[1]].includes(m[3])))return {action:m[1]+'/'+(m[3]||'ver'),args:{id:m[2]}}
 return null
}
