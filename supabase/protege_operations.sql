-- Scheduled publication uses the same fixed cohorts and privacy rules as manual publication.
-- The scheduler entrypoint is not executable by any API role.
BEGIN;
CREATE OR REPLACE FUNCTION public.protege_publish_statistics_scheduled() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE config public.protege_settings;g record;outcomes jsonb;refunds jsonb;signal_counts jsonb;
BEGIN
 SELECT * INTO config FROM public.protege_settings FOR UPDATE;
 IF config.last_published_at>now()-interval '24 hours' THEN RETURN;END IF;DELETE FROM public.protege_radar_snapshots;
 FOR g IN SELECT service_type,currency,CASE WHEN requested_amount_range IN('cero','bajo','medio') THEN 'hasta_999' ELSE 'desde_1000' END band,CASE WHEN contact_channel IN('social','mensajeria','web') THEN 'digital' ELSE 'otros' END channel,CASE WHEN signals&&ARRAY['no_contract','pressure','guarantee'] THEN 'condiciones_pendientes' ELSE 'otras_condiciones' END profile,count(*) n FROM public.protege_experiences GROUP BY 1,2,3,4,5 HAVING count(*)>=config.min_samples LOOP
 WITH matched AS(SELECT * FROM public.protege_experiences WHERE service_type=g.service_type AND currency=g.currency AND (CASE WHEN requested_amount_range IN('cero','bajo','medio') THEN 'hasta_999' ELSE 'desde_1000' END)=g.band AND (CASE WHEN contact_channel IN('social','mensajeria','web') THEN 'digital' ELSE 'otros' END)=g.channel AND (CASE WHEN signals&&ARRAY['no_contract','pressure','guarantee'] THEN 'condiciones_pendientes' ELSE 'otras_condiciones' END)=g.profile)
 SELECT (SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE service_outcome=key)) FROM unnest(ARRAY['completo','parcial','no_recibido','pendiente','no_contrato']) key),(SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE refund_outcome=key)) FROM unnest(ARRAY['completa','parcial','ninguna','pendiente','no_solicitada','no_aplica']) key),(SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE key=ANY(signals))) FROM unnest(ARRAY['advance','reserve_job','reserve_home','guarantee','no_contract','pressure','no_employer','no_visit','beneficiary','no_refund','authorization','documents']) key) INTO outcomes,refunds,signal_counts;
 INSERT INTO public.protege_radar_snapshots(cohort,result) VALUES(concat_ws(':',g.service_type,g.currency,g.band,g.channel,g.profile),jsonb_build_object('available',true,'sample_band',(g.n/10*10)::text||'â€“'||(g.n/10*10+9)::text,'outcomes',public.protege_suppress(outcomes,config.cell_min,config.rounding),'refunds',public.protege_suppress(refunds,config.cell_min,config.rounding),'signals',public.protege_suppress(signal_counts,config.cell_min,config.rounding),'published_at',current_date::text));END LOOP;
 UPDATE public.protege_settings SET last_published_at=now();INSERT INTO public.protege_admin_audit(actor,action,record_id) VALUES(auth.uid(),'publish_statistics','aggregate');
END $$;

REVOKE ALL ON FUNCTION public.protege_publish_statistics_scheduled() FROM PUBLIC,anon,authenticated,service_role;
DO $$
BEGIN
 IF to_regprocedure('cron.schedule(text,text,text)') IS NOT NULL THEN
  PERFORM cron.schedule('protege-statistics','17 * * * *','SELECT public.protege_publish_statistics_scheduled()');
 END IF;
END $$;
COMMIT;
