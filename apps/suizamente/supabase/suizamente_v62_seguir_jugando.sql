BEGIN;
-- Only metadata for the owner's resumable games. No questions, answers, prizes or clocks are changed.
CREATE OR REPLACE FUNCTION suizamente_private.v62_en_curso(actor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE items jsonb:='[]';r record;kind text;label text;symbol text;hoy date:=suizamente_private.v7_hoy();
BEGIN
 FOR r IN SELECT p.*,coalesce((SELECT max(a.creada) FROM suizamente_private.modos_respuestas a WHERE a.ronda=p.id),p.creada) actividad
  FROM suizamente_private.modos_rondas p WHERE persona=actor AND dia=hoy AND terminada IS NULL AND posicion<jsonb_array_length(elementos) LOOP
  CONTINUE WHEN NOT coalesce((suizamente_private.modo55_reglas(r.modo)->>'activo')::boolean,false);
  label:=CASE r.modo WHEN 'verdadero' THEN '¿Verdadero o falso?' ELSE '¿Más o menos?' END;
  symbol:=CASE r.modo WHEN 'verdadero' THEN 'verdadero-falso' ELSE 'mas-o-menos' END;
  kind:=CASE r.modo WHEN 'verdadero' THEN 'Frase ' ELSE 'Cifra ' END;
  items:=items||jsonb_build_array(jsonb_build_object('id',r.id,'modo',r.modo,'nombre',label,'icono',symbol,'to','/suizamente/'||r.modo||'/'||r.id,
   'linea',kind||(r.posicion+1)||' de '||jsonb_array_length(r.elementos)||' · '||r.aciertos||CASE WHEN r.aciertos=1 THEN ' acierto' ELSE ' aciertos' END,
   'esperando',false,'caduca',(hoy+1)::timestamp AT TIME ZONE 'Europe/Zurich','actividad',r.actividad));
 END LOOP;
 IF suizamente_private.mej_activa('wortli') THEN
  FOR r IN SELECT p.*,coalesce((SELECT max(j.creada) FROM suizamente_private.wortli_jugadas j WHERE j.partida=p.id),p.creada) actividad FROM suizamente_private.wortli_partidas p WHERE persona=actor AND estado='jugando' LOOP
   items:=items||jsonb_build_array(jsonb_build_object('id',r.id,'modo','wortli','nombre','Wörtli','icono','wortli','to','/suizamente/wortli',
    'linea',cardinality(r.reveladas)||' de '||char_length(r.payload->>'palabra')||' letras descubiertas','esperando',false,'caduca',NULL,'actividad',r.actividad));
  END LOOP;
 END IF;
 IF suizamente_private.mej_activa('minuto') THEN
  FOR r IN SELECT * FROM suizamente_private.minuto_partidas WHERE persona=actor AND estado='jugando' AND fin_previsto>clock_timestamp() LOOP
   items:=items||jsonb_build_array(jsonb_build_object('id',r.id,'modo','minuto','nombre','El minuto suizo','icono','crono','to','/suizamente/minuto/'||r.id,
    'linea','Ronda en curso · '||r.puntos||' puntos','esperando',false,'caduca',r.fin_previsto,'actividad',r.inicio));
  END LOOP;
 END IF;
 IF suizamente_private.mej_activa('misterio') AND EXISTS(SELECT 1 FROM suizamente_private.misterios WHERE fecha=hoy) THEN
  FOR r IN SELECT * FROM suizamente_private.misterio_intentos WHERE persona=actor AND fecha=hoy AND NOT terminado LOOP
   items:=items||jsonb_build_array(jsonb_build_object('id','misterio-'||hoy,'modo','misterio','nombre','El misterio del día','icono','misterio','to','/suizamente/misterio',
    'linea','Tu misterio de hoy sin terminar','esperando',false,'caduca',(hoy+1)::timestamp AT TIME ZONE 'Europe/Zurich','actividad',hoy::timestamp AT TIME ZONE 'Europe/Zurich'));
  END LOOP;
 END IF;
 IF suizamente_private.mej_activa('espejo') THEN
  FOR r IN SELECT p.id,p.caduca,j.terminado,j.respuestas,j.pregunta_desde,jsonb_array_length(p.preguntas) total FROM suizamente_private.espejo_retos p JOIN suizamente_private.espejo_jugadas j ON j.reto=p.id AND j.persona=actor
   WHERE actor IN(p.creador,p.rival) AND p.estado='esperando' AND p.caduca>clock_timestamp() LOOP
   items:=items||jsonb_build_array(jsonb_build_object('id',r.id,'modo','espejo','nombre','Reto espejo','icono','espejo','to','/suizamente/espejo/'||r.id,
    'linea',CASE WHEN r.terminado THEN 'Tu parte está terminada · esperando a la otra persona' ELSE 'Pregunta '||(jsonb_array_length(r.respuestas)+1)||' de '||r.total END,
    'esperando',r.terminado,'caduca',r.caduca,'actividad',r.pregunta_desde));
  END LOOP;
 END IF;
 SELECT coalesce(jsonb_agg(value ORDER BY CASE WHEN value->>'modo'='minuto' THEN 0 ELSE 1 END,(value->>'actividad')::timestamptz DESC,value->>'id'),'[]') INTO items FROM jsonb_array_elements(items);
 RETURN items;
END $$;
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v62_api_base(text,jsonb,uuid,text)') IS NULL THEN
  ALTER FUNCTION public.suizamente_v2(text,jsonb,uuid,text) SET SCHEMA suizamente_private;
  ALTER FUNCTION suizamente_private.suizamente_v2(text,jsonb,uuid,text) RENAME TO v62_api_base;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_v2(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 result:=suizamente_private.v62_api_base(p_action,p_args,p_guest_id,p_guest_token);
 IF p_action IN('partidas','inicio') AND NOT coalesce((p_args->>'terminadas')::boolean,false) AND jsonb_typeof(result)='object' THEN
  result:=result||jsonb_build_object('enCurso',CASE WHEN auth.uid() IS NULL THEN '[]'::jsonb ELSE suizamente_private.v62_en_curso(auth.uid()::text) END);
 END IF;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION suizamente_private.v62_en_curso(text),suizamente_private.v62_api_base(text,jsonb,uuid,text) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
