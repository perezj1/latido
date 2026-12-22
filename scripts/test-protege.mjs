import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PDFDocument, PDFName } from "pdf-lib";
import {
  DEFAULT_CATALOG as catalog,
  routeAuthorities,
} from "../apps/protege/content.ts";
import {
  blankExperience,
  validateExperience,
  assessRisk,
  suppressedDistribution,
  aggregateDemo,
  checkQuestions,
  ruleAnswer,
  caseSummary,
  aggregateCases,
} from "../apps/protege/domain.ts";
import {
  newCase,
  parseCents,
  paymentTotals,
  statisticFromCase,
  documentModel,
  modelText,
  createPdf,
} from "../apps/protege/documents.ts";
const payload = {
  ...blankExperience(),
  personal_confirmed: true,
  payment_made: true,
  service_outcome: "no_recibido",
  refund_outcome: "ninguna",
  signals: ["no_contract"],
};
assert.deepEqual(validateExperience(payload), payload);
for (const key of [
  "phone",
  "story",
  "iban",
  "name",
  "company",
  "url",
  "files",
  "amount",
  "email",
  "user_id",
])
  assert.throws(() => validateExperience({ ...payload, [key]: "Forbidden" }));
assert.throws(() =>
  validateExperience({
    ...payload,
    payment_made: false,
    refund_outcome: "completa",
  }),
);
assert.throws(() =>
  validateExperience({ ...payload, signals: ["no_contract", "no_contract"] }),
);
assert.equal(
  assessRisk("empleo", { no_contract: "yes" }, catalog.rules, catalog.questions)
    .detected.length,
  1,
);
assert.equal(
  assessRisk(
    "vivienda",
    { reserve_job: "yes" },
    catalog.rules,
    catalog.questions,
  ).detected.length,
  0,
);
assert.ok(
  assessRisk(
    "empleo",
    { pressure: "unknown" },
    catalog.rules,
    catalog.questions,
  ).pending.length > 0,
);
assert.equal(
  assessRisk(
    "empleo",
    Object.fromEntries(catalog.questions.map((q) => [q.id, "no"])),
    catalog.rules,
    catalog.questions,
  ).detected.length,
  0,
);

for (const category of ["empleo", "vivienda", "combinado", "otros"]) {
  const asked = checkQuestions(category, catalog),
    questions = asked.map((q) => catalog.questions.find((x) => x.id === q.id));
  assert.equal(
    asked.length,
    category === "combinado" ? 7 : category === "otros" ? 5 : 6,
  );
  const good = Object.fromEntries(
    asked.map((q) => [
      q.id,
      ruleAnswer(q.id, ["advance", "pressure"].includes(q.id) ? "no" : "yes"),
    ]),
  );
  const advance = assessRisk(
    category,
    { ...good, advance: "yes" },
    catalog.rules,
    questions,
  );
  assert.equal(advance.attention, true, "Anticipo solo debe ser rojo");
  assert.equal(advance.detected.length, 1);
  assert.equal(advance.pending.length, 0);
  const legacyRules = catalog.rules.map((r) =>
    r.id === "advance" ? { ...r, level: "atencion" } : r,
  );
  assert.equal(
    assessRisk(category, { ...good, advance: "yes" }, legacyRules, questions)
      .attention,
    true,
    "A stale remote catalog must still flag advance red",
  );
  assert.equal(
    assessRisk(category, good, catalog.rules, questions).attention,
    false,
  );
  assert.equal(
    assessRisk(category, good, catalog.rules, questions).pending.length,
    0,
  );
  const extras = {
    ...good,
    reserve_job: "yes",
    documents: "unknown",
    no_refund: "unknown",
  };
  assert.equal(
    assessRisk(category, extras, catalog.rules, questions).detected.length,
    0,
    "Unasked questions do not affect results",
  );
  assert.equal(
    assessRisk(
      category,
      { ...good, authorization: "unknown" },
      catalog.rules,
      questions,
    ).pending.length,
    1,
  );
}
assert.equal(catalog.rules.find((r) => r.id === "advance").level, "alta");
assert.equal(ruleAnswer("no_contract", "yes"), "no");
assert.equal(ruleAnswer("no_contract", "no"), "yes");
assert.equal(ruleAnswer("authorization", "no"), "unknown");
assert.equal(ruleAnswer("no_employer", "no"), "unknown");
assert.equal(
  caseSummary([
    { label: "completo", count: 25 },
    { label: "parcial", count: null },
    { label: "no_recibido", count: 65 },
  ]),
  null,
);
assert.equal(
  caseSummary([
    { label: "completo", count: 25 },
    { label: "parcial", count: 30 },
  ]),
  null,
);
assert.deepEqual(
  caseSummary([
    { label: "completo", count: 25 },
    { label: "parcial", count: 30 },
    { label: "no_recibido", count: 65 },
  ]),
  { complete: 25, partial: 30, none: 65, total: 120 },
);
assert.equal(
  suppressedDistribution({ a: 2, b: 8, c: 20 }).filter((x) => x.count === null)
    .length,
  2,
);
assert.equal(parseCents("0.10") + parseCents("0,20"), 30);
assert.throws(() => parseCents("1.234"));
const draft = newCase();
draft.person = "Ángela Müller";
draft.other_party = "Entidad ficticia";
draft.contract_date = "2026-12-01";
draft.free_es = "Texto original en español: habitación y devolución.";
draft.payments = [
  {
    id: "a",
    date: "2026-12-02",
    amount: "100.10",
    recovered: "20.05",
    currency: "CHF",
    method: "transferencia",
    reference: "SYNTHETIC-ONLY",
  },
  {
    id: "b",
    date: "2026-12-03",
    amount: "200.20",
    recovered: "0",
    currency: "EUR",
    method: "tarjeta",
    reference: "",
  },
];
assert.deepEqual(paymentTotals(draft.payments), {
  CHF: { paid: 10010, recovered: 2005, pending: 8005 },
  EUR: { paid: 20020, recovered: 0, pending: 20020 },
});
draft.requested_range = "alto";
const contribution = statisticFromCase(draft, "CHF");
assert.equal(
  contribution.requested_amount_range,
  "alto",
  "Requested range must not be inferred from money paid",
);
assert.equal(JSON.stringify(contribution).includes("Müller"), false);
assert.equal(JSON.stringify(contribution).includes("SYNTHETIC"), false);
assert.ok(
  routeAuthorities(catalog, {
    country: "ES",
    service: "empleo",
    incident: "digital",
    canton: "",
    language: "es",
  }).some((a) => a.id === "incibe"),
);
await mkdir("output/protege/pdf", { recursive: true });
const font = await readFile("apps/protege/assets/NotoSans-Regular.ttf");
for (const template of catalog.templates)
  for (const language of ["es", "de"]) {
    const model = documentModel(draft, template, language);
    assert.match(modelText(model), /Müller/);
    if (template.id !== "evidence") {
      assert.match(modelText(model), /100\.10 CHF/);
      assert.match(modelText(model), /200\.20 EUR/);
    }
    assert.equal(
      model.footer,
      language === "es"
        ? "Preparado por la persona declarante con Protege de latido.ch. No es un formulario oficial."
        : "Von der erklärenden Person mit Protege von latido.ch erstellt. Kein amtliches Formular.",
    );
    const bytes = await createPdf(model, font);
    assert.equal(
      (await PDFDocument.load(bytes, { updateMetadata: false })).getProducer(),
      "Protege (latido.ch), generación local",
    );
    await writeFile(`output/protege/pdf/${template.id}-${language}.pdf`, bytes);
  }
const extended = {
  ...draft,
  free_es: "Un relato extenso con carácter español y datos sintéticos. ".repeat(
    150,
  ),
};
await writeFile(
  "output/protege/pdf/long-de.pdf",
  await createPdf(documentModel(extended, catalog.templates[0], "de"), font),
);
const attachment = await PDFDocument.create(),
  attachmentPage = attachment.addPage();
attachmentPage.node.set(
  PDFName.of("Annots"),
  attachment.context.obj([
    {
      Type: "Annot",
      Subtype: "Link",
      Rect: [0, 0, 10, 10],
      A: { S: "JavaScript", JS: 'app.alert("synthetic")' },
    },
  ]),
);
const original = await attachment.save(),
  attachedFile = new File([original], "synthetic-proof.pdf", {
    type: "application/pdf",
  });
const merged = await PDFDocument.load(
  await createPdf(documentModel(draft, catalog.templates[0], "es"), font, [
    { id: "fixture", file: attachedFile },
  ]),
);
assert.equal(
  merged.getPage(merged.getPageCount() - 1).node.get(PDFName.of("Annots")),
  undefined,
  "Merged copies must strip active annotations",
);
assert.ok(
  (await PDFDocument.load(await attachedFile.arrayBuffer()))
    .getPage(0)
    .node.get(PDFName.of("Annots")),
  "Original evidence is unchanged",
);

const db = new PGlite(),
  owner = "11111111-1111-4111-8111-111111111111",
  stranger = "22222222-2222-4222-8222-222222222222",
  admin = "33333333-3333-4333-8333-333333333333",
  unverified = "44444444-4444-4444-8444-444444444444";
await db.exec(
  `CREATE ROLE anon;CREATE ROLE authenticated;CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY,email_confirmed_at timestamptz);CREATE TABLE profiles(id uuid PRIMARY KEY,banned boolean DEFAULT false);CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('test.uid',true),'')::uuid$$;CREATE FUNCTION is_business_promotion_admin() RETURNS boolean LANGUAGE sql STABLE AS $$SELECT coalesce(current_setting('test.admin',true),'false')='true'$$;GRANT USAGE ON SCHEMA public,auth TO anon,authenticated;INSERT INTO auth.users VALUES('${owner}',now()),('${stranger}',now()),('${admin}',now()),('${unverified}',null);INSERT INTO profiles SELECT id,false FROM auth.users;`,
);
const schema = await readFile("supabase/protege.sql", "utf8"),
  seeds = await readFile("supabase/protege_content.sql", "utf8");
await db.exec(schema);
await db.exec(seeds);
await db.exec(schema);
await db.exec(seeds);
async function identity(id, administrator = false, role = "authenticated") {
  await db.exec(
    `RESET ROLE;SET test.uid='${id}';SET test.admin='${administrator}';SET ROLE ${role}`,
  );
}
await identity(unverified);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [payload]),
  /Verified account/i,
);
await identity(owner);
const id = (
  await db.query("SELECT protege_save_experience($1) AS id", [payload])
).rows[0].id;
assert.equal(
  (await db.query("SELECT protege_my_experiences() AS rows")).rows[0].rows
    .length,
  1,
);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [payload]),
  /duplicate/i,
);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [
    { ...payload, iban: "CH synthetic" },
  ]),
  /Forbidden/i,
);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [
    { ...payload, service_type: null },
  ]),
  /not-null|enumeration/i,
);
await assert.rejects(
  db.query("UPDATE protege_experiences SET service_outcome='completo'"),
  /permission denied/i,
);
await db.query("SELECT protege_save_experience($1,$2)", [
  { ...payload, service_outcome: "parcial" },
  id,
]);
assert.equal(
  (await db.query("SELECT service_outcome FROM protege_experiences")).rows[0]
    .service_outcome,
  "parcial",
);
await identity(stranger);
assert.equal(
  (await db.query("SELECT id FROM protege_experiences")).rows.length,
  0,
);
await assert.rejects(
  db.query("SELECT protege_save_experience($1,$2)", [payload, id]),
  /Own contribution/i,
);
await assert.rejects(
  db.query("SELECT protege_delete_experience($1)", [id]),
  /Own contribution/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_metrics()"),
  /Admin required/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_incident('pdf')"),
  /Admin required/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_save($1,$2)", [
    "settings",
    { min_samples: 1, cell_min: 1, rounding: 1 },
  ]),
  /Admin required/i,
);
await identity("", false, "anon");
await assert.rejects(
  db.query("SELECT id FROM protege_experiences"),
  /permission denied/i,
);
const filter = {
  service_type: "empleo",
  currency: "CHF",
  amount_band: "hasta_999",
  channel_group: "digital",
  profile: "condiciones_pendientes",
};
assert.deepEqual(
  (await db.query("SELECT protege_radar($1) AS r", [filter])).rows[0].r,
  { available: false },
);
await assert.rejects(
  db.query("SELECT protege_radar($1)", [{ ...filter, user_id: owner }]),
  /Fixed cohorts/i,
);
await db.exec("RESET ROLE");
await db.query(
  `INSERT INTO public.protege_experiences(user_id,service_type,contact_channel,requested_amount_range,currency,payment_made,service_outcome,refund_outcome,signals,personal_confirmed,fingerprint) SELECT $1,'empleo','mensajeria','medio','CHF',true,CASE WHEN n<=2 THEN 'completo' WHEN n<=10 THEN 'parcial' ELSE 'no_recibido' END,'ninguna',ARRAY['no_contract'],true,'synthetic-'||n FROM generate_series(1,60) n`,
  [stranger],
);
await identity(admin, true);
await db.query("SELECT protege_admin_incident('pdf')");
const incident = (await db.query("SELECT protege_admin_incidents() AS entries"))
  .rows[0].entries[0];
await db.query("SELECT protege_admin_incident($1,$2)", ["pdf", incident.id]);
assert.equal(
  (await db.query("SELECT protege_admin_incidents() AS entries")).rows[0]
    .entries[0].status,
  "resolved",
);
await assert.rejects(
  db.query("SELECT protege_admin_save($1,$2)", [
    "sources",
    { ...catalog.sources[0], url: "javascript:alert(1)" },
  ]),
  /HTTPS/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_save($1,$2)", [
    "questions",
    { ...catalog.questions[0], categories: "invalid" },
  ]),
  /catalog list/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_save($1,$2)", [
    "templates",
    {
      ...catalog.templates[0],
      request_es: "Texto modificado sin nueva versión.",
    },
  ]),
  /Increment template/i,
);
await db.query("SELECT protege_admin_save($1,$2)", [
  "templates",
  { ...catalog.templates[0], version: 2 },
]);
assert.equal(
  (await db.query("SELECT id FROM protege_experiences")).rows.length,
  0,
  "Admins do not receive other users contribution rows",
);
await db.query("SELECT protege_publish_statistics()");
await assert.rejects(
  db.query("SELECT protege_publish_statistics()"),
  /24 hours/i,
);
await assert.rejects(
  db.query("SELECT protege_admin_save($1,$2)", [
    "settings",
    { min_samples: 1, cell_min: 1, rounding: 1 },
  ]),
  /check constraint/i,
);
await identity("", false, "anon");
const result = (await db.query("SELECT protege_radar($1) AS r", [filter]))
  .rows[0].r;
assert.equal(result.available, true);
assert.equal(result.outcomes.filter((v) => v.count === null).length, 2);
for (const forbidden of [
  "user_id",
  "fingerprint",
  "created_at",
  "email",
  "iban",
  "11111111",
  "22222222",
])
  assert.equal(JSON.stringify(result).includes(forbidden), false);
const stable = JSON.stringify(result);
await identity(owner);
await db.query("SELECT protege_delete_experience($1)", [id]);
assert.equal(
  (await db.query("SELECT protege_my_experiences() AS rows")).rows[0].rows
    .length,
  0,
);
for (let i = 0; i < 4; i++) {
  await db.exec(
    "RESET ROLE;DELETE FROM protege_rate_limits WHERE bucket NOT LIKE 'daily:%'",
  );
  await identity(owner);
  const another = (
    await db.query("SELECT protege_save_experience($1) AS id", [
      { ...payload, distinct_case_confirmed: true },
    ])
  ).rows[0].id;
  await db.query("SELECT protege_delete_experience($1)", [another]);
}
await db.exec(
  "RESET ROLE;DELETE FROM protege_rate_limits WHERE bucket NOT LIKE 'daily:%'",
);
await identity(owner);
await assert.rejects(
  db.query("SELECT protege_save_experience($1)", [
    { ...payload, distinct_case_confirmed: true },
  ]),
  /Daily submission/i,
);
await identity("", false, "anon");
assert.equal(
  JSON.stringify(
    (await db.query("SELECT protege_radar($1) AS r", [filter])).rows[0].r,
  ),
  stable,
  "Immutable release prevents before/after differencing",
);
for (let i = 0; i < 29; i++)
  await db.query("SELECT protege_radar($1)", [filter]);
await assert.rejects(
  db.query("SELECT protege_radar($1)", [filter]),
  /Rate limit/i,
);

// The manual migrations are exercised ONLY in this disposable local database.
await db.exec("RESET ROLE;CREATE ROLE service_role");
await db.query(
  "UPDATE protege_risk_rules SET data=jsonb_set(data,'{level}','\"atencion\"') WHERE id='advance'",
);
await db.exec(await readFile("supabase/protege_advance_alert.sql", "utf8"));
assert.equal(
  (
    await db.query(
      "SELECT data->>'level' level FROM protege_risk_rules WHERE id='advance'",
    )
  ).rows[0].level,
  "alta",
);
const last = (await db.query("SELECT last_published_at FROM protege_settings"))
  .rows[0].last_published_at;
await db.exec(await readFile("supabase/protege_cases.sql", "utf8"));
assert.equal(
  (await db.query("SELECT count(*)::int n FROM protege_radar_snapshots"))
    .rows[0].n,
  0,
  "Old partitions must disappear atomically",
);
assert.equal(
  (
    await db.query("SELECT last_published_at FROM protege_settings")
  ).rows[0].last_published_at.toISOString(),
  last.toISOString(),
  "A migration cannot reset the release cooldown",
);
await identity(admin, true);
await assert.rejects(
  db.query("SELECT protege_publish_statistics()"),
  /24 hours/,
);
await db.exec(
  "RESET ROLE;DELETE FROM protege_rate_limits;UPDATE protege_settings SET last_published_at=now()-interval '25 hours'",
);
await identity(admin, true);
await db.query("SELECT protege_publish_statistics()");
await db.exec("RESET ROLE");
assert.ok(
  (await db.query("SELECT cohort FROM protege_radar_snapshots")).rows.every(
    (r) => r.cohort.startsWith("service:"),
  ),
);
await identity("", false, "anon");
const serviceResult = (await db.query("SELECT protege_cases('empleo') r"))
  .rows[0].r;
assert.equal(serviceResult.available, true);
assert.equal(serviceResult.outcomes.filter((r) => r.count === null).length, 2);
assert.equal(
  caseSummary(serviceResult.outcomes),
  null,
  "No phrase/bar when any component is suppressed",
);
assert.deepEqual(
  (await db.query("SELECT protege_radar($1) r", [filter])).rows[0].r,
  { available: false },
  "Legacy endpoint must not expose the former groups",
);
await assert.rejects(
  db.query("SELECT protege_cases('asesoria')"),
  /Service-only/,
);
await assert.rejects(
  db.query("SELECT protege_publish_cases(false)"),
  /permission denied/,
);
await assert.rejects(
  db.query("SELECT protege_publish_statistics_scheduled()"),
  /permission denied/,
);
for (const forbidden of ["user_id", "fingerprint", "email", "iban"])
  assert.equal(JSON.stringify(serviceResult).includes(forbidden), false);
await db.exec(
  "RESET ROLE;DELETE FROM protege_rate_limits;UPDATE protege_settings SET last_published_at=now()-interval '25 hours'",
);
await db.query("SELECT protege_publish_statistics_scheduled()");
const released = (
  await db.query("SELECT last_published_at FROM protege_settings")
).rows[0].last_published_at;
await db.query("SELECT protege_publish_statistics_scheduled()");
assert.equal(
  (
    await db.query("SELECT last_published_at FROM protege_settings")
  ).rows[0].last_published_at.toISOString(),
  released.toISOString(),
);
await identity("", false, "anon");
for (let i = 0; i < 30; i++) await db.query("SELECT protege_cases('empleo')");
await assert.rejects(db.query("SELECT protege_cases('empleo')"), /Rate limit/);
await db.close();
console.log(
  "Protege v2: typed rules, strict schema, currency arithmetic, 14 bilingual PDFs + long PDF, SQL migration, RLS, duplicate control, immutable/coarse Radar, complementary suppression, server rate limit and withdrawal passed.",
);
