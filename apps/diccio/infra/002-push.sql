-- Run once after provisioning diccio_push_cron in Vault and the function secrets.
begin;
create table public.diccio_push (
 user_id uuid primary key references public.diccio_progreso(user_id) on delete cascade,
 subscription jsonb not null check(octet_length(subscription::text)<4096),
 zone text not null,
 local_day date,
 sent jsonb not null default '{}'::jsonb,
 revision uuid not null default gen_random_uuid()
);
create unique index diccio_endpoint on public.diccio_push ((subscription->>'endpoint'));
alter table public.diccio_push enable row level security;
revoke all on public.diccio_push from public,anon,authenticated;
grant select,insert,update,delete on public.diccio_push to service_role;
-- Only the authenticated edge handler writes. No browser policies.
select cron.schedule('diccio-push-minute','* * * * *', $task$
 select net.http_post(
  url:='https://zmievixfjefjppofebbh.supabase.co/functions/v1/diccio-push',
  headers:=jsonb_build_object('Content-Type','application/json','x-diccio-cron',
   (select decrypted_secret from vault.decrypted_secrets where name='diccio_push_cron')),
  body:=jsonb_build_object('minute',date_trunc('minute',now())),
  timeout_milliseconds:=45000
 ) where exists(select 1 from public.diccio_push);
$task$);
commit;
