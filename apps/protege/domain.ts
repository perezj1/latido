export const SERVICES = {
  empleo: "Empleo",
  vivienda: "Vivienda",
  combinado: "Empleo y vivienda",
  asesoria: "Asesoramiento",
  permisos: "Permisos y documentación",
  otros: "Otros servicios",
} as const;
export const CHANNELS = {
  social: "Red social",
  mensajeria: "WhatsApp o mensajería",
  web: "Página web",
  recomendacion: "Recomendación",
  directo: "Contacto directo",
  otro: "Otro canal",
} as const;
export const RANGES = {
  cero: "Sin importe solicitado",
  bajo: "1–249",
  medio: "250–999",
  alto: "1.000–2.999",
  muy_alto: "3.000 o más",
} as const;
export const OUTCOMES = {
  completo: "Servicio completo recibido",
  parcial: "Servicio parcial recibido",
  no_recibido: "Servicio no recibido",
  pendiente: "Todavía pendiente",
  no_contrato: "No contraté el servicio",
} as const;
export const REFUNDS = {
  completa: "Devolución completa",
  parcial: "Devolución parcial",
  ninguna: "Sin devolución",
  pendiente: "Pendiente",
  no_solicitada: "No solicitada",
  no_aplica: "No aplicable",
} as const;
export type Service = keyof typeof SERVICES;
export type Answer = "yes" | "no" | "unknown" | "na";
export type Experience = {
  service_type: Service;
  contact_channel: keyof typeof CHANNELS;
  requested_amount_range: keyof typeof RANGES;
  currency: "CHF" | "EUR";
  payment_made: boolean;
  service_outcome: keyof typeof OUTCOMES;
  refund_outcome: keyof typeof REFUNDS;
  signals: string[];
  personal_confirmed: boolean;
  distinct_case_confirmed?: boolean;
};
export type OwnExperience = Experience & {
  id: string;
  created_at: string;
  updated_at: string;
};
export type Source = {
  id: string;
  name: string;
  description: string;
  url: string;
  reviewed_at: string;
  active: boolean;
};
export type RiskQuestion = {
  id: string;
  question: string;
  categories: Service[];
  allow_na: boolean;
  active: boolean;
};
export type RiskRule = {
  id: string;
  question_id: string;
  categories: Service[];
  activation: Answer[];
  level: "alta" | "atencion";
  explanation: string;
  recommendation: string;
  source_id: string;
  reviewed_at: string;
  active: boolean;
};
export type Verification = {
  id: string;
  category: string;
  text: string;
  source_id: string;
  question: string;
  active: boolean;
};
export type Authority = {
  id: string;
  name: string;
  spanish_name: string;
  country: "CH" | "ES";
  canton: string;
  category: string;
  description: string;
  website: string;
  form_url: string;
  email: string;
  channel: string;
  languages: string[];
  instructions: string;
  source_id: string;
  reviewed_at: string;
  active: boolean;
};
export type RoutingRule = {
  id: string;
  authority_id: string;
  countries: string[];
  places: string[];
  services: string[];
  incidents: string[];
  cantons: string[];
  languages: string[];
  active: boolean;
};
export type Template = {
  id: string;
  version: number;
  title_es: string;
  title_de: string;
  request_es: string;
  request_de: string;
  reviewed_at: string;
  active: boolean;
};
export type Catalog = {
  categories: { id: string; label: string; active: boolean }[];
  signals: { id: string; label: string; active: boolean }[];
  questions: RiskQuestion[];
  rules: RiskRule[];
  verifications: Verification[];
  sources: Source[];
  authorities: Authority[];
  routing: RoutingRule[];
  templates: Template[];
  settings: { min_samples: number; cell_min: number; rounding: number };
};
export const SIGNALS = {
  advance: "Pago anticipado",
  reserve_job: "Pago para reservar empleo",
  reserve_home: "Pago para reservar alojamiento",
  guarantee: "Trabajo garantizado",
  no_contract: "Ausencia de contrato",
  pressure: "Presión para pagar",
  no_employer: "Sin contacto con el empleador",
  no_visit: "Vivienda sin comprobar",
  beneficiary: "Beneficiario desconocido",
  no_refund: "Devolución sin aclarar",
  authorization: "Autorizaciones sin comprobar",
  documents: "Solicitud de documentos personales",
} as const;
export const EXPERIENCE_KEYS = [
  "service_type",
  "contact_channel",
  "requested_amount_range",
  "currency",
  "payment_made",
  "service_outcome",
  "refund_outcome",
  "signals",
  "personal_confirmed",
  "distinct_case_confirmed",
];
export const blankExperience = (): Experience => ({
  service_type: "empleo",
  contact_channel: "mensajeria",
  requested_amount_range: "medio",
  currency: "CHF",
  payment_made: false,
  service_outcome: "no_contrato",
  refund_outcome: "no_aplica",
  signals: [],
  personal_confirmed: false,
});
export function validateExperience(value: unknown): Experience {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(
      "La aportación debe contener solo las opciones del formulario.",
    );
  const v = value as Record<string, unknown>;
  if (Object.keys(v).some((key) => !EXPERIENCE_KEYS.includes(key)))
    throw new Error(
      "No se permiten texto libre, datos de terceros ni archivos.",
    );
  for (const [key, options] of Object.entries({
    service_type: SERVICES,
    contact_channel: CHANNELS,
    requested_amount_range: RANGES,
    service_outcome: OUTCOMES,
    refund_outcome: REFUNDS,
    currency: { CHF: 1, EUR: 1 },
  }))
    if (typeof v[key] !== "string" || !Object.hasOwn(options, v[key] as string))
      throw new Error("Revisa las opciones seleccionadas.");
  if (
    typeof v.payment_made !== "boolean" ||
    v.personal_confirmed !== true ||
    (v.distinct_case_confirmed !== undefined &&
      typeof v.distinct_case_confirmed !== "boolean")
  )
    throw new Error("Confirma que compartes una experiencia personal.");
  if (
    !Array.isArray(v.signals) ||
    v.signals.length > 12 ||
    new Set(v.signals).size !== v.signals.length ||
    v.signals.some((s) => typeof s !== "string" || !Object.hasOwn(SIGNALS, s))
  )
    throw new Error("Las señales seleccionadas no son válidas.");
  if (
    (!v.payment_made && v.refund_outcome !== "no_aplica") ||
    (v.service_outcome === "no_contrato" && v.payment_made) ||
    (v.requested_amount_range === "cero" && v.payment_made)
  )
    throw new Error(
      "El pago y la devolución no son coherentes con el resultado.",
    );
  return structuredClone(v) as Experience;
}
export function assessRisk(
  category: Service,
  answers: Record<string, Answer>,
  rules: RiskRule[],
  questions: RiskQuestion[],
) {
  const applicable = questions.filter(
    (q) => q.active && q.categories.includes(category),
  );
  const active = rules.filter(
    (r) =>
      r.active &&
      r.categories.includes(category) &&
      applicable.some((q) => q.id === r.question_id),
  );
  return {
    detected: active.filter((r) =>
      r.activation.includes(answers[r.question_id]),
    ),
    pending: applicable.filter(
      (q) => !answers[q.id] || answers[q.id] === "unknown",
    ),
    answered: applicable.every((q) => !!answers[q.id]),
    attention: active.some((r) =>
      r.activation.includes(answers[r.question_id]),
    ),
  };
}
export function amountRange(cents: number): keyof typeof RANGES {
  return cents <= 0
    ? "cero"
    : cents < 25000
      ? "bajo"
      : cents < 100000
        ? "medio"
        : cents < 300000
          ? "alto"
          : "muy_alto";
}
export function profileOf(e: Experience) {
  return e.signals.some((s) =>
    ["no_contract", "pressure", "guarantee"].includes(s),
  )
    ? "condiciones_pendientes"
    : "otras_condiciones";
}
export function bandOf(range: string) {
  return ["cero", "bajo", "medio"].includes(range) ? "hasta_999" : "desde_1000";
}
export type RadarFilter = {
  service_type: Service;
  currency: "CHF" | "EUR";
  amount_band: "hasta_999" | "desde_1000";
  channel_group: "digital" | "otros";
  profile: "condiciones_pendientes" | "otras_condiciones";
};
export type Distribution = { label: string; count: number | null }[];
export type RadarResult = {
  available: boolean;
  sample_band?: string;
  outcomes?: Distribution;
  refunds?: Distribution;
  signals?: Distribution;
  published_at?: string;
  message?: string;
};
export function suppressedDistribution(
  counts: Record<string, number>,
  minimum = 5,
  rounding = 5,
): Distribution {
  const entries = Object.entries(counts),
    hidden = entries
      .filter(([, count]) => count > 0 && count < minimum)
      .map(([key]) => key);
  if (hidden.length === 1) {
    const candidate = entries
      .filter(([key, count]) => count >= minimum && !hidden.includes(key))
      .sort((a, b) => a[1] - b[1])[0];
    if (candidate) hidden.push(candidate[0]);
  }
  return entries.map(([label, count]) => ({
    label,
    count: hidden.includes(label)
      ? null
      : Math.floor(count / rounding) * rounding,
  }));
}
export function aggregateDemo(
  experiences: Experience[],
  filter: RadarFilter,
  settings: Catalog["settings"],
): RadarResult {
  const rows = experiences.filter(
    (e) =>
      e.service_type === filter.service_type &&
      e.currency === filter.currency &&
      bandOf(e.requested_amount_range) === filter.amount_band &&
      (["social", "web", "mensajeria"].includes(e.contact_channel)
        ? "digital"
        : "otros") === filter.channel_group &&
      profileOf(e) === filter.profile,
  );
  if (rows.length < settings.min_samples) return { available: false };
  const count = (key: "service_outcome" | "refund_outcome", options: object) =>
    Object.fromEntries(
      Object.keys(options).map((option) => [
        option,
        rows.filter((e) => e[key] === option).length,
      ]),
    );
  return {
    available: true,
    sample_band: `${Math.floor(rows.length / 10) * 10}–${Math.floor(rows.length / 10) * 10 + 9}`,
    outcomes: suppressedDistribution(
      count("service_outcome", OUTCOMES),
      settings.cell_min,
      settings.rounding,
    ),
    refunds: suppressedDistribution(
      count("refund_outcome", REFUNDS),
      settings.cell_min,
      settings.rounding,
    ),
    signals: suppressedDistribution(
      Object.fromEntries(
        Object.keys(SIGNALS).map((s) => [
          s,
          rows.filter((e) => e.signals.includes(s)).length,
        ]),
      ),
      settings.cell_min,
      settings.rounding,
    ),
    published_at: "2026-12-09",
  };
}

// Positive wording is a presentation adapter: stored/catalog rule answers stay unchanged.
export const CHECK_QUESTIONS = [
  {
    id: "advance",
    title: "¿Te piden dinero por adelantado?",
    icon: "billete",
    mode: "direct",
  },
  {
    id: "no_contract",
    title: "¿Tienes un contrato escrito?",
    icon: "documento",
    mode: "inverse",
  },
  {
    id: "beneficiary",
    title: "¿Sabes quién recibe el dinero?",
    icon: "perfil",
    mode: "inverse",
  },
  {
    id: "pressure",
    title: "¿Te meten prisa para pagar?",
    icon: "reloj",
    mode: "direct",
  },
  {
    id: "no_employer",
    title: "¿Has hablado con la empresa?",
    icon: "agencia",
    mode: "pending",
  },
  {
    id: "no_visit",
    title: "¿Has visto la vivienda?",
    icon: "casa",
    mode: "pending",
  },
  {
    id: "authorization",
    title: "¿Has comprobado quién te lo ofrece?",
    icon: "verifica",
    mode: "pending",
  },
] as const;
export function checkQuestions(category: Service, catalog: Catalog) {
  return CHECK_QUESTIONS.filter((q) =>
    catalog.questions.some(
      (x) => x.id === q.id && x.active && x.categories.includes(category),
    ),
  );
}
export function ruleAnswer(id: string, answer: Answer): Answer {
  if (answer === "unknown") return "unknown";
  const mode = CHECK_QUESTIONS.find((q) => q.id === id)?.mode;
  return mode === "inverse"
    ? answer === "yes"
      ? "no"
      : "yes"
    : mode === "pending"
      ? answer === "yes"
        ? "no"
        : "unknown"
      : answer;
}
export function aggregateCases(
  experiences: Experience[],
  service: Service,
  settings: Catalog["settings"],
): RadarResult {
  const rows = experiences.filter((e) => e.service_type === service);
  if (rows.length < settings.min_samples) return { available: false };
  return {
    available: true,
    outcomes: suppressedDistribution(
      Object.fromEntries(
        Object.keys(OUTCOMES).map((k) => [
          k,
          rows.filter((r) => r.service_outcome === k).length,
        ]),
      ),
      settings.cell_min,
      settings.rounding,
    ),
  };
}
export function caseSummary(outcomes: Distribution = []) {
  const rows = ["completo", "parcial", "no_recibido"].map((id) =>
    outcomes.find((r) => r.label === id),
  );
  if (rows.some((r) => !r || r.count === null || !Number.isFinite(r.count)))
    return null;
  const [complete, partial, none] = rows.map((r) => r!.count!);
  const total = complete + partial + none;
  return total > 0 ? { complete, partial, none, total } : null;
}
