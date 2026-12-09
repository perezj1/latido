import { lazy, Suspense, useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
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
  WifiOff,
  X,
} from "lucide-react";
import { useProtege } from "./state.tsx";
import { PageTitle, PLink, Notice } from "./ui.tsx";
import { BeforePaying, Verify, Radar } from "./Prevention.tsx";
import { ContributionPage, Account } from "./Contributions.tsx";
import { routeAuthorities } from "./content.ts";
import { SERVICES, type Service } from "./domain.ts";
const Generator = lazy(() => import("./Generator.tsx")),
  Admin = lazy(() => import("./AdminPanel.tsx"));
function Install() {
  const [prompt, setPrompt] = useState<Event | null>(null),
    [help, setHelp] = useState(false);
  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);
  if (matchMedia("(display-mode: standalone)").matches) return null;
  return (
    <>
      <button
        className="install-button"
        onClick={async () => {
          if (prompt) {
            await (prompt as Event & { prompt: () => Promise<void> }).prompt();
            setPrompt(null);
          } else setHelp(!help);
        }}
      >
        <Download size={16} />
        <span>Instalar app</span>
      </button>
      {help && (
        <div className="install-popover" role="status">
          <button
            aria-label="Cerrar instrucciones"
            className="icon-button"
            onClick={() => setHelp(false)}
          >
            <X size={15} />
          </button>
          En iPhone: Safari → Compartir → Añadir a pantalla de inicio. En
          Android o escritorio: menú del navegador → Instalar aplicación.
          <small>
            La instalación se valida en el build de producción; el desarrollo
            local permite probar la interfaz.
          </small>
        </div>
      )}
    </>
  );
}
function Header() {
  const [open, setOpen] = useState(false),
    location = useLocation(),
    { demo } = useProtege();
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("contenido")?.focus({ preventScroll: true });
  }, [location.pathname]);
  const links = [
    ["/antes-de-pagar", "Antes de pagar"],
    ["/verifica", "Verifica"],
    ["/radar", "Radar"],
    ["/ya-he-pagado", "Ya he pagado"],
  ];
  const suffix = demo
    ? "?demo=1"
    : location.search.includes("live=1")
      ? "?live=1"
      : "";
  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <PLink to="/" className="brand" aria-label="Latido Protege, inicio">
            <span className="brand-mark">
              <ShieldCheck size={24} />
            </span>
            <span>
              <b>latido</b>
              <span className="brand-protege">protege</span>
              <small>Una iniciativa de Latido.ch</small>
            </span>
          </PLink>
          <nav
            className={`desktop-nav ${open ? "is-open" : ""}`}
            aria-label="Navegación principal"
          >
            {links.map(([path, label]) => (
              <NavLink key={path} to={path + suffix}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Install />
            <PLink className="account-link" to="/mi-cuenta">
              <LogIn size={17} />
              <span>Mi cuenta</span>
            </PLink>
            <button
              className="menu-toggle"
              aria-label="Abrir menú"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <nav className="mobile-nav" aria-label="Herramientas">
        {[
          ["/", "Inicio", House],
          ["/antes-de-pagar", "Antes de pagar", ShieldCheck],
          ["/verifica", "Verifica", BadgeCheck],
          ["/radar", "Radar", RadarIcon],
          ["/ya-he-pagado", "Ya he pagado", FileText],
        ].map(([path, label, Icon]) => {
          const I = Icon as typeof House;
          return (
            <NavLink
              key={String(path)}
              to={String(path) + suffix}
              end={path === "/"}
            >
              <I size={20} />
              <span>{String(label)}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <PLink className="brand" to="/">
            <ShieldCheck size={26} />
            <span>
              <b>latido</b>
              <span className="brand-protege">protege</span>
            </span>
          </PLink>
          <p>Juntos, lo pequeño se vuelve grande.</p>
          <a href="https://latido.ch" target="_blank" rel="noreferrer">
            Latido.ch
            <ArrowUpRight size={14} />
          </a>
        </div>
        <nav className="footer-bottom" aria-label="Información del proyecto">
          <span>Gratuito · Independiente · Sin intermediarios</span>
          {[
            ["/sobre-protege", "El proyecto"],
            ["/fuentes", "Fuentes"],
            ["/privacidad", "Privacidad"],
            ["/condiciones", "Condiciones"],
            ["/contacto", "Contacto"],
            ["/admin", "Administración"],
          ].map(([path, label]) => (
            <PLink key={path} to={path}>
              {label}
            </PLink>
          ))}
        </nav>
      </div>
    </footer>
  );
}
const tools = [
  {
    path: "/antes-de-pagar",
    icon: ShieldCheck,
    label: "Antes de pagar",
    text: "Una pausa, unas preguntas y las señales que conviene aclarar.",
    cta: "Evaluar mi oferta",
    color: "blue",
  },
  {
    path: "/verifica",
    icon: BadgeCheck,
    label: "Verifica",
    text: "Comprueba por tu cuenta la información y prepara qué preguntar.",
    cta: "Empezar a comprobar",
    color: "teal",
  },
  {
    path: "/radar",
    icon: RadarIcon,
    label: "Radar",
    text: "Aprende de estadísticas de experiencias con características similares.",
    cta: "Consultar estadísticas",
    color: "purple",
  },
  {
    path: "/experiencia",
    icon: Users,
    label: "Cuenta tu experiencia",
    text: "Aporta datos estructurados. Sin relatos ni datos de terceros.",
    cta: "Aportar mi experiencia",
    color: "orange",
  },
  {
    path: "/ya-he-pagado",
    icon: FileText,
    label: "Ya he pagado",
    text: "Organiza lo ocurrido y prepara documentos privados en dos idiomas.",
    cta: "Preparar mis documentos",
    color: "blue",
  },
];
function Home() {
  return (
    <>
      <section className="hero protege-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="live-dot" />
              ANTES DE PAGAR, COMPRUEBA.
            </span>
            <h1>
              ¿Te piden dinero
              <br />
              para venir a <span>Suiza?</span>
            </h1>
            <p className="hero-lead">
              Tu próximo paso merece una decisión informada.
            </p>
            <p className="hero-description">
              Comprueba los riesgos de una oferta antes de pagar. Si ya has
              tenido un problema, descubre cómo actuar.
            </p>
            <div className="button-row">
              <PLink to="/antes-de-pagar" className="button primary">
                Todavía no he pagado
                <ArrowRight size={18} />
              </PLink>
              <PLink to="/ya-he-pagado" className="button secondary">
                Ya he pagado
                <FileText size={17} />
              </PLink>
            </div>
            <div className="hero-trust">
              <span>
                <Check size={14} />
                Gratuito
              </span>
              <span>
                <Check size={14} />
                Sin intermediarios
              </span>
              <span>
                <Check size={14} />
                Tus datos, bajo tu control
              </span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="shield-disc">
              <ShieldCheck size={132} strokeWidth={1.3} />
            </div>
            <div className="floating-note note-one">
              <span className="mini-icon teal-bg">
                <BadgeCheck size={22} />
              </span>
              <div>
                <b>Comprueba antes de confiar.</b>
                <small>Fuentes oficiales, decisiones propias.</small>
              </div>
            </div>
            <div className="floating-note note-two">
              <span className="mini-icon blue-bg">
                <LockKeyhole size={21} />
              </span>
              <div>
                <b>Tu historia sigue siendo tuya.</b>
                <small>Documentos privados en tu dispositivo.</small>
              </div>
            </div>
            <span className="art-dot art-dot-one" />
            <div className="art-caption">
              <Heart size={13} />
              El efecto Latido: información que cuida.
            </div>
          </div>
        </div>
      </section>
      <div className="container reassurance">
        <span>
          <ShieldCheck size={22} />
          No necesitas una cuenta para empezar.
        </span>
        <span>
          <LockKeyhole size={20} />
          El generador no sube tus datos ni tus archivos.
        </span>
      </div>
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">COMPRUEBA. ENTIENDE. DECIDE.</span>
            <h2>
              Cinco herramientas.
              <br />
              Tú eliges por dónde empezar.
            </h2>
          </div>
          <p>
            Sin IA. Sin listas negras.
            <br />
            Con información y comunidad.
          </p>
        </div>
        <div className="tools-grid five-tools">
          {tools.map((t, i) => (
            <PLink key={t.path} to={t.path} className="tool-card">
              <div className="tool-top">
                <span className={`icon-box ${t.color}-bg`}>
                  <t.icon size={24} />
                </span>
                <span className="tool-number">0{i + 1}</span>
              </div>
              <h3>{t.label}</h3>
              <p>{t.text}</p>
              <span className="text-link">
                {t.cta}
                <ArrowRight size={15} />
              </span>
            </PLink>
          ))}
        </div>
      </section>
      <section className="community-section">
        <div className="container section home-paths">
          <div>
            <span className="eyebrow">
              <Heart size={15} />
              UNA COMUNIDAD QUE SE CUIDA
            </span>
            <h2>
              Lo que tú aprendes
              <br />
              puede ayudar a alguien más.
            </h2>
            <p>
              Las aportaciones se convierten en estadísticas protegidas. Sin
              nombres, sin publicaciones individuales y sin señalar a personas o
              empresas.
            </p>
            <PLink to="/experiencia" className="button primary">
              Quiero compartir mi experiencia
              <ArrowRight size={16} />
            </PLink>
          </div>
          <div className="principles-card">
            <span className="mini-icon teal-bg">
              <Users size={24} />
            </span>
            <h3>Compartir sin exponer.</h3>
            <ul>
              <li>Solo opciones y rangos de importes.</li>
              <li>Resultados agregados cuando hay muestra suficiente.</li>
              <li>Control para editar o retirar tu aportación.</li>
              <li>Sin datos de terceros ni archivos en Radar.</li>
            </ul>
            <PLink to="/privacidad" className="text-link">
              Cómo protegemos los datos
              <ArrowRight size={15} />
            </PLink>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="together document-callout">
          <div>
            <span className="eyebrow">SI YA HAS PAGADO</span>
            <h2>
              Una forma de ordenar
              <br />
              lo que ha ocurrido.
            </h2>
            <p>
              Prepara una relación de hechos, una solicitud de devolución, una
              comunicación al banco o un índice de pruebas. En español y alemán,
              sin traducción automática y sin enviar nada.
            </p>
            <PLink to="/ya-he-pagado" className="button primary">
              Abrir el asistente privado
              <ArrowRight size={16} />
            </PLink>
          </div>
          <div className="paper-illustration" aria-hidden="true">
            <FileText size={48} />
            <span>
              ES <i>↔</i> DE
            </span>
            <div />
            <div />
            <div />
            <small>
              <LockKeyhole size={13} />
              Solo en tu dispositivo
            </small>
          </div>
        </div>
      </section>
      <section className="container section faq-section">
        <span className="eyebrow">LAS COSAS CLARAS</span>
        <h2>Para que sepas qué esperar.</h2>
        {[
          [
            "¿Protege puede decirme si una oferta es segura?",
            "No. Ayuda a detectar señales y a hacer comprobaciones, pero no certifica empresas, no atribuye culpabilidad y no calcula probabilidades de fraude.",
          ],
          [
            "¿Qué datos puedo compartir en mi experiencia?",
            "Solo respuestas estructuradas: servicio, canal, rangos, pago, resultado, devolución y señales. No hay nombres, texto libre, documentos ni muro público.",
          ],
          [
            "¿Dónde se guardan los documentos que preparo?",
            "Los datos y archivos del asistente permanecen en memoria en tu dispositivo. No se envían a Supabase ni a servicios de traducción. Al recargar se borran; los PDF que descargues los conservas tú.",
          ],
          [
            "¿Se presenta una denuncia o se envía un correo automáticamente?",
            "No. Tú revisas el documento, confirmas el canal oficial y decides qué hacer. La comunicación de un incidente digital no equivale a una denuncia penal.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </>
  );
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
        title="Acude a la fuente. Confirma el canal."
      >
        Enlaces oficiales revisados para orientarte. Las alternativas no
        determinan de forma definitiva la competencia jurídica.
      </PageTitle>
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
            <select value={canton} onChange={(e) => setCanton(e.target.value)}>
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
          Los directorios cantonales y consulares permiten confirmar la oficina
          concreta. Si no hay una regla específica para tu cantón o idioma,
          mostramos orientación general.
        </p>
      </section>
      <div className="authority-grid">
        {authorities.map((a) => (
          <article className="panel" key={a.id}>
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
      <h2 className="sources-title">Biblioteca de fuentes oficiales</h2>
      <div className="source-grid">
        {catalog.sources
          .filter((s) => s.active)
          .map((s) => (
            <article key={s.id} className="panel">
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
        "Para contribuir necesitas una cuenta Latido con correo confirmado. Guardamos tu identificador de cuenta y respuestas enumeradas: servicio, canal, rango, moneda, pago, resultado, devolución y señales. No son datos completamente anónimos internamente. Otras personas solo acceden a estadísticas protegidas.",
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
        "Se utiliza el sistema Auth de Latido y su almacenamiento de sesión cuando accedes a tu cuenta. Las fuentes y las dependencias visuales se sirven con la aplicación; los enlaces oficiales se abren solo cuando los eliges. No hay analítica publicitaria, grabación de sesiones ni seguimiento de los formularios de Protege. El service worker solo cachea recursos estáticos y una ayuda sin conexión, nunca expedientes.",
      ],
      [
        "Limitación estadística y conservación",
        "Radar limita la granularidad, aplica umbrales, supresión complementaria y redondeo, y utiliza publicaciones espaciadas. Estas medidas reducen el riesgo de inferencia, pero no garantizan anonimización absoluta. Los límites técnicos temporales no guardan IPs ni contenido de documentos. Las aportaciones se conservan mientras no se retiren o se aplique la política validada antes del lanzamiento.",
      ],
      [
        "Antes de abrir al público",
        "Deben validarse jurídicamente la base del tratamiento, el responsable y contacto específicos, la conservación, el ejercicio de derechos y las medidas contra inferencias. Esta es una versión de desarrollo; no se presenta este texto como validación jurídica.",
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
              href="https://latido.ch/legal"
              rel="noreferrer"
              target="_blank"
            >
              Contacto legal de Latido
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
    [online, setOnline] = useState(navigator.onLine);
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
              "/ya-he-pagado": "Prepara tus documentos privados",
              "/experiencia": "Comparte una aportación estructurada",
              "/mi-cuenta": "Mi cuenta",
              "/fuentes": "Fuentes y organismos oficiales",
            }[path] ||
            legalText[path]?.title ||
            "Latido Protege";
    document.title = `${title} · Latido Protege`;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = [
      "/ya-he-pagado",
      "/experiencia",
      "/mi-cuenta",
      "/admin",
      "/acceso",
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
      <Header />
      {!online && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} />
          Sin conexión. Los datos agregados y las aportaciones necesitan
          internet.
        </div>
      )}
      <main id="contenido" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="container page" role="status">
              Abriendo herramienta…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/antes-de-pagar" element={<BeforePaying />} />
            <Route path="/verifica" element={<Verify />} />
            <Route path="/radar" element={<Radar />} />
            <Route path="/experiencia" element={<ContributionPage />} />
            <Route
              path="/cuenta-tu-experiencia"
              element={<ContributionPage />}
            />
            <Route path="/ya-he-pagado" element={<Generator />} />
            <Route path="/mi-cuenta" element={<Account />} />
            <Route path="/acceso" element={<Account />} />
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
