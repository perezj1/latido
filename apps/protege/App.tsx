import { lazy, Suspense, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { UserRound, ArrowRight } from "lucide-react";
import { Brand, ColorIcon, TabIcon, PageHeader, Skeleton } from "./design.tsx";
import { PLink, PageTitle } from "./ui.tsx";
import { useAuth } from "./auth.ts";
import { useProtege } from "./state.tsx";
import { Access } from "./Access.tsx";
import { BeforePaying, Verify, Radar } from "./Prevention.tsx";
import { ContributionPage, Account } from "./Contributions.tsx";
import Landing from "./Landing.tsx";
import { InformationNotice, INFORMATION_BODY } from "./InformationNotice.tsx";
import { PublicKnowledge } from "./PublicKnowledge.tsx";
const Generator = lazy(() => import("./Generator.tsx"));
const PaidStart = lazy(() =>
  import("./Generator.tsx").then((m) => ({ default: m.PaidStart })),
);
const BankHelp = lazy(() =>
  import("./Generator.tsx").then((m) => ({ default: m.BankHelp })),
);
const Admin = lazy(() => import("./AdminPanel.tsx"));
export const OFFERS = [
  ["empleo", "Trabajo", "maletin"],
  ["vivienda", "Vivienda", "casa"],
  ["combinado", "Trabajo y vivienda", "paquete"],
  ["otros", "Otra cosa", "estrella"],
] as const;
const tabs = [
  ["/", "Inicio"],
  ["/verificar", "Verificar"],
  ["/casos", "Casos"],
];
function Header() {
  const { pathname } = useLocation(),
    { authUser } = useAuth(),
    { demoMember } = useProtege();
  const home = pathname === "/",
    landing = pathname === "/como-funciona",
    auth = /^\/(entrar|crear-cuenta|confirmar|auth|recuperar|revisa)/.test(
      pathname,
    );
  if (landing || auth) return null;
  return (
    <header
      className={`site-header ${home ? "home-header" : "desktop-header"}`}
    >
      <div className="header-inner container">
        <PLink to="/" aria-label="Protege, inicio">
          <Brand light={home} />
        </PLink>
        <nav className="desktop-nav" aria-label="Secciones">
          {tabs.map(([to, label]) => (
            <PLink
              key={to}
              to={to}
              aria-current={pathname === to ? "page" : undefined}
              className={
                (to === "/" ? pathname === to : pathname.startsWith(to))
                  ? "active"
                  : ""
              }
            >
              <TabIcon name={label} />
              {label}
            </PLink>
          ))}
        </nav>
        <PLink
          className="account-link icon-button"
          to={authUser || demoMember ? "/mi-cuenta" : "/entrar"}
          aria-label={authUser || demoMember ? "Mi cuenta" : "Entrar"}
        >
          <UserRound size={22} />
          <span className="desktop-only">
            {authUser || demoMember ? "Mi cuenta" : "Entrar"}
          </span>
        </PLink>
      </div>
    </header>
  );
}
function Tabs() {
  const route = useLocation();
  if (!tabs.some(([p]) => p === route.pathname)) return null;
  return (
    <nav className="mobile-nav" aria-label="Secciones">
      {tabs.map(([to, label]) => (
        <PLink
          key={to}
          to={to}
          className={route.pathname === to ? "active" : ""}
          aria-current={route.pathname === to ? "page" : undefined}
        >
          <TabIcon name={label} />
          <span>{label}</span>
        </PLink>
      ))}
    </nav>
  );
}
function Home() {
  const { setAnswers } = useProtege();
  return (
    <>
      <section className="home-blue">
        <div className="container home-heading">
          <h1>¿Qué te ofrecen?</h1>
          <p>Compruébalo antes de decidir.</p>
        </div>
      </section>
      <div className="container home-content">
        <div className="offer-grid">
          {OFFERS.map(([id, label, icon]) => (
            <PLink
              key={id}
              className="offer-tile"
              to={`/comprobar?oferta=${id}`}
              onClick={() => setAnswers({})}
            >
              <ColorIcon name={icon} size={56} />
              <b>{label}</b>
            </PLink>
          ))}
        </div>
        <PLink to="/ya-he-pagado" className="large-row paid-door">
          <ColorIcon name="banco" size={54} />
          <b>Ya he pagado</b>
          <ArrowRight size={20} />
        </PLink>
        <p className="home-how">
          Gratis y anónimo · <PLink to="/como-funciona">Cómo funciona</PLink>
        </p>
        <InformationNotice short />
      </div>
    </>
  );
}
export function Sources() {
  const { catalog } = useProtege();
  const ids = ["zefix", "seco", "ch", "eures", "sem", "consulates", "bacs"];
  return (
    <div className="container page compact-page">
      <PageHeader title="Webs oficiales" to="/verificar" />
      <h1>Webs oficiales</h1>
      <div className="large-rows">
        {ids
          .map((id) => catalog.sources.find((s) => s.id === id && s.active))
          .filter(Boolean)
          .map((source) => (
            <a
              key={source!.id}
              className="large-row"
              href={source!.url}
              target="_blank"
              rel="noreferrer"
            >
              <ColorIcon name={source!.id} size={54} />
              <span>
                <b>{source!.name}</b>
                <small>{source!.description}</small>
              </span>
              <ArrowRight size={18} />
            </a>
          ))}
      </div>
    </div>
  );
}
const legalText: Record<
  string,
  { title: string; eyebrow: string; sections: [string, string][] }
> = {
  "/sobre-protege": {
    title: "Información que ayuda a cuidarnos.",
    eyebrow: "EL PROYECTO",
    sections: [
      [
        "Una iniciativa de Latido.ch",
        "Protege es un espacio gratuito de prevención y orientación para personas hispanohablantes relacionadas con ofertas y servicios para venir a Suiza. Aprovecha la comunidad y las cuentas de Latido.",
      ],
      [
        "Lo que hacemos",
        "Ofrecemos evaluaciones por reglas, comprobaciones con fuentes oficiales, estadísticas protegidas y herramientas locales para preparar documentación.",
      ],
      [
        "Nuestro alcance",
        "No ofrecemos empleo ni vivienda, no intermediamos, no mediamos y no certificamos empresas. No hay listas negras ni publicaciones contra personas o negocios.",
      ],
      [
        "El efecto Latido",
        "Una aportación estructurada puede ayudar a otras personas a comprender patrones, sin exponer a terceros. Juntos, lo pequeño se vuelve grande.",
      ],
    ],
  },
  "/privacidad": {
    title: "Tus datos, bajo tu control.",
    eyebrow: "PRIVACIDAD",
    sections: [
      [
        "Asistentes informativos",
        "Las respuestas de Antes de pagar y las comprobaciones de Verifica se procesan en memoria en el navegador. No guardamos un historial de ofertas ni nombres de empresas.",
      ],
      [
        "Aportaciones vinculadas a tu cuenta",
        "Para contribuir necesitas una cuenta con correo confirmado. Guardamos tu identificador de cuenta y respuestas enumeradas: servicio, canal, rango, moneda, pago, resultado, devolución y señales. No son datos completamente anónimos internamente. Otras personas solo acceden a estadísticas protegidas.",
      ],
      [
        "Editar y retirar",
        "Puedes consultar, editar o eliminar tus aportaciones desde Mi cuenta. Los agregados ya publicados permanecen hasta la siguiente actualización; no permiten consultar tu fila individual.",
      ],
      [
        "Documentos y archivos privados",
        "Los datos, pagos exactos, relatos y pruebas de Ya he pagado permanecen en la memoria del dispositivo. No se suben a Supabase, no se envían a IA o traducción y no se guardan automáticamente en localStorage. Borrar sesión elimina el estado de esta herramienta; recargar también lo elimina. Los PDF descargados son archivos que tú conservas.",
      ],
      [
        "Conexiones y almacenamiento técnico",
        "El acceso utiliza la infraestructura de autenticación compartida y almacena la sesión cuando accedes a tu cuenta. Las fuentes y las dependencias visuales se sirven con la aplicación; los enlaces oficiales se abren solo cuando los eliges. No hay analítica publicitaria, grabación de sesiones ni seguimiento de los formularios de Protege. El service worker solo cachea recursos estáticos y una ayuda sin conexión, nunca expedientes.",
      ],
      [
        "Limitación estadística y conservación",
        "Radar limita la granularidad, aplica umbrales, supresión complementaria y redondeo, y utiliza publicaciones espaciadas. Estas medidas reducen el riesgo de inferencia, pero no garantizan anonimización absoluta. Las aportaciones se conservan hasta que las retires. Los límites temporales de acceso usan identificadores de correo resumidos mediante hash y se eliminan al cabo de un día; no guardan IPs ni documentos.",
      ],
      [
        "Responsable, proveedores y derechos",
        "Protege es una herramienta del operador de Latido.ch. Contacto: info@latido.ch. Puedes solicitar información sobre tus datos, su rectificación, su retirada o la supresión de tu cuenta escribiendo a ese correo. Supabase presta autenticación y almacenamiento; Vercel sirve la aplicación y el proveedor de correo de Latido entrega los enlaces de acceso. La infraestructura puede tratar datos técnicos de conexión para operar y prevenir abusos. Las cuentas creadas desde Protege no generan un perfil público de Latido. No se modifican los perfiles que ya existían en Latido.",
      ],
    ],
  },
  "/condiciones": {
    title: "Una herramienta para orientarte.",
    eyebrow: "CONDICIONES DE USO",
    sections: [
      ["Es solo información.", INFORMATION_BODY],
      [
        "Finalidad preventiva",
        "Protege proporciona información general y herramientas de preparación de documentos. No sustituye una consulta jurídica ni las instrucciones de las autoridades competentes.",
      ],
      [
        "Evaluaciones y estadísticas",
        "Los niveles de atención no son probabilidades de fraude. No hay resultados de oferta segura, certificación ni puntuaciones de culpabilidad. Las estadísticas proceden de una muestra voluntaria y no representan a todos los intermediarios.",
      ],
      [
        "Aportaciones",
        "Comparte experiencias personales de buena fe, exclusivamente mediante las opciones disponibles. No introduzcas datos de terceros, no automatices envíos ni intentes reconstruir aportaciones individuales. La autenticación no demuestra la veracidad de lo aportado.",
      ],
      [
        "Documentos preparados por ti",
        "Las versiones española y alemana usan plantillas y los mismos datos estructurados. El texto libre no se traduce automáticamente. Tú revisas el contenido, los destinatarios y el canal antes de utilizarlo. La descarga no presenta una denuncia, envía un correo ni garantiza una devolución.",
      ],
      [
        "Uso responsable y límites",
        "No ofrecemos intermediación ni actuamos en nombre de organismos. Estas condiciones no pretenden excluir toda responsabilidad de Latido. Las plantillas, contenidos, privacidad y condiciones quedan pendientes de revisión jurídica antes del lanzamiento público.",
      ],
    ],
  },
  "/contacto": {
    title: "Hablemos de Protege.",
    eyebrow: "CONTACTO",
    sections: [
      [
        "Canal de contacto de Latido",
        "Utiliza el contacto publicado en la información legal de Latido.ch para cuestiones de la herramienta, errores de fuentes o solicitudes de privacidad. No envíes expedientes, documentos de identidad ni datos de terceros a través de esta aplicación.",
      ],
      [
        "Sobre una aportación",
        "Puedes editarla o eliminarla directamente desde Mi cuenta. Si no puedes acceder, utiliza el canal legal de Latido y explica el problema de acceso sin incluir información de terceros.",
      ],
      [
        "Sobre tu caso",
        "Protege no recibe expedientes ni gestiona reclamaciones. Consulta Fuentes para localizar canales oficiales o usa Ya he pagado para preparar documentos que conservarás tú.",
      ],
    ],
  },
};

function Information() {
  const { pathname } = useLocation();
  const page = legalText[pathname];
  return (
    <div className="container page reading">
      <PageHeader title={page.title} to="/como-funciona" />
      <h1>{page.title}</h1>
      {page.sections.map(([title, text], i) => (
        <section className="legal-section" key={title}>
          <h2>
            {pathname === "/condiciones" ? `${i + 1}. ` : ""}
            {title}
          </h2>
          <p>{text}</p>
        </section>
      ))}
    </div>
  );
}
function Legacy({ to, offer = false }: { to: string; offer?: boolean }) {
  const route = useLocation(),
    query = new URLSearchParams(route.search);
  return (
    <Navigate
      replace
      to={
        (offer && !query.get("oferta") ? "/" : to) + route.search + route.hash
      }
    />
  );
}
export default function App() {
  const route = useLocation(),
    { demo } = useProtege();
  useEffect(() => {
    window.scrollTo(0, 0);
    const names: Record<string, string> = {
      "/comprobar": "Comprobar",
      "/verificar": "Verificar",
      "/verificar/mensaje": "Pide los datos",
      "/casos": "Casos parecidos",
      "/contar": "Contar mi caso",
      "/mi-cuenta": "Mi cuenta",
      "/como-funciona": "Antes de decidir, compruébalo.",
      "/entrar": "Entrar",
      "/crear-cuenta": "Crear cuenta",
      "/condiciones": "Condiciones",
      "/privacidad": "Privacidad",
      "/contacto": "Contacto",
    };
    document.title =
      route.pathname === "/"
        ? "Protege · Antes de decidir, compruébalo."
        : `${names[route.pathname] || "Protege"} · Protege`;
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical)
      canonical.href = "https://protege.latido.ch" + route.pathname;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content =
      /^\/(comprobar|contar|ya-he-pagado|mi-cuenta|entrar|crear-cuenta|admin|confirmar|auth|revisa|recuperar)/.test(
        route.pathname,
      )
        ? "noindex, nofollow, noarchive"
        : "index, follow";
  }, [route.pathname]);
  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      {demo && (
        <div className="demo-banner">
          <span>Demostración local · Datos ficticios · Nada se publica</span>
          <a href={route.pathname + "?live=1"}>Salir de la demo</a>
        </div>
      )}
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Suspense fallback={<Skeleton />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/comprobar" element={<BeforePaying />} />
            <Route path="/verificar" element={<Verify />} />
            <Route
              path="/verificar/mensaje"
              element={<Verify questionsOnly />}
            />
            <Route path="/casos" element={<Radar />} />
            <Route path="/contar" element={<ContributionPage />} />
            <Route path="/como-funciona" element={<Landing />} />
            <Route path="/patrones" element={<PublicKnowledge />} />
            <Route path="/fuentes" element={<Sources />} />
            <Route path="/ya-he-pagado" element={<PaidStart />} />
            <Route path="/ya-he-pagado/banco" element={<BankHelp />} />
            {["/ya-he-pagado/documentos", "/ya-he-pagado/denunciar"].map(
              (p) => (
                <Route key={p} path={p} element={<Generator />} />
              ),
            )}
            <Route path="/mi-cuenta" element={<Account />} />
            <Route
              path="/admin"
              element={
                <div className="container page">
                  <Admin />
                </div>
              }
            />
            {[
              "/entrar",
              "/entrar/correo",
              "/entrar/latido",
              "/crear-cuenta",
              "/crear-cuenta/correo",
              "/revisa-tu-correo",
              "/recuperar-contrasena",
              "/confirmar",
              "/auth/callback",
            ].map((p) => (
              <Route key={p} path={p} element={<Access />} />
            ))}
            {Object.keys(legalText)
              .filter((p) => p !== "/sobre-protege")
              .map((p) => (
                <Route key={p} path={p} element={<Information />} />
              ))}
            {[
              ["/antes-de-pagar", "/comprobar"],
              ["/verifica", "/verificar"],
              ["/verifica/preguntas", "/verificar/mensaje"],
              ["/radar", "/casos"],
              ["/experiencia", "/contar"],
              ["/cuenta-tu-experiencia", "/contar"],
              ["/sobre-protege", "/como-funciona"],
              ["/ya-he-pagado/pasos", "/ya-he-pagado/documentos"],
              ["/ya-he-pagado/fin", "/ya-he-pagado/denunciar"],
              ["/mis-experiencias", "/mi-cuenta"],
              ["/acceso", "/entrar"],
            ].map(([from, to]) => (
              <Route
                key={from}
                path={from}
                element={<Legacy to={to} offer={from === "/antes-de-pagar"} />}
              />
            ))}
            <Route
              path="*"
              element={
                <div className="container page">
                  <h1>Página no disponible</h1>
                  <PLink to="/">Volver al inicio</PLink>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Tabs />
    </>
  );
}
