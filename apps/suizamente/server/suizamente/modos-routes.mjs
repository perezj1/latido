export function modoRoute(method,route){
 if(method==='GET'&&route==='modos/resumen')return {action:'resumen',args:{}}
 if(method==='POST'&&route==='modos/aceptar')return {action:'aceptar',args:{}}
 const m=route.match(/^modos\/(verdadero|masmenos)\/(?:(entrar|empezar)|([0-9a-f-]{36})(?:\/(responder|retar))?)$/i)
 if(!m)return null
 if(method==='POST'&&(m[2]||m[4])||method==='GET'&&m[3]&&!m[4])return {action:m[2]||m[4]||'ver',args:{modo:m[1],...(m[3]?{id:m[3]}:{})}}
 return null
}
