import { ArrowRight, Check } from "lucide-react";
import { Brand, ColorIcon } from "./design.tsx";
import { PLink } from "./ui.tsx";
import { InformationNotice, FOOTER_NOTICE } from "./InformationNotice.tsx";
import "./landing.css";
export default function Landing() {
  return (
    <div className="protege-landing">
      <section className="landing-header">
        <div className="landing-wrap landing-nav">
          <PLink to="/" aria-label="Protege, inicio">
            <Brand light />
          </PLink>
          <PLink className="landing-enter" to="/entrar">
            Entrar
          </PLink>
        </div>
        <div className="landing-wrap landing-hero-grid">
          <div>
            <h1>
              Antes de decidir,
              <br />
              compruébalo.
            </h1>
            <p>
              ¿Te ofrecen trabajo o vivienda en Suiza? Mira si hay señales de
              riesgo. Es gratis y anónimo.
            </p>
            <div className="landing-ctas">
              <PLink className="button secondary" to="/">
                Comprobar mi oferta <ArrowRight size={20} />
              </PLink>
              <PLink className="landing-paid-link" to="/ya-he-pagado">
                Ya he pagado
              </PLink>
            </div>
          </div>
          <div
            className="landing-visual"
            aria-hidden="true"
            ref={(node) => {
              node?.setAttribute("inert", "");
            }}
          >
            <div className="landing-phone">
              <div className="mock-progress">
                <span />
              </div>
              <ColorIcon name="documento" size={94} />
              <b>
                ¿Tienes un
                <br />
                contrato escrito?
              </b>
              <div className="mock-answer">Sí</div>
              <div className="mock-answer">No</div>
              <span>No lo sé</span>
            </div>
          </div>
        </div>
      </section>
      <div className="landing-wrap">
        <section className="landing-advance" aria-labelledby="advance-warning">
          <ColorIcon name="alto" size={48} />
          <div>
            <h2 id="advance-warning">
              No es normal que te pidan dinero por adelantado
            </h2>
            <p>
              Si te piden un pago por adelantado, es siempre una señal de
              alerta.
            </p>
          </div>
        </section>
      </div>
      <section className="landing-section">
        <div className="landing-wrap">
          <h2>Cómo funciona</h2>
          <ol className="landing-steps">
            {[
              ["Responde", "Una pregunta por pantalla.", "chat"],
              [
                "Mira las señales",
                "Te decimos qué vemos y por qué.",
                "verifica",
              ],
              [
                "Contrasta",
                "Infórmate por tu cuenta antes de decidir.",
                "portal",
              ],
            ].map(([title, text, icon], i) => (
              <li key={title} className="panel">
                <span className="landing-number">{i + 1}</span>
                <ColorIcon name={icon} size={56} />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <InformationNotice landing />
        </div>
      </section>
      <section className="landing-section landing-paid">
        <div className="landing-wrap">
          <ColorIcon name="banco" size={72} />
          <div>
            <h2>¿Ya has pagado?</h2>
            <p>
              Llama a tu banco cuanto antes. Te decimos qué decir y preparamos
              tus documentos.
            </p>
            <PLink to="/ya-he-pagado" className="button primary">
              Qué hago ahora <ArrowRight size={18} />
            </PLink>
          </div>
        </div>
      </section>
      <section className="landing-section">
        <div className="landing-wrap">
          <h2>Privacidad</h2>
          <div className="landing-privacy">
            {[
              [
                "Sin cuenta",
                "Solo la necesitas para contar tu caso.",
                "perfil",
              ],
              ["Tus documentos, contigo", "No salen de tu móvil.", "candado"],
              ["Casos anónimos", "Sin nombres ni empresas.", "cuenta"],
            ].map(([title, text, icon]) => (
              <article className="panel" key={title}>
                <ColorIcon name={icon} size={54} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="landing-section landing-muted">
        <div className="landing-wrap landing-faq">
          <h2>Preguntas</h2>
          {[
            ["¿Cuánto cuesta?", "Nada. Protege es gratis."],
            [
              "¿Me dice si una oferta es un fraude?",
              "No. Te enseña las señales y qué te falta comprobar. Es solo información: contrástala siempre.",
            ],
            [
              "¿Quién está detrás?",
              "Latido.ch, la comunidad hispanohablante en Suiza.",
            ],
          ].map(([question, answer], i) => (
            <details key={question} className="panel" open={i === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <PLink to="/" aria-label="Protege, inicio">
            <Brand />
          </PLink>
          <nav aria-label="Información de Protege">
            <PLink to="/privacidad">Privacidad</PLink>
            <PLink to="/condiciones">Condiciones</PLink>
            <PLink to="/contacto">Contacto</PLink>
            <a href="https://latido.ch">Latido.ch</a>
          </nav>
          <p>{FOOTER_NOTICE}</p>
        </div>
      </footer>
    </div>
  );
}
