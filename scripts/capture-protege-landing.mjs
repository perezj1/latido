import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080",
  dir = "output/protege/landing";
await mkdir(dir, { recursive: true });
const b = await chromium.launch(),
  page = await b.newPage(),
  ref = await b.newPage(),
  pair = await b.newPage(),
  rows = [];
try {
  const compare = async (name, width, height, board) => {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    const a = await page.screenshot({
      path: `${dir}/${name}-${width}-app.png`,
      fullPage: true,
    });
    await ref.setViewportSize({ width, height });
    await ref.goto(base + "/apps/protege/disenos/protege.html?solo=" + board);
    await ref.locator("#p-" + board + " .marco").evaluate((el, width) => {
      el.style.width = width + "px";
      el.style.minWidth = "0";
    }, width);
    await ref.evaluate(() => document.fonts.ready);
    const r = await ref.screenshot({
      path: `${dir}/${name}-${width}-referencia.png`,
      fullPage: true,
    });
    await pair.setViewportSize({ width: width * 2 + 24, height });
    await pair.setContent(
      `<html><body style="margin:0;background:#dce2ea;font:14px Arial"><div style="display:grid;grid-template-columns:${width}px ${width}px;gap:24px;align-items:start"><div><div style="height:28px;background:white">App · ${name} · ${width}px</div><img style="display:block;width:100%" src="data:image/png;base64,${a.toString("base64")}"></div><div><div style="height:28px;background:white">Diseño · ${board}</div><img style="display:block;width:100%" src="data:image/png;base64,${r.toString("base64")}"></div></div></body></html>`,
    );
    await pair
      .locator("img")
      .last()
      .evaluate((img) => img.decode());
    await pair.screenshot({
      path: `${dir}/${name}-${width}-comparacion.png`,
      fullPage: true,
    });
    rows.push({ name, width, board, file: `${name}-${width}-comparacion.png` });
    console.log(name, width);
  };
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + "/?demo=1");
    await page.locator(".protege-landing").waitFor();
    await compare(
      "landing",
      width,
      width < 600 ? 844 : 900,
      width > 960 ? "Landing" : width >= 600 ? "LandingTablet" : "LandingMovil",
    );
  }
  await page.goto(base + "/entrar?demo=1");
  await page
    .getByRole("button", { name: "Probar con una cuenta ficticia" })
    .click();
  await page
    .getByRole("heading", { name: "¿Te han hecho una oferta?" })
    .waitFor();
  for (const width of [390, 1280])
    await compare(
      "inicio-vacio",
      width,
      width === 390 ? 844 : 900,
      width === 390 ? "Inicio-ninguna" : "InicioEscritorio",
    );
  await page
    .getByRole("link", { name: "Contar mi experiencia", exact: true })
    .click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await page.getByLabel("Es mi experiencia y acepto", { exact: false }).check();
  await page.getByRole("button", { name: "Enviar", exact: true }).click();
  await page
    .getByRole("link", { name: "Mis aportaciones", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Protege, inicio", exact: true })
    .click();
  await page.locator(".signed-latest").waitFor();
  for (const width of [390, 1280])
    await compare(
      "inicio-con-experiencia",
      width,
      width === 390 ? 844 : 900,
      width === 390 ? "Inicio" : "InicioEscritorio",
    );
  await writeFile(
    dir + "/comparaciones.html",
    `<!doctype html><html lang="es"><meta charset="utf-8"><title>Protege · Landing e inicio</title><style>body{font:16px/1.6 system-ui;margin:32px;color:#0f1a2b}a{color:#2449b8}</style><h1>Landing e inicio con sesión</h1><p>App a la izquierda; diseño a la derecha. El banner identifica la demo. La experiencia es sintética y solo existe en esta sesión.</p><ul>${rows.map((r) => `<li><a href="${r.file}">${r.name} · ${r.width}px</a></li>`).join("")}</ul></html>`,
  );
  console.log("8 comparaciones guardadas.");
} finally {
  await b.close();
}
