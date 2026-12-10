import { useEffect, useRef, useState } from "react";
import {
  Download,
  ArrowRight,
  Smartphone,
  FileText,
  LockKeyhole,
  Plus,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { useProtege } from "./state.tsx";
import {
  SERVICES,
  CHANNELS,
  RANGES,
  OUTCOMES,
  REFUNDS,
  SIGNALS,
  type Service,
} from "./domain.ts";
import {
  documentModel,
  createPdf,
  modelText,
  paymentTotals,
  parseCents,
  statisticFromCase,
  validateFiles,
  type CaseDraft,
  type Payment,
  type Language,
} from "./documents.ts";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ColorIcon,
  Segment,
  StepHeader,
  Note,
  ChoiceField,
} from "./design.tsx";
import { routeAuthorities } from "./content.ts";
import { CopyButton, Notice, PageTitle, PLink, StepActions } from "./ui.tsx";
import fontUrl from "./assets/NotoSans-Regular.ttf?url";
const STEPS = [
  "Qué pasó",
  "Tus datos",
  "Quién te cobró",
  "El pago",
  "Después del pago",
  "Tus pruebas",
  "Tus documentos",
  "Dónde acudir",
];
const shortTitles: Record<string, string> = {
  bank: "Carta al banco",
  facts: "Relación de hechos",
  refund: "Petición de devolución",
  evidence: "Índice de pruebas",
  digital: "Aviso de fraude en internet",
  labour: "Aviso a la autoridad laboral",
  complete: "Todo en un PDF",
};
export function PaidStart() {
  return (
    <div className="container page compact-page paid-start">
      <PageTitle eyebrow="" title="Ya he pagado">
        Qué hacer ahora, paso a paso.
      </PageTitle>
      <section className="bank-alert">
        <ColorIcon name="banco" size={40} />
        <div>
          <h2>¿Pagaste hace menos de 7 días?</h2>
          <p>Llama ya a tu banco: a veces pueden frenar el pago.</p>
          <PLink className="text-link" to="/ya-he-pagado/banco">
            <Smartphone size={16} /> Qué decir al banco
          </PLink>
        </div>
      </section>
      <section className="panel">
        <h2>Te ayudamos en 3 partes</h2>
        <ol className="numbered-list">
          {[
            ["Cuéntanos qué pasó", "Unos 10 minutos"],
            ["Recibe tus documentos", "En español y en alemán"],
            ["Sabrás dónde acudir", "Banco, policía y más"],
          ].map(([title, text]) => (
            <li key={title}>
              <b>{title}</b>
              <small>{text}</small>
            </li>
          ))}
        </ol>
        <PLink to="/ya-he-pagado/pasos" className="button primary">
          Empezar <ArrowRight size={20} />
        </PLink>
      </section>
      <section className="panel paid-private">
        <ColorIcon name="candado" size={44} />
        <div>
          <b>Sin cuenta.</b>
          <p>Todo se queda en este móvil.</p>
        </div>
      </section>
    </div>
  );
}
export function BankHelp() {
  return (
    <div className="container page compact-page">
      <PageTitle eyebrow="" title="Qué decir a tu banco" />
      <ol className="numbered-list bank-instructions">
        <li>
          <b>Llama al número de tu tarjeta o de la app de tu banco.</b>
          <p>Nunca a un número que te hayan enviado.</p>
        </li>
        <li>
          <b>Dile esto:</b>
          <blockquote>
            «Creo que he sido víctima de un fraude. Quiero reclamar este pago y
            bloquear mi tarjeta.»
          </blockquote>
        </li>
        <li>
          <b>Pide un número de caso y apúntalo.</b>
          <p>Lo necesitarás para tus documentos.</p>
        </li>
      </ol>
      <PLink className="button primary" to="/ya-he-pagado/pasos">
        Preparar la carta al banco <ArrowRight size={20} />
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
export default function Generator({
  finished = false,
}: {
  finished?: boolean;
}) {
  const route = useLocation(),
    navigate = useNavigate();
  const { draft, setDraft, clearDraft, catalog, setTransfer } = useProtege(),
    [step, setStep] = useState(() => {
      const p = Number(new URLSearchParams(route.search).get("paso"));
      return Number.isInteger(p) && p >= 0 && p < 8 ? p : 0;
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [confirmation, setConfirmation] = useState(""),
    [includeFiles, setIncludeFiles] = useState(false),
    [mail, setMail] = useState(false),
    [preview, setPreview] = useState(false),
    previewClose = useRef<HTMLButtonElement>(null),
    previewOpener = useRef<HTMLElement | null>(null);
  const wide = matchMedia("(min-width:1024px)").matches;
  useEffect(() => {
    if (!preview) return;
    previewOpener.current = document.activeElement as HTMLElement;
    const previous = document.body.style.overflow;
    if (!wide) document.body.style.overflow = "hidden";
    previewClose.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreview(false);
      if (event.key === "Tab" && !wide) {
        const items = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".document-modal button:not(:disabled), .document-modal a[href], .document-modal input:not(:disabled)",
          ),
        );
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", key);
      previewOpener.current?.focus();
    };
  }, [preview]);
  useEffect(() => {
    if (!confirmation) return;
    const timer = setTimeout(() => setConfirmation(""), 4000);
    return () => clearTimeout(timer);
  }, [confirmation]);
  const update = <K extends keyof CaseDraft>(key: K, value: CaseDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  useEffect(() => {
    document.getElementById("generator-step")?.focus({ preventScroll: true });
  }, [step]);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
  }).format(new Date());
  const template =
    catalog.templates.find((t) => t.id === draft.document && t.active) ||
    catalog.templates[0];
  let model: ReturnType<typeof documentModel> | null = null,
    totals: ReturnType<typeof paymentTotals> | null = null;
  try {
    totals = paymentTotals(draft.payments);
    model = documentModel(draft, template, draft.language, today);
  } catch {
    /* Invalid amounts are shown before leaving the payments step. */
  }
  function next() {
    setError("");
    try {
      if (step === 3 || step === 4) {
        for (const p of draft.payments) parseCents(p.amount);
        paymentTotals(draft.payments);
      }
      if (
        step === 4 &&
        draft.outcome === "no_contrato" &&
        draft.payments.length
      )
        throw new Error(
          "Has indicado pagos. Revisa el resultado o retira los pagos si no contrataste el servicio.",
        );
      if (step === 7) navigate("/ya-he-pagado/fin" + route.search);
      else setStep((s) => s + 1);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function paymentUpdate(id: string, key: keyof Payment, value: string) {
    update(
      "payments",
      draft.payments.map((p) => (p.id === id ? { ...p, [key]: value } : p)),
    );
  }
  function contactValue(label: string) {
    return (
      draft.other_contact
        .split("\n")
        .find((line) => line.startsWith(label + ": "))
        ?.slice(label.length + 2) || ""
    );
  }
  function setContact(label: string, value: string) {
    const lines = draft.other_contact
      .split("\n")
      .filter((line) => line && !line.startsWith(label + ": "));
    if (value) lines.push(label + ": " + value);
    const next = lines.join("\n");
    if (next.length > 600) {
      setError("Usa un máximo de 600 caracteres para los datos de contacto.");
      return;
    }
    update("other_contact", next);
  }
  async function download(language: Language) {
    setError("");
    setBusy(true);
    try {
      const font = new Uint8Array(
          await (await fetch(fontUrl, { cache: "force-cache" })).arrayBuffer(),
        ),
        bytes = await createPdf(
          documentModel(draft, template, language, today),
          font,
          includeFiles ? draft.evidence : [],
        );
      const url = URL.createObjectURL(
          new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
        ),
        a = document.createElement("a");
      a.href = url;
      a.download = `latido-protege-${template.id}-${language}.pdf`;
      a.click();
      setConfirmation("PDF preparado. Revisa tus descargas.");
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(
        "No se pudo preparar el PDF. Comprueba los importes. Si un anexo PDF está cifrado o es incompatible, desactiva la unión de archivos y conserva el índice y los originales por separado.",
      );
    } finally {
      setBusy(false);
    }
  }
  const authorities = routeAuthorities(catalog, {
    country: draft.country,
    place_country: draft.place_country,
    service: draft.service,
    incident: draft.incident,
    canton: draft.canton,
    language: draft.language,
  });
  if (finished)
    return (
      <div className="container page compact-page paid-finish">
        <ColorIcon name="ok" size={64} />
        <PageTitle eyebrow="" title="Ya lo tienes todo">
          Descarga tus documentos antes de cerrar: no los guardamos.
        </PageTitle>
        <PLink className="button primary" to="/ya-he-pagado/pasos?paso=6">
          Ver mis documentos
        </PLink>{" "}
        <div className="voluntary">
          <h2>¿Ayudas a otras personas?</h2>
          <p>
            Suma tu caso a Radar. Es anónimo y lo revisas antes de enviarlo.
          </p>
          <label>
            Moneda para la aportación
            <select
              id="contribution-currency"
              defaultValue={draft.requested_currency}
            >
              <option>CHF</option>
              <option>EUR</option>
            </select>
          </label>
          <PLink
            to="/experiencia"
            className="button secondary"
            onClick={() => {
              const currency = (
                document.getElementById(
                  "contribution-currency",
                ) as HTMLSelectElement
              ).value as "CHF" | "EUR";
              setTransfer(statisticFromCase(draft, currency));
            }}
          >
            Compartir mi caso <Plus size={16} />
          </PLink>
          <PLink to="/fuentes" className="text-link">
            Consultar todas las fuentes
          </PLink>
        </div>
        <PLink className="text-link" to="/">
          Ahora no
        </PLink>
      </div>
    );
  return (
    <div className="container page generator-page step-page">
      {confirmation && (
        <div className="status-toast" role="status">
          {confirmation}
        </div>
      )}
      <div className="wizard-layout">
        <aside className="wizard-steps" aria-label="Pasos del asistente">
          {STEPS.map((label, i) => (
            <button
              key={label}
              disabled={i > step}
              className={i === step ? "current" : i < step ? "complete" : ""}
              onClick={() => setStep(i)}
            >
              <span>{i + 1}</span>
              {label}
            </button>
          ))}
        </aside>
        <section className="panel generator-panel">
          <StepHeader
            tool="Ya he pagado"
            step={step}
            total={STEPS.length}
            title={STEPS[step]}
            back={step ? () => setStep(step - 1) : undefined}
            beforeExit={() => {
              const hasData =
                draft.person ||
                draft.address ||
                draft.email ||
                draft.other_party ||
                draft.other_contact ||
                draft.payments.length ||
                draft.evidence.length ||
                draft.free_es ||
                draft.free_de;
              return (
                !hasData ||
                window.confirm(
                  "¿Salir del asistente? Tus datos se conservan mientras mantengas Protege abierto.",
                )
              );
            }}
          />
          <h1 className="step-heading" id="generator-step" tabIndex={-1}>
            {
              [
                "¿Qué ha pasado?",
                "Tus datos",
                "¿Quién te cobró?",
                "El pago",
                "Después del pago",
                "Tus pruebas",
                "Tus documentos",
                "Dónde acudir",
              ][step]
            }
          </h1>
          {step === 0 && (
            <div className="report-form">
              <ChoiceField
                label="Elige lo que mejor lo describa"
                value={draft.incident}
                options={[
                  ["servicio", "Un problema con el servicio"],
                  ["digital", "Sospecho un fraude en internet"],
                  ["intermediacion", "Un problema con una agencia"],
                ]}
                onChange={(v) => update("incident", v as CaseDraft["incident"])}
              />
              <section className="panel paid-private">
                <ColorIcon name="candado" size={44} />
                <div>
                  <b>Sin cuenta.</b>
                  <p>Todo se queda en este móvil.</p>
                </div>
              </section>
            </div>
          )}
          {step === 0 && (
            <details className="session-options">
              <summary>Otras opciones</summary>{" "}
              <button
                className="text-link"
                onClick={() => {
                  if (
                    window.confirm(
                      "¿Borrar los datos y archivos de esta sesión? Los PDF que ya hayas descargado se conservan en tu dispositivo.",
                    )
                  ) {
                    clearDraft();
                    setStep(0);
                    setError("");
                    setMail(false);
                    setPreview(false);
                  }
                }}
              >
                <Trash2 size={15} />
                Borrar sesión
              </button>
            </details>
          )}
          {step === 1 && (
            <div className="report-form">
              {" "}
              <label>
                País de residencia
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
              <p>Para tus documentos. Los firmas tú.</p>
              <label>
                Tu nombre
                <input
                  autoComplete="off"
                  maxLength={160}
                  value={draft.person}
                  onChange={(e) => update("person", e.target.value)}
                />
              </label>
              <label>
                Dirección para el documento
                <input
                  autoComplete="off"
                  maxLength={250}
                  value={draft.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </label>
              <label>
                Correo de contacto, si quieres incluirlo
                <input
                  type="email"
                  autoComplete="off"
                  maxLength={160}
                  value={draft.email}
                  onChange={(e) => update("email", e.target.value)}
                />
              </label>
            </div>
          )}
          {step === 2 && (
            <div className="report-form">
              <p>Todo es opcional. Escribe lo que sepas.</p>
              <label>
                Nombre de la parte prestadora (opcional)
                <input
                  autoComplete="off"
                  maxLength={200}
                  value={draft.other_party}
                  onChange={(e) => update("other_party", e.target.value)}
                />
              </label>
              <label>
                Teléfono (opcional)
                <input
                  value={contactValue("Teléfono")}
                  maxLength={60}
                  onChange={(e) => setContact("Teléfono", e.target.value)}
                />
              </label>
              <details>
                <summary>Añadir correo, web o redes</summary>
                <div className="report-form">
                  {["Correo", "Web", "Redes"].map((label) => (
                    <label key={label}>
                      {label} (opcional)
                      <input
                        value={contactValue(label)}
                        maxLength={100}
                        onChange={(e) => setContact(label, e.target.value)}
                      />
                    </label>
                  ))}
                  <label>
                    Otros datos de contacto (opcional)
                    <textarea
                      maxLength={600}
                      value={draft.other_contact}
                      onChange={(e) => update("other_contact", e.target.value)}
                    />
                  </label>
                </div>
              </details>
              <h2>¿A qué cuenta pagaste?</h2>
              {["Titular", "IBAN o número de cuenta"].map((label) => (
                <label key={label}>
                  {label} (opcional)
                  <input
                    maxLength={100}
                    value={contactValue(label)}
                    onChange={(e) => setContact(label, e.target.value)}
                  />
                </label>
              ))}
              <Note privacy>
                Solo para tus documentos. Nunca va a Radar ni se publica.
              </Note>
            </div>
          )}
          {step === 3 && (
            <div className="report-form">
              <h2>Servicio acordado</h2>
              <label>
                Servicio acordado
                <select
                  value={draft.service}
                  onChange={(e) => update("service", e.target.value as Service)}
                >
                  {Object.entries(SERVICES).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Canal de contacto
                <select
                  value={draft.channel}
                  onChange={(e) =>
                    update("channel", e.target.value as CaseDraft["channel"])
                  }
                >
                  {Object.entries(CHANNELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form-grid">
                <label>
                  Rango del importe solicitado
                  <select
                    value={draft.requested_range}
                    onChange={(e) =>
                      update(
                        "requested_range",
                        e.target.value as CaseDraft["requested_range"],
                      )
                    }
                  >
                    {Object.entries(RANGES).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Moneda del importe solicitado
                  <select
                    value={draft.requested_currency}
                    onChange={(e) =>
                      update(
                        "requested_currency",
                        e.target.value as "CHF" | "EUR",
                      )
                    }
                  >
                    <option>CHF</option>
                    <option>EUR</option>
                  </select>
                </label>
                <label>
                  Fecha del acuerdo (opcional)
                  <input
                    type="date"
                    value={draft.contract_date}
                    onChange={(e) => update("contract_date", e.target.value)}
                  />
                </label>
                <label>
                  Fecha prevista del servicio (opcional)
                  <input
                    type="date"
                    value={draft.promised_date}
                    onChange={(e) => update("promised_date", e.target.value)}
                  />
                </label>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="report-form">
              <p>
                Añade cada operación por separado. Las monedas nunca se suman
                entre sí.
              </p>
              <h2>Pagos realizados</h2>
              {draft.payments.map((p, i) => (
                <fieldset className="payment-card" key={p.id}>
                  <legend>Pago {i + 1}</legend>
                  <div className="form-grid">
                    <label>
                      Fecha del pago {i + 1}
                      <input
                        type="date"
                        value={p.date}
                        onChange={(e) =>
                          paymentUpdate(p.id, "date", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Moneda del pago {i + 1}
                      <select
                        value={p.currency}
                        onChange={(e) =>
                          paymentUpdate(p.id, "currency", e.target.value)
                        }
                      >
                        <option>CHF</option>
                        <option>EUR</option>
                      </select>
                    </label>
                    <label>
                      Importe del pago {i + 1}
                      <input
                        inputMode="decimal"
                        value={p.amount}
                        onChange={(e) =>
                          paymentUpdate(p.id, "amount", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Recuperado del pago {i + 1}
                      <input
                        inputMode="decimal"
                        value={p.recovered}
                        onChange={(e) =>
                          paymentUpdate(p.id, "recovered", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Medio de pago {i + 1}
                      <select
                        value={p.method}
                        onChange={(e) =>
                          paymentUpdate(p.id, "method", e.target.value)
                        }
                      >
                        <option value="transferencia">Transferencia</option>
                        <option value="tarjeta">Tarjeta</option>
                        <option value="efectivo">Efectivo</option>
                        <option value="otro">Otro</option>
                      </select>
                    </label>
                    <label>
                      Referencia del pago {i + 1} (opcional)
                      <input
                        maxLength={180}
                        value={p.reference}
                        onChange={(e) =>
                          paymentUpdate(p.id, "reference", e.target.value)
                        }
                      />
                    </label>
                  </div>
                  <button
                    className="text-link"
                    onClick={() =>
                      update(
                        "payments",
                        draft.payments.filter((x) => x.id !== p.id),
                      )
                    }
                  >
                    <X size={14} />
                    Retirar este pago
                  </button>
                </fieldset>
              ))}
              <button
                className="button secondary"
                disabled={draft.payments.length >= 20}
                onClick={() =>
                  update("payments", [
                    ...draft.payments,
                    {
                      id: crypto.randomUUID(),
                      date: "",
                      amount: "0",
                      recovered: "0",
                      currency: "CHF",
                      method: "transferencia",
                      reference: "",
                    },
                  ])
                }
              >
                <Plus size={16} />
                Añadir pago
              </button>
              {totals &&
                Object.entries(totals)
                  .filter(([, t]) => t.paid > 0)
                  .map(([currency, t]) => (
                    <Notice key={currency}>
                      {currency}: abonado {(t.paid / 100).toFixed(2)} ·
                      recuperado {(t.recovered / 100).toFixed(2)} · pendiente{" "}
                      {(t.pending / 100).toFixed(2)}
                    </Notice>
                  ))}
            </div>
          )}
          {step === 4 && (
            <div className="report-form">
              <h2>Resultado y devolución</h2>
              <label>
                Resultado del servicio
                <select
                  value={draft.outcome}
                  onChange={(e) =>
                    update("outcome", e.target.value as CaseDraft["outcome"])
                  }
                >
                  {Object.entries(OUTCOMES).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Resultado de la devolución
                <select
                  value={draft.refund}
                  onChange={(e) =>
                    update("refund", e.target.value as CaseDraft["refund"])
                  }
                >
                  {Object.entries(REFUNDS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <details>
                <summary>Cuéntalo con tus palabras (opcional)</summary>{" "}
                <label>
                  Relato original en español (opcional)
                  <textarea
                    rows={5}
                    maxLength={12000}
                    value={draft.free_es}
                    onChange={(e) => update("free_es", e.target.value)}
                  />
                </label>
                <label>
                  Traducción manual al alemán (opcional)
                  <textarea
                    rows={4}
                    maxLength={12000}
                    value={draft.free_de}
                    onChange={(e) => update("free_de", e.target.value)}
                  />
                </label>
                <Notice>
                  El texto libre no se traduce automáticamente. Si falta una
                  traducción manual, el PDF alemán incluirá el original
                  identificado como texto español sin traducir.
                </Notice>
              </details>
              <div className="signal-grid">
                {Object.entries(SIGNALS).map(([id, label]) => (
                  <label className="check-option" key={id}>
                    <input
                      type="checkbox"
                      checked={draft.signals.includes(id)}
                      onChange={(e) =>
                        update(
                          "signals",
                          e.target.checked
                            ? [...draft.signals, id]
                            : draft.signals.filter((s) => s !== id),
                        )
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="report-form">
              <h2>Reclamaciones previas</h2>
              <label>
                ¿Has reclamado previamente?
                <select
                  value={draft.claims}
                  onChange={(e) =>
                    update("claims", e.target.value as CaseDraft["claims"])
                  }
                >
                  <option value="ninguna">No he reclamado</option>
                  <option value="solicitada">
                    He solicitado aclaración o devolución
                  </option>
                  <option value="respuesta">He recibido una respuesta</option>
                  <option value="sin_respuesta">
                    No he recibido respuesta
                  </option>
                </select>
              </label>
              {draft.claims !== "ninguna" && (
                <label>
                  Fecha de reclamación (opcional)
                  <input
                    type="date"
                    value={draft.claim_date}
                    onChange={(e) => update("claim_date", e.target.value)}
                  />
                </label>
              )}
            </div>
          )}
          {step === 5 && (
            <div className="report-form">
              <label className="upload-box">
                <FileText size={30} />
                <strong>Organiza tus pruebas sin subirlas</strong>
                <span>
                  PDF, JPG, PNG, WebP o TXT. 20 archivos, 10 MB por archivo y 50
                  MB en total.
                </span>
                <input
                  type="file"
                  multiple
                  accept="application/pdf,image/jpeg,image/png,image/webp,text/plain"
                  onChange={(e) => {
                    try {
                      update(
                        "evidence",
                        validateFiles([
                          ...draft.evidence.map((v) => v.file),
                          ...Array.from(e.target.files || []),
                        ]),
                      );
                      setError("");
                    } catch (err) {
                      setError((err as Error).message);
                    }
                    e.target.value = "";
                  }}
                />
              </label>
              {draft.evidence.map((item, i) => (
                <div className="file-item" key={item.id}>
                  <FileText size={16} />
                  <span>
                    {i + 1}. {item.file.name}
                  </span>
                  <button
                    aria-label={`Retirar prueba ${i + 1}`}
                    className="icon-button"
                    onClick={() =>
                      update(
                        "evidence",
                        draft.evidence.filter((v) => v.id !== item.id),
                      )
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              <Notice>
                No se previsualiza contenido activo de los archivos. El índice
                se genera localmente. Puedes conservar los originales por
                separado o unir PDF, JPG y PNG de forma opcional.
              </Notice>
              {draft.evidence.length > 0 && (
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={includeFiles}
                    onChange={(e) => setIncludeFiles(e.target.checked)}
                  />
                  Unir los anexos PDF, JPG y PNG al final del PDF. WebP y TXT
                  permanecen en el índice.
                </label>
              )}
            </div>
          )}
          {step === 6 && (
            <div className="report-form">
              <p>Listos con tus respuestas. En español y en alemán.</p>
              {[
                {
                  title: "Para tu caso",
                  ids: ["bank", "facts", "refund", "evidence"],
                },
                {
                  title: "Otros",
                  ids: catalog.templates
                    .filter(
                      (t) =>
                        !["bank", "facts", "refund", "evidence"].includes(t.id),
                    )
                    .map((t) => t.id),
                },
              ].map((group) => (
                <section key={group.title}>
                  <h2>{group.title}</h2>
                  <div className="document-choices">
                    {group.ids
                      .map((id) =>
                        catalog.templates.find((t) => t.id === id && t.active),
                      )
                      .filter((t) => !!t)
                      .map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            update("document", t.id);
                            setPreview(true);
                          }}
                        >
                          <ColorIcon
                            name={
                              (
                                {
                                  bank: "banco",
                                  facts: "policia",
                                  refund: "recibo",
                                  evidence: "documento",
                                  digital: "ciber",
                                  labour: "agencia",
                                  complete: "expediente",
                                } as Record<string, string>
                              )[t.id] || "documento"
                            }
                            size={40}
                          />
                          <span>
                            <b>{shortTitles[t.id] || t.title_es}</b>
                            <small>
                              {(
                                {
                                  bank: "Para reclamar el pago",
                                  facts: "Para la denuncia en la policía",
                                  refund: "Para pedir tu dinero por escrito",
                                  evidence: "La lista numerada de tus pruebas",
                                  digital:
                                    "Para la Oficina Federal de Ciberseguridad",
                                  labour: "Si fue una agencia de colocación",
                                  complete: "Todos los documentos y el índice",
                                } as Record<string, string>
                              )[t.id] || "Ver documento"}
                            </small>
                          </span>
                          <FileText size={20} />
                        </button>
                      ))}
                  </div>
                </section>
              ))}
              <Note>
                No son formularios oficiales. Revísalos antes de usarlos.
              </Note>
            </div>
          )}
          {step === 6 && preview && model && (
            <>
              <div
                className="document-modal"
                role={wide ? undefined : "dialog"}
                aria-modal={wide ? undefined : true}
                aria-labelledby="preview-title"
              >
                <div className="document-modal-inner">
                  <div className="document-modal-header">
                    <h2 id="preview-title">Vista previa</h2>
                    <button
                      ref={previewClose}
                      className="icon-button"
                      aria-label="Cerrar vista previa"
                      onClick={() => setPreview(false)}
                    >
                      <X />
                    </button>
                  </div>
                  <Segment
                    label="Idioma de vista previa"
                    value={draft.language}
                    options={[
                      ["es", "Español"],
                      ["de", "Deutsch"],
                    ]}
                    onChange={(v) => update("language", v as Language)}
                  />
                  {error && (
                    <Notice danger>
                      {error}
                      <button
                        className="text-link"
                        onClick={() => setError("")}
                      >
                        Reintentar
                      </button>
                    </Notice>
                  )}
                  <div className="document-columns">
                    {(["es", "de"] as Language[]).map((language) => (
                      <DocumentPreview
                        key={language}
                        language={language}
                        active={draft.language === language}
                        model={documentModel(draft, template, language, today)}
                      />
                    ))}
                  </div>
                  <div className="download-actions">
                    <button
                      disabled={busy}
                      className="button primary"
                      onClick={() => download(draft.language)}
                    >
                      <Download size={16} />
                      Descargar PDF en{" "}
                      {draft.language === "es" ? "español" : "alemán"}
                    </button>

                    <button
                      className="button secondary"
                      onClick={() => window.print()}
                    >
                      <Printer size={16} />
                      Imprimir
                    </button>
                    <CopyButton
                      text={modelText(model)}
                      label="Copiar documento"
                    />
                  </div>
                  {draft.evidence.length > 0 && (
                    <label className="check-option">
                      <input
                        type="checkbox"
                        checked={includeFiles}
                        onChange={(e) => setIncludeFiles(e.target.checked)}
                      />
                      Unir los anexos PDF, JPG y PNG al final (los WebP y TXT
                      permanecen en el índice).
                    </label>
                  )}
                  <button className="text-link" onClick={() => setMail(!mail)}>
                    Preparar correo, sin enviarlo
                  </button>
                  {mail && (
                    <Notice>
                      <a
                        className="text-link"
                        href={`mailto:?subject=${encodeURIComponent(model.title)}&body=${encodeURIComponent("Adjunto un documento preparado por mí para su revisión. Solicito que me indiquen el canal y procedimiento que correspondan.")}`}
                      >
                        Abrir mi aplicación de correo
                      </a>
                      <br />
                      <b>Asunto:</b> {model.title}
                      <p>
                        Adjunto un documento preparado por mí para su revisión.
                        Solicito que me indiquen el canal y procedimiento que
                        correspondan.
                      </p>
                      <CopyButton
                        text={`Asunto: ${model.title}\n\nAdjunto un documento preparado por mí para su revisión. Solicito que me indiquen el canal y procedimiento que correspondan.`}
                      />
                      <p>
                        Selecciona personalmente un destinatario verificado en
                        el directorio y adjunta el PDF manualmente. No se ha
                        enviado nada.
                      </p>
                    </Notice>
                  )}
                </div>
              </div>
            </>
          )}
          {step === 7 && (
            <>
              {" "}
              <div className="form-grid">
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
              </div>
              {draft.place_country === "CH" && (
                <label>
                  Cantón relacionado, si lo conoces
                  <select
                    value={draft.canton}
                    onChange={(e) => update("canton", e.target.value)}
                  >
                    <option value="">No lo sé / no procede</option>
                    {CANTONS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              )}
              <Note>Confirma el canal antes de presentar nada.</Note>
              <div className="authority-list">
                {authorities.map((a) => (
                  <article key={a.id}>
                    <ColorIcon name={a.id} size={44} />
                    <h3>{a.spanish_name}</h3>
                    <p>{a.description}</p>
                    <small>{a.channel}</small>
                    <p>
                      <b>Lleva:</b> tus documentos y las pruebas relacionadas.
                    </p>
                    <details>
                      <summary>Cómo hacerlo</summary>
                      <p>{a.instructions}</p>
                      <a href={a.website} target="_blank" rel="noreferrer">
                        Abrir canal oficial ↗
                      </a>
                      {a.form_url && (
                        <a href={a.form_url} target="_blank" rel="noreferrer">
                          Formulario oficial ↗
                        </a>
                      )}
                    </details>
                  </article>
                ))}
              </div>
              {!authorities.length && (
                <Notice>
                  No podemos determinar un posible destinatario con estos datos.
                  Consulta el directorio oficial y confirma la competencia.
                </Notice>
              )}
              <details>
                <summary>Más orientación</summary>
                <p>
                  Para el banco, usa un canal que ya conozcas. Para una
                  reclamación contractual, revisa el contrato y valora
                  orientación profesional. No se garantiza la devolución.
                </p>
              </details>
            </>
          )}
          {error && !preview && (
            <Notice danger>
              {error}
              <button className="text-link" onClick={() => setError("")}>
                Reintentar
              </button>
            </Notice>
          )}
          <StepActions
            next={next}
            nextLabel={
              step === 6 ? "Dónde acudir" : step === 7 ? "Terminar" : undefined
            }
          />
        </section>
      </div>
    </div>
  );
}
