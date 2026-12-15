-- Small, frequently updated game tables otherwise wait too long for the default
-- vacuum threshold. Keep index-only summaries fast without touching game data.
BEGIN;
SET LOCAL lock_timeout='3s';
DO $$ DECLARE item record;BEGIN
 FOR item IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='suizamente_private' AND c.relkind='r'
 LOOP
  EXECUTE format('ALTER TABLE suizamente_private.%I SET (autovacuum_vacuum_scale_factor=0.05,autovacuum_vacuum_threshold=20,autovacuum_analyze_scale_factor=0.05,autovacuum_analyze_threshold=20)',item.relname);
 END LOOP;
END $$;
COMMIT;
