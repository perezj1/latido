// Uses the app screenshots produced by test:protege:browser; references are read-only.
import { chromium } from "@playwright/test";
import { readFile, writeFile, access } from "node:fs/promises";
const base = process.env.PROTEGE_TEST_URL || "http://localhost:8080",
  dir = "output/protege/sencilla";
const b = await chromium.launch(),
  p = await b.newPage(),
  rows = [];
try {
  for (const width of [390, 768, 1280])
    for (const name of [
      "Inicio",
      "Pregunta",
      "ResultadoSenales",
      "ResultadoFalta",
      "ResultadoBien",
      "Casos",
      "CasosPocos",
      "Pague",
      "PagueDocs",
      "PagueVista",
      "Landing",
    ]) {
      const app = `${width}-${name}.png`;
      try {
        await access(dir + "/" + app);
      } catch {
        continue;
      }
      const ref =
        name === "Inicio" && width === 1280
          ? "InicioEscritorio"
          : name === "Pregunta" && width === 1280
            ? "PreguntaEscritorio"
            : name === "PagueDocs" && width === 1280
              ? "PagueEscritorio"
              : name === "Landing"
                ? width === 390
                  ? "LandingMovil"
                  : width === 768
                    ? "LandingTablet"
                    : "Landing"
                : name;
      await p.setViewportSize({ width, height: 844 });
      await p.goto(base + "/apps/protege/disenos/protege.html?solo=" + ref);
      await p.evaluate(() => document.fonts.ready);
      const file = `${width}-${name}-ref.png`;
      await p.screenshot({ path: dir + "/" + file, fullPage: true });
      rows.push({ width, name, app, ref: file });
    }
  await writeFile(
    dir + "/index.html",
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Protege · App sencilla</title><style>body{font:15px/1.5 system-ui;background:#f3f6fb;color:#0f1a2b;margin:24px}.pair{display:flex;gap:24px;align-items:flex-start;overflow:auto}figure{margin:0;flex:none}img{display:block;max-width:100%;height:auto}figcaption{padding:8px}article{margin:40px 0}</style><h1>App sencilla · comparaciones</h1><p>App a la izquierda y referencia a la derecha. Solo datos sintéticos; en las capturas se ocultan el banner y el botón de demo. Las cifras de Casos se calculan a partir de esos datos y no copian las del prototipo.</p>${rows.map((r) => `<article><h2>${r.name} · ${r.width}px</h2><div class="pair"><figure style="width:${r.width}px"><figcaption>App</figcaption><a href="${r.app}"><img src="${r.app}"></a></figure><figure style="width:${r.width}px"><figcaption>Diseño</figcaption><a href="${r.ref}"><img src="${r.ref}"></a></figure></div></article>`).join("")}</html>`,
  );
  console.log(`${rows.length} pairs: ${dir}/index.html`);
} finally {
  await b.close();
}
