import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const dir = "output/protege/cercano";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const rows = [],
  errors = [];
const style = ".demo-banner,.auth-demo{display:none !important}";
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 960 },
    });
    const ref = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 960 },
    });
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await page.goto(
        base + path + (path.includes("?") ? "&" : "?") + "demo=1",
      );
      await page.locator("h1").first().waitFor();
    };
    const shot = async (name, reference = name) => {
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(0,0);
      assert.equal(await page.locator("h1").count(), 1, name + ": one h1");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        name + ": no overflow",
      );
      await page.screenshot({
        path: `${dir}/${width}-${name}-app.png`,
        fullPage: true,
        style,
      });
      await ref.goto(
        base + "/apps/protege/disenos/protege.html?solo=" + reference,
      );
      await ref.evaluate(() => document.fonts.ready);
      await ref.screenshot({
        path: `${dir}/${width}-${name}-referencia.png`,
        fullPage: true,
      });
      rows.push({ width, name, reference });
    };
    await go("/entrar");
    await shot("Entrar");
    await page.getByRole("tab", { name: "Crear cuenta", exact: true }).click();
    await shot("EntrarCrear");
    await page
      .getByRole("button", { name: "Probar con una cuenta ficticia" })
      .click();
    await page
      .getByRole("heading", { name: "¿En qué te ayudamos hoy?", exact: true })
      .waitFor();
    await shot(width === 1280 ? "InicioEscritorio" : "Inicio");
    if (width === 390) {
      await go("/antes-de-pagar?oferta=vivienda");
      for (const label of [
        "Dinero por adelantado",
        "Pagar para reservar la vivienda",
        "Pagar con urgencia",
      ])
        await page.getByRole("checkbox", { name: label, exact: true }).check();
      await shot("Antes2");
      await page
        .getByRole("button", { name: "Siguiente", exact: true })
        .click();
      const questions = await page.locator(".check-question").all();
      for (let i = 0; i < questions.length; i++)
        await questions[i]
          .getByRole("radio", {
            name: i < 3 ? "Sí" : i < 5 ? "No lo sé" : "No",
            exact: true,
          })
          .check();
      await page
        .getByRole("button", { name: "Ver el resultado", exact: true })
        .click();
      await shot("AntesFin");
      await page
        .getByRole("button", { name: "Revisar otra oferta", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Siguiente", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Siguiente", exact: true })
        .click();
      for (const q of await page.locator(".check-question").all())
        await q.getByRole("radio", { name: "No", exact: true }).check();
      await page
        .getByRole("button", { name: "Ver el resultado", exact: true })
        .click();
      await shot("AntesSinSenales");
      await go("/radar");
      await page
        .getByRole("button", { name: "Ver casos parecidos", exact: true })
        .click();
      await page.locator(".radar-sample").waitFor();
      await shot("Radar2");
      await go("/ya-he-pagado");
      await shot("PagueInicio");
      await go("/");
      await shot("LandingMovil");
    }
    await page.close();
    await ref.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(
    dir + "/index.html",
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Protege · Cercano</title><style>body{font:15px/1.5 system-ui;background:#f3f6fb;color:#0f1a2b;margin:24px}article{margin:32px 0;overflow:auto}.pair{display:flex;align-items:flex-start;gap:24px}.pair img{display:block;max-width:100%;height:auto}h2{margin-bottom:8px}figure{margin:0}figcaption{padding:8px}a{color:#2449b8}</style><h1>Protege · Cercano</h1><p>App a la izquierda; referencia a la derecha. Capturas de demostración sin datos ni cuentas reales. Solo se ocultan el banner de demo y su botón de acceso para comparar el espacio.</p>${rows.map((r) => `<article><h2>${r.name} · ${r.width}px</h2><div class="pair"><figure style="flex:none;width:${r.width}px"><figcaption>App</figcaption><a href="${r.width}-${r.name}-app.png"><img src="${r.width}-${r.name}-app.png"></a></figure><figure style="flex:none;width:${r.width}px"><figcaption>Referencia · ${r.reference}</figcaption><a href="${r.width}-${r.name}-referencia.png"><img src="${r.width}-${r.name}-referencia.png"></a></figure></div></article>`).join("")}</html>`,
  );
  await writeFile(dir + "/resultados.json", JSON.stringify(rows, null, 2));
  console.log(`${rows.length} capture pairs saved to ${dir}/index.html`);
} finally {
  await browser.close();
}
