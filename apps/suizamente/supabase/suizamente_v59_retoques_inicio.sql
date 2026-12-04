BEGIN;
ALTER TABLE suizamente_private.suizamente_jugadores ADD COLUMN IF NOT EXISTS negocio_llamada_oculta_hasta timestamptz;
UPDATE suizamente_private.negocios_configuracion SET config=jsonb_set(config,'{llamadaInicio}','{"activo":true,"ocultarDias":30}') WHERE id AND NOT config ? 'llamadaInicio';
CREATE OR REPLACE FUNCTION suizamente_private.ret59_llamada(actor text,p_ahora timestamptz DEFAULT clock_timestamp()) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('mostrar',coalesce((suizamente_private.neg_config()->>'activo')::boolean,false)
  AND coalesce((suizamente_private.neg_config()#>>'{llamadaInicio,activo}')::boolean,false)
  AND EXISTS(SELECT 1 FROM suizamente_private.suizamente_jugadores WHERE jugador_id=actor AND coalesce(negocio_llamada_oculta_hasta,'-infinity')<=p_ahora)
  AND NOT EXISTS(SELECT 1 FROM suizamente_private.negocios WHERE persona=actor AND estado IN('revision','cambios','activo'))
  AND NOT EXISTS(SELECT 1 FROM suizamente_private.negocio_espera WHERE persona=actor),
  'ocultarDias',(suizamente_private.neg_config()#>>'{llamadaInicio,ocultarDias}')::integer)
$$;
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.ret59_cofre_base(uuid,text)') IS NULL THEN ALTER FUNCTION suizamente_private.v5_cofre_ver(uuid,text) RENAME TO ret59_cofre_base;END IF;
 IF to_regprocedure('suizamente_private.ret59_api_base(text,jsonb,uuid,text)') IS NULL THEN
  ALTER FUNCTION public.suizamente_v2(text,jsonb,uuid,text) SET SCHEMA suizamente_private;
  ALTER FUNCTION suizamente_private.suizamente_v2(text,jsonb,uuid,text) RENAME TO ret59_api_base;
 END IF;
 IF to_regprocedure('suizamente_private.ret59_negocios_base(text,jsonb,uuid,text)') IS NULL THEN
  ALTER FUNCTION public.suizamente_negocios(text,jsonb,uuid,text) SET SCHEMA suizamente_private;
  ALTER FUNCTION suizamente_private.suizamente_negocios(text,jsonb,uuid,text) RENAME TO ret59_negocios_base;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v5_cofre_ver(cid uuid,actor text) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE data jsonb;chest suizamente_private.suizamente_cofres;origin text;opponent text;region_name text;
BEGIN
 data:=suizamente_private.ret59_cofre_base(cid,actor);IF data IS NULL THEN RETURN NULL;END IF;
 SELECT * INTO chest FROM suizamente_private.suizamente_cofres WHERE id=cid AND jugador_id=actor;
 IF chest.tipo='victoria' THEN
  SELECT j.apodo INTO opponent FROM suizamente_private.suizamente_partidas m JOIN suizamente_private.suizamente_jugadores j ON j.jugador_id=CASE WHEN m.jugador_a=actor THEN m.jugador_b ELSE m.jugador_a END WHERE m.id=CASE WHEN chest.ref ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN chest.ref::uuid END AND actor IN(m.jugador_a,m.jugador_b);
  origin:='De tu victoria'||CASE WHEN opponent IS NOT NULL THEN ' contra '||opponent ELSE '' END;
 ELSIF chest.tipo='region' THEN
  IF chest.ref ~ '^\d+:\d+$' THEN region_name:=suizamente_private.v2_config()#>>ARRAY['mapa','regiones',split_part(chest.ref,':',2),'nombre'];END IF;
  origin:=CASE WHEN region_name IS NOT NULL THEN 'De la región '||region_name ELSE 'De una región completada' END;
 ELSIF chest.tipo='misiones' THEN origin:='De tus misiones diarias';
 ELSE origin:=chest.titulo;END IF;
 RETURN data||jsonb_build_object('origen',origin);
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_v2(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE data jsonb;actor text:=auth.uid()::text;
BEGIN
 data:=suizamente_private.ret59_api_base(p_action,p_args,p_guest_id,p_guest_token);
 IF actor IS NOT NULL AND p_action IN('inicio','partidas') THEN
  data:=data||jsonb_build_object('cofres',coalesce(data#>'{mapa,cofres}',(SELECT coalesce(jsonb_agg(suizamente_private.v5_cofre_ver(id,actor) ORDER BY creado_en,id),'[]') FROM suizamente_private.suizamente_cofres WHERE jugador_id=actor AND abierto_en IS NULL)),'llamadaNegocio',suizamente_private.ret59_llamada(actor));
 END IF;
 RETURN data;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_negocios(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;days integer;
BEGIN
 IF p_action='llamada_inicio_ocultar' THEN
  actor:=suizamente_private.mej_actor();PERFORM pg_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
  IF NOT coalesce((suizamente_private.neg_config()->>'activo')::boolean,false) OR NOT coalesce((suizamente_private.neg_config()#>>'{llamadaInicio,activo}')::boolean,false) THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
  days:=(suizamente_private.neg_config()#>>'{llamadaInicio,ocultarDias}')::integer;
  UPDATE suizamente_private.suizamente_jugadores SET negocio_llamada_oculta_hasta=clock_timestamp()+make_interval(days=>days) WHERE jugador_id=actor;
  RETURN jsonb_build_object('llamadaNegocio',suizamente_private.ret59_llamada(actor));
 END IF;
 RETURN suizamente_private.ret59_negocios_base(p_action,p_args,p_guest_id,p_guest_token);
END $$;
REVOKE ALL ON FUNCTION suizamente_private.ret59_llamada(text,timestamptz),suizamente_private.ret59_cofre_base(uuid,text),suizamente_private.v5_cofre_ver(uuid,text),suizamente_private.ret59_api_base(text,jsonb,uuid,text),suizamente_private.ret59_negocios_base(text,jsonb,uuid,text) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suizamente_v2(text,jsonb,uuid,text) TO anon,authenticated;
REVOKE ALL ON FUNCTION public.suizamente_negocios(text,jsonb,uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.suizamente_negocios(text,jsonb,uuid,text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
