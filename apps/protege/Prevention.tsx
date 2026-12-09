import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ExternalLink,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useProtege, rpc } from "./state.tsx";
import {
  SERVICES,
  CHANNELS,
  RANGES,
  OUTCOMES,
  REFUNDS,
  SIGNALS,
  assessRisk,
  aggregateDemo,
  type Service,
  type Answer,
  type RadarFilter,
  type RadarResult,
  type Distribution,
  bandOf,
  profileOf,
  blankExperience,
} from "./domain.ts";
import { PageTitle, Notice, PLink, CopyButton, StepActions } from "./ui.tsx";
export function BeforePaying() {
  const {
      catalog,
      riskCategory,
      setRiskCategory,
      answers,
      setAnswers,
      setTransfer,
    } = useProtege(),
    [step, setStep] = useState(-1),
    [done, setDone] = useState(false);
  const questions = catalog.questions.filter(
      (q) => q.active && q.categories.includes(riskCategory),
    ),
    question = questions[step],
    result = assessRisk(riskCategory, answers, catalog.rules, questions);
  const transfer = () =>
    setTransfer({
      ...blankExperience(),
      service_type: riskCategory,
      signals: result.detected
        .map((r) => r.question_id)
        .filter((id) => Object.hasOwn(SIGNALS, id)),
    });
  return (
    <div className="container page compact-page">
      <PageTitle
        eyebrow="ANTES DE PAGAR"
        title="Primero, una pausa. Después, una decisión."
      >
        Responde según tu oferta. Las respuestas se procesan aquí, sin IA y sin
        guardarlas en un servidor.
      </PageTitle>
      <section className="panel questionnaire">
        {step === -1 ? (
          <>
            <h2>¿Qué te están ofreciendo?</h2>
            <div className="category-options">
              {catalog.categories
                .filter((c) => c.active)
                .map((c) => (
                  <button
                    key={c.id}
                    className={riskCategory === c.id ? "selected" : ""}
                    onClick={() => setRiskCategory(c.id as Service)}
                  >
                    <ShieldCheck size={21} />
                    {c.label}
                    {riskCategory === c.id && <Check size={17} />}
                  </button>
                ))}
            </div>
            <StepActions next={() => setStep(0)} />
          </>
        ) : done ? (
          <div className="risk-result">
            <span
              className={`status-badge ${result.attention ? "amber" : "blue-bg"}`}
            >
              Orientación preventiva, no probabilidad de fraude
            </span>
            <h2>
              {result.detected.length
                ? "Hay puntos que conviene aclarar."
                : "No has indicado estas señales."}
            </h2>
            <p>
              Ningún resultado certifica una oferta. Una respuesta desconocida
              es una comprobación pendiente.
            </p>
            <h3>Señales detectadas</h3>
            {!result.detected.length && (
              <p>
                No se han activado reglas con tus respuestas. Esto no garantiza
                la legitimidad.
              </p>
            )}
            {result.detected.map((rule) => (
              <article className="recommendation" key={rule.id}>
                <TriangleAlert size={19} />
                <div>
                  <b>{rule.explanation}</b>
                  <p>{rule.recommendation}</p>
                  <SourceLink id={rule.source_id} />
                  <small>Revisada: {rule.reviewed_at}</small>
                </div>
              </article>
            ))}
            <h3>Comprobaciones pendientes</h3>
            {result.pending.length ? (
              result.pending.map((q) => <p key={q.id}>{q.question}</p>)
            ) : (
              <p>
                Has respondido todas las preguntas. Conserva y contrasta la
                información.
              </p>
            )}
            <div className="button-row">
              <PLink to="/radar" onClick={transfer} className="button primary">
                Consultar experiencias similares
                <ArrowRight size={16} />
              </PLink>
              <PLink
                to="/verifica"
                onClick={transfer}
                className="button secondary"
              >
                Comprobar mi oferta
              </PLink>
            </div>
            <button
              className="text-link"
              onClick={() => {
                setDone(false);
                setStep(-1);
              }}
            >
              Revisar mis respuestas
            </button>
          </div>
        ) : question ? (
          <>
            <div className="question-meta">
              <span>
                Pregunta {step + 1} de {questions.length}
              </span>
              <span>{SERVICES[riskCategory]}</span>
            </div>
            <progress
              value={step + 1}
              max={questions.length}
              aria-label="Progreso del cuestionario"
            />
            <div className="question-icon">
              <ShieldCheck size={32} />
            </div>
            <h2>{question.question}</h2>
            <div className="answer-options">
              {(
                [
                  ["yes", "Sí"],
                  ["no", "No"],
                  ["unknown", "No lo sé"],
                  ...(question.allow_na ? [["na", "No procede"]] : []),
                ] as [Answer, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={answers[question.id] === value ? "selected" : ""}
                  aria-pressed={answers[question.id] === value}
                  onClick={() =>
                    setAnswers({ ...answers, [question.id]: value })
                  }
                >
                  {label}
                  {answers[question.id] === value && <Check size={18} />}
                </button>
              ))}
            </div>
            <StepActions
              back={() => setStep(step - 1)}
              disabled={!answers[question.id]}
              last={step === questions.length - 1}
              next={() =>
                step === questions.length - 1
                  ? setDone(true)
                  : setStep(step + 1)
              }
            />
          </>
        ) : (
          <Notice>
            No hay preguntas activas para esta categoría. Consulta las fuentes
            oficiales.
          </Notice>
        )}
      </section>
    </div>
  );
}
export function SourceLink({ id }: { id: string }) {
  const { catalog } = useProtege();
  const source = catalog.sources.find((s) => s.id === id && s.active);
  return source ? (
    <a className="text-link" href={source.url} target="_blank" rel="noreferrer">
      {source.name}
      <ExternalLink size={13} />
    </a>
  ) : (
    <PLink to="/fuentes">Consultar fuentes oficiales</PLink>
  );
}
export function Verify() {
  const { catalog, checks, setChecks, transfer } = useProtege(),
    [category, setCategory] = useState(
      transfer?.service_type === "combinado"
        ? "empleo"
        : transfer?.service_type === "otros"
          ? "empresa"
          : transfer?.service_type || "empresa",
    );
  const labels: Record<string, string> = {
    empresa: "Empresa",
    agencia: "Agencia de intermediación",
    empleo: "Oferta de trabajo",
    vivienda: "Vivienda",
    permisos: "Permisos",
    asesoria: "Asesoramiento",
  };
  const rows = catalog.verifications.filter(
      (s) => s.active && s.category === category,
    ),
    done = rows.filter((s) => checks[s.id] === "done").length,
    na = rows.filter((s) => checks[s.id] === "na").length;
  const message = [
    "Hola. Antes de tomar una decisión, necesito aclarar estos puntos:",
    ...rows
      .filter((s) => checks[s.id] !== "done" && checks[s.id] !== "na")
      .map((s, i) => `${i + 1}. ${s.question}`),
    "Gracias. Agradecería recibir esta información por escrito.",
  ].join("\n\n");
  return (
    <div className="container page narrow">
      <PageTitle eyebrow="VERIFICA" title="La confianza se comprueba.">
        Tú haces las comprobaciones. Protege te indica dónde mirar y qué
        preguntar; no certifica empresas ni contacta con ellas.
      </PageTitle>
      <div className="verify-layout">
        <section className="panel">
          <label className="field-label">
            ¿Qué quieres comprobar?
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {Object.entries(labels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className="checklist-heading">
            <div>
              <strong>
                {done}
                <span> de {rows.length}</span>
              </strong>
              <p>comprobadas por ti · {na} no aplicables</p>
            </div>
            <BadgeCheck size={34} className="blue" />
          </div>
          <progress
            value={done + na}
            max={Math.max(rows.length, 1)}
            aria-label="Comprobaciones"
          />
          <div className="verification-items">
            {rows.map((row) => (
              <article key={row.id}>
                <h3>{row.text}</h3>
                <SourceLink id={row.source_id} />
                <select
                  aria-label={`Estado: ${row.text}`}
                  value={checks[row.id] || "pending"}
                  onChange={(e) =>
                    setChecks({ ...checks, [row.id]: e.target.value })
                  }
                >
                  <option value="pending">Pendiente</option>
                  <option value="done">Comprobada por mí</option>
                  <option value="na">No aplicable</option>
                </select>
              </article>
            ))}
          </div>
          <Notice>
            Marcar una casilla no valida la oferta. Las comprobaciones solo
            permanecen en esta sesión.
          </Notice>
          <button className="text-link" onClick={() => setChecks({})}>
            Reiniciar comprobaciones
          </button>
        </section>
        <aside>
          <div className="message-template">
            <h3>Pregunta antes de confiar.</h3>
            <p>
              Mensaje preparado con los puntos pendientes. Envíalo tú por un
              canal que hayas comprobado.
            </p>
            <pre className="plain-text">{message}</pre>
            <CopyButton text={message} />
          </div>
          <Notice>
            Las fuentes pueden estar en alemán, francés, italiano o inglés.
            Consulta la fecha de revisión en el directorio.
          </Notice>
          <PLink className="text-link" to="/fuentes">
            Ver todas las fuentes
            <ArrowRight size={16} />
          </PLink>
        </aside>
      </div>
    </div>
  );
}
function DistributionChart({
  title,
  rows,
  labels,
}: {
  title: string;
  rows: Distribution;
  labels: Record<string, string>;
}) {
  const maximum = Math.max(1, ...rows.map((r) => r.count || 0));
  return (
    <section className="distribution">
      <h3>{title}</h3>
      {rows
        .filter((row) => row.count !== 0)
        .map((row) => (
          <div className="distribution-row" key={row.label}>
            <div>
              <span>{labels[row.label] || row.label}</span>
              <b>
                {row.count === null ? "Recuento protegido" : `≈ ${row.count}`}
              </b>
            </div>
            {row.count !== null && (
              <div className="bar-track">
                <span style={{ width: `${(row.count / maximum) * 100}%` }} />
              </div>
            )}
          </div>
        ))}
    </section>
  );
}
export function Radar() {
  const { demo, demoRows, catalog, transfer } = useProtege(),
    [filter, setFilter] = useState<RadarFilter>({
      service_type: transfer?.service_type || "empleo",
      currency: transfer?.currency || "CHF",
      amount_band: bandOf(
        transfer?.requested_amount_range || "medio",
      ) as RadarFilter["amount_band"],
      channel_group:
        transfer?.contact_channel &&
        !["social", "web", "mensajeria"].includes(transfer.contact_channel)
          ? "otros"
          : "digital",
      profile: transfer
        ? profileOf({ ...blankExperience(), ...transfer })
        : ("condiciones_pendientes" as RadarFilter["profile"]),
    }),
    [result, setResult] = useState<RadarResult | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const update = (key: keyof RadarFilter, value: string) => {
    setFilter((v) => ({ ...v, [key]: value }));
    setResult(null);
  };
  async function search() {
    setBusy(true);
    setError("");
    try {
      setResult(
        demo
          ? aggregateDemo(demoRows, filter, catalog.settings)
          : await rpc<RadarResult>("protege_radar", { p_filter: filter }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page narrow">
      <PageTitle eyebrow="RADAR" title="Aprende de experiencias similares.">
        Estadísticas de aportaciones voluntarias, sin buscar empresas, personas
        ni datos de contacto.
      </PageTitle>
      <section className="panel">
        <form
          className="report-form"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
        >
          <div className="form-grid">
            <label>
              Servicio
              <select
                value={filter.service_type}
                onChange={(e) => update("service_type", e.target.value)}
              >
                {Object.entries(SERVICES).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Moneda
              <select
                value={filter.currency}
                onChange={(e) => update("currency", e.target.value)}
              >
                <option>CHF</option>
                <option>EUR</option>
              </select>
            </label>
            <label>
              Rango de importe solicitado
              <select
                value={filter.amount_band}
                onChange={(e) => update("amount_band", e.target.value)}
              >
                <option value="hasta_999">
                  Hasta 999, incluido sin importe
                </option>
                <option value="desde_1000">1.000 o más</option>
              </select>
            </label>
            <label>
              Canal de contacto agrupado
              <select
                value={filter.channel_group}
                onChange={(e) => update("channel_group", e.target.value)}
              >
                <option value="digital">Red social, web o mensajería</option>
                <option value="otros">Recomendación, directo u otro</option>
              </select>
            </label>
          </div>
          <label>
            Características de la oferta
            <select
              value={filter.profile}
              onChange={(e) => update("profile", e.target.value)}
            >
              <option value="condiciones_pendientes">
                Sin contrato, presión o trabajo garantizado
              </option>
              <option value="otras_condiciones">Otras condiciones</option>
            </select>
          </label>
          <button className="button primary" disabled={busy}>
            {busy ? "Consultando…" : "Consultar estadísticas"}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="fine-print">
          Usamos grupos amplios y fijos: no se pueden combinar filtros
          individuales de cada señal. Esto reduce el riesgo de deducir
          experiencias concretas.
        </p>
        {error && <Notice danger>{error}</Notice>}
        {result &&
          (result.available ? (
            <div className="radar-result" aria-live="polite">
              <span className="status-badge blue-bg">
                {demo
                  ? "Muestra sintética de demostración"
                  : "Estadísticas agregadas publicadas"}
              </span>
              <h2>Entre {result.sample_band} experiencias comparables.</h2>
              <p>
                Recuentos aproximados, redondeados y protegidos. Los resultados
                pequeños y los que permitirían deducirlos se ocultan.
              </p>
              <DistributionChart
                title="Resultado del servicio"
                rows={result.outcomes || []}
                labels={OUTCOMES}
              />
              <DistributionChart
                title="Resultado de la devolución"
                rows={result.refunds || []}
                labels={REFUNDS}
              />
              <DistributionChart
                title="Señales comunicadas"
                rows={result.signals || []}
                labels={SIGNALS}
              />
              <Notice>
                Esta muestra voluntaria no representa a todos los intermediarios
                ni mide la probabilidad de fraude. Las cuentas verificadas
                tampoco acreditan la veracidad de cada aportación.
              </Notice>
              <p className="fine-print">
                Publicación: {result.published_at}. Las aportaciones nuevas no
                cambian los resultados en tiempo real.
              </p>
              <PLink className="button secondary" to="/verifica">
                Continuar con las comprobaciones
              </PLink>
            </div>
          ) : (
            <div className="empty" role="status">
              <ShieldCheck size={33} />
              <h3>
                Todavía no disponemos de suficientes experiencias similares.
              </h3>
              <p>
                Puedes evaluar los riesgos de tu oferta o consultar nuestras
                fuentes oficiales.
              </p>
              <div className="button-row">
                <PLink to="/antes-de-pagar" className="button primary">
                  Evaluar mi oferta
                </PLink>
                <PLink to="/fuentes" className="button secondary">
                  Fuentes oficiales
                </PLink>
              </div>
            </div>
          ))}
      </section>
      <Notice>
        El umbral inicial es de {catalog.settings.min_samples} experiencias. El
        umbral por sí solo no garantiza anonimización: también limitamos las
        combinaciones, protegemos recuentos y espaciamos las publicaciones.
      </Notice>
    </div>
  );
}
