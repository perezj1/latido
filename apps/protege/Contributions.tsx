import { useEffect, useState, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { Access } from "./Access.tsx";
import {
  ColorIcon,
  Segment,
  StepHeader,
  PageHeader,
  Note,
  InstallApp,
} from "./design.tsx";
import { useAuth } from "./auth.ts";
import { useProtege, rpc, saveExperience } from "./state.tsx";
import {
  SERVICES,
  CHANNELS,
  RANGES,
  OUTCOMES,
  REFUNDS,
  SIGNALS,
  blankExperience,
  validateExperience,
  EXPERIENCE_KEYS,
  type Experience,
  type OwnExperience,
} from "./domain.ts";
import { Notice, PageTitle, PLink } from "./ui.tsx";
const OFFER_NAMES: Record<string, string> = {
  empleo: "Trabajo",
  vivienda: "Vivienda",
  combinado: "Trabajo y vivienda",
  otros: "Otra cosa",
};
export function useOwnExperiences(revision = 0) {
  const { authUser } = useAuth(),
    { demo, demoMember, demoRows } = useProtege(),
    [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{
    owner: string;
    rows: OwnExperience[];
    error: string;
    busy: boolean;
  }>({ owner: "", rows: [], error: "", busy: false });
  useEffect(() => {
    if (demo || !authUser) return;
    let active = true;
    setResult({ owner: authUser.id, rows: [], error: "", busy: true });
    rpc<OwnExperience[]>("protege_my_experiences")
      .then((rows) => {
        if (active)
          setResult({ owner: authUser.id, rows, error: "", busy: false });
      })
      .catch((error) => {
        if (active)
          setResult({
            owner: authUser.id,
            rows: [],
            error: error.message,
            busy: false,
          });
      });
    return () => {
      active = false;
    };
  }, [demo, authUser?.id, revision, retry]);
  const own = result.owner === authUser?.id;
  return {
    rows: demo
      ? demoMember
        ? demoRows.filter((row) => !row.id.startsWith("synthetic-"))
        : []
      : own
        ? result.rows
        : [],
    error: !demo && own ? result.error : "",
    loading: !demo && !!authUser && (!own || result.busy),
    retry: () => setRetry((value) => value + 1),
  };
}

type CaseStep =
  | "service"
  | "channel"
  | "amount"
  | "payment"
  | "outcome"
  | "refund"
  | "signals"
  | "review";
function caseSteps(v: Experience): CaseStep[] {
  return [
    "service",
    "channel",
    "amount",
    ...(v.requested_amount_range !== "cero" ? ["payment"] : []),
    "outcome",
    ...(v.payment_made ? ["refund"] : []),
    "signals",
    "review",
  ] as CaseStep[];
}
export function ExperienceForm({
  initial,
  onSaved,
  id,
}: {
  initial?: Partial<Experience>;
  onSaved?: () => void;
  id?: string;
}) {
  const { demo, demoMember, transfer, setTransfer, setDemoRows } = useProtege(),
    { authUser } = useAuth();
  const [value, setValue] = useState<Experience>({
      ...blankExperience(),
      ...initial,
      ...(!initial ? transfer : {}),
      personal_confirmed: false,
    }),
    [step, setStep] = useState<CaseStep>(id ? "review" : "service"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [duplicate, setDuplicate] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touched = useRef(new Set<CaseStep>(id ? caseSteps(value) : []));
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const steps = caseSteps(value),
    index = steps.indexOf(step);
  useEffect(() => {
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>(".contribution-form h1")
      ?.focus({ preventScroll: true });
  }, [step]);
  function change<K extends keyof Experience>(
    key: K,
    next: Experience[K],
    advance = true,
  ) {
    const v = { ...value, [key]: next };
    if (
      (key === "payment_made" && !next) ||
      (key === "requested_amount_range" && next === "cero") ||
      (key === "service_outcome" && next === "no_contrato")
    ) {
      v.payment_made = false;
      v.refund_outcome = "no_aplica";
    }
    setValue(v);
    if (advance) {
      touched.current.add(step);
      const path = caseSteps(v);
      setStep(path[path.indexOf(step) + 1] || "review");
    }
  }
  const titles: Record<CaseStep, string> = {
    service: "¿Qué te ofrecieron?",
    channel: "¿Dónde lo viste?",
    amount: "¿Cuánto te pidieron?",
    payment: "¿Pagaste?",
    outcome: "¿Qué recibiste?",
    refund: "¿Te devolvieron el dinero?",
    signals: "¿Qué notaste?",
    review: "¿Está bien?",
  };
  const options = (items: [string, string][], key: keyof Experience) => (
    <div className="option-list" role="group" aria-label={titles[step]}>
      {items.map(([v, label]) => (
        <button
          key={v}
          className={`answer-button ${touched.current.has(step) && String(value[key]) === v ? "selected" : ""}`}
          aria-pressed={touched.current.has(step) && String(value[key]) === v}
          onClick={() =>
            change(key, (key === "payment_made" ? v === "true" : v) as never)
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
  async function save() {
    setBusy(true);
    setError("");
    try {
      const clean = validateExperience(value);
      if (demo) {
        if (!demoMember) throw new Error("Entra para contar tu caso.");
        const now = new Date().toISOString();
        setDemoRows((rows) =>
          id
            ? rows.map((r) =>
                r.id === id ? { ...r, ...clean, updated_at: now } : r,
              )
            : [
                ...rows,
                {
                  ...clean,
                  id: crypto.randomUUID(),
                  created_at: now,
                  updated_at: now,
                },
              ],
        );
      } else await saveExperience(clean, id);
      setTransfer(null);
      setDone(true);
      onSaved?.();
    } catch (e) {
      setError((e as Error).message);
      if (/similar|distinto/.test((e as Error).message)) setDuplicate(true);
    } finally {
      setBusy(false);
    }
  }
  if (!authUser && !demoMember) return <Access origin="/contar" />;
  if (done)
    return (
      <section className="success-panel">
        <ColorIcon name="ok" size={88} />
        <h1>¡Gracias!</h1>
        <p>Tu caso ayudará a otras personas.</p>
        <PLink className="button primary" to="/casos">
          Ver casos
        </PLink>
        <PLink className="text-link" to="/">
          Volver al inicio
        </PLink>
      </section>
    );
  const signalChoices = [
    ["pressure", "Prisa para pagar"],
    ["no_contract", "Sin contrato"],
    ["guarantee", "Trabajo garantizado"],
    ["beneficiary", "No sabía quién cobraba"],
    ["no_employer", "No pude hablar con la empresa"],
    ["advance", "Pago por adelantado"],
  ];
  const rows: [[string, string, CaseStep], ...[string, string, CaseStep][]] = [
    [
      "Oferta",
      OFFER_NAMES[value.service_type] || SERVICES[value.service_type],
      "service",
    ],
    ["Dónde", CHANNELS[value.contact_channel], "channel"],
    [
      "Te pidieron",
      `${RANGES[value.requested_amount_range]} ${value.currency}`,
      "amount",
    ],
    ["Pagaste", value.payment_made ? "Sí" : "No", "payment"],
    ["Recibiste", OUTCOMES[value.service_outcome], "outcome"],
    ["Te devolvieron", REFUNDS[value.refund_outcome], "refund"],
    [
      "Notaste",
      value.signals.map((s) => SIGNALS[s as keyof typeof SIGNALS]).join(", ") ||
        "Nada de esto",
      "signals",
    ],
  ];
  return (
    <section className="contribution-form">
      <StepHeader
        tool="Contar mi caso"
        step={Math.max(0, index)}
        total={steps.length}
        title=""
        exit="/casos"
        back={index ? () => setStep(steps[index - 1]) : undefined}
      />
      <h1 tabIndex={-1}>{titles[step]}</h1>
      {step === "service" &&
        options(Object.entries(OFFER_NAMES), "service_type")}
      {step === "channel" &&
        options(Object.entries(CHANNELS), "contact_channel")}
      {step === "amount" && (
        <>
          <Segment
            label="Moneda"
            value={value.currency}
            options={[
              ["EUR", "EUR"],
              ["CHF", "CHF"],
            ]}
            onChange={(v) => change("currency", v as "EUR" | "CHF", false)}
          />
          {options(
            [
              ["cero", "Nada"],
              ["bajo", "Menos de 250"],
              ["medio", "De 250 a 999"],
              ["alto", "De 1.000 a 2.999"],
              ["muy_alto", "3.000 o más"],
            ],
            "requested_amount_range",
          )}
        </>
      )}
      {step === "payment" &&
        options(
          [
            ["true", "Sí"],
            ["false", "No"],
          ],
          "payment_made",
        )}
      {step === "outcome" &&
        options(
          [
            ["completo", "Todo"],
            ["parcial", "Una parte"],
            ["no_recibido", "Nada"],
            ["pendiente", "Sigo esperando"],
            ...(!value.payment_made
              ? ([["no_contrato", "No seguí adelante"]] as [string, string][])
              : []),
          ],
          "service_outcome",
        )}
      {step === "refund" &&
        options(
          [
            ["completa", "Todo"],
            ["parcial", "Una parte"],
            ["ninguna", "Nada"],
            ["pendiente", "Sigo esperando"],
            ["no_solicitada", "No lo he pedido"],
          ],
          "refund_outcome",
        )}
      {step === "signals" && (
        <>
          <div className="option-list">
            {signalChoices.map(([v, text]) => (
              <label className="check-option" key={v}>
                <input
                  type="checkbox"
                  checked={value.signals.includes(v)}
                  onChange={(e) =>
                    change(
                      "signals",
                      e.target.checked
                        ? [...value.signals, v]
                        : value.signals.filter((x) => x !== v),
                      false,
                    )
                  }
                />
                {text}
              </label>
            ))}
          </div>
          <div className="question-actions">
            <button
              className="button primary"
              onClick={() => setStep("review")}
            >
              {value.signals.length ? "Siguiente" : "Nada de esto"}
            </button>
          </div>
        </>
      )}
      {step === "review" && (
        <>
          <div className="review-rows">
            {rows
              .filter(
                ([label]) => label !== "Te devolvieron" || value.payment_made,
              )
              .map(([label, text, key]) => (
                <div key={label}>
                  <span>
                    <b>{label}</b>
                    <p>{text}</p>
                  </span>
                  <button
                    className="text-link"
                    aria-label={`Cambiar ${label}`}
                    onClick={() =>
                      setStep(
                        key === "payment" &&
                          value.requested_amount_range === "cero"
                          ? "amount"
                          : key,
                      )
                    }
                  >
                    Cambiar
                  </button>
                </div>
              ))}
          </div>
          <label className="check-option">
            <input
              type="checkbox"
              checked={value.personal_confirmed}
              onChange={(e) =>
                change("personal_confirmed", e.target.checked, false)
              }
            />
            Es mi caso. Acepto que se sume a las estadísticas anónimas.
          </label>
          <Note privacy>No se publica tu nombre ni tu correo.</Note>
          {duplicate && (
            <label className="check-option">
              <input
                type="checkbox"
                checked={!!value.distinct_case_confirmed}
                onChange={(e) =>
                  change("distinct_case_confirmed", e.target.checked, false)
                }
              />
              Confirmo que este es un caso distinto.
            </label>
          )}
          <div className="question-actions">
            <button
              className="button primary"
              disabled={busy || !value.personal_confirmed}
              aria-disabled={busy || !value.personal_confirmed}
              onClick={save}
            >
              {busy ? "Guardando…" : id ? "Guardar cambios" : "Enviar"}
            </button>
          </div>
        </>
      )}
      {error && (
        <Notice danger>
          {error}
          <button className="text-link" onClick={() => setError("")}>
            Reintentar
          </button>
        </Notice>
      )}
    </section>
  );
}
export function ContributionPage() {
  return (
    <div className="container page compact-page">
      <ExperienceForm />
    </div>
  );
}
export function Account() {
  const navigate = useNavigate();
  const { authUser, loading, signOut, isAdmin } = useAuth(),
    { demo, demoMember, setDemoMember, demoRows, setDemoRows } = useProtege(),
    [editing, setEditing] = useState<OwnExperience | null>(null),
    [revision, setRevision] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [signingOut, setSigningOut] = useState(false);
  const own = useOwnExperiences(revision),
    displayed = own.rows;
  if (loading && !demo)
    return (
      <div className="container page skeleton" role="status">
        Cargando tu cuenta…
        <i />
        <i />
      </div>
    );
  if (signingOut)
    return (
      <div className="container page" role="status">
        Cerrando sesión…
      </div>
    );
  if (!authUser && !demoMember)
    return <Navigate replace to={"/entrar" + (demo ? "?demo=1" : "")} />;
  return (
    <div className="container page form-page">
      {!editing && (
        <PageTitle eyebrow="MI CUENTA" title="Mi cuenta">
          {authUser?.email || "Cuenta ficticia · Datos de prueba"}
        </PageTitle>
      )}
      {(error || own.error) && (
        <Notice danger>
          {error || own.error}
          <button className="text-link" onClick={own.retry}>
            Reintentar
          </button>
        </Notice>
      )}
      {editing ? (
        <>
          <ExperienceForm
            key={editing.id}
            id={editing.id}
            initial={
              Object.fromEntries(
                Object.entries(editing).filter(([key]) =>
                  EXPERIENCE_KEYS.includes(key),
                ),
              ) as Experience
            }
            onSaved={() => {
              setEditing(null);
              setRevision((r) => r + 1);
            }}
          />
          <button className="text-link" onClick={() => setEditing(null)}>
            Cancelar edición
          </button>
        </>
      ) : (
        <>
          <h2>Mis casos</h2>
          <PLink to="/contar" className="button primary">
            Contar mi caso
            <Plus size={16} />
          </PLink>
          <div className="own-list">
            {own.loading && (
              <div className="skeleton" role="status">
                Cargando tus experiencias…
                <i />
              </div>
            )}
            {!own.loading && !displayed.length && (
              <Notice>
                Todavía no has compartido experiencias. Tu cuenta no da acceso a
                las aportaciones de otras personas.
              </Notice>
            )}
            {displayed.map((row) => (
              <article className="panel" key={row.id}>
                <h3>
                  {OFFER_NAMES[row.service_type] || SERVICES[row.service_type]}
                </h3>
                <p>
                  {OUTCOMES[row.service_outcome]} ·{" "}
                  {RANGES[row.requested_amount_range]} {row.currency}
                </p>
                <small>
                  {new Date(row.created_at).toLocaleDateString("es-CH")}
                </small>
                <div className="button-row">
                  <button
                    className="button secondary"
                    onClick={() => setEditing(row)}
                  >
                    Cambiar caso
                  </button>
                  <button
                    className="text-link"
                    onClick={async () => {
                      if (
                        !window.confirm(
                          "¿Eliminar esta aportación? Dejará de formar parte de las próximas publicaciones estadísticas.",
                        )
                      )
                        return;
                      try {
                        if (demo)
                          setDemoRows((rs) =>
                            rs.filter((r) => r.id !== row.id),
                          );
                        else
                          await rpc("protege_delete_experience", {
                            p_id: row.id,
                          });
                        setRevision((r) => r + 1);
                      } catch (e) {
                        setError((e as Error).message);
                      }
                    }}
                  >
                    <Trash2 size={15} />
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
          <Notice>
            Las publicaciones estadísticas ya generadas no cambian en tiempo
            real. Al editar o retirar tu aportación, se excluirá o actualizará
            en el siguiente cálculo publicado.
          </Notice>
          <section className="panel account-section">
            <h2>Entro con</h2>
            <p>Tu correo nunca se muestra a otras personas.</p>
            <div className="account-method">
              <ColorIcon name="carta" size={28} />
              <span>Correo y enlace de acceso</span>
              <small>Disponible</small>
            </div>
            <small className="field-help">
              Puedes entrar con correo y contraseña, pedir un enlace o usar
              Google. Si ya tienes cuenta de Latido, conserva su correo y
              contraseña.
            </small>
          </section>
          <section className="panel account-section">
            <h2>Tus datos</h2>
            <div className="option-list">
              <button
                className="button secondary"
                onClick={() => {
                  const blob = new Blob(
                    [
                      JSON.stringify(
                        {
                          email: authUser?.email || null,
                          aportaciones: displayed,
                        },
                        null,
                        2,
                      ),
                    ],
                    { type: "application/json" },
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "mis-datos-protege.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                Descargar mis datos
              </button>
              <button
                className="text-link"
                disabled={busy || !displayed.length}
                onClick={async () => {
                  if (
                    !window.confirm(
                      "¿Eliminar todas tus aportaciones? Se excluirán de las próximas publicaciones estadísticas.",
                    )
                  )
                    return;
                  setBusy(true);
                  try {
                    if (demo)
                      setDemoRows((rs) =>
                        rs.filter((r) => r.id.startsWith("synthetic-")),
                      );
                    else
                      for (const row of displayed)
                        await rpc("protege_delete_experience", {
                          p_id: row.id,
                        });
                  } catch (e) {
                    setError((e as Error).message);
                  } finally {
                    setRevision((r) => r + 1);
                    setBusy(false);
                  }
                }}
              >
                Eliminar mis aportaciones
              </button>
            </div>
            <p className="field-help">
              Los documentos y expedientes no se guardan en tu cuenta.
            </p>
            <PLink to="/privacidad" className="text-link">
              Configuración y privacidad
            </PLink>
          </section>
          <section className="panel account-section">
            <h2>Ajustes</h2>
            <nav
              className="account-settings-links"
              aria-label="Enlaces y aplicación"
            >
              <PLink to="/privacidad">Privacidad</PLink>
              <PLink to="/condiciones">Condiciones</PLink>
              <PLink to="/contacto">Contacto</PLink>
              <InstallApp />
              {isAdmin && <PLink to="/admin">Administración</PLink>}
            </nav>
            <label>
              Idioma de la aplicación
              <select value="es" onChange={() => {}}>
                <option value="es">Español</option>
                <option disabled>Deutsch (próximamente)</option>
                <option disabled>Français (próximamente)</option>
                <option disabled>Italiano (próximamente)</option>
              </select>
            </label>
          </section>
          <button
            className="button secondary"
            onClick={async () => {
              setSigningOut(true);
              try {
                if (demo) setDemoMember(false);
                else await signOut();
                navigate("/" + (demo ? "?demo=1" : ""), { replace: true });
              } catch {
                setError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
                setSigningOut(false);
              }
            }}
          >
            Cerrar sesión
          </button>
        </>
      )}
    </div>
  );
}
