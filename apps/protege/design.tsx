import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "./disenos/logo-protege.svg?url";
import darkLogo from "./disenos/logo-protege-oscuro.svg?url";
const icons = import.meta.glob("./disenos/iconos/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
export function InstallApp({
  availableOnly = false,
}: {
  availableOnly?: boolean;
}) {
  const [prompt, setPrompt] = useState<Event | null>(null),
    [help, setHelp] = useState(false);
  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);
  if (
    matchMedia("(display-mode: standalone)").matches ||
    (availableOnly && !prompt)
  )
    return null;
  return (
    <>
      <button
        className="install-button"
        onClick={async () => {
          if (prompt) {
            await (prompt as Event & { prompt: () => Promise<void> }).prompt();
            setPrompt(null);
          } else setHelp(!help);
        }}
      >
        <Download size={16} />
        <span>Instalar la app</span>
      </button>
      {help && (
        <div className="install-popover" role="status">
          <button
            className="icon-button"
            aria-label="Cerrar instrucciones"
            onClick={() => setHelp(false)}
          >
            <X size={15} />
          </button>
          En iPhone: Safari → Compartir → Añadir a pantalla de inicio. En
          Android o escritorio: menú del navegador → Instalar aplicación.
        </div>
      )}
    </>
  );
}
export function ColorIcon({
  name,
  size = 40,
}: {
  name: string;
  size?: number;
}) {
  return (
    <img
      className="color-icon"
      data-icon={name}
      src={
        icons[`./disenos/iconos/${name}.svg`] ||
        icons["./disenos/iconos/escudo.svg"]
      }
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  );
}
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`protege-brand ${light ? "light" : ""}`}>
      <img src={light ? darkLogo : logo} width="38" height="44" alt="" />
      <span className="protege-brand-copy">
        <b>Protege</b>
        <small aria-hidden="true">de latido.ch</small>
      </span>
    </span>
  );
}
export const serviceIcons: Record<string, string> = {
  empleo: "maletin",
  vivienda: "casa",
  combinado: "edificio",
  asesoria: "brujula",
  permisos: "pasaporte",
  otros: "documento",
  empresa: "documento",
  agencia: "agencia",
};
export function Option({
  children,
  selected,
  onChange,
  multiple = false,
  icon,
  name = "opcion",
}: {
  children: ReactNode;
  selected: boolean;
  onChange: () => void;
  multiple?: boolean;
  icon?: string;
  name?: string;
}) {
  return (
    <label className={`design-option ${selected ? "is-selected" : ""}`}>
      {icon && <ColorIcon name={icon} size={36} />}
      <span>{children}</span>
      <input
        type={multiple ? "checkbox" : "radio"}
        name={name}
        checked={selected}
        onChange={onChange}
      />
    </label>
  );
}
export function Segment({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value?: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="segment-field">
      <legend>{label}</legend>
      <div className="segment">
        {options.map(([id, text]) => (
          <label key={id} className={value === id ? "is-selected" : ""}>
            <input
              type="radio"
              name={label}
              checked={value === id}
              onChange={() => onChange(id)}
            />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function ChoiceField({
  label,
  value,
  options,
  onChange,
  icons = false,
  compact = false,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
  icons?: boolean;
  compact?: boolean;
}) {
  return (
    <fieldset className="choice-field">
      <legend>{label}</legend>
      <div className={compact ? "chips" : "option-list"}>
        {options.map(([id, text]) =>
          compact ? (
            <label
              key={id}
              className={`chip ${value === id ? "selected" : ""}`}
            >
              <input
                className="sr-only"
                type="radio"
                name={label}
                checked={value === id}
                onChange={() => onChange(id)}
              />
              {text}
            </label>
          ) : (
            <Option
              key={id}
              name={label}
              selected={value === id}
              onChange={() => onChange(id)}
              icon={icons ? serviceIcons[id] : undefined}
            >
              {text}
            </Option>
          ),
        )}
      </div>
    </fieldset>
  );
}
export function StepHeader({
  tool,
  step,
  total,
  title,
  back,
  exit,
  beforeExit,
}: {
  tool: string;
  step: number;
  total: number;
  title: string;
  back?: () => void;
  exit?: string;
  beforeExit?: () => boolean;
}) {
  const navigate = useNavigate(),
    location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document
      .querySelector<HTMLElement>(".step-heading")
      ?.focus({ preventScroll: true });
  }, [step]);
  const destination =
    exit ||
    (tool === "Antes de pagar"
      ? "/comprobar"
      : tool === "Ya he pagado"
        ? "/ya-he-pagado"
        : "/");
  const leave = () => {
    if (!beforeExit || beforeExit()) navigate(destination + location.search);
  };
  return (
    <div className="step-header">
      <div className="step-top">
        <button
          className="icon-button"
          aria-label="Atrás"
          onClick={back || leave}
        >
          <ArrowLeft />
        </button>
        <b>{tool}</b>
        <button
          className="icon-button"
          aria-label="Cerrar herramienta"
          onClick={leave}
        >
          <X />
        </button>
      </div>
      <div className="step-meta">
        <span>
          Paso {step + 1} de {total}
        </span>
      </div>
      <div
        className="step-progress"
        aria-label={`Paso ${step + 1} de ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i <= step ? "filled" : ""} />
        ))}
      </div>
    </div>
  );
}
export function PageHeader({
  title,
  to = "/",
  back,
  closeTo,
}: {
  title: string;
  to?: string;
  back?: () => void;
  closeTo?: string;
}) {
  const navigate = useNavigate(),
    route = useLocation();
  return (
    <div className="page-header">
      <div className="container">
        <button
          className="icon-button"
          aria-label="Atrás"
          onClick={back || (() => navigate(to + route.search))}
        >
          <ArrowLeft />
        </button>
        <b>{title}</b>
        {closeTo ? (
          <button
            className="icon-button"
            aria-label="Cerrar herramienta"
            onClick={() => navigate(closeTo + route.search)}
          >
            <X />
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
export function Note({
  children,
  privacy = false,
}: {
  children: ReactNode;
  privacy?: boolean;
}) {
  return (
    <div className="design-note">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        {privacy ? (
          <>
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V6a4 4 0 0 1 8 0v4" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v6m0-10v1" />
          </>
        )}
      </svg>
      <div>{children}</div>
    </div>
  );
}
export function TabIcon({ name }: { name: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "Inicio" ? (
        <>
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
          <path d="M9 21v-8h6v8" />
        </>
      ) : name === "Comprobar" ? (
        <>
          <path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7Z" />
          <path d="m8 12 3 3 5-6" />
        </>
      ) : name === "Radar" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <path d="m12 12 7-7" />
          <circle cx="12" cy="12" r="1" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m-12.8 0 3.6-3.6m5.6-5.6 3.6-3.6" />
        </>
      )}
    </svg>
  );
}
export function LinkRow({
  icon,
  title,
  text,
  children,
}: {
  icon: string;
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <ColorIcon name={icon} size={48} />
      <span className="link-row-copy">
        <b>{title}</b>
        {text && <small>{text}</small>}
        {children}
      </span>
      <ArrowRight size={20} />
    </>
  );
}
export function Skeleton() {
  return (
    <div className="container page skeleton" role="status">
      <span>Abriendo herramienta…</span>
      <i />
      <i />
      <i />
    </div>
  );
}
