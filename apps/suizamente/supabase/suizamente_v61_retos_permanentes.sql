BEGIN;
-- Approved one-time challenges. Economic values come only from data/juego.json.
UPDATE suizamente_private.suizamente_configuracion SET juego=juego||jsonb_build_object('retosPermanentes','{"activo":true,"retos":[{"id":"invita-cinco","tipo":"invitaciones","icono":"compartir","titulo":"Invita a {n} personas","descripcion":"Comparte tu enlace. Cuenta cada persona distinta que lo acepte, una vez.","meta":5,"premio":{"monedas":120,"sobres":1},"accion":{"texto":"Invitar","ruta":"/suizamente/amigos?invitar=1"}},{"id":"ruleta-cinco-amigos","tipo":"amigos_ruleta","icono":"ruleta","titulo":"Ruleta con {n} amigos","descripcion":"Juega con amigos distintos. Cuenta cuando tú y la otra persona respondéis al menos una pregunta.","meta":5,"premio":{"monedas":120,"sobres":1},"accion":{"texto":"Elegir rival","ruta":"/suizamente/nueva/ruleta"}},{"id":"prueba-cinco-modos","tipo":"modos","icono":"mas-o-menos","titulo":"Prueba los {n} modos","descripcion":"Termina una ronda en El misterio del día, Wörtli, ¿Verdadero o falso?, ¿Más o menos? y El minuto suizo.","meta":5,"premio":{"monedas":60},"accion":{"texto":"Probar modos","ruta":"/suizamente/nueva"}},{"id":"juega-tres-dias","tipo":"dias","icono":"racha","titulo":"Juega en {n} días distintos","descripcion":"No hace falta que sean seguidos. Cuenta cuando juegas o participas.","meta":3,"premio":{"monedas":40},"accion":{"texto":"Jugar ahora","ruta":"/suizamente"}}]}'::jsonb) WHERE NOT juego ? 'retosPermanentes';
CREATE TABLE IF NOT EXISTS suizamente_private.retos_permanentes(
 persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,
 reto text NOT NULL,meta integer NOT NULL CHECK(meta>0),premio jsonb NOT NULL,
 avance integer NOT NULL DEFAULT 0 CHECK(avance>=0),cobrada boolean NOT NULL DEFAULT false,completada timestamptz,
 creada timestamptz NOT NULL DEFAULT clock_timestamp(),PRIMARY KEY(persona,reto)
);
CREATE TABLE IF NOT EXISTS suizamente_private.invitaciones_aceptadas(
 persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,
 invitado text NOT NULL,aceptada timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(persona,invitado),CHECK(persona<>invitado)
);
ALTER TABLE suizamente_private.retos_permanentes ENABLE ROW LEVEL SECURITY;
ALTER TABLE suizamente_private.invitaciones_aceptadas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON suizamente_private.retos_permanentes,suizamente_private.invitaciones_aceptadas FROM PUBLIC,anon,authenticated;
CREATE INDEX IF NOT EXISTS retos_preguntas_jugadas ON suizamente_private.suizamente_partida_preguntas(partida_id,jugador_id) WHERE respondida_en IS NOT NULL AND opcion IS NOT NULL AND NOT omitida AND NOT agotada;

CREATE OR REPLACE FUNCTION suizamente_private.v61_avance(actor text,kind text,target integer) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE total integer;
BEGIN
 IF kind='invitaciones' THEN
  SELECT count(*) INTO total FROM(SELECT 1 FROM suizamente_private.invitaciones_aceptadas WHERE persona=actor LIMIT target) s;
 ELSIF kind='amigos_ruleta' THEN
  SELECT count(*) INTO total FROM(
   SELECT DISTINCT other.jugador_id
   FROM suizamente_private.suizamente_partidas m
   JOIN suizamente_private.suizamente_jugadores other ON other.jugador_id=CASE WHEN m.jugador_a=actor THEN m.jugador_b ELSE m.jugador_a END
   JOIN public.profiles profile ON profile.id=other.usuario_id
   WHERE actor IN(m.jugador_a,m.jugador_b) AND other.usuario_id IS NOT NULL AND NOT other.bloqueado AND NOT other.renombrar AND NOT coalesce(profile.banned,false)
   AND EXISTS(SELECT 1 FROM suizamente_private.suizamente_amigos WHERE seguidor=actor AND seguido=other.jugador_id AND estado='aceptado')
   AND EXISTS(SELECT 1 FROM suizamente_private.suizamente_amigos WHERE seguidor=other.jugador_id AND seguido=actor AND estado='aceptado')
   AND EXISTS(SELECT 1 FROM suizamente_private.suizamente_partida_preguntas WHERE partida_id=m.id AND jugador_id=actor AND respondida_en IS NOT NULL AND opcion IS NOT NULL AND NOT omitida AND NOT agotada)
   AND EXISTS(SELECT 1 FROM suizamente_private.suizamente_partida_preguntas WHERE partida_id=m.id AND jugador_id=other.jugador_id AND respondida_en IS NOT NULL AND opcion IS NOT NULL AND NOT omitida AND NOT agotada)
   LIMIT target
  ) s;
 ELSIF kind='modos' THEN
  SELECT count(*) INTO total FROM(
   SELECT 'misterio' WHERE EXISTS(SELECT 1 FROM suizamente_private.misterio_intentos WHERE persona=actor AND terminado AND finalizado IS NOT NULL)
   UNION ALL SELECT 'wortli' WHERE EXISTS(SELECT 1 FROM suizamente_private.wortli_partidas WHERE persona=actor AND estado IN('resuelta','sin_bote') AND fin IS NOT NULL)
   UNION ALL SELECT 'verdadero' WHERE EXISTS(SELECT 1 FROM suizamente_private.modos_rondas WHERE persona=actor AND modo='verdadero' AND terminada IS NOT NULL AND posicion=jsonb_array_length(elementos) AND posicion>0)
   UNION ALL SELECT 'masmenos' WHERE EXISTS(SELECT 1 FROM suizamente_private.modos_rondas WHERE persona=actor AND modo='masmenos' AND terminada IS NOT NULL AND posicion=jsonb_array_length(elementos) AND posicion>0)
   UNION ALL SELECT 'minuto' WHERE EXISTS(SELECT 1 FROM suizamente_private.minuto_partidas p WHERE persona=actor AND estado='terminado' AND fin>=fin_previsto AND EXISTS(SELECT 1 FROM suizamente_private.minuto_respuestas a WHERE a.partida=p.id AND a.respondida IS NOT NULL AND a.opcion IS NOT NULL))
  ) s;
 ELSIF kind='dias' THEN
  SELECT count(*) INTO total FROM(
   SELECT fecha FROM suizamente_private.suizamente_actividad_dias WHERE jugador_id=actor
   UNION SELECT (finalizado AT TIME ZONE 'Europe/Zurich')::date FROM suizamente_private.misterio_intentos WHERE persona=actor AND terminado AND finalizado IS NOT NULL
   LIMIT target
  ) s;
 ELSE total:=0;
 END IF;
 RETURN least(target,coalesce(total,0));
END $$;

CREATE OR REPLACE FUNCTION suizamente_private.v61_retos(actor text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE cfg jsonb:=suizamente_private.v2_config()->'retosPermanentes';item jsonb;r suizamente_private.retos_permanentes;result jsonb:='[]';current_progress integer;
BEGIN
 IF NOT coalesce((cfg->>'activo')::boolean,false) THEN RETURN jsonb_build_object('retos','[]'::jsonb);END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(cfg->'retos') LOOP
  INSERT INTO suizamente_private.retos_permanentes(persona,reto,meta,premio) VALUES(actor,item->>'id',(item->>'meta')::integer,item->'premio') ON CONFLICT DO NOTHING;
  SELECT * INTO r FROM suizamente_private.retos_permanentes WHERE persona=actor AND reto=item->>'id' FOR UPDATE;
  item:=jsonb_set(item,'{titulo}',to_jsonb(replace(item->>'titulo','{n}',r.meta::text)));
  IF NOT r.cobrada THEN
   current_progress:=greatest(r.avance,suizamente_private.v61_avance(actor,item->>'tipo',r.meta));
   UPDATE suizamente_private.retos_permanentes SET avance=current_progress WHERE persona=actor AND reto=r.reto;
   r.avance:=current_progress;
   IF r.avance>=r.meta THEN
    IF suizamente_private.v3_anotar(actor,'reto_permanente',r.reto,coalesce((r.premio->>'monedas')::integer,0),coalesce((r.premio->>'xp')::integer,0),r.premio-'monedas'-'xp') THEN
     PERFORM suizamente_private.v7_notificar(actor,'reto_permanente',r.reto,'🎯 Reto completado: '||(item->>'titulo'),'/suizamente/misiones');
    END IF;
    UPDATE suizamente_private.retos_permanentes SET cobrada=true,completada=clock_timestamp() WHERE persona=actor AND reto=r.reto RETURNING * INTO r;
   END IF;
  END IF;
  result:=result||jsonb_build_array(item||jsonb_build_object('meta',r.meta,'premio',r.premio,'avance',r.avance,'cobrada',r.cobrada,'completada',r.completada));
 END LOOP;
 RETURN suizamente_private.v3_enriquecer(jsonb_build_object('retos',result),actor)||jsonb_build_object('marco',suizamente_private.v11_marco(actor));
END $$;

DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v61_api_base(text,jsonb,uuid,text)') IS NULL THEN
  ALTER FUNCTION public.suizamente_v2(text,jsonb,uuid,text) SET SCHEMA suizamente_private;
  ALTER FUNCTION suizamente_private.suizamente_v2(text,jsonb,uuid,text) RENAME TO v61_api_base;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_v2(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;owner text;result jsonb;
BEGIN
 IF p_action='retos_permanentes' THEN
  actor:=suizamente_private.mej_actor();
  RETURN suizamente_private.v61_retos(actor);
 END IF;
 result:=suizamente_private.v61_api_base(p_action,p_args,p_guest_id,p_guest_token);
 IF p_action='config' THEN result:=result||jsonb_build_object('retosPermanentes',suizamente_private.v2_config()->'retosPermanentes');END IF;
 IF p_action='aceptar_amigo' AND coalesce((result->>'aceptada')::boolean,false) AND coalesce((suizamente_private.v2_config()#>>'{retosPermanentes,activo}')::boolean,false) THEN
  actor:=auth.uid()::text;
  SELECT jugador_id INTO owner FROM suizamente_private.suizamente_invitaciones_amigos WHERE codigo=p_args->>'codigo';
  IF actor IS NOT NULL AND owner IS NOT NULL AND actor<>owner THEN INSERT INTO suizamente_private.invitaciones_aceptadas(persona,invitado) VALUES(owner,actor) ON CONFLICT DO NOTHING;END IF;
 END IF;
 RETURN result;
END $$;
DO $$ DECLARE r record;BEGIN
 FOR r IN SELECT p.oid::regprocedure sig FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND p.proname LIKE 'v61_%' LOOP
  EXECUTE 'REVOKE ALL ON FUNCTION '||r.sig||' FROM PUBLIC,anon,authenticated';
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
