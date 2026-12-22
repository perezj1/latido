import { Info } from "lucide-react";
export const INFORMATION_BODY =
  "No debe usarse para tomar una decisión. Eres responsable de informarte, de contrastar la información, de tus decisiones y de sus consecuencias.";
export const INFORMATION_SHORT =
  "Esta web es solo informativa. No debe usarse para tomar una decisión.";
export const FOOTER_NOTICE =
  "Protege es una herramienta de latido.ch, no es un servicio oficial y no certifica ofertas. Es solo informativa y no debe usarse para tomar una decisión.";
export function InformationNotice({
  short = false,
  landing = false,
}: {
  short?: boolean;
  landing?: boolean;
}) {
  return short ? (
    <p className="information-short">
      <Info size={16} aria-hidden="true" />
      {INFORMATION_SHORT}
    </p>
  ) : (
    <aside className="information-notice" aria-label="Aviso informativo">
      <Info size={22} aria-hidden="true" />
      <div>
        <h2>
          {landing ? "Esta web es solo informativa" : "Es solo información."}
        </h2>
        <p>{INFORMATION_BODY}</p>
      </div>
    </aside>
  );
}
