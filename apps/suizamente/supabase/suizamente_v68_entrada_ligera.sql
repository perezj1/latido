-- Paint the authenticated shell without scanning achievement history or claiming
-- rewards. The existing dispatcher still prepares missions/rewards in the background
-- and remains authoritative for every action and purchase.
BEGIN;
SET LOCAL lock_timeout='3s';
CREATE OR REPLACE FUNCTION public.suizamente_entrada() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text:=auth.uid()::text;pl suizamente_private.suizamente_jugadores;data jsonb;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'SZV2:401:Entra con tu cuenta de Latido para jugar';END IF;
 IF EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND banned) THEN RAISE EXCEPTION 'SZV2:403:Esta cuenta no puede jugar';END IF;
 SELECT * INTO pl FROM suizamente_private.suizamente_jugadores WHERE jugador_id=actor;
 IF NOT FOUND THEN RETURN jsonb_build_object('jugador',NULL,'identidad',actor,'conCuenta',true,'servidorAhora',clock_timestamp());END IF;
 data:=jsonb_build_object('jugador',(to_jsonb(pl)-'usuario_id'-'bloqueado')||suizamente_private.v3_progreso(pl.xp)||jsonb_build_object('racha',suizamente_private.v3_racha(actor)),
  'identidad',actor,'conCuenta',true,'servidorAhora',clock_timestamp(),
  'mapa',suizamente_private.lectura_mapa(actor),'marco',suizamente_private.v11_marco(actor),
  'avatares',jsonb_build_object(actor,suizamente_private.v18_foto(actor)));
 RETURN data;
END $$;
REVOKE ALL ON FUNCTION public.suizamente_entrada() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.suizamente_entrada() TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
