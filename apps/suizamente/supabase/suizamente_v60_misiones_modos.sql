BEGIN;
-- Compatible answer progress only. Existing goals, rewards and roulette-only missions stay intact.
CREATE TABLE IF NOT EXISTS suizamente_private.progreso_respuestas(
 persona text NOT NULL REFERENCES suizamente_private.suizamente_jugadores(jugador_id) ON DELETE CASCADE,
 origen text NOT NULL CHECK(origen IN('minuto','espejo','verdadero','masmenos')),
 serie uuid NOT NULL,posicion integer NOT NULL,categoria text,acierto boolean NOT NULL,respondida timestamptz NOT NULL,
 PRIMARY KEY(persona,origen,serie,posicion)
);
CREATE INDEX IF NOT EXISTS progreso_respuestas_persona_fecha ON suizamente_private.progreso_respuestas(persona,respondida);
ALTER TABLE suizamente_private.progreso_respuestas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON suizamente_private.progreso_respuestas FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION suizamente_private.v60_respuesta() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;source text;pid uuid;pos integer;q jsonb;ok boolean;answered timestamptz;r record;
BEGIN
 IF TG_TABLE_NAME='minuto_respuestas' THEN
  IF NEW.respondida IS NULL OR OLD.respondida IS NOT NULL THEN RETURN NEW;END IF;
  SELECT persona INTO actor FROM suizamente_private.minuto_partidas WHERE id=NEW.partida;
  source:='minuto';pid:=NEW.partida;pos:=NEW.n;q:=NEW.payload;ok:=coalesce(NEW.acierto,false);answered:=NEW.respondida;
 ELSIF TG_TABLE_NAME='modos_respuestas' THEN
  SELECT persona,modo,elementos->NEW.posicion INTO actor,source,q FROM suizamente_private.modos_rondas WHERE id=NEW.ronda;
  pid:=NEW.ronda;pos:=NEW.posicion;ok:=NEW.correcta;answered:=NEW.creada;
 ELSE
  -- Mirror stores answers in a JSON array. Only newly appended server answers get a timestamp.
  IF jsonb_array_length(NEW.respuestas)<=jsonb_array_length(OLD.respuestas) THEN RETURN NEW;END IF;
  FOR r IN SELECT value,i FROM jsonb_array_elements(NEW.respuestas) WITH ORDINALITY a(value,i) WHERE i>jsonb_array_length(OLD.respuestas) LOOP
   SELECT preguntas->(r.i::integer-1) INTO q FROM suizamente_private.espejo_retos WHERE id=NEW.reto;
   INSERT INTO suizamente_private.progreso_respuestas VALUES(NEW.persona,'espejo',NEW.reto,r.i::integer-1,coalesce(q->>'categoria',suizamente_private.mej_categoria(q)),coalesce((r.value->>'acierto')::boolean,false),NEW.pregunta_desde) ON CONFLICT DO NOTHING;
  END LOOP;
  RETURN NEW;
 END IF;
 INSERT INTO suizamente_private.progreso_respuestas VALUES(actor,source,pid,pos,coalesce(q->>'categoria',suizamente_private.mej_categoria(q)),ok,answered) ON CONFLICT DO NOTHING;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS progreso_minuto ON suizamente_private.minuto_respuestas;
CREATE TRIGGER progreso_minuto AFTER UPDATE OF respondida ON suizamente_private.minuto_respuestas FOR EACH ROW EXECUTE FUNCTION suizamente_private.v60_respuesta();
DROP TRIGGER IF EXISTS progreso_modos ON suizamente_private.modos_respuestas;
CREATE TRIGGER progreso_modos AFTER INSERT ON suizamente_private.modos_respuestas FOR EACH ROW EXECUTE FUNCTION suizamente_private.v60_respuesta();
DROP TRIGGER IF EXISTS progreso_espejo ON suizamente_private.espejo_jugadas;
CREATE TRIGGER progreso_espejo AFTER UPDATE OF respuestas ON suizamente_private.espejo_jugadas FOR EACH ROW EXECUTE FUNCTION suizamente_private.v60_respuesta();

-- Today's immutable timestamps are sufficient for a safe backfill. Mirror history lacks them.
INSERT INTO suizamente_private.progreso_respuestas
 SELECT p.persona,'minuto',p.id,a.n,coalesce(a.payload->>'categoria',suizamente_private.mej_categoria(a.payload)),coalesce(a.acierto,false),a.respondida
 FROM suizamente_private.minuto_respuestas a JOIN suizamente_private.minuto_partidas p ON p.id=a.partida
 WHERE a.respondida>=suizamente_private.v7_hoy()::timestamp AT TIME ZONE 'Europe/Zurich'
 ON CONFLICT DO NOTHING;
INSERT INTO suizamente_private.progreso_respuestas
 SELECT p.persona,p.modo,p.id,a.posicion,suizamente_private.mej_categoria(p.elementos->a.posicion),a.correcta,a.creada
 FROM suizamente_private.modos_respuestas a JOIN suizamente_private.modos_rondas p ON p.id=a.ronda
 WHERE a.creada>=suizamente_private.v7_hoy()::timestamp AT TIME ZONE 'Europe/Zurich'
 ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION suizamente_private.v60_respuestas(actor text,desde timestamptz,hasta timestamptz)
RETURNS TABLE(origen text,serie uuid,posicion integer,categoria text,acierto boolean,respondida timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT 'ruleta',a.partida_id,a.n,a.categoria,coalesce(a.acierto,false),a.respondida_en
 FROM suizamente_private.suizamente_partida_preguntas a WHERE a.jugador_id=actor AND NOT a.omitida AND a.respondida_en>=desde AND a.respondida_en<hasta
 UNION ALL
 SELECT a.origen,a.serie,a.posicion,a.categoria,a.acierto,a.respondida FROM suizamente_private.progreso_respuestas a WHERE a.persona=actor AND a.respondida>=desde AND a.respondida<hasta
$$;
DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v60_mision_progreso_base(suizamente_private.suizamente_misiones)') IS NULL THEN
  ALTER FUNCTION suizamente_private.v11_mision_progreso(suizamente_private.suizamente_misiones) RENAME TO v60_mision_progreso_base;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v11_mision_progreso(m suizamente_private.suizamente_misiones) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer;hasta timestamptz:=(m.fecha+1)::timestamp AT TIME ZONE 'Europe/Zurich';
BEGIN
 IF NOT coalesce((suizamente_private.v2_config()#>>'{misiones,incluirModos}')::boolean,false) OR m.tipo NOT IN('aciertos','seguidas') THEN
  RETURN suizamente_private.v60_mision_progreso_base(m);
 END IF;
 IF m.tipo='aciertos' THEN
  SELECT count(*) INTO n FROM suizamente_private.v60_respuestas(m.jugador_id,m.desde,hasta) a WHERE a.acierto AND a.categoria=m.categoria;
 ELSE
  SELECT coalesce(max(n_ok),0) INTO n FROM(SELECT count(*) FILTER(WHERE acierto) n_ok FROM(
   SELECT acierto,sum(CASE WHEN acierto THEN 0 ELSE 1 END) OVER(ORDER BY respondida,origen,serie,posicion) g
   FROM suizamente_private.v60_respuestas(m.jugador_id,m.desde,hasta)
  ) a GROUP BY g) b;
 END IF;
 RETURN least(m.meta,coalesce(n,0));
END $$;

DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v60_estado_base(text)') IS NULL THEN ALTER FUNCTION suizamente_private.mej_estado(text) RENAME TO v60_estado_base;END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.mej_estado(actor text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM suizamente_private.v11_misiones_preparar(actor);
 PERFORM suizamente_private.v11_misiones_cobrar(actor);
 RETURN suizamente_private.v60_estado_base(actor);
END $$;
UPDATE suizamente_private.suizamente_configuracion SET juego=jsonb_set(juego,'{misiones,incluirModos}','true') WHERE NOT ((juego->'misiones') ? 'incluirModos');
DO $$ DECLARE r record;BEGIN
 FOR r IN SELECT p.oid::regprocedure sig FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='suizamente_private' AND (p.proname LIKE 'v60_%' OR p.proname IN('v11_mision_progreso','mej_estado')) LOOP
  EXECUTE 'REVOKE ALL ON FUNCTION '||r.sig||' FROM PUBLIC,anon,authenticated';
 END LOOP;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
