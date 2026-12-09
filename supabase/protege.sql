-- Protege v2. Development only: never executed automatically against a remote DB.
-- Requires Latido profiles, auth.users and is_business_promotion_admin().
BEGIN;
DO $$ BEGIN IF to_regclass('public.protege_reports') IS NOT NULL THEN RAISE EXCEPTION 'A legacy Protege pilot exists. Review its retirement separately before installing v2; no legacy data is dropped automatically.';END IF;END $$;
CREATE OR REPLACE FUNCTION public.protege_is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT auth.uid() IS NOT NULL AND public.is_business_promotion_admin() $$;
REVOKE ALL ON FUNCTION public.protege_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.protege_is_admin() TO authenticated;
CREATE TABLE IF NOT EXISTS public.protege_experiences(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 service_type text NOT NULL CHECK(service_type IN('empleo','vivienda','combinado','asesoria','permisos','otros')),
 contact_channel text NOT NULL CHECK(contact_channel IN('social','mensajeria','web','recomendacion','directo','otro')),
 requested_amount_range text NOT NULL CHECK(requested_amount_range IN('cero','bajo','medio','alto','muy_alto')),
 currency text NOT NULL CHECK(currency IN('CHF','EUR')),payment_made boolean NOT NULL,
 service_outcome text NOT NULL CHECK(service_outcome IN('completo','parcial','no_recibido','pendiente','no_contrato')),
 refund_outcome text NOT NULL CHECK(refund_outcome IN('completa','parcial','ninguna','pendiente','no_solicitada','no_aplica')),
 signals text[] NOT NULL DEFAULT '{}',personal_confirmed boolean NOT NULL CHECK(personal_confirmed),fingerprint text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(payment_made OR refund_outcome='no_aplica'),CHECK(service_outcome<>'no_contrato' OR NOT payment_made),CHECK(requested_amount_range<>'cero' OR NOT payment_made),
 CHECK(cardinality(signals)<=12 AND signals<@ARRAY['advance','reserve_job','reserve_home','guarantee','no_contract','pressure','no_employer','no_visit','beneficiary','no_refund','authorization','documents'])
);
CREATE INDEX IF NOT EXISTS protege_experiences_owner_idx ON public.protege_experiences(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS public.protege_categories(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_signal_types(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_risk_questions(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_risk_rules(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_verification_steps(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_official_sources(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_authorities(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_authority_routing_rules(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_document_templates(id text PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS public.protege_document_template_versions(template_id text NOT NULL,version integer NOT NULL,data jsonb NOT NULL,PRIMARY KEY(template_id,version));
CREATE TABLE IF NOT EXISTS public.protege_experience_signals(experience_id uuid REFERENCES public.protege_experiences(id) ON DELETE CASCADE,signal_id text REFERENCES public.protege_signal_types(id),PRIMARY KEY(experience_id,signal_id));
CREATE TABLE IF NOT EXISTS public.protege_settings(id boolean PRIMARY KEY DEFAULT true CHECK(id),min_samples integer NOT NULL DEFAULT 10 CHECK(min_samples BETWEEN 10 AND 100),cell_min integer NOT NULL DEFAULT 5 CHECK(cell_min BETWEEN 5 AND 20),rounding integer NOT NULL DEFAULT 5 CHECK(rounding BETWEEN 5 AND 20),last_published_at timestamptz);
INSERT INTO public.protege_settings(id) VALUES(true) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS public.protege_rate_limits(bucket text NOT NULL,window_at timestamptz NOT NULL,hits integer NOT NULL DEFAULT 1,PRIMARY KEY(bucket,window_at));
CREATE TABLE IF NOT EXISTS public.protege_radar_snapshots(cohort text PRIMARY KEY,result jsonb NOT NULL,published_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.protege_admin_audit(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,actor uuid REFERENCES auth.users(id) ON DELETE SET NULL,action text NOT NULL,record_id text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['protege_experiences','protege_categories','protege_signal_types','protege_risk_questions','protege_risk_rules','protege_verification_steps','protege_official_sources','protege_authorities','protege_authority_routing_rules','protege_document_templates','protege_document_template_versions','protege_experience_signals','protege_settings','protege_rate_limits','protege_radar_snapshots','protege_admin_audit'] LOOP
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);EXECUTE format('REVOKE ALL ON public.%I FROM anon,authenticated',t);END LOOP;
END $$;
DROP POLICY IF EXISTS protege_own_read ON public.protege_experiences;
CREATE TABLE IF NOT EXISTS public.protege_technical_incidents(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),category text NOT NULL CHECK(category IN('fuentes','interfaz','auth','estadisticas','pdf')),status text NOT NULL DEFAULT 'open' CHECK(status IN('open','resolved')),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.protege_technical_incidents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.protege_technical_incidents FROM anon,authenticated;
CREATE POLICY protege_own_read ON public.protege_experiences FOR SELECT TO authenticated USING(user_id=auth.uid());
GRANT SELECT(id,service_type,contact_channel,requested_amount_range,currency,payment_made,service_outcome,refund_outcome,signals,personal_confirmed,created_at,updated_at) ON public.protege_experiences TO authenticated;
CREATE OR REPLACE FUNCTION public.protege_rate(p_action text,p_limit integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE n integer;w timestamptz:=date_trunc('minute',now());actor text;
BEGIN
 -- No IP/header/query content stored. Anonymous traffic has a shared global ceiling.
 INSERT INTO public.protege_rate_limits(bucket,window_at) VALUES(p_action||':global',w) ON CONFLICT(bucket,window_at) DO UPDATE SET hits=protege_rate_limits.hits+1 RETURNING hits INTO n;
 IF n>120 THEN RAISE SQLSTATE 'PT429' USING MESSAGE='Global rate limit';END IF;
 actor:=coalesce(auth.uid()::text,'anonymous');
 INSERT INTO public.protege_rate_limits(bucket,window_at) VALUES(p_action||':'||actor,w) ON CONFLICT(bucket,window_at) DO UPDATE SET hits=protege_rate_limits.hits+1 RETURNING hits INTO n;
 IF n>p_limit THEN RAISE SQLSTATE 'PT429' USING MESSAGE='Rate limit';END IF;
 DELETE FROM public.protege_rate_limits WHERE (bucket NOT LIKE 'daily:%' AND window_at<now()-interval '2 hours') OR (bucket LIKE 'daily:%' AND window_at<now()-interval '2 days');
END $$;
REVOKE ALL ON FUNCTION public.protege_rate(text,integer) FROM PUBLIC;
CREATE OR REPLACE FUNCTION public.protege_validate_experience(p jsonb) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF jsonb_typeof(p) IS DISTINCT FROM 'object' OR EXISTS(SELECT 1 FROM jsonb_object_keys(p) k WHERE k NOT IN('service_type','contact_channel','requested_amount_range','currency','payment_made','service_outcome','refund_outcome','signals','personal_confirmed','distinct_case_confirmed')) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Forbidden fields';END IF;
 IF NOT p ?& ARRAY['service_type','contact_channel','requested_amount_range','currency','payment_made','service_outcome','refund_outcome','signals','personal_confirmed'] OR jsonb_typeof(p->'payment_made') IS DISTINCT FROM 'boolean' OR p->'personal_confirmed' IS DISTINCT FROM 'true'::jsonb OR jsonb_typeof(p->'signals') IS DISTINCT FROM 'array' OR (p?'distinct_case_confirmed' AND jsonb_typeof(p->'distinct_case_confirmed') IS DISTINCT FROM 'boolean') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid types or consent';END IF;
 IF p->>'service_type' NOT IN('empleo','vivienda','combinado','asesoria','permisos','otros') OR p->>'contact_channel' NOT IN('social','mensajeria','web','recomendacion','directo','otro') OR p->>'requested_amount_range' NOT IN('cero','bajo','medio','alto','muy_alto') OR p->>'currency' NOT IN('CHF','EUR') OR p->>'service_outcome' NOT IN('completo','parcial','no_recibido','pendiente','no_contrato') OR p->>'refund_outcome' NOT IN('completa','parcial','ninguna','pendiente','no_solicitada','no_aplica') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid enumeration';END IF;
 IF jsonb_array_length(p->'signals')>12 OR EXISTS(SELECT 1 FROM jsonb_array_elements_text(p->'signals') s WHERE s NOT IN('advance','reserve_job','reserve_home','guarantee','no_contract','pressure','no_employer','no_visit','beneficiary','no_refund','authorization','documents')) OR (SELECT count(*)<>count(DISTINCT s) FROM jsonb_array_elements_text(p->'signals') s) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid signals';END IF;
 IF (p->>'payment_made'='false' AND p->>'refund_outcome'<>'no_aplica') OR (p->>'payment_made'='true' AND (p->>'service_outcome'='no_contrato' OR p->>'requested_amount_range'='cero')) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Inconsistent payment';END IF;
END $$;
REVOKE ALL ON FUNCTION public.protege_validate_experience(jsonb) FROM PUBLIC;
CREATE OR REPLACE FUNCTION public.protege_save_experience(p_data jsonb,p_id uuid DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE result uuid;fp text;signs text[];daily_hits integer;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL) OR EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND banned) THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Verified account required';END IF;
 PERFORM pg_advisory_xact_lock(hashtext('protege:'||auth.uid()::text));PERFORM public.protege_rate('contribution',10);PERFORM public.protege_validate_experience(p_data);
 SELECT coalesce(array_agg(s ORDER BY s),'{}') INTO signs FROM jsonb_array_elements_text(p_data->'signals') s;fp:=md5((p_data-'distinct_case_confirmed'-'signals')::text||signs::text);
 IF p_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.protege_experiences WHERE id=p_id AND user_id=auth.uid()) THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Own contribution required';END IF;
 IF p_id IS NULL THEN
 INSERT INTO public.protege_rate_limits(bucket,window_at) VALUES('daily:'||auth.uid()::text,date_trunc('day',now())) ON CONFLICT(bucket,window_at) DO UPDATE SET hits=protege_rate_limits.hits+1 RETURNING hits INTO daily_hits;
 IF daily_hits>5 THEN RAISE SQLSTATE 'PT429' USING MESSAGE='Daily submission limit';END IF;
 END IF;
 IF p_id IS NULL AND coalesce((p_data->>'distinct_case_confirmed')::boolean,false)=false AND EXISTS(SELECT 1 FROM public.protege_experiences WHERE user_id=auth.uid() AND fingerprint=fp AND created_at>now()-interval '1 day') THEN RAISE SQLSTATE 'PT409' USING MESSAGE='Potential duplicate';END IF;
 INSERT INTO public.protege_experiences(id,user_id,service_type,contact_channel,requested_amount_range,currency,payment_made,service_outcome,refund_outcome,signals,personal_confirmed,fingerprint)
 VALUES(coalesce(p_id,gen_random_uuid()),auth.uid(),p_data->>'service_type',p_data->>'contact_channel',p_data->>'requested_amount_range',p_data->>'currency',(p_data->>'payment_made')::boolean,p_data->>'service_outcome',p_data->>'refund_outcome',signs,true,fp)
 ON CONFLICT(id) DO UPDATE SET service_type=excluded.service_type,contact_channel=excluded.contact_channel,requested_amount_range=excluded.requested_amount_range,currency=excluded.currency,payment_made=excluded.payment_made,service_outcome=excluded.service_outcome,refund_outcome=excluded.refund_outcome,signals=excluded.signals,fingerprint=excluded.fingerprint,updated_at=now() RETURNING id INTO result;
 DELETE FROM public.protege_experience_signals WHERE experience_id=result;INSERT INTO public.protege_experience_signals SELECT result,unnest(signs);RETURN result;
END $$;
CREATE OR REPLACE FUNCTION public.protege_my_experiences() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Authentication required';END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM(SELECT id,service_type,contact_channel,requested_amount_range,currency,payment_made,service_outcome,refund_outcome,signals,personal_confirmed,created_at,updated_at FROM public.protege_experiences WHERE user_id=auth.uid() ORDER BY created_at DESC LIMIT 100)t),'[]');
END $$;
CREATE OR REPLACE FUNCTION public.protege_delete_experience(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Authentication required';END IF;
 PERFORM public.protege_rate('contribution',10);DELETE FROM public.protege_experiences WHERE id=p_id AND user_id=auth.uid();IF NOT FOUND THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Own contribution required';END IF;
END $$;
CREATE OR REPLACE FUNCTION public.protege_suppress(p_counts jsonb,p_min integer,p_round integer) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=public,pg_temp AS $$
DECLARE hidden text[];extra text;result jsonb;
BEGIN
 SELECT coalesce(array_agg(key),'{}') INTO hidden FROM jsonb_each_text(p_counts) WHERE value::integer>0 AND value::integer<p_min;
 IF cardinality(hidden)=1 THEN SELECT key INTO extra FROM jsonb_each_text(p_counts) WHERE value::integer>=p_min ORDER BY value::integer,key LIMIT 1;IF extra IS NOT NULL THEN hidden:=array_append(hidden,extra);END IF;END IF;
 SELECT jsonb_agg(jsonb_build_object('label',key,'count',CASE WHEN key=ANY(hidden) THEN null ELSE (value::integer/p_round)*p_round END) ORDER BY key) INTO result FROM jsonb_each_text(p_counts);RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.protege_suppress(jsonb,integer,integer) FROM PUBLIC;
CREATE OR REPLACE FUNCTION public.protege_publish_statistics() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE config public.protege_settings;g record;outcomes jsonb;refunds jsonb;signal_counts jsonb;
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;SELECT * INTO config FROM public.protege_settings FOR UPDATE;
 IF config.last_published_at>now()-interval '24 hours' THEN RAISE SQLSTATE 'PT429' USING MESSAGE='Snapshot can change only once in 24 hours';END IF;DELETE FROM public.protege_radar_snapshots;
 FOR g IN SELECT service_type,currency,CASE WHEN requested_amount_range IN('cero','bajo','medio') THEN 'hasta_999' ELSE 'desde_1000' END band,CASE WHEN contact_channel IN('social','mensajeria','web') THEN 'digital' ELSE 'otros' END channel,CASE WHEN signals&&ARRAY['no_contract','pressure','guarantee'] THEN 'condiciones_pendientes' ELSE 'otras_condiciones' END profile,count(*) n FROM public.protege_experiences GROUP BY 1,2,3,4,5 HAVING count(*)>=config.min_samples LOOP
 WITH matched AS(SELECT * FROM public.protege_experiences WHERE service_type=g.service_type AND currency=g.currency AND (CASE WHEN requested_amount_range IN('cero','bajo','medio') THEN 'hasta_999' ELSE 'desde_1000' END)=g.band AND (CASE WHEN contact_channel IN('social','mensajeria','web') THEN 'digital' ELSE 'otros' END)=g.channel AND (CASE WHEN signals&&ARRAY['no_contract','pressure','guarantee'] THEN 'condiciones_pendientes' ELSE 'otras_condiciones' END)=g.profile)
 SELECT (SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE service_outcome=key)) FROM unnest(ARRAY['completo','parcial','no_recibido','pendiente','no_contrato']) key),(SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE refund_outcome=key)) FROM unnest(ARRAY['completa','parcial','ninguna','pendiente','no_solicitada','no_aplica']) key),(SELECT jsonb_object_agg(key,(SELECT count(*) FROM matched WHERE key=ANY(signals))) FROM unnest(ARRAY['advance','reserve_job','reserve_home','guarantee','no_contract','pressure','no_employer','no_visit','beneficiary','no_refund','authorization','documents']) key) INTO outcomes,refunds,signal_counts;
 INSERT INTO public.protege_radar_snapshots(cohort,result) VALUES(concat_ws(':',g.service_type,g.currency,g.band,g.channel,g.profile),jsonb_build_object('available',true,'sample_band',(g.n/10*10)::text||'–'||(g.n/10*10+9)::text,'outcomes',public.protege_suppress(outcomes,config.cell_min,config.rounding),'refunds',public.protege_suppress(refunds,config.cell_min,config.rounding),'signals',public.protege_suppress(signal_counts,config.cell_min,config.rounding),'published_at',current_date::text));END LOOP;
 UPDATE public.protege_settings SET last_published_at=now();INSERT INTO public.protege_admin_audit(actor,action,record_id) VALUES(auth.uid(),'publish_statistics','aggregate');
END $$;
CREATE OR REPLACE FUNCTION public.protege_radar(p_filter jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.protege_rate('radar',30);
 IF jsonb_typeof(p_filter) IS DISTINCT FROM 'object' OR NOT p_filter ?& ARRAY['service_type','currency','amount_band','channel_group','profile'] OR EXISTS(SELECT 1 FROM jsonb_object_keys(p_filter) k WHERE k NOT IN('service_type','currency','amount_band','channel_group','profile')) OR p_filter->>'service_type' NOT IN('empleo','vivienda','combinado','asesoria','permisos','otros') OR p_filter->>'currency' NOT IN('CHF','EUR') OR p_filter->>'amount_band' NOT IN('hasta_999','desde_1000') OR p_filter->>'channel_group' NOT IN('digital','otros') OR p_filter->>'profile' NOT IN('condiciones_pendientes','otras_condiciones') OR EXISTS(SELECT 1 FROM jsonb_each(p_filter) WHERE jsonb_typeof(value)<>'string') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Fixed cohorts only';END IF;
 SELECT s.result INTO result FROM public.protege_radar_snapshots s WHERE s.cohort=concat_ws(':',p_filter->>'service_type',p_filter->>'currency',p_filter->>'amount_band',p_filter->>'channel_group',p_filter->>'profile');RETURN coalesce(result,'{"available":false}'::jsonb);
END $$;
CREATE OR REPLACE FUNCTION public.protege_catalog() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT jsonb_build_object('categories',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_categories),'[]'),'signals',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_signal_types),'[]'),'questions',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_risk_questions),'[]'),'rules',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_risk_rules),'[]'),'verifications',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_verification_steps),'[]'),'sources',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_official_sources),'[]'),'authorities',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_authorities),'[]'),'routing',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_authority_routing_rules),'[]'),'templates',coalesce((SELECT jsonb_agg(data ORDER BY id) FROM public.protege_document_templates),'[]'),'settings',(SELECT jsonb_build_object('min_samples',min_samples,'cell_min',cell_min,'rounding',rounding) FROM public.protege_settings));
$$;
CREATE OR REPLACE FUNCTION public.protege_admin_metrics() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;
 RETURN jsonb_build_object('contributions_band',(SELECT (count(*)/10*10)::text||'–'||(count(*)/10*10+9)::text FROM public.protege_experiences),'published_cohorts',(SELECT count(*) FROM public.protege_radar_snapshots),'last_published_at',(SELECT last_published_at FROM public.protege_settings),'busy_windows',(SELECT count(*) FROM public.protege_rate_limits WHERE hits>=25),'recent_actions',(SELECT coalesce(jsonb_agg(to_jsonb(a)),'[]') FROM(SELECT action,record_id,created_at FROM public.protege_admin_audit ORDER BY created_at DESC LIMIT 20)a));
END $$;
CREATE OR REPLACE FUNCTION public.protege_admin_incident(p_category text,p_id uuid DEFAULT null) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;
 IF p_id IS NULL THEN INSERT INTO public.protege_technical_incidents(category)VALUES(p_category);
 ELSE UPDATE public.protege_technical_incidents SET status='resolved',updated_at=now() WHERE id=p_id;END IF;
END $$;
REVOKE ALL ON FUNCTION public.protege_admin_incident(text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.protege_admin_incident(text,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.protege_admin_incidents() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;
 RETURN (SELECT coalesce(jsonb_agg(to_jsonb(t)),'[]') FROM(SELECT id,category,status,created_at FROM public.protege_technical_incidents ORDER BY created_at DESC LIMIT 50)t);
END $$;
REVOKE ALL ON FUNCTION public.protege_admin_incidents() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.protege_admin_incidents() TO authenticated;
CREATE OR REPLACE FUNCTION public.protege_admin_save(p_kind text,p_data jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE target text;allowed text[];url text;entry record;previous jsonb;
BEGIN
 IF NOT public.protege_is_admin() THEN RAISE SQLSTATE 'PT403' USING MESSAGE='Admin required';END IF;
 IF jsonb_typeof(p_data) IS DISTINCT FROM 'object' OR octet_length(p_data::text)>15000 THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid catalog record';END IF;
 IF p_kind='settings' THEN IF EXISTS(SELECT 1 FROM jsonb_object_keys(p_data) k WHERE k NOT IN('min_samples','cell_min','rounding')) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid settings';END IF;UPDATE public.protege_settings SET min_samples=(p_data->>'min_samples')::integer,cell_min=(p_data->>'cell_min')::integer,rounding=(p_data->>'rounding')::integer;DELETE FROM public.protege_radar_snapshots;INSERT INTO public.protege_admin_audit(actor,action,record_id)VALUES(auth.uid(),'settings','privacy');RETURN;END IF;
 CASE p_kind
 WHEN 'categories' THEN target:='protege_categories';allowed:=ARRAY['id','label','active'];
 WHEN 'signals' THEN target:='protege_signal_types';allowed:=ARRAY['id','label','active'];
 WHEN 'questions' THEN target:='protege_risk_questions';allowed:=ARRAY['id','question','categories','allow_na','active'];
 WHEN 'rules' THEN target:='protege_risk_rules';allowed:=ARRAY['id','question_id','categories','activation','level','explanation','recommendation','source_id','reviewed_at','active'];
 WHEN 'verifications' THEN target:='protege_verification_steps';allowed:=ARRAY['id','category','text','source_id','question','active'];
 WHEN 'sources' THEN target:='protege_official_sources';allowed:=ARRAY['id','name','description','url','reviewed_at','active'];
 WHEN 'authorities' THEN target:='protege_authorities';allowed:=ARRAY['id','name','spanish_name','country','canton','category','description','website','form_url','email','channel','languages','instructions','source_id','reviewed_at','active'];
 WHEN 'routing' THEN target:='protege_authority_routing_rules';allowed:=ARRAY['id','authority_id','countries','places','services','incidents','cantons','languages','active'];
 WHEN 'templates' THEN target:='protege_document_templates';allowed:=ARRAY['id','version','title_es','title_de','request_es','request_de','reviewed_at','active'];
 ELSE RAISE SQLSTATE 'PT400' USING MESSAGE='Unknown catalog';END CASE;
 IF NOT p_data ?& allowed OR EXISTS(SELECT 1 FROM jsonb_object_keys(p_data) k WHERE NOT(k=ANY(allowed))) OR p_data->>'id' !~ '^[a-z][a-z0-9_]{1,60}$' OR jsonb_typeof(p_data->'active') IS DISTINCT FROM 'boolean' THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid catalog schema';END IF;
 FOR entry IN SELECT key,value FROM jsonb_each(p_data) LOOP
 IF entry.key IN('categories','activation','languages','countries','places','services','incidents','cantons') THEN
 IF jsonb_typeof(entry.value) IS DISTINCT FROM 'array' OR jsonb_array_length(entry.value)>26 OR EXISTS(SELECT 1 FROM jsonb_array_elements(entry.value) e WHERE jsonb_typeof(e) IS DISTINCT FROM 'string') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid catalog list';END IF;
 ELSIF entry.key IN('active','allow_na') THEN IF jsonb_typeof(entry.value) IS DISTINCT FROM 'boolean' THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid boolean';END IF;
 ELSIF entry.key='version' THEN IF jsonb_typeof(entry.value) IS DISTINCT FROM 'number' THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid version';END IF;
 ELSE IF jsonb_typeof(entry.value) IS DISTINCT FROM 'string' OR char_length(entry.value#>>'{}')>2000 THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid text';END IF;END IF;
 IF entry.key IN('url','website','form_url') AND entry.value#>>'{}'<>'' THEN url:=entry.value#>>'{}';IF url !~ '^https://([a-z0-9-]+\.)*(admin\.ch|ch\.ch|arbeit\.swiss|zefix\.ch|europa\.eu|exteriores\.gob\.es|incibe\.es)(/|$)' THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Verified official HTTPS source required';END IF;END IF;END LOOP;
 IF p_kind='rules' AND (p_data->>'level' NOT IN('alta','atencion') OR jsonb_typeof(p_data->'activation')<>'array' OR NOT(p_data->'activation'<@'["yes","no","unknown","na"]'::jsonb)) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid rule';END IF;
 IF p_data?'categories' AND NOT(p_data->'categories'<@'["empleo","vivienda","combinado","asesoria","permisos","otros"]'::jsonb) THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Unknown category';END IF;
 IF p_kind='categories' AND p_data->>'id' NOT IN('empleo','vivienda','combinado','asesoria','permisos','otros') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Schema migration required for a new category';END IF;
 IF p_kind='signals' AND p_data->>'id' NOT IN('advance','reserve_job','reserve_home','guarantee','no_contract','pressure','no_employer','no_visit','beneficiary','no_refund','authorization','documents') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Schema migration required for a new signal';END IF;
 IF p_data?'reviewed_at' THEN PERFORM (p_data->>'reviewed_at')::date;END IF;
 IF p_data?'source_id' AND NOT EXISTS(SELECT 1 FROM public.protege_official_sources WHERE id=p_data->>'source_id') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Official source required';END IF;
 IF p_kind='templates' AND (p_data->>'version')::integer<1 THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Template version required';END IF;
 IF p_kind='templates' THEN
 SELECT data INTO previous FROM public.protege_document_templates WHERE id=p_data->>'id' FOR UPDATE;
 IF previous IS NOT NULL AND (previous-'active'-'reviewed_at') IS DISTINCT FROM (p_data-'active'-'reviewed_at') AND (p_data->>'version')::integer<=(previous->>'version')::integer THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Increment template version';END IF;
 INSERT INTO public.protege_document_template_versions(template_id,version,data) VALUES(p_data->>'id',(p_data->>'version')::integer,p_data) ON CONFLICT DO NOTHING;
 END IF;
 EXECUTE format('INSERT INTO public.%I(id,data) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET data=excluded.data',target) USING p_data->>'id',p_data;
 INSERT INTO public.protege_admin_audit(actor,action,record_id) VALUES(auth.uid(),'catalog:'||p_kind,p_data->>'id');
END $$;
REVOKE ALL ON FUNCTION public.protege_save_experience(jsonb,uuid),public.protege_my_experiences(),public.protege_delete_experience(uuid),public.protege_publish_statistics(),public.protege_admin_save(text,jsonb),public.protege_admin_metrics(),public.protege_radar(jsonb),public.protege_catalog() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.protege_save_experience(jsonb,uuid),public.protege_my_experiences(),public.protege_delete_experience(uuid),public.protege_publish_statistics(),public.protege_admin_save(text,jsonb),public.protege_admin_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protege_radar(jsonb),public.protege_catalog() TO anon,authenticated;
NOTIFY pgrst,'reload schema';COMMIT;
