import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, Plus, Trash2 } from "lucide-react";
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
  if (!authUser && !demoMember)
    return (
      <section className="panel access-panel">
        <LockKeyhole size={36} className="blue" />
        <h2>Tu cuenta cuida la calidad de las aportaciones.</h2>
        <p>
          Necesitas una cuenta Latido con correo confirmado. La aportación no
          mostrará tu identidad a otros usuarios, pero queda vinculada
          internamente a tu cuenta.
        </p>
        <PLink to="/mi-cuenta" className="button primary">
          Entrar con Latido
          <ArrowRight size={16} />
        </PLink>
        {demo && (
          <button
            className="button secondary"
            onClick={() => setDemoMember(true)}
          >
            Probar con una cuenta ficticia
          </button>
        )}
      </section>
    );
  if (done)
    return (
      <section className="panel success-panel">
        <h2>Gracias por aportar información útil.</h2>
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
      <div className="question-meta">
        <span>Paso {step + 1} de 4</span>
        <span>Solo respuestas estructuradas</span>
      </div>
      <progress value={step + 1} max={4} aria-label="Progreso de aportación" />
      {step === 0 && (
        <>
          <h2>El servicio y el contacto.</h2>
          <label>
            Tipo de servicio
            <select
              value={value.service_type}
              onChange={(e) =>
                update(
                  "service_type",
                  e.target.value as Experience["service_type"],
                )
              }
            >
              {catalog.categories
                .filter((c) => c.active)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Canal de contacto
            <select
              value={value.contact_channel}
              onChange={(e) =>
                update(
                  "contact_channel",
                  e.target.value as Experience["contact_channel"],
                )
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
                value={value.requested_amount_range}
                onChange={(e) =>
                  update(
                    "requested_amount_range",
                    e.target.value as Experience["requested_amount_range"],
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
              Moneda
              <select
                value={value.currency}
                onChange={(e) =>
                  update("currency", e.target.value as Experience["currency"])
                }
              >
                <option>CHF</option>
                <option>EUR</option>
              </select>
            </label>
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <h2>El resultado, con sus matices.</h2>
          <label>
            Resultado del servicio
            <select
              value={value.service_outcome}
              onChange={(e) =>
                update(
                  "service_outcome",
                  e.target.value as Experience["service_outcome"],
                )
              }
            >
              {Object.entries(OUTCOMES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {value.service_outcome !== "no_contrato" &&
            value.requested_amount_range !== "cero" && (
              <label>
                ¿Llegaste a pagar?
                <select
                  value={value.payment_made ? "yes" : "no"}
                  onChange={(e) =>
                    update("payment_made", e.target.value === "yes")
                  }
                >
                  <option value="no">No</option>
                  <option value="yes">Sí</option>
                </select>
              </label>
            )}
          {value.payment_made && (
            <label>
              Resultado de la devolución
              <select
                value={value.refund_outcome}
                onChange={(e) =>
                  update(
                    "refund_outcome",
                    e.target.value as Experience["refund_outcome"],
                  )
                }
              >
                {Object.entries(REFUNDS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Notice>
            El servicio y la devolución son variables independientes. No se
            guardan importes exactos.
          </Notice>
        </>
      )}
      {step === 2 && (
        <>
          <h2>¿Qué señales experimentaste?</h2>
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
          <h2>Revisa antes de compartir.</h2>
          <dl className="contribution-preview">
            <dt>Servicio</dt>
            <dd>{SERVICES[value.service_type]}</dd>
            <dt>Canal</dt>
            <dd>{CHANNELS[value.contact_channel]}</dd>
            <dt>Importe</dt>
            <dd>
              {RANGES[value.requested_amount_range]} {value.currency}
            </dd>
            <dt>Pago realizado</dt>
            <dd>{value.payment_made ? "Sí" : "No"}</dd>
            <dt>Servicio</dt>
            <dd>{OUTCOMES[value.service_outcome]}</dd>
            <dt>Devolución</dt>
            <dd>{REFUNDS[value.refund_outcome]}</dd>
            <dt>Señales</dt>
            <dd>
              {value.signals
                .map((s) => SIGNALS[s as keyof typeof SIGNALS])
                .join(", ") || "Ninguna indicada"}
            </dd>
          </dl>
          <label className="check-option">
            <input
              type="checkbox"
              checked={value.personal_confirmed}
              onChange={(e) => update("personal_confirmed", e.target.checked)}
            />
            Confirmo que es una experiencia personal y acepto que se use para
            estadísticas protegidas vinculadas internamente a mi cuenta.
          </label>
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
          <Notice>
            No se publicarán aportaciones individuales. No incluyas datos de
            terceros: este formulario no admite texto libre ni adjuntos.
          </Notice>
        </>
      )}
      {error && <Notice danger>{error}</Notice>}
      {step < 3 ? (
        <StepActions
          back={step ? () => setStep((s) => s - 1) : undefined}
          next={() => setStep((s) => s + 1)}
        />
      ) : (
        <div className="button-row">
          <button className="button secondary" onClick={() => setStep(2)}>
            Anterior
          </button>
          <button
            disabled={busy || !value.personal_confirmed}
            className="button primary"
            onClick={save}
          >
            {busy
              ? "Guardando…"
              : id
                ? "Guardar cambios"
                : "Confirmar aportación"}
          </button>
        </div>
      )}
    </section>
  );
}
export function ContributionPage() {
  return (
    <div className="container page form-page">
      <PageTitle
        eyebrow="CUENTA TU EXPERIENCIA"
        title="Una experiencia. Un aprendizaje compartido."
      >
        Solo opciones y rangos. Sin nombres, teléfonos, relatos, documentos ni
        publicaciones contra terceros.
      </PageTitle>
      <ExperienceForm />
    </div>
  );
}
export function Account() {
  const { authUser, loading, signIn, signInWithGoogle, signOut } = useAuth(),
    { demo, demoMember, setDemoMember, demoRows, setDemoRows } = useProtege(),
    [rows, setRows] = useState<OwnExperience[]>([]),
    [editing, setEditing] = useState<OwnExperience | null>(null),
    [revision, setRevision] = useState(0),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (demo || !authUser) return;
    let active = true;
    rpc<OwnExperience[]>("protege_my_experiences")
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [demo, authUser?.id, revision]);
  const displayed = demo
    ? demoRows.filter((r) => !r.id.startsWith("synthetic-"))
    : rows;
  return (
    <div className="container page form-page">
      <PageTitle
        eyebrow="TU CUENTA LATIDO"
        title={
          authUser || demoMember
            ? "Tus aportaciones, bajo tu control."
            : "La misma cuenta. Un espacio para cuidarnos."
        }
      >
        Las sesiones de cada dominio son independientes. Puedes usar tus
        credenciales habituales de Latido.
      </PageTitle>
      {error && <Notice danger>{error}</Notice>}
      {!authUser && !demoMember ? (
        <form
          className="panel report-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              const { error } = await signIn({ email, password });
              if (error)
                setError("No se pudo iniciar sesión. Revisa las credenciales.");
            } catch {
              setError("No se pudo conectar.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Correo electrónico
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="button primary" disabled={busy}>
            Entrar con mi cuenta Latido
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={busy}
            onClick={async () => {
              try {
                const { error } = await signInWithGoogle({
                  redirectTo: `${location.origin}/mi-cuenta`,
                });
                if (error) setError("No se pudo abrir Google.");
              } catch {
                setError("No se pudo conectar con Google.");
              }
            }}
          >
            Continuar con Google
          </button>
          <a href="https://latido.ch/auth" rel="noreferrer" target="_blank">
            Crear cuenta o recuperar contraseña en Latido
          </a>
          {demo && (
            <button
              type="button"
              className="text-link"
              onClick={() => setDemoMember(true)}
            >
              Probar con una cuenta ficticia
            </button>
          )}
        </form>
      ) : editing ? (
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
          <PLink to="/experiencia" className="button primary">
            Añadir experiencia
            <Plus size={16} />
          </PLink>
          <div className="own-list">
            {!displayed.length && (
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
          <button
            className="button secondary"
            onClick={() => (demo ? setDemoMember(false) : signOut())}
          >
            Cerrar sesión
          </button>
        </>
      )}
    </div>
  );
}
