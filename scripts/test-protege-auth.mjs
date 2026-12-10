import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec(`
CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY,email_confirmed_at timestamptz,
 raw_user_meta_data jsonb DEFAULT '{}',raw_app_meta_data jsonb DEFAULT '{}');
CREATE TYPE auth.code_challenge_method AS ENUM('s256','plain');
CREATE TABLE auth.flow_state(user_id uuid,provider_type text,code_challenge text,code_challenge_method auth.code_challenge_method);
CREATE TABLE profiles(id uuid PRIMARY KEY,name text,banned boolean DEFAULT false);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('test.uid',true),'')::uuid$$;
CREATE FUNCTION is_business_promotion_admin() RETURNS boolean LANGUAGE sql STABLE AS $$SELECT false$$;
CREATE FUNCTION handle_new_user() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN INSERT INTO profiles(id) VALUES(NEW.id);RETURN NEW;END$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
GRANT USAGE ON SCHEMA public,auth TO anon,authenticated,service_role;
`);
await db.exec(await readFile("supabase/protege.sql", "utf8"));
const sql = await readFile("supabase/protege_auth.sql", "utf8");
await db.exec(sql);
await db.exec(sql);
const oauth = await readFile("supabase/protege_oauth.sql", "utf8");
await db.exec(oauth);
await db.exec(oauth);
const operations = await readFile("supabase/protege_operations.sql", "utf8");
await db.exec(operations);
await db.exec(operations);
const ordinary = "11111111-1111-4111-8111-111111111111";
const protege = "22222222-2222-4222-8222-222222222222";
await db.query(
  "INSERT INTO auth.users(id,email_confirmed_at,raw_user_meta_data) VALUES($1,now(),'{}'),($2,now(),'{\"registro_origen\":\"protege\"}')",
  [ordinary, protege],
);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      ordinary,
    ])
  ).rows[0].n,
  1,
);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      protege,
    ])
  ).rows[0].n,
  0,
);
assert.equal(
  (
    await db.query(
      "SELECT raw_app_meta_data->>'protege_only' v FROM auth.users WHERE id=$1",
      [protege],
    )
  ).rows[0].v,
  "true",
);
await db.exec(
  "INSERT INTO profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING",
);
await db.query("UPDATE auth.users SET raw_user_meta_data='{}' WHERE id=$1", [
  protege,
]);
await db.query("INSERT INTO profiles(id) VALUES($1)", [protege]);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      protege,
    ])
  ).rows[0].n,
  0,
  "Backfills and mutable metadata cannot reveal a Protege account",
);
const payload = {
  service_type: "vivienda",
  contact_channel: "web",
  requested_amount_range: "medio",
  currency: "CHF",
  payment_made: true,
  service_outcome: "no_recibido",
  refund_outcome: "ninguna",
  signals: [],
  personal_confirmed: true,
};
await db.exec(`SET test.uid='${protege}';SET ROLE authenticated`);
await assert.rejects(
  db.query("SELECT protege_publish_statistics_scheduled()"),
  /permission denied/,
);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [payload]),
  /Confirm your email/,
);
await assert.rejects(
  db.query("SELECT protege_auth_rate($1,'request')", ["a".repeat(64)]),
  /permission denied/,
);
await db.exec("RESET ROLE");
await db.query(
  "UPDATE auth.users SET raw_app_meta_data=raw_app_meta_data||'{\"protege_email_verified\":true}' WHERE id=$1",
  [protege],
);
await db.exec("SET ROLE authenticated");
assert.ok(
  (await db.query("SELECT protege_save_experience($1) id", [payload])).rows[0]
    .id,
);
await db.exec("RESET ROLE;SET ROLE service_role");
const attempts = [];
for (let i = 0; i < 4; i++)
  attempts.push(
    (
      await db.query("SELECT protege_auth_rate($1,'request') allowed", [
        "a".repeat(64),
      ])
    ).rows[0].allowed,
  );
assert.deepEqual(attempts, [true, true, true, false]);
await db.exec("RESET ROLE;SELECT protege_publish_statistics_scheduled()");
const published = (
  await db.query("SELECT last_published_at FROM protege_settings")
).rows[0].last_published_at;
await db.query("SELECT protege_publish_statistics_scheduled()");
assert.equal(
  (
    await db.query("SELECT last_published_at FROM protege_settings")
  ).rows[0].last_published_at.toISOString(),
  published.toISOString(),
);

// A Google signup is isolated before its first transaction commits; no callback cleanup window.
const google = "33333333-3333-4333-8333-333333333333";
const ordinaryGoogle = "44444444-4444-4444-8444-444444444444";
const googleChallenge = "g".repeat(43);
await db.exec("SET ROLE service_role");
await db.query("SELECT protege_oauth_begin($1,$2,$3)", [
  googleChallenge,
  "https://protege.latido.ch",
  "/experiencia",
]);
await db.exec("RESET ROLE;BEGIN");
await db.query(
  "INSERT INTO auth.flow_state(provider_type,code_challenge,code_challenge_method) VALUES('google',$1,'s256')",
  [googleChallenge],
);
await db.query(
  'INSERT INTO auth.users(id,raw_app_meta_data) VALUES($1,\'{"provider":"google"}\')',
  [google],
);
await db.query(
  "UPDATE auth.flow_state SET user_id=$1 WHERE code_challenge=$2",
  [google, googleChallenge],
);
await db.exec("COMMIT");
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      google,
    ])
  ).rows[0].n,
  0,
);
assert.equal(
  (
    await db.query(
      "SELECT raw_app_meta_data->>'protege_only' v FROM auth.users WHERE id=$1",
      [google],
    )
  ).rows[0].v,
  "true",
);
await db.query("INSERT INTO profiles(id) VALUES($1)", [google]);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      google,
    ])
  ).rows[0].n,
  0,
);
await db.query(
  'INSERT INTO auth.users(id,raw_app_meta_data) VALUES($1,\'{"provider":"google"}\')',
  [ordinaryGoogle],
);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      ordinaryGoogle,
    ])
  ).rows[0].n,
  1,
  "Ordinary Google signup is preserved",
);
// An existing Latido Google user remains a Latido user on a Protege login.
await db.query(
  "UPDATE auth.flow_state SET user_id=$1 WHERE code_challenge=$2",
  [ordinaryGoogle, googleChallenge],
);
assert.equal(
  (
    await db.query("SELECT count(*)::integer n FROM profiles WHERE id=$1", [
      ordinaryGoogle,
    ])
  ).rows[0].n,
  1,
);
await db.exec("SET ROLE authenticated");
await assert.rejects(
  db.query("SELECT protege_oauth_finish($1,$2)", [
    googleChallenge,
    "https://protege.latido.ch",
  ]),
  /permission denied/,
);
await db.exec("RESET ROLE;SET ROLE service_role");
await assert.rejects(
  db.query("SELECT protege_oauth_finish($1,$2)", [
    googleChallenge,
    "https://attacker.invalid",
  ]),
  /Invalid/,
);
assert.equal(
  (
    await db.query("SELECT protege_oauth_finish($1,$2) v", [
      googleChallenge,
      "https://protege.latido.ch",
    ])
  ).rows[0].v.return_to,
  "/experiencia",
);
await assert.rejects(
  db.query("SELECT protege_oauth_finish($1,$2)", [
    googleChallenge,
    "https://protege.latido.ch",
  ]),
  /used/,
);
await assert.rejects(
  db.query("SELECT protege_oauth_begin($1,$2,$3)", [
    "x".repeat(43),
    "https://protege.latido.ch",
    "https://attacker.invalid",
  ]),
  /Invalid/,
);
await db.exec("RESET ROLE");
await db.close();
console.log(
  "Protege Auth: ordinary signup preserved; immutable isolation and backfill guard; verified-email requirement; private persistent mail limits; deferred Google privacy; existing OAuth accounts preserved; origin/replay protection; idempotent migrations passed.",
);
