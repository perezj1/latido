-- Propuesta exclusiva de Diccio. No modifica funciones ni tablas de otras apps.
BEGIN;
CREATE TABLE IF NOT EXISTS public.diccio_progreso (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 datos jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(datos)='object' AND octet_length(datos::text)<3000000),
 version integer NOT NULL DEFAULT 1 CHECK(version>0),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.diccio_progreso ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.diccio_progreso FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.diccio_progreso TO authenticated;
GRANT ALL ON public.diccio_progreso TO service_role;
CREATE POLICY diccio_read_own ON public.diccio_progreso FOR SELECT TO authenticated USING((SELECT auth.uid())=user_id);
CREATE POLICY diccio_insert_own ON public.diccio_progreso FOR INSERT TO authenticated WITH CHECK((SELECT auth.uid())=user_id);
CREATE POLICY diccio_update_own ON public.diccio_progreso FOR UPDATE TO authenticated USING((SELECT auth.uid())=user_id) WITH CHECK((SELECT auth.uid())=user_id);
CREATE POLICY diccio_delete_own ON public.diccio_progreso FOR DELETE TO authenticated USING((SELECT auth.uid())=user_id);
CREATE FUNCTION public.diccio_progress_stamp() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN NEW.updated_at=now();RETURN NEW;END $$;
REVOKE ALL ON FUNCTION public.diccio_progress_stamp() FROM PUBLIC;
CREATE TRIGGER diccio_progress_stamp BEFORE UPDATE ON public.diccio_progreso FOR EACH ROW EXECUTE FUNCTION public.diccio_progress_stamp();

-- Immutable server mark and profile guard, including later backfills.
CREATE FUNCTION public.diccio_mark_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.raw_user_meta_data->>'registro_origen'='diccio' THEN
  NEW.raw_app_meta_data=coalesce(NEW.raw_app_meta_data,'{}'::jsonb)||'{"diccio_only":true}'::jsonb;
 END IF;RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.diccio_mark_account() FROM PUBLIC;
CREATE TRIGGER aa_diccio_mark_account BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.diccio_mark_account();
CREATE FUNCTION public.diccio_guard_public_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM auth.users WHERE id=NEW.id AND raw_app_meta_data->'diccio_only'='true'::jsonb) THEN RETURN NULL;END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.diccio_guard_public_profile() FROM PUBLIC;
CREATE TRIGGER aa_diccio_guard_public_profile BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.diccio_guard_public_profile();

CREATE TABLE public.diccio_auth_limits(bucket text NOT NULL,window_at timestamptz NOT NULL,hits integer NOT NULL,PRIMARY KEY(bucket,window_at));
ALTER TABLE public.diccio_auth_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.diccio_auth_limits FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.diccio_auth_limits TO service_role;
CREATE FUNCTION public.diccio_auth_rate(p_email_hash text,p_action text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE n integer;g integer;w timestamptz;
BEGIN
 IF p_email_hash!~'^[a-f0-9]{64}$' OR p_action NOT IN('request','verify') THEN RETURN false;END IF;
 w=date_trunc('hour',now())+floor(extract(minute FROM now())/15)*interval '15 minutes';
 INSERT INTO public.diccio_auth_limits VALUES(p_action||':'||p_email_hash,w,1) ON CONFLICT(bucket,window_at) DO UPDATE SET hits=diccio_auth_limits.hits+1 RETURNING hits INTO n;
 INSERT INTO public.diccio_auth_limits VALUES(p_action||':global',date_trunc('minute',now()),1) ON CONFLICT(bucket,window_at) DO UPDATE SET hits=diccio_auth_limits.hits+1 RETURNING hits INTO g;
 DELETE FROM public.diccio_auth_limits WHERE window_at<now()-interval '1 day';
 RETURN n<=CASE WHEN p_action='request' THEN 3 ELSE 8 END AND g<=60;
END $$;
REVOKE ALL ON FUNCTION public.diccio_auth_rate(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.diccio_auth_rate(text,text) TO service_role;
CREATE FUNCTION public.diccio_mail_exists(p_email text) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM auth.users WHERE lower(email)=lower(p_email)) $$;
REVOKE ALL ON FUNCTION public.diccio_mail_exists(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.diccio_mail_exists(text) TO service_role;

CREATE TABLE public.diccio_oauth_requests(challenge text PRIMARY KEY CHECK(challenge~'^[A-Za-z0-9_-]{43}$'),app_origin text NOT NULL,return_to text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),expires_at timestamptz NOT NULL DEFAULT now()+interval '15 minutes',used_at timestamptz);
ALTER TABLE public.diccio_oauth_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.diccio_oauth_requests FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.diccio_oauth_requests TO service_role;
CREATE FUNCTION public.diccio_oauth_begin(p_challenge text,p_origin text,p_return text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF p_origin NOT IN('https://diccio.latido.ch','http://127.0.0.1:5280','http://localhost:5280','http://127.0.0.1:5281','http://localhost:5281') OR p_return NOT IN('/descubre','/juega','/bolsillo','/yo','/mi-cuenta') THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Destino no válido';END IF;
 DELETE FROM public.diccio_oauth_requests WHERE expires_at<now();INSERT INTO public.diccio_oauth_requests(challenge,app_origin,return_to) VALUES(p_challenge,p_origin,p_return);
END $$;
CREATE FUNCTION public.diccio_oauth_finish(p_challenge text,p_origin text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE r public.diccio_oauth_requests;
BEGIN
 SELECT * INTO r FROM public.diccio_oauth_requests WHERE challenge=p_challenge AND app_origin=p_origin AND expires_at>now() AND used_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Acceso caducado o no válido';END IF;
 UPDATE public.diccio_oauth_requests SET used_at=now() WHERE challenge=r.challenge;RETURN jsonb_build_object('return_to',r.return_to);
END $$;
CREATE FUNCTION public.diccio_isolate_google_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NEW.raw_app_meta_data->>'provider' IS DISTINCT FROM 'google' THEN RETURN NEW;END IF;
 IF EXISTS(SELECT 1 FROM auth.flow_state f JOIN public.diccio_oauth_requests p ON p.challenge=f.code_challenge WHERE f.user_id=NEW.id AND f.provider_type='google' AND lower(f.code_challenge_method::text)='s256' AND p.expires_at>now() AND p.used_at IS NULL) THEN
  UPDATE auth.users SET raw_app_meta_data=coalesce(raw_app_meta_data,'{}'::jsonb)||'{"diccio_only":true,"diccio_email_verified":true}'::jsonb,raw_user_meta_data=coalesce(raw_user_meta_data,'{}'::jsonb)||'{"registro_origen":"diccio"}'::jsonb WHERE id=NEW.id;
  DELETE FROM public.profiles WHERE id=NEW.id;
 END IF;RETURN NEW;
END $$;
CREATE CONSTRAINT TRIGGER diccio_isolate_google_signup AFTER INSERT ON auth.users DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.diccio_isolate_google_signup();
REVOKE ALL ON FUNCTION public.diccio_oauth_begin(text,text,text),public.diccio_oauth_finish(text,text),public.diccio_isolate_google_signup() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.diccio_oauth_begin(text,text,text),public.diccio_oauth_finish(text,text) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
