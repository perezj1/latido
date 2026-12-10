import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, Plus, Trash2 } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Access, GoogleIcon } from "./Access.tsx";
import {
  ChoiceField,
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
import { Notice, PageTitle, PLink, StepActions } from "./ui.tsx";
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
export function ExperienceForm({
  initial,
  onSaved,
  id,
}: {
  initial?: Partial<Experience>;
  onSaved?: () => void;
  id?: string;
}) {
  const {
      demo,
      demoMember,
      setDemoMember,
      transfer,
      setTransfer,
      setDemoRows,
      catalog,
    } = useProtege(),
    { authUser, loading } = useAuth(),
    [value, setValue] = useState<Experience>({
      ...blankExperience(),
      ...initial,
      ...(!initial ? transfer : {}),
      personal_confirmed: false,
    }),
    [step, setStep] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  const update = <K extends keyof Experience>(key: K, next: Experience[K]) =>
    setValue((v) => {
      const x = { ...v, [key]: next };
      if (key === "payment_made" && !next) x.refund_outcome = "no_aplica";
      if (key === "service_outcome" && next === "no_contrato") {
        x.payment_made = false;
        x.refund_outcome = "no_aplica";
      }
      if (key === "requested_amount_range" && next === "cero") {
        x.payment_made = false;
        x.refund_outcome = "no_aplica";
      }
      return x;
    });
  async function save() {
    setError("");
    setBusy(true);
    try {
      const clean = validateExperience(value);
      if (demo) {
        if (!demoMember)
          throw new Error("Activa la cuenta ficticia para esta prueba.");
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
    } finally {
      setBusy(false);
    }
  }
  if (!authUser && !demoMember) return <Access origin="/experiencia" />;
  if (done)
    return (
      <section className="panel success-panel">
        <ColorIcon name="ok" size={64} />
        <h1>Gracias por aportar información útil.</h1>
        <p>
          {demo
            ? "La aportación de prueba solo existe en esta sesión."
            : "Tu aportación está guardada. Podrás editarla o eliminarla desde tu cuenta."}{" "}
          Las estadísticas públicas no cambian al instante.
        </p>
        <PLink to="/mi-cuenta" className="button primary">
          Mis aportaciones
        </PLink>
      </section>
    );
  return (
    <section className="panel report-form">
      {step === 3 ? (
        <PageHeader title="Revisar" back={() => setStep(2)} />
      ) : (
        <StepHeader
          tool="Cuenta tu experiencia"
          step={step}
          total={3}
          title=""
          back={step ? () => setStep(step - 1) : undefined}
        />
      )}
      {step === 0 && (
        <>
          <h1 className="step-heading" tabIndex={-1}>
            La oferta
          </h1>
          <ChoiceField
            compact
            label="Tipo de servicio"
            value={value.service_type}
            options={catalog.categories
              .filter((c) => c.active)
              .map((c) => [c.id, c.label] as [string, string])}
            onChange={(v) =>
              update("service_type", v as Experience["service_type"])
            }
            icons
          />
          <ChoiceField
            compact
            label="Canal de contacto"
            value={value.contact_channel}
            options={Object.entries(CHANNELS)}
            onChange={(v) =>
              update("contact_channel", v as Experience["contact_channel"])
            }
          />
          <div className="form-grid">
            <ChoiceField
              compact
              label="Rango del importe solicitado"
              value={value.requested_amount_range}
              options={Object.entries(RANGES)}
              onChange={(v) =>
                update(
                  "requested_amount_range",
                  v as Experience["requested_amount_range"],
                )
              }
            />
            <ChoiceField
              compact
              label="Moneda"
              value={value.currency}
              options={[
                ["CHF", "CHF"],
                ["EUR", "EUR"],
              ]}
              onChange={(v) => update("currency", v as Experience["currency"])}
            />
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <h1 className="step-heading" tabIndex={-1}>
            Lo que pasó
          </h1>
          <ChoiceField
            label="Resultado del servicio"
            value={value.service_outcome}
            options={Object.entries(OUTCOMES)}
            onChange={(v) =>
              update("service_outcome", v as Experience["service_outcome"])
            }
          />
          {value.service_outcome !== "no_contrato" &&
            value.requested_amount_range !== "cero" && (
              <Segment
                label="¿Llegaste a pagar?"
                value={value.payment_made ? "yes" : "no"}
                options={[
                  ["yes", "Sí"],
                  ["no", "No"],
                ]}
                onChange={(v) => update("payment_made", v === "yes")}
              />
            )}
          {value.payment_made && (
            <ChoiceField
              label="Resultado de la devolución"
              value={value.refund_outcome}
              options={Object.entries(REFUNDS)}
              onChange={(v) =>
                update("refund_outcome", v as Experience["refund_outcome"])
              }
            />
          )}
          <Notice>
            El servicio y la devolución son variables independientes. No se
            guardan importes exactos.
          </Notice>
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="step-heading" tabIndex={-1}>
            ¿Qué señales experimentaste?
          </h1>
          <p>Puedes seleccionar varias o ninguna.</p>
          <div className="signal-grid">
            {catalog.signals
              .filter((s) => s.active)
              .map((s) => (
                <label className="check-option" key={s.id}>
                  <input
                    type="checkbox"
                    checked={value.signals.includes(s.id)}
                    onChange={(e) =>
                      update(
                        "signals",
                        e.target.checked
                          ? [...value.signals, s.id]
                          : value.signals.filter((v) => v !== s.id),
                      )
                    }
                  />
                  {s.label}
                </label>
              ))}
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <h1 className="step-heading" tabIndex={-1}>
            Revisa y envía
          </h1>
          <div className="contribution-preview review-rows">
            <div>
              <span>
                <b>La oferta</b>
                <p>
                  {SERVICES[value.service_type]} ·{" "}
                  {CHANNELS[value.contact_channel]} ·{" "}
                  {RANGES[value.requested_amount_range]} {value.currency}
                </p>
              </span>
              <button className="text-link" onClick={() => setStep(0)}>
                Cambiar
              </button>
            </div>
            <div>
              <span>
                <b>Qué pasó</b>
                <p>
                  {value.payment_made ? "Pagué" : "No pagué"} ·{" "}
                  {OUTCOMES[value.service_outcome]} ·{" "}
                  {REFUNDS[value.refund_outcome]}
                </p>
              </span>
              <button className="text-link" onClick={() => setStep(1)}>
                Cambiar
              </button>
            </div>
            <div>
              <span>
                <b>Señales</b>
                <p>
                  {value.signals
                    .map((id) => SIGNALS[id as keyof typeof SIGNALS])
                    .join(", ") || "Ninguna indicada"}
                </p>
              </span>
              <button className="text-link" onClick={() => setStep(2)}>
                Cambiar
              </button>
            </div>
          </div>
          <Note privacy>
            No se envía tu nombre, ni empresas, teléfonos o documentos.
          </Note>
          <label className="check-option">
            <input
              type="checkbox"
              checked={value.personal_confirmed}
              onChange={(e) => update("personal_confirmed", e.target.checked)}
            />
            Es mi experiencia y acepto que se use en estadísticas anónimas.
          </label>
          <details>
            <summary>¿Ya contaste otro caso parecido hoy?</summary>{" "}
            <label className="check-option">
              <input
                type="checkbox"
                checked={!!value.distinct_case_confirmed}
                onChange={(e) =>
                  update("distinct_case_confirmed", e.target.checked)
                }
              />
              Si ya aporté otra experiencia similar hoy, confirmo que esta
              corresponde a un caso distinto.
            </label>
          </details>
          <Notice>
            No se publicarán aportaciones individuales. No incluyas datos de
            terceros: este formulario no admite texto libre ni adjuntos.
          </Notice>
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

      {step < 3 ? (
        <StepActions
          back={step ? () => setStep((s) => s - 1) : undefined}
          next={() => setStep((s) => s + 1)}
        />
      ) : (
        <div className="question-actions">
          <button
            disabled={busy || !value.personal_confirmed}
            className="button primary"
            onClick={save}
          >
            {busy ? "Guardando…" : id ? "Guardar cambios" : "Enviar"}
          </button>
        </div>
      )}
    </section>
  );
}
export function ContributionPage() {
  const { authUser } = useAuth(),
    { demoMember } = useProtege();
  return (
    <div
      className={
        authUser || demoMember ? "container page form-page step-page" : ""
      }
    >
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
          <h2>Mis experiencias aportadas</h2>
          <PLink to="/experiencia" className="button primary">
            Añadir experiencia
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
                <h3>{SERVICES[row.service_type]}</h3>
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
                    Editar aportación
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
            <h2>Formas de entrar</h2>
            <p>Tu correo nunca se muestra a otras personas.</p>
            {["Google", "Latido", "Correo"].map((method) => {
              const provider =
                method === "Google"
                  ? "google"
                  : method === "Correo"
                    ? "email"
                    : "latido";
              const connected =
                !!authUser?.identities?.some((i) => i.provider === provider) ||
                (demo && method === "Correo");
              return (
                <div className="account-method" key={method}>
                  {method === "Google" ? (
                    <GoogleIcon />
                  ) : (
                    <ColorIcon
                      name={method === "Latido" ? "escudo" : "carta"}
                      size={28}
                    />
                  )}
                  <span>{method}</span>
                  <small>{connected ? "Conectada" : "No conectada"}</small>
                </div>
              );
            })}
            <small className="field-help">
              Las nuevas conexiones de acceso aún no están disponibles.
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
