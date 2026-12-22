import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { supabase } from "../../src/lib/supabase.js";
import { useProtege } from "./state.tsx";
import {
  assessRisk,
  checkQuestions,
  ruleAnswer,
  aggregateCases,
  caseSummary,
  blankExperience,
  type Answer,
  type Service,
  type RadarResult,
} from "./domain.ts";
import { ColorIcon, PageHeader, StepHeader, Note } from "./design.tsx";
import { PLink, CopyButton, Notice } from "./ui.tsx";
import { InformationNotice } from "./InformationNotice.tsx";
const VALID = ["empleo", "vivienda", "combinado", "otros"];
const reasons: Record<string, string> = {
  advance: "Te piden dinero por adelantado",
  no_contract: "No tienes contrato escrito",
  beneficiary: "No sabes quién recibe el dinero",
  pressure: "Te meten prisa para pagar",
};
const pendingLabels: Record<string, string> = {
  advance: "El pago por adelantado",
  no_contract: "El contrato escrito",
  beneficiary: "Quién recibe el dinero",
  pressure: "La prisa para pagar",
  no_employer: "La empresa",
  no_visit: "La vivienda",
  authorization: "Quién te lo ofrece",
};
export function BeforePaying() {
  const route = useLocation(),
    navigate = useNavigate(),
    params = new URLSearchParams(route.search),
    offered = params.get("oferta") || "";
  const { catalog, answers, setAnswers, setTransfer } = useProtege();
  const [raw, setRaw] = useState<Record<string, Answer>>({}),
    [chosen, setChosen] = useState<Answer | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    locked = useRef(false);
  const category = offered as Service,
    questions = checkQuestions(category, catalog),
    index = Math.min(
      Math.max(Number(params.get("pregunta")) || 0, 0),
      Math.max(0, questions.length - 1),
    );
  const done = params.get("resultado") === "1";
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    locked.current = false;
    setChosen(null);
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>(".check-screen h1")
      ?.focus({ preventScroll: true });
  }, [index, done]);
  const query = (i: number, result = false) => {
    const q = new URLSearchParams(route.search);
    q.set("oferta", category);
    q.set("pregunta", String(i));
    if (result) q.set("resultado", "1");
    else q.delete("resultado");
    return "/comprobar?" + q;
  };
  function answer(value: Answer) {
    if (locked.current) return;
    locked.current = true;
    setChosen(value);
    const id = questions[index].id;
    setRaw((r) => ({ ...r, [id]: value }));
    setAnswers({ ...answers, [id]: ruleAnswer(id, value) });
    timer.current = setTimeout(
      () =>
        navigate(
          query(
            Math.min(index + 1, questions.length - 1),
            index === questions.length - 1,
          ),
        ),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150,
    );
  }
  if (!VALID.includes(offered))
    return (
      <Navigate to={"/" + (params.has("demo") ? "?demo=1" : "")} replace />
    );
  if (!questions.length)
    return (
      <div className="container page compact-page">
        <PageHeader title="Comprobar" />
        <h1>Comprobar</h1>
        <Notice>Consulta las fuentes oficiales.</Notice>
        <PLink to="/verificar">Verificar quién lo ofrece</PLink>
      </div>
    );
  const applicable = questions.map((q) => ({
    ...catalog.questions.find((x) => x.id === q.id)!,
    question: q.title,
  }));
  const result = assessRisk(category, answers, catalog.rules, applicable),
    red = result.attention,
    orange = !red && result.pending.length > 0;
  const transfer = () =>
    setTransfer({
      ...blankExperience(),
      service_type: category,
      signals: result.detected.map((r) => r.question_id),
    });
  return (
    <div
      className={`container check-screen ${done ? "check-result" : "single-question"}`}
    >
      {done ? (
        <>
          <div
            className={`result-banner ${red ? "danger" : orange ? "warning" : "ok"}`}
          >
            <PageHeader
              title="Resultado"
              back={() => navigate(query(questions.length - 1))}
              closeTo="/"
            />
            <ColorIcon
              name={red ? "alto" : orange ? "medio" : "ok"}
              size={64}
            />
            <h1 tabIndex={-1}>
              {red
                ? "Hay señales de riesgo"
                : orange
                  ? "Falta comprobar"
                  : "No vemos señales de riesgo"}
            </h1>
            <p>
              {red
                ? answers.advance === "yes"
                  ? "No es normal que te pidan dinero por adelantado."
                  : "No pagues todavía."
                : orange
                  ? "Infórmate antes de decidir."
                  : "Aun así, contrasta la información."}
            </p>
          </div>
          <div className="result-content">
            {result.detected.length > 0 && (
              <section>
                <h2>Por qué</h2>
                <ul className="result-list">
                  {result.detected.map((r) => (
                    <li key={r.id}>
                      <ColorIcon name="alto" size={22} />
                      <span>{reasons[r.question_id] || r.explanation}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {result.pending.length > 0 && (
              <section>
                <h2>Te falta comprobar</h2>
                <ul className="result-list">
                  {result.pending.map((q) => (
                    <li key={q.id}>
                      <ColorIcon name="duda" size={22} />
                      <span>{pendingLabels[q.id] || q.question}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {!red && !orange && (
              <section>
                <h2>Antes de decidir</h2>
                <ul className="result-list">
                  {[
                    "Pide el contrato por escrito",
                    "Contrasta los datos en webs oficiales",
                    "No pagues nada por adelantado",
                  ].map((t) => (
                    <li key={t}>
                      <Check size={22} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <PLink
              className="button primary"
              to="/verificar/mensaje"
              onClick={transfer}
            >
              Pedir los datos por escrito
            </PLink>
            <PLink className="text-link" to="/verificar" onClick={transfer}>
              Verificar quién lo ofrece
            </PLink>
            <InformationNotice />
          </div>
        </>
      ) : (
        <>
          <StepHeader
            tool="Comprobar"
            step={index}
            total={questions.length}
            title=""
            exit="/"
            back={() => (index ? navigate(-1) : navigate("/" + route.search))}
          />
          <div className="question-main">
            <ColorIcon name={questions[index].icon} size={128} />
            <h1 tabIndex={-1}>{questions[index].title}</h1>
          </div>
          <div
            className="single-answers"
            role="group"
            aria-label={questions[index].title}
          >
            {(
              [
                ["yes", "Sí"],
                ["no", "No"],
                ["unknown", "No lo sé"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`answer-button ${value === "unknown" ? "answer-unknown" : ""} ${chosen === value || (!chosen && raw[questions[index].id] === value) ? "selected" : ""}`}
                aria-pressed={
                  chosen ? chosen === value : raw[questions[index].id] === value
                }
                onClick={() => answer(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
export function SourceLink({ id }: { id: string }) {
  const { catalog } = useProtege();
  const source = catalog.sources.find((s) => s.id === id && s.active);
  return source ? (
    <a href={source.url} target="_blank" rel="noreferrer">
      {source.name}
    </a>
  ) : (
    <PLink to="/fuentes">Webs oficiales</PLink>
  );
}
export function Verify({ questionsOnly = false }: { questionsOnly?: boolean }) {
  const { catalog } = useProtege(),
    [selected, setSelected] = useState(["who", "what", "pay"]),
    [copied, setCopied] = useState(false);
  const choices = [
    [
      "who",
      "Quién es",
      "El nombre legal de la empresa, su dirección y su número de registro.",
    ],
    [
      "what",
      "Qué incluye",
      "Los servicios del contrato, el precio y los plazos.",
    ],
    [
      "pay",
      "Quién cobra",
      "El titular de la cuenta a la que tendría que pagar.",
    ],
    ["refund", "Devolución", "Las condiciones de devolución por escrito."],
    [
      "permit",
      "Permisos",
      "Las autorizaciones y el registro donde puedo comprobarlas.",
    ],
  ];
  const message =
    "Hola. Antes de decidir, necesito por escrito:\n\n" +
    choices
      .filter(([id]) => selected.includes(id))
      .map(([, , text]) => "• " + text)
      .join("\n") +
    "\n\nGracias.";
  if (questionsOnly)
    return (
      <div className="container page compact-page">
        <PageHeader title="Pide los datos" to="/verificar" />
        <h1>Pide los datos</h1>
        <div className="chips">
          {choices.map(([id, label]) => (
            <button
              key={id}
              className={`chip ${selected.includes(id) ? "selected" : ""}`}
              aria-pressed={selected.includes(id)}
              onClick={() =>
                setSelected((v) =>
                  v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
                )
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="panel plain-text">{message}</div>
        <div className="question-actions">
          <CopyButton
            text={message}
            primary
            label="Copiar mensaje"
            feedback="Pégalo en WhatsApp o en un correo."
          />
        </div>
      </div>
    );
  return (
    <div className="container page compact-page">
      <h1>Verificar</h1>
      <div className="large-rows">
        {[
          ["zefix", "¿Existe la empresa?", "Búscala en Zefix"],
          ["seco", "¿Es una agencia autorizada?", "Búscala en el SECO"],
          ["sem", "¿Qué permiso necesito?", "Míralo en el SEM"],
        ].map(([id, title, sub]) => {
          const source = catalog.sources.find((s) => s.id === id && s.active);
          return source ? (
            <a
              className="large-row"
              href={source.url}
              target="_blank"
              rel="noreferrer"
              key={id}
            >
              <ColorIcon name={id} size={54} />
              <span>
                <b>{title}</b>
                <small>{sub}</small>
              </span>
              <ArrowUpRight size={22} />
            </a>
          ) : null;
        })}
        <PLink to="/verificar/mensaje" className="large-row">
          <ColorIcon name="chat" size={54} />
          <span>
            <b>Pedir los datos</b>
            <small>Mensaje listo para copiar</small>
          </span>
          <ArrowUpRight size={20} />
        </PLink>
      </div>
      <PLink className="text-link" to="/fuentes">
        Más webs oficiales
      </PLink>
    </div>
  );
}
export function Radar() {
  const { demo, demoRows, catalog } = useProtege(),
    [service, setService] = useState<Service>("combinado"),
    [result, setResult] = useState<RadarResult | null>(null),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(null);
    setError("");
    if (demo) {
      setResult(aggregateCases(demoRows, service, catalog.settings));
      return;
    }
    supabase
      .rpc("protege_cases", { p_service_type: service })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          if (!["PGRST202", "42883"].includes(error.code))
            setError("No se pudo conectar. Inténtalo de nuevo.");
          setResult({ available: false });
        } else setResult(data || { available: false });
      });
    return () => {
      active = false;
    };
  }, [service, demo, catalog.settings, demoRows, retry]);
  const summary = caseSummary(result?.outcomes),
    labels = [
      ["completo", "Recibieron todo"],
      ["parcial", "Recibieron una parte"],
      ["no_recibido", "No recibieron nada"],
    ];
  return (
    <div className="container page compact-page cases-page">
      <h1>Casos parecidos</h1>
      <div className="chips" role="group" aria-label="Tipo de oferta">
        {(
          [
            ["empleo", "Trabajo"],
            ["vivienda", "Vivienda"],
            ["combinado", "Ambos"],
          ] as const
        ).map(([id, text]) => (
          <button
            className={`chip ${service === id ? "selected" : ""}`}
            key={id}
            aria-pressed={service === id}
            onClick={() => setService(id)}
          >
            {text}
          </button>
        ))}
      </div>
      {result === null ? (
        <div className="panel skeleton" role="status">
          Cargando casos…
        </div>
      ) : result.available ? (
        <>
          <section className="panel cases-card">
            {summary && (
              <>
                <h2>
                  <span>
                    Unas {summary.none} de {summary.total}
                  </span>{" "}
                  personas no recibieron nada
                </h2>
                <div className="outcome-bar" aria-hidden="true">
                  {[summary.complete, summary.partial, summary.none].map(
                    (count, i) => (
                      <span
                        key={i}
                        style={{ width: `${(count / summary.total) * 100}%` }}
                      />
                    ),
                  )}
                </div>
              </>
            )}
            <ul className="case-rows">
              {labels.map(([id, label]) => {
                const row = result.outcomes?.find((r) => r.label === id);
                return row && row.count !== null ? (
                  <li key={id} data-outcome={id}>
                    <span>{label}</span>
                    <b>{row.count}</b>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
          {demo && (
            <span className="fictitious">Datos ficticios del prototipo</span>
          )}
        </>
      ) : (
        <section className="panel empty-state">
          <ColorIcon name="cuenta" size={72} />
          <h2>Aún hay pocos casos</h2>
          <p>
            Los mostraremos cuando haya suficientes, para que nadie se pueda
            reconocer.
          </p>
        </section>
      )}
      {error && (
        <Notice danger>
          {error}
          <button className="text-link" onClick={() => setRetry((x) => x + 1)}>
            Reintentar
          </button>
        </Notice>
      )}
      <PLink className="button secondary" to="/contar">
        Contar mi caso
      </PLink>
      <InformationNotice short />
    </div>
  );
}
