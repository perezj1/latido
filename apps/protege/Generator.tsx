import { useEffect, useState } from "react";
import {
  Download,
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
  modelText,
  paymentTotals,
  parseCents,
  statisticFromCase,
  validateFiles,
  type CaseDraft,
  type Payment,
  type Language,
} from "./documents.ts";
import { routeAuthorities } from "./content.ts";
import { CopyButton, Notice, PageTitle, PLink, StepActions } from "./ui.tsx";
import fontUrl from "./assets/NotoSans-Regular.ttf?url";
const STEPS = [
  "Tu situación",
  "Tus datos",
  "Parte prestadora",
  "Servicio acordado",
  "Pagos",
  "Resultado",
  "Reclamaciones",
  "Pruebas locales",
  "Documentos",
  "Vista previa",
  "Cómo continuar",
];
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
  const { draft, setDraft, clearDraft, catalog, setTransfer } = useProtege(),
    [step, setStep] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [includeFiles, setIncludeFiles] = useState(false),
    [mail, setMail] = useState(false);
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
      if (step === 4) {
        for (const p of draft.payments) parseCents(p.amount);
        paymentTotals(draft.payments);
      }
      if (
        step === 5 &&
        draft.outcome === "no_contrato" &&
        draft.payments.length
      )
        throw new Error(
          "Has indicado pagos. Revisa el resultado o retira los pagos si no contrataste el servicio.",
        );
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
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
  async function download(language: Language) {
    setError("");
    setBusy(true);
    try {
      const { createPdf } = await import("./documents.ts"),
        font = new Uint8Array(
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
  return (
    <div className="container page generator-page">
      <PageTitle
        eyebrow="YA HE PAGADO"
        title="Ordena lo ocurrido. Prepara tu siguiente paso."
      >
        Prepara tus documentos en español y alemán, sin cuenta y sin enviarnos
        tus datos.
      </PageTitle>
      <div className="local-guarantee">
        <LockKeyhole size={18} />
        <span>
          Solo en este dispositivo. Sin IA, sin subidas, sin envíos automáticos.
        </span>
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
            }
          }}
        >
          <Trash2 size={15} />
          Borrar sesión
        </button>
      </div>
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
          <div className="question-meta">
            <span>
              Paso {step + 1} de {STEPS.length}
            </span>
            <span>Privado y local</span>
          </div>
          <progress
            value={step + 1}
            max={STEPS.length}
            aria-label="Progreso del asistente"
          />
          <h2 id="generator-step" tabIndex={-1}>
            {STEPS[step]}
          </h2>
          {step === 0 && (
            <div className="report-form">
              <label>
                ¿Qué tipo de problema quieres organizar?
                <select
                  value={draft.incident}
                  onChange={(e) =>
                    update("incident", e.target.value as CaseDraft["incident"])
                  }
                >
                  <option value="servicio">Problema con un servicio</option>
                  <option value="digital">Posible incidente digital</option>
                  <option value="intermediacion">
                    Intermediación o autorizaciones
                  </option>
                </select>
              </label>
              <div className="form-grid">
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
              <Notice>
                Esta herramienta prepara documentación. No decide quién es
                culpable, no determina la competencia jurídica y no presenta
                ninguna reclamación.
              </Notice>
            </div>
          )}
          {step === 1 && (
            <div className="report-form">
              <p>
                Todos estos campos son opcionales. Puedes completar los datos a
                mano después de imprimir.
              </p>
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
              <p>
                Introduce solo la información necesaria para el documento.
                Puedes dejarla en blanco si no la conoces.
              </p>
              <label>
                Nombre de la parte prestadora
                <input
                  autoComplete="off"
                  maxLength={200}
                  value={draft.other_party}
                  onChange={(e) => update("other_party", e.target.value)}
                />
              </label>
              <label>
                Datos de contacto disponibles para el documento
                <textarea
                  autoComplete="off"
                  maxLength={600}
                  value={draft.other_contact}
                  onChange={(e) => update("other_contact", e.target.value)}
                />
              </label>
              <Notice>
                Estos datos no se transferirán a Radar ni a la aportación
                estadística.
              </Notice>
            </div>
          )}
          {step === 3 && (
            <div className="report-form">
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
          {step === 4 && (
            <div className="report-form">
              <p>
                Añade cada operación por separado. Las monedas nunca se suman
                entre sí.
              </p>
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
          {step === 5 && (
            <div className="report-form">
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
          {step === 6 && (
            <div className="report-form">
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
          {step === 7 && (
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
            </div>
          )}
          {step === 8 && (
            <div className="report-form">
              <label>
                Documento que quieres preparar
                <select
                  value={draft.document}
                  onChange={(e) => update("document", e.target.value)}
                >
                  {catalog.templates
                    .filter((t) => t.active)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title_es}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Idioma de vista previa
                <select
                  value={draft.language}
                  onChange={(e) =>
                    update("language", e.target.value as Language)
                  }
                >
                  <option value="es">Español</option>
                  <option value="de">Alemán</option>
                </select>
              </label>
              <Notice>
                Revisa los hechos y las cantidades antes de usar cualquier
                documento. Las plantillas requieren revisión jurídica antes del
                lanzamiento público.
              </Notice>
            </div>
          )}
          {step === 9 && model && (
            <>
              <div
                className="document-preview print-document"
                data-testid="document-preview"
              >
                <span>LATIDO PROTEGE · {draft.language.toUpperCase()}</span>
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
              <div className="download-actions">
                <button
                  disabled={busy}
                  className="button primary"
                  onClick={() => download("es")}
                >
                  <Download size={16} />
                  Descargar PDF español
                </button>
                <button
                  disabled={busy}
                  className="button secondary"
                  onClick={() => download("de")}
                >
                  <Download size={16} />
                  Descargar PDF alemán
                </button>
                <button
                  className="button secondary"
                  onClick={() => window.print()}
                >
                  <Printer size={16} />
                  Imprimir
                </button>
                <CopyButton text={modelText(model)} label="Copiar documento" />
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
                    Selecciona personalmente un destinatario verificado en el
                    directorio y adjunta el PDF manualmente. No se ha enviado
                    nada.
                  </p>
                </Notice>
              )}
            </>
          )}
          {step === 10 && (
            <>
              <h3>Confirma el canal antes de presentar nada.</h3>
              <p>
                Estas alternativas son orientativas. La residencia, el lugar de
                los hechos y el tipo de incidente pueden cambiar qué organismo
                es competente.
              </p>
              <div className="authority-list">
                {authorities.map((a) => (
                  <article key={a.id}>
                    <h3>{a.spanish_name}</h3>
                    <p>{a.description}</p>
                    <small>{a.channel}</small>
                    <p>{a.instructions}</p>
                    <a href={a.website} target="_blank" rel="noreferrer">
                      Abrir canal oficial →
                    </a>
                  </article>
                ))}
              </div>
              {!authorities.length && (
                <Notice>
                  No podemos determinar un posible destinatario con estos datos.
                  Consulta el directorio oficial y confirma la competencia.
                </Notice>
              )}
              <Notice>
                Para la comunicación bancaria, contacta con tu banco usando su
                app o un canal que ya conozcas. Para una reclamación
                contractual, revisa el contrato y valora orientación
                profesional. No se garantiza la devolución.
              </Notice>
              <div className="voluntary">
                <h3>Tu experiencia puede proteger a otras personas.</h3>
                <p>
                  Compartir una estadística es opcional. Solo se transferirán
                  servicio, canal, rango, moneda, resultado, devolución y
                  señales. Tus datos, relatos, referencias y archivos se quedan
                  aquí.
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
                  className="button primary"
                  onClick={() => {
                    const currency = (
                      document.getElementById(
                        "contribution-currency",
                      ) as HTMLSelectElement
                    ).value as "CHF" | "EUR";
                    setTransfer(statisticFromCase(draft, currency));
                  }}
                >
                  Revisar aportación estadística <Plus size={16} />
                </PLink>
                <PLink to="/fuentes" className="text-link">
                  Consultar todas las fuentes
                </PLink>
              </div>
            </>
          )}
          {error && <Notice danger>{error}</Notice>}
          {step < STEPS.length - 1 ? (
            <StepActions
              back={
                step
                  ? () => {
                      setError("");
                      setStep((s) => s - 1);
                    }
                  : undefined
              }
              next={next}
            />
          ) : (
            <button className="button secondary" onClick={() => setStep(9)}>
              Volver a mis documentos
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
