BEGIN;
CREATE TABLE IF NOT EXISTS suizamente_private.wortli_palabras(id text PRIMARY KEY,payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS suizamente_private.wortli_perfiles(
 persona text PRIMARY KEY REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,
 wortli_explicacion_vista boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS suizamente_private.wortli_partidas(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,
 clave uuid NOT NULL,palabra text NOT NULL REFERENCES suizamente_private.wortli_palabras,ciclo integer NOT NULL,payload jsonb NOT NULL,reglas jsonb NOT NULL,
 estado text NOT NULL DEFAULT 'jugando' CHECK(estado IN('jugando','resuelta','sin_bote','rendida')),bote integer NOT NULL CHECK(bote>=0),
 reveladas integer[] NOT NULL DEFAULT '{}',letras text[] NOT NULL DEFAULT '{}',fallos integer NOT NULL DEFAULT 0,resolver_fallos integer NOT NULL DEFAULT 0,
 casillas integer NOT NULL DEFAULT 0,significado boolean NOT NULL DEFAULT false,version integer NOT NULL DEFAULT 0,
 creada timestamptz NOT NULL DEFAULT clock_timestamp(),fin timestamptz,fecha_resuelta date,premio jsonb NOT NULL DEFAULT '{}',UNIQUE(persona,clave)
);
CREATE UNIQUE INDEX IF NOT EXISTS wortli_una_activa ON suizamente_private.wortli_partidas(persona) WHERE estado='jugando';
CREATE INDEX IF NOT EXISTS wortli_ciclos ON suizamente_private.wortli_partidas(persona,ciclo,palabra);
CREATE INDEX IF NOT EXISTS wortli_premios_dia ON suizamente_private.wortli_partidas(persona,fecha_resuelta) WHERE estado='resuelta';
CREATE INDEX IF NOT EXISTS wortli_porcentaje ON suizamente_private.wortli_partidas(palabra,estado) WHERE estado<>'jugando';
CREATE TABLE IF NOT EXISTS suizamente_private.wortli_jugadas(
 partida uuid NOT NULL REFERENCES suizamente_private.wortli_partidas ON DELETE CASCADE,clave uuid NOT NULL,accion text NOT NULL,entrada jsonb NOT NULL,respuesta jsonb NOT NULL,
 creada timestamptz NOT NULL DEFAULT clock_timestamp(),PRIMARY KEY(partida,clave)
);
ALTER TABLE suizamente_private.wortli_palabras ENABLE ROW LEVEL SECURITY;
ALTER TABLE suizamente_private.wortli_perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE suizamente_private.wortli_partidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE suizamente_private.wortli_jugadas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON suizamente_private.wortli_palabras,suizamente_private.wortli_perfiles,suizamente_private.wortli_partidas,suizamente_private.wortli_jugadas FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION suizamente_private.wort50_normalizar(s text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path='' AS $$ SELECT upper(regexp_replace(normalize(s,NFC),'\s','','g')) $$;
CREATE OR REPLACE FUNCTION suizamente_private.wort50_vista(pid uuid,actor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.wortli_partidas;word text;cells jsonb;paid integer;responses integer;solved integer;result jsonb;
BEGIN
 SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE id=pid AND persona=actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Palabra no encontrada';END IF;
 word:=suizamente_private.wort50_normalizar(p.payload->>'palabra');
 SELECT jsonb_agg(CASE WHEN n=ANY(p.reveladas) THEN to_jsonb(substr(word,n+1,1)) ELSE 'null'::jsonb END ORDER BY n) INTO cells FROM generate_series(0,char_length(word)-1) n;
 SELECT count(*) INTO paid FROM suizamente_private.wortli_partidas WHERE persona=actor AND fecha_resuelta=suizamente_private.v7_hoy() AND premio<>'{}';
 result:=jsonb_build_object('id',p.id,'estado',p.estado,'version',p.version,'reglas',p.reglas,'bote',p.bote,'idioma',p.payload->'idioma','emoji',p.payload->'emoji',
  'letras',char_length(word),'casillas',cells,'probadas',p.letras,'fallos',p.fallos,'resolverFallos',p.resolver_fallos,'pistasCasillas',p.casillas,
  'significadoComprado',p.significado,'costeCasilla',ceil((p.reglas->>'bote')::numeric/char_length(word)),
  'premiadasHoy',paid,'premio',p.premio,'explicacion',false);
 IF p.significado THEN result:=result||jsonb_build_object('significado',p.payload->'significado');END IF;
 IF p.estado<>'jugando' THEN
  SELECT count(*),count(*) FILTER(WHERE estado='resuelta') INTO responses,solved FROM suizamente_private.wortli_partidas WHERE palabra=p.palabra AND estado<>'jugando';
  result:=result||jsonb_build_object('palabra',p.payload->'palabra','significado',p.payload->'significado','dato',p.payload->'dato',
   'porcentaje',CASE WHEN responses>=(p.reglas->>'minimoParaPorcentaje')::integer THEN round(100.0*solved/responses) ELSE NULL END);
 END IF;
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.wort50_jugar(actor text,action text,args jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.wortli_partidas;j suizamente_private.wortli_jugadas;w suizamente_private.wortli_palabras;cycle integer;key uuid;word text;letter text;pos integer;cost integer:=0;positions integer[];result jsonb;rules jsonb:=suizamente_private.mej_config()->'wortli';seen boolean;count_today integer;
BEGIN
 INSERT INTO suizamente_private.wortli_perfiles(persona) VALUES(actor) ON CONFLICT DO NOTHING;
 IF action IN('entrar','empezar') THEN
  IF action='empezar' THEN UPDATE suizamente_private.wortli_perfiles SET wortli_explicacion_vista=true WHERE persona=actor;END IF;
  SELECT wortli_explicacion_vista INTO seen FROM suizamente_private.wortli_perfiles WHERE persona=actor;
  IF NOT seen THEN RETURN jsonb_build_object('explicacion',true,'reglas',rules);END IF;
  IF NOT coalesce(args->>'clave','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Solicitud no válida';END IF;
  key:=(args->>'clave')::uuid;
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND clave=key;
  IF FOUND THEN RETURN suizamente_private.wort50_vista(p.id,actor);END IF;
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND estado='jugando' FOR UPDATE;
  IF FOUND THEN RETURN suizamente_private.wort50_vista(p.id,actor);END IF;
  SELECT coalesce(max(ciclo),1) INTO cycle FROM suizamente_private.wortli_partidas WHERE persona=actor;
  SELECT * INTO w FROM suizamente_private.wortli_palabras b WHERE NOT EXISTS(SELECT 1 FROM suizamente_private.wortli_partidas h WHERE h.persona=actor AND h.ciclo=cycle AND h.palabra=b.id) ORDER BY random() LIMIT 1;
  IF NOT FOUND THEN cycle:=cycle+1;SELECT * INTO w FROM suizamente_private.wortli_palabras ORDER BY random() LIMIT 1;END IF;
  IF w.id IS NULL THEN RAISE EXCEPTION 'SZV2:409:Pronto habrá palabras para jugar';END IF;
  INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,bote) VALUES(actor,key,w.id,cycle,w.payload,rules,(rules->>'bote')::integer) RETURNING * INTO p;
  RETURN suizamente_private.wort50_vista(p.id,actor);
 END IF;
 IF action NOT IN('ver','letra','casilla','significado','resolver','rendir') THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
 IF NOT coalesce(args->>'id','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Partida no válida';END IF;
 SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE id=(args->>'id')::uuid AND persona=actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Palabra no encontrada';END IF;
 IF action='ver' THEN RETURN suizamente_private.wort50_vista(p.id,actor);END IF;
 IF NOT coalesce(args->>'clave','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Solicitud no válida';END IF;
 key:=(args->>'clave')::uuid;
 SELECT * INTO j FROM suizamente_private.wortli_jugadas WHERE partida=p.id AND clave=key;
 IF FOUND THEN IF j.accion<>action OR j.entrada<>args THEN RAISE EXCEPTION 'SZV2:409:La solicitud ya se usó';END IF;RETURN j.respuesta;END IF;
 IF p.estado<>'jugando' THEN RAISE EXCEPTION 'SZV2:409:Esta palabra ya ha terminado';END IF;
 IF NOT coalesce(args->>'version','') ~ '^[0-9]+$' THEN RAISE EXCEPTION 'SZV2:400:Versión no válida';END IF;
 IF (args->>'version')::integer IS DISTINCT FROM p.version THEN RAISE EXCEPTION 'SZV2:409:La palabra ha cambiado. Vuelve a abrirla';END IF;
 word:=suizamente_private.wort50_normalizar(p.payload->>'palabra');
 IF action='letra' THEN
  letter:=upper(normalize(coalesce(args->>'letra',''),NFC));
  IF char_length(letter)<>1 OR letter !~ '^[A-ZÄÖÜ]$' THEN RAISE EXCEPTION 'SZV2:400:Elige una letra del teclado';END IF;
  IF letter=ANY(p.letras) THEN RAISE EXCEPTION 'SZV2:409:Ya has probado esa letra';END IF;
  p.letras:=array_append(p.letras,letter);
  SELECT array_agg(n) INTO positions FROM generate_series(0,char_length(word)-1) n WHERE substr(word,n+1,1)=letter;
  IF positions IS NULL THEN p.fallos:=p.fallos+1;cost:=(p.reglas->>'fallo')::integer;
  ELSE p.reveladas:=ARRAY(SELECT DISTINCT n FROM unnest(p.reveladas||positions) n ORDER BY n);END IF;
 ELSIF action='casilla' THEN
  IF NOT coalesce(args->>'posicion','') ~ '^[0-9]+$' THEN RAISE EXCEPTION 'SZV2:400:Elige una casilla';END IF;
  pos:=(args->>'posicion')::integer;
  IF pos>=char_length(word) OR pos=ANY(p.reveladas) THEN RAISE EXCEPTION 'SZV2:409:Elige una casilla sin descubrir';END IF;
  p.reveladas:=array_append(p.reveladas,pos);p.casillas:=p.casillas+1;cost:=ceil((p.reglas->>'bote')::numeric/char_length(word));
 ELSIF action='significado' THEN
  IF p.significado THEN RAISE EXCEPTION 'SZV2:409:Ya has descubierto el significado';END IF;
  p.significado:=true;cost:=(p.reglas->>'significado')::integer;
 ELSIF action='resolver' THEN
  IF coalesce(args->>'palabra','')='' OR char_length(args->>'palabra')>256 THEN RAISE EXCEPTION 'SZV2:400:Escribe la palabra';END IF;
  IF suizamente_private.wort50_normalizar(args->>'palabra')=word THEN p.estado:='resuelta';
  ELSE p.resolver_fallos:=p.resolver_fallos+1;cost:=(p.reglas->>'resolverMal')::integer;END IF;
 ELSE p.estado:='rendida';END IF;
 p.bote:=greatest(0,p.bote-cost);
 IF p.bote=0 THEN p.estado:='sin_bote';ELSIF p.estado='jugando' AND cardinality(p.reveladas)=char_length(word) THEN p.estado:='resuelta';END IF;
 IF p.estado<>'jugando' THEN p.fin:=clock_timestamp();END IF;
 IF p.estado='resuelta' THEN
  p.fecha_resuelta:=suizamente_private.v7_hoy();
  SELECT count(*) INTO count_today FROM suizamente_private.wortli_partidas WHERE persona=actor AND fecha_resuelta=p.fecha_resuelta AND estado='resuelta';
  IF count_today<(p.reglas->>'palabrasConPremioAlDia')::integer THEN
   PERFORM suizamente_private.v3_anotar(actor,'wortli',p.id::text,p.bote,(p.reglas->>'xp')::integer);
   p.premio:=jsonb_build_object('monedas',p.bote,'xp',(p.reglas->>'xp')::integer);
  END IF;
 END IF;
 UPDATE suizamente_private.wortli_partidas SET bote=p.bote,estado=p.estado,reveladas=p.reveladas,letras=p.letras,fallos=p.fallos,resolver_fallos=p.resolver_fallos,casillas=p.casillas,significado=p.significado,version=p.version+1,fin=p.fin,fecha_resuelta=p.fecha_resuelta,premio=p.premio WHERE id=p.id;
 PERFORM suizamente_private.v3_actividad(actor,clock_timestamp());
 result:=suizamente_private.wort50_vista(p.id,actor)||jsonb_build_object('coste',cost,'posiciones',coalesce(positions,'{}'));
 INSERT INTO suizamente_private.wortli_jugadas(partida,clave,accion,entrada,respuesta) VALUES(p.id,key,action,args,result);
 RETURN result;
END $$;
DO $$ BEGIN IF to_regprocedure('suizamente_private.wort50_mejoras_base(text,jsonb,uuid,text)') IS NULL THEN
 ALTER FUNCTION public.suizamente_mejoras(text,jsonb,uuid,text) SET SCHEMA suizamente_private;
 ALTER FUNCTION suizamente_private.suizamente_mejoras(text,jsonb,uuid,text) RENAME TO wort50_mejoras_base;
END IF;END $$;
CREATE OR REPLACE FUNCTION public.suizamente_mejoras(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;result jsonb;
BEGIN
 IF split_part(p_action,'/',1)='wortli' THEN
  IF NOT suizamente_private.mej_activa('wortli') THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
  PERFORM pg_advisory_xact_lock(7217840);actor:=suizamente_private.mej_actor();
  PERFORM pg_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
  RETURN suizamente_private.wort50_jugar(actor,split_part(p_action,'/',2),p_args)||suizamente_private.mej_estado(actor);
 ELSIF p_action='resumen' AND suizamente_private.mej_activa('wortli') THEN
  PERFORM pg_advisory_xact_lock(7217840);actor:=suizamente_private.mej_actor();result:=suizamente_private.mej_resumen(actor);
  RETURN jsonb_set(result,'{modos}',coalesce(result->'modos','[]')||jsonb_build_array(jsonb_build_object('id','wortli','nombre','Wörtli','linea','Adivina la palabra · bote '||(suizamente_private.mej_config()#>>'{wortli,bote}'),'icono','wortli','to','/suizamente/wortli')));
 END IF;
 RETURN suizamente_private.wort50_mejoras_base(p_action,p_args,p_guest_id,p_guest_token);
END $$;
DO $$ DECLARE f regprocedure;BEGIN FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND p.proname LIKE 'wort50_%' LOOP EXECUTE 'REVOKE ALL ON FUNCTION '||f||' FROM PUBLIC,anon,authenticated';END LOOP;END $$;
REVOKE ALL ON FUNCTION public.suizamente_mejoras(text,jsonb,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suizamente_mejoras(text,jsonb,uuid,text) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
