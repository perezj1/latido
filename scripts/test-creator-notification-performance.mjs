import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'

const db=new PGlite(),owner=crypto.randomUUID(),other=crypto.randomUUID()
try{
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE PUBLICATION supabase_realtime;
  CREATE TABLE auth.users(id uuid PRIMARY KEY);
  CREATE TABLE public.profiles(id uuid PRIMARY KEY,name text);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
  CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT 'service_role'::text $$;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '{}'::jsonb $$;
  GRANT USAGE ON SCHEMA auth TO anon,authenticated;`)
 await db.query('INSERT INTO auth.users VALUES($1),($2)',[owner,other])
 await db.query("INSERT INTO profiles SELECT id,'Persona de prueba' FROM auth.users")
 await db.exec(await readFile(new URL('../supabase/creator_platform.sql',import.meta.url),'utf8'))
 const notifications=await readFile(new URL('../supabase/app_notifications.sql',import.meta.url),'utf8')
 await db.exec(notifications.split('-- Message notifications mirror')[0])
 const migration=(await readFile(new URL('../supabase/creator_notification_performance.sql',import.meta.url),'utf8')).replaceAll(' CONCURRENTLY','')
 await db.exec(migration);await db.exec(migration)
 const cleanup=await readFile(new URL('../supabase/creator_notification_cleanup.sql',import.meta.url),'utf8')
 await db.exec(cleanup);await db.exec(cleanup)
 await db.query(`INSERT INTO creator_profiles(id,owner_id,slug,name,handle,tagline,bio,topics,socials)
  VALUES('creator',$1,'creator','Creador','@creator',repeat('t',20),repeat('b',80),ARRAY['trabajo'],'[{"platform":"web","url":"https://example.com"}]')`,[owner])
 await db.query(`INSERT INTO creator_contents(id,creator_id,title,summary,url,platform,topic)
  VALUES('content','creator',repeat('t',15),repeat('s',40),'https://example.com','web','trabajo')`)
 await db.query("INSERT INTO creator_interactions(actor_id,action,target_type,target_id) VALUES($1,'helpful','content','content'),($1,'saved','creator','creator')",[other])
 const count=async sql=>Number(Object.values((await db.query(sql)).rows[0])[0])
 assert.equal(await count("SELECT count(*) FROM app_notifications WHERE kind='new_creator'"),1)
 await db.exec("UPDATE creator_profiles SET active=false WHERE id='creator'")
 assert.equal(await count("SELECT count(*) FROM app_notifications WHERE kind='new_creator'"),1,'Hiding defers physical cleanup')
 await db.query("SELECT set_config('test.uid',$1,false)",[other]);await db.exec('SET ROLE authenticated')
 assert.equal(await count("SELECT count(*) FROM app_notifications WHERE kind='new_creator'"),0,'Hidden broadcasts disappear immediately through RLS')
 await db.exec('RESET ROLE')
 await assert.rejects(db.transaction(async tx=>{await tx.exec('SET LOCAL ROLE authenticated');await tx.query('SELECT cleanup_hidden_creator_notifications()')}),/permission denied/)
 assert.equal(await count('SELECT count(*) FROM creator_contents'),1,'Hiding retains content')
 await db.exec("UPDATE creator_profiles SET active=true WHERE id='creator'")
 assert.equal(await count("SELECT count(*) FROM app_notifications WHERE kind='new_creator'"),1)
 await db.exec("DELETE FROM creator_profiles WHERE id='creator'")
 assert.equal(await count('SELECT count(*) FROM creator_contents'),0)
 assert.equal(await count('SELECT count(*) FROM creator_interactions'),0)
 assert.equal(await count("SELECT count(*) FROM app_notifications WHERE kind IN('creator_follow','content_helpful')"),0,'Cascade cleans interaction notifications')
 assert.equal(await count('SELECT cleanup_hidden_creator_notifications(1)'),1,'Maintenance cleans deleted creators, with a bounded batch')
 assert.equal(await count('SELECT cleanup_hidden_creator_notifications()'),0,'Maintenance is repeatable')
 console.log('PASS creator hide/show/delete, deferred cleanup, immediate RLS filtering, private maintenance, content cascade and repeatable migrations')
}finally{await db.close()}
