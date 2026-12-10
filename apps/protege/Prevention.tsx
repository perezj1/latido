import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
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
import {
  ColorIcon,
  LinkRow,
  Option,
  Segment,
  StepHeader,
  PageHeader,
  Note,
  ChoiceField,
  serviceIcons,
} from "./design.tsx";
import { PageTitle, Notice, PLink, CopyButton, StepActions } from "./ui.tsx";
import { PublicPatterns } from "./PublicKnowledge.tsx";
export function BeforePaying() {
  const location = useLocation(),
    offered = new URLSearchParams(location.search).get("oferta");
  const {
      catalog,
      riskCategory,
      setRiskCategory,
      answers,
      setAnswers,
      setTransfer,
    } = useProtege(),
    [step, setStep] = useState(() =>
      ["empleo", "vivienda", "combinado"].includes(offered || "") ? 1 : 0,
    ),
    [done, setDone] = useState(false),
    [requests, setRequests] = useState<string[]>([]);
  const directOffer =
    ["empleo", "vivienda", "combinado"].includes(offered || "") &&
    catalog.categories.some(
      (category) => category.id === offered && category.active,
    );
  useEffect(() => {
    if (directOffer) {
      setRiskCategory(offered as Service);
      setStep(1);
      setDone(false);
    } else setStep(0);
  }, [offered, directOffer]);
  const questions = catalog.questions.filter(
    (q) => q.active && q.categories.includes(riskCategory),
  );
  const result = assessRisk(riskCategory, answers, catalog.rules, questions);
  const requestOptions = [
    ["advance", "Dinero por adelantado", "billete"],
    ["reserve_job", "Pagar para reservar el trabajo", "maletin"],
    ["reserve_home", "Pagar para reservar la vivienda", "casa"],
    ["documents", "Tus documentos personales", "pasaporte"],
    ["pressure", "Pagar con urgencia", "reloj"],
    ["advice", "Pagar por asesorarte", "brujula"],
  ];
  const transfer = () =>
    setTransfer({
      ...blankExperience(),
      service_type: riskCategory,
      signals: result.detected
        .map((r) => r.question_id)
        .filter((id) => Object.hasOwn(SIGNALS, id)),
    });
  const attention = result.attention,
    caution =
      !attention && (result.detected.length > 0 || result.pending.length > 0);
  return (
    <div className="container page compact-page step-page">
      <section className="panel questionnaire">
        {done ? (
          <PageHeader
            title="Resultado"
            to="/comprobar"
            closeTo="/comprobar"
            back={() => setDone(false)}
          />
        ) : (
          <StepHeader
            tool="Antes de pagar"
            step={step}
            total={3}
            title=""
            back={step ? () => setStep(step - 1) : undefined}
          />
        )}
        {done ? (
          <div className="risk-result">
            <div
              className={`result-banner ${attention ? "" : caution ? "warning" : "ok"}`}
            >
              <div className="result-status-icon">
                <ColorIcon
                  name={attention ? "alto" : caution ? "medio" : "ok"}
                  size={36}
                />
              </div>
              <div>
                <h1 className="step-heading" tabIndex={-1}>
                  {attention
                    ? "Hay señales de riesgo"
                    : caution
                      ? "Te falta información"
                      : "No vemos señales de riesgo"}
                </h1>
                <p>
                  {attention
                    ? "No pagues todavía."
                    : caution
                      ? "Compruébala antes de pagar."
                      : "Aun así, pide todo por escrito."}
                </p>
              </div>
              {(result.detected.length > 0 || result.pending.length > 0) && (
                <div className="result-counts">
                  {result.detected.length > 0 && (
                    <span>
                      {result.detected.length}{" "}
                      {result.detected.length === 1
                        ? "señal de riesgo"
                        : "señales de riesgo"}
                    </span>
                  )}
                  {result.pending.length > 0 && (
                    <span>
                      {result.pending.length}{" "}
                      {result.pending.length === 1
                        ? "cosa por comprobar"
                        : "cosas por comprobar"}
                    </span>
                  )}
                </div>
              )}
            </div>
            {!!result.detected.length && (
              <>
                <h2>Por qué</h2>
                {result.detected.map((rule) => (
                  <article className="result-reason" key={rule.id}>
                    <ColorIcon name="alto" size={24} />
                    <div>
                      <b>{rule.explanation}</b>
                      <details>
                        <summary>Cómo comprobarlo</summary>
                        <p>{rule.recommendation}</p>
                        <SourceLink id={rule.source_id} />
                        <small>Revisada: {rule.reviewed_at}</small>
                      </details>
                    </div>
                  </article>
                ))}
              </>
            )}
            {!!result.pending.length && (
              <>
                <h2>Te falta comprobar</h2>
                {result.pending.map((q) => (
                  <div className="result-reason" key={q.id}>
                    <ColorIcon name="duda" size={24} />
                    <span>{q.question}</span>
                  </div>
                ))}
              </>
            )}
            {!attention && !caution && (
              <>
                <h2>Antes de pagar</h2>
                <ul className="plain-list">
                  <li>Paga solo con un contrato firmado.</li>
                  <li>Paga a una cuenta a nombre de la empresa.</li>
                  <li>Guarda el contrato y los justificantes.</li>
                </ul>
              </>
            )}
            <h2>Qué hacer ahora</h2>
            <div className="tool-list result-actions">
              {[
                [
                  "/verifica/preguntas",
                  "chat",
                  "Pide los datos por escrito",
                  "Un mensaje listo para copiar",
                ],
                [
                  `/verifica?tipo=${["combinado", "otros"].includes(riskCategory) ? "empresa" : riskCategory}`,
                  "verifica",
                  "Verifica la empresa",
                  "Dónde comprobar cada dato",
                ],
                [
                  "/radar",
                  "radar",
                  "Mira casos parecidos",
                  "Qué les pasó a otras personas",
                ],
              ].map(([to, icon, title, text]) => (
                <PLink className="link-row" key={to} to={to} onClick={transfer}>
                  <LinkRow icon={icon} title={title} text={text} />
                </PLink>
              ))}
            </div>
            <Note>
              Es orientativo: resume tus respuestas y no certifica la oferta.
            </Note>
            <PublicPatterns
              service={riskCategory}
              signals={result.detected.map((r) => r.question_id)}
            />
            <button
              className="text-link"
              onClick={() => {
                setDone(false);
                setStep(0);
                setAnswers({});
                setRequests([]);
              }}
            >
              Revisar otra oferta
            </button>
          </div>
        ) : (
          <>
            <h1 className="step-heading" tabIndex={-1}>
              {
                ["¿Qué te ofrecen?", "¿Qué te piden?", "Responde lo que sepas"][
                  step
                ]
              }
            </h1>
            <p>
              {
                [
                  "Elige la que más se parezca.",
                  "Puedes elegir varias.",
                  "Si no lo sabes, elige «No lo sé».",
                ][step]
              }
            </p>
            {step === 0 && (
              <div className="option-list">
                {catalog.categories
                  .filter((c) => c.active)
                  .map((c) => (
                    <Option
                      key={c.id}
                      name="oferta"
                      icon={serviceIcons[c.id]}
                      selected={riskCategory === c.id}
                      onChange={() => setRiskCategory(c.id as Service)}
                    >
                      {(
                        {
                          empleo: "Trabajo en Suiza",
                          vivienda: "Vivienda o habitación",
                          combinado: "Trabajo y vivienda",
                          asesoria: "Ayuda para emigrar",
                          permisos: "Permisos o documentos",
                          otros: "Otra cosa",
                        } as Record<string, string>
                      )[c.id] || c.label}
                    </Option>
                  ))}
              </div>
            )}
            {step === 1 && (
              <>
                <div className="option-list">
                  {requestOptions.map(([id, label, icon]) => (
                    <Option
                      key={id}
                      multiple
                      icon={icon}
                      selected={requests.includes(id)}
                      onChange={() =>
                        setRequests((r) =>
                          r.includes(id)
                            ? r.filter((x) => x !== id)
                            : [...r, id],
                        )
                      }
                    >
                      {label}
                    </Option>
                  ))}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="check-questions">
                  {questions.map((q, i) => (
                    <div className="check-question" key={q.id}>
                      <Segment
                        label={q.question}
                        value={answers[q.id]}
                        options={[
                          ["yes", "Sí"],
                          ["no", "No"],
                          ["unknown", "No lo sé"],
                          ...(q.allow_na
                            ? [["na", "No procede"] as [string, string]]
                            : []),
                        ]}
                        onChange={(v) =>
                          setAnswers({ ...answers, [q.id]: v as Answer })
                        }
                      />
                    </div>
                  ))}
                </div>
                {!questions.length && (
                  <Notice>
                    No hay preguntas activas para esta categoría. Consulta las
                    fuentes oficiales.
                  </Notice>
                )}
              </>
            )}
            {step === 0 && <Note privacy>No guardamos tus respuestas.</Note>}
            <StepActions
              back={step ? () => setStep(step - 1) : undefined}
              next={() => (step === 2 ? setDone(true) : setStep(step + 1))}
              last={step === 2}
              disabled={step === 2 && questions.some((q) => !answers[q.id])}
            />
          </>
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
const verifyLabels: Record<string, string> = {
  empresa: "Una empresa",
  agencia: "Una agencia",
  empleo: "Una oferta de empleo",
  vivienda: "Una vivienda",
  permisos: "Un permiso de trabajo",
  asesoria: "Un asesoramiento",
};
const verifyTitles: Record<string, string> = {
  empresa: "Comprueba la empresa",
  agencia: "Comprueba la agencia",
  empleo: "Comprueba la oferta",
  vivienda: "Comprueba la vivienda",
  permisos: "Comprueba el permiso",
  asesoria: "Comprueba el asesoramiento",
};
export function Comprobar() {
  return (
    <div className="container page compact-page">
      <PageTitle eyebrow="" title="Comprobar">
        Revisa la oferta y quién te la hace.
      </PageTitle>
      <section className="panel check-offer">
        <ColorIcon name="pagar" size={44} />
        <h2>Antes de pagar</h2>
        <small>3 pasos · 2 minutos</small>
        <p>
          Responde unas preguntas y mira las señales de riesgo de tu oferta.
        </p>
        <PLink to="/antes-de-pagar" className="button primary">
          Revisar mi oferta <ArrowRight size={18} />
        </PLink>
      </section>
      <h2>Verifica quién te la ofrece</h2>
      <div className="verify-grid">
        {Object.entries(verifyLabels).map(([id, text]) => (
          <PLink key={id} to={`/verifica?tipo=${id}`}>
            <ColorIcon name={serviceIcons[id]} size={40} />
            <b>{text}</b>
          </PLink>
        ))}
      </div>
      <h2>Más ayuda</h2>
      <div className="tool-list">
        <PLink className="link-row" to="/verifica/preguntas">
          <LinkRow
            icon="chat"
            title="Pide los datos por escrito"
            text="Un mensaje listo para copiar"
          />
        </PLink>
        <PLink className="link-row" to="/fuentes">
          <LinkRow
            icon="portal"
            title="Fuentes oficiales"
            text="Zefix, SECO, ch.ch y más"
          />
        </PLink>
      </div>
    </div>
  );
}
export function Verify({ questionsOnly = false }: { questionsOnly?: boolean }) {
  const { catalog, checks, setChecks, transfer } = useProtege(),
    route = useLocation(),
    [excluded, setExcluded] = useState<string[]>([]);
  const type = new URLSearchParams(route.search).get("tipo"),
    category = type && verifyLabels[type] ? type : null;
  const rows = catalog.verifications.filter(
    (row) =>
      row.active &&
      (questionsOnly
        ? !category || row.category === category
        : row.category === category),
  );
  const done = rows.filter((row) => checks[row.id] === "done").length,
    na = rows.filter((row) => checks[row.id] === "na").length;
  const message = [
    "Hola. Antes de contratar, me gustaría recibir por escrito:",
    ...rows
      .filter(
        (row) =>
          checks[row.id] !== "done" &&
          checks[row.id] !== "na" &&
          !excluded.includes(row.id),
      )
      .map((row) => row.question),
    "Gracias. Un saludo.",
  ].join("\n\n");
  if (!category && !questionsOnly)
    return <Navigate replace to={"/comprobar" + route.search} />;
  const chips: Record<string, string> = {
    company_registry: "Datos de la empresa",
    identity: "Quién cobra",
    agency_license: "Autorizaciones",
    agency_contract: "Qué incluye y devolución",
    job_contact: "Contacto del empleador",
    job_terms: "Condiciones de trabajo",
    home_visit: "Comprobar la vivienda",
    home_contract: "Contrato de vivienda",
    permit_authority: "Permisos",
    advice_scope: "Asesoramiento",
  };
  return (
    <div
      className={`container page compact-page ${questionsOnly ? "questions-page" : "verify-page"}`}
    >
      <PageTitle
        eyebrow=""
        title={
          questionsOnly ? "Pide los datos por escrito" : verifyTitles[category!]
        }
      >
        {questionsOnly
          ? "Elige qué preguntar. El mensaje se adapta."
          : "Marca lo que ya has comprobado."}
      </PageTitle>
      {questionsOnly ? (
        <>
          <div className="chips">
            {rows.map((row) => {
              const selected =
                !excluded.includes(row.id) &&
                checks[row.id] !== "done" &&
                checks[row.id] !== "na";
              return (
                <button
                  className={`chip ${selected ? "selected" : ""}`}
                  aria-pressed={selected}
                  key={row.id}
                  onClick={() => {
                    if (checks[row.id] === "done" || checks[row.id] === "na")
                      setChecks({ ...checks, [row.id]: "pending" });
                    setExcluded(
                      excluded.includes(row.id)
                        ? excluded.filter((id) => id !== row.id)
                        : selected
                          ? [...excluded, row.id]
                          : excluded,
                    );
                  }}
                >
                  {selected && <Check size={16} />}{" "}
                  {chips[row.id] || row.question}
                </button>
              );
            })}
          </div>
          <div className="message-template">
            <pre className="plain-text">{message}</pre>
          </div>
          <Note>Si no responden por escrito o te meten prisa, desconfía.</Note>
          <div className="question-actions">
            <CopyButton
              text={message}
              label="Copiar el mensaje"
              primary
              feedback="Pégalo en WhatsApp o en un correo."
            />
          </div>
        </>
      ) : (
        <>
          <p className="verification-progress">
            {done} de {rows.length} hechas{na ? ` · ${na} no aplicables` : ""}
          </p>
          <progress
            value={done + na}
            max={Math.max(rows.length, 1)}
            aria-label="Comprobaciones"
          />
          <div className="verification-items">
            {rows.map((row) => (
              <article key={row.id}>
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={checks[row.id] === "done"}
                    onChange={(e) =>
                      setChecks({
                        ...checks,
                        [row.id]: e.target.checked ? "done" : "pending",
                      })
                    }
                  />
                  <span>{row.text}</span>
                </label>
                <SourceLink id={row.source_id} />
                <details>
                  <summary>Otras opciones</summary>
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
                </details>
              </article>
            ))}
          </div>
          <PLink
            className="button secondary"
            to={`/verifica/preguntas?tipo=${category}`}
          >
            Pedir los datos por escrito
          </PLink>
          <button className="text-link" onClick={() => setChecks({})}>
            Reiniciar comprobaciones
          </button>
        </>
      )}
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
export function Radar({
  resultView,
  onResultView,
}: {
  resultView: boolean;
  onResultView: (value: boolean) => void;
}) {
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
    onResultView(false);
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
      onResultView(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    onResultView(false);
  }, []);
  return (
    <div
      className={`container page compact-page ${resultView ? "radar-results" : "radar-filters"}`}
    >
      <PageTitle eyebrow="" title={resultView ? "Casos parecidos" : "Radar"}>
        {!resultView && "Qué les pasó a otras personas con ofertas parecidas."}
      </PageTitle>
      {!resultView ? (
        <form
          className="report-form"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
        >
          <fieldset className="choice-field">
            <legend>¿Qué te ofrecen?</legend>
            <div className="chips">
              {Object.entries(SERVICES).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${filter.service_type === id ? "selected" : ""}`}
                  aria-pressed={filter.service_type === id}
                  onClick={() => update("service_type", id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="choice-field">
            <legend>¿Dónde la viste?</legend>
            <div className="chips">
              {[
                ["digital", "Red social, web o mensajería"],
                ["otros", "Recomendación, directo u otro"],
              ].map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  className={`chip ${filter.channel_group === id ? "selected" : ""}`}
                  aria-pressed={filter.channel_group === id}
                  onClick={() => update("channel_group", id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            ¿Cuánto te piden?
            <select
              value={filter.amount_band}
              onChange={(e) => update("amount_band", e.target.value)}
            >
              <option value="hasta_999">Hasta 999, incluido sin importe</option>
              <option value="desde_1000">1.000 o más</option>
            </select>
          </label>
          <Segment
            label="Moneda"
            value={filter.currency}
            options={[
              ["EUR", "EUR"],
              ["CHF", "CHF"],
            ]}
            onChange={(v) => update("currency", v)}
          />
          <details>
            <summary>Más filtros (opcional)</summary>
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
            <Note>Usamos grupos amplios para proteger cada experiencia.</Note>
          </details>
          <button className="button primary" disabled={busy}>
            {busy ? "Consultando…" : "Ver casos parecidos"}
            <ArrowRight size={18} />
          </button>
          {error && (
            <Notice danger>
              {error}
              <button type="button" className="text-link" onClick={search}>
                Reintentar
              </button>
            </Notice>
          )}
          <Note privacy>Anónimo: Radar no busca empresas ni personas.</Note>
        </form>
      ) : (
        result && (
          <>
            <div className="radar-summary">
              <div className="chips">
                <span className="chip">{SERVICES[filter.service_type]}</span>
                <span className="chip">
                  {filter.channel_group === "digital"
                    ? "Red social, web o mensajería"
                    : "Recomendación, directo u otro"}
                </span>
                <span className="chip">
                  {filter.amount_band === "hasta_999"
                    ? "Hasta 999"
                    : "1.000 o más"}{" "}
                  {filter.currency}
                </span>
              </div>
              <button className="text-link" onClick={() => onResultView(false)}>
                Cambiar
              </button>
            </div>
            {result.available ? (
              <div className="radar-result" aria-live="polite">
                {demo && (
                  <span className="fictitious">
                    Datos ficticios del prototipo
                  </span>
                )}
                <section className="radar-overview panel">
                  <div className="radar-sample">
                    <ColorIcon name="radar" size={48} />
                    <div>
                      <b>{result.sample_band}</b>
                      <span>casos parecidos</span>
                    </div>
                  </div>
                  <DistributionChart
                    title="Qué les pasó"
                    rows={result.outcomes || []}
                    labels={OUTCOMES}
                  />
                </section>
                <DistributionChart
                  title="Señales más repetidas"
                  rows={result.signals || []}
                  labels={SIGNALS}
                />
                <DistributionChart
                  title="¿Recuperaron el dinero?"
                  rows={result.refunds || []}
                  labels={REFUNDS}
                />
                <Note>
                  Son casos anónimos. No dicen si tu oferta es un fraude.
                </Note>
                <details>
                  <summary>Cómo protegemos estos datos</summary>
                  <p>
                    Mínimo: {catalog.settings.min_samples} casos. Recuentos
                    aproximados, redondeados y protegidos; los pequeños y los
                    que permitirían deducirlos se ocultan.
                  </p>
                  <p>
                    Publicación: {result.published_at}. Las aportaciones no
                    cambian estos resultados en tiempo real.
                  </p>
                </details>
                <div className="button-row">
                  <PLink className="button primary" to="/antes-de-pagar">
                    Revisar mi oferta{" "}
                    <ArrowRight size={18} aria-hidden="true" />
                  </PLink>
                  <PLink className="text-link" to="/experiencia">
                    Cuenta tu experiencia
                  </PLink>
                </div>
              </div>
            ) : (
              <div className="empty-state panel">
                <ColorIcon name="radar" size={56} />
                <h2>Aún no hay suficientes casos</h2>
                <p>
                  Para proteger el anonimato, solo mostramos grupos de{" "}
                  {catalog.settings.min_samples} casos o más.
                </p>
                <button
                  className="button primary"
                  onClick={() => onResultView(false)}
                >
                  Cambiar los filtros
                </button>
                <PLink className="text-link" to="/antes-de-pagar">
                  Revisar mi oferta
                </PLink>
                <PublicPatterns service={filter.service_type} />
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
