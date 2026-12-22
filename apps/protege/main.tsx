import "./authReturn.ts";
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/poppins/latin-800.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "../../src/styles/tokens.css";
import { AuthProvider } from "../../src/hooks/useAuth.jsx";
import { ProtegeProvider } from "./state.tsx";
import App from "./App.tsx";
import "./style.css";
import "./design.css";
if (
  import.meta.env.DEV &&
  !new URLSearchParams(location.search).has("demo") &&
  !new URLSearchParams(location.search).has("live")
) {
  const query = new URLSearchParams(location.search);
  query.set("demo", "1");
  history.replaceState(
    null,
    "",
    location.pathname + "?" + query + location.hash,
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ProtegeProvider>
          <App />
        </ProtegeProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
if (
  "serviceWorker" in navigator &&
  import.meta.env.PROD &&
  ["protege.latido.ch", "localhost", "127.0.0.1"].includes(location.hostname)
)
  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker
        .register("/protege/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          /* Installation remains optional. */
        });
    },
    { once: true },
  );
