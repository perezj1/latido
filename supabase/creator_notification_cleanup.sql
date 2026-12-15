-- Hiding a creator must not delete thousands of inbox rows in the same request.
-- RLS hides their broadcast immediately; maintenance removes it in small batches.
-- Follow this bootstrap with creator_notification_cleanup_queue.sql to avoid
-- scanning all broadcast notifications on each maintenance run.
BEGIN;
SET LOCAL lock_timeout='3s';
CREATE OR REPLACE FUNCTION public.is_notification_creator_visible(creator text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.creator_profiles WHERE id=creator AND active AND status='published')
$$;
REVOKE ALL ON FUNCTION public.is_notification_creator_visible(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_notification_creator_visible(text) TO authenticated;

DROP POLICY IF EXISTS app_notifications_creator_visibility ON public.app_notifications;
CREATE POLICY app_notifications_creator_visibility ON public.app_notifications AS RESTRICTIVE FOR SELECT TO authenticated
 USING(kind<>'new_creator' OR public.is_notification_creator_visible(source_id));

CREATE OR REPLACE FUNCTION public.sync_new_creator_notifications() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE was_visible boolean:=false;is_visible boolean:=NEW.active AND NEW.status='published';
BEGIN
 IF TG_OP='UPDATE' THEN was_visible:=OLD.active AND OLD.status='published';END IF;
 IF is_visible AND NOT was_visible THEN
  INSERT INTO public.app_notifications(recipient_id,kind,source_id,data,created_at)
  SELECT p.id,'new_creator',NEW.id,jsonb_build_object('creator_id',NEW.id,'creator_name',NEW.name,'href','/creadores/'||NEW.slug),now()
  FROM public.profiles p WHERE p.id<>NEW.owner_id
  ON CONFLICT(recipient_id,kind,source_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.cleanup_hidden_creator_notifications(batch_size integer DEFAULT 50) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE removed integer;
BEGIN
 DELETE FROM public.app_notifications WHERE id IN(
  SELECT n.id FROM public.app_notifications n WHERE n.kind='new_creator'
   AND NOT EXISTS(SELECT 1 FROM public.creator_profiles c WHERE c.id=n.source_id AND c.active AND c.status='published')
  ORDER BY n.kind,n.source_id LIMIT greatest(1,least(coalesce(batch_size,50),200)) FOR UPDATE OF n SKIP LOCKED
 );
 GET DIAGNOSTICS removed=ROW_COUNT;
 RETURN removed;
END $$;
REVOKE ALL ON FUNCTION public.cleanup_hidden_creator_notifications(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_hidden_creator_notifications(integer) TO service_role;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_extension WHERE extname='pg_cron') THEN
  PERFORM cron.schedule('latido-hidden-creator-notifications','*/10 * * * *','SELECT public.cleanup_hidden_creator_notifications()');
 END IF;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
