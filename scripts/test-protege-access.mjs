import { DEFAULT_CATALOG } from "../apps/protege/content.ts";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });
page.setDefaultTimeout(12000);
const requests = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const user = {
  id: "33333333-3333-4333-8333-333333333333",
  aud: "authenticated",
  role: "authenticated",
  email: "synthetic@example.invalid",
  app_metadata: {
    protege_only: true,
    protege_email_verified: true,
    provider: "email",
    providers: ["email"],
  },
  user_metadata: { registro_origen: "protege" },
  created_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
};
const encode = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const session = {
  access_token: [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({
      sub: user.id,
      aud: "authenticated",
      role: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
    "synthetic-test-signature",
  ].join("."),
  refresh_token: "synthetic-refresh-token",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: "bearer",
  user,
};
await page.route("**/rest/v1/**", (r) =>
  r.fulfill({
    json: r.request().url().includes("/rpc/protege_catalog")
      ? DEFAULT_CATALOG
      : [],
  }),
);
await page.route("**/auth/v1/user", (r) => r.fulfill({ json: user }));
await page.route("**/functions/v1/protege-auth", async (r) => {
  const body = r.request().postDataJSON();
  requests.push(body);
  if (
    body.action === "login" ||
    body.action === "verify" ||
    body.action === "google_finish"
  )
    return r.fulfill({ json: { session, return_to: "/experiencia" } });
  return r.fulfill({ json: { sent: true } });
});
try {
  await page.goto(base + "/entrar?live=1&volver=%2Fexperiencia");
  await page.getByRole("heading", { name: "Entra", exact: true }).waitFor();
  await mkdir("output/protege", { recursive: true });
  await page.screenshot({
    path: "output/protege/access-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "output/protege/access-mobile.png",
    fullPage: true,
  });
  assert.equal(
    await page
      .getByRole("button", { name: "Entrar con Google", exact: true })
      .count(),
    1,
  );
  const enterTab = page.getByRole("tab", { name: "Entrar", exact: true });
  const createTab = page.getByRole("tab", {
    name: "Crear cuenta",
    exact: true,
  });
  await enterTab.focus();
  await page.keyboard.press("ArrowRight");
  await page
    .getByRole("heading", { name: "Crea tu cuenta", exact: true })
    .waitFor();
  assert.equal(await createTab.getAttribute("aria-selected"), "true");
  assert.equal(
    await page
      .getByRole("button", { name: "Crear cuenta con Google", exact: true })
      .count(),
    1,
  );
  assert.ok(
    (
      await page
        .getByRole("link", { name: "Crear cuenta con tu correo", exact: true })
        .getAttribute("href")
    ).startsWith("/crear-cuenta/correo"),
  );
  await createTab.focus();
  await page.keyboard.press("Home");
  await page.getByRole("heading", { name: "Entra", exact: true }).waitFor();
  assert.equal(await enterTab.getAttribute("aria-selected"), "true");
  await page
    .getByRole("button", { name: "Cerrar acceso", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Casos parecidos", exact: true })
    .waitFor();
  await page.goto(base + "/entrar?live=1&volver=%2Fexperiencia");
  await page
    .getByRole("link", { name: "Entrar con tu correo", exact: true })
    .click();
  await page.getByLabel("Correo", { exact: true }).fill(user.email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill("Synthetic-password-72941");
  await page
    .getByRole("button", { name: "Mostrar contraseña", exact: true })
    .click();
  assert.equal(
    await page.getByLabel("Contraseña", { exact: true }).getAttribute("type"),
    "text",
  );
  await page
    .getByRole("button", { name: "Iniciar sesión", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "¿Qué te ofrecieron?", exact: true })
    .waitFor();
  assert.equal(requests.find((r) => r.action === "login").method, "email");
  // A fresh document clears transient state; remove the mocked persisted session.
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + "/entrar/latido?live=1");
  await page
    .getByRole("heading", {
      name: "Entra con tu cuenta de Latido",
      exact: true,
    })
    .waitFor();
  await page.getByLabel("Correo", { exact: true }).fill(user.email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill("Synthetic-password-72941");
  await page
    .getByRole("button", { name: "Iniciar sesión", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "¿Qué te ofrecen?", exact: true })
    .waitFor();
  assert.equal(
    requests.filter((r) => r.action === "login").at(-1).method,
    "latido",
  );
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + "/crear-cuenta/correo?live=1");
  await page.getByLabel("Correo", { exact: true }).fill(user.email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill("Synthetic-password-72941");
  assert.equal(
    await page
      .getByRole("button", { name: "Crear cuenta", exact: true })
      .isDisabled(),
    true,
  );
  await page.getByLabel("Acepto las", { exact: false }).check();
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await page
    .getByRole("heading", { name: "Revisa tu correo", exact: true })
    .waitFor();
  assert.equal(requests.at(-1).action, "signup");
  await page.goto(base + "/recuperar-contrasena?live=1");
  await page.getByLabel("Correo", { exact: true }).fill(user.email);
  await page
    .getByRole("button", { name: "Enviar enlace de recuperación", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Revisa tu correo", exact: true })
    .waitFor();
  assert.equal(requests.at(-1).action, "recovery");
  // A recovery token is consumed only on an explicit button, then shows the password form.
  await page.goto(
    base +
      "/confirmar?live=1#token_hash=" +
      "a".repeat(64) +
      "&token_type=recovery",
  );
  const prior = requests.length;
  await page
    .getByRole("button", { name: "Recuperar contraseña", exact: true })
    .waitFor();
  assert.equal(
    requests.length,
    prior,
    "Visiting a mail link must not consume its token",
  );
  assert.equal(new URL(page.url()).hash, "");
  await page
    .getByRole("button", { name: "Recuperar contraseña", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Elige una contraseña nueva", exact: true })
    .waitFor();
  assert.equal(requests.at(-1).token_type, "recovery");
  await page
    .getByLabel("Nueva contraseña", { exact: true })
    .fill("Synthetic-new-password-72941");
  await page
    .getByLabel("Repite la contraseña", { exact: true })
    .fill("different-password");
  await page
    .getByRole("button", { name: "Guardar contraseña", exact: true })
    .click();
  await page
    .getByText("Las contraseñas no coinciden.", { exact: true })
    .waitFor();
  await page
    .getByLabel("Repite la contraseña", { exact: true })
    .fill("Synthetic-new-password-72941");
  await page
    .getByRole("button", { name: "Guardar contraseña", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "¿Qué te ofrecen?", exact: true })
    .waitFor();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.setItem("protege.google.verifier", "v".repeat(43));
  });
  await page.goto(base + "/auth/callback?code=synthetic-one-use-code");
  await page
    .getByRole("heading", { name: "¿Qué te ofrecieron?", exact: true })
    .waitFor();
  const google = requests.find((r) => r.action === "google_finish");
  assert.equal(google.code, "synthetic-one-use-code");
  assert.equal(google.verifier, "v".repeat(43));
  assert.equal(
    await page.evaluate(() =>
      sessionStorage.getItem("protege.google.verifier"),
    ),
    null,
  );
  assert.equal(new URL(page.url()).searchParams.has("code"), false);
  assert.deepEqual(errors, []);
  console.log(
    "Access browser: four options, email/Latido sessions, signup consent, recovery confirmation/password change, token scrubbing, PKCE callback and return destination passed (mocked backend).",
  );
} catch (e) {
  await page.screenshot({
    path: "output/protege/access-failure.png",
    fullPage: true,
  });
  console.log(
    JSON.stringify({
      headings: await page.locator("h1").allTextContents(),
      errors,
      actions: requests.map((r) => r.action),
    }),
  );
  throw e;
} finally {
  await browser.close();
}
