import { lazy, Suspense, useEffect, useState } from "react";
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Clock3,
  ListChecks,
  Smartphone,
  Download,
  FileText,
  Heart,
  House,
  Info,
  LockKeyhole,
  LogIn,
  Menu,
  Radar as RadarIcon,
  ShieldCheck,
  Users,
  UserRound,
  WifiOff,
  X,
} from "lucide-react";
import {
  Brand,
  ColorIcon,
  LinkRow,
  Skeleton,
  PageHeader,
  Note,
  TabIcon,
} from "./design.tsx";
import { useAuth } from "./auth.ts";
import { Access } from "./Access.tsx";
import { useProtege } from "./state.tsx";
import { PageTitle, PLink, Notice } from "./ui.tsx";
import { BeforePaying, Verify, Radar, Comprobar } from "./Prevention.tsx";
import Landing from "./Landing.tsx";
import { PublicKnowledge } from "./PublicKnowledge.tsx";
import {
  ContributionPage,
  Account,
  useOwnExperiences,
} from "./Contributions.tsx";
import { routeAuthorities } from "./content.ts";
import { SERVICES, CHANNELS, type Service } from "./domain.ts";
const Generator = lazy(() => import("./Generator.tsx")),
  PaidStart = lazy(() =>
    import("./Generator.tsx").then((module) => ({ default: module.PaidStart })),
  ),
  BankHelp = lazy(() =>
    import("./Generator.tsx").then((module) => ({ default: module.BankHelp })),
  ),
  Admin = lazy(() => import("./AdminPanel.tsx"));
function Header({
  radarResult,
  onRadarBack,
}: {
  radarResult: boolean;
  onRadarBack: () => void;
}) {
  const route = useLocation(),
    { demoMember } = useProtege(),
    { authUser } = useAuth();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("contenido")?.focus({ preventScroll: true });
  }, [route.pathname]);
  if (
    (route.pathname === "/" && !authUser && !demoMember) ||
    [
      "/entrar",
      "/crear-cuenta",
      "/entrar/correo",
      "/entrar/latido",
      "/crear-cuenta/correo",
      "/revisa-tu-correo",
      "/recuperar-contrasena",
      "/confirmar",
      "/auth/callback",
    ].includes(route.pathname) ||
    (["/experiencia", "/cuenta-tu-experiencia"].includes(route.pathname) &&
      !authUser &&
      !demoMember)
  )
    return null;
  const path = route.pathname,
    sections = ["/", "/comprobar", "/radar", "/ya-he-pagado"],
    section = sections.includes(path) && !(path === "/radar" && radarResult);
  const pages: Record<string, [string, string]> = {
    "/verifica": ["Verifica", "/comprobar"],
    "/verifica/preguntas": ["Pedir información", "/comprobar"],
    "/fuentes": ["Fuentes oficiales", "/comprobar"],
    "/ya-he-pagado/banco": ["Tu banco", "/ya-he-pagado"],
    "/mi-cuenta": ["Mi cuenta", "/"],
    "/sobre-protege": ["Cómo funciona", "/"],
    "/privacidad": ["Privacidad", "/"],
    "/condiciones": ["Condiciones", "/"],
    "/contacto": ["Contacto", "/"],
    "/ya-he-pagado/fin": ["Ya he pagado", "/ya-he-pagado"],
  };
  const tabs = [
    "/",
    "/comprobar",
    "/verifica",
    "/fuentes",
    "/radar",
    "/ya-he-pagado",
    "/ya-he-pagado/banco",
  ].includes(path);
  return (
    <>
      <div
        className={`site-header ${section ? "section-header" : "desktop-only"}`}
      >
        <header className="header">
          <div className="container header-inner">
            <PLink to="/" aria-label="Protege, inicio">
              <Brand />
            </PLink>
            <nav className="desktop-nav" aria-label="Secciones">
              <PLink to="/comprobar">
                <TabIcon name="Comprobar" />
                Comprobar
              </PLink>
              <PLink to="/radar">
                <TabIcon name="Radar" />
                Radar
              </PLink>
              <PLink to="/ya-he-pagado">
                <TabIcon name="Ya pagué" />
                Ya pagué
              </PLink>
            </nav>
            <PLink
              className={`account-link ${authUser || demoMember ? "round-account" : ""}`}
              to={
                authUser || demoMember
                  ? "/mi-cuenta"
                  : `/entrar?volver=${encodeURIComponent(sections.includes(path) ? path : "/")}`
              }
              aria-label={authUser || demoMember ? "Mi cuenta" : "Entrar"}
            >
              {authUser || demoMember ? (
                <>
                  <UserRound size={22} />
                  <span className="account-label">Mi cuenta</span>
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  Entrar
                </>
              )}
            </PLink>
          </div>
        </header>
      </div>
      {!section && (pages[path] || (path === "/radar" && radarResult)) && (
        <div className="mobile-page-header">
          <PageHeader
            title={path === "/radar" ? "Casos parecidos" : pages[path][0]}
            to={pages[path]?.[1]}
            back={path === "/radar" ? onRadarBack : undefined}
          />
        </div>
      )}
      {tabs && (
        <nav className="mobile-nav" aria-label="Secciones">
          {[
            ["/", "Inicio"],
            ["/comprobar", "Comprobar"],
            ["/radar", "Radar"],
            ["/ya-he-pagado", "Ya pagué"],
          ].map(([to, label]) => {
            const active =
              to === "/"
                ? path === "/"
                : to === "/comprobar"
                  ? ["/comprobar", "/verifica", "/fuentes"].includes(path)
                  : path.startsWith(to);
            return (
              <PLink
                key={to}
                to={to}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
              >
                <span className="tab-icon">
                  <TabIcon name={label} />
                </span>
                <span>{label}</span>
              </PLink>
            );
          })}
        </nav>
      )}
    </>
  );
}
function Footer() {
  const route = useLocation(),
    { authUser } = useAuth(),
    { demoMember } = useProtege();
  if (route.pathname !== "/" || (!authUser && !demoMember)) return null;
  return (
    <footer className="footer signed-footer">
      <div className="container">
        <nav aria-label="Información de Protege">
          {[
            ["/sobre-protege", "Cómo funciona"],
            ["/privacidad", "Privacidad"],
            ["/condiciones", "Condiciones"],
            ["/contacto", "Contacto"],
          ].map(([to, text]) => (
            <PLink to={to} key={to}>
              {text}
            </PLink>
          ))}
        </nav>
        <p>
          Protege de <a href="https://latido.ch">latido.ch</a> · ©{" "}
          {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
function Home() {
  const own = useOwnExperiences(),
    latest = [...own.rows].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    )[0];
  return (
    <div className="container page signed-home">
      <header className="signed-greeting">
        <p>Hola</p>
        <h1>¿En qué te ayudamos hoy?</h1>
      </header>
      <section className="signed-offer" aria-labelledby="signed-offer-title">
        <div className="signed-offer-main">
          <ShieldCheck className="signed-offer-watermark" aria-hidden="true" />
          <ColorIcon name="pagar" size={44} />
          <div className="signed-offer-copy">
            <span className="signed-offer-tag">Antes de pagar</span>
            <h2 id="signed-offer-title">¿Te han hecho una oferta?</h2>
            <p>Compruébala gratis antes de pagar.</p>
            <div className="signed-offer-facts">
              <span>
                <Clock3 size={14} />2 minutos
              </span>
              <span>
                <ListChecks size={14} />3 pasos
              </span>
              <span>
                <LockKeyhole size={14} />
                Anónimo
              </span>
            </div>
            <PLink className="button signed-offer-cta" to="/antes-de-pagar">
              Comprobar mi oferta <ArrowRight size={20} />
            </PLink>
          </div>
        </div>
        <div className="signed-offer-options">
          <h2>
            <span className="signed-offer-mobile-label">¿Qué te ofrecen?</span>
            <span className="signed-offer-desktop-label">
              O empieza por lo que te ofrecen
            </span>
          </h2>
          <div className="signed-offer-links">
            {[
              ["empleo", "Trabajo", "maletin"],
              ["vivienda", "Vivienda", "casa"],
              ["combinado", "Trabajo y vivienda", "paquete"],
              ["", "Otra cosa", "estrella"],
            ].map(([value, label, icon]) => (
              <PLink
                key={label}
                to={
                  value ? `/antes-de-pagar?oferta=${value}` : "/antes-de-pagar"
                }
              >
                <ColorIcon name={icon} size={32} />
                <span>{label}</span>
                <ArrowRight size={16} />
              </PLink>
            ))}
          </div>
        </div>
      </section>
      <div className="signed-home-columns">
        <section className="signed-paid">
          <h2>¿Ya has pagado?</h2>
          <div className="panel signed-paid-card">
            <PLink to="/ya-he-pagado" className="link-row signed-door">
              <LinkRow
                icon="expediente"
                title="Qué hacer ahora"
                text="Paso a paso, con tus documentos"
              />
            </PLink>
            <p className="signed-bank-note">
              <Smartphone size={16} />
              ¿Hace menos de 7 días? Llama ya a tu banco.
            </p>
          </div>
        </section>
        <section className="signed-home-tools" aria-label="Más herramientas">
          <h2>Más herramientas</h2>
          <div className="tool-list signed-more">
            <PLink className="link-row" to="/comprobar">
              <LinkRow
                icon="verifica"
                title="Verificar una empresa"
                text="Dónde comprobar que existe"
              />
            </PLink>
            <PLink className="link-row" to="/radar">
              <LinkRow
                icon="radar"
                title="Casos en Radar"
                text="Qué les pasó a otras personas"
              />
            </PLink>
          </div>
        </section>
        <section className="signed-experiences">
          <h2>Tus experiencias</h2>
          {own.loading ? (
            <div className="skeleton" role="status">
              Cargando tus experiencias…
              <i />
            </div>
          ) : latest ? (
            <>
              <PLink to="/mi-cuenta" className="panel signed-latest">
                <ColorIcon name="cuenta" size={36} />
                <span>
                  <b>
                    {SERVICES[latest.service_type]} ·{" "}
                    {CHANNELS[latest.contact_channel]}
                  </b>
                  <small>
                    Enviada el{" "}
                    {new Date(latest.created_at).toLocaleDateString("es-CH")}
                  </small>
                </span>
                <ArrowRight size={18} />
              </PLink>
              <PLink to="/experiencia" className="button secondary">
                Contar otra experiencia
              </PLink>
            </>
          ) : (
            <div className="panel signed-empty">
              <ColorIcon name="cuenta" size={40} />
              <div>
                <h3>¿Te ha pasado algo?</h3>
                <p>Cuéntalo en 1 minuto y ayuda a otras personas.</p>
              </div>
              <PLink to="/experiencia" className="button primary">
                Contar mi experiencia{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </PLink>
            </div>
          )}
          {own.error && (
            <Note>
              No hemos podido leer tus experiencias.{" "}
              <button className="text-link" onClick={own.retry}>
                Reintentar
              </button>
            </Note>
          )}
        </section>
      </div>
    </div>
  );
}
function RootHome() {
  const { authUser, loading } = useAuth(),
    { demoMember } = useProtege();
  if (loading && !authUser && !demoMember) return <Skeleton />;
  return authUser || demoMember ? <Home /> : <Landing />;
}
export function Sources() {
  const { catalog } = useProtege(),
    [country, setCountry] = useState("CH"),
    [place, setPlace] = useState("CH"),
    [service, setService] = useState<Service>("empleo"),
    [incident, setIncident] = useState("servicio"),
    [canton, setCanton] = useState(""),
    [language, setLanguage] = useState("es"),
    authorities = routeAuthorities(catalog, {
      country,
      place_country: place,
      service,
      incident,
      canton,
      language,
    });
  return (
    <div className="container page">
      <PageTitle
        eyebrow="FUENTES Y ORGANISMOS"
        title="Organismos y fuentes oficiales"
      >
        Enlaces oficiales revisados para orientarte. Las alternativas no
        determinan de forma definitiva la competencia jurídica.
      </PageTitle>
      <h2 className="sources-title">Biblioteca de fuentes oficiales</h2>
      <div className="source-grid">
        {catalog.sources
          .filter((s) => s.active)
          .map((s) => (
            <article key={s.id} className="panel">
              <ColorIcon name={s.id} size={44} />
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <small>Revisión de enlace: {s.reviewed_at}</small>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                Abrir fuente
                <ArrowUpRight size={15} />
              </a>
            </article>
          ))}
      </div>
      <details className="authority-options">
        <summary>Encuentra dónde acudir según tu situación</summary>{" "}
        <section className="panel report-form">
          <h2>¿Dónde puedes empezar?</h2>
          <div className="form-grid">
            <label>
              País de residencia
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="CH">Suiza</option>
                <option value="ES">España</option>
                <option value="otro">Otro país</option>
              </select>
            </label>
            <label>
              País relacionado con los hechos
              <select value={place} onChange={(e) => setPlace(e.target.value)}>
                <option value="CH">Suiza</option>
                <option value="ES">España</option>
                <option value="otro">Otro país</option>
              </select>
            </label>
            <label>
              Servicio
              <select
                value={service}
                onChange={(e) => setService(e.target.value as Service)}
              >
                {Object.entries(SERVICES).map(([id, label]) => (
                  <option value={id} key={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tipo de situación
              <select
                value={incident}
                onChange={(e) => setIncident(e.target.value)}
              >
                <option value="servicio">Problema contractual</option>
                <option value="digital">Incidente digital</option>
                <option value="intermediacion">
                  Posible actividad de intermediación
                </option>
              </select>
            </label>
            <label>
              Cantón relacionado
              <select
                value={canton}
                onChange={(e) => setCanton(e.target.value)}
              >
                <option value="">No determinado</option>
                {[
                  "AG",
                  "AI",
                  "AR",
                  "BE",
                  "BL",
                  "BS",
                  "FR",
                  "GE",
                  "GL",
                  "GR",
                  "JU",
                  "LU",
                  "NE",
                  "NW",
                  "OW",
                  "SG",
                  "SH",
                  "SO",
                  "SZ",
                  "TG",
                  "TI",
                  "UR",
                  "VD",
                  "VS",
                  "ZG",
                  "ZH",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Idioma preferido
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="es">Español</option>
                <option value="de">Alemán</option>
                <option value="fr">Francés</option>
                <option value="it">Italiano</option>
              </select>
            </label>
          </div>
          <p>
            Los directorios cantonales y consulares permiten confirmar la
            oficina concreta. Si no hay una regla específica para tu cantón o
            idioma, mostramos orientación general.
          </p>
        </section>
        <div className="authority-grid">
          {authorities.map((a) => (
            <article className="panel" key={a.id}>
              <ColorIcon name={a.id} size={44} />
              <span className="eyebrow">{a.category.replace("_", " ")}</span>
              <h2>{a.spanish_name}</h2>
              <p>{a.description}</p>
              <b>{a.channel}</b>
              <p>{a.instructions}</p>
              <small>
                Idiomas: {a.languages.join(", ")} · Revisado: {a.reviewed_at}
              </small>
              <a
                href={a.website}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                Web y canal oficial
                <ArrowUpRight size={15} />
              </a>
              {a.form_url && (
                <a href={a.form_url} target="_blank" rel="noreferrer">
                  Formulario oficial
                </a>
              )}
              {a.email && (
                <span>
                  Correo publicado: {a.email}. Confirma si admite este trámite.
                </span>
              )}
            </article>
          ))}
        </div>
        <Notice>
          Una comunicación de incidente, una denuncia penal, una reclamación
          contractual y una consulta administrativa son trámites distintos. Para
          el banco, utiliza un canal de tu entidad que ya conozcas. No se
          garantiza recuperar una transferencia.
        </Notice>
      </details>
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
  const location = useLocation(),
    data = legalText[location.pathname];
  return (
    <div className="container page reading">
      <PageTitle eyebrow={data.eyebrow} title={data.title} />
      <section className="panel prose">
        {data.sections.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
        <div className="button-row">
          <PLink to="/fuentes" className="button secondary">
            Consultar fuentes
          </PLink>
          {location.pathname === "/contacto" && (
            <a
              className="button primary"
              href="mailto:info@latido.ch"
              rel="noreferrer"
              target="_blank"
            >
              Escribir a info@latido.ch
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
export default function App() {
  const location = useLocation(),
    { demo } = useProtege(),
    [online, setOnline] = useState(navigator.onLine),
    [radarResult, setRadarResult] = useState(false);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    addEventListener("online", update);
    addEventListener("offline", update);
    return () => {
      removeEventListener("online", update);
      removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    const path = location.pathname,
      title =
        path === "/"
          ? "¿Te piden dinero para venir a Suiza?"
          : {
              "/antes-de-pagar": "Comprueba los riesgos de una oferta",
              "/verifica": "Cómo comprobar una oferta o empresa suiza",
              "/radar": "Estadísticas de experiencias similares",
              "/patrones": "Patrones documentados y fuentes públicas",
              "/ya-he-pagado": "Qué hacer ahora",
              "/ya-he-pagado/pasos": "Prepara tus documentos privados",
              "/ya-he-pagado/banco": "Qué decir a tu banco",
              "/comprobar": "Comprueba la oferta",
              "/experiencia": "Comparte una aportación estructurada",
              "/mi-cuenta": "Mi cuenta",
              "/fuentes": "Fuentes y organismos oficiales",
              "/admin": "Administración",
              "/confirmar": "Confirma tu acceso",
              "/entrar": "Entra en Protege",
              "/entrar/correo": "Entra con tu correo",
              "/entrar/latido": "Entra con tu cuenta de Latido",
              "/auth/callback": "Completando el acceso",
              "/crear-cuenta": "Crea tu cuenta",
              "/crear-cuenta/correo": "Crea tu cuenta",
              "/revisa-tu-correo": "Revisa tu correo",
              "/recuperar-contrasena": "Recupera tu contraseña",
            }[path] ||
            legalText[path]?.title ||
            "Página no disponible";
    document.title =
      path === "/"
        ? "Protege · Comprueba una oferta antes de pagar"
        : `${title} · Protege`;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = [
      "/ya-he-pagado/pasos",
      "/ya-he-pagado/fin",
      "/experiencia",
      "/mi-cuenta",
      "/admin",
      "/acceso",
      "/entrar",
      "/crear-cuenta",
      "/entrar/correo",
      "/entrar/latido",
      "/auth/callback",
      "/crear-cuenta/correo",
      "/revisa-tu-correo",
      "/recuperar-contrasena",
      "/confirmar",
    ].includes(path)
      ? "noindex, nofollow, noarchive"
      : "index, follow";
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) canonical.href = `https://protege.latido.ch${path}`;
  }, [location.pathname]);
  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      {demo && (
        <div className="demo-banner">
          <span>
            <Info size={15} />
            Demostración local · Estadísticas sintéticas · Nada se publica
          </span>
          <a href={`${location.pathname}?live=1`}>
            Salir de la demo
            <X size={13} />
          </a>
        </div>
      )}
      <Header
        radarResult={radarResult}
        onRadarBack={() => setRadarResult(false)}
      />
      {!online && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} />
          Sin conexión. Los datos agregados y las aportaciones necesitan
          internet.
        </div>
      )}
      <main id="contenido" tabIndex={-1}>
        <Suspense fallback={<Skeleton />}>
          <Routes>
            <Route path="/" element={<RootHome />} />
            <Route path="/antes-de-pagar" element={<BeforePaying />} />
            <Route path="/patrones" element={<PublicKnowledge />} />
            <Route path="/verifica" element={<Verify />} />
            <Route
              path="/radar"
              element={
                <Radar resultView={radarResult} onResultView={setRadarResult} />
              }
            />
            <Route path="/comprobar" element={<Comprobar />} />
            <Route
              path="/verifica/preguntas"
              element={<Verify questionsOnly />}
            />
            <Route path="/experiencia" element={<ContributionPage />} />
            <Route
              path="/cuenta-tu-experiencia"
              element={<ContributionPage />}
            />
            <Route path="/ya-he-pagado" element={<PaidStart />} />
            <Route path="/ya-he-pagado/banco" element={<BankHelp />} />
            <Route path="/ya-he-pagado/pasos" element={<Generator />} />
            <Route path="/ya-he-pagado/fin" element={<Generator finished />} />
            <Route path="/mi-cuenta" element={<Account />} />
            <Route
              path="/acceso"
              element={<Navigate replace to={"/entrar" + location.search} />}
            />
            {[
              "/entrar",
              "/crear-cuenta",
              "/entrar/correo",
              "/entrar/latido",
              "/auth/callback",
              "/crear-cuenta/correo",
              "/revisa-tu-correo",
              "/recuperar-contrasena",
              "/confirmar",
            ].map((path) => (
              <Route key={path} path={path} element={<Access />} />
            ))}
            <Route path="/mis-experiencias" element={<Account />} />
            <Route path="/fuentes" element={<Sources />} />
            {Object.keys(legalText).map((path) => (
              <Route key={path} path={path} element={<Information />} />
            ))}
            <Route
              path="/admin"
              element={
                <div className="container page">
                  <PageTitle
                    eyebrow="ADMINISTRACIÓN"
                    title="Contenidos que merecen cuidado."
                  />
                  <Admin />
                </div>
              }
            />
            <Route
              path="*"
              element={
                <div className="container page">
                  <PageTitle
                    eyebrow="PÁGINA NO DISPONIBLE"
                    title="Busca tu siguiente paso en Protege."
                  >
                    La versión actual no tiene un muro público de experiencias.
                  </PageTitle>
                  <PLink to="/" className="button primary">
                    Ir al inicio
                  </PLink>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
