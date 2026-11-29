BEGIN;
CREATE INDEX IF NOT EXISTS suizamente_decoraciones_aciertos ON suizamente_private.suizamente_partida_preguntas(jugador_id,categoria) WHERE acierto AND NOT omitida;
CREATE INDEX IF NOT EXISTS suizamente_decoraciones_espejo ON suizamente_private.espejo_retos((resultado->>'ganador')) WHERE estado='jugado';
CREATE INDEX IF NOT EXISTS suizamente_decoraciones_minuto ON suizamente_private.minuto_partidas(persona,puntos DESC) WHERE estado='terminado';
-- Preserve the eight-type readers/actions. New definitions extend them only.
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.decor47_contadores_base(text)') IS NULL THEN ALTER FUNCTION suizamente_private.mej_decorar_contadores(text) RENAME TO decor47_contadores_base;END IF;
 IF to_regprocedure('suizamente_private.decor47_vista_base(text,text)') IS NULL THEN ALTER FUNCTION suizamente_private.mej_decorar_vista(text,text) RENAME TO decor47_vista_base;END IF;
 IF to_regprocedure('suizamente_private.decor47_accion_base(text,text,jsonb)') IS NULL THEN ALTER FUNCTION suizamente_private.mej_decorar(text,text,jsonb) RENAME TO decor47_accion_base;END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decoracion_disponible(t jsonb) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT t#>>'{condicion,mejora}' IS NULL OR suizamente_private.mej_activa(t#>>'{condicion,mejora}')
$$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decorar_contadores(actor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE stats jsonb:=suizamente_private.decor47_contadores_base(actor);cats jsonb;regions jsonb;wins integer;record integer;streak integer;
BEGIN
 SELECT coalesce(jsonb_object_agg(categoria,n),'{}') INTO cats FROM(
  SELECT categoria,count(*) n FROM suizamente_private.suizamente_partida_preguntas WHERE jugador_id=actor AND acierto AND NOT omitida GROUP BY categoria) a;
 SELECT coalesce(jsonb_object_agg(r->>'nombre',CASE WHEN
  EXISTS(SELECT 1 FROM suizamente_private.suizamente_cofres WHERE jugador_id=actor AND tipo='region' AND split_part(ref,':',2)=(i-1)::text)
  OR EXISTS(SELECT 1 FROM suizamente_private.suizamente_mapa m WHERE m.jugador_id=actor GROUP BY m.vuelta HAVING NOT EXISTS(
   SELECT 1 FROM jsonb_array_elements(r->'cantones') c WHERE NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_mapa k WHERE k.jugador_id=actor AND k.vuelta=m.vuelta AND k.canton=c->>'id' AND k.nivel=(suizamente_private.v2_config()#>>'{mapa,nivelesPorCanton}')::integer)))
  THEN 1 ELSE 0 END),'{}') INTO regions
 FROM jsonb_array_elements(suizamente_private.v2_config()#>'{mapa,regiones}') WITH ORDINALITY a(r,i);
 SELECT count(*) INTO wins FROM suizamente_private.espejo_retos WHERE estado='jugado' AND resultado->>'ganador'=actor;
 SELECT coalesce(max(puntos),0) INTO record FROM suizamente_private.minuto_partidas WHERE persona=actor AND estado='terminado';
 SELECT coalesce(max(n),0) INTO streak FROM(SELECT count(*) n FROM(
  SELECT fecha-row_number() OVER(ORDER BY fecha)::integer g FROM suizamente_private.misterio_intentos WHERE persona=actor AND resuelto AND terminado) days GROUP BY g) runs;
 RETURN stats||jsonb_build_object('aciertosPorCategoria',cats,'regionesCompletas',regions,'espejoVictorias',wins,'minutoRecord',record,'misterioRacha',streak,
  'vueltas',greatest(suizamente_private.v11_vuelta(actor)-1,(SELECT count(*) FROM suizamente_private.suizamente_movimientos WHERE jugador_id=actor AND motivo='vuelta')),
  'asaltos',(SELECT count(*) FROM suizamente_private.suizamente_asaltos WHERE jugador_id=actor AND estado='resuelto' AND acierto));
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decorar_progreso(actor text,t jsonb,stats jsonb) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c jsonb:=t->'condicion';counter text:=c->>'contador';n integer;
BEGIN
 IF NOT suizamente_private.mej_decoracion_disponible(t) THEN RETURN 0;END IF;
 IF counter='aciertosCategoria' THEN RETURN coalesce((stats#>>ARRAY['aciertosPorCategoria',c->>'categoria'])::integer,0);
 ELSIF counter='regionCompleta' THEN RETURN coalesce((stats#>>ARRAY['regionesCompletas',c->>'region'])::integer,0);
 ELSIF counter='evento' THEN
  SELECT count(*) INTO n FROM suizamente_private.suizamente_actividad_dias WHERE jugador_id=actor AND
   CASE WHEN c->>'desde'<=c->>'hasta' THEN to_char(fecha,'MM-DD') BETWEEN c->>'desde' AND c->>'hasta'
   ELSE to_char(fecha,'MM-DD')>=c->>'desde' OR to_char(fecha,'MM-DD')<=c->>'hasta' END;
  RETURN n;
 END IF;
 RETURN coalesce((stats->>counter)::integer,0);
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decorar_desbloquear(actor text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE stats jsonb;d jsonb;added integer;
BEGIN
 IF NOT suizamente_private.mej_activa('decorar') THEN RETURN;END IF;
 stats:=suizamente_private.mej_decorar_contadores(actor);
 FOR d IN SELECT value FROM suizamente_private.mejoras_configuracion,LATERAL jsonb_array_elements(decoraciones->'tipos') LOOP
  IF suizamente_private.mej_decoracion_disponible(d) AND suizamente_private.mej_decorar_progreso(actor,d,stats)>=(d#>>'{condicion,meta}')::integer THEN
   INSERT INTO suizamente_private.persona_decoraciones(persona,decoracion) VALUES(actor,d->>'id') ON CONFLICT DO NOTHING;
   GET DIAGNOSTICS added=ROW_COUNT;
   IF added=1 THEN PERFORM suizamente_private.v3_anotar(actor,'decoracion',d->>'id');END IF;
  END IF;
 END LOOP;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decorar_vista(actor text,target text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb:=suizamente_private.decor47_vista_base(actor,target);stats jsonb;types jsonb;allowed jsonb;
BEGIN
 SELECT coalesce(jsonb_agg(t->>'id'),'[]') INTO allowed FROM suizamente_private.mejoras_configuracion,LATERAL jsonb_array_elements(decoraciones->'tipos') t WHERE suizamente_private.mej_decoracion_disponible(t);
 IF actor=target THEN
  stats:=suizamente_private.mej_decorar_contadores(actor);
  SELECT coalesce(jsonb_agg(t||jsonb_build_object('avance',suizamente_private.mej_decorar_progreso(actor,t,stats)) ORDER BY n),'[]') INTO types
  FROM jsonb_array_elements(result->'tipos') WITH ORDINALITY a(t,n) WHERE allowed ? (t->>'id');
  result:=jsonb_set(result,'{tipos}',types);
 END IF;
 RETURN result||jsonb_build_object('totalDecoraciones',jsonb_array_length(allowed),
  'conseguidas',(SELECT count(*) FROM suizamente_private.persona_decoraciones WHERE persona=target AND allowed ? decoracion),
  'puestas',(SELECT coalesce(jsonb_agg(p),'[]') FROM jsonb_array_elements(result->'puestas') p WHERE allowed ? (p->>'k')));
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_decorar(actor text,action text,args jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE ids jsonb;shown jsonb;t jsonb;
BEGIN
 IF action='momento' AND args ? 'decoraciones' THEN
  IF jsonb_typeof(args->'decoraciones')<>'array' THEN RAISE EXCEPTION 'SZV2:400:Decoraciones no válidas';END IF;
  SELECT coalesce(jsonb_agg(d->>'id'),'[]') INTO ids FROM suizamente_private.mejoras_configuracion,LATERAL jsonb_array_elements(decoraciones->'tipos') d
  WHERE suizamente_private.mej_decoracion_disponible(d) AND (args->'decoraciones') ? (d->>'id');
  WITH claimed AS(UPDATE suizamente_private.persona_decoraciones SET vista=true WHERE persona=actor AND NOT vista AND ids ? decoracion RETURNING decoracion)
  SELECT coalesce(jsonb_agg(decoracion),'[]') INTO shown FROM claimed;
  RETURN jsonb_build_object('mostrar',jsonb_array_length(shown)>0,'decoraciones',shown);
 END IF;
 IF action='poner' THEN
  SELECT d INTO t FROM suizamente_private.mejoras_configuracion,LATERAL jsonb_array_elements(decoraciones->'tipos') d WHERE d->>'id'=args->>'decoracion';
  IF t IS NULL OR NOT suizamente_private.mej_decoracion_disponible(t) THEN RAISE EXCEPTION 'SZV2:403:Esta decoración no está disponible';END IF;
 END IF;
 RETURN suizamente_private.decor47_accion_base(actor,action,args);
END $$;
DO $$ DECLARE f regprocedure;BEGIN FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND (p.proname LIKE 'decor47_%' OR p.proname LIKE 'mej_decor%') LOOP EXECUTE 'REVOKE ALL ON FUNCTION '||f||' FROM PUBLIC,anon,authenticated';END LOOP;END $$;
COMMIT;
