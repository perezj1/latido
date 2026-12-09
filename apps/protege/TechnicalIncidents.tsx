import { useEffect, useState } from "react";
import { rpc } from "./state.tsx";
type Incident = {
  id: string;
  category: string;
  status: string;
  created_at: string;
};
export default function TechnicalIncidents({ demo }: { demo: boolean }) {
  const [rows, setRows] = useState<Incident[]>([]),
    [category, setCategory] = useState("fuentes"),
    [message, setMessage] = useState(""),
    [revision, setRevision] = useState(0);
  useEffect(() => {
    if (demo) return;
    rpc<Incident[]>("protege_admin_incidents")
      .then(setRows)
      .catch((e) => setMessage(e.message));
  }, [demo, revision]);
  return (
    <details>
      <summary>Incidencias técnicas sin datos personales</summary>
      <p>
        Registra el área afectada y su resolución. No se guardan relatos,
        usuarios afectados ni expedientes.
      </p>
      <label>
        Área
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {[
            ["fuentes", "Fuentes y enlaces"],
            ["interfaz", "Interfaz"],
            ["auth", "Acceso a cuenta"],
            ["estadisticas", "Estadísticas"],
            ["pdf", "Generación de PDF"],
          ].map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        onClick={async () => {
          try {
            if (demo)
              setRows((r) => [
                ...r,
                {
                  id: crypto.randomUUID(),
                  category,
                  status: "open",
                  created_at: new Date().toISOString(),
                },
              ]);
            else {
              await rpc("protege_admin_incident", { p_category: category });
              setRevision((r) => r + 1);
            }
            setMessage("Incidencia registrada.");
          } catch (e) {
            setMessage((e as Error).message);
          }
        }}
      >
        Registrar incidencia técnica
      </button>
      {rows.map((row) => (
        <p key={row.id}>
          {row.category} · {row.status === "open" ? "Abierta" : "Resuelta"} ·{" "}
          {row.created_at.slice(0, 10)}{" "}
          {row.status === "open" && (
            <button
              onClick={async () => {
                try {
                  if (demo)
                    setRows((r) =>
                      r.map((x) =>
                        x.id === row.id ? { ...x, status: "resolved" } : x,
                      ),
                    );
                  else {
                    await rpc("protege_admin_incident", {
                      p_category: row.category,
                      p_id: row.id,
                    });
                    setRevision((r) => r + 1);
                  }
                } catch (e) {
                  setMessage((e as Error).message);
                }
              }}
            >
              Marcar resuelta
            </button>
          )}
        </p>
      ))}
      {message && (
        <div role="status" className="admin-notice">
          {message}
        </div>
      )}
    </details>
  );
}
