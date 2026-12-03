-- Requested update: a wrong solo comparison starts a fresh topic. Challenge
-- replays retain the completed source sequence so both people get the same ten.
BEGIN;
CREATE OR REPLACE FUNCTION suizamente_private.modo57_continuar(actor text,prefix jsonb,previous_theme text,amount integer,rules jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb:='[]';series jsonb;a jsonb;b jsonb;t record;used text[];block_used text[];seen_topics text[];blocks integer;block integer:=0;size integer;i integer;
BEGIN
 IF amount<=0 THEN RETURN result;END IF;
 SELECT coalesce(array_agg(DISTINCT identifier),'{}') INTO used FROM(SELECT v#>>'{a,id}' identifier FROM jsonb_array_elements(prefix) v UNION SELECT v#>>'{b,id}' FROM jsonb_array_elements(prefix) v) ids;
 SELECT coalesce(array_agg(DISTINCT v->>'tema'),'{}') INTO seen_topics FROM jsonb_array_elements(prefix) v;
 blocks:=least(amount,greatest(1,(rules->>'temasPorRonda')::integer));
 FOR t IN SELECT * FROM suizamente_private.modos_temas WHERE id<>previous_theme ORDER BY id=ANY(seen_topics),random() LOOP
  EXIT WHEN block=blocks;
  size:=amount/blocks+CASE WHEN block<amount%blocks THEN 1 ELSE 0 END;
  SELECT e.payload INTO a FROM suizamente_private.modos_elementos e WHERE e.modo='masmenos' AND e.tema=t.id AND NOT e.id=ANY(used)
   AND(NOT coalesce((rules->>'soloRevisadas')::boolean,false) OR(e.payload->>'revisado')::boolean)
   ORDER BY coalesce((SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo='masmenos' AND r.elementos::text LIKE '%'||e.id||'%'),'-infinity'::timestamptz)>clock_timestamp()-make_interval(days=>(rules->>'diasSinRepetir')::integer),
    (SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo='masmenos' AND r.elementos::text LIKE '%'||e.id||'%') ASC NULLS FIRST,random() LIMIT 1;
  IF a IS NULL THEN CONTINUE;END IF;
  series:='[]';block_used:=array_append(used,a->>'id');
  FOR i IN 1..size LOOP
   SELECT e.payload INTO b FROM suizamente_private.modos_elementos e WHERE e.modo='masmenos' AND e.tema=t.id AND NOT e.id=ANY(block_used)
    AND(NOT coalesce((rules->>'soloRevisadas')::boolean,false) OR(e.payload->>'revisado')::boolean)
    AND abs((e.payload->>'cifra')::numeric-(a->>'cifra')::numeric)>0
    AND abs((e.payload->>'cifra')::numeric-(a->>'cifra')::numeric)>=CASE WHEN(t.payload->>'porcentaje')::boolean THEN greatest(abs((e.payload->>'cifra')::numeric),abs((a->>'cifra')::numeric))*(t.payload->>'minimo')::numeric/100 ELSE(t.payload->>'minimo')::numeric END
    ORDER BY coalesce((SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo='masmenos' AND r.elementos::text LIKE '%'||e.id||'%'),'-infinity'::timestamptz)>clock_timestamp()-make_interval(days=>(rules->>'diasSinRepetir')::integer),
     (SELECT max(r.creada) FROM suizamente_private.modos_rondas r WHERE r.persona=actor AND r.modo='masmenos' AND r.elementos::text LIKE '%'||e.id||'%') ASC NULLS FIRST,random() LIMIT 1;
   EXIT WHEN b IS NULL;
   series:=series||jsonb_build_array(jsonb_build_object('id',a->>'id'||':'||(b->>'id'),'bloque',jsonb_array_length(prefix)+block,'tema',t.id,'nombreTema',t.payload->'nombre','unidad',t.payload->'unidad',
    'pregunta',replace(replace(t.payload->>'pregunta','{a}',lower(left(a->>'cosa',1))||substr(a->>'cosa',2)),'{b}',b->>'cosa'),'a',a,'b',b));
   block_used:=array_append(block_used,b->>'id');a:=b;
  END LOOP;
  IF jsonb_array_length(series)=size THEN result:=result||series;used:=block_used;block:=block+1;END IF;
 END LOOP;
 IF jsonb_array_length(result)<>amount THEN RAISE EXCEPTION 'SZV2:503:No hay suficientes temas distintos para continuar';END IF;
 RETURN result;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.modo57_cambiar_tras_fallo() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r suizamente_private.modos_rondas;prefix jsonb;remaining integer;
BEGIN
 IF NEW.correcta THEN RETURN NEW;END IF;
 SELECT * INTO r FROM suizamente_private.modos_rondas WHERE id=NEW.ronda FOR UPDATE;
 remaining:=jsonb_array_length(r.elementos)-NEW.posicion-1;
 IF r.modo<>'masmenos' OR r.reto IS NOT NULL OR remaining<=0 OR NOT coalesce((r.reglas->>'cambiarTemaAlFallar')::boolean,(suizamente_private.modo55_reglas('masmenos')->>'cambiarTemaAlFallar')::boolean,true) THEN RETURN NEW;END IF;
 SELECT coalesce(jsonb_agg(v ORDER BY n),'[]') INTO prefix FROM jsonb_array_elements(r.elementos) WITH ORDINALITY item(v,n) WHERE n<=NEW.posicion+1;
 UPDATE suizamente_private.modos_rondas SET elementos=prefix||suizamente_private.modo57_continuar(r.persona,prefix,r.elementos->NEW.posicion->>'tema',remaining,r.reglas) WHERE id=r.id;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS modos_cambiar_tema_tras_fallo ON suizamente_private.modos_respuestas;
CREATE TRIGGER modos_cambiar_tema_tras_fallo AFTER INSERT ON suizamente_private.modos_respuestas FOR EACH ROW WHEN(NOT NEW.correcta) EXECUTE FUNCTION suizamente_private.modo57_cambiar_tras_fallo();
REVOKE ALL ON FUNCTION suizamente_private.modo57_continuar(text,jsonb,text,integer,jsonb),suizamente_private.modo57_cambiar_tras_fallo() FROM PUBLIC,anon,authenticated;
UPDATE suizamente_private.modos_configuracion SET modos=jsonb_set(modos,'{masOMenos,cambiarTemaAlFallar}','true') WHERE id;
NOTIFY pgrst,'reload schema';
COMMIT;
