-- Preserve achievement progress while replacing twelve category scans with two.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v66_avances_anterior(text)') IS NULL THEN
  EXECUTE replace(pg_get_functiondef('suizamente_private.v3_avances(text)'::regprocedure),
   'FUNCTION suizamente_private.v3_avances(', 'FUNCTION suizamente_private.v66_avances_anterior(');
 END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v3_avances(actor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE games integer;wins integer;categories jsonb;shielded integer;collections integer;
 max_level integer:=(suizamente_private.v2_config()#>>'{mapa,nivelesPorCanton}')::integer;
BEGIN
 SELECT count(*),count(*) FILTER(WHERE ganador=actor) INTO games,wins
 FROM suizamente_private.suizamente_partidas WHERE actor IN(jugador_a,jugador_b);
 SELECT jsonb_object_agg(c.achievement,coalesce(t.n,0)) INTO categories
 FROM (VALUES('idioma','poliglota'),('cultura','folclore'),('comida','gourmet'),('papeles','papeleo'),('casa','vecindad'),('dia','puntualidad')) c(category,achievement)
 LEFT JOIN (
  SELECT categoria,sum(n)::integer n FROM (
   SELECT categoria,count(*) n FROM suizamente_private.suizamente_partida_preguntas
    WHERE jugador_id=actor AND acierto AND NOT omitida GROUP BY categoria
   UNION ALL
   SELECT categoria,count(*) n FROM suizamente_private.suizamente_asaltos
    WHERE jugador_id=actor AND acierto AND respondida_en IS NOT NULL GROUP BY categoria
  ) s GROUP BY categoria
 ) t ON t.categoria=c.category;
 SELECT count(*) FILTER(WHERE motivo='asalto_recibido' AND (detalle->>'escudo')::boolean),
  count(*) FILTER(WHERE motivo='coleccion') INTO shielded,collections
 FROM suizamente_private.suizamente_movimientos WHERE jugador_id=actor AND motivo IN('asalto_recibido','coleccion');
 RETURN jsonb_build_object('llegada',games,'permiso_b',wins,'permiso_c',wins,'pasaporte',wins,
  'constancia',suizamente_private.v3_racha(actor),
  'duelista',(SELECT count(*) FROM suizamente_private.suizamente_duelos_sello WHERE ganador=actor AND estado='terminado'),
  'suiza_entera',(SELECT count(*) FROM suizamente_private.suizamente_mapa WHERE jugador_id=actor AND vuelta=1 AND nivel=max_level),
  'coleccionista',collections,'muralla',shielded,
  'autoria',(SELECT count(*) FROM suizamente_private.suizamente_propuestas WHERE jugador_id=actor AND pregunta_id IS NOT NULL))||categories;
END $$;
REVOKE ALL ON FUNCTION suizamente_private.v3_avances(text),suizamente_private.v66_avances_anterior(text) FROM PUBLIC,anon,authenticated;
COMMIT;
