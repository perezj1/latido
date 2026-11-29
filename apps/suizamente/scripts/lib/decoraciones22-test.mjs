import {readFile} from 'node:fs/promises'
export async function qualifyDecorations(db,actor,rival){
 const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'))
 const match=(await db.query("INSERT INTO suizamente_private.suizamente_partidas(jugador_a,jugador_b,estado,ganador,plazo,reglas) SELECT $1,$2,'terminada',$1,now(),$3::jsonb FROM generate_series(1,50) RETURNING id",[actor,rival,JSON.stringify(config)])).rows[0].id
 for(const [i,cat]of ['dia','cultura','comida'].entries())await db.query("INSERT INTO suizamente_private.suizamente_partida_preguntas(partida_id,jugador_id,n,modo,categoria,pregunta_id,payload,orden,vence_en,acierto,respondida_en) SELECT $1,$2,n+$3,'normal',$4,'fixture-'||n,'{}',ARRAY[0,1,2,3]::smallint[],now(),true,now() FROM generate_series(1,100) n",[match,actor,i*100,cat])
 for(const r of config.mapa.regiones)for(const c of r.cantones)await db.query("INSERT INTO suizamente_private.suizamente_mapa VALUES($1,1,$2,3) ON CONFLICT DO NOTHING",[actor,c.id])
 await db.query("SELECT suizamente_private.v3_anotar($1,'vuelta','fixture-1')",[actor])
 await db.query("INSERT INTO suizamente_private.suizamente_asaltos(jugador_id,pregunta_origen,fecha,region,canton,nivel_inicial,reglas,estado,acierto) SELECT $1,n,current_date,0,'LU',1,'{}','resuelto',true FROM generate_series(1,5) n",[actor])
 await db.query("INSERT INTO suizamente_private.suizamente_actividad_dias(jugador_id,fecha) SELECT $1,suizamente_private.v7_hoy()-n FROM generate_series(0,13) n ON CONFLICT DO NOTHING",[actor])
 for(const date of ['2026-07-31','2026-12-20'])await db.query('INSERT INTO suizamente_private.suizamente_actividad_dias(jugador_id,fecha) VALUES($1,$2) ON CONFLICT DO NOTHING',[actor,date])
 await db.query("INSERT INTO suizamente_private.minuto_partidas(persona,clave,inicio,fin_previsto,fin,estado,puntos,reglas,premiada,numero_dia) VALUES($1,gen_random_uuid(),now()-interval '1 minute',now(),now(),'terminado',200,$2::jsonb,false,1)",[actor,JSON.stringify(config.mejoras.minuto)])
 await db.query("INSERT INTO suizamente_private.espejo_retos(creador,rival,preguntas,caduca,estado,reglas,resultado,clave) SELECT $1,$2,'[]',now(),'jugado',$3::jsonb,jsonb_build_object('ganador',$1::text),gen_random_uuid() FROM generate_series(1,5)",[actor,rival,JSON.stringify(config.mejoras.espejo)])
 const fixture={pregunta:'Solo pruebas',pistas:['Uno','Dos','Tres'],opciones:['A','B','C','D'],correcta:0,dato:'Solo pruebas'}
 await db.query("INSERT INTO suizamente_private.misterios(fecha,payload) SELECT suizamente_private.v7_hoy()-n,$1::jsonb FROM generate_series(0,6) n ON CONFLICT DO NOTHING",[JSON.stringify(fixture)])
 await db.query("INSERT INTO suizamente_private.misterio_intentos(persona,fecha,resuelto,terminado) SELECT $1,suizamente_private.v7_hoy()-n,true,true FROM generate_series(0,6) n ON CONFLICT DO NOTHING",[actor])
}
