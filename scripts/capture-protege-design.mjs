import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const dir = "output/protege/cercano-completo";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch(),
  reference = await browser.newPage(),
  pair = await browser.newPage(),
  rows = [];
let count = 0;
try {
  for (const [width, height] of [
    [390, 844],
    [375, 667],
    [768, 844],
    [1280, 900],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } }),
      page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (error) => {
      throw error;
    });
    page.on("dialog", (dialog) => dialog.accept());
    const go = async (path) => {
      await page.goto(
        base + path + (path.includes("?") ? "&" : "?") + "demo=1",
      );
      await page.locator("h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
    };
    const next = () =>
      page
        .locator(".question-actions")
        .getByRole("button", { name: "Siguiente", exact: true })
        .click();
    const shot = async (name, ref = name) => {
      await page.mouse.move(0,0);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.locator("h1").count(),
        1,
        `${name} at ${width}: one h1`,
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        `${name} at ${width}: overflow`,
      );
      const prefix = `${width}-${name}`;
      const app = await page.screenshot({
        path: `${dir}/${prefix}-app.png`,
        fullPage: true,
      });
      await reference.setViewportSize({ width, height });
      await reference.goto(
        base + "/apps/protege/disenos/protege.html?solo=" + ref,
      );
      await reference.evaluate(() => document.fonts.ready);
      const refImage = await reference.screenshot({
        path: `${dir}/${prefix}-referencia.png`,
        fullPage: true,
      });
      await pair.setViewportSize({ width: width * 2 + 24, height });
      await pair.setContent(
        `<html><body style="margin:0;background:#dce2ea;font:14px Arial"><div style="display:grid;grid-template-columns:${width}px ${width}px;gap:24px;align-items:start"><div><div style="height:28px;background:white;padding-left:12px;box-sizing:border-box">App · ${name} · ${width}px</div><img style="display:block;width:100%" src="data:image/png;base64,${app.toString("base64")}"></div><div><div style="height:28px;background:white;padding-left:12px;box-sizing:border-box">Referencia · ${ref}</div><img style="display:block;width:100%" src="data:image/png;base64,${refImage.toString("base64")}"></div></div></body></html>`,
      );
      await pair
        .locator("img")
        .last()
        .evaluate((img) => img.decode());
      await pair.screenshot({
        path: `${dir}/${prefix}-comparacion.png`,
        fullPage: true,
      });
      rows.push({
        width,
        height,
        name,
        ref,
        file: prefix + "-comparacion.png",
      });
      count++;
    };
    for (const [path, name] of [
      ["/", "Landing"],
      ["/comprobar", "Comprobar"],
      ["/fuentes", "Fuentes"],
      ["/ya-he-pagado", "PagueInicio"],
      ["/ya-he-pagado/banco", "PagueBanco"],
      ["/entrar", "Entrar"],
      ["/entrar/correo", "EntrarCorreo"],
      ["/crear-cuenta/correo", "CrearCorreo"],
      ["/recuperar-contrasena", "Recuperar"],
      ["/experiencia", "Cuenta1"],
    ]) {
      await go(path);
      await shot(
        name,
        name === "Landing"
          ? width === 768
            ? "LandingTablet"
            : width >= 1280
              ? "Landing"
              : "LandingMovil"
          : name,
      );
    }
    for (const type of [
      "agencia",
      "empresa",
      "empleo",
      "vivienda",
      "permisos",
      "asesoria",
    ]) {
      await go("/verifica?tipo=" + type);
      await shot("Verifica-" + type, "Verifica");
    }
    await go("/verifica/preguntas");
    await shot("Preguntas");
    await go("/antes-de-pagar");
    await shot("Antes1");
    await next();
    await shot("Antes2");
    await next();
    await shot("Antes3");
    for (const [label, name] of [
      ["No lo sé", "AntesFin-comprobar"],
      ["No", "AntesSinSenales"],
      ["Sí", "AntesFin"],
    ]) {
      for (const question of await page.locator(".check-question").all())
        await question.getByRole("radio", { name: label, exact: true }).check();
      await page.getByRole("button", { name: "Ver el resultado" }).click();
      await shot(name);
      await page.getByRole("button", { name: "Revisar otra oferta" }).click();
      await next();
      await next();
    }
    await go("/radar");
    await shot("Radar1");
    await page.getByRole("button", { name: "Ver casos parecidos" }).click();
    await page.locator(".radar-sample").waitFor();
    await shot("Radar2");
    await page.getByRole("button", { name: "Cambiar", exact: true }).click();
    await page
      .getByRole("button", { name: "Permisos y documentación", exact: true })
      .click();
    await page.getByRole("button", { name: "Ver casos parecidos" }).click();
    await page
      .getByRole("heading", { name: "Aún no hay suficientes casos" })
      .waitFor();
    await shot("RadarPocos");
    await go("/experiencia");
    await page
      .getByRole("button", { name: "Probar con una cuenta ficticia" })
      .click();
    await shot("Cuenta2");
    await next();
    await shot("Cuenta3");
    await next();
    await shot("Cuenta4");
    await next();
    await shot("CuentaRevisar");
    await page
      .getByLabel("Es mi experiencia y acepto", { exact: false })
      .check();
    await page.getByRole("button", { name: "Enviar", exact: true }).click();
    await page
      .getByRole("heading", { name: "Gracias por aportar información útil." })
      .waitFor();
    await shot("CuentaGracias");
    await page
      .getByRole("link", { name: "Mis aportaciones", exact: true })
      .click();
    await page.getByRole("heading", {name:"Mi cuenta",exact:true}).waitFor();
    await shot("MiCuenta");
    await page.getByRole("button", { name: "Eliminar", exact: true }).click();
    await shot("MiCuenta-ninguna");
    await go("/ya-he-pagado/pasos");
    for (let i = 1; i <= 8; i++) {
      await shot("Pague" + i);
      if (i === 7) {
        await page
          .getByRole("button", { name: "Carta al banco", exact: false })
          .click();
        await shot(
          "PagueVista",
          width >= 1024 ? "PagueEscritorio" : "PagueVista",
        );
        await page.getByRole("radio", { name: "Deutsch", exact: true }).check();
        await shot(
          "PagueVista-DE",
          width >= 1024 ? "PagueEscritorio" : "PagueVista",
        );
        await page.getByRole("button", { name: "Cerrar vista previa" }).click();
      }
      if (i < 8) {
        if (i === 7)
          await page
            .getByRole("button", { name: "Dónde acudir", exact: true })
            .click();
        else await next();
      }
    }
    await page.getByRole("button", { name: "Terminar", exact: true }).click();
    await page.getByRole("heading", { name: "Ya lo tienes todo" }).waitFor();
    await shot("PagueFin");
    await go("/crear-cuenta/correo");
    await page
      .getByLabel("Correo", { exact: true })
      .fill("prueba@example.invalid");
    await page.getByLabel("Contraseña", { exact: true }).fill("12345678");
    await page.getByLabel("Acepto las", { exact: false }).check();
    await page
      .getByRole("button", { name: "Crear cuenta", exact: true })
      .click();
    await page.getByRole("heading", { name: "Revisa tu correo" }).waitFor();
    await shot("RevisaCorreo");
    await context.close();
    console.log(`${width}px: ${count} comparaciones acumuladas`);
  }
  await writeFile(
    dir + "/index.html",
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Protege · Comparaciones del estilo Cercano</title><style>body{font:15px/1.5 system-ui;max-width:1200px;margin:32px auto;padding:0 20px;background:#f4f6f9;color:#0f1a2b}a{color:#2449b8}li{margin:8px 0}h2{margin-top:32px}</style><h1>Protege: estilo Cercano</h1><p>App a la izquierda y referencia a la derecha. La demo añade su banner. Sin cuentas ni envíos reales.</p><p>ConLatido está pendiente de autorización: no se ha modificado el puente. El impacto con cifras espera una fuente real; no se inventan datos.</p>${[
      390, 375, 768, 1280,
    ]
      .map(
        (width) =>
          `<h2>${width}px</h2><ul>${rows
            .filter((row) => row.width === width)
            .map(
              (row) =>
                `<li><a href="${row.file}">${row.name}</a> · <a href="${width}-${row.name}-app.png">app</a> · <a href="${width}-${row.name}-referencia.png">referencia</a></li>`,
            )
            .join("")}</ul>`,
      )
      .join("")}</html>`,
  );
  await writeFile(dir + "/resultados.json", JSON.stringify(rows, null, 2));
  console.log(`${count} pantallas comparadas: ${dir}/index.html`);
} finally {
  await browser.close();
}
