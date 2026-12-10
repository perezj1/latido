import {
  ArrowRight,
  Check,
  ChevronDown,
  Info,
  LockKeyhole,
  LogIn,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Brand, ColorIcon, InstallApp } from "./design.tsx";
import { PLink } from "./ui.tsx";
import { useProtege } from "./state.tsx";
import "./landing.css";

const warnings = [
  [
    "billete",
    "Te piden dinero por adelantado",
    "Para reservar el trabajo, la vivienda o los papeles.",
  ],
  [
    "reloj",
    "Te meten prisa",
    "«Solo hoy». Una oferta seria puede esperar unos días.",
  ],
  [
    "documento",
    "No hay contrato escrito",
    "Sin contrato no puedes reclamar lo que te prometen.",
  ],
  [
    "duda",
    "No sabes quién cobra",
    "La persona, la empresa y la cuenta no cuadran.",
  ],
];
const steps = [
  [
    "Cuéntanos la oferta",
    "Qué te ofrecen y qué te piden. Solo eliges respuestas.",
  ],
  [
    "Mira las señales",
    "Te decimos qué señales vemos y qué te falta comprobar.",
  ],
  [
    "Comprueba y decide",
    "Con fuentes oficiales y un mensaje listo para pedir los datos por escrito.",
  ],
];
const tools = [
  [
    "pagar",
    "2 minutos",
    "Antes de pagar",
    "Responde unas preguntas sobre la oferta. Te decimos qué señales vemos y qué te falta comprobar.",
    "Revisar mi oferta",
    "/antes-de-pagar",
  ],
  [
    "verifica",
    "Fuentes oficiales",
    "Verifica",
    "Comprueba paso a paso que la empresa o la agencia existe y tiene permiso.",
    "Verificar una empresa",
    "/comprobar",
  ],
  [
    "radar",
    "Anónimo",
    "Radar",
    "Mira qué les pasó a otras personas con ofertas parecidas a la tuya.",
    "Ver casos parecidos",
    "/radar",
  ],
  [
    "cuenta",
    "1 minuto · con cuenta",
    "Cuenta tu experiencia",
    "Cuenta qué te pasó sin escribir nada y ayuda a otras personas a decidir.",
    "Contar mi experiencia",
    "/experiencia",
  ],
];
function SectionTitle({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="landing-heading">
      <span>{label}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
function OfferButtons({ light = false }: { light?: boolean }) {
  return (
    <div className={`landing-ctas ${light ? "on-blue" : ""}`}>
      <PLink to="/antes-de-pagar" className="button primary">
        Revisar mi oferta <ArrowRight size={18} aria-hidden="true" />
      </PLink>
      <PLink to="/ya-he-pagado" className="button secondary">
        Ya he pagado
      </PLink>
    </div>
  );
}
function ResultIllustration() {
  return (
    <div className="landing-illustration" aria-hidden="true">
      <div className="landing-composition">
        <div className="landing-phone">
          <div className="landing-phone-header">Resultado</div>
          <div className="landing-phone-body">
            <div className="landing-example-alert">
              <b>Hay señales de riesgo</b>
              <small>No pagues todavía.</small>
            </div>
            <b className="landing-phone-label">Por qué</b>
            <div className="landing-example-list">
              {[
                [
                  "No tienes contrato escrito",
                  "Sin contrato no puedes reclamar.",
                ],
                [
                  "Te meten prisa para pagar",
                  "Una oferta seria puede esperar.",
                ],
                [
                  "No sabes quién recibe el dinero",
                  "Recuperarlo sería muy difícil.",
                ],
              ].map(([title, text]) => (
                <div key={title}>
                  <span>!</span>
                  <p>
                    <b>{title}</b>
                    <small>{text}</small>
                  </p>
                </div>
              ))}
            </div>
            <b className="landing-phone-label">Qué hacer ahora</b>
            <div className="landing-example-links">
              {[
                ["chat", "Pide los datos por escrito"],
                ["verifica", "Verifica la empresa"],
                ["radar", "Mira casos parecidos"],
              ].map(([icon, text]) => (
                <div key={icon}>
                  <ColorIcon name={icon} size={22} />
                  <b>{text}</b>
                  <ArrowRight size={14} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="landing-float landing-float-top">
          <ColorIcon name="documento" size={32} />
          <div>
            <b>Existe en el registro</b>
            <small>Lo comprobaste en Zefix</small>
          </div>
        </div>
        <div className="landing-float landing-float-bottom">
          <ColorIcon name="documento" size={32} />
          <div>
            <b>Carta al banco</b>
            <small>PDF en español y alemán</small>
          </div>
        </div>
      </div>
    </div>
  );
}
function PapersIllustration() {
  return (
    <div className="landing-papers" aria-hidden="true">
      {["DE", "ES"].map((language) => (
        <div className={`landing-paper paper-${language}`} key={language}>
          <span>{language}</span>
          <b>{language === "DE" ? "Sachverhalt" : "Relación de hechos"}</b>
          <small>
            {language === "DE" ? "Verdacht auf Betrug" : "Sospecha de fraude"}
          </small>
          <div className="landing-paper-fields">
            {(language === "DE"
              ? ["Name", "Datum"]
              : ["Nombre", "Fecha", "Importe"]
            ).map((text) => (
              <em key={text}>{text}</em>
            ))}
          </div>
          <div className="landing-paper-lines">
            {[100, 94, 98, 86, 90, 62].map((width, i) => (
              <i key={i} style={{ width: width + "%" }} />
            ))}
          </div>
          <footer>No es un formulario oficial.</footer>
        </div>
      ))}
    </div>
  );
}
export default function Landing() {
  const { catalog } = useProtege(),
    threshold = catalog.settings.min_samples;
  const privacy = [
    [
      LockKeyhole,
      "Ya he pagado no sale de tu navegador",
      "Tus datos, pruebas y documentos no llegan a nuestros servidores.",
    ],
    [
      Users,
      "Radar es anónimo",
      `Solo enseña grupos de ${threshold} casos o más. Sin nombres, empresas ni teléfonos.`,
    ],
    [
      UserRound,
      "Sin tu nombre",
      "Para contar tu experiencia basta un correo. Nunca lo enseñamos.",
    ],
    [
      ShieldCheck,
      "Sin inteligencia artificial",
      "Reglas claras y fuentes oficiales. Siempre sabes por qué te decimos algo.",
    ],
    [
      Info,
      "No certificamos ofertas",
      "Te ayudamos a ver las señales. La decisión es tuya.",
    ],
    [
      Check,
      "Gratis e independiente",
      "No buscamos trabajo ni vivienda por ti ni cobramos a nadie.",
    ],
  ] as const;
  const faq = [
    ["¿Cuánto cuesta?", "Nada. Protege es gratis para todo el mundo."],
    [
      "¿Necesito una cuenta?",
      "No. Puedes revisar ofertas, verificar empresas, ver Radar y preparar tus documentos sin cuenta. Solo la necesitas para contar tu experiencia.",
    ],
    [
      "¿Protege me dice si una oferta es un fraude?",
      "No. Te enseña las señales de riesgo y qué te falta comprobar, con fuentes oficiales. La decisión es tuya.",
    ],
    [
      "¿Qué hacéis con mis datos?",
      `Lo que escribes en Ya he pagado se queda en tu navegador. Radar solo guarda respuestas cerradas y enseña grupos de ${threshold} casos o más.`,
    ],
    [
      "¿Quién está detrás?",
      "Latido.ch, la comunidad hispanohablante en Suiza.",
    ],
  ];
  return (
    <div className="protege-landing">
      <header className="landing-header">
        <div className="latido-band" />
        <div className="landing-wrap landing-header-inner">
          <PLink to="/" aria-label="Protege, inicio">
            <Brand />
          </PLink>
          <nav aria-label="En esta página">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#herramientas">Herramientas</a>
            <a href="#privacidad-protege">Privacidad</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <div className="landing-header-actions">
            <PLink to="/entrar?volver=%2F" className="account-link">
              <LogIn size={18} />
              Entrar
            </PLink>
            <PLink
              to="/antes-de-pagar"
              className="button primary landing-header-offer"
            >
              Revisar mi oferta <ArrowRight size={18} aria-hidden="true" />
            </PLink>
          </div>
        </div>
      </header>
      <section className="landing-section landing-hero">
        <div className="landing-wrap landing-hero-grid">
          <div className="landing-hero-copy">
            <span className="landing-audience">
              <ShieldCheck size={18} />
              Para quien busca trabajo o vivienda en Suiza
            </span>
            <h1>
              ¿Te piden dinero para venir a Suiza?{" "}
              <span>Compruébalo antes de pagar.</span>
            </h1>
            <p className="landing-lead">
              Revisa una oferta de trabajo o vivienda en 2 minutos y comprueba
              quién te la hace. Si ya pagaste, te ayudamos a reclamar.
            </p>
            <OfferButtons />
            <div className="landing-trust">
              {[
                "Gratis",
                "Anónimo",
                "Sin registro",
                "Sin inteligencia artificial",
              ].map((text) => (
                <span key={text}>
                  <Check size={14} />
                  {text}
                </span>
              ))}
            </div>
          </div>
          <ResultIllustration />
        </div>
      </section>
      <section className="landing-section">
        <div className="landing-wrap">
          <SectionTitle
            label="ANTES DE PAGAR"
            title="Cuatro señales para desconfiar"
          >
            Si una oferta tiene alguna, para y compruébala.
          </SectionTitle>
          <div className="landing-grid-four">
            {warnings.map(([icon, title, text]) => (
              <article className="landing-warning landing-card-row" key={icon}>
                <ColorIcon name={icon} size={42} />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="landing-section landing-muted" id="como-funciona">
        <div className="landing-wrap">
          <SectionTitle
            label="CÓMO FUNCIONA"
            title="En 2 minutos sabes qué comprobar"
          />
          <ol className="landing-steps">
            {steps.map(([title, text], i) => (
              <li className="landing-card-row" key={title}>
                <span className="landing-step-number">{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <PLink to="/antes-de-pagar" className="button primary">
            Revisar mi oferta <ArrowRight size={18} aria-hidden="true" />
          </PLink>
        </div>
      </section>
      <section className="landing-section" id="herramientas">
        <div className="landing-wrap">
          <SectionTitle
            label="HERRAMIENTAS"
            title="Todo lo que necesitas para decidir"
          >
            Sin cuenta y sin descargar nada. Funciona en el móvil y en el
            ordenador.
          </SectionTitle>
          <div className="landing-grid-two">
            {tools.map(([icon, tag, title, text, action, to]) => (
              <article className="landing-tool" key={title}>
                <ColorIcon name={icon} size={48} />
                <div>
                  <span className="landing-tag">{tag}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <PLink to={to}>
                    {action}
                    <ArrowRight size={17} />
                  </PLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="landing-section landing-paid">
        <div className="landing-wrap landing-split">
          <div>
            <SectionTitle
              label="SI YA HAS PAGADO"
              title="Todavía puedes actuar"
            >
              Te decimos qué hacer y preparamos tus documentos. Todo se queda en
              tu navegador.
            </SectionTitle>
            <div className="landing-bank">
              <ColorIcon name="telefono" size={36} />
              <div>
                <b>¿Pagaste hace menos de 7 días?</b>
                <p>Llama a tu banco ahora: a veces se puede frenar el pago.</p>
              </div>
            </div>
            <ul className="landing-paid-list">
              {[
                "Qué decir a tu banco, paso a paso",
                "La carta al banco y la relación de hechos para la policía",
                "Tus documentos en español y alemán",
                "A quién acudir en tu cantón",
              ].map((text) => (
                <li key={text}>
                  <Check size={18} />
                  {text}
                </li>
              ))}
            </ul>
            <PLink
              to="/ya-he-pagado"
              className="button primary"
              aria-label="Empezar a preparar mis documentos"
            >
              Empezar
            </PLink>
          </div>
          <PapersIllustration />
        </div>
      </section>
      <section className="landing-section" id="privacidad-protege">
        <div className="landing-wrap">
          <SectionTitle label="PRIVACIDAD" title="Tus datos, bajo tu control">
            Protege está hecho para ayudarte, no para vigilarte.
          </SectionTitle>
          <div className="landing-grid-three landing-privacy">
            {privacy.map(([Icon, title, text]) => (
              <article className="landing-card-row" key={title}>
                <span className="landing-line-icon">
                  <Icon size={23} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="landing-privacy-detail">
            Las aportaciones se vinculan internamente a tu cuenta. Solo se
            publican estadísticas agregadas.{" "}
            <PLink to="/privacidad">Más sobre privacidad</PLink>
          </p>
        </div>
      </section>
      <section className="landing-section landing-muted">
        <div className="landing-wrap landing-split">
          <div>
            <SectionTitle
              label="RADAR"
              title="Juntos, lo pequeño se vuelve grande"
            >
              Cada experiencia que cuentas ayuda a otra persona a decidir mejor.
              En un minuto y sin escribir nada.
            </SectionTitle>
            <div className="landing-ctas">
              <PLink className="button primary" to="/experiencia">
                Contar mi experiencia
              </PLink>
              <PLink className="button secondary" to="/radar">
                Ver Radar
              </PLink>
            </div>
          </div>
          <div className="landing-impact">
            <ColorIcon name="cuenta" size={48} />
            <div>
              <h3>Aún reunimos experiencias</h3>
              <p>Las cifras saldrán aquí cuando haya suficientes.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-section" id="preguntas">
        <div className="landing-wrap landing-split landing-faq-grid">
          <SectionTitle label="PREGUNTAS" title="Preguntas frecuentes">
            ¿Tienes otra duda? Escríbenos desde{" "}
            <PLink to="/contacto">Contacto</PLink>.
          </SectionTitle>
          <div className="landing-faq">
            {faq.map(([question, answer], i) => (
              <details open={i === 0} key={question}>
                <summary>
                  {question}
                  <ChevronDown size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="landing-wrap">
          <div className="landing-final">
            <h2>Antes de pagar, compruébalo.</h2>
            <p>Gratis, anónimo y en 2 minutos.</p>
            <OfferButtons light />
          </div>
        </div>
      </section>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <div className="landing-footer-grid">
            <div className="landing-footer-brand">
              <PLink to="/" aria-label="Protege, inicio">
                <Brand light />
              </PLink>
              <p>
                Herramientas gratuitas para comprobar ofertas de trabajo y
                vivienda en Suiza.
              </p>
            </div>
            <nav aria-label="Herramientas">
              <h2>HERRAMIENTAS</h2>
              {[
                ["/antes-de-pagar", "Antes de pagar"],
                ["/comprobar", "Verifica"],
                ["/radar", "Radar"],
                ["/ya-he-pagado", "Ya he pagado"],
                ["/experiencia", "Cuenta tu experiencia"],
              ].map(([to, text]) => (
                <PLink to={to} key={to}>
                  {text}
                </PLink>
              ))}
            </nav>
            <nav aria-label="Protege">
              <h2>PROTEGE</h2>
              <a href="#como-funciona">Cómo funciona</a>
              <a href="#preguntas">Preguntas frecuentes</a>
              {[
                ["/privacidad", "Privacidad"],
                ["/condiciones", "Condiciones"],
                ["/contacto", "Contacto"],
              ].map(([to, text]) => (
                <PLink key={to} to={to}>
                  {text}
                </PLink>
              ))}
              <InstallApp availableOnly />
            </nav>
            <nav aria-label="Latido">
              <h2>LATIDO</h2>
              <a href="https://latido.ch">Latido.ch</a>
              <PLink to="/entrar?volver=%2F">Entrar en Protege</PLink>
            </nav>
          </div>
          <div className="landing-footer-bottom">
            <p>
              Protege es una herramienta de latido.ch, no es un servicio oficial
              y no certifica ofertas.
            </p>
            <span>© {new Date().getFullYear()} Latido.ch</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
