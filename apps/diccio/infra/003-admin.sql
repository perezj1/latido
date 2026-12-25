-- Diccio only. No parameters, identity comes from the verified session.
begin;
create function public.diccio_admin_resumen() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Zurich')::date;
  summary jsonb;
begin
  if not exists (
    select from auth.users u join auth.sessions s on s.user_id=u.id
    where u.id=auth.uid() and s.id::text=auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after>now())
      and u.deleted_at is null and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until<=now())
      and lower(u.email)=lower(auth.jwt()->>'email')
      and encode(sha256(convert_to(u.id::text||':'||lower(u.email),'UTF8')),'hex')
          ='f9bd8be99e3fe35268136f15eb2bb2669622a5e6f6dce65cf061506642fb0655'
  ) then
    raise insufficient_privilege using message='Acceso restringido';
  end if;

  with people as materialized (
    select u.id, (u.created_at at time zone 'Europe/Zurich')::date as joined,
      coalesce(u.raw_app_meta_data->>'diccio_only'='true',false) native,
      u.email_confirmed_at is not null and coalesce(u.raw_app_meta_data->>'diccio_email_verified'='true',false) verified,
      p.datos d
    from auth.users u left join public.diccio_progreso p on p.user_id=u.id
    where u.deleted_at is null
      and (u.raw_app_meta_data->>'diccio_only'='true' or p.datos ? 'perfil')
  ), events as materialized (
    select id, (to_timestamp((e->>'at')::bigint/1000.0) at time zone 'Europe/Zurich')::date as day,
           e->>'mode' as mode, e->>'ok'='true' correct
    from people cross join lateral jsonb_each(case when jsonb_typeof(d#>'{_sync,events}')='object'
      then d#>'{_sync,events}' else '{}' end) a(k,e)
    where e->>'at' ~ '^[0-9]{13}$'
  ), activity as materialized (
    select id,day from events where day between today-29 and today
    union
    select id, day from (
      select id, case when h->>1 ~ '^[0-9]{13}$' then
       (to_timestamp((h->>1)::bigint/1000.0) at time zone 'Europe/Zurich')::date end as day
      from people cross join lateral jsonb_array_elements(case when jsonb_typeof(d->'hist')='array'
        then d->'hist' else '[]' end) a(h)
    ) views where day between today-29 and today
  ), calendar as (
    select today-i as day from generate_series(0,29) i
  ), daily as (
    select c.day,
      (select count(*) from people p where native and p.joined=c.day) joined,
      (select count(*) from activity a where a.day=c.day) active,
      count(e.id) answers, count(e.id) filter(where e.correct) correct
    from calendar c left join events e using(day) group by c.day
  ), vocab as materialized (
    select k, v->'am' modes,
      case when v->>'v' ~ '^[0-9]{1,9}$' then (v->>'v')::int else 0 end views,
      case when v->>'ko' ~ '^[0-9]{1,9}$' then (v->>'ko')::int else 0 end errors,
      case when v->>'c' in ('3','4','5') then 1 else 0 end learned
    from people cross join lateral jsonb_each(case when jsonb_typeof(d->'w')='object' then d->'w' else '{}' end) w(k,v)
    where k !~ '^u[0-9]+$' and length(k) between 1 and 80
  ), words as (
    select k, sum(views) views,sum(errors) errors from vocab group by k
  ), games as (
    select m, (select count(*) from vocab where modes->>m='1') solved,
      (select count(*) from events where mode=m) attempts
    from unnest(array['significa','dice','articulo','hueco','escucha','plural','tarjetas']) m
  ), levels as (
    select coalesce(d#>>'{perfil,nivel}','A0') lvl,count(*) n from people
    where d ? 'perfil' and coalesce(d#>>'{perfil,nivel}','A0') in ('A0','A1','A2','B1','B2','C1','C2')
    group by 1
  )
  select jsonb_build_object(
    'asOf',now(),
    'registered',count(*) filter(where native),
    'verified',count(*) filter(where native and verified),
    'linked',count(*) filter(where not native),
    'onboarded',count(*) filter(where d->>'onb' in ('1','true')),
    'subscribed',(select count(*) from public.diccio_push where user_id in (select id from people)),
    'rounds',coalesce(sum(case when d#>>'{g,partidas}' ~ '^[0-9]{1,9}$' then (d#>>'{g,partidas}')::int else 0 end),0),
    'learned',(select coalesce(sum(learned),0) from vocab),
    'days',(select jsonb_agg(to_jsonb(r) order by day) from daily r),
    'active',(select jsonb_object_agg(span,(select count(distinct id) from activity where day>today-span)) from unnest(array[1,7,30]) span),
    'levels',(select jsonb_object_agg(lvl,n) from levels),
    'games',(select jsonb_agg(to_jsonb(r)) from games r),
    'views',(select jsonb_agg(jsonb_build_array(k,views) order by views desc,k) from
       (select k,views from words where views>0 order by views desc,k limit 10) ranked),
    'errors',(select jsonb_agg(jsonb_build_array(k,errors) order by errors desc,k) from
       (select k,errors from words where errors>0 order by errors desc,k limit 10) ranked)
  ) into summary from people;
  return summary;
end $$;
revoke all on function public.diccio_admin_resumen() from public,anon,authenticated,service_role;
grant execute on function public.diccio_admin_resumen() to authenticated;
notify pgrst,'reload schema';
commit;
