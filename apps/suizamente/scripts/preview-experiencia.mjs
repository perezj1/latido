import {startSuizamentePreview} from './lib/suizamente-v2-preview.mjs'
import {A,B,C,call} from './lib/suizamente-v2-test-db.mjs'
const solo=process.argv.find(a=>a.startsWith('--solo='))?.slice(7),keys=['mapaRegiones','juegaAhora','finales','compartir','primeraSesion']
if(solo&&!keys.includes(solo))throw Error('Interruptor desconocido: '+solo)
const experiencia=process.argv.includes('--apagada')?false:solo?{[solo]:true}:true
const preview=await startSuizamentePreview(Number(process.env.SUIZAMENTE_QA_PORT||5814),{demo:true,hmr:false,experiencia,mejoras:{minuto:true,espejo:true,misterio:true,decorar:true,unToque:true,wortli:true},misterioHoy:true})
for(const id of [A,B,C])await call(preview.db,id,'regalo')
for(const friend of [B,C])await preview.db.query("INSERT INTO suizamente_private.suizamente_amigos(seguidor,seguido,estado) VALUES($1,$2,'aceptado'),($2,$1,'aceptado') ON CONFLICT DO NOTHING",[A,friend])
await preview.db.query("INSERT INTO suizamente_private.suizamente_mapa(jugador_id,vuelta,canton,nivel) SELECT $1,1,c->>'id',3 FROM suizamente_private.suizamente_configuracion,LATERAL jsonb_array_elements(juego#>'{mapa,regiones,0,cantones}') c ON CONFLICT(jugador_id,vuelta,canton) DO UPDATE SET nivel=3",[A])
await preview.db.exec('UPDATE suizamente_private.suizamente_novedades SET leida=true')
console.log('Experiencia · PostgreSQL temporal, sin Supabase remoto: '+preview.origin+'/__suizamente_qa?cuenta=alex')
console.log('Bienvenida: /suizamente/primera-vez?repetir=1. Lu en otra ventana privada para partidas y retos.')
console.log('Interruptores: '+JSON.stringify(experiencia)+'. Los datos desaparecen al cerrar este proceso.')
let closing=false
async function close(){if(closing)return;closing=true;await preview.close();process.exit(0)}
process.on('SIGINT',close);process.on('SIGTERM',close)
