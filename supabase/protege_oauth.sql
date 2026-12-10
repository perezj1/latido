-- Reuse Latido's Google provider and registered Supabase callback, with PKCE.
-- This migration does not change providers, ordinary signup or existing profiles.
BEGIN;
CREATE TABLE IF NOT EXISTS public.protege_oauth_requests(
 challenge text PRIMARY KEY CHECK(challenge ~ '^[A-Za-z0-9_-]{43}$'),
 app_origin text NOT NULL, return_to text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '15 minutes',used_at timestamptz
);
ALTER TABLE public.protege_oauth_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.protege_oauth_requests FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.protege_oauth_begin(p_challenge text,p_origin text,p_return text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF p_origin NOT IN('https://protege.latido.ch','https://latido-protege.vercel.app','http://localhost:8080','http://127.0.0.1:8080')
 OR p_return NOT IN('/','/experiencia','/cuenta-tu-experiencia','/radar','/mi-cuenta') THEN
  RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid login destination';
 END IF;
 DELETE FROM public.protege_oauth_requests WHERE expires_at<now();
 INSERT INTO public.protege_oauth_requests(challenge,app_origin,return_to) VALUES(p_challenge,p_origin,p_return);
END $$;
CREATE OR REPLACE FUNCTION public.protege_oauth_finish(p_challenge text,p_origin text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE r public.protege_oauth_requests;
BEGIN
 SELECT * INTO r FROM public.protege_oauth_requests WHERE challenge=p_challenge AND app_origin=p_origin
 AND expires_at>now() AND used_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE SQLSTATE 'PT400' USING MESSAGE='Invalid, expired or used login request';END IF;
 UPDATE public.protege_oauth_requests SET used_at=now() WHERE challenge=r.challenge;
 RETURN jsonb_build_object('return_to',r.return_to);
END $$;
-- Supabase creates a new Google user and assigns flow_state.user_id in ONE transaction.
-- A deferred INSERT trigger can therefore identify the exact PKCE flow before COMMIT.
-- No generated profile becomes visible outside that transaction. Existing users never
-- run this INSERT trigger again. Ordinary Latido/Suizamente flows are left untouched.
CREATE OR REPLACE FUNCTION public.protege_isolate_google_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NEW.raw_app_meta_data->>'provider' IS DISTINCT FROM 'google' THEN RETURN NEW; END IF;
 IF EXISTS(
  SELECT 1 FROM auth.flow_state f JOIN public.protege_oauth_requests p ON p.challenge=f.code_challenge
  WHERE f.user_id=NEW.id AND f.provider_type='google' AND lower(f.code_challenge_method::text)='s256'
  AND p.expires_at>now() AND p.used_at IS NULL
 ) THEN
  UPDATE auth.users SET raw_app_meta_data=coalesce(raw_app_meta_data,'{}'::jsonb)||'{"protege_only":true,"protege_email_verified":true}'::jsonb,
   raw_user_meta_data=coalesce(raw_user_meta_data,'{}'::jsonb)||'{"registro_origen":"protege"}'::jsonb WHERE id=NEW.id;
  DELETE FROM public.profiles WHERE id=NEW.id;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS protege_isolate_google_signup ON auth.users;
CREATE CONSTRAINT TRIGGER protege_isolate_google_signup AFTER INSERT ON auth.users
 DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.protege_isolate_google_signup();
REVOKE ALL ON FUNCTION public.protege_oauth_begin(text,text,text),public.protege_oauth_finish(text,text),public.protege_isolate_google_signup() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.protege_oauth_begin(text,text,text),public.protege_oauth_finish(text,text) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
