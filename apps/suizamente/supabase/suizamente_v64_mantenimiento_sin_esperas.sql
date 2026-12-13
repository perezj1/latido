-- Background preparation must yield to people who are playing.
-- Keep the weekly-before-account lock order and the original mission generator.
BEGIN;
SET LOCAL lock_timeout='3s';
CREATE OR REPLACE FUNCTION suizamente_private.v12_tick(t timestamptz DEFAULT clock_timestamp()) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE day date:=suizamente_private.v7_hoy(t);actor text;prepared integer:=0;
BEGIN
 IF pg_try_advisory_xact_lock(7217840) THEN
  PERFORM suizamente_private.v10_ligas_actualizar(t);
  FOR actor IN SELECT j.jugador_id FROM suizamente_private.suizamente_jugadores j
   WHERE NOT j.bloqueado AND NOT EXISTS(
    SELECT 1 FROM suizamente_private.suizamente_misiones_dias d WHERE d.jugador_id=j.jugador_id AND d.fecha=day)
   ORDER BY j.jugador_id
  LOOP
   CONTINUE WHEN NOT pg_try_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
   PERFORM 1 FROM suizamente_private.suizamente_jugadores WHERE jugador_id=actor FOR UPDATE SKIP LOCKED;
   CONTINUE WHEN NOT FOUND;
   PERFORM suizamente_private.v12_misiones_preparar(actor,day);
   prepared:=prepared+1;
   EXIT WHEN prepared>=25;
  END LOOP;
 END IF;
 RETURN jsonb_build_object('fecha',day,'perfilesPreparados',prepared,'semana',date_trunc('week',t AT TIME ZONE 'Europe/Zurich')::date);
END $$;
REVOKE ALL ON FUNCTION suizamente_private.v12_tick(timestamptz) FROM PUBLIC,anon,authenticated;
COMMIT;
