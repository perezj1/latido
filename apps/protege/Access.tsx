import { authReturn } from "./authReturn.ts";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  X,
  Eye,
  EyeOff,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.ts";
import { useProtege } from "./state.tsx";
import { Notice, PLink } from "./ui.tsx";
import latidoLogo from "../../public/favicon.svg?url";
import { Brand, ColorIcon } from "./design.tsx";
import { supabase } from "../../src/lib/supabase.js";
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
const returnPaths = [
  "/",
  "/experiencia",
  "/cuenta-tu-experiencia",
  "/radar",
  "/mi-cuenta",
  "/contar",
  "/casos",
];
const pendingType = ["signup", "magiclink", "recovery"].includes(
  authReturn.type,
)
  ? authReturn.type
  : "magiclink";
let pendingToken = authReturn.token;
let pendingCode = authReturn.code;
const pendingReturn = authReturn.returnTo;
async function access(body: Record<string, string>) {
  const { data, error } = await supabase.functions.invoke("protege-auth", {
    body,
  });
  if (error) {
    let message = "No se pudo conectar. Inténtalo de nuevo.";
    try {
      message = (await error.context.json()).error || message;
    } catch {}
    throw new Error(message);
  }
  return data;
}
const base64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
export function Access({ origin }: { origin?: string }) {
  const route = useLocation(),
    navigate = useNavigate(),
    { authUser } = useAuth();
  const { demo, demoMember, setDemoMember } = useProtege();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [repeat, setRepeat] = useState("");
  const [visible, setVisible] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [consent, setConsent] = useState(false),
    [resetting, setResetting] = useState(false);
  const callback = route.pathname === "/auth/callback",
    confirming = route.pathname === "/confirmar";
  const creating = route.pathname.startsWith("/crear-cuenta"),
    recovery = route.pathname === "/recuperar-contrasena";
  const latido = route.pathname === "/entrar/latido",
    emailForm =
      route.pathname === "/entrar/correo" ||
      route.pathname === "/crear-cuenta/correo" ||
      latido ||
      recovery;
  const entry =
    !emailForm &&
    !confirming &&
    !callback &&
    !sent &&
    route.pathname !== "/revisa-tu-correo";
  const requested =
    origin ||
    new URLSearchParams(route.search).get("volver") ||
    (confirming ? pendingReturn : "/");
  const returnTo = returnPaths.includes(requested) ? requested : "/";
  const review = sent || route.pathname === "/revisa-tu-correo";
  const backendReturn =
    returnTo === "/contar"
      ? "/experiencia"
      : returnTo === "/casos"
        ? "/radar"
        : returnTo;
  const query =
    (demo ? "demo=1&" : "") + "volver=" + encodeURIComponent(returnTo);
  const path = (value: string) => value + "?" + query;
  const running = useRef(false);
  useEffect(() => {
    setError(
      new URLSearchParams(route.search).get("error") === "google"
        ? "No se pudo completar el acceso con Google. Inténtalo de nuevo o entra con tu correo."
        : "",
    );
    setSent(false);
    setPassword("");
    setRepeat("");
    setConsent(false);
    setVisible(false);
  }, [route.pathname, route.search]);
  useEffect(() => {
    if (!confirming && !callback && (authUser || demoMember))
      navigate(returnTo + (demo ? "?demo=1" : ""), { replace: true });
  }, [authUser, demoMember, returnTo, confirming, callback, demo, navigate]);
  async function acceptSession(session: {
    access_token: string;
    refresh_token: string;
  }) {
    const result = await supabase.auth.setSession(session);
    if (result.error)
      throw new Error("No se pudo guardar la sesión. Inténtalo de nuevo.");
  }
  useEffect(() => {
    if (!callback || running.current) return;
    running.current = true;
    (async () => {
      setBusy(true);
      try {
        const verifier =
          sessionStorage.getItem("protege.google.verifier") || "";
        if (authReturn.error || !pendingCode || !verifier)
          throw new Error(
            "Vuelve a iniciar el acceso con Google desde este dispositivo.",
          );
        const data = await access({
          action: "google_finish",
          code: pendingCode,
          verifier,
        });
        await acceptSession(data.session);
        pendingCode = "";
        sessionStorage.removeItem("protege.google.verifier");
        navigate(
          (returnPaths.includes(data.return_to) ? data.return_to : "/") +
            (["localhost", "127.0.0.1"].includes(location.hostname)
              ? "?live=1"
              : ""),
          { replace: true },
        );
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    })();
  }, [callback, navigate]);
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    await act(async () => {
      if (demo) {
        setError(
          "En la demostración no se conecta ninguna cuenta de Google. Puedes probar con una cuenta ficticia.",
        );
        return;
      }
      const verifier = base64(crypto.getRandomValues(new Uint8Array(32)));
      const challenge = base64(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(verifier),
          ),
        ),
      );
      sessionStorage.setItem("protege.google.verifier", verifier);
      const data = await access({
        action: "google_start",
        challenge,
        return_to: backendReturn,
      });
      const target = new URL(data.url);
      if (
        target.origin !== new URL(import.meta.env.VITE_SUPABASE_URL).origin ||
        target.pathname !== "/auth/v1/authorize"
      )
        throw new Error("No se pudo abrir Google.");
      window.location.assign(target.href);
    });
  }
  async function submit(action: string) {
    await act(async () => {
      if (demo) {
        if (action === "login") setDemoMember(true);
        else setSent(true);
        return;
      }
      const data = await access({
        action,
        email,
        password,
        method: latido ? "latido" : "email",
        return_to: backendReturn,
      });
      if (data.session) {
        await acceptSession(data.session);
        navigate(returnTo, { replace: true });
      } else setSent(true);
    });
  }
  async function confirm() {
    await act(async () => {
      const data = await access({
        action: "verify",
        token_hash: pendingToken,
        token_type: pendingType,
      });
      await acceptSession(data.session);
      pendingToken = "";
      if (pendingType === "recovery") setResetting(true);
      else navigate(returnTo, { replace: true });
    });
  }
  const title = callback
    ? "Completando el acceso"
    : resetting
      ? "Elige una contraseña nueva"
      : confirming
        ? pendingType === "recovery"
          ? "Recupera tu contraseña"
          : "Confirma tu acceso"
        : review
          ? "Revisa tu correo"
          : creating
            ? "Crea tu cuenta"
            : recovery
              ? "Recupera tu contraseña"
              : latido
                ? "Entra con tu cuenta de Latido"
                : emailForm
                  ? "Entra con tu correo"
                  : "Entra";
  const passwordField = (label = "Contraseña", newPassword = false) => (
    <label>
      {label}
      <span className="password-input">
        <input
          type={visible ? "text" : "password"}
          required
          minLength={newPassword ? 8 : undefined}
          maxLength={256}
          autoComplete={newPassword ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className="icon-button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </span>
    </label>
  );
  return (
    <div
      className={`container page auth-page ${entry ? "auth-choice" : "auth-form-page"}`}
    >
      {entry && <div className="latido-band auth-band" aria-hidden="true" />}
      <button
        className="icon-button auth-back"
        aria-label="Cerrar acceso"
        onClick={() =>
          navigate(
            ([
              "/contar",
              "/experiencia",
              "/cuenta-tu-experiencia",
              "/mi-cuenta",
            ].includes(returnTo)
              ? "/casos"
              : returnTo) + (demo ? "?demo=1" : ""),
          )
        }
      >
        <X />
      </button>
      <section className="panel">
        <div className="auth-entry-heading">
          <PLink className="auth-brand" to="/" aria-label="Protege, inicio">
            <Brand light={entry} />
          </PLink>
          {entry && (
            <>
              <h1>{title}</h1>
              <p>Solo hace falta para contar tu caso.</p>
            </>
          )}
        </div>
        {entry && (
          <div
            className="auth-mode"
            role="tablist"
            aria-label="Acceso a Protege"
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const create =
                event.key === "End" || (event.key !== "Home" && !creating);
              navigate(path(create ? "/crear-cuenta" : "/entrar"));
              requestAnimationFrame(() =>
                document
                  .getElementById(create ? "auth-tab-create" : "auth-tab-enter")
                  ?.focus(),
              );
            }}
          >
            <button
              id="auth-tab-enter"
              role="tab"
              type="button"
              aria-selected={!creating}
              tabIndex={creating ? -1 : 0}
              aria-controls="auth-method-panel"
              onClick={() => navigate(path("/entrar"))}
            >
              Entrar
            </button>
            <button
              id="auth-tab-create"
              role="tab"
              type="button"
              aria-selected={creating}
              tabIndex={creating ? 0 : -1}
              aria-controls="auth-method-panel"
              onClick={() => navigate(path("/crear-cuenta"))}
            >
              Crear cuenta
            </button>
          </div>
        )}
        <div
          id="auth-method-panel"
          role={entry ? "tabpanel" : undefined}
          aria-labelledby={
            entry
              ? creating
                ? "auth-tab-create"
                : "auth-tab-enter"
              : undefined
          }
        >
          {!entry && <h1>{title}</h1>}
          {error && <Notice danger>{error}</Notice>}
          {callback ? (
            <>
              <p role="status">
                {busy
                  ? "Estamos confirmando tu cuenta de Google…"
                  : "Puedes volver a elegir cómo entrar."}
              </p>
              {!busy && (
                <PLink className="button primary" to={path("/entrar")}>
                  Volver al acceso
                </PLink>
              )}
            </>
          ) : resetting ? (
            <>
              <p>
                Usa al menos 8 caracteres. Si esta cuenta también es de Latido,
                la contraseña cambia para ambos.
              </p>
              <form
                className="report-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void act(async () => {
                    if (password !== repeat)
                      throw new Error("Las contraseñas no coinciden.");
                    const r = await supabase.auth.updateUser({ password });
                    if (r.error)
                      throw new Error(
                        "No se pudo cambiar la contraseña. Prueba con otra de al menos 8 caracteres.",
                      );
                    navigate(returnTo, { replace: true });
                  });
                }}
              >
                {passwordField("Nueva contraseña", true)}
                <label>
                  Repite la contraseña
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={256}
                    autoComplete="new-password"
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value)}
                  />
                </label>
                <button className="button primary" disabled={busy}>
                  {busy ? "Guardando…" : "Guardar contraseña"}
                </button>
              </form>
            </>
          ) : confirming ? (
            <>
              <p>
                Confirma que has solicitado este acceso a Protege de latido.ch
                desde este dispositivo.
              </p>
              {pendingToken ? (
                <button
                  className="button primary"
                  disabled={busy}
                  onClick={confirm}
                >
                  {busy
                    ? "Confirmando…"
                    : pendingType === "recovery"
                      ? "Recuperar contraseña"
                      : "Confirmar acceso"}
                </button>
              ) : (
                <Notice>
                  El enlace no está disponible o ya se ha usado. Solicita uno
                  nuevo.
                </Notice>
              )}
              <PLink className="text-link" to={path("/entrar")}>
                Volver al acceso
              </PLink>
            </>
          ) : review ? (
            <>
              <Notice>
                {demo
                  ? "En esta demostración no se ha enviado ningún correo."
                  : recovery
                    ? "Si existe una cuenta con ese correo, recibirás un enlace para cambiar la contraseña. Revisa también la carpeta de spam."
                    : creating
                      ? "Si el correo es nuevo, recibirás un enlace para confirmar tu cuenta. Si ya tenías cuenta, entra con ella o recupera la contraseña."
                      : "Te hemos enviado un enlace de un solo uso. Ábrelo y pulsa «Confirmar acceso». Revisa también la carpeta de spam."}
              </Notice>
              <PLink className="button soft" to={path("/entrar")}>
                Volver al acceso
              </PLink>
              <button className="text-link" onClick={() => setSent(false)}>
                Usar otro correo o pedir un enlace nuevo
              </button>
            </>
          ) : !emailForm ? (
            <>
              <div className="auth-methods">
                <button
                  className="button"
                  aria-label={
                    creating ? "Crear cuenta con Google" : "Entrar con Google"
                  }
                  disabled={busy}
                  onClick={google}
                >
                  <span className="auth-method-icon">
                    <GoogleIcon />
                  </span>
                  <span>{busy ? "Abriendo Google…" : "Con Google"}</span>
                  <ChevronRight className="auth-method-arrow" />
                </button>
                <PLink
                  className="button"
                  aria-label={
                    creating ? "Crear cuenta con Latido" : "Entrar con Latido"
                  }
                  to={path("/entrar/latido")}
                >
                  <span className="auth-method-icon">
                    <img src={latidoLogo} alt="" aria-hidden="true" />
                  </span>
                  <span>Con Latido</span>
                  <ChevronRight className="auth-method-arrow" />
                </PLink>
                <PLink
                  className="button"
                  aria-label={
                    creating
                      ? "Crear cuenta con tu correo"
                      : "Entrar con tu correo"
                  }
                  to={path(
                    creating ? "/crear-cuenta/correo" : "/entrar/correo",
                  )}
                >
                  <span className="auth-method-icon">
                    <ColorIcon name="carta" size={26} />
                  </span>
                  <span>Con tu correo</span>
                  <ChevronRight className="auth-method-arrow" />
                </PLink>
              </div>
            </>
          ) : (
            <>
              <PLink className="text-link auth-other" to={path("/entrar")}>
                <ArrowLeft size={17} /> Otras formas de entrar
              </PLink>
              <p>
                {creating
                  ? "Crea una cuenta privada para guardar y gestionar tus aportaciones."
                  : recovery
                    ? "Te enviaremos un enlace para elegir una contraseña nueva."
                    : latido
                      ? "Usa el mismo correo y contraseña que en latido.ch. No necesitas crear otra cuenta."
                      : "Usa tu correo y contraseña. También puedes entrar con un enlace."}
              </p>
              <form
                className="report-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(
                    recovery ? "recovery" : creating ? "signup" : "login",
                  );
                }}
              >
                <label>
                  Correo
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                {!recovery && passwordField("Contraseña", creating)}
                {creating && (
                  <>
                    <small className="auth-password-help">
                      Al menos 8 caracteres.
                    </small>
                    <label className="check-option">
                      <input
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                      />
                      <span>
                        Acepto las <PLink to="/condiciones">Condiciones</PLink>{" "}
                        y la <PLink to="/privacidad">Privacidad</PLink>.
                      </span>
                    </label>
                  </>
                )}
                <button
                  className="button primary"
                  disabled={busy || (creating && !consent)}
                >
                  {busy
                    ? "Un momento…"
                    : recovery
                      ? "Enviar enlace de recuperación"
                      : creating
                        ? "Crear cuenta"
                        : "Iniciar sesión"}
                </button>
              </form>
              {!recovery && !creating && (
                <div className="auth-alternatives">
                  <PLink
                    className="text-link"
                    to={path("/recuperar-contrasena")}
                  >
                    He olvidado mi contraseña
                  </PLink>
                  <button
                    className="text-link"
                    disabled={busy}
                    onClick={() => {
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                        setError("Escribe tu correo para recibir el enlace.");
                        return;
                      }
                      void submit("request");
                    }}
                  >
                    Enviar enlace para entrar
                  </button>
                </div>
              )}
              <p className="auth-switch">
                {creating ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
                <PLink
                  to={path(
                    creating ? "/entrar/correo" : "/crear-cuenta/correo",
                  )}
                >
                  {creating ? "Iniciar sesión" : "Crear cuenta"}
                </PLink>
              </p>
            </>
          )}
        </div>
        <p className="auth-privacy">
          <LockKeyhole size={15} />
          {entry
            ? "No mostramos tu nombre ni tu correo."
            : "Tu correo no se publica en Radar."}
        </p>
        {!confirming && !callback && !review && (
          <p className="auth-terms">
            Al continuar aceptas las{" "}
            <PLink to="/condiciones">Condiciones</PLink> y la{" "}
            <PLink to="/privacidad">Privacidad</PLink>.
          </p>
        )}
        {demo && !review && !confirming && !callback && (
          <button
            className="button soft auth-demo"
            onClick={() => setDemoMember(true)}
          >
            Probar con una cuenta ficticia
          </button>
        )}
      </section>
    </div>
  );
}
