// Explicit opt-in smoke test. Generates one-time links without sending email.
// Only disposable example.invalid identities are created, and removed in finally.
import { readFile } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { createAuthHandler } from "../supabase/functions/protege-auth/handler.mjs";
if (process.env.PROTEGE_LIVE_TEST !== "1")
  throw new Error(
    "Set PROTEGE_LIVE_TEST=1 to run against the configured backend.",
  );
const env = { ...process.env };
for (const name of [".env", ".env.local"]) {
  try {
    const raw = await readFile(
      path.join(process.env.PROTEGE_ENV_DIR || process.cwd(), name),
      "utf8",
    );
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) env[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, "$2");
    }
  } catch {}
}
const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;
const adminKey = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !adminKey)
  throw new Error(
    "Backend URL, public key and server key are required; no credentials are printed.",
  );
const admin = createClient(url, adminKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const created = [];
async function edge(body, token = key) {
  const r = await fetch(url + "/functions/v1/protege-auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://protege.latido.ch",
      apikey: key,
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}
try {
  const health = await edge({ action: "health" }, adminKey);
  assert.equal(
    health.status,
    200,
    "SMTP authentication/connection health check failed",
  );
  assert.equal(health.data.smtp_connected, true);
  for (let i = 0; i < 2; i++) {
    const generated = await admin.auth.admin.generateLink({
      type: i === 0 ? "signup" : "magiclink",
      ...(i === 0 ? { password: "Synthetic-live-password-72941" } : {}),
      email: `protege-smoke-${Date.now()}-${i}@example.invalid`,
      options: { data: { registro_origen: "protege" } },
    });
    assert.equal(
      !!generated.error,
      false,
      "Disposable identity could not be created",
    );
    const id = generated.data.user.id;
    created.push(id);
    assert.equal(
      generated.data.user.app_metadata.protege_only,
      true,
      "Account must be isolated at creation",
    );
    const profile = await admin.from("profiles").select("id").eq("id", id);
    assert.equal(
      profile.data?.length,
      0,
      "Protege must not create a Latido profile",
    );
    if (i === 0) {
      const pending = await edge({
        action: "login",
        email: generated.data.user.email,
        password: "Synthetic-live-password-72941",
      });
      assert.ok(
        [400, 403].includes(pending.status),
        "A new password account must confirm its email first",
      );
    }
    const verified = await edge({
      action: "verify",
      token_hash: generated.data.properties.hashed_token,
      token_type: generated.data.properties.verification_type,
    });
    assert.equal(verified.status, 200, "One-time mail verification failed");
    assert.equal(
      verified.data.session?.user?.app_metadata?.protege_email_verified,
      true,
    );
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        headers: {
          Authorization: "Bearer " + verified.data.session.access_token,
        },
      },
    });
    created[i] = { id, client };
    if (i === 0) {
      const login = await edge({
        action: "login",
        email: generated.data.user.email,
        password: "Synthetic-live-password-72941",
      });
      assert.equal(
        login.status,
        200,
        "Confirmed email/password login must work",
      );
      assert.equal(login.data.session.user.id, id);
      const notLatido = await edge({
        action: "login",
        method: "latido",
        email: generated.data.user.email,
        password: "Synthetic-live-password-72941",
      });
      assert.equal(
        notLatido.status,
        400,
        "A private Protege account is not labelled as an existing Latido account",
      );
      const recovery = await admin.auth.admin.generateLink({
        type: "recovery",
        email: generated.data.user.email,
      });
      assert.equal(!!recovery.error, false, "Recovery token generation");
      const recovered = await edge({
        action: "verify",
        token_type: "recovery",
        token_hash: recovery.data.properties.hashed_token,
      });
      assert.equal(recovered.status, 200, "Recovery token verification");
      const passwordClient = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      await passwordClient.auth.setSession(recovered.data.session);
      const changed = await passwordClient.auth.updateUser({
        password: "Synthetic-updated-password-72941",
      });
      assert.equal(!!changed.error, false, "Recovery password update");
      const updatedLogin = await edge({
        action: "login",
        email: generated.data.user.email,
        password: "Synthetic-updated-password-72941",
      });
      assert.equal(updatedLogin.status, 200, "Login after password recovery");
    }
  }
  // Exercise the actual mail handler with real Auth and an in-memory delivery sink.
  // This checks signup/recovery messages without emailing a third party.
  const messages = [];
  const traced = {
    rpc: (...args) => admin.rpc(...args),
    from: (...args) => admin.from(...args),
    auth: {
      admin: {
        generateLink: async (args) => {
          const r = await admin.auth.admin.generateLink(args);
          if (
            r.data?.user &&
            !created.some((v) => (v.id || v) === r.data.user.id)
          )
            created.push({ id: r.data.user.id });
          return r;
        },
        updateUserById: (...args) => admin.auth.admin.updateUserById(...args),
      },
    },
  };
  const handler = createAuthHandler({
    admin: traced,
    client: () =>
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    mailer: { sendMail: async (message) => messages.push(message) },
    config: {
      url,
      anonKey: key,
      smtpAvailable: true,
      mailFrom: "synthetic@example.invalid",
    },
  });
  const local = async (body) =>
    handler(
      new Request(url + "/functions/v1/protege-auth", {
        method: "POST",
        headers: {
          Origin: "https://protege.latido.ch",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }),
    );
  const email = `protege-smoke-handler-${Date.now()}@example.invalid`;
  assert.equal(
    (
      await local({
        action: "signup",
        email,
        password: "Synthetic-mail-password-72941",
        return_to: "https://attacker.invalid",
      })
    ).status,
    200,
  );
  assert.equal(
    messages.length,
    1,
    "Signup generates exactly one branded email",
  );
  const mailLink = new URL(
    messages[0].text.split("\n").find((line) => line.startsWith("https://")),
  );
  assert.equal(mailLink.origin, "https://protege.latido.ch");
  assert.equal(mailLink.search, "");
  const token = new URLSearchParams(mailLink.hash.slice(1));
  assert.equal(token.get("volver"), "/", "Return destinations are allowlisted");
  const confirmed = await edge({
    action: "verify",
    token_hash: token.get("token_hash"),
    token_type: token.get("token_type"),
  });
  assert.equal(
    confirmed.status,
    200,
    "Signup mail contains a valid confirmation token",
  );
  assert.equal(confirmed.data.session.user.app_metadata.protege_only, true);
  assert.equal(
    (
      await edge({
        action: "login",
        email,
        password: "Synthetic-mail-password-72941",
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await local({
        action: "signup",
        email,
        password: "Another-synthetic-pass-72941",
      })
    ).status,
    200,
  );
  assert.equal(
    messages.length,
    1,
    "An existing account is not overwritten or sent a new signup token",
  );
  assert.equal(
    (
      await edge({
        action: "login",
        email,
        password: "Synthetic-mail-password-72941",
      })
    ).status,
    200,
    "Duplicate signup preserves the original password",
  );
  assert.equal((await local({ action: "recovery", email })).status, 200);
  assert.equal(messages.length, 2);
  const recoveryMail = new URL(
    messages[1].text.split("\n").find((line) => line.startsWith("https://")),
  );
  const recoveryParams = new URLSearchParams(recoveryMail.hash.slice(1));
  assert.equal(recoveryParams.get("token_type"), "recovery");
  assert.equal(
    (
      await edge({
        action: "verify",
        token_hash: recoveryParams.get("token_hash"),
        token_type: "recovery",
      })
    ).status,
    200,
  );
  // Existing Latido credentials still open the same identity and preserve its profile.
  const existing = await admin.auth.admin.createUser({
    email: `protege-smoke-latido-${Date.now()}@example.invalid`,
    password: "Synthetic-latido-password-72941",
    email_confirm: true,
  });
  assert.equal(!!existing.error, false, "Existing-account fixture creation");
  created.push({ id: existing.data.user.id });
  const latido = await edge({
    action: "login",
    method: "latido",
    email: existing.data.user.email,
    password: "Synthetic-latido-password-72941",
  });
  assert.equal(latido.status, 200, "Existing Latido email/password login");
  assert.equal(latido.data.session.user.id, existing.data.user.id);
  assert.equal(
    (await admin.from("profiles").select("id").eq("id", existing.data.user.id))
      .data?.length,
    1,
    "Existing Latido profile is preserved",
  );
  const challenge = Buffer.from(
    crypto.getRandomValues(new Uint8Array(32)),
  ).toString("base64url");
  const google = await edge({
    action: "google_start",
    challenge,
    return_to: "/experiencia",
  });
  assert.equal(google.status, 200, "Live Google authorization setup");
  const provider = await fetch(google.data.url, { redirect: "manual" });
  const destination = new URL(provider.headers.get("location"));
  assert.equal(destination.origin, "https://accounts.google.com");
  assert.equal(
    destination.searchParams.get("redirect_uri"),
    url + "/auth/v1/callback",
    "Reuse registered callback; no Google Cloud changes",
  );
  const consent = await fetch(destination.href);
  const html = await consent.text();
  assert.equal(
    html.includes("redirect_uri_mismatch"),
    false,
    "Google accepts the existing callback",
  );
  const payload = {
    service_type: "vivienda",
    contact_channel: "web",
    requested_amount_range: "medio",
    currency: "CHF",
    payment_made: true,
    service_outcome: "no_recibido",
    refund_outcome: "ninguna",
    signals: ["no_visit"],
    personal_confirmed: true,
  };
  const first = created[0].client,
    other = created[1].client;
  const saved = await first.rpc("protege_save_experience", { p_data: payload });
  assert.equal(
    !!saved.error,
    false,
    "Verified contribution could not be saved",
  );
  assert.equal((await first.rpc("protege_my_experiences")).data?.length, 1);
  assert.equal((await other.rpc("protege_my_experiences")).data?.length, 0);
  assert.equal(
    !!(await other.rpc("protege_delete_experience", { p_id: saved.data }))
      .error,
    true,
  );
  assert.equal(
    !!(
      await first.rpc("protege_save_experience", {
        p_data: { ...payload, service_outcome: "parcial" },
        p_id: saved.data,
      })
    ).error,
    false,
  );
  assert.equal(
    !!(await first.rpc("protege_delete_experience", { p_id: saved.data }))
      .error,
    false,
  );
  assert.equal((await first.rpc("protege_my_experiences")).data?.length, 0);
  const anon = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  assert.equal(!!(await anon.rpc("protege_my_experiences")).error, true);
  assert.equal(
    (await anon.rpc("protege_catalog")).data?.rules?.length > 0,
    true,
  );
  console.log(
    "Live: SMTP connection authenticated; signup/password/recovery and existing Latido credentials; Google opens with the existing callback; disposable identities verified through real one-time tokens; no Latido profiles; private contribution create/edit/delete and cross-user isolation passed. No email sent.",
  );
} finally {
  for (const account of created) {
    const id = typeof account === "string" ? account : account.id;
    const result = await admin.auth.admin.deleteUser(id);
    if (result.error)
      throw new Error(
        "Disposable identity cleanup failed; inspect the protected server logs.",
      );
  }
  console.log("Disposable identities and their contributions removed.");
}
