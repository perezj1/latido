import {
  SERVICES,
  CHANNELS,
  OUTCOMES,
  REFUNDS,
  blankExperience,
  type Experience,
  type Service,
  type Template,
} from "./domain.ts";
export type Language = "es" | "de";
export type Payment = {
  id: string;
  date: string;
  amount: string;
  recovered: string;
  currency: "CHF" | "EUR";
  method: "transferencia" | "tarjeta" | "efectivo" | "otro";
  reference: string;
};
export type LocalEvidence = { id: string; file: File };
export type CaseDraft = {
  incident: "servicio" | "digital" | "intermediacion";
  country: "CH" | "ES" | "otro";
  place_country: "CH" | "ES" | "otro";
  canton: string;
  language: Language;
  person: string;
  address: string;
  email: string;
  other_party: string;
  other_contact: string;
  service: Service;
  channel: keyof typeof CHANNELS;
  requested_range: Experience["requested_amount_range"];
  requested_currency: "CHF" | "EUR";
  contract_date: string;
  promised_date: string;
  outcome: keyof typeof OUTCOMES;
  refund: Experience["refund_outcome"];
  claims: "ninguna" | "solicitada" | "respuesta" | "sin_respuesta";
  claim_date: string;
  free_es: string;
  free_de: string;
  payments: Payment[];
  evidence: LocalEvidence[];
  document: string;
  signals: string[];
};
export const newCase = (): CaseDraft => ({
  incident: "servicio",
  country: "CH",
  place_country: "CH",
  canton: "",
  language: "es",
  person: "",
  address: "",
  email: "",
  other_party: "",
  other_contact: "",
  service: "empleo",
  channel: "mensajeria",
  requested_range: "medio",
  requested_currency: "CHF",
  contract_date: "",
  promised_date: "",
  outcome: "no_recibido",
  refund: "no_solicitada",
  claims: "ninguna",
  claim_date: "",
  free_es: "",
  free_de: "",
  payments: [],
  evidence: [],
  document: "complete",
  signals: [],
});
export function parseCents(value: string): number {
  if (!/^\d{1,8}([.,]\d{1,2})?$/.test(value))
    throw new Error(
      "Escribe un importe positivo con un máximo de dos decimales.",
    );
  const [whole, decimal = ""] = value.replace(",", ".").split(".");
  return Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
}
export function paymentTotals(payments: Payment[]) {
  const result = {
    CHF: { paid: 0, recovered: 0, pending: 0 },
    EUR: { paid: 0, recovered: 0, pending: 0 },
  };
  for (const payment of payments) {
    const paid = parseCents(payment.amount),
      recovered = parseCents(payment.recovered || "0");
    if (recovered > paid)
      throw new Error(
        "Lo recuperado no puede superar el pago en esa operación.",
      );
    result[payment.currency].paid += paid;
    result[payment.currency].recovered += recovered;
    result[payment.currency].pending += paid - recovered;
  }
  return result;
}
export function statisticFromCase(
  draft: CaseDraft,
  currency: "CHF" | "EUR",
): Experience {
  const totals = paymentTotals(draft.payments);
  return {
    ...blankExperience(),
    service_type: draft.service,
    contact_channel: draft.channel,
    requested_amount_range: draft.requested_range,
    currency,
    payment_made: totals[currency].paid > 0,
    service_outcome:
      totals[currency].paid > 0
        ? draft.outcome === "no_contrato"
          ? "pendiente"
          : draft.outcome
        : "no_contrato",
    refund_outcome: totals[currency].paid > 0 ? draft.refund : "no_aplica",
    signals: draft.signals.filter((s) => typeof s === "string"),
    personal_confirmed: false,
  };
}
const servicesDE: Record<Service, string> = {
  empleo: "Arbeitsvermittlung",
  vivienda: "Unterkunft",
  combinado: "Arbeit und Unterkunft",
  asesoria: "Beratung",
  permisos: "Bewilligungen und Dokumente",
  otros: "Sonstige Dienstleistungen",
};
const outcomesDE: Record<CaseDraft["outcome"], string> = {
  completo: "Leistung vollständig erhalten",
  parcial: "Leistung teilweise erhalten",
  no_recibido: "Leistung nicht erhalten",
  pendiente: "Leistung noch ausstehend",
  no_contrato: "Leistung nicht beauftragt",
};
const claimsDE = {
  ninguna: "Bisher keine Reklamation",
  solicitada: "Klärung oder Rückerstattung angefragt",
  respuesta: "Antwort auf die Reklamation erhalten",
  sin_respuesta: "Bisher keine Antwort auf die Reklamation",
};
const claimsES = {
  ninguna: "Sin reclamación previa",
  solicitada: "Aclaración o devolución solicitada",
  respuesta: "Respuesta a la reclamación recibida",
  sin_respuesta: "Sin respuesta a la reclamación",
};
const refundsDE: Record<Experience["refund_outcome"], string> = {
  completa: "Vollständige Rückerstattung",
  parcial: "Teilweise Rückerstattung",
  ninguna: "Keine Rückerstattung",
  pendiente: "Rückerstattung noch ausstehend",
  no_solicitada: "Nicht angefragt",
  no_aplica: "Nicht anwendbar",
};
const methods = {
  es: {
    transferencia: "Transferencia",
    tarjeta: "Tarjeta",
    efectivo: "Efectivo",
    otro: "Otro medio",
  },
  de: {
    transferencia: "Überweisung",
    tarjeta: "Karte",
    efectivo: "Bargeld",
    otro: "Andere Zahlungsart",
  },
};
const fmt = (cents: number, currency: string) =>
  `${(cents / 100).toFixed(2)} ${currency}`;
function date(value: string, language: Language) {
  if (!value) return language === "es" ? "No indicada" : "Nicht angegeben";
  return new Intl.DateTimeFormat(language === "es" ? "es-CH" : "de-CH", {
    timeZone: "Europe/Zurich",
  }).format(new Date(`${value}T12:00:00Z`));
}
export type DocumentModel = {
  title: string;
  language: Language;
  version: number;
  sections: { heading: string; paragraphs: string[] }[];
  signature: boolean;
  footer: string;
};
export function documentModel(
  draft: CaseDraft,
  template: Template,
  language: Language,
  today = "2026-12-09",
): DocumentModel {
  const es = language === "es",
    totals = paymentTotals(draft.payments),
    sections: DocumentModel["sections"] = [];
  const add = (heading: string, paragraphs: string[]) =>
    sections.push({ heading, paragraphs: paragraphs.filter(Boolean) });
  const text = (a: string, b: string) => (es ? a : b);
  add(text("Preparado por", "Erstellt von"), [
    draft.person ||
      text("Nombre pendiente de completar", "Name noch zu ergänzen"),
    draft.address,
    draft.email,
  ]);
  if (template.id !== "evidence") {
    add(
      text(
        "Datos de la parte prestadora, según la persona afectada",
        "Angaben zur anbietenden Partei laut betroffener Person",
      ),
      [
        draft.other_party ||
          text("Identidad no disponible", "Identität nicht bekannt"),
        draft.other_contact,
      ],
    );
    add(
      text(
        "Servicio y hechos estructurados",
        "Dienstleistung und strukturierte Angaben",
      ),
      [
        `${text("Servicio", "Dienstleistung")}: ${es ? SERVICES[draft.service] : servicesDE[draft.service]}.`,
        `${text("Resultado indicado", "Angegebenes Ergebnis")}: ${es ? OUTCOMES[draft.outcome] : outcomesDE[draft.outcome]}.`,
        `${text("Devolución indicada", "Angegebene Rückerstattung")}: ${es ? REFUNDS[draft.refund] : refundsDE[draft.refund]}.`,
        `${text("País relacionado con los hechos", "Land mit Bezug zum Sachverhalt")}: ${draft.place_country}${draft.canton ? ` / ${draft.canton}` : ""}.`,
        draft.contract_date
          ? text(
              `El acuerdo se realizó el ${date(draft.contract_date, language)}.`,
              `Die Vereinbarung wurde am ${date(draft.contract_date, language)} getroffen.`,
            )
          : "",
        draft.promised_date
          ? text(
              `La prestación estaba prevista para el ${date(draft.promised_date, language)}.`,
              `Die Leistung war für den ${date(draft.promised_date, language)} vorgesehen.`,
            )
          : "",
      ],
    );
    const chronology = draft.payments
      .map((payment) => ({
        date: payment.date,
        text:
          text(
            `${payment.date ? `El ${date(payment.date, language)}` : 'En una fecha no indicada'} realicé un pago de ${fmt(parseCents(payment.amount), payment.currency)} mediante ${methods.es[payment.method].toLowerCase()}.`,
            `${payment.date ? `Am ${date(payment.date, language)}` : 'An einem nicht angegebenen Datum'} habe ich einen Betrag von ${fmt(parseCents(payment.amount), payment.currency)} per ${methods.de[payment.method]} bezahlt.`,
          ) +
          (payment.reference
            ? text(
                ` Referencia: ${payment.reference}.`,
                ` Referenz: ${payment.reference}.`,
              )
            : "") +
          text(
            ` Importe recuperado declarado: ${fmt(parseCents(payment.recovered || "0"), payment.currency)}.`,
            ` Angegebener zurückerhaltener Betrag: ${fmt(parseCents(payment.recovered || "0"), payment.currency)}.`,
          ),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
    add(
      text("Pagos y cronología", "Zahlungen und zeitlicher Ablauf"),
      chronology.length
        ? chronology.map((p) => p.text)
        : [
            text(
              "No se han introducido pagos.",
              "Es wurden keine Zahlungen angegeben.",
            ),
          ],
    );
    add(
      text("Resumen por moneda", "Zusammenfassung je Währung"),
      Object.entries(totals)
        .filter(([, t]) => t.paid > 0)
        .map(([currency, t]) =>
          text(
            `Total abonado: ${fmt(t.paid, currency)}. Recuperado: ${fmt(t.recovered, currency)}. Pendiente de recuperación: ${fmt(t.pending, currency)}.`,
            `Insgesamt bezahlt: ${fmt(t.paid, currency)}. Zurückerhalten: ${fmt(t.recovered, currency)}. Noch nicht zurückerhalten: ${fmt(t.pending, currency)}.`,
          ),
        ),
    );
    add(text("Reclamaciones previas", "Bisherige Reklamationen"), [
      es ? claimsES[draft.claims] : claimsDE[draft.claims],
      draft.claim_date
        ? `${text("Fecha", "Datum")}: ${date(draft.claim_date, language)}`
        : "",
    ]);
    if (draft.free_es || draft.free_de)
      add(
        text(
          "Anexo: relato introducido manualmente",
          "Anhang: manuell eingegebene Schilderung",
        ),
        es
          ? [
              draft.free_es,
              draft.free_de
                ? `Traducción manual al alemán aportada por el usuario:\n${draft.free_de}`
                : "",
            ]
          : [
              draft.free_de
                ? `Manuell bereitgestellte deutsche Fassung:\n${draft.free_de}`
                : "",
              draft.free_es
                ? `Spanischer Originaltext (nicht automatisch übersetzt):\n${draft.free_es}`
                : "",
            ],
      );
  }
  add(
    text(
      "Índice de pruebas conservadas localmente",
      "Verzeichnis der lokal aufbewahrten Beweismittel",
    ),
    draft.evidence.length
      ? draft.evidence.map(
          (e, i) =>
            `${i + 1}. ${e.file.name} (${Math.ceil(e.file.size / 1024)} KB)`,
        )
      : [
          text(
            "No se han añadido archivos al índice.",
            "Dem Verzeichnis wurden keine Dateien hinzugefügt.",
          ),
        ],
  );
  add(text("Solicitud", "Anliegen"), [
    es ? template.request_es : template.request_de,
  ]);
  add(text("Fecha y firma", "Datum und Unterschrift"), [
    date(today, language),
    text(
      "Firma: __________________________________",
      "Unterschrift: ______________________________",
    ),
  ]);
  return {
    title: es ? template.title_es : template.title_de,
    language,
    version: template.version,
    sections,
    signature: true,
    footer: text(
      "Preparado por el usuario con Latido Protege. Herramienta independiente; no es un formulario oficial.",
      "Von der nutzenden Person mit Latido Protege erstellt. Unabhängiges Hilfsmittel; kein amtliches Formular.",
    ),
  };
}
export function modelText(model: DocumentModel) {
  return [
    model.title,
    ...model.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    model.footer,
  ].join("\n\n");
}
export async function createPdf(
  model: DocumentModel,
  fontBytes: Uint8Array,
  attachments: LocalEvidence[] = [],
) {
  const [{ PDFDocument, PDFName, rgb }, fontkit] = await Promise.all([
    import("pdf-lib"),
    import("@pdf-lib/fontkit"),
  ]);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit.default);
  const font = await pdf.embedFont(fontBytes, { subset: true }),
    width = 595.28,
    height = 841.89,
    margin = 52;
  let page = pdf.addPage([width, height]),
    y = height - 70;
  const newPage = () => {
    page = pdf.addPage([width, height]);
    y = height - 65;
  };
  const line = (text: string, size: number, bold = false) => {
    if (y < 72) newPage();
    page.drawText(text, {
      x: margin,
      y,
      size,
      font,
      color: bold ? rgb(0.06, 0.14, 0.25) : rgb(0.22, 0.27, 0.34),
    });
    y -= size * 1.4;
  };
  const breakLines = (text: string, size: number) => {
    const lines: string[] = [];
    for (const paragraph of text.split("\n")) {
      let current = "";
      for (const word of paragraph.split(/\s+/)) {
        if (font.widthOfTextAtSize(word, size) > width - 2 * margin) {
          if (current) {
            lines.push(current);
            current = "";
          }
          let part = "";
          for (const char of word) {
            if (
              font.widthOfTextAtSize(part + char, size) >
              width - 2 * margin
            ) {
              lines.push(part);
              part = "";
            }
            part += char;
          }
          current = part;
        } else if (
          font.widthOfTextAtSize(current ? `${current} ${word}` : word, size) >
          width - 2 * margin
        ) {
          lines.push(current);
          current = word;
        } else current = current ? `${current} ${word}` : word;
      }
      if (current) lines.push(current);
    }
    return lines;
  };
  const wrap = (text: string, size: number) => breakLines(text, size).forEach(value => line(value, size));
  const sectionHeight = (section: DocumentModel['sections'][number]) =>
    9 + breakLines(section.heading, 12).length * 12 * 1.4 +
    section.paragraphs.reduce((height, paragraph) => height + breakLines(paragraph, 10).length * 14 + 4, 0);
  line("LATIDO PROTEGE", 10, true);
  y -= 14;
  wrap(model.title, 21);
  y -= 12;
  for (const [index,section] of model.sections.entries()) {
    // Keep the closing request and complete signature block together. Never
    // leave a date or signature line alone on the following page.
    if (index === model.sections.length-2 && y < 80 + sectionHeight(section) + sectionHeight(model.sections[index+1])) newPage();
    if (y < 105) newPage();
    y -= 6;
    wrap(section.heading, 12);
    y -= 3;
    for (const paragraph of section.paragraphs) {
      wrap(paragraph, 10);
      y -= 4;
    }
  }
  const textPageCount = pdf.getPageCount();
  for (let i = 0; i < textPageCount; i++) {
    const p = pdf.getPage(i);
    p.drawLine({
      start: { x: margin, y: 55 },
      end: { x: width - margin, y: 55 },
      color: rgb(0.86, 0.9, 0.95),
      thickness: 0.5,
    });
    p.drawText(
      `Latido Protege | ${i + 1} / ${textPageCount} | v${model.version}`,
      { x: margin, y: 39, size: 8, font, color: rgb(0.4, 0.46, 0.56) },
    );
    p.drawText(
      model.language === "es"
        ? "Documento preparado por el usuario. No se ha presentado ante una autoridad."
        : "Von der nutzenden Person erstellt. Keine Einreichung bei einer Behörde.",
      { x: margin, y: 26, size: 7, font, color: rgb(0.4, 0.46, 0.56) },
    );
  }
  for (const item of attachments) {
    const bytes = new Uint8Array(await item.file.arrayBuffer());
    if (item.file.type === "application/pdf") {
      const source = await PDFDocument.load(bytes, {
        ignoreEncryption: false,
        updateMetadata: false,
      });
      if (
        source.getPageCount() > 100 ||
        pdf.getPageCount() + source.getPageCount() > 200
      )
        throw new Error(
          "Los PDF superan el límite de páginas. Descarga el expediente sin anexos y conserva las pruebas por separado.",
        );
      for (const copied of await pdf.copyPages(
        source,
        source.getPageIndices(),
      )) {
        // Preserve originals in memory. The combined copy carries passive page
        // content only, without annotations, widgets or page JavaScript actions.
        for (const key of ["Annots", "AA", "A", "OpenAction", "AF"])
          copied.node.delete(PDFName.of(key));
        pdf.addPage(copied);
      }
    } else if (["image/png", "image/jpeg"].includes(item.file.type)) {
      const image =
        item.file.type === "image/png"
          ? await pdf.embedPng(bytes)
          : await pdf.embedJpg(bytes);
      const p = pdf.addPage([width, height]),
        scaled = image.scale(
          Math.min(
            (width - 2 * margin) / image.width,
            (height - 2 * margin) / image.height,
            1,
          ),
        );
      p.drawText(item.file.name.slice(0, 70), {
        x: margin,
        y: height - 35,
        font,
        size: 9,
      });
      p.drawImage(image, {
        x: margin,
        y: height - margin - scaled.height,
        width: scaled.width,
        height: scaled.height,
      });
    }
  }
  pdf.setTitle(model.title);
  pdf.setAuthor("");
  pdf.setProducer("Latido Protege - generación local");
  pdf.setSubject("Documento privado preparado por el usuario");
  return pdf.save();
}
export function validateFiles(files: File[]): LocalEvidence[] {
  if (
    files.length > 20 ||
    files.reduce((sum, f) => sum + f.size, 0) > 50 * 1024 * 1024 ||
    files.some(
      (f) =>
        f.size > 10 * 1024 * 1024 ||
        ![
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/webp",
          "text/plain",
        ].includes(f.type),
    )
  )
    throw new Error(
      "Usa hasta 20 archivos PDF, JPG, PNG, WebP o TXT; máximo 10 MB por archivo y 50 MB en total.",
    );
  return files.map((file) => ({ id: crypto.randomUUID(), file }));
}
