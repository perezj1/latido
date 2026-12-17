import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync}from'node:fs';import {PGlite}from'@electric-sql/pglite';
const sql=readFileSync(new URL('../infra/001-diccio.sql',import.meta.url),'utf8');
test('RLS, aislamiento de email/Google y perfiles posteriores, en PostgreSQL temporal',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role BYPASSRLS;CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,raw_user_meta_data jsonb DEFAULT '{}',raw_app_meta_data jsonb DEFAULT '{}');CREATE TABLE auth.flow_state(user_id uuid,provider_type text,code_challenge text,code_challenge_method text);CREATE TABLE public.profiles(id uuid PRIMARY KEY REFERENCES auth.users(id));CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;GRANT USAGE ON SCHEMA auth TO authenticated;GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;CREATE FUNCTION public.fixture_profile() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN INSERT INTO public.profiles VALUES(NEW.id);RETURN NEW;END $$;CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.fixture_profile();`);
  await db.exec(sql);
  const a='10000000-0000-4000-8000-000000000001',b='10000000-0000-4000-8000-000000000002',g='10000000-0000-4000-8000-000000000003';
  await db.exec(`INSERT INTO auth.users(id,raw_user_meta_data) VALUES('${a}','{"registro_origen":"diccio"}');INSERT INTO auth.users(id) VALUES('${b}');`);
  assert.deepEqual((await db.query(`SELECT id FROM public.profiles`)).rows,[{id:b}]);
  await db.exec(`UPDATE auth.users SET raw_user_meta_data='{}' WHERE id='${a}';INSERT INTO public.profiles VALUES('${a}') ON CONFLICT DO NOTHING;`);
  assert.equal((await db.query(`SELECT count(*)::int n FROM public.profiles WHERE id='${a}'`)).rows[0].n,0);
  await db.exec(`BEGIN;INSERT INTO public.diccio_oauth_requests(challenge,app_origin,return_to) VALUES(repeat('a',43),'https://diccio.latido.ch','/descubre');INSERT INTO auth.users(id,raw_app_meta_data) VALUES('${g}','{"provider":"google"}');INSERT INTO auth.flow_state VALUES('${g}','google',repeat('a',43),'s256');COMMIT;`);
  assert.equal((await db.query(`SELECT count(*)::int n FROM public.profiles WHERE id='${g}'`)).rows[0].n,0);
  await db.exec(`SET ROLE authenticated;SELECT set_config('request.jwt.claim.sub','${a}',false);INSERT INTO public.diccio_progreso(user_id,datos) VALUES('${a}','{"favs":["Gemeinde"]}');`);
  await assert.rejects(db.exec(`INSERT INTO public.diccio_progreso(user_id) VALUES('${b}');`),/row-level security/);
  await db.exec(`SELECT set_config('request.jwt.claim.sub','${b}',false);`);
  assert.equal((await db.query('SELECT * FROM public.diccio_progreso')).rows.length,0);
  assert.equal((await db.query(`UPDATE public.diccio_progreso SET datos='{}' WHERE user_id='${a}' RETURNING user_id`)).rows.length,0);
  await db.exec('SET ROLE anon;');await assert.rejects(db.query('SELECT * FROM public.diccio_progreso'),/permission denied/);
 }finally{await db.close()}
});
