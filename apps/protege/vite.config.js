import path from "node:path";
import { cpSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = fileURLToPath(new URL("../../", import.meta.url));
const outDir = path.join(root, "apps/protege/dist");
const routes =
  /^\/(?:como-funciona|casos|contar|verificar(?:\/mensaje)?|comprobar|radar|patrones|confirmar|verifica(?:\/preguntas)?|antes-de-pagar|experiencia|experiencias|cuenta-tu-experiencia|ya-he-pagado(?:\/(?:banco|pasos|fin|documentos|denunciar))?|mi-cuenta|fuentes|sobre-protege|condiciones|contacto|acceso|admin|privacidad|mis-experiencias|auth\/callback|entrar(?:\/(?:correo|latido))?|crear-cuenta(?:\/correo)?|revisa-tu-correo|recuperar-contrasena)?\/?$/;
export default defineConfig({
  root,
  envDir: root,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  plugins: [
    react(),
    {
      name: "protege-local-entry",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const publicPath = (req.url || "").split("?")[0];
          if (publicPath === "/robots.txt" || publicPath === "/sitemap.xml")
            req.url = "/protege" + publicPath;
          if ((req.url || "").startsWith("/protege/"))
            req.url = "/public" + req.url;
          if (routes.test((req.url || "").split("?")[0]))
            req.url = `/apps/protege/index.html${(req.url || "").includes("?") ? "?" + req.url.split("?")[1] : ""}`;
          next();
        });
      },
      closeBundle() {
        cpSync(
          path.join(root, "public/protege"),
          path.join(outDir, "protege"),
          { recursive: true },
        );
        copyFileSync(
          path.join(outDir, "apps/protege/index.html"),
          path.join(outDir, "index.html"),
        );
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const publicPath = (req.url || "").split("?")[0];
          if (publicPath === "/robots.txt" || publicPath === "/sitemap.xml")
            req.url = "/protege" + publicPath;
          if (routes.test((req.url || "").split("?")[0]))
            req.url = "/apps/protege/index.html";
          next();
        });
      },
    },
  ],
  server: {
    host: "localhost",
    port: 8080,
    strictPort: true,
    watch: { usePolling: true, interval: 350 },
  },
  preview: {
    host: "localhost",
    port: 8080,
    strictPort: true,
    headers: { "Service-Worker-Allowed": "/" },
  },
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: path.join(root, "apps/protege/index.html"),
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          pdf: ["pdf-lib", "@pdf-lib/fontkit"],
        },
      },
    },
  },
});
