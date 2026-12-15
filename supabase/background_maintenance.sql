-- Managed extension tables retain their owners, indexes and HTTP response TTL.
-- https://supabase.com/docs/guides/cron/quickstart
-- https://supabase.com/kb/troubleshooting/supabase_troubleshooting_cron
BEGIN;
SET LOCAL lock_timeout='3s';

CREATE OR REPLACE FUNCTION public.cleanup_cron_run_history() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE removed integer;
BEGIN
 -- Inspect only the oldest 1000 runs through the existing runid primary key.
 -- End times can arrive out of order: keep unfinished and recently finished runs.
 -- ANY(array) also keeps the DELETE on the primary key rather than a heap scan.
 DELETE FROM cron.job_run_details WHERE runid=ANY(ARRAY(
  WITH oldest AS MATERIALIZED(
   SELECT runid,end_time FROM cron.job_run_details ORDER BY runid LIMIT 1000
  )
  SELECT runid FROM oldest WHERE end_time<now()-interval '30 days'
 ));
 GET DIAGNOSTICS removed=ROW_COUNT;
 RETURN removed;
END $$;
REVOKE ALL ON FUNCTION public.cleanup_cron_run_history() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_cron_run_history() TO service_role;

-- Independent jobs: one slow table must not prevent the others being maintained.
SELECT cron.schedule('latido-cron-history-retention','7,22,37,52 * * * *',
 $$SET statement_timeout='5s'; SELECT public.cleanup_cron_run_history()$$);
SELECT cron.schedule('latido-net-response-vacuum','41 3 * * *',
 'VACUUM (ANALYZE) net._http_response');
SELECT cron.schedule('latido-net-queue-vacuum','46 3 * * *',
 'VACUUM (ANALYZE) net.http_request_queue');
SELECT cron.schedule('latido-cron-history-vacuum','51 3 * * *',
 'VACUUM (ANALYZE) cron.job_run_details');
COMMIT;
