import { SERVICES, SIGNALS, type Catalog, type Service } from "./domain.ts";
const all = Object.keys(SERVICES) as Service[],
  employment: Service[] = ["empleo", "combinado"],
  housing: Service[] = ["vivienda", "combinado"];
export const REVIEWED = "2026-12-09";
export const DEFAULT_CATALOG: Catalog = {
  categories: Object.entries(SERVICES).map(([id, label]) => ({
    id,
    label,
    active: true,
  })),
  signals: Object.entries(SIGNALS).map(([id, label]) => ({
    id,
    label,
    active: true,
  })),
  sources: [
    {
      id: "zefix",
      name: "Zefix",
      description:
        "Índice central del Registro Mercantil suizo. La inscripción no certifica una oferta.",
      url: "https://www.zefix.ch/",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "seco",
      name: "SECO · Intermediación laboral",
      description:
        "Información y enlace al directorio de agencias autorizadas. Comprueba el alcance de la autorización.",
      url: "https://www.seco.admin.ch/fr/placement-prive-et-la-location-de-services",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "ch",
      name: "ch.ch · Trabajar en Suiza",
      description:
        "Orientación oficial sobre trabajo, nacionalidad y permisos.",
      url: "https://www.ch.ch/en/work/working-in-switzerland-as-a-foreign-national/",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "sem",
      name: "SEM · Autoridades cantonales",
      description:
        "Directorio oficial de autoridades migratorias y del mercado laboral por cantón.",
      url: "https://www.sem.admin.ch/en/cantonal-immigration-and-employment-market-authorities",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "eures",
      name: "EURES · Vivir y trabajar en Suiza",
      description: "Información de la red europea de servicios de empleo.",
      url: "https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-switzerland_en",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "bacs",
      name: "Oficina Federal de Ciberseguridad (OFCS/BACS)",
      description:
        "Comunicación voluntaria de incidentes digitales. No sustituye una denuncia penal.",
      url: "https://www.bacs.admin.ch/en/report-to-ncsc",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "police",
      name: "ch.ch · Comunicar un delito",
      description:
        "Orientación sobre policía y fiscalía. Comprueba el canal concreto antes de presentar documentación.",
      url: "https://www.ch.ch/en/safety-and-justice/police/reporting-a-crime/",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "consulates",
      name: "Consulados de España en Suiza",
      description:
        "Directorio oficial localizado con demarcaciones consulares. Acceso directo pendiente de revalidación antes del lanzamiento.",
      url: "https://exteriores.gob.es/Embajadas/berna/es/Embajada/Paginas/Consulados.aspx",
      reviewed_at: REVIEWED,
      active: true,
    },
    {
      id: "incibe",
      name: "INCIBE · Ayuda en ciberseguridad",
      description:
        "Orientación oficial para ciudadanía en España. No es un canal para presentar denuncias penales.",
      url: "https://www.incibe.es/ciudadania",
      reviewed_at: REVIEWED,
      active: true,
    },
  ],
  questions: [
    ["advance", "¿Te solicitan dinero por adelantado?", all, false],
    [
      "reserve_job",
      "¿Te piden pagar para reservar un empleo?",
      employment,
      false,
    ],
    [
      "reserve_home",
      "¿Te piden pagar para reservar alojamiento?",
      housing,
      false,
    ],
    [
      "guarantee",
      "¿Te garantizan trabajo sin un proceso de selección con la empresa?",
      employment,
      false,
    ],
    [
      "no_contract",
      "¿Falta un contrato escrito que detalle el servicio?",
      all,
      false,
    ],
    ["pressure", "¿Te presionan para pagar con urgencia?", all, false],
    [
      "no_employer",
      "¿Te impiden contactar directamente con el empleador?",
      employment,
      false,
    ],
    [
      "no_visit",
      "¿La vivienda sigue sin comprobarse por una vía independiente?",
      housing,
      false,
    ],
    [
      "beneficiary",
      "¿Desconoces la identidad del beneficiario del pago?",
      all,
      false,
    ],
    [
      "no_refund",
      "¿Faltan condiciones claras de devolución por escrito?",
      all,
      true,
    ],
    [
      "authorization",
      "¿Faltan por comprobar las autorizaciones necesarias?",
      all,
      true,
    ],
    [
      "documents",
      "¿Te piden documentos personales sin explicar su finalidad?",
      all,
      true,
    ],
  ].map(([id, question, categories, allow_na]) => ({
    id,
    question,
    categories,
    allow_na,
    active: true,
  })) as Catalog["questions"],
  rules: [],
  verifications: [
    [
      "company_registry",
      "empresa",
      "Comparar razón social, domicilio y estado registral.",
      "zefix",
      "¿Cuál es el nombre legal, domicilio y número de registro de vuestra empresa?",
    ],
    [
      "agency_license",
      "agencia",
      "Comprobar si la actividad requiere autorización y cuál es su alcance.",
      "seco",
      "¿Qué autorizaciones tenéis y en qué registro oficial puedo comprobarlas?",
    ],
    [
      "agency_contract",
      "agencia",
      "Revisar por escrito servicios, costes y condiciones de devolución.",
      "seco",
      "¿Qué servicios, costes y condiciones de devolución constan en el contrato?",
    ],
    [
      "job_contact",
      "empleo",
      "Contactar con el empleador por un canal obtenido de forma independiente.",
      "eures",
      "¿Puedo contactar directamente con la empresa y conocer el proceso de selección?",
    ],
    [
      "job_terms",
      "empleo",
      "Leer las funciones, lugar, horario y remuneración del puesto.",
      "ch",
      "¿Qué condiciones laborales constan en el contrato y quién será mi empleador?",
    ],
    [
      "home_visit",
      "vivienda",
      "Comprobar la vivienda y quién está autorizado para ofrecerla.",
      "bacs",
      "¿Puedo comprobar la vivienda y vuestra autorización para alquilarla antes de pagar?",
    ],
    [
      "home_contract",
      "vivienda",
      "Revisar contrato, depósito y condiciones sin actuar bajo presión.",
      "bacs",
      "¿Qué incluye el alquiler, cómo se gestiona el depósito y cuáles son las condiciones?",
    ],
    [
      "permit_authority",
      "permisos",
      "Consultar el procedimiento con la autoridad del cantón correspondiente.",
      "sem",
      "¿Qué autoridad tramita el permiso y dónde puedo consultar el procedimiento oficial?",
    ],
    [
      "advice_scope",
      "asesoria",
      "Aclarar el alcance del asesoramiento, honorarios y obligaciones.",
      "zefix",
      "¿Qué incluye el asesoramiento, cuál es su precio y qué compromisos asumís por escrito?",
    ],
    [
      "identity",
      "empresa",
      "Comparar la identidad del beneficiario con la parte contratante.",
      "bacs",
      "¿Quién es el titular que recibirá el pago y cómo se relaciona con el contrato?",
    ],
  ].map(([id, category, text, source_id, question]) => ({
    id,
    category,
    text,
    source_id,
    question,
    active: true,
  })),
  authorities: [],
  routing: [],
  templates: [],
  settings: { min_samples: 10, cell_min: 5, rounding: 5 },
};
const recommendations: Record<string, [string, string]> = {
  advance: [
    "Un anticipo exige aclarar las obligaciones antes de pagar.",
    "Pide un contrato detallado y comprueba a la parte contratante. Un anticipo no demuestra por sí solo un fraude.",
  ],
  reserve_job: [
    "Te solicitan dinero vinculado a reservar un empleo.",
    "Consulta la información del SECO y confirma la oferta directamente con el empleador.",
  ],
  reserve_home: [
    "Te piden dinero para reservar una vivienda.",
    "Comprueba el alojamiento y la facultad de quien lo ofrece mediante canales independientes.",
  ],
  guarantee: [
    "La promesa de trabajo requiere comprobaciones adicionales.",
    "Confirma el proceso y las condiciones con el empleador real.",
  ],
  no_contract: [
    "Las obligaciones del servicio no están documentadas.",
    "Solicita un contrato escrito con precio, alcance y condiciones.",
  ],
  pressure: [
    "La urgencia dificulta una decisión informada.",
    "Pausa el pago y realiza las comprobaciones por tu cuenta.",
  ],
  no_employer: [
    "No has podido contrastar la oferta con el empleador.",
    "Busca su contacto por una fuente independiente antes de continuar.",
  ],
  no_visit: [
    "La disponibilidad del alojamiento sigue sin comprobarse.",
    "Verifica la vivienda y el contrato antes de hacer una transferencia.",
  ],
  beneficiary: [
    "No está clara la identidad de quien recibe el dinero.",
    "Comprueba que el titular del pago coincide con la parte del contrato.",
  ],
  no_refund: [
    "No se han aclarado las condiciones de devolución.",
    "Solicita por escrito cuándo procede una devolución y cómo se tramitaría.",
  ],
  authorization: [
    "Falta comprobar las autorizaciones aplicables.",
    "Consulta el directorio oficial o la autoridad competente.",
  ],
  documents: [
    "La finalidad de la documentación solicitada no está clara.",
    "Pregunta para qué se utilizará y comparte solo lo necesario por un canal comprobado.",
  ],
};
DEFAULT_CATALOG.rules = DEFAULT_CATALOG.questions.map((q) => ({
  id: q.id,
  question_id: q.id,
  categories: q.categories,
  activation: ["yes"],
  level: ["advance", "no_refund", "documents", "authorization"].includes(q.id)
    ? "atencion"
    : "alta",
  explanation: recommendations[q.id][0],
  recommendation: recommendations[q.id][1],
  source_id: ["reserve_job", "authorization"].includes(q.id)
    ? "seco"
    : [
          "no_visit",
          "reserve_home",
          "beneficiary",
          "pressure",
          "documents",
        ].includes(q.id)
      ? "bacs"
      : "ch",
  reviewed_at: REVIEWED,
  active: true,
}));
DEFAULT_CATALOG.authorities = [
  {
    id: "bacs",
    name: "Bundesamt für Cybersicherheit",
    spanish_name: "Oficina Federal de Ciberseguridad",
    country: "CH",
    canton: "",
    category: "incidente_digital",
    description:
      "Comunicación de un posible incidente digital; no es una denuncia penal.",
    website: DEFAULT_CATALOG.sources.find((s) => s.id === "bacs")!.url,
    form_url: "",
    email: "",
    channel: "Formulario enlazado desde la web oficial",
    languages: ["de", "fr", "it", "en"],
    instructions:
      "Entra en la web oficial y selecciona la comunicación voluntaria. Para una denuncia penal consulta a la policía.",
    source_id: "bacs",
    reviewed_at: REVIEWED,
    active: true,
  },
  {
    id: "police",
    name: "Kantonspolizei / Staatsanwaltschaft",
    spanish_name: "Policía o fiscalía del cantón",
    country: "CH",
    canton: "",
    category: "penal",
    description:
      "Orientación hacia la autoridad penal. La competencia y el canal se deben confirmar.",
    website: DEFAULT_CATALOG.sources.find((s) => s.id === "police")!.url,
    form_url: "",
    email: "",
    channel:
      "Presencial o escrito según la autoridad; consulta el canal oficial",
    languages: ["de", "fr", "it"],
    instructions:
      "Localiza una comisaría o fiscalía a través de la orientación oficial. No supongas que admite denuncias por email.",
    source_id: "police",
    reviewed_at: REVIEWED,
    active: true,
  },
  {
    id: "labour",
    name: "Kantonale Arbeitsmarktbehörden",
    spanish_name: "Autoridad laboral cantonal",
    country: "CH",
    canton: "",
    category: "administrativa",
    description:
      "Posible consulta sobre intermediación o autorizaciones en el cantón relacionado.",
    website: DEFAULT_CATALOG.sources.find((s) => s.id === "sem")!.url,
    form_url: "",
    email: "",
    channel:
      "Selecciona el cantón en el directorio y comprueba su canal de contacto",
    languages: ["de", "fr", "it"],
    instructions:
      "Busca el cantón relacionado con los hechos y confirma qué oficina tramita la consulta.",
    source_id: "sem",
    reviewed_at: REVIEWED,
    active: true,
  },
  {
    id: "seco",
    name: "Staatssekretariat für Wirtschaft",
    spanish_name: "SECO · Orientación sobre intermediación laboral",
    country: "CH",
    canton: "",
    category: "administrativa",
    description:
      "Información oficial sobre agencias e intermediación; puede remitir a las autoridades cantonales.",
    website: DEFAULT_CATALOG.sources.find((s) => s.id === "seco")!.url,
    form_url: "",
    email: "",
    channel: "Información y contactos oficiales en su web",
    languages: ["de", "fr", "it"],
    instructions:
      "Consulta el alcance de las autorizaciones y la autoridad competente.",
    source_id: "seco",
    reviewed_at: REVIEWED,
    active: true,
  },
  {
    id: "consulates",
    name: "Consulados de España en Suiza",
    spanish_name: "Orientación consular española",
    country: "CH",
    canton: "",
    category: "consular",
    description:
      "Directorio para localizar el consulado correspondiente; no sustituye a policía, banco o asesoría jurídica.",
    website: DEFAULT_CATALOG.sources.find((s) => s.id === "consulates")!.url,
    form_url: "",
    email: "",
    channel: "El publicado por el consulado de tu demarcación",
    languages: ["es"],
    instructions:
      "Consulta las demarcaciones y contacta por un canal publicado por el consulado correspondiente.",
    source_id: "consulates",
    reviewed_at: REVIEWED,
    active: true,
  },
  {
    id: "incibe",
    name: "Instituto Nacional de Ciberseguridad",
    spanish_name: "INCIBE · Orientación en España",
    country: "ES",
    canton: "",
    category: "incidente_digital",
    description:
      "Ayuda en ciberseguridad. No es un canal de presentación de denuncias.",
    website: "https://www.incibe.es/ciudadania",
    form_url: "",
    email: "",
    channel: "Canales de ayuda publicados en la web oficial",
    languages: ["es"],
    instructions:
      "Si resides en España, consulta los canales de orientación y confirma con la policía cómo presentar una denuncia cuando corresponda.",
    source_id: "incibe",
    reviewed_at: REVIEWED,
    active: true,
  },
];
DEFAULT_CATALOG.routing = DEFAULT_CATALOG.authorities.map((a) => ({
  id: a.id,
  authority_id: a.id,
  countries: a.country === "ES" ? ["ES"] : [],
  places: ["police", "labour", "seco"].includes(a.id) ? ["CH"] : [],
  services: ["labour", "seco"].includes(a.id) ? employment : [],
  incidents: a.id === "bacs" || a.id === "incibe" ? ["digital"] : [],
  cantons: [],
  languages: [],
  active: true,
}));
DEFAULT_CATALOG.templates = [
  [
    "facts",
    "Relación de hechos para revisión",
    "Sachverhaltsdarstellung zur Prüfung",
    "Solicito que se examinen los hechos descritos y se me indique el procedimiento que corresponda. No afirmo una calificación jurídica definitiva.",
    "Ich bitte um Prüfung des geschilderten Sachverhalts und um Hinweise zum zuständigen Verfahren. Eine abschließende rechtliche Einordnung nehme ich nicht vor.",
  ],
  [
    "digital",
    "Comunicación de posible incidente digital",
    "Mitteilung eines möglichen Cybervorfalls",
    "Comunico los hechos para su análisis como posible incidente digital. Este documento no equivale a una denuncia penal.",
    "Ich melde den Sachverhalt zur Prüfung als möglichen Cybervorfall. Dieses Dokument ist keine Strafanzeige.",
  ],
  [
    "refund",
    "Solicitud de aclaración, cumplimiento o devolución",
    "Bitte um Klärung, Vertragserfüllung oder Rückerstattung",
    "Solicito que aclaren por escrito el estado del servicio y las opciones de cumplimiento o devolución conforme a lo acordado. Esta solicitud no presupone un derecho automático de devolución.",
    "Ich bitte um schriftliche Klärung des Leistungsstands und der Möglichkeiten zur Vertragserfüllung oder Rückerstattung nach den getroffenen Vereinbarungen. Damit wird kein automatischer Rückerstattungsanspruch vorausgesetzt.",
  ],
  [
    "bank",
    "Comunicación al banco",
    "Mitteilung an die Bank",
    "Solicito la revisión de las operaciones indicadas y de las opciones disponibles para intentar recuperar fondos. Entiendo que la recuperación no está garantizada.",
    "Ich bitte um Prüfung der aufgeführten Transaktionen und der verfügbaren Möglichkeiten, Gelder zurückzuerlangen. Mir ist bewusst, dass eine Rückholung nicht garantiert ist.",
  ],
  [
    "labour",
    "Solicitud de comprobación administrativa",
    "Bitte um verwaltungsrechtliche Prüfung",
    "Solicito orientación sobre la autoridad competente y, si corresponde, la comprobación de si la actividad descrita requiere autorización.",
    "Ich bitte um Hinweise zur zuständigen Behörde und gegebenenfalls um Prüfung, ob die beschriebene Tätigkeit bewilligungspflichtig ist.",
  ],
  [
    "evidence",
    "Índice de pruebas",
    "Beweismittelverzeichnis",
    "Los archivos se conservan por la persona que prepara el documento. Este índice no acredita su autenticidad.",
    "Die Dateien werden von der erstellenden Person aufbewahrt. Dieses Verzeichnis bestätigt nicht deren Echtheit.",
  ],
  [
    "complete",
    "Expediente preparado por la persona afectada",
    "Von der betroffenen Person zusammengestellte Unterlagen",
    "Presento esta relación de hechos, pagos y pruebas para su revisión por quien corresponda. No se ha enviado automáticamente a ninguna entidad.",
    "Ich lege diese Zusammenstellung von Sachverhalt, Zahlungen und Beweismitteln zur Prüfung vor. Es erfolgte keine automatische Übermittlung an eine Stelle.",
  ],
].map(([id, title_es, title_de, request_es, request_de]) => ({
  id,
  version: 1,
  title_es,
  title_de,
  request_es,
  request_de,
  reviewed_at: REVIEWED,
  active: true,
}));
export function routeAuthorities(
  catalog: Catalog,
  context: {
    country: string;
    place_country?: string;
    service: string;
    incident: string;
    canton: string;
    language: string;
  },
) {
  const ids = catalog.routing
    .filter(
      (r) =>
        r.active &&
        (!r.countries.length || r.countries.includes(context.country)) &&
        (!r.places.length ||
          r.places.includes(context.place_country || "CH")) &&
        (!r.services.length || r.services.includes(context.service)) &&
        (!r.incidents.length || r.incidents.includes(context.incident)) &&
        (!r.cantons.length || r.cantons.includes(context.canton)) &&
        (!r.languages.length || r.languages.includes(context.language)),
    )
    .map((r) => r.authority_id);
  return catalog.authorities.filter((a) => a.active && ids.includes(a.id));
}
