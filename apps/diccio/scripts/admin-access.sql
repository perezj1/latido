begin read only;
do $$
declare
  owner_claims jsonb;
  report jsonb;
begin
  select jsonb_build_object('sub',u.id,'session_id',s.id,'email',u.email,'role','authenticated') into strict owner_claims
    from auth.users u join auth.sessions s on s.user_id=u.id
    where encode(sha256(convert_to(u.id::text||':'||lower(u.email),'UTF8')),'hex')='f9bd8be99e3fe35268136f15eb2bb2669622a5e6f6dce65cf061506642fb0655'
    and (s.not_after is null or s.not_after>now()) order by s.created_at desc limit 1;
  assert not has_function_privilege('anon','public.diccio_admin_resumen()','EXECUTE');
  assert has_function_privilege('authenticated','public.diccio_admin_resumen()','EXECUTE');
  perform set_config('request.jwt.claims',owner_claims::text,true);
  report:=public.diccio_admin_resumen();
  assert jsonb_array_length(report->'days')=30 and jsonb_array_length(report->'games')=7;
  assert report::text not like '%'||(owner_claims->>'email')||'%';
  assert report::text not like '%'||(owner_claims->>'sub')||'%';
  perform set_config('test.diccio',jsonb_build_object('today',report#>'{days,29,joined}','registered',report->'registered','verified',report->'verified','shared',report->'linked','weekly',(select sum((x->>'joined')::int) from jsonb_array_elements(report->'days') with ordinality as a(x,n) where n>23),'monthly',(select sum((x->>'joined')::int) from jsonb_array_elements(report->'days') x))::text,true);
  for report in select unnest(array['{}'::jsonb,owner_claims||jsonb_build_object('email','other@example.test'),owner_claims||jsonb_build_object('sub',gen_random_uuid()),owner_claims||jsonb_build_object('session_id',gen_random_uuid())])
  loop
    perform set_config('request.jwt.claims',report::text,true);
    begin
      perform public.diccio_admin_resumen();
      raise exception 'expected denial';
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;
select current_setting('test.diccio')::jsonb as approved, 'OK' as denials;
rollback;