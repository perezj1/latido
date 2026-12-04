export function continuationsForHome(entries=[],config){
 return entries.filter(game=>{
  if(game.modo==='verdadero')return config.modos?.verdaderoFalso?.activo===true
  if(game.modo==='masmenos')return config.modos?.masOMenos?.activo===true
  return ['wortli','minuto','espejo','misterio'].includes(game.modo)&&config.mejoras?.[game.modo]?.activo===true&&(game.modo!=='misterio'||config.mejoras.misterio.disponibleHoy!==false)
 })
}
