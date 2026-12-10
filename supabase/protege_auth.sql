-- Protege-only accounts stay out of Latido's public profiles, including backfills.
-- Existing accounts, passwords, providers and profile rows are not changed.
BEGIN;
CREATE OR REPLACE FUNCTION public.protege_mark_account() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.raw_user_meta_data->>'registro_origen'='protege' THEN
  NEW.raw_app_meta_data:=coalesce(NEW.raw_app_meta_data,'{}'::jsonb)||'{"protege_only":true}'::jsonb;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.protege_mark_account() FROM PUBLIC;
DROP TRIGGER IF EXISTS aa_protege_mark_account ON auth.users;
CREATE TRIGGER aa_protege_mark_account BEFORE INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.protege_mark_account();

CREATE OR REPLACE FUNCTION public.protege_guard_public_profile() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.id AND u.raw_app_meta_data->'protege_only'='true'::jsonb) THEN
  RETURN NULL;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.protege_guard_public_profile() FROM PUBLIC;
DROP TRIGGER IF EXISTS aa_protege_guard_public_profile ON public.profiles;
CREATE TRIGGER aa_protege_guard_public_profile BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protege_guard_public_profile();

-- Only the mail-verification Edge Function can mark ownership of an email.
-- This is independent of the shared project's automatic signup confirmation.
CREATE OR REPLACE FUNCTION public.protege_require_verified_mail() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.user_id
   AND u.raw_app_meta_data->'protege_email_verified'='true'::jsonb) THEN
  RAISE SQLSTATE 'PT403' USING MESSAGE='Confirm your email through Protege';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.protege_require_verified_mail() FROM PUBLIC;
DROP TRIGGER IF EXISTS protege_verified_mail ON public.protege_experiences;
CREATE TRIGGER protege_verified_mail BEFORE INSERT OR UPDATE ON public.protege_experiences
FOR EACH ROW EXECUTE FUNCTION public.protege_require_verified_mail();

CREATE TABLE IF NOT EXISTS public.protege_auth_limits(
 bucket text NOT NULL,window_at timestamptz NOT NULL,hits integer NOT NULL,
 PRIMARY KEY(bucket,window_at)
);
ALTER TABLE public.protege_auth_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.protege_auth_limits FROM anon,authenticated;
CREATE OR REPLACE FUNCTION public.protege_auth_rate(p_email_hash text,p_action text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE n integer;g integer;w timestamptz;
BEGIN
 IF p_email_hash !~ '^[a-f0-9]{64}$' OR p_action NOT IN('request','verify') THEN RETURN false; END IF;
 w:=date_trunc('hour',now())+floor(extract(minute FROM now())/15)*interval '15 minutes';
 INSERT INTO public.protege_auth_limits VALUES(p_action||':'||p_email_hash,w,1)
 ON CONFLICT(bucket,window_at) DO UPDATE SET hits=protege_auth_limits.hits+1 RETURNING hits INTO n;
 INSERT INTO public.protege_auth_limits VALUES(p_action||':global',date_trunc('minute',now()),1)
 ON CONFLICT(bucket,window_at) DO UPDATE SET hits=protege_auth_limits.hits+1 RETURNING hits INTO g;
 DELETE FROM public.protege_auth_limits WHERE window_at<now()-interval '1 day';
 RETURN n<=CASE WHEN p_action='request' THEN 3 ELSE 8 END AND g<=60;
END $$;
REVOKE ALL ON FUNCTION public.protege_auth_rate(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.protege_auth_rate(text,text) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
