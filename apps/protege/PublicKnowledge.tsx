import { useState } from "react";
import knowledge from "./data/public-knowledge.json";
import { PLink, PageTitle } from "./ui.tsx";
import { SERVICES } from "./domain.ts";

function relevant(
  pattern: (typeof knowledge.patterns)[number],
  service: string,
) {
  return (
    service === "todos" ||
    pattern.service_type === service ||
    (service === "combinado" &&
      ["empleo", "vivienda"].includes(pattern.service_type))
  );
}
export function PublicPatterns({
  service,
  signals = [],
  full = false,
}: {
  service: string;
  signals?: string[];
  full?: boolean;
}) {
  const rows = knowledge.patterns
    .filter((p) => relevant(p, service))
    .map((p) => ({
      ...p,
      shared: p.matching_signals.filter((signal) => signals.includes(signal)),
    }))
    .sort((a, b) => b.shared.length - a.shared.length);
  return (
    <section className="panel public-patterns">
      <h2>Patrones documentados</h2>
      <p>
        Alertas y guías de fuentes públicas suizas. No son experiencias
        aportadas a Protege ni indican la probabilidad de que tu oferta sea un
        fraude.
      </p>
      {(full ? rows : rows.slice(0, 3)).map((p) => (
        <article key={p.id}>
          <h3>{p.title_es}</h3>
          <p>{p.summary_es}</p>
          {p.shared.length > 0 && (
            <small>
              Comparte{" "}
              {p.shared.length === 1
                ? "una señal de tus respuestas"
                : `${p.shared.length} señales de tus respuestas`}
              . Comprueba el contexto.
            </small>
          )}
          <p>
            <b>Qué comprobar:</b> {p.supplementary_question_es}
          </p>
          <div className="public-pattern-sources">
            {p.source_ids.map((id) => {
              const source = knowledge.sources.find((s) => s.id === id)!;
              return (
                <a key={id} href={source.url} target="_blank" rel="noreferrer">
                  {source.publisher}
                  {source.published_at
                    ? ` · ${new Date(source.published_at + "T12:00:00Z").toLocaleDateString("es-CH")}`
                    : ""}
                </a>
              );
            })}
          </div>
        </article>
      ))}
      {!rows.length && (
        <p>
          Todavía no hemos incorporado patrones específicos de esta categoría.
          Puedes revisar las comprobaciones y fuentes oficiales.
        </p>
      )}
      {!full && (
        <PLink className="text-link" to="/patrones">
          Ver todos los patrones y sus fuentes
        </PLink>
      )}
      <small>
        Fuentes revisadas:{" "}
        {new Date(knowledge.reviewed_at + "T12:00:00Z").toLocaleDateString(
          "es-CH",
        )}
        .
      </small>
    </section>
  );
}
export function PublicKnowledge() {
  const [service, setService] = useState("todos");
  const source = knowledge.sources.find((s) => s.id === "ofs-spc-2025")!;
  return (
    <div className="container page compact-page">
      <PageTitle eyebrow="FUENTES PÚBLICAS" title="Patrones y fuentes públicas">
        Compara las señales de una oferta con formas de fraude documentadas en
        Suiza.
      </PageTitle>
      <label className="knowledge-filter">
        Tipo de oferta
        <select value={service} onChange={(e) => setService(e.target.value)}>
          <option value="todos">Todos</option>
          {Object.entries(SERVICES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <PublicPatterns service={service} full />
      <section className="panel public-patterns">
        <h2>Contexto oficial en Suiza</h2>
        <p>
          La estadística policial de 2025 recoge 632 infracciones por anuncios
          inmobiliarios fraudulentos. Son infracciones registradas a escala
          nacional, no personas, ofertas revisadas ni experiencias de Protege.
        </p>
        <details>
          <summary>Evolución de anuncios inmobiliarios fraudulentos</summary>
          <ul>
            {knowledge.statistics
              .filter((s) => s.metric === "anuncios_inmobiliarios_fraudulentos")
              .map((s) => (
                <li key={s.year}>
                  {s.year}: {s.value} infracciones registradas
                </li>
              ))}
          </ul>
        </details>
        <a
          className="text-link"
          href={source.url + "#page=74"}
          target="_blank"
          rel="noreferrer"
        >
          OFS · Estadística policial 2025, tabla 41, página 72
        </a>
        <p>
          Estas cifras no se suman a las aportaciones ni permiten calcular el
          riesgo individual. El Radar de experiencias crecerá con los datos
          compartidos por la comunidad.
        </p>
      </section>
    </div>
  );
}
