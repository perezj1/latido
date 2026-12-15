import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'

const db=new PGlite()
try{
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA cron;
  CREATE TABLE cron.job_run_details(runid bigint PRIMARY KEY,end_time timestamptz);
  CREATE TABLE cron.jobs(name text PRIMARY KEY,schedule text,command text);
  CREATE FUNCTION cron.schedule(name text,schedule text,command text) RETURNS bigint LANGUAGE sql AS $$
   INSERT INTO cron.jobs VALUES(name,schedule,command)
   ON CONFLICT(name) DO UPDATE SET schedule=excluded.schedule,command=excluded.command RETURNING 1::bigint
  $$;
  INSERT INTO cron.job_run_details VALUES(1,NULL),(2,now());
  INSERT INTO cron.job_run_details SELECT i,now()-interval '31 days' FROM generate_series(3,1202) i;
  INSERT INTO cron.job_run_details VALUES(1203,now());`)
 const migration=await readFile(new URL('../supabase/background_maintenance.sql',import.meta.url),'utf8')
 await db.exec(migration);await db.exec(migration)
 const count=async sql=>Number(Object.values((await db.query(sql)).rows[0])[0])
 assert.equal(await count('SELECT count(*) FROM cron.jobs'),4,'Schedules are idempotent')
 assert.equal(await count('SELECT cleanup_cron_run_history()'),998,'At most 1000 candidates are examined per run')
 assert.equal(await count('SELECT cleanup_cron_run_history()'),202,'Later batches continue through old runs')
 assert.equal(await count('SELECT cleanup_cron_run_history()'),0)
 assert.equal(await count('SELECT count(*) FROM cron.job_run_details'),3,'Keep recent runs and unfinished runs, including older run IDs')
 for(const role of ['anon','authenticated']){
  await assert.rejects(db.transaction(async tx=>{
   await tx.exec(`SET LOCAL ROLE ${role}`);await tx.query('SELECT cleanup_cron_run_history()')
  }),/permission denied/)
 }
 await db.transaction(async tx=>{
  await tx.exec('SET LOCAL ROLE service_role')
  assert.equal(Number((await tx.query('SELECT cleanup_cron_run_history() AS removed')).rows[0].removed),0)
 })
 console.log('PASS bounded cron retention, unfinished/recent run preservation, permissions and repeatable schedules')
}finally{await db.close()}
