-- Apply after creator_notification_cleanup.sql and creator_notification_performance.sql.
-- Empty maintenance runs must not scan every user's broadcast notifications.
BEGIN;
SET LOCAL lock_timeout='3s';

CREATE TABLE IF NOT EXISTS public.creator_notification_cleanup_queue (
 creator_id text PRIMARY KEY,
 queued_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.creator_notification_cleanup_queue ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.creator_notification_cleanup_queue FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.queue_creator_notification_cleanup() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF TG_OP='DELETE' THEN
  INSERT INTO public.creator_notification_cleanup_queue(creator_id) VALUES(OLD.id)
  ON CONFLICT(creator_id) DO NOTHING;
  RETURN OLD;
 ELSIF NEW.active AND NEW.status='published' THEN
  -- This trigger runs before the broadcast trigger. If maintenance holds the
  -- queue row, wait here so reactivation inserts broadcasts AFTER its deletion.
  DELETE FROM public.creator_notification_cleanup_queue WHERE creator_id=NEW.id;
 ELSE
  INSERT INTO public.creator_notification_cleanup_queue(creator_id) VALUES(NEW.id)
  ON CONFLICT(creator_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_creator_notification_cleanup() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS creator_profiles_00_queue_notification_cleanup ON public.creator_profiles;
CREATE TRIGGER creator_profiles_00_queue_notification_cleanup
 AFTER INSERT OR UPDATE OF active,status OR DELETE ON public.creator_profiles
 FOR EACH ROW EXECUTE FUNCTION public.queue_creator_notification_cleanup();

-- One-time backfill, including notices whose creator was already deleted.
INSERT INTO public.creator_notification_cleanup_queue(creator_id)
 SELECT id FROM public.creator_profiles WHERE NOT(active AND status='published')
 UNION
 SELECT DISTINCT n.source_id FROM public.app_notifications n
 WHERE n.kind='new_creator' AND NOT EXISTS(
  SELECT 1 FROM public.creator_profiles c WHERE c.id=n.source_id
 )
ON CONFLICT(creator_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.cleanup_hidden_creator_notifications(batch_size integer DEFAULT 50) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
 pending record;
 removed integer:=0;
 affected integer;
 budget integer:=greatest(1,least(coalesce(batch_size,50),200));
BEGIN
 FOR pending IN
  SELECT creator_id FROM public.creator_notification_cleanup_queue
  ORDER BY queued_at,creator_id LIMIT 20 FOR UPDATE SKIP LOCKED
 LOOP
  IF NOT EXISTS(SELECT 1 FROM public.creator_profiles
   WHERE id=pending.creator_id AND active AND status='published') THEN
   DELETE FROM public.app_notifications WHERE id IN(
    SELECT n.id FROM public.app_notifications n
    WHERE n.kind='new_creator' AND n.source_id=pending.creator_id
    LIMIT budget-removed FOR UPDATE OF n SKIP LOCKED
   );
   GET DIAGNOSTICS affected=ROW_COUNT;
   removed:=removed+affected;
   -- A skipped/locked notification is still pending: do not lose its queue row.
   IF NOT EXISTS(SELECT 1 FROM public.app_notifications
    WHERE kind='new_creator' AND source_id=pending.creator_id) THEN
    DELETE FROM public.creator_notification_cleanup_queue WHERE creator_id=pending.creator_id;
   END IF;
  ELSE
   DELETE FROM public.creator_notification_cleanup_queue WHERE creator_id=pending.creator_id;
  END IF;
  EXIT WHEN removed>=budget;
 END LOOP;
 RETURN removed;
END $$;
REVOKE ALL ON FUNCTION public.cleanup_hidden_creator_notifications(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_hidden_creator_notifications(integer) TO service_role;
COMMIT;
