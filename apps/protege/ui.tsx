import {
  useEffect,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, Copy, Info, ShieldCheck } from "lucide-react";
import { ColorIcon, Note } from "./design.tsx";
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
  const target = new URL(to, window.location.origin);
  if (query.get("demo") === "1") target.searchParams.set("demo", "1");
  else if (query.get("live") === "1") target.searchParams.set("live", "1");
  return (
    <Link to={target.pathname + target.search + target.hash} {...props}>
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
  if (!danger) return <Note>{children}</Note>;
  return (
    <div
      className={`notice ${danger ? "notice-danger" : ""}`}
      role={danger ? "alert" : "status"}
    >
      <ColorIcon name={danger ? "alerta" : "info"} size={28} />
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
  primary = false,
  feedback,
}: {
  text: string;
  label?: string;
  primary?: boolean;
  feedback?: string;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 4000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <>
      <button
        type="button"
        className={primary ? "button primary" : "text-link"}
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
      {status && (
        <span className="sr-only" role="status">
          {status}
        </span>
      )}
      {status === "Copiado" && feedback && (
        <div className="status-toast" role="status">
          {feedback}
        </div>
      )}
    </>
  );
}
export function StepActions({
  back,
  next,
  disabled = false,
  last = false,
  nextLabel,
}: {
  back?: () => void;
  next: () => void;
  disabled?: boolean;
  last?: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="question-actions">
      <button
        type="button"
        className="button primary"
        disabled={disabled}
        aria-disabled={disabled}
        onClick={next}
      >
        {nextLabel || (last ? "Ver el resultado" : "Siguiente")}
        <ArrowRight size={17} />
      </button>
    </div>
  );
}
