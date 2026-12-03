-- Two independent solo modes. Legacy data, prizes and routes are preserved.
BEGIN;
CREATE TABLE IF NOT EXISTS suizamente_private.modos_configuracion(id boolean PRIMARY KEY DEFAULT true CHECK(id),modos jsonb NOT NULL,publicada timestamptz NOT NULL DEFAULT clock_timestamp());
CREATE TABLE IF NOT EXISTS suizamente_private.modos_elementos(modo text NOT NULL CHECK(modo IN('verdadero','masmenos')),id text NOT NULL,tema text NOT NULL,payload jsonb NOT NULL,PRIMARY KEY(modo,id));
CREATE TABLE IF NOT EXISTS suizamente_private.modos_temas(id text PRIMARY KEY,payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS suizamente_private.modos_perfiles(persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,modo text NOT NULL,intro boolean NOT NULL DEFAULT false,record integer NOT NULL DEFAULT 0,mejor_racha integer NOT NULL DEFAULT 0,PRIMARY KEY(persona,modo));
CREATE TABLE IF NOT EXISTS suizamente_private.modos_rondas(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,modo text NOT NULL,clave uuid NOT NULL,dia date NOT NULL,elementos jsonb NOT NULL,reglas jsonb NOT NULL,reto uuid,posicion integer NOT NULL DEFAULT 0,aciertos integer NOT NULL DEFAULT 0,racha integer NOT NULL DEFAULT 0,mejor_racha integer NOT NULL DEFAULT 0,creada timestamptz NOT NULL DEFAULT clock_timestamp(),terminada timestamptz,premiada boolean NOT NULL DEFAULT false,premio jsonb NOT NULL DEFAULT '{}',UNIQUE(persona,modo,clave));
CREATE UNIQUE INDEX IF NOT EXISTS modos_ronda_abierta ON suizamente_private.modos_rondas(persona,modo,dia) WHERE terminada IS NULL;
CREATE INDEX IF NOT EXISTS modos_rondas_historial ON suizamente_private.modos_rondas(persona,modo,dia);
CREATE TABLE IF NOT EXISTS suizamente_private.modos_respuestas(ronda uuid NOT NULL REFERENCES suizamente_private.modos_rondas ON DELETE CASCADE,posicion integer NOT NULL,elemento text NOT NULL,respuesta text NOT NULL,correcta boolean NOT NULL,resultado jsonb NOT NULL,creada timestamptz NOT NULL DEFAULT clock_timestamp(),PRIMARY KEY(ronda,posicion));
CREATE INDEX IF NOT EXISTS modos_respuestas_elemento ON suizamente_private.modos_respuestas(elemento,ronda);
CREATE TABLE IF NOT EXISTS suizamente_private.modos_retos(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),modo text NOT NULL,creador text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,ronda uuid NOT NULL REFERENCES suizamente_private.modos_rondas ON DELETE CASCADE,rival text REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,codigo text NOT NULL UNIQUE DEFAULT 'm-'||replace(gen_random_uuid()::text,'-',''),caduca timestamptz NOT NULL,creada timestamptz NOT NULL DEFAULT clock_timestamp());
CREATE TABLE IF NOT EXISTS suizamente_private.modos_retos_jugadas(reto uuid NOT NULL REFERENCES suizamente_private.modos_retos ON DELETE CASCADE,persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,ronda uuid NOT NULL REFERENCES suizamente_private.modos_rondas ON DELETE CASCADE,PRIMARY KEY(reto,persona));
DO $$ DECLARE tab text;BEGIN FOREACH tab IN ARRAY ARRAY['modos_configuracion','modos_elementos','modos_temas','modos_perfiles','modos_rondas','modos_respuestas','modos_retos','modos_retos_jugadas'] LOOP EXECUTE 'ALTER TABLE suizamente_private.'||tab||' ENABLE ROW LEVEL SECURITY';EXECUTE 'REVOKE ALL ON suizamente_private.'||tab||' FROM PUBLIC,anon,authenticated';END LOOP;END $$;
CREATE OR REPLACE FUNCTION suizamente_private.modo55_reglas(m text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT modos->CASE m WHEN 'verdadero' THEN 'verdaderoFalso' WHEN 'masmenos' THEN 'masOMenos' ELSE '' END FROM suizamente_private.modos_configuracion WHERE id $$;
CREATE OR REPLACE FUNCTION suizamente_private.modo55_ranking(actor text,m text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(person ORDER BY score DESC,name),'[]') FROM(SELECT suizamente_private.mej_persona(j.jugador_id)||jsonb_build_object('puesto',row_number() OVER(ORDER BY max(r.aciertos) DESC,j.apodo),'puntos',max(r.aciertos),'tuyo',j.jugador_id=actor) person,max(r.aciertos) score,j.apodo name FROM suizamente_private.modos_rondas r JOIN suizamente_private.suizamente_jugadores j ON j.jugador_id=r.persona WHERE r.modo=m AND r.terminada IS NOT NULL AND (r.terminada AT TIME ZONE 'Europe/Zurich')::date=suizamente_private.v7_hoy() AND j.en_ranking AND NOT j.excluido_ranking AND NOT j.bloqueado AND NOT j.renombrar AND(j.jugador_id=actor OR suizamente_private.mej_amigos(actor,j.jugador_id)) GROUP BY j.jugador_id,j.apodo) ranking
$$;
CREATE OR REPLACE FUNCTION suizamente_private.modo55_vista(pid uuid,actor text) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE p suizamente_private.modos_rondas;q jsonb;result jsonb;answers jsonb;prof suizamente_private.modos_perfiles;
BEGIN
 SELECT * INTO p FROM suizamente_private.modos_rondas WHERE id=pid AND persona=actor;IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Ronda no encontrada';END IF;
 SELECT * INTO prof FROM suizamente_private.modos_perfiles WHERE persona=actor AND modo=p.modo;
 SELECT coalesce(jsonb_agg(jsonb_build_object('acierto',correcta) ORDER BY posicion),'[]') INTO answers FROM suizamente_private.modos_respuestas WHERE ronda=p.id;
 result:=jsonb_build_object('id',p.id,'modo',p.modo,'estado',CASE WHEN p.terminada IS NOT NULL THEN 'terminado' WHEN p.dia<>suizamente_private.v7_hoy() THEN 'caducado' ELSE 'jugando' END,'posicion',p.posicion,'total',jsonb_array_length(p.elementos),'aciertos',p.aciertos,'racha',p.racha,'mejorRacha',p.mejor_racha,'record',prof.record,'recordRacha',prof.mejor_racha,'premio',p.premio,'premiada',p.premiada,'respuestas',answers);
 IF p.terminada IS NULL AND p.dia=suizamente_private.v7_hoy() THEN
  q:=p.elementos->p.posicion;
  IF p.modo='verdadero' THEN q:=q-'verdadera'-'dato'-'fuente'-'revisado'-'original';
  ELSE q:=jsonb_build_object('id',q->'id','tema',q->'tema','nombreTema',q->'nombreTema','unidad',q->'unidad','pregunta',q->'pregunta','a',q->'a','b',(q->'b')-'cifra'-'fuente'-'revisado','arriba',CASE WHEN q->>'unidad'='año' THEN 'Antes' ELSE 'Más' END,'abajo',CASE WHEN q->>'unidad'='año' THEN 'Después' ELSE 'Menos' END);END IF;
  result:=result||jsonb_build_object('pregunta',q);
 ELSIF p.terminada IS NOT NULL THEN
  result:=result||jsonb_build_object('falladas',coalesce((SELECT jsonb_agg(resultado->'resultado' ORDER BY posicion) FROM suizamente_private.modos_respuestas WHERE ronda=p.id AND NOT correcta),'[]'),'clasificacion',suizamente_private.modo55_ranking(actor,p.modo),'compartir',CASE WHEN p.modo='verdadero' THEN(coalesce((SELECT p.elementos->posicion FROM suizamente_private.modos_respuestas WHERE ronda=p.id AND NOT correcta ORDER BY posicion LIMIT 1),p.elementos->(jsonb_array_length(p.elementos)-1)))-'verdadera'-'dato'-'fuente' ELSE jsonb_build_object('a',(p.elementos->0->'a')-'cifra','b',(p.elementos->0->'b')-'cifra') END);
 END IF;
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.modo55_elegir(actor text,m text,rules jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE items jsonb:='[]';q jsonb;a jsonb;b jsonb;t record;i integer;n integer;need integer;truths integer;topic_count integer;block integer;blocks integer;size integer;used text[]:='{}';choose_true boolean;
BEGIN
 IF m='verdadero' THEN
  n:=(rules->>'frases')::integer;truths:=(rules->>'verdaderasMin')::integer+floor(random()*((rules->>'verdaderasMax')::integer-(rules->>'verdaderasMin')::integer+1))::integer;
  FOR i IN 1..n LOOP
   choose_true:=i<=truths;
   SELECT e.payload INTO q FROM suizamente_private.modos_elementos e WHERE e.modo=m AND (e.payload->>'verdadera')::boolean=choose_true AND NOT e.id=ANY(used)
    AND(NOT coalesce((rules->>'soloRevisadas')::boolean,false) OR (e.payload->>'revisado')::boolean)
    AND (SELECT count(*) FROM jsonb_array_elements(items) v WHERE v->>'tema'=e.tema)<(rules->>'maxPorTema')::integer
    AND NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_partida_preguntas p WHERE p.jugador_id=actor AND p.pregunta_id=e.id AND(p.enviada_en AT TIME ZONE 'Europe/Zurich')::date=suizamente_private.v7_hoy())
    ORDER BY coalesce((SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos @> jsonb_build_array(jsonb_build_object('id',e.id))),'-infinity'::timestamptz)>clock_timestamp()-make_interval(days=>(rules->>'diasSinRepetir')::integer),
    (SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos @> jsonb_build_array(jsonb_build_object('id',e.id))) ASC NULLS FIRST,random() LIMIT 1;
   IF q IS NULL THEN RAISE EXCEPTION 'SZV2:503:No hay suficientes frases variadas para jugar';END IF;
   used:=array_append(used,q->>'id');items:=items||jsonb_build_array(q);
  END LOOP;
  SELECT jsonb_agg(value ORDER BY random()) INTO items FROM jsonb_array_elements(items);RETURN items;
 END IF;
 n:=(rules->>'cifras')::integer;blocks:=(rules->>'temasPorRonda')::integer;block:=0;
 FOR t IN SELECT * FROM suizamente_private.modos_temas ORDER BY random() LOOP
  EXIT WHEN block>=blocks;size:=n/blocks+CASE WHEN block<n%blocks THEN 1 ELSE 0 END;
  -- A block is a path of distinct items; its previous lower card becomes the next upper card.
  SELECT payload INTO a FROM suizamente_private.modos_elementos e WHERE modo=m AND tema=t.id AND(NOT coalesce((rules->>'soloRevisadas')::boolean,false) OR(payload->>'revisado')::boolean) ORDER BY coalesce((SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos::text LIKE '%'||e.id||'%'),'-infinity'::timestamptz)>clock_timestamp()-make_interval(days=>(rules->>'diasSinRepetir')::integer),(SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos::text LIKE '%'||e.id||'%') ASC NULLS FIRST,random() LIMIT 1;
  IF a IS NULL THEN CONTINUE;END IF;used:=array_append(used,a->>'id');
  FOR i IN 1..size LOOP
   SELECT payload INTO b FROM suizamente_private.modos_elementos e WHERE modo=m AND tema=t.id AND NOT e.id=ANY(used) AND(NOT coalesce((rules->>'soloRevisadas')::boolean,false) OR(payload->>'revisado')::boolean)
    AND abs((payload->>'cifra')::numeric-(a->>'cifra')::numeric)>0 AND abs((payload->>'cifra')::numeric-(a->>'cifra')::numeric)>=CASE WHEN(t.payload->>'porcentaje')::boolean THEN greatest(abs((payload->>'cifra')::numeric),abs((a->>'cifra')::numeric))*(t.payload->>'minimo')::numeric/100 ELSE(t.payload->>'minimo')::numeric END
    ORDER BY coalesce((SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos::text LIKE '%'||e.id||'%'),'-infinity'::timestamptz)>clock_timestamp()-make_interval(days=>(rules->>'diasSinRepetir')::integer),(SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo=m AND r.elementos::text LIKE '%'||e.id||'%') ASC NULLS FIRST,random() LIMIT 1;
   IF b IS NULL THEN RAISE EXCEPTION 'SZV2:503:No hay suficientes cifras comparables';END IF;
   items:=items||jsonb_build_array(jsonb_build_object('id',a->>'id'||':'||(b->>'id'),'bloque',block,'tema',t.id,'nombreTema',t.payload->'nombre','unidad',t.payload->'unidad','pregunta',replace(replace(t.payload->>'pregunta','{a}',lower(left(a->>'cosa',1))||substr(a->>'cosa',2)),'{b}',b->>'cosa'),'a',a,'b',b));used:=array_append(used,b->>'id');a:=b;
  END LOOP;block:=block+1;
 END LOOP;
 IF jsonb_array_length(items)<>n THEN RAISE EXCEPTION 'SZV2:503:No hay suficientes temas para jugar';END IF;RETURN items;
END $$;
CREATE OR REPLACE FUNCTION public.suizamente_modos(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text; m text:=p_args->>'modo';rules jsonb;p suizamente_private.modos_rondas;challenge suizamente_private.modos_retos;prior suizamente_private.modos_respuestas;intro_seen boolean;elements jsonb;key uuid;q jsonb;answer text;solution text;correct boolean;result jsonb;feedback jsonb;cnt integer;solved integer;total integer;firsts integer;delta numeric;code text;link text;
BEGIN
 actor:=suizamente_private.mej_actor();PERFORM pg_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
 IF p_action='resumen' THEN
  RETURN jsonb_build_object('modos',coalesce((SELECT jsonb_agg(jsonb_build_object('id',kind,'jugado',EXISTS(SELECT 1 FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=kind),'nuevo',NOT EXISTS(SELECT 1 FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=kind) AND clock_timestamp()<c.publicada+make_interval(days=>(suizamente_private.modo55_reglas(kind)->>'diasConFichaNuevo')::integer))) FROM suizamente_private.modos_configuracion c CROSS JOIN unnest(ARRAY['verdadero','masmenos']) kind WHERE coalesce((suizamente_private.modo55_reglas(kind)->>'activo')::boolean,false)),'[]'));
 END IF;
 IF p_action='aceptar' THEN
  SELECT * INTO challenge FROM suizamente_private.modos_retos WHERE codigo=p_args->>'codigo';
  IF NOT FOUND OR challenge.caduca<=clock_timestamp() THEN RAISE EXCEPTION 'SZV2:404:Este reto ya no está disponible';END IF;
  m:=challenge.modo;
  IF challenge.rival IS NOT NULL AND challenge.rival<>actor THEN RAISE EXCEPTION 'SZV2:403:Este reto es para otra persona';END IF;
  IF NOT EXISTS(SELECT 1 FROM suizamente_private.suizamente_jugadores WHERE jugador_id=challenge.creador AND NOT bloqueado AND NOT renombrar) THEN RAISE EXCEPTION 'SZV2:403:Este reto no está disponible';END IF;
 END IF;
 IF m NOT IN('verdadero','masmenos') OR m IS NULL THEN RAISE EXCEPTION 'SZV2:404:Modo no disponible';END IF;rules:=suizamente_private.modo55_reglas(m);
 IF NOT coalesce((rules->>'activo')::boolean,false) THEN RAISE EXCEPTION 'SZV2:404:Modo no disponible';END IF;
 IF p_action='aceptar' AND actor=challenge.creador THEN RETURN suizamente_private.modo55_vista(challenge.ronda,actor);END IF;
 INSERT INTO suizamente_private.modos_perfiles(persona,modo) VALUES(actor,m) ON CONFLICT DO NOTHING;
 IF p_action IN('entrar','empezar','aceptar') THEN
  SELECT intro INTO intro_seen FROM suizamente_private.modos_perfiles WHERE persona=actor AND modo=m;
  IF p_action='entrar' AND NOT intro_seen THEN UPDATE suizamente_private.modos_perfiles SET intro=true WHERE persona=actor AND modo=m;RETURN jsonb_build_object('intro',true,'modo',m,'record',(SELECT record FROM suizamente_private.modos_perfiles WHERE persona=actor AND modo=m),'clasificacion',suizamente_private.modo55_ranking(actor,m));END IF;
  UPDATE suizamente_private.modos_perfiles SET intro=true WHERE persona=actor AND modo=m;
  IF p_action='aceptar' THEN
   SELECT r.* INTO p FROM suizamente_private.modos_retos_jugadas j JOIN suizamente_private.modos_rondas r ON r.id=j.ronda WHERE j.reto=challenge.id AND j.persona=actor;
   IF FOUND THEN RETURN suizamente_private.modo55_vista(p.id,actor);END IF;
  ELSE
   IF NOT coalesce(p_args->>'clave','')~*'^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Solicitud no válida';END IF;key:=(p_args->>'clave')::uuid;
   SELECT * INTO p FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=m AND clave=key;IF FOUND THEN RETURN suizamente_private.modo55_vista(p.id,actor);END IF;
  END IF;
  SELECT * INTO p FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=m AND dia=suizamente_private.v7_hoy() AND terminada IS NULL;
  IF FOUND THEN
   IF p_action='aceptar' THEN RAISE EXCEPTION 'SZV2:409:Termina tu ronda abierta y vuelve a abrir el reto';END IF;
   RETURN suizamente_private.modo55_vista(p.id,actor);
  END IF;
  IF p_action='aceptar' THEN
   SELECT r.elementos INTO elements FROM suizamente_private.modos_rondas r WHERE id=challenge.ronda;
   IF m='verdadero' AND EXISTS(SELECT 1 FROM jsonb_array_elements(elements) picked(value) JOIN suizamente_private.suizamente_partida_preguntas seen ON seen.pregunta_id=picked.value->>'id' WHERE seen.jugador_id=actor AND(seen.enviada_en AT TIME ZONE 'Europe/Zurich')::date=suizamente_private.v7_hoy()) THEN RAISE EXCEPTION 'SZV2:409:Ya has visto una frase de este reto hoy. Vuelve mañana';END IF;
   key:=gen_random_uuid();ELSE elements:=suizamente_private.modo55_elegir(actor,m,rules);END IF;
  INSERT INTO suizamente_private.modos_rondas(persona,modo,clave,dia,elementos,reglas,reto) VALUES(actor,m,key,suizamente_private.v7_hoy(),elements,rules,challenge.id) RETURNING * INTO p;
  IF p_action='aceptar' THEN INSERT INTO suizamente_private.modos_retos_jugadas VALUES(challenge.id,actor,p.id);END IF;
  RETURN suizamente_private.modo55_vista(p.id,actor);
 END IF;
 IF NOT coalesce(p_args->>'id','')~*'^[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'SZV2:400:Ronda no válida';END IF;
 SELECT * INTO p FROM suizamente_private.modos_rondas WHERE id=(p_args->>'id')::uuid AND persona=actor AND modo=m FOR UPDATE;IF NOT FOUND THEN RAISE EXCEPTION 'SZV2:404:Ronda no encontrada';END IF;
 IF p_action='ver' THEN RETURN suizamente_private.modo55_vista(p.id,actor);END IF;
 IF p_action='retar' THEN
  IF p.terminada IS NULL THEN RAISE EXCEPTION 'SZV2:409:Termina la ronda para retar';END IF;
  IF p_args->>'amigo' IS NOT NULL AND NOT suizamente_private.mej_amigos(actor,p_args->>'amigo') THEN RAISE EXCEPTION 'SZV2:403:Elige a alguien de tus amigos';END IF;
  SELECT * INTO challenge FROM suizamente_private.modos_retos WHERE ronda=p.id AND rival IS NOT DISTINCT FROM p_args->>'amigo' AND caduca>clock_timestamp();
  IF NOT FOUND THEN INSERT INTO suizamente_private.modos_retos(modo,creador,ronda,rival,caduca) VALUES(m,actor,p.id,p_args->>'amigo',clock_timestamp()+make_interval(hours=>(p.reglas->>'retoHoras')::integer)) RETURNING * INTO challenge;END IF;
  link:='/suizamente/reto/'||challenge.codigo;
  IF challenge.rival IS NOT NULL THEN PERFORM suizamente_private.mej_aviso(challenge.rival,'modos_reto',challenge.id::text,'Tienes un nuevo reto para jugar',link);END IF;
  RETURN jsonb_build_object('codigo',challenge.codigo,'enlace',link,'caduca',challenge.caduca);
 END IF;
 IF p_action<>'responder' THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
 IF NOT coalesce(p_args->>'posicion','')~'^[0-9]+$' THEN RAISE EXCEPTION 'SZV2:400:Posición no válida';END IF;
 SELECT * INTO prior FROM suizamente_private.modos_respuestas WHERE ronda=p.id AND posicion=(p_args->>'posicion')::integer;
 IF FOUND THEN IF prior.respuesta IS DISTINCT FROM p_args->>'respuesta' THEN RAISE EXCEPTION 'SZV2:409:Esta respuesta ya está guardada';END IF;RETURN prior.resultado;END IF;
 IF p.terminada IS NOT NULL OR p.dia<>suizamente_private.v7_hoy() OR p.posicion<>(p_args->>'posicion')::integer THEN RAISE EXCEPTION 'SZV2:409:La ronda ha cambiado. Vuelve a abrirla';END IF;
 q:=p.elementos->p.posicion;answer:=p_args->>'respuesta';
 IF m='verdadero' THEN
  IF answer NOT IN('V','F') OR answer IS NULL THEN RAISE EXCEPTION 'SZV2:400:Elige Verdadero o Falso';END IF;
  solution:=CASE WHEN(q->>'verdadera')::boolean THEN 'V' ELSE 'F' END;
 ELSE
  IF answer NOT IN('arriba','abajo') OR answer IS NULL THEN RAISE EXCEPTION 'SZV2:400:Elige una respuesta';END IF;
  delta:=(q#>>'{b,cifra}')::numeric-(q#>>'{a,cifra}')::numeric;
  solution:=CASE WHEN(q->>'unidad'='año' AND delta<0) OR(q->>'unidad'<>'año' AND delta>0) THEN 'arriba' ELSE 'abajo' END;
 END IF;correct:=answer=solution;
 p.aciertos:=p.aciertos+CASE WHEN correct THEN 1 ELSE 0 END;p.racha:=CASE WHEN correct THEN p.racha+1 ELSE 0 END;p.mejor_racha:=greatest(p.mejor_racha,p.racha);
 feedback:=jsonb_build_object('pregunta',q,'solucion',solution,'dijiste',answer,'acierto',correct,'diferencia',abs(delta),'racha',p.racha);
 INSERT INTO suizamente_private.modos_respuestas(ronda,posicion,elemento,respuesta,correcta,resultado) VALUES(p.id,p.posicion,q->>'id',answer,correct,'{}');
 -- Only the first answer by each account contributes to the anonymous percentage.
 SELECT count(*),count(*) FILTER(WHERE x.correcta) INTO total,solved FROM(SELECT DISTINCT ON(r.persona) a.correcta FROM suizamente_private.modos_respuestas a JOIN suizamente_private.modos_rondas r ON r.id=a.ronda WHERE r.modo=m AND a.elemento=q->>'id' ORDER BY r.persona,a.creada,r.id,a.posicion) x;
 feedback:=feedback||jsonb_build_object('porcentaje',CASE WHEN total>=(suizamente_private.v2_config()->>'minimoVotosParaPorcentajes')::integer THEN round(100.0*solved/total) ELSE NULL END);
 p.posicion:=p.posicion+1;
 IF p.posicion=jsonb_array_length(p.elementos) THEN
  SELECT count(*) INTO cnt FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=m AND terminada IS NOT NULL AND(terminada AT TIME ZONE 'Europe/Zurich')::date=suizamente_private.v7_hoy();
  p.terminada:=clock_timestamp();p.premiada:=cnt<(p.reglas->>'rondasConPremioAlDia')::integer;
  IF p.premiada THEN p.premio:=jsonb_build_object('monedas',p.aciertos*(p.reglas->>'monedasPorAcierto')::integer,'xp',p.aciertos*(p.reglas->>'xpPorAcierto')::integer);PERFORM suizamente_private.v3_anotar(actor,CASE m WHEN 'verdadero' THEN 'modo-verdadero' ELSE 'modo-masmenos' END,p.id::text,(p.premio->>'monedas')::integer,(p.premio->>'xp')::integer);END IF;
  UPDATE suizamente_private.modos_perfiles SET record=greatest(record,p.aciertos),mejor_racha=greatest(mejor_racha,p.mejor_racha) WHERE persona=actor AND modo=m;
  IF p.reto IS NOT NULL THEN SELECT * INTO challenge FROM suizamente_private.modos_retos WHERE id=p.reto;PERFORM suizamente_private.mej_aviso(challenge.creador,'modos_resultado',p.id::text,'Tu reto ya tiene un resultado','/suizamente/'||m||'/'||challenge.ronda);END IF;
 END IF;
 UPDATE suizamente_private.modos_rondas SET posicion=p.posicion,aciertos=p.aciertos,racha=p.racha,mejor_racha=p.mejor_racha,terminada=p.terminada,premiada=p.premiada,premio=p.premio WHERE id=p.id;
 PERFORM suizamente_private.v3_actividad(actor,clock_timestamp());
 UPDATE suizamente_private.modos_respuestas SET resultado=jsonb_build_object('resultado',feedback) WHERE ronda=p.id AND posicion=p.posicion-1;
 result:=suizamente_private.modo55_vista(p.id,actor)||jsonb_build_object('resultado',feedback)||suizamente_private.mej_estado(actor);
 UPDATE suizamente_private.modos_respuestas SET resultado=result WHERE ronda=p.id AND posicion=p.posicion-1;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.suizamente_modos(text,jsonb,uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.suizamente_modos(text,jsonb,uuid,text) TO authenticated;
-- Preserve the original question selector in full. The wrapper only excludes today's
-- reserved solo-mode questions while that mode is enabled; off delegates unchanged.
DO $$ BEGIN IF to_regprocedure('suizamente_private.modo55_elegir_base(text,text,text[])') IS NULL THEN ALTER FUNCTION suizamente_private.v4_elegir(text,text,text[]) RENAME TO modo55_elegir_base;END IF;END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v4_elegir(actor text,category text,excluded text[] DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF coalesce((suizamente_private.modo55_reglas('verdadero')->>'activo')::boolean,false) THEN SELECT excluded||coalesce(array_agg(v->>'id'),'{}') INTO excluded FROM suizamente_private.modos_rondas r CROSS JOIN LATERAL jsonb_array_elements(r.elementos) v WHERE r.persona=actor AND r.modo='verdadero' AND r.dia=suizamente_private.v7_hoy();END IF;
 RETURN suizamente_private.modo55_elegir_base(actor,category,excluded);
END $$;
DO $$ DECLARE f regprocedure;BEGIN FOR f IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND p.proname LIKE 'modo55_%' LOOP EXECUTE 'REVOKE ALL ON FUNCTION '||f||' FROM PUBLIC,anon,authenticated';END LOOP;END $$;
REVOKE ALL ON FUNCTION suizamente_private.v4_elegir(text,text,text[]) FROM PUBLIC,anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
