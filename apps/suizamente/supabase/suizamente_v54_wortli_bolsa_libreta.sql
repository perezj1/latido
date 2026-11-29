-- New bag rules apply only to new games. Published engines, snapshots and rewards remain unchanged.
BEGIN;
CREATE OR REPLACE FUNCTION suizamente_private.wort54_monedas(actor text,remaining integer,rules jsonb) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE coins integer:=least(remaining,(rules->>'bolsa')::integer);cap integer:=(rules->>'monedasAlDiaMax')::integer;
BEGIN
 IF cap IS NOT NULL THEN coins:=least(coins,greatest(0,cap-suizamente_private.wort52_hoy(actor)));END IF;
 RETURN greatest(0,coins);
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.wort54_vista(pid uuid,actor text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.wortli_partidas;result jsonb;
BEGIN
 SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE id=pid AND persona=actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Palabra no encontrada';END IF;
 IF p.reglas ? 'bolsa' THEN
  result:=suizamente_private.wort50_vista(pid,actor)||jsonb_build_object('bolsa',p.bote,'monedasHoy',suizamente_private.wort52_hoy(actor),
   'costeCasilla',ceil((p.reglas->>'bolsa')::numeric/char_length(suizamente_private.wort50_normalizar(p.payload->>'palabra'))),
   'monedasSiResuelves',suizamente_private.wort54_monedas(actor,p.bote,p.reglas));
 ELSE result:=suizamente_private.wort52_vista(pid,actor);END IF;
 IF p.estado<>'jugando' THEN
  result:=result||jsonb_build_object('guardada',EXISTS(SELECT 1 FROM suizamente_private.suizamente_libreta WHERE jugador_id=actor AND pregunta_id=p.palabra));
 END IF;
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.wort54_libreta(actor text,args jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.wortli_partidas;active boolean;
BEGIN
 IF NOT coalesce(args->>'id','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Partida no válida';END IF;
 SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE id=(args->>'id')::uuid AND persona=actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Palabra no encontrada';END IF;
 IF p.estado='jugando' THEN RAISE EXCEPTION 'SZV2:409:Termina la palabra antes de guardarla';END IF;
 IF jsonb_typeof(args->'guardar') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'SZV2:400:Indica si quieres guardar la palabra';END IF;
 active:=(args->>'guardar')::boolean;
 IF active THEN
  IF (SELECT count(*) FROM suizamente_private.suizamente_libreta WHERE jugador_id=actor)>=(suizamente_private.v2_config()#>>'{comunidad,libretaMax}')::integer
   AND NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_libreta WHERE jugador_id=actor AND pregunta_id=p.palabra) THEN RAISE EXCEPTION 'SZV2:409:Tu libreta está llena';END IF;
  INSERT INTO suizamente_private.suizamente_libreta(jugador_id,pregunta_id,contenido) VALUES(actor,p.palabra,jsonb_build_object('tema','idioma','emoji',p.payload->'emoji',
   'pregunta',(p.payload->>'palabra')||' · '||(p.payload->>'significado'),
   'dato',(p.payload->>'palabra')||' · '||(p.payload->>'significado')||'. '||(p.payload->>'dato'),
   'tipo','wortli','palabra',p.payload->'palabra','significado',p.payload->'significado','idioma',p.payload->'idioma')) ON CONFLICT DO NOTHING;
 ELSE DELETE FROM suizamente_private.suizamente_libreta WHERE jugador_id=actor AND pregunta_id=p.palabra;END IF;
 RETURN jsonb_build_object('guardada',active);
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.wort54_jugar(actor text,action text,args jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.wortli_partidas;j suizamente_private.wortli_jugadas;w suizamente_private.wortli_palabras;cycle integer;key uuid;word text;letter text;pos integer;cost integer:=0;positions integer[];result jsonb;rules jsonb:=suizamente_private.mej_config()->'wortli';seen boolean;coins integer;experience integer;
BEGIN
 IF action='libreta' THEN RETURN suizamente_private.wort54_libreta(actor,args);END IF;
 -- An existing game keeps its immutable reward snapshot, including pre-bag games.
 IF action IN('entrar','empezar') THEN
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND (clave::text=args->>'clave' OR estado='jugando') ORDER BY (clave::text=args->>'clave') DESC NULLS LAST LIMIT 1;
 ELSE
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND id::text=lower(args->>'id');
 END IF;
 IF (p.id IS NOT NULL AND NOT(p.reglas ? 'bolsa')) OR (p.id IS NULL AND NOT(rules ? 'bolsa')) THEN
  IF p.id IS NOT NULL AND NOT(p.reglas ? 'puntos') THEN RETURN suizamente_private.wort50_jugar(actor,action,args);END IF;
  RETURN suizamente_private.wort52_jugar(actor,action,args);
 END IF;
 INSERT INTO suizamente_private.wortli_perfiles(persona) VALUES(actor) ON CONFLICT DO NOTHING;
 IF action IN('entrar','empezar') THEN
  IF action='empezar' THEN UPDATE suizamente_private.wortli_perfiles SET wortli_explicacion_vista=true WHERE persona=actor;END IF;
  SELECT wortli_explicacion_vista INTO seen FROM suizamente_private.wortli_perfiles WHERE persona=actor;
  IF NOT seen THEN RETURN jsonb_build_object('explicacion',true,'reglas',rules);END IF;
  IF NOT coalesce(args->>'clave','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Solicitud no válida';END IF;
  key:=(args->>'clave')::uuid;
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND clave=key;
  IF FOUND THEN RETURN suizamente_private.wort54_vista(p.id,actor);END IF;
  SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE persona=actor AND estado='jugando' FOR UPDATE;
  IF FOUND THEN RETURN suizamente_private.wort54_vista(p.id,actor);END IF;
  SELECT coalesce(max(ciclo),1) INTO cycle FROM suizamente_private.wortli_partidas WHERE persona=actor;
  SELECT * INTO w FROM suizamente_private.wortli_palabras b WHERE NOT EXISTS(SELECT 1 FROM suizamente_private.wortli_partidas h WHERE h.persona=actor AND h.ciclo=cycle AND h.palabra=b.id) ORDER BY random() LIMIT 1;
  IF NOT FOUND THEN cycle:=cycle+1;SELECT * INTO w FROM suizamente_private.wortli_palabras ORDER BY random() LIMIT 1;END IF;
  IF w.id IS NULL THEN RAISE EXCEPTION 'SZV2:409:Pronto habrá palabras para jugar';END IF;
  INSERT INTO suizamente_private.wortli_partidas(persona,clave,palabra,ciclo,payload,reglas,bote) VALUES(actor,key,w.id,cycle,w.payload,rules,(rules->>'bolsa')::integer) RETURNING * INTO p;
  RETURN suizamente_private.wort54_vista(p.id,actor);
 END IF;
 IF action NOT IN('ver','letra','casilla','significado','resolver','rendir') THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
 IF NOT coalesce(args->>'id','') ~* '^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Partida no válida';END IF;
 SELECT * INTO p FROM suizamente_private.wortli_partidas WHERE id=(args->>'id')::uuid AND persona=actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Palabra no encontrada';END IF;
 IF action='ver' THEN RETURN suizamente_private.wort54_vista(p.id,actor);END IF;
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
  p.reveladas:=array_append(p.reveladas,pos);p.casillas:=p.casillas+1;cost:=ceil((p.reglas->>'bolsa')::numeric/char_length(word));
 ELSIF action='significado' THEN
  IF p.significado THEN RAISE EXCEPTION 'SZV2:409:Ya has descubierto el significado';END IF;
  p.significado:=true;cost:=(p.reglas->>'significado')::integer;
 ELSIF action='resolver' THEN
  IF coalesce(args->>'palabra','')='' OR char_length(args->>'palabra')>256 THEN RAISE EXCEPTION 'SZV2:400:Escribe la palabra';END IF;
  IF suizamente_private.wort50_normalizar(args->>'palabra')=word THEN p.estado:='resuelta';
  ELSE p.resolver_fallos:=p.resolver_fallos+1;cost:=(p.reglas->>'resolverMal')::integer;END IF;
 ELSE p.estado:='rendida';END IF;
 cost:=least(cost,p.bote);
 p.bote:=greatest(0,p.bote-cost);
 IF p.bote=0 THEN p.estado:='sin_bote';ELSIF p.estado='jugando' AND cardinality(p.reveladas)=char_length(word) THEN p.estado:='resuelta';END IF;
 IF p.estado<>'jugando' THEN p.fin:=clock_timestamp();END IF;
 IF p.estado<>'jugando' THEN
  IF p.estado='resuelta' THEN
   p.fecha_resuelta:=suizamente_private.v7_hoy();
   coins:=suizamente_private.wort54_monedas(actor,p.bote,p.reglas);
   experience:=(p.reglas->>'xp')::integer;
  ELSE coins:=0;experience:=(p.reglas->>'xpPerdida')::integer;END IF;
  PERFORM suizamente_private.v3_anotar(actor,'wortli',p.id::text,coins,experience);
  p.premio:=jsonb_build_object('monedas',coins,'xp',experience);
 END IF;
 UPDATE suizamente_private.wortli_partidas SET bote=p.bote,estado=p.estado,reveladas=p.reveladas,letras=p.letras,fallos=p.fallos,resolver_fallos=p.resolver_fallos,casillas=p.casillas,significado=p.significado,version=p.version+1,fin=p.fin,fecha_resuelta=p.fecha_resuelta,premio=p.premio WHERE id=p.id;
 PERFORM suizamente_private.v3_actividad(actor,clock_timestamp());
 result:=suizamente_private.wort54_vista(p.id,actor)||jsonb_build_object('coste',cost,'posiciones',coalesce(positions,'{}'));
 INSERT INTO suizamente_private.wortli_jugadas(partida,clave,accion,entrada,respuesta) VALUES(p.id,key,action,args,result);
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_mejoras(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;result jsonb;
BEGIN
 IF split_part(p_action,'/',1)='wortli' THEN
  IF NOT suizamente_private.mej_activa('wortli') THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
  PERFORM pg_advisory_xact_lock(7217840);actor:=suizamente_private.mej_actor();
  PERFORM pg_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
  result:=suizamente_private.wort54_jugar(actor,split_part(p_action,'/',2),p_args);
  IF result->>'estado' IS NOT NULL AND result->>'estado'<>'jugando' THEN result:=result||jsonb_build_object('guardada',(suizamente_private.wort54_vista((result->>'id')::uuid,actor))->'guardada');END IF;
  RETURN result||suizamente_private.mej_estado(actor);
 ELSIF p_action='resumen' AND suizamente_private.mej_activa('wortli') THEN
  PERFORM pg_advisory_xact_lock(7217840);actor:=suizamente_private.mej_actor();result:=suizamente_private.mej_resumen(actor);
  RETURN jsonb_set(result,'{modos}',coalesce(result->'modos','[]')||jsonb_build_array(jsonb_build_object('id','wortli','nombre','Wörtli','linea','Un toque y a jugar','icono','wortli','to','/suizamente/wortli')));
 END IF;
 RETURN suizamente_private.wort50_mejoras_base(p_action,p_args,p_guest_id,p_guest_token);
END $$;


UPDATE suizamente_private.mejoras_configuracion SET mejoras=jsonb_set(mejoras,'{wortli}',mejoras->'wortli'||'{"bolsa":10,"fallo":1,"significado":2,"resolverMal":2}'::jsonb) WHERE mejoras ? 'wortli' AND NOT(mejoras->'wortli' ? 'bolsa');
UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{mejoras,wortli}',(juego#>'{mejoras,wortli}')||'{"bolsa":10,"fallo":1,"significado":2,"resolverMal":2}'::jsonb),economia_version=economia_version+1 WHERE juego#>'{mejoras,wortli}' IS NOT NULL AND NOT(juego#>'{mejoras,wortli}' ? 'bolsa');
DO $$ DECLARE f regprocedure;BEGIN FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND p.proname LIKE 'wort54_%' LOOP EXECUTE 'REVOKE ALL ON FUNCTION '||f||' FROM PUBLIC,anon,authenticated';END LOOP;END $$;
REVOKE ALL ON FUNCTION public.suizamente_mejoras(text,jsonb,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suizamente_mejoras(text,jsonb,uuid,text) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
