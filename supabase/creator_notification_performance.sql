-- Notification cleanup filters by kind/source, independently of the recipient.
-- The inbox's (recipient_id,kind,source_id) index cannot serve that lookup.
-- Keep this outside a transaction so the live index can be built concurrently.
CREATE INDEX CONCURRENTLY IF NOT EXISTS app_notifications_kind_source_idx
  ON public.app_notifications(kind,source_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS creator_interactions_cleanup_idx
  ON public.creator_interactions(target_type,target_id);
