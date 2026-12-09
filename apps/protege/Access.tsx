import { useEffect, useState } from "react";
import { ArrowLeft, X, Eye, EyeOff, Mail } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.ts";
import { useProtege } from "./state.tsx";
import { Notice, PLink } from "./ui.tsx";
import { ColorIcon } from "./design.tsx";
import latidoLogo from "../../public/favicon.svg?url";
import protegeLogo from "./disenos/logo-protege.svg?url";

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.04 46.98 31.87 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
export function AuthMethods({
  creating = false,
  returnTo = "/",
  onUnavailable,
}: {
  creating?: boolean;
  returnTo?: string;
  onUnavailable: () => void;
}) {
  return (
    <div className="auth-methods">
      <button className="button" onClick={onUnavailable}>
        <GoogleIcon />
        Continuar con Google
      </button>
      <button className="button" onClick={onUnavailable}>
        <img src={latidoLogo} alt="" />
        Continuar con Latido
      </button>
      <PLink
        className="button"
        to={`${creating ? "/crear-cuenta/correo" : "/entrar/correo"}?volver=${encodeURIComponent(returnTo)}`}
      >
        <Mail size={24} />
        Continuar con tu correo
      </PLink>
    </div>
  );
}
export function Access({ origin }: { origin?: string }) {
  const route = useLocation(),
    navigate = useNavigate(),
    { authUser, signIn } = useAuth(),
    { demo, demoMember, setDemoMember } = useProtege(),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [visible, setVisible] = useState(false),
    [consent, setConsent] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  const requested =
    origin || new URLSearchParams(route.search).get("volver") || "/";
  const returnTo = [
    "/experiencia",
    "/cuenta-tu-experiencia",
    "/verifica",
    "/radar",
    "/antes-de-pagar",
    "/ya-he-pagado",
    "/",
  ].includes(requested)
    ? requested
    : "/";
  const embedded = !!origin;
  const path = route.pathname,
    creating = path === "/crear-cuenta/correo",
    emailForm = path.endsWith("/correo"),
    recovering = path === "/recuperar-contrasena",
    review = path === "/revisa-tu-correo";
  const url = (path: string) =>
    `${path}?volver=${encodeURIComponent(returnTo)}`;
  const leave = () =>
    navigate(
      returnTo +
        route.search.replace(/([?&])volver=[^&]*/g, "").replace(/^&/, "?"),
    );
  useEffect(() => {
    setError("");
    setSent(false);
    setPassword("");
    setConsent(false);
  }, [path]);
  useEffect(() => {
    if (authUser || demoMember)
      navigate(
        (returnTo === "/" ? "/mi-cuenta" : returnTo) + (demo ? "?demo=1" : ""),
        { replace: true },
      );
  }, [authUser, demoMember, returnTo]);
  const unavailable = () =>
    setError(
      "Las nuevas cuentas y las conexiones con Google y Latido aún no están disponibles. Puedes seguir usando las herramientas sin cuenta.",
    );
  return (
    <div className="container page auth-page">
      <button
        className="icon-button auth-back"
        aria-label={emailForm || recovering ? "Atrás" : "Cerrar acceso"}
        onClick={leave}
      >
        {emailForm || recovering ? <ArrowLeft /> : <X />}
      </button>
      <section className="panel">
        <h1>
          {embedded
            ? "Tu experiencia protege a otras personas"
            : review
              ? "Revisa tu correo"
              : recovering
                ? "Recupera tu contraseña"
                : emailForm
                  ? creating
                    ? "Crea tu cuenta"
                    : "Entra con tu correo"
                  : "Entra o crea tu cuenta"}
        </h1>
        {embedded ? (
          <>
            <ul className="plain-list">
              <li>1 minuto: solo eliges respuestas.</li>
              <li>Anónimo: sin nombres ni empresas.</li>
              <li>Se suma a las estadísticas de Radar.</li>
            </ul>
            <h2>Entra para empezar</h2>
          </>
        ) : (
          (!emailForm || creating) && (
            <p>
              {review
                ? "Abre el enlace para confirmar tu correo."
                : recovering
                  ? "Recibe un enlace para cambiarla."
                  : creating
                    ? "Solo correo y contraseña. Sin tu nombre."
                    : "Solo la necesitas para contar tu experiencia."}
            </p>
          )
        )}
        {error && (
          <Notice danger>
            {error}
            <button className="text-link" onClick={() => setError("")}>
              Reintentar
            </button>
          </Notice>
        )}
        {review ? (
          <Notice>En esta demostración no se ha enviado ningún correo.</Notice>
        ) : emailForm || recovering ? (
          <form
            className="report-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              if (creating || recovering) {
                if (demo) {
                  if (recovering) setSent(true);
                  else navigate(url("/revisa-tu-correo") + "&demo=1");
                } else unavailable();
                return;
              }
              setBusy(true);
              try {
                if (demo) {
                  setDemoMember(true);
                  return;
                }
                const { error } = await signIn({ email, password });
                if (error)
                  setError(
                    "No se pudo iniciar sesión. Revisa el correo y la contraseña e inténtalo de nuevo.",
                  );
                else leave();
              } catch {
                setError("No se pudo conectar. Inténtalo de nuevo.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Correo
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {!recovering && (
              <label>
                Contraseña
                <div className="password-input">
                  <input
                    aria-label="Contraseña"
                    type={visible ? "text" : "password"}
                    required
                    minLength={creating ? 8 : undefined}
                    autoComplete={
                      creating ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-describedby={creating ? "password-help" : undefined}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={
                      visible ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    aria-pressed={visible}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {creating && (
                  <span id="password-help" className="field-help">
                    Mínimo 8 caracteres.
                  </span>
                )}
              </label>
            )}
            {creating && (
              <label className="check-option">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  Acepto las <PLink to="/condiciones">Condiciones</PLink> y la{" "}
                  <PLink to="/privacidad">Privacidad</PLink>.
                </span>
              </label>
            )}
            {sent ? (
              <div className="notice notice-success" role="status">
                <ColorIcon name="ok" size={28} />
                <div>
                  <b>Enlace enviado</b>
                  <p>
                    Si existe una cuenta con ese correo, recibirás un enlace. En
                    la demostración no se envían correos.
                  </p>
                </div>
              </div>
            ) : (
              <button
                className="button primary"
                disabled={busy || (creating && !consent)}
              >
                {busy
                  ? "Entrando…"
                  : recovering
                    ? "Enviar el enlace"
                    : creating
                      ? "Crear cuenta"
                      : "Entrar"}
              </button>
            )}

            {!creating && !recovering && (
              <PLink className="text-link" to={url("/recuperar-contrasena")}>
                He olvidado la contraseña
              </PLink>
            )}
          </form>
        ) : (
          <>
            <AuthMethods
              creating={creating}
              returnTo={returnTo}
              onUnavailable={unavailable}
            />
            <p className="auth-terms">
              Al continuar aceptas las{" "}
              <PLink to="/condiciones">Condiciones</PLink> y la{" "}
              <PLink to="/privacidad">Privacidad</PLink>.
            </p>
          </>
        )}
        {demo && !review && (
          <button className="button soft" onClick={() => setDemoMember(true)}>
            Probar con una cuenta ficticia
          </button>
        )}
        {emailForm && (
          <p className="auth-switch">
            {creating ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
            <PLink
              to={url(creating ? "/entrar/correo" : "/crear-cuenta/correo")}
            >
              {creating ? "Entrar" : "Crear cuenta"}
            </PLink>
          </p>
        )}
      </section>
    </div>
  );
}
