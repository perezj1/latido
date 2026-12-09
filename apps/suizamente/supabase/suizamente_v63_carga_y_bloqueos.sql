-- Incident 2026-12-09: avoid unchanged inventory writes and the global mutex
-- for single-account modes. Existing account locks, grants and ledger remain.
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='30s';

DO $$ BEGIN
 IF to_regprocedure('suizamente_private.v63_sincronizar_anterior(text)') IS NULL THEN
  EXECUTE replace(pg_get_functiondef('suizamente_private.v3_sincronizar(text)'::regprocedure),
   'FUNCTION suizamente_private.v3_sincronizar(',
   'FUNCTION suizamente_private.v63_sincronizar_anterior(');
 END IF;
END $$;
CREATE OR REPLACE FUNCTION suizamente_private.v3_sincronizar(actor text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 INSERT INTO suizamente_private.suizamente_inventario(jugador_id,articulo,cantidad)
 SELECT actor,e.key,greatest(0,sum((e.value#>>'{}')::integer))::integer
 FROM suizamente_private.suizamente_movimientos m CROSS JOIN LATERAL jsonb_each(m.inventario) e
 WHERE m.jugador_id=actor AND jsonb_typeof(e.value)='number' GROUP BY e.key
 ON CONFLICT(jugador_id,articulo) DO UPDATE SET cantidad=excluded.cantidad
 WHERE suizamente_inventario.cantidad IS DISTINCT FROM excluded.cantidad;
 SELECT coalesce(jsonb_object_agg(articulo,cantidad),'{}') INTO items
 FROM suizamente_private.suizamente_inventario WHERE jugador_id=actor;
 UPDATE suizamente_private.suizamente_jugadores SET inventario=items
 WHERE jugador_id=actor AND inventario IS DISTINCT FROM items;
END $$;
REVOKE ALL ON FUNCTION suizamente_private.v3_sincronizar(text),suizamente_private.v63_sincronizar_anterior(text) FROM PUBLIC,anon,authenticated;

-- Keep the global coordination for mirror challenges / their expiry in the
-- summary, friend-map actions and the weekly league rollover itself.
-- Standalone words and own-account minute/mystery/decorations already serialize
-- on the unchanged suizamente:api:<actor> transaction lock in mej_actor/v24.
DO $$
DECLARE f record;definition text;prefix text;cut integer;changed integer:=0;
 marker text:='PERFORM pg_advisory_xact_lock(7217840);';
BEGIN
 FOR f IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname IN('public','suizamente_private') AND p.prokind='f'
   AND (p.proname='suizamente_mejoras' OR p.proname LIKE 'wort%mejoras_base' OR p.proname LIKE 'wort%api_base')
 LOOP
  definition:=pg_get_functiondef(f.oid);
  IF position('v63_single_account' IN definition)>0 THEN CONTINUE;END IF;
  IF position('IF split_part(p_action,''/'',1)=''wortli'' THEN' IN definition)>0 THEN
   cut:=position('ELSIF p_action=''resumen''' IN definition);
   IF cut=0 THEN RAISE EXCEPTION 'Unexpected Wortli dispatcher: no changes applied';END IF;
   prefix:=left(definition,cut-1);
   IF position(marker IN prefix)=0 THEN RAISE EXCEPTION 'Missing Wortli coordination: no changes applied';END IF;
   definition:=replace(prefix,marker,'PERFORM suizamente_private.v10_ligas_actualizar(); /* v63_single_account */')||substr(definition,cut);
  ELSIF position('DECLARE kind text:=split_part(p_action' IN definition)>0 THEN
   IF position(marker IN definition)=0 THEN RAISE EXCEPTION 'Missing mode coordination: no changes applied';END IF;
   definition:=replace(definition,marker,
    'IF kind IN(''espejo'',''resumen'') OR (kind=''minuto'' AND action=''retar'') OR (kind=''decorar'' AND p_args ? ''amigo'' AND p_args->>''amigo'' IS DISTINCT FROM actor) THEN '
    ||marker||' ELSE PERFORM suizamente_private.v10_ligas_actualizar(); END IF; /* v63_single_account */');
  ELSE CONTINUE;
  END IF;
  EXECUTE definition;changed:=changed+1;
 END LOOP;
 IF changed=0 AND NOT EXISTS(SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname='suizamente_mejoras' AND position('v63_single_account' IN p.prosrc)>0) THEN
  RAISE EXCEPTION 'No known mode dispatcher found: no changes applied';
 END IF;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
