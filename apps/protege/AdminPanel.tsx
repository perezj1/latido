import { useEffect, useState } from "react";
import { useAuth } from "./auth.ts";
import { DEFAULT_CATALOG } from "./content.ts";
import { demoMode, rpc } from "./state.tsx";
import type { Catalog } from "./domain.ts";
import "./admin.css";
import TechnicalIncidents from "./TechnicalIncidents.tsx";
const KINDS = {
  categories: "Categorías",
  signals: "Señales",
  questions: "Preguntas",
  rules: "Reglas de evaluación",
  verifications: "Comprobaciones",
  sources: "Fuentes oficiales",
  authorities: "Organismos",
  routing: "Orientación de destinatarios",
  templates: "Plantillas bilingües",
  settings: "Protección estadística",
};
const LABELS: Record<string, string> = {
  places: "País relacionado con los hechos",
  id: "Identificador",
  name: "Nombre oficial",
  label: "Nombre",
  active: "Activo",
  question: "Pregunta",
  categories: "Categorías aplicables",
  allow_na: "Permitir «No procede»",
  question_id: "Pregunta relacionada",
  activation: "Respuestas que activan la regla",
  level: "Nivel de atención",
  explanation: "Explicación",
  recommendation: "Recomendación",
  source_id: "Fuente de verificación",
  reviewed_at: "Fecha de revisión",
  category: "Categoría",
  text: "Comprobación",
  url: "Web oficial",
  description: "Descripción",
  spanish_name: "Nombre explicativo en español",
  country: "País",
  canton: "Cantón",
  website: "Web oficial",
  form_url: "Formulario oficial",
  email: "Correo verificado (opcional)",
  channel: "Canal oficial de presentación",
  languages: "Idiomas",
  instructions: "Instrucciones",
  authority_id: "Organismo relacionado",
  countries: "Países de residencia (vacío: cualquiera)",
  services: "Servicios (vacío: cualquiera)",
  incidents: "Incidentes (vacío: cualquiera)",
  cantons: "Cantones (vacío: cualquiera)",
  version: "Versión",
  title_es: "Título en español",
  title_de: "Título en alemán",
  request_es: "Solicitud en español",
  request_de: "Solicitud en alemán",
  min_samples: "Muestra mínima (10–100)",
  cell_min: "Recuento mínimo visible (5–20)",
  rounding: "Redondeo (5–20)",
};
type Metrics = {
  contributions_band: string;
  published_cohorts: number;
  last_published_at: string | null;
  busy_windows: number;
  recent_actions: { action: string; record_id: string; created_at: string }[];
};
export default function AdminPanel() {
  const { authUser } = useAuth(),
    demo = demoMode(),
    [allowed, setAllowed] = useState(demo),
    [catalog, setCatalog] = useState<Catalog>(DEFAULT_CATALOG),
    [kind, setKind] = useState<keyof typeof KINDS>("sources"),
    [record, setRecord] = useState<Record<string, unknown>>({
      ...DEFAULT_CATALOG.sources[0],
    }),
    [message, setMessage] = useState(""),
    [metrics, setMetrics] = useState<Metrics | null>(null),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (demo) return;
    if (!authUser) return;
    let active = true;
    rpc<boolean>("protege_is_admin")
      .then(async (ok) => {
        if (!active) return;
        setAllowed(ok);
        if (!ok) return;
        const [c, m] = await Promise.all([
          rpc<Catalog>("protege_catalog"),
          rpc<Metrics>("protege_admin_metrics"),
        ]);
        if (active) {
          setCatalog(c);
          setMetrics(m);
          setRecord({ ...c.sources[0] });
        }
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      });
    return () => {
      active = false;
    };
  }, [authUser?.id, demo]);
  const entries =
    kind === "settings"
      ? []
      : (catalog[kind] as unknown as Record<string, unknown>[]);
  function chooseKind(next: keyof typeof KINDS) {
    setKind(next);
    setRecord(
      next === "settings"
        ? { ...catalog.settings }
        : { ...(catalog[next][0] || {}) },
    );
  }
  async function save() {
    setBusy(true);
    setMessage("");
    try {
      if (!demo)
        await rpc("protege_admin_save", { p_kind: kind, p_data: record });
      setCatalog((current) =>
        kind === "settings"
          ? { ...current, settings: record as unknown as Catalog["settings"] }
          : {
              ...current,
              [kind]: [
                ...(
                  current[kind] as unknown as Record<string, unknown>[]
                ).filter((r) => r.id !== record.id),
                record,
              ],
            },
      );
      setMessage(
        demo
          ? "Cambio ficticio guardado solo en este panel."
          : "Contenido actualizado. Revisa su presentación antes del lanzamiento.",
      );
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!allowed)
    return (
      <div className="protege-admin">
        <h2>Administración de Protege</h2>
        <p>
          {authUser
            ? "Tu cuenta no tiene acceso administrativo al backend de Protege."
            : "Entra con una cuenta administradora de Latido."}
        </p>
        {message && <p role="alert">{message}</p>}
      </div>
    );
  return (
    <section className="protege-admin">
      <h2>Prevención y contenidos, sin expedientes personales.</h2>
      <p>
        No hay empresas denunciadas, relatos ni documentos de afectados en el
        servidor.
      </p>
      {demo && (
        <div className="admin-notice">
          Panel de demostración: los cambios no se envían a Latido.
        </div>
      )}
      {metrics && (
        <div className="admin-metrics">
          <span>{metrics.contributions_band} aportaciones</span>
          <span>{metrics.published_cohorts} grupos publicados</span>
          <span>{metrics.busy_windows} ventanas con actividad elevada</span>
        </div>
      )}
      <div className="admin-notice">
        Los grupos de Casos se publican solo por tipo de oferta, con supresión y redondeo. Solo pueden
        republicarse cada 24 horas; editar o retirar una aportación no permite
        observar diferencias inmediatas.
      </div>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            if (!demo) await rpc("protege_publish_statistics");
            setMessage(
              demo
                ? "Publicación estadística simulada."
                : "Nueva publicación agregada generada.",
            );
          } catch (e) {
            setMessage((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        Publicar estadísticas protegidas
      </button>
      <label>
        Contenido que quieres gestionar
        <select
          value={kind}
          onChange={(e) => chooseKind(e.target.value as keyof typeof KINDS)}
        >
          {Object.entries(KINDS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {kind !== "settings" && (
        <>
          <label>
            Registro
            <select
              value={String(record.id || "")}
              onChange={(e) =>
                setRecord({ ...entries.find((r) => r.id === e.target.value) })
              }
            >
              {entries.map((r) => (
                <option key={String(r.id)} value={String(r.id)}>
                  {String(
                    r.name || r.label || r.question || r.title_es || r.id,
                  )}
                </option>
              ))}
            </select>
          </label>
          {[
            "sources",
            "authorities",
            "routing",
            "verifications",
            "rules",
            "questions",
          ].includes(kind) && (
            <button
              onClick={() => {
                const next = { ...record, id: "" };
                setRecord(next);
              }}
            >
              Crear un registro a partir del actual
            </button>
          )}
        </>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {Object.entries(record).map(([key, value]) => (
          <label key={key}>
            {LABELS[key] || key}
            {typeof value === "boolean" ? (
              <input
                type="checkbox"
                checked={value}
                onChange={(e) =>
                  setRecord({ ...record, [key]: e.target.checked })
                }
              />
            ) : Array.isArray(value) ? (
              <input
                value={value.join(", ")}
                onChange={(e) =>
                  setRecord({
                    ...record,
                    [key]: e.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                  })
                }
              />
            ) : typeof value === "number" ? (
              <input
                type="number"
                min={
                  key === "min_samples"
                    ? 10
                    : key === "cell_min" || key === "rounding"
                      ? 5
                      : 1
                }
                required
                value={value}
                onChange={(e) =>
                  setRecord({ ...record, [key]: Number(e.target.value) })
                }
              />
            ) : [
                "description",
                "explanation",
                "recommendation",
                "instructions",
                "request_es",
                "request_de",
                "text",
                "question",
              ].includes(key) ? (
              <textarea
                required
                rows={3}
                maxLength={2000}
                value={String(value ?? "")}
                onChange={(e) =>
                  setRecord({ ...record, [key]: e.target.value })
                }
              />
            ) : (
              <input
                type={key === "reviewed_at" ? "date" : "text"}
                required={!["form_url", "email", "canton"].includes(key)}
                maxLength={1000}
                value={String(value ?? "")}
                onChange={(e) =>
                  setRecord({ ...record, [key]: e.target.value })
                }
              />
            )}
          </label>
        ))}
        <button disabled={busy} type="submit">
          Guardar contenido
        </button>
      </form>
      {message && (
        <div role="status" className="admin-notice">
          {message}
        </div>
      )}
      <p>
        Revisa personalmente la fuente, el canal y la fecha antes de activar un
        organismo. No añadas correos que no hayas contrastado. Las plantillas
        mantienen los mismos hechos estructurados en ambos idiomas; este panel
        edita títulos y solicitudes.
      </p>
      {metrics?.recent_actions.length ? (
        <details>
          <summary>Historial administrativo</summary>
          {metrics.recent_actions.map((a, i) => (
            <p key={i}>
              {a.created_at} · {a.action} · {a.record_id}
            </p>
          ))}
        </details>
      ) : null}
      <TechnicalIncidents demo={demo} />
    </section>
  );
}
