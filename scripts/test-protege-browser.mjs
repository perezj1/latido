import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { DEFAULT_CATALOG } from "../apps/protege/content.ts";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080";
const dir = "output/protege/sencilla";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const errors = [],
  requests = [];
const BODY =
  "No debe usarse para tomar una decisión. Eres responsable de informarte, de contrastar la información, de tus decisiones y de sus consecuencias.";
const titles = [
  "¿Te piden dinero por adelantado?",
  "¿Tienes un contrato escrito?",
  "¿Sabes quién recibe el dinero?",
  "¿Te meten prisa para pagar?",
  "¿Has hablado con la empresa?",
  "¿Has comprobado quién te lo ofrece?",
];
const sentinel = "LOCAL-PRIVATE-MUELLER-72941";
try {
  for (const width of [390, 768, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      acceptDownloads: true,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) =>
      requests.push({ url: r.url(), body: r.postData() || "" }),
    );
    page.on("dialog", (d) => d.accept());
    const go = async (path) => {
      await page.goto(
        base + path + (path.includes("?") ? "&" : "?") + "demo=1",
      );
      await page.locator("h1").first().waitFor();
    };
    const heading = async (name) =>
      page.getByRole("heading", { name, exact: true, level: 1 }).waitFor();
    const button = async (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const shot = async (name) => {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("h1").count(), 1, name + ": one h1");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        name + ": no overflow",
      );
      await page.screenshot({
        path: `${dir}/${width}-${name}.png`,
        fullPage: true,
        style: ".demo-banner,.auth-demo{display:none!important}",
      });
    };
    await go("/");
    await heading("¿Qué te ofrecen?");
    assert.equal(await page.locator(".offer-tile").count(), 4);
    await shot("Inicio");
    await page.getByRole("link", { name: "Vivienda", exact: true }).click();
    await heading(titles[0]);
    await button("No");
    await heading(titles[1]);
    await page.goBack();
    await heading(titles[0]);
    assert.equal(
      await page
        .getByRole("button", { name: "No", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page.goForward();
    await heading(titles[1]);
    assert.equal(
      await page.evaluate(() => document.activeElement.tagName),
      "H1",
    );
    for (const status of ["red", "orange", "green"]) {
      await go("/comprobar?oferta=empleo");
      for (let i = 0; i < titles.length; i++) {
        await heading(titles[i]);
        if (i === 1 && status === "red") await shot("Pregunta");
        await button(
          status === "red" && i === 0
            ? "Sí"
            : status === "orange" && i === 5
              ? "No lo sé"
              : [0, 3].includes(i)
                ? "No"
                : "Sí",
        );
      }
      await heading(
        status === "red"
          ? "Hay señales de riesgo"
          : status === "orange"
            ? "Falta comprobar"
            : "No vemos señales de riesgo",
      );
      const notice = page.locator(".information-notice");
      assert.equal(await notice.isVisible(), true);
      assert.match(await notice.innerText(), /Es solo información\./);
      assert.ok((await notice.innerText()).includes(BODY));
      assert.equal(await notice.locator("xpath=ancestor::details").count(), 0);
      if (status === "red") {
        await page
          .getByText("No es normal que te pidan dinero por adelantado.", {
            exact: true,
          })
          .waitFor();
        assert.equal(
          await page.locator(".result-list").first().locator("li").count(),
          1,
          "Advance alone is the only detected signal",
        );
        assert.equal(await page.locator(".result-banner.danger").count(), 1);
      }
      await shot(
        status === "red"
          ? "ResultadoSenales"
          : status === "orange"
            ? "ResultadoFalta"
            : "ResultadoBien",
      );
    }
    await go("/casos");
    await button("Trabajo");
    await page.locator(".cases-card").waitFor();
    assert.equal(await page.locator(".outcome-bar").count(), 1);
    assert.equal(await page.locator(".information-short").isVisible(), true);
    await shot("Casos");
    await button("Vivienda");
    await page.getByRole("heading", { name: "Aún hay pocos casos" }).waitFor();
    await shot("CasosPocos");
    await go("/contar");
    await button("Probar con una cuenta ficticia");
    await heading("¿Qué te ofrecieron?");
    await button("Trabajo");
    await heading("¿Dónde lo viste?");
    await button("Red social");
    await heading("¿Cuánto te pidieron?");
    await button("De 1.000 a 2.999");
    await heading("¿Pagaste?");
    await button("Sí");
    await heading("¿Qué recibiste?");
    await button("Nada");
    await heading("¿Te devolvieron el dinero?");
    await button("Nada");
    await heading("¿Qué notaste?");
    await page.getByLabel("Prisa para pagar", { exact: true }).check();
    await button("Siguiente");
    await heading("¿Está bien?");
    assert.equal(
      await page
        .getByRole("button", { name: "Enviar", exact: true })
        .isDisabled(),
      true,
    );
    await page.getByLabel("Es mi caso.", { exact: false }).check();
    await button("Enviar");
    await heading("¡Gracias!");
    await page
      .getByRole("link", { name: "Volver al inicio", exact: true })
      .click();
    await heading("¿Qué te ofrecen?");
    await page.getByRole("link", { name: "Mi cuenta", exact: true }).click();
    await heading("Mi cuenta");
    await button("Cambiar caso");
    await heading("¿Está bien?");
    await page
      .getByRole("button", { name: "Cambiar Recibiste", exact: true })
      .click();
    await heading("¿Qué recibiste?");
    await button("Una parte");
    await button("Nada");
    await button("Siguiente");
    await page.getByLabel("Es mi caso.", { exact: false }).check();
    await button("Guardar cambios");
    await heading("Mi cuenta");
    await button("Eliminar");
    assert.equal(await page.locator(".own-list article").count(), 0);
    await page
      .getByRole("link", { name: "Contar mi caso", exact: true })
      .click();
    await heading("¿Qué te ofrecieron?");
    await button("Vivienda");
    await button("Página web");
    await button("Nada");
    await heading("¿Qué recibiste?");
    await button("No seguí adelante");
    await heading("¿Qué notaste?");
    await button("Nada de esto");
    await heading("¿Está bien?");
    assert.match(await page.locator(".review-rows").innerText(), /No contraté/);
    await page.getByLabel("Es mi caso.", { exact: false }).check();
    await button("Enviar");
    await heading("¡Gracias!");
    await go("/ya-he-pagado");
    await shot("Pague");
    await page
      .getByRole("link", { name: "Prepara tus documentos", exact: true })
      .click();
    await heading("¿Qué pagaste?");
    await button("Trabajo y vivienda");
    await button("Nada");
    await heading("¿Cuánto pagaste?");
    await page.getByLabel("Importe pagado", { exact: true }).fill("100.10");
    await page.getByLabel("¿Cuándo?", { exact: true }).fill("2026-12-21");
    await button("Siguiente");
    await page
      .getByLabel("Persona o empresa", { exact: true })
      .fill(sentinel + " <img src=x onerror=window.__xss=1>");
    await page
      .getByLabel("Cuenta o IBAN", { exact: true })
      .fill("SYNTHETIC-IBAN-DO-NOT-SEND");
    await button("Siguiente");
    await page.getByLabel("Archivos de prueba", { exact: true }).setInputFiles({
      name: "proof-" + sentinel + ".txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Synthetic local attachment"),
    });
    await button("Siguiente");
    await page
      .getByLabel("Nombre y apellidos", { exact: true })
      .fill(sentinel + " Ángela Müller");
    await page
      .getByLabel("Dirección", { exact: true })
      .fill("Dirección sintética privada");
    await button("Crear documentos");
    await heading("Tus documentos están listos");
    await shot("PagueDocs");
    await page
      .getByRole("button", {
        name: "Relación de hechos Para la policía",
        exact: true,
      })
      .click();
    await page.locator(".document-modal").waitFor();
    await page.getByRole("radio", { name: "Deutsch", exact: true }).check();
    assert.equal(
      await page.locator(".preview-active").getAttribute("lang"),
      "de",
    );
    assert.ok(
      (await page.locator(".preview-active").innerText()).includes(sentinel),
    );
    const downloading = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Descargar en alemán", exact: true })
      .click();
    const download = await downloading;
    await download.saveAs(`${dir}/${width}-facts-de.pdf`);
    assert.equal(
      (await readFile(`${dir}/${width}-facts-de.pdf`))
        .subarray(0, 5)
        .toString(),
      "%PDF-",
    );
    await shot("PagueVista");
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".preview-active").isVisible(), true);
    assert.equal(
      await page.locator(".document-preview:not(.preview-active)").isVisible(),
      false,
    );
    await page.emulateMedia({ media: "screen" });
    assert.equal(await page.evaluate(() => window.__xss), undefined);
    assert.equal(
      await page.evaluate(
        (v) =>
          JSON.stringify({ ...localStorage, ...sessionStorage }).includes(v),
        sentinel,
      ),
      false,
    );
    await button("Cerrar vista previa");
    await button("Borrar datos de esta sesión");
    await heading("¿Qué pagaste?");
    await go("/ya-he-pagado/documentos?paso=5");
    assert.equal(
      await page.getByLabel("Nombre y apellidos", { exact: true }).inputValue(),
      "",
    );
    await go("/como-funciona");
    await shot("Landing");
    assert.ok(
      (await page.locator(".information-notice").innerText()).includes(BODY),
    );
    for (const path of [
      "/verificar",
      "/fuentes",
      "/verificar/mensaje",
      "/entrar",
      "/crear-cuenta",
      "/crear-cuenta/correo",
      "/condiciones",
      "/mi-cuenta",
    ]) {
      await go(path);
      await shot(path.replaceAll("/", "-") || "Home");
    }
    await context.close();
  }
  // Missing migration and suppressed-cell behavior use mocked reads, never real data/writes.
  const p = await browser.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/rest/v1/rpc/protege_catalog", (r) =>
    r.fulfill({ json: DEFAULT_CATALOG }),
  );
  await p.route("**/rest/v1/rpc/protege_cases", (r) =>
    r.fulfill({
      status: 404,
      json: { code: "PGRST202", message: "Missing migration" },
    }),
  );
  await p.goto(base + "/casos?live=1");
  await p.getByRole("heading", { name: "Aún hay pocos casos" }).waitFor();
  assert.equal(await p.getByRole("alert").count(), 0);
  await p.unroute("**/rest/v1/rpc/protege_cases");
  await p.route("**/rest/v1/rpc/protege_cases", (r) =>
    r.fulfill({
      json: {
        available: true,
        outcomes: [
          { label: "completo", count: 25 },
          { label: "parcial", count: null },
          { label: "no_recibido", count: 65 },
        ],
      },
    }),
  );
  await p.reload();
  await p.locator(".cases-card").waitFor();
  assert.equal(await p.locator(".outcome-bar").count(), 0);
  assert.equal(await p.locator(".cases-card h2").count(), 0);
  assert.equal(await p.locator(".case-rows li").count(), 2);
  const regionalCatalog = structuredClone(DEFAULT_CATALOG);
  regionalCatalog.authorities.push({
    ...regionalCatalog.authorities.find((a) => a.id === "police"),
    id: "synthetic-zh-police",
    canton: "ZH",
    website: "https://zh.example.test/policia",
  });
  regionalCatalog.routing.push({
    ...regionalCatalog.routing.find((r) => r.authority_id === "police"),
    id: "synthetic-zh-routing",
    authority_id: "synthetic-zh-police",
    cantons: ["ZH"],
  });
  await p.unroute("**/rest/v1/rpc/protege_catalog");
  await p.route("**/rest/v1/rpc/protege_catalog", (r) =>
    r.fulfill({ json: regionalCatalog }),
  );
  await p.goto(base + "/?live=1");
  await p.getByRole("link", { name: /Ya he pagado/ }).click();
  await p.getByRole("link", { name: "Denuncia", exact: true }).click();
  await p.getByLabel("Tu cantón").selectOption("ZH");
  await p.getByRole("link", { name: "zh.example.test", exact: true }).waitFor();
  await p.getByLabel("Tu cantón").selectOption("BE");
  assert.equal(
    await p.getByRole("link", { name: "zh.example.test", exact: true }).count(),
    0,
  );
  assert.equal(
    await p
      .getByRole("link", { name: "ch.ch", exact: true })
      .getAttribute("href"),
    DEFAULT_CATALOG.sources.find((s) => s.id === "police").url,
  );
  await p.close();
  assert.deepEqual(errors, []);
  assert.equal(
    requests.some(
      (r) =>
        r.body.includes(sentinel) ||
        r.body.includes("SYNTHETIC-IBAN-DO-NOT-SEND"),
    ),
    false,
    "Private documents must never be sent",
  );
  assert.equal(
    requests.some((r) => /protege_(save|delete|admin|publish)/.test(r.url)),
    false,
    "Demo never mutates the backend",
  );
  console.log(
    "App sencilla: three results and visible full notices; advance alone red; browser Back/focus; protected type-only Cases; paid/unpaid contribution CRUD; six local document steps/download/print; XSS/network/storage privacy; 390/768/1280 passed.",
  );
} finally {
  await browser.close();
}
