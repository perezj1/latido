-- Apply manually AFTER reviewing. Never executed by the frontend or content seed.
-- Existing catalog entries are preserved except this explicitly requested rule update.
BEGIN;
UPDATE public.protege_risk_rules
SET data=jsonb_set(data,'{level}','"alta"'::jsonb)
WHERE id='advance' OR data->>'question_id'='advance';
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.protege_risk_rules WHERE data->>'question_id'='advance' AND data->>'level'='alta') THEN
  RAISE EXCEPTION 'Missing advance rule: install protege_content.sql first';
 END IF;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
