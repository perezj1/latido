import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, Printer, Trash2, Plus, Mail, Copy } from "lucide-react";
import { useProtege } from "./state.tsx";
import { ColorIcon, StepHeader, PageHeader, Segment, Note } from "./design.tsx";
import { PLink, Notice, CopyButton } from "./ui.tsx";
import { routeAuthorities } from "./content.ts";
import {
  documentModel,
  createPdf,
  modelText,
  paymentTotals,
  parseCents,
  validateFiles,
  type Payment,
  type CaseDraft,
  type Language,
} from "./documents.ts";
import fontUrl from "./assets/NotoSans-Regular.ttf?url";
const titles = [
  "¿Qué pagaste?",
  "¿Qué recibiste?",
  "¿Cuánto pagaste?",
  "¿A quién pagaste?",
  "¿Qué pruebas tienes?",
  "¿Quién eres?",
];
const documents = [
  ["bank", "Carta", "Para el banco", "banco"],
  ["facts", "Relación de hechos", "Para la policía", "documento"],
  ["refund", "Petición de devolución", "Para quien te cobró", "recibo"],
  ["evidence", "Lista de pruebas", "Para acompañar a los demás", "expediente"],
];
export function PaidStart() {
  return (
    <div className="container page compact-page paid-start">
      <PageHeader title="Haz esto ahora" />
      <h1>Haz esto ahora</h1>
      <div className="paid-stages">
        {[
          [
            "1",
            "Llama a tu banco",
            "A veces pueden frenar el pago.",
            "/ya-he-pagado/banco",
          ],
          [
            "2",
            "Prepara tus documentos",
            "En español y en alemán",
            "/ya-he-pagado/documentos",
          ],
          ["3", "Denuncia", "Dónde ir en tu cantón", "/ya-he-pagado/denunciar"],
        ].map(([n, title, text, to]) => (
          <section
            key={n}
            className={`panel paid-stage ${n === "1" ? "urgent" : ""}`}
          >
            <b className="step-number">{n}</b>
            <div>
              <h2>{title}</h2>
              <p>{text}</p>
              <PLink
                className={n === "1" ? "button primary" : "text-link"}
                to={to}
              >
                {n === "1" ? "Qué decir" : title}
              </PLink>
            </div>
          </section>
        ))}
      </div>
      <Note privacy>Todo se queda en tu móvil.</Note>
    </div>
  );
}
export function BankHelp() {
  return (
    <div className="container page compact-page">
      <PageHeader title="Dile esto a tu banco" to="/ya-he-pagado" />
      <h1>Dile esto a tu banco</h1>
      <blockquote className="panel bank-phrase">
        «Creo que he sido víctima de un fraude. Quiero reclamar este pago y
        bloquear mi tarjeta.»
      </blockquote>
      <p>
        Usa el número de tu tarjeta.
        <br />
        Apunta el número de caso.
      </p>
      <PLink className="button primary" to="/ya-he-pagado/documentos">
        Ya he llamado
      </PLink>
    </div>
  );
}
function DocumentPreview({
  model,
  language,
  active,
}: {
  model: ReturnType<typeof documentModel>;
  language: Language;
  active: boolean;
}) {
  return (
    <div
      className={`document-preview print-document ${active ? "preview-active" : ""}`}
      lang={language}
      data-testid="document-preview"
    >
      <span>Protege de latido.ch · {language.toUpperCase()}</span>
      <h2>{model.title}</h2>
      {model.sections.map((s, i) => (
        <section key={i}>
          <h3>{s.heading}</h3>
          {s.paragraphs.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
        </section>
      ))}
      <small>{model.footer}</small>
    </div>
  );
}
const CANTONS = [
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
];

export default function Generator() {
  const { draft, setDraft, clearDraft, catalog } = useProtege(),
    route = useLocation(),
    navigate = useNavigate(),
    query = new URLSearchParams(route.search);
  const step = Math.min(5, Math.max(0, Number(query.get("paso")) || 0)),
    view = route.pathname.endsWith("/denunciar")
      ? "where"
      : query.get("vista") || "steps";
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [includeFiles, setIncludeFiles] = useState(false),
    [mail, setMail] = useState(false),
    [confirmation, setConfirmation] = useState("");
  const inputRef = useRef<HTMLInputElement>(null),
    closeRef = useRef<HTMLButtonElement>(null),
    opener = useRef<HTMLElement | null>(null);
  const emptyPayment = useRef<Payment>({
    id: crypto.randomUUID(),
    amount: "",
    recovered: "",
    date: "",
    currency: "EUR",
    method: "transferencia",
    reference: "",
  });
  const payment = draft.payments[0] || emptyPayment.current;
  const authorities = routeAuthorities(catalog, {
    country: draft.country,
    place_country: draft.place_country,
    service: draft.service,
    incident: draft.incident,
    canton: draft.canton,
    language: draft.language,
  });
  const destination = (category: string, fallback: string) => {
    const candidates = authorities.filter((a) => a.category === category);
    const authority =
      candidates.find((a) => draft.canton && a.canton === draft.canton) ||
      candidates.find((a) => !a.canton);
    return authority?.form_url || authority?.website || fallback;
  };
  const update = <K extends keyof CaseDraft>(key: K, value: CaseDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const target = (v: string, s = step) => {
    const q = new URLSearchParams(route.search);
    q.set("vista", v);
    q.set("paso", String(s));
    return "/ya-he-pagado/documentos?" + q;
  };
  const go = (v: string, s = step) => {
    setError("");
    navigate(target(v, s));
  };
  useEffect(() => {
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>(".generator-page h1")
      ?.focus({ preventScroll: true });
  }, [step, view]);
  useEffect(() => {
    if (!confirmation) return;
    const t = setTimeout(() => setConfirmation(""), 4000);
    return () => clearTimeout(t);
  }, [confirmation]);
  const hasData = !!(
    draft.person ||
    draft.address ||
    draft.email ||
    draft.other_party ||
    draft.other_contact ||
    draft.payments.length ||
    draft.evidence.length ||
    draft.free_es ||
    draft.free_de
  );
  const leave = () =>
    !hasData ||
    window.confirm(
      "¿Salir? Los datos no se guardan. Descarga tus documentos antes de cerrar.",
    );
  function pay<K extends keyof Payment>(key: K, value: Payment[K]) {
    const p = { ...payment, [key]: value };
    emptyPayment.current = p;
    update("payments", [p, ...draft.payments.slice(1)]);
  }
  function contact(label: string) {
    return (
      draft.other_contact
        .split("\n")
        .find((l) => l.startsWith(label + ": "))
        ?.slice(label.length + 2) || ""
    );
  }
  function setContact(label: string, value: string) {
    const lines = draft.other_contact
      .split("\n")
      .filter((l) => l && !l.startsWith(label + ": "));
    if (value) lines.push(label + ": " + value);
    if (lines.join("\n").length > 600) {
      setError("Usa un máximo de 600 caracteres para los datos de contacto.");
      return;
    }
    update("other_contact", lines.join("\n"));
  }
  function promised() {
    return (
      draft.free_es
        .split("\n")
        .find((line) => line.startsWith("Promesa: "))
        ?.slice(9) || ""
    );
  }
  function narrative() {
    return draft.free_es
      .split("\n")
      .filter((line) => !line.startsWith("Promesa: "))
      .join("\n");
  }
  function setNarrative(text: string, promise = promised()) {
    update(
      "free_es",
      [text, promise ? "Promesa: " + promise : ""].filter(Boolean).join("\n"),
    );
  }
  function next() {
    setError("");
    try {
      if (step === 2) {
        if (payment.amount) {
          parseCents(payment.amount);
          paymentTotals(draft.payments.length ? draft.payments : [payment]);
        } else if (draft.payments.length)
          update(
            "payments",
            draft.payments.filter((p) => p.amount),
          );
      }
      if (step === 5 && draft.document === "complete")
        update("document", "facts");
      go(step === 5 ? "docs" : "steps", Math.min(step + 1, 5));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const template =
    catalog.templates.find((t) => t.id === draft.document && t.active) ||
    catalog.templates[0];
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
  }).format(new Date());
  let model: ReturnType<typeof documentModel> | null = null;
  try {
    if (template) model = documentModel(draft, template, draft.language, today);
  } catch {}
  async function download(language: Language, all = false) {
    setError("");
    setBusy(true);
    try {
      const t = all
        ? catalog.templates.find((t) => t.id === "complete" && t.active) ||
          template
        : template;
      const font = new Uint8Array(
        await (await fetch(fontUrl, { cache: "force-cache" })).arrayBuffer(),
      );
      const bytes = await createPdf(
        documentModel(draft, t, language, today),
        font,
        includeFiles ? draft.evidence : [],
      );
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `protege-${t.id}-${language}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setConfirmation("PDF preparado. Revisa tus descargas.");
    } catch {
      setError(
        "No se pudo preparar el PDF. Comprueba los importes o conserva los anexos por separado.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (view !== "preview") return;
    opener.current = document.activeElement as HTMLElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") go("docs");
      if (e.key === "Tab") {
        const items = [
          ...document.querySelectorAll<HTMLElement>(
            ".document-modal button:not(:disabled),.document-modal a[href],.document-modal input:not(:disabled)",
          ),
        ];
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener.current?.focus();
    };
  }, [view]);
  const countries = (
    <label>
      País donde vives
      <select
        value={draft.country}
        onChange={(e) =>
          update("country", e.target.value as CaseDraft["country"])
        }
      >
        <option value="CH">Suiza</option>
        <option value="ES">España</option>
        <option value="otro">Otro país</option>
      </select>
    </label>
  );
  const option = (
    text: string,
    items: [string, string][],
    choose: (v: string) => void,
  ) => (
    <div className="option-list" role="group" aria-label={text}>
      {items.map(([id, label]) => (
        <button
          className="answer-button"
          key={id}
          onClick={() => {
            choose(id);
            next();
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
  if (view === "where")
    return (
      <div className="container page compact-page generator-page">
        <PageHeader title="Dónde denunciar" to="/ya-he-pagado" />
        <h1>Dónde denunciar</h1>
        <label className="field-label">
          Tu cantón
          <select
            value={draft.canton}
            onChange={(e) => update("canton", e.target.value)}
          >
            <option value="">Otro cantón</option>
            {CANTONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
            <option value="fuera">No vivo en Suiza</option>
          </select>
        </label>
        <div className="authority-list">
          {[
            [
              "policia",
              "Policía",
              "Para que investiguen",
              "Lleva la relación de hechos, las pruebas y tu documento. Puedes pedir un intérprete.",
              destination("penal", "https://www.suisse-epolice.ch/"),
              "Suisse ePolice",
              "facts",
            ],
            [
              "ciber",
              "Fraude en internet",
              "Para avisar, no es una denuncia",
              "Rellena el formulario de la Oficina Federal de Ciberseguridad.",
              destination(
                "incidente_digital",
                catalog.sources.find((s) => s.id === "bacs")?.url ||
                  "https://www.bacs.admin.ch/",
              ),
              "Abrir el formulario",
              "digital",
            ],
            [
              "maletin",
              "Oficina de trabajo",
              "Si te cobró una agencia",
              "Busca la de tu cantón y cuenta qué pasó.",
              destination("administrativa", "https://www.arbeit.swiss/"),
              "arbeit.swiss",
              "labour",
            ],
            [
              "consulado",
              "Tu consulado",
              "Si diste tus documentos",
              "Pide cita y lleva copias, no los originales.",
              destination(
                "consular",
                catalog.sources.find((s) => s.id === "consulates")?.url ||
                  "https://www.eda.admin.ch/",
              ),
              "Buscar consulado",
              "",
            ],
          ].map(([icon, title, sub, text, url, label, doc], i) => (
            <details className="panel authority" key={title} open={i === 0}>
              <summary>
                <ColorIcon name={icon} size={48} />
                <span>
                  <b>{title}</b>
                  <small>{sub}</small>
                </span>
              </summary>
              <p>{text}</p>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                {icon === "policia" || icon === "maletin"
                  ? new URL(url).hostname.replace(/^www\./, "")
                  : label}
              </a>
              {doc && (
                <button
                  className="text-link"
                  onClick={() => {
                    update("document", doc);
                    go("preview");
                  }}
                >
                  Preparar{" "}
                  {doc === "digital"
                    ? "aviso de fraude en internet"
                    : doc === "labour"
                      ? "aviso a la autoridad laboral"
                      : "relación de hechos"}
                </button>
              )}
            </details>
          ))}
        </div>
        <PLink className="button secondary" to="/contar">
          Contar mi caso
        </PLink>
        <p>Es anónimo y ayuda a otras personas.</p>
      </div>
    );
  return (
    <div className="container page compact-page generator-page">
      {confirmation && (
        <div role="status" className="status-toast">
          {confirmation}
        </div>
      )}
      {view === "steps" ? (
        <>
          <StepHeader
            tool="Ya he pagado"
            title=""
            step={step}
            total={6}
            exit="/ya-he-pagado"
            beforeExit={leave}
            back={step ? () => go("steps", step - 1) : undefined}
          />
          <h1 tabIndex={-1}>{titles[step]}</h1>
          {step === 0 &&
            option(
              titles[step],
              [
                ["empleo", "Trabajo"],
                ["vivienda", "Vivienda"],
                ["combinado", "Trabajo y vivienda"],
                ["otros", "Otra cosa"],
              ],
              (v) => update("service", v as CaseDraft["service"]),
            )}
          {step === 1 &&
            option(
              titles[step],
              [
                ["no_recibido", "Nada"],
                ["parcial", "Una parte"],
                ["pendiente", "Algo distinto"],
              ],
              (v) => update("outcome", v as CaseDraft["outcome"]),
            )}
          {step === 2 && (
            <div className="report-form">
              <Segment
                label="Moneda"
                value={payment.currency}
                options={[
                  ["EUR", "EUR"],
                  ["CHF", "CHF"],
                ]}
                onChange={(v) => pay("currency", v as "EUR" | "CHF")}
              />
              <label>
                Importe
                <input
                  aria-label="Importe pagado"
                  className="amount-input"
                  inputMode="decimal"
                  value={payment.amount}
                  onChange={(e) => pay("amount", e.target.value)}
                  maxLength={12}
                />
              </label>
              <label>
                ¿Cuándo?
                <input
                  type="date"
                  value={payment.date}
                  onChange={(e) => pay("date", e.target.value)}
                />
              </label>
              <label>
                ¿Cómo?
                <select
                  value={payment.method}
                  onChange={(e) =>
                    pay("method", e.target.value as Payment["method"])
                  }
                >
                  <option value="transferencia">Transferencia</option>
                  <option value="tarjeta">Tarjeta</option>
                  <option value="efectivo">Efectivo</option>
                  <option value="otro">Otra forma</option>
                </select>
              </label>
            </div>
          )}
          {step === 3 && (
            <div className="report-form">
              <p>Escribe solo lo que sepas.</p>
              <label>
                Persona o empresa
                <input
                  maxLength={200}
                  value={draft.other_party}
                  onChange={(e) => update("other_party", e.target.value)}
                />
              </label>
              <label>
                Cuenta o IBAN
                <input
                  maxLength={100}
                  value={contact("IBAN o número de cuenta")}
                  onChange={(e) =>
                    setContact("IBAN o número de cuenta", e.target.value)
                  }
                />
              </label>
              <label>
                Teléfono, web o perfil
                <input
                  maxLength={200}
                  value={contact("Teléfono")}
                  onChange={(e) => setContact("Teléfono", e.target.value)}
                />
              </label>
            </div>
          )}
          {step === 4 && (
            <>
              <p>Chats, recibos, el anuncio…</p>
              <input
                className="sr-only"
                aria-label="Archivos de prueba"
                ref={inputRef}
                type="file"
                multiple
                accept="application/pdf,image/jpeg,image/png,image/webp,text/plain"
                onChange={(e) => {
                  try {
                    const files = [
                      ...draft.evidence.map((x) => x.file),
                      ...Array.from(e.target.files || []),
                    ];
                    update("evidence", validateFiles(files));
                    setError("");
                  } catch (err) {
                    setError((err as Error).message);
                  }
                  e.target.value = "";
                }}
              />
              <button
                className="button secondary"
                onClick={() => inputRef.current?.click()}
              >
                <Plus size={20} />
                Añadir archivos
              </button>
              <ul className="evidence-list">
                {draft.evidence.map((f) => (
                  <li className="panel file-item" key={f.id}>
                    <span>{f.file.name}</span>
                    <button
                      className="icon-button"
                      aria-label={`Quitar ${f.file.name}`}
                      onClick={() =>
                        update(
                          "evidence",
                          draft.evidence.filter((x) => x.id !== f.id),
                        )
                      }
                    >
                      <Trash2 size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              <Note privacy>No salen de tu móvil.</Note>
            </>
          )}
          {step === 5 && (
            <div className="report-form">
              <p>Para firmar tus documentos.</p>
              <label>
                Nombre y apellidos
                <input
                  maxLength={200}
                  value={draft.person}
                  onChange={(e) => update("person", e.target.value)}
                />
              </label>
              <label>
                Dirección
                <input
                  maxLength={300}
                  value={draft.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </label>
              {countries}
              <Note privacy>No sale de tu móvil.</Note>
            </div>
          )}
          {step > 1 && (
            <div className="question-actions">
              <button className="button primary" onClick={next}>
                {step === 5 ? "Crear documentos" : "Siguiente"}
              </button>
            </div>
          )}
        </>
      ) : view === "details" ? (
        <>
          <PageHeader title="Más detalles" back={() => go("docs")} />
          <h1>Más detalles</h1>
          <p>Todo es opcional.</p>
          <div className="report-form">
            <label>
              Cuéntalo con tus palabras
              <textarea
                rows={5}
                maxLength={12000}
                value={narrative()}
                onChange={(e) => setNarrative(e.target.value)}
              />
            </label>
            <label>
              ¿Qué te prometieron?
              <input
                maxLength={200}
                value={promised()}
                onChange={(e) => setNarrative(narrative(), e.target.value)}
              />
            </label>
            <label>
              ¿Cuándo lo acordasteis?
              <input
                type="date"
                value={draft.contract_date}
                onChange={(e) => update("contract_date", e.target.value)}
              />
            </label>
            <label>
              ¿Cuánto te han devuelto?
              <input
                inputMode="decimal"
                value={payment.recovered}
                onChange={(e) => pay("recovered", e.target.value)}
              />
            </label>
            <label>
              Tu correo
              <input
                type="email"
                maxLength={254}
                value={draft.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </label>
            <details>
              <summary>Otros detalles</summary>
              <label>
                Traducción manual al alemán
                <textarea
                  maxLength={12000}
                  value={draft.free_de}
                  onChange={(e) => update("free_de", e.target.value)}
                />
              </label>
              <label>
                Fecha prometida
                <input
                  type="date"
                  value={draft.promised_date}
                  onChange={(e) => update("promised_date", e.target.value)}
                />
              </label>
              <label>
                Contacto adicional
                <textarea
                  maxLength={600}
                  value={draft.other_contact}
                  onChange={(e) => update("other_contact", e.target.value)}
                />
              </label>
              <label>
                País relacionado con los hechos
                <select
                  value={draft.place_country}
                  onChange={(e) =>
                    update(
                      "place_country",
                      e.target.value as CaseDraft["place_country"],
                    )
                  }
                >
                  <option value="CH">Suiza</option>
                  <option value="ES">España</option>
                  <option value="otro">Otro país</option>
                </select>
              </label>
              <label>
                Reclamación previa
                <select
                  value={draft.claims}
                  onChange={(e) =>
                    update("claims", e.target.value as CaseDraft["claims"])
                  }
                >
                  <option value="ninguna">No he reclamado</option>
                  <option value="solicitada">
                    He solicitado la devolución
                  </option>
                  <option value="respuesta">He recibido una respuesta</option>
                  <option value="sin_respuesta">
                    No he recibido respuesta
                  </option>
                </select>
              </label>
              <label>
                Fecha de reclamación
                <input
                  type="date"
                  value={draft.claim_date}
                  onChange={(e) => update("claim_date", e.target.value)}
                />
              </label>
              <label>
                Devolución
                <select
                  value={draft.refund}
                  onChange={(e) =>
                    update("refund", e.target.value as CaseDraft["refund"])
                  }
                >
                  <option value="no_solicitada">No solicitada</option>
                  <option value="ninguna">Sin devolución</option>
                  <option value="parcial">Parcial</option>
                  <option value="completa">Completa</option>
                  <option value="pendiente">Pendiente</option>
                </select>
              </label>
            </details>
            <button
              className="button primary"
              onClick={() => {
                try {
                  paymentTotals(draft.payments.filter((p) => p.amount));
                  if (payment.amount)
                    update(
                      "payments",
                      draft.payments.filter((p) => p.amount),
                    );
                  else update("payments", []);
                  go("docs");
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              Guardar
            </button>
          </div>
        </>
      ) : view === "preview" && model ? (
        <div
          className="document-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-title"
        >
          <div className="document-modal-header">
            <h1 id="preview-title">{model.title}</h1>
            <button
              className="icon-button"
              ref={closeRef}
              aria-label="Cerrar vista previa"
              onClick={() => go("docs")}
            >
              ×
            </button>
          </div>
          <Segment
            label="Idioma del documento"
            value={draft.language}
            options={[
              ["es", "Español"],
              ["de", "Deutsch"],
            ]}
            onChange={(v) => update("language", v as Language)}
          />
          <div className="document-columns">
            {(["es", "de"] as const).map((language) => (
              <DocumentPreview
                key={language}
                active={draft.language === language}
                language={language}
                model={documentModel(draft, template, language, today)}
              />
            ))}
          </div>
          <div className="download-actions">
            <button
              className="button primary"
              disabled={busy}
              onClick={() => download(draft.language)}
            >
              <Download size={20} />
              {draft.language === "de"
                ? "Descargar en alemán"
                : "Descargar en español"}
            </button>
            <button className="text-link" onClick={() => window.print()}>
              <Printer size={18} />
              Imprimir
            </button>
            <CopyButton text={modelText(model)} label="Copiar" />
            <button className="text-link" onClick={() => setMail(!mail)}>
              <Mail size={18} />
              Correo
            </button>
          </div>
          {mail && (
            <Note>
              El correo no adjunta el PDF. Descárgalo y añádelo tú.
              <a
                href={`mailto:?subject=${encodeURIComponent(model.title)}&body=${encodeURIComponent(modelText(model))}`}
              >
                Abrir mi correo
              </a>
            </Note>
          )}
          {draft.evidence.length > 0 && (
            <label className="check-option">
              <input
                type="checkbox"
                checked={includeFiles}
                onChange={(e) => setIncludeFiles(e.target.checked)}
              />
              Unir copias de las pruebas al PDF
            </label>
          )}
          <Note>No es un formulario oficial. Revísalo antes de usarlo.</Note>
        </div>
      ) : (
        <>
          <PageHeader title="Tus documentos están listos" to="/ya-he-pagado" />
          <div className="documents-layout">
            <aside>
              <h1>Tus documentos están listos</h1>
              <p>Descárgalos ahora: no los guardamos.</p>
              <div className="large-rows">
                {documents.map(([id, title, text, icon]) => (
                  <button
                    className={`large-row ${draft.document === id ? "selected" : ""}`}
                    key={id}
                    onClick={() => {
                      update("document", id);
                      go("preview");
                    }}
                  >
                    <ColorIcon name={icon} size={54} />
                    <span>
                      <b>{title}</b>
                      <small>{text}</small>
                    </span>
                  </button>
                ))}
              </div>
              <button className="text-link" onClick={() => go("details")}>
                Añadir más detalles
              </button>
              <button
                className="button primary full-width"
                disabled={busy}
                onClick={() => download(draft.language, true)}
              >
                <Download size={20} />
                Descargar todo
              </button>
              <PLink className="text-link" to="/ya-he-pagado/denunciar">
                Dónde denunciar
              </PLink>
            </aside>
            <div
              className="desktop-document-previews"
              aria-label="Documentos en español y alemán"
            >
              {model &&
                (["es", "de"] as const).map((language) => (
                  <DocumentPreview
                    key={language}
                    active={draft.language === language}
                    language={language}
                    model={documentModel(draft, template, language, today)}
                  />
                ))}
            </div>
          </div>
        </>
      )}
      {error && <Notice danger>{error}</Notice>}
      <button
        className="text-link erase-session"
        onClick={() => {
          if (window.confirm("¿Borrar los datos de esta sesión?")) {
            clearDraft();
            emptyPayment.current = {
              ...emptyPayment.current,
              amount: "",
              date: "",
              recovered: "",
            };
            setConfirmation("Datos de la sesión borrados.");
            go("steps", 0);
          }
        }}
      >
        Borrar datos de esta sesión
      </button>
    </div>
  );
}
