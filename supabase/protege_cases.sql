-- MANUAL migration. Requires protege.sql and protege_operations.sql.
-- Replaces old multidimensional cohorts atomically. Does not publish a second view.
-- Keeps last_published_at: the existing 24-hour publication interval still applies.
BEGIN;
LOCK TABLE public.protege_radar_snapshots IN ACCESS EXCLUSIVE MODE;
SELECT id FROM public.protege_settings FOR UPDATE;
DELETE FROM public.protege_radar_snapshots;
CREATE OR REPLACE FUNCTION public.protege_publish_cases(p_strict boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE config public.protege_settings;g record;outcomes jsonb;
BEGIN
 SELECT * INTO config FROM public.protege_settings FOR UPDATE;
 IF config.last_published_at>now()-interval '24 hours' THEN
  IF p_strict THEN RAISE SQLSTATE 'PT429' USING MESSAGE='Snapshot can change only once in 24 hours';END IF;
  RETURN;
 END IF;
 DELETE FROM public.protege_radar_snapshots;
 FOR g IN SELECT service_type,count(*) n,jsonb_build_object('completo',count(*) FILTER(WHERE service_outcome='completo'),'parcial',count(*) FILTER(WHERE service_outcome='parcial'),'no_recibido',count(*) FILTER(WHERE service_outcome='no_recibido'),'pendiente',count(*) FILTER(WHERE service_outcome='pendiente'),'no_contrato',count(*) FILTER(WHERE service_outcome='no_contrato')) counts FROM public.protege_experiences
 WHERE service_type IN('empleo','vivienda','combinado') GROUP BY service_type HAVING count(*)>=config.min_samples LOOP
  outcomes:=g.counts;
  INSERT INTO public.protege_radar_snapshots(cohort,result) VALUES('service:'||g.service_type,
   jsonb_build_object('available',true,'cohort_mode','service_only_v1','outcomes',public.protege_suppress(outcomes,config.cell_min,config.rounding),'published_at',current_date::text));
 END LOOP;
 UPDATE public.protege_settings SET last_published_at=now();
 INSERT INTO public.protege_admin_audit(actor,action,record_id) VALUES(auth.uid(),'publish_statistics','service_only_v1');
END $$;
REVOKE ALL ON FUNCTION public.protege_publish_cases(boolean) FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.protege_publish_statistics() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;
 PERFORM public.protege_publish_cases(true);
END $$;
CREATE OR REPLACE FUNCTION public.protege_publish_statistics_scheduled() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN PERFORM public.protege_publish_cases(false);END $$;
REVOKE ALL ON FUNCTION public.protege_publish_statistics_scheduled() FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.protege_cases(p_service_type text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.protege_rate('radar',30);
 IF p_service_type IS NULL OR p_service_type NOT IN('empleo','vivienda','combinado') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Service-only groups required';END IF;
 SELECT s.result INTO result FROM public.protege_radar_snapshots s WHERE s.cohort='service:'||p_service_type AND s.result->>'cohort_mode'='service_only_v1';
 RETURN coalesce(result,'{"available":false}'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.protege_cases(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.protege_cases(text) TO anon,authenticated;
-- Old clients cannot query the former partitions alongside the new type-only groups.
CREATE OR REPLACE FUNCTION public.protege_radar(p_filter jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN PERFORM public.protege_rate('radar',30);RETURN '{"available":false}'::jsonb;END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
