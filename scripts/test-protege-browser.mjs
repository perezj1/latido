import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
await mkdir("output/protege", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  acceptDownloads: true,
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage(),
  errors = [],
  requests = [];
page.setDefaultTimeout(12000);
page.on("pageerror", (error) => errors.push(error.message));
page.on("request", (request) =>
  requests.push({ url: request.url(), body: request.postData() || "" }),
);
page.on("dialog", (dialog) => dialog.accept());
const go = async (path) => {
  await page.goto(base + path + (path.includes("?") ? "&" : "?") + "demo=1");
  await page.locator("h1").first().waitFor();
};
const next = () =>
  page
    .locator(".question-actions")
    .getByRole("button", { name: "Siguiente", exact: true })
    .click();
const radio = (group, name) =>
  page
    .getByRole("group", { name: group, exact: true })
    .getByRole("radio", { name, exact: true })
    .check();
const sentinel = "LOCAL-PRIVATE-MUELLER-72941";
try {
  await go("/");
  assert.equal(await page.locator(".landing-tool").count(), 4);
  assert.equal(await page.locator(".mobile-nav").count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .locator(".landing-header")
    .getByRole("link", { name: "Entrar", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Probar con una cuenta ficticia" })
    .click();
  await page
    .getByRole("heading", { name: "¿Te han hecho una oferta?" })
    .waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
  assert.equal(await page.locator(".mobile-nav>a").count(), 4);
  assert.equal(
    await page.locator(".mobile-nav [aria-current=page]").innerText(),
    "Inicio",
  );
  await page.getByRole("link", { name: "Mi cuenta", exact: true }).click();
  await page
    .getByRole("button", { name: "Cerrar sesión", exact: true })
    .click();
  await page.locator(".protege-landing").waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
  await go("/comprobar");
  await page.getByRole("link", { name: "Una agencia", exact: true }).click();
  await page.getByRole("heading", { name: "Comprueba la agencia" }).waitFor();
  await page
    .locator(".verification-items input[type=checkbox]")
    .first()
    .check();
  assert.match(
    await page.locator(".verification-progress").innerText(),
    /1 de 2 hechas/,
  );
  await page.getByRole("link", { name: "Pedir los datos por escrito" }).click();
  assert.match(
    await page.locator(".plain-text").innerText(),
    /servicios, costes/,
  );
  assert.doesNotMatch(
    await page.locator(".plain-text").innerText(),
    /Qué autorizaciones/,
  );
  assert.equal(await page.locator(".mobile-nav").count(), 0);
  await page
    .getByRole("button", { name: "Copiar el mensaje", exact: true })
    .click();
  await page.getByRole("button", { name: "Copiado", exact: true }).waitFor();
  await go("/verifica");
  await page.waitForURL("**/comprobar?demo=1");

  await go("/antes-de-pagar");
  await page
    .getByRole("radio", { name: "Vivienda o habitación", exact: true })
    .check();
  assert.equal(await page.locator(".mobile-nav").count(), 0);
  await next();
  await next();
  const questions = page.locator(".check-question");
  assert.equal(await questions.count(), 9);
  for (const question of await questions.all())
    await question
      .getByRole("radio", { name: "No lo sé", exact: true })
      .check();
  await page
    .getByRole("button", { name: "Ver el resultado", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Te falta información", exact: true })
    .waitFor();
  assert.equal(await page.locator(".result-reason").count(), 9);
  await page.getByRole("button", { name: "Revisar otra oferta" }).click();
  await next();
  await next();
  for (const question of await page.locator(".check-question").all())
    await question.getByRole("radio", { name: "No", exact: true }).check();
  await page.getByRole("button", { name: "Ver el resultado" }).click();
  await page
    .getByRole("heading", { name: "No vemos señales de riesgo" })
    .waitFor();
  await page.getByRole("button", { name: "Revisar otra oferta" }).click();
  await next();
  await next();
  for (const question of await page.locator(".check-question").all())
    await question.getByRole("radio", { name: "Sí", exact: true }).check();
  await page.getByRole("button", { name: "Ver el resultado" }).click();
  await page.getByRole("heading", { name: "Hay señales de riesgo" }).waitFor();

  await go("/radar");
  assert.equal(await page.locator("details").getAttribute("open"), null);
  await page.getByRole("button", { name: "Ver casos parecidos" }).click();
  await page.locator(".radar-sample").waitFor();
  assert.match(await page.locator(".radar-sample").innerText(), /120–129/);
  assert.equal(await page.locator(".distribution").count(), 3);
  assert.equal(await page.locator(".site-header.section-header").count(), 0);
  await page.getByRole("button", { name: "Cambiar", exact: true }).click();
  await page
    .getByRole("button", { name: "Permisos y documentación", exact: true })
    .click();
  await page.getByRole("button", { name: "Ver casos parecidos" }).click();
  await page
    .getByRole("heading", { name: "Aún no hay suficientes casos" })
    .waitFor();

  await go("/experiencia");
  assert.equal(await page.locator("textarea,input[type=file]").count(), 0);
  await page
    .getByRole("button", { name: "Probar con una cuenta ficticia" })
    .click();
  await next();
  await radio("Resultado del servicio", "Servicio no recibido");
  await radio("¿Llegaste a pagar?", "Sí");
  await radio("Resultado de la devolución", "Devolución parcial");
  await next();
  await page.getByLabel("Presión para pagar", { exact: true }).check();
  await next();
  assert.equal(
    await page
      .getByRole("button", { name: "Enviar", exact: true })
      .isDisabled(),
    true,
  );
  await page.getByLabel("Es mi experiencia y acepto", { exact: false }).check();
  await page.getByRole("button", { name: "Enviar", exact: true }).click();
  await page
    .getByRole("heading", { name: "Gracias por aportar información útil." })
    .waitFor();
  await page
    .getByRole("link", { name: "Mis aportaciones", exact: true })
    .click();
  await page.getByRole("button", { name: "Editar aportación" }).click();
  await next();
  await radio("Resultado del servicio", "Servicio parcial recibido");
  await next();
  await next();
  await page.getByLabel("Es mi experiencia y acepto", { exact: false }).check();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  assert.equal(await page.locator(".own-list article").count(), 0);

  await go("/ya-he-pagado");
  await page.getByRole("link", { name: "Qué decir al banco" }).click();
  await page.getByRole("heading", { name: "Qué decir a tu banco" }).waitFor();
  await page.getByRole("link", { name: "Preparar la carta al banco" }).click();
  await next();
  await page
    .getByLabel("Tu nombre", { exact: true })
    .fill(sentinel + " Ángela Müller");
  await page
    .getByLabel("Dirección para el documento")
    .fill("Dirección sintética sin uso real");
  await next();
  await page
    .getByLabel("Nombre de la parte prestadora", { exact: false })
    .fill("Entidad ficticia " + sentinel);
  assert.equal(
    await page.locator("details").first().getAttribute("open"),
    null,
  );
  await page
    .getByLabel("IBAN o número de cuenta", { exact: false })
    .fill(sentinel);
  await next();
  await page.getByRole("button", { name: "Añadir pago" }).click();
  await page.getByLabel("Importe del pago 1", { exact: true }).fill("100.10");
  await page.getByLabel("Recuperado del pago 1").fill("20.05");
  await page.getByLabel("Referencia del pago 1").fill(sentinel);
  await page.getByRole("button", { name: "Añadir pago" }).click();
  await page.getByLabel("Moneda del pago 2").selectOption("EUR");
  await page.getByLabel("Importe del pago 2", { exact: true }).fill("200.20");
  await next();
  await page
    .getByText("Cuéntalo con tus palabras (opcional)", { exact: true })
    .click();
  await page
    .getByLabel("Relato original en español")
    .fill(
      "Relato sintético " +
        sentinel +
        ' <img src=x onerror="window.__unsafe=1">',
    );
  await next();
  await page.locator("input[type=file]").setInputFiles({
    name: "prueba-local-" + sentinel + ".txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Documento sintético " + sentinel),
  });
  await next();
  assert.equal(await page.locator(".document-choices>button").count(), 7);
  await page
    .getByRole("button", { name: "Todo en un PDF", exact: false })
    .click();
  const preview = await page
    .locator(".document-preview.preview-active")
    .innerText();
  assert.match(preview, /100\.10 CHF/);
  assert.match(preview, /200\.20 EUR/);
  assert.match(preview, /80\.05 CHF/);
  assert.equal(await page.locator(".document-preview img").count(), 0);
  assert.equal(await page.evaluate(() => window.__unsafe), undefined);
  for (const [language, name] of [
    ["es", "español"],
    ["de", "alemán"],
  ]) {
    if (language === "de") await radio("Idioma de vista previa", "Deutsch");
    const pending = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Descargar PDF en " + name, exact: true })
      .click();
    const download = await pending;
    await download.saveAs(`output/protege/browser-${language}.pdf`);
    assert.ok(
      (await readFile(`output/protege/browser-${language}.pdf`)).length > 2000,
    );
  }
  assert.equal(
    await page.locator(".document-preview.preview-active").getAttribute("lang"),
    "de",
  );
  await page.emulateMedia({ media: "print" });
  assert.equal(
    await page.locator(".document-preview.preview-active").isVisible(),
    true,
  );
  await page.pdf({
    path: "output/protege/browser-print.pdf",
    format: "A4",
    printBackground: true,
  });
  await page.emulateMedia({ media: "screen" });
  const storage = await page.evaluate(() =>
    JSON.stringify({
      local: { ...localStorage },
      session: { ...sessionStorage },
      url: location.href,
    }),
  );
  assert.equal(storage.includes(sentinel), false);
  assert.equal(
    requests.some((request) => (request.url + request.body).includes(sentinel)),
    false,
  );
  await page.getByRole("button", { name: "Cerrar vista previa" }).click();
  await page.getByRole("button", { name: "Dónde acudir", exact: true }).click();
  await page.getByRole("button", { name: "Terminar", exact: true }).click();
  await page.getByRole("heading", { name: "Ya lo tienes todo" }).waitFor();
  await page
    .getByRole("link", { name: "Compartir mi caso", exact: false })
    .click();
  await page
    .getByRole("button", { name: "Probar con una cuenta ficticia" })
    .click();
  await next();
  await next();
  await next();
  assert.equal(
    (await page.locator(".contribution-preview").innerText()).includes(
      sentinel,
    ),
    false,
  );
  // Leave the contribution flow and return with client navigation: the case stays in memory.
  await page
    .getByRole("button", { name: "Atrás", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Cerrar herramienta" }).click();
  await page
    .locator(".signed-door")
    .filter({ hasText: "Ya he pagado" })
    .click();
  await page.getByRole("link", { name: "Empezar", exact: true }).click();
  await next();
  assert.match(
    await page.getByLabel("Tu nombre", { exact: true }).inputValue(),
    new RegExp(sentinel),
  );
  await page
    .getByRole("button", { name: "Atrás", exact: true })
    .first()
    .click();
  await page.getByText("Otras opciones", { exact: true }).click();
  await page
    .getByRole("button", { name: "Borrar sesión", exact: true })
    .click();
  await next();
  assert.equal(
    await page.getByLabel("Tu nombre", { exact: true }).inputValue(),
    "",
  );

  await go("/crear-cuenta/correo?volver=/experiencia");
  await page
    .getByLabel("Correo", { exact: false })
    .first()
    .fill("prueba@example.invalid");
  const password = page.getByLabel("Contraseña", { exact: true });
  await password.fill("1234567");
  assert.equal(
    await page
      .getByRole("button", { name: "Crear cuenta", exact: true })
      .isDisabled(),
    true,
  );
  await page.getByLabel("Acepto las", { exact: false }).check();
  assert.equal(
    await password.evaluate((input) => input.validity.tooShort),
    true,
  );
  await password.fill("12345678");
  await page.getByRole("button", { name: "Mostrar contraseña" }).click();
  assert.equal(await password.getAttribute("type"), "text");
  assert.equal(
    await page
      .getByRole("button", { name: "Ocultar contraseña" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await page.getByRole("heading", { name: "Revisa tu correo" }).waitFor();
  await go("/recuperar-contrasena");
  await page
    .getByLabel("Correo", { exact: false })
    .first()
    .fill("no-existe@example.invalid");
  await page.getByRole("button", { name: "Enviar el enlace" }).click();
  await page.getByText("Enlace enviado", { exact: true }).waitFor();
  // Real new-account calls remain blocked until isolation/bridge approval; no production identities created.
  await page.goto(base + "/entrar?live=1");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.getByRole("alert").waitFor();
  assert.equal(
    requests.some((request) =>
      /\/auth\/v1\/(signup|authorize|recover)/.test(request.url),
    ),
    false,
  );

  for (const [width, height] of [
    [375, 667],
    [390, 844],
    [768, 844],
    [1280, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (const path of [
      "/",
      "/comprobar",
      "/antes-de-pagar",
      "/verifica?tipo=agencia",
      "/verifica/preguntas",
      "/radar",
      "/experiencia",
      "/ya-he-pagado",
      "/ya-he-pagado/banco",
      "/ya-he-pagado/pasos",
      "/ya-he-pagado/fin",
      "/fuentes",
      "/privacidad",
      "/admin",
      "/entrar",
      "/crear-cuenta/correo",
    ]) {
      await go(path);
      assert.equal(await page.locator("h1").count(), 1, `${path}: one h1`);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        `${path} overflow at ${width}`,
      );
      const tabsExpected =
        width < 768 &&
        [
          "/comprobar",
          "/verifica?tipo=agencia",
          "/fuentes",
          "/radar",
          "/ya-he-pagado",
          "/ya-he-pagado/banco",
        ].includes(path);
      assert.equal(
        (await page.locator(".mobile-nav:visible").count()) > 0,
        tabsExpected,
        `${path}: tabs at ${width}`,
      );
      if (tabsExpected)
        assert.equal(
          await page.locator(".mobile-nav [aria-current=page]").count(),
          1,
        );
    }
  }
  assert.deepEqual(errors, []);
  assert.equal(
    requests.some((request) =>
      /protege_(save|admin_save|delete|publish)/.test(request.url),
    ),
    false,
  );
  console.log(
    "Protege claro: four tabs/routes, three risk results, guided checks/copy, protected Radar, contribution CRUD, eight case steps, ES/DE PDF/print, XSS/network/storage privacy, whitelisted transfer, erasure, account demo/guards and four viewports passed.",
  );
} finally {
  await browser.close();
}
