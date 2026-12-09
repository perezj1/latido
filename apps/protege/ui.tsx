import { useState, type ReactNode, type ComponentProps } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, Copy, Info, ShieldCheck } from "lucide-react";
export function PLink({
  to,
  children,
  ...props
}: { to: string; children?: ReactNode } & Omit<
  ComponentProps<typeof Link>,
  "to"
>) {
  const location = useLocation(),
    query = new URLSearchParams(location.search);
  const mode =
    query.get("demo") === "1"
      ? "?demo=1"
      : query.get("live") === "1"
        ? "?live=1"
        : "";
  return (
    <Link to={to + mode} {...props}>
      {children}
    </Link>
  );
}
export function Notice({
  children,
  danger = false,
}: {
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`notice ${danger ? "notice-danger" : ""}`}
      role={danger ? "alert" : "status"}
    >
      <Info size={18} />
      <div>{children}</div>
    </div>
  );
}
export function PageTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-title">
      <span className="eyebrow">
        <ShieldCheck size={15} />
        {eyebrow}
      </span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function CopyButton({
  text,
  label = "Copiar mensaje",
}: {
  text: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");
  return (
    <>
      <button
        type="button"
        className="text-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus("Copiado");
          } catch {
            setStatus("Selecciona y copia el texto manualmente.");
          }
        }}
      >
        {status === "Copiado" ? <Check size={16} /> : <Copy size={16} />}{" "}
        {status || label}
      </button>
    </>
  );
}
export function StepActions({
  back,
  next,
  disabled = false,
  last = false,
}: {
  back?: () => void;
  next: () => void;
  disabled?: boolean;
  last?: boolean;
}) {
  return (
    <div className="question-actions">
      <button
        type="button"
        className="text-link"
        onClick={back}
        disabled={!back}
      >
        Anterior
      </button>
      <button
        type="button"
        className="button primary"
        disabled={disabled}
        onClick={next}
      >
        {last ? "Ver resultado" : "Continuar"}
        <ArrowRight size={17} />
      </button>
    </div>
  );
}
