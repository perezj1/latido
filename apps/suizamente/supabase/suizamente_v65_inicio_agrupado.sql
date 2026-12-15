-- Evaluate configuration once per serializer and fetch Home in one transaction.
-- Every account read still goes through the existing authorized game dispatcher.
BEGIN;
SET LOCAL lock_timeout='3s';
CREATE OR REPLACE FUNCTION suizamente_private.v2_config() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c jsonb:=suizamente_private.v10_config_base();
BEGIN
 IF current_setting('suizamente.eventos',true)='on' THEN RETURN suizamente_private.v10_config_evento(c);END IF;
 RETURN c;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v7_config_publica() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c jsonb:=suizamente_private.v2_config();
BEGIN
 RETURN jsonb_build_object('categorias',c->'categorias','ruleta',c->'ruleta','partida',c->'partida','bienvenida',c#>'{recompensas,bienvenida}',
  'quienYaJugaba',c#>'{recompensas,quienYaJugaba}','comodines',c->'comodines','tienda',c->'tienda','escudos',c->'escudos','duelo',c->'duelo',
  'niveles',c->'niveles','mapa',c->'mapa','asaltos',c->'asaltos','album',c->'album','comunidad',c->'comunidad','ranking',c->'ranking',
  'minimoVotosParaPorcentajes',c->'minimoVotosParaPorcentajes',
  'version',(SELECT coalesce((to_jsonb(conf)->>'economia_version')::integer,0) FROM suizamente_private.suizamente_configuracion conf WHERE id=true),
  'recompensasComunidad',jsonb_build_object('dia',c#>'{recompensas,preguntaDelDia}','valorar',c#>'{recompensas,valoracionPropuesta}'));
END $$;
REVOKE ALL ON FUNCTION suizamente_private.v2_config(),suizamente_private.v7_config_publica() FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.suizamente_arranque() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE identity jsonb;reads jsonb:='{}';action text;data jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'SZV2:401:Entra con tu cuenta de Latido para jugar';END IF;
 identity:=public.suizamente_v2('jugador','{}',NULL,NULL);
 IF identity->'jugador' IS NULL OR identity->'jugador'='null'::jsonb THEN RETURN identity;END IF;
 FOREACH action IN ARRAY ARRAY['partidas','misiones','liga','dia','tienda'] LOOP
  BEGIN
   data:=public.suizamente_v2(action,'{}',NULL,NULL);
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
   IF SQLERRM LIKE 'SZV2:404:%' THEN CONTINUE;END IF;
   RAISE;
  END;
  reads:=reads||jsonb_build_object(action,data);
  -- Preserve the most recent authorized balance/mission rewards in the shell.
  identity:=identity||coalesce((SELECT jsonb_object_agg(key,value) FROM jsonb_each(data)
   WHERE key=ANY(ARRAY['jugador','mapa','marco','avatares','novedades','configVersion','evento'])),'{}');
 END LOOP;
 RETURN identity||jsonb_build_object('lecturas',reads);
END $$;
REVOKE ALL ON FUNCTION public.suizamente_arranque() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.suizamente_arranque() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
