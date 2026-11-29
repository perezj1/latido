BEGIN;
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.avis49_reclamar_base(uuid)') IS NULL THEN ALTER FUNCTION public.suizamente_push_reclamar(uuid) SET SCHEMA suizamente_private;ALTER FUNCTION suizamente_private.suizamente_push_reclamar(uuid) RENAME TO avis49_reclamar_base;END IF;
 IF to_regprocedure('suizamente_private.avis49_programar_base(timestamptz)') IS NULL THEN ALTER FUNCTION public.suizamente_mejoras_avisos(timestamptz) SET SCHEMA suizamente_private;ALTER FUNCTION suizamente_private.suizamente_mejoras_avisos(timestamptz) RENAME TO avis49_programar_base;END IF;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_push_reclamar(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n public.suizamente_notificaciones;settings jsonb;key text;ideas boolean;mystery boolean;
BEGIN
 SELECT * INTO n FROM public.suizamente_notificaciones WHERE id=p_id;
 IF NOT FOUND THEN RETURN NULL;END IF;
 SELECT j.ajustes->'avisos',coalesce(a.ideas,false),coalesce(a.misterio,false) INTO settings,ideas,mystery FROM suizamente_private.suizamente_jugadores j LEFT JOIN suizamente_private.mejoras_ajustes a ON a.persona=j.jugador_id WHERE j.usuario_id=n.recipient_id;
 IF n.source_id LIKE 'idea:%' AND NOT coalesce(ideas,false) OR n.source_id LIKE 'misterio_nuevo:%' AND NOT coalesce(mystery,false) THEN RETURN NULL;END IF;
 key:=CASE WHEN n.kind IN('suizamente_turno','suizamente_plazo') THEN 'turnos' WHEN n.kind='suizamente_asalto' OR n.source_id LIKE 'asalto:%' THEN 'asaltos'
  WHEN n.source_id LIKE 'idea:%' OR n.source_id LIKE 'misterio_nuevo:%' THEN NULL
  WHEN n.source_id LIKE 'reto_dia:%' THEN 'retoDia' WHEN n.source_id LIKE 'espejo_%' OR n.source_id LIKE 'minuto_%' THEN 'retos' ELSE 'novedades' END;
 IF coalesce((settings->>key)::boolean,true)=false THEN RETURN NULL;END IF;
 RETURN suizamente_private.avis49_reclamar_base(p_id);
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_mejoras_avisos(p_ahora timestamptz DEFAULT clock_timestamp()) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;d date:=(p_ahora AT TIME ZONE 'Europe/Zurich')::date;h time:=(p_ahora AT TIME ZONE 'Europe/Zurich')::time;a record;c jsonb:=suizamente_private.mej_config();quiet boolean;
BEGIN
 result:=suizamente_private.avis49_programar_base(p_ahora);
 FOR a IN SELECT j.jugador_id,coalesce(s.sin_noches,true) sin_noches FROM suizamente_private.suizamente_jugadores j
  LEFT JOIN suizamente_private.mejoras_ajustes s ON s.persona=j.jugador_id
  WHERE j.usuario_id IS NOT NULL AND NOT j.bloqueado AND NOT j.renombrar AND coalesce((j.ajustes#>>'{avisos,retoDia}')::boolean,false)
  AND NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=j.usuario_id AND p.banned)
  AND NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_dia_votos v WHERE v.jugador_id=j.jugador_id AND v.fecha=d)
  AND NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_novedades v WHERE v.jugador_id=j.jugador_id AND v.tipo='reto_dia' AND v.ref=d::text) LOOP
  quiet:=a.sin_noches AND CASE WHEN (c#>>'{unToque,sinAvisosDe}')::time>(c#>>'{unToque,sinAvisosHasta}')::time THEN h>=(c#>>'{unToque,sinAvisosDe}')::time OR h<(c#>>'{unToque,sinAvisosHasta}')::time ELSE h>=(c#>>'{unToque,sinAvisosDe}')::time AND h<(c#>>'{unToque,sinAvisosHasta}')::time END;
  IF quiet THEN CONTINUE;END IF;
  PERFORM suizamente_private.v7_dia(d);
  IF EXISTS(SELECT 1 FROM suizamente_private.suizamente_dia WHERE fecha=d) THEN PERFORM suizamente_private.v7_notificar(a.jugador_id,'reto_dia',d::text,'El reto del día ya está disponible','/suizamente/pregunta-del-dia');END IF;
 END LOOP;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.suizamente_push_reclamar(uuid),public.suizamente_mejoras_avisos(timestamptz),suizamente_private.avis49_reclamar_base(uuid),suizamente_private.avis49_programar_base(timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.suizamente_push_reclamar(uuid),public.suizamente_mejoras_avisos(timestamptz) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
