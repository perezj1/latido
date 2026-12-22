import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { DEFAULT_CATALOG } from "../apps/protege/content.ts";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [],
  requests = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (r) => requests.push(r.url()));
await page.route("**/rest/v1/rpc/protege_catalog", (r) =>
  r.fulfill({ json: DEFAULT_CATALOG }),
);
try {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + "/?live=1");
    await page
      .getByRole("heading", { name: "¿Qué te ofrecen?", exact: true })
      .waitFor();
    assert.equal(await page.locator(".offer-tile").count(), 4);
    assert.equal(await page.locator(".protege-landing").count(), 0);
    assert.match(await page.title(), /Antes de decidir, compruébalo\./);
    assert.equal(await page.locator(".information-short").isVisible(), true);
    await page
      .getByRole("link", { name: "Cómo funciona", exact: true })
      .click();
    await page.locator(".protege-landing").waitFor();
    assert.equal(new URL(page.url()).pathname, "/como-funciona");
    assert.equal(await page.locator("h1").count(), 1);
    assert.match(await page.locator("h1").innerText(), /Antes de decidir,/);
    assert.equal(await page.locator(".mobile-nav").count(), 0);
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      "https://protege.latido.ch/como-funciona",
    );
    assert.equal(
      await page.locator("meta[name=robots]").getAttribute("content"),
      "index, follow",
    );
    await page
      .getByRole("heading", {
        name: "No es normal que te pidan dinero por adelantado",
        exact: true,
      })
      .waitFor();
    assert.equal(
      await page
        .locator(".landing-header + .landing-wrap .landing-advance")
        .count(),
      1,
      "Advance warning immediately follows the header",
    );
    assert.ok(
      (await page.locator(".information-notice").innerText()).includes(
        "Eres responsable de informarte, de contrastar la información, de tus decisiones y de sus consecuencias.",
      ),
    );
    assert.equal(
      await page
        .locator(".information-notice")
        .locator("xpath=ancestor::details")
        .count(),
      0,
    );
    assert.ok(
      (await page.locator(".landing-footer").innerText()).includes(
        "Es solo informativa y no debe usarse para tomar una decisión.",
      ),
    );
    assert.equal(
      await page
        .locator(".landing-phone")
        .evaluate((e) => e.scrollHeight <= e.clientHeight),
      true,
      "Decorative phone is complete",
    );
    assert.equal(
      await page.locator(".landing-visual").getAttribute("inert"),
      "",
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      "No overflow at " + width,
    );
  }
  const second = page.locator(".landing-faq details").nth(1);
  await second.locator("summary").focus();
  await page.keyboard.press("Enter");
  assert.equal(await second.getAttribute("open"), "");
  await page.goto(base + "/condiciones?live=1");
  await page
    .getByRole("heading", {
      name: "Una herramienta para orientarte.",
      exact: true,
    })
    .waitFor();
  assert.match(
    await page.locator(".legal-section").first().innerText(),
    /^1\. Es solo información\./,
  );
  assert.ok(
    (await page.locator(".legal-section").first().innerText()).includes(
      "No debe usarse para tomar una decisión.",
    ),
  );
  for (const [from, to] of [
    ["/radar", "/casos"],
    ["/verifica", "/verificar"],
    ["/verifica/preguntas", "/verificar/mensaje"],
    ["/sobre-protege", "/como-funciona"],
    ["/antes-de-pagar", "/"],
    ["/ya-he-pagado/pasos", "/ya-he-pagado/documentos"],
  ]) {
    await page.goto(base + from + "?live=1&sentinel=kept");
    await page.waitForURL((u) => u.pathname === to);
    assert.equal(new URL(page.url()).searchParams.get("sentinel"), "kept");
  }
  const manifest = await (
    await page.request.get(base + "/protege/manifest.webmanifest")
  ).json();
  assert.match(manifest.description, /Antes de decidir, compruébalo/);
  assert.equal(
    manifest.shortcuts.some((s) => s.url === "/casos"),
    true,
  );
  assert.deepEqual(errors, []);
  assert.equal(
    requests.some((u) =>
      /protege_(save|delete|publish)|\/auth\/v1\/(signup|recover)/.test(u),
    ),
    false,
  );
  console.log(
    "App sencilla landing: root asks immediately; exact slogan and visible informative notices; red advance card; terms first point; aliases/query preservation; complete inert phone; 320/390/768/1280 and keyboard passed.",
  );
} finally {
  await browser.close();
}
