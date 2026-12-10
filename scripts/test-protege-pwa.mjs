import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { DEFAULT_CATALOG } from "../apps/protege/content.ts";
const base = process.env.PROTEGE_PWA_TEST_URL || "http://localhost:8081";
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(12000);
try {
  await page.route("**/rest/v1/rpc/protege_*", (route) =>
    route.fulfill({
      json: route.request().url().endsWith("protege_catalog")
        ? DEFAULT_CATALOG
        : { available: false },
    }),
  );
  await page.goto(base);
  await page
    .getByRole("heading", { name: "¿Te piden dinero para venir a Suiza?" })
    .waitFor();
  const registration = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return { scope: r.scope, script: r.active.scriptURL };
  });
  assert.equal(registration.scope, base + "/");
  assert.equal(registration.script, base + "/protege/sw.js");
  const manifest = await (
    await page.request.get(base + "/protege/manifest.webmanifest")
  ).json();
  assert.equal(manifest.name, "Protege de latido.ch");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  for (const icon of manifest.icons) {
    const response = await page.request.get(base + icon.src);
    assert.equal(response.status(), 200);
    assert.match(response.headers()["content-type"], /image\/png/);
    const dimensions = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return `${img.naturalWidth}x${img.naturalHeight}`;
    }, icon.src);
    assert.equal(dimensions, icon.sizes);
  }
  const cdp = await context.newCDPSession(page);
  const details = await cdp.send("Page.getAppManifest");
  assert.deepEqual(details.errors, []);
  // Wait for first activation before requesting offline navigation.
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const installability = await cdp.send("Page.getInstallabilityErrors");
  assert.deepEqual(installability.installabilityErrors, []);
  await context.setOffline(true);
  await page.goto(base + "/radar");
  await page
    .getByRole("heading", { name: "Protegerte también empieza con una pausa." })
    .waitFor();
  const keys = await page.evaluate(() => caches.keys());
  assert.ok(keys.includes("protege-v2"));
  await context.setOffline(false);
  console.log(
    "Protege PWA: manifest, PNG sizes, independent worker, root scope, Chromium installability and offline fallback passed.",
  );
} finally {
  await browser.close();
}
