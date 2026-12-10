import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { DEFAULT_CATALOG } from "../apps/protege/content.ts";
import { blankExperience } from "../apps/protege/domain.ts";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const browser = await chromium.launch(),
  results = [];
await mkdir("output/protege/landing", { recursive: true });
const h1 = "¿Te piden dinero para venir a Suiza? Compruébalo antes de pagar.";
const catalog = {
  ...DEFAULT_CATALOG,
  settings: { ...DEFAULT_CATALOG.settings, min_samples: 37 },
};
try {
  const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    }),
    page = await context.newPage();
  let releaseCatalog,
    catalogRequested = false;
  const catalogReady = new Promise((resolve) => {
    releaseCatalog = resolve;
  });
  await page.route("**/rest/v1/rpc/protege_catalog", async (route) => {
    catalogRequested = true;
    await catalogReady;
    await route.fulfill({ json: catalog });
  });
  await page.goto(base + "/?live=1");
  await page.getByRole("heading", { name: h1, exact: true }).waitFor();
  assert.equal(await page.locator(".mobile-nav").count(), 0);
  assert.equal(catalogRequested, true);
  assert.equal(
    await page
      .locator("#privacidad-protege")
      .innerText()
      .then((t) => t.includes("37 casos")),
    false,
  );
  releaseCatalog();
  await page
    .getByText(
      "Solo enseña grupos de 37 casos o más. Sin nombres, empresas ni teléfonos.",
      { exact: true },
    )
    .waitFor();
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(
    await page.title(),
    "Protege · Comprueba una oferta antes de pagar",
  );
  assert.equal(
    await page.locator("meta[name=robots]").getAttribute("content"),
    "index, follow",
  );
  assert.equal(
    await page
      .locator(".landing-faq details")
      .first()
      .evaluate((e) => e.open),
    true,
  );
  await page.locator(".landing-faq details").nth(1).locator("summary").focus();
  await page.keyboard.press("Enter");
  assert.equal(
    await page
      .locator(".landing-faq details")
      .nth(1)
      .evaluate((e) => e.open),
    true,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
    "auto",
  );
  for (const [width, height] of [
    [1280, 900],
    [768, 844],
    [390, 844],
    [320, 760],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      "landing overflow " + width,
    );
    assert.equal(
      await page.locator(".landing-header nav").isVisible(),
      width > 960,
    );
    assert.equal(
      await page.locator(".landing-header-offer").isVisible(),
      width > 600,
    );
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator(".landing-header nav")
    .getByRole("link", { name: "Herramientas", exact: true })
    .click();
  await page.waitForFunction(() => {
    const target = document
      .querySelector("#herramientas")
      .getBoundingClientRect().top;
    const header = document
      .querySelector(".landing-header")
      .getBoundingClientRect().bottom;
    return target >= header - 1 && target <= header + 48;
  });
  for (const to of [
    "/antes-de-pagar",
    "/ya-he-pagado",
    "/comprobar",
    "/radar",
    "/experiencia",
  ])
    assert.ok(await page.locator(`.protege-landing a[href^="${to}"]`).count());
  results.push(
    "Landing: appears before catalog; configured threshold; indexable metadata; native FAQ/keyboard; reduced motion; anchors; direct links; 1280/768/390/320 without horizontal overflow.",
  );
  await context.close();

  const authContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const now = Math.floor(Date.now() / 1000),
    user = {
      id: "11111111-1111-4111-8111-111111111111",
      aud: "authenticated",
      role: "authenticated",
      email: "fixture@example.invalid",
      email_confirmed_at: "2026-12-01T10:00:00Z",
      created_at: "2026-12-01T10:00:00Z",
      app_metadata: { provider: "email", providers: ["email"] },
      user_metadata: {},
      identities: [],
    };
  const jwt = [
    Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
      "base64url",
    ),
    Buffer.from(
      JSON.stringify({
        sub: user.id,
        exp: now + 3600,
        iat: now,
        role: "authenticated",
      }),
    ).toString("base64url"),
    "fixture-signature",
  ].join(".");
  const session = {
    access_token: jwt,
    refresh_token: "fixture-refresh-token",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: now + 3600,
    user,
  };
  const expired = { ...session, expires_at: now - 60 };
  const rows = [
    {
      ...blankExperience(),
      personal_confirmed: true,
      id: "22222222-2222-4222-8222-222222222222",
      created_at: "2026-12-08T10:00:00Z",
      updated_at: "2026-12-08T10:00:00Z",
    },
    {
      ...blankExperience(),
      personal_confirmed: true,
      id: "33333333-3333-4333-8333-333333333333",
      service_type: "vivienda",
      created_at: "2026-12-09T10:00:00Z",
      updated_at: "2026-12-09T10:00:00Z",
    },
  ];
  let releaseRefresh,
    refreshRequested = false,
    ownReads = 0;
  const refreshReady = new Promise((resolve) => {
    releaseRefresh = resolve;
  });
  await authContext.route("**/auth/v1/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/token")) {
      refreshRequested = true;
      await refreshReady;
      await route.fulfill({ json: session });
    } else if (url.pathname.endsWith("/logout"))
      await route.fulfill({ status: 204, body: "" });
    else await route.fulfill({ json: user });
  });
  await authContext.route("**/rest/v1/**", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith("protege_my_experiences")) {
      ownReads++;
      await route.fulfill({ json: rows });
    } else
      await route.fulfill({
        json: pathname.endsWith("protege_catalog")
          ? catalog
          : pathname.endsWith("get_my_account_access")
            ? { role: "member" }
            : [],
      });
  });
  // Read the configured public project URL in the browser module; no credentials are copied into tests.
  const setup = await authContext.newPage();
  await setup.goto(base + "/?demo=1");
  const storageKey = await setup.evaluate(async () => {
    const module = await import("/src/lib/supabase.js");
    return module.supabase.auth.storageKey;
  });
  await authContext.addInitScript(
    ({ key, expired }) => {
      if (!sessionStorage.getItem("protege-fixture-installed")) {
        sessionStorage.setItem(key, JSON.stringify(expired));
        sessionStorage.setItem("protege-fixture-installed", "1");
      }
      window.__landingSeen = false;
      new MutationObserver(() => {
        if (document.querySelector(".protege-landing"))
          window.__landingSeen = true;
      }).observe(document, { childList: true, subtree: true });
    },
    { key: storageKey, expired },
  );
  await setup.goto(base + "/?live=1");
  await setup
    .getByRole("status")
    .filter({ hasText: "Abriendo herramienta" })
    .waitFor();
  assert.equal(await setup.locator(".protege-landing,.signed-home").count(), 0);
  assert.equal(refreshRequested, true);
  releaseRefresh();
  await setup
    .getByRole("heading", { name: "¿Te han hecho una oferta?", exact: true })
    .waitFor();
  await setup.locator(".signed-latest").waitFor();
  assert.match(await setup.locator(".signed-latest").innerText(), /Vivienda/);
  assert.match(
    await setup.locator(".signed-latest").innerText(),
    /9[/.]12[/.]2026/,
  );
  assert.doesNotMatch(
    await setup.locator(".signed-latest").innerText(),
    /Ya cuenta en Radar/,
  );
  assert.equal(await setup.evaluate(() => window.__landingSeen), false);
  await setup.reload();
  await setup
    .getByRole("heading", { name: "¿Te han hecho una oferta?" })
    .waitFor();
  assert.equal(
    await setup.evaluate(() => window.__landingSeen),
    false,
    "Reload with a session must never render the public landing",
  );
  for (const [label, offer, selected] of [
    ["Trabajo", "empleo", "Trabajo en Suiza"],
    ["Vivienda", "vivienda", "Vivienda o habitación"],
    ["Trabajo y vivienda", "combinado", "Trabajo y vivienda"],
    ["Otra cosa", "", ""],
  ]) {
    await setup.goto(base + "/?live=1");
    await setup.locator(".signed-offer").waitFor();
    const link = setup
      .locator(".signed-offer-links")
      .getByRole("link", { name: label, exact: true });
    assert.equal(await link.evaluate((el) => el.tagName), "A");
    assert.equal(
      await link.evaluate((el) => el.getBoundingClientRect().height) >= 100,
      true,
    );
    await link.click();
    if (offer) {
      await setup
        .getByRole("heading", { name: "¿Qué te piden?", exact: true })
        .waitFor();
      assert.equal(new URL(setup.url()).searchParams.get("oferta"), offer);
      await setup.reload();
      await setup
        .getByRole("heading", { name: "¿Qué te piden?", exact: true })
        .waitFor();
      await setup
        .locator(".step-header")
        .getByRole("button", { name: "Atrás", exact: true })
        .click();
      await setup
        .getByRole("heading", {
          name: "¿Qué te ofrecen?",
          level: 1,
          exact: true,
        })
        .waitFor();
      assert.equal(
        await setup
          .getByRole("radio", { name: selected, exact: true })
          .isChecked(),
        true,
      );
    } else {
      await setup
        .getByRole("heading", {
          name: "¿Qué te ofrecen?",
          level: 1,
          exact: true,
        })
        .waitFor();
      assert.equal(
        await setup.locator(".questionnaire .design-option").count(),
        6,
      );
    }
  }
  await setup.goto(base + "/?live=1");
  await setup.locator(".signed-offer").waitFor();
  await setup.setViewportSize({ width: 1280, height: 900 });
  assert.equal(
    await setup
      .locator(".signed-offer-links a")
      .first()
      .evaluate((el) => el.getBoundingClientRect().height),
    64,
  );
  assert.equal(await setup.locator(".signed-home h1").count(), 1);
  assert.equal(
    await setup
      .locator(".signed-home")
      .getByText("Todavía no he pagado", { exact: true })
      .count(),
    0,
  );
  await setup.getByRole("link", { name: "Mi cuenta", exact: true }).click();
  await setup
    .getByRole("button", { name: "Cerrar sesión", exact: true })
    .click();
  await setup.locator(".protege-landing").waitFor();
  assert.equal(new URL(setup.url()).pathname, "/");
  assert.ok(ownReads > 0);
  results.push(
    "Session: delayed refresh displays only skeleton; existing own-experience RPC supplies latest row; cached-session reload never renders landing; sign-out returns to landing. All auth/database traffic intercepted; no real users or writes.",
  );
  await authContext.close();
  await writeFile(
    "output/protege/landing/pruebas.json",
    JSON.stringify(results, null, 2),
  );
  console.log(results.join("\n"));
} finally {
  await browser.close();
}
