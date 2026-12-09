import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "../../src/lib/supabase.js";
import { DEFAULT_CATALOG } from "./content.ts";
import { newCase, type CaseDraft } from "./documents.ts";
import {
  blankExperience,
  validateExperience,
  type Catalog,
  type Experience,
  type OwnExperience,
  type Answer,
  type Service,
} from "./domain.ts";
export const demoMode = () =>
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get("demo") === "1";
export async function rpc<T>(
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    const known: Record<string, string> = {
      PT429:
        "Has alcanzado el límite temporal. Espera antes de volver a intentarlo.",
      PT409:
        "Ya existe una aportación similar reciente. Edítala o confirma que se trata de un caso diferente.",
      PT403: "Necesitas una cuenta con correo confirmado y permisos adecuados.",
      PT400:
        "Las opciones no son válidas. No envíes datos personales ni campos adicionales.",
    };
    throw new Error(
      known[error.code] ||
        "No se pudo completar la operación. El backend de Protege debe estar activado en un entorno de pruebas.",
    );
  }
  return data as T;
}
function syntheticExperiences(): OwnExperience[] {
  return Array.from({ length: 120 }, (_, i) => ({
    ...blankExperience(),
    id: `synthetic-${i}`,
    personal_confirmed: true,
    payment_made: true,
    service_outcome: i < 65 ? "no_recibido" : i < 100 ? "parcial" : "completo",
    refund_outcome: i < 70 ? "ninguna" : i < 105 ? "parcial" : "completa",
    signals: i < 80 ? ["no_contract", "pressure"] : ["no_contract"],
    created_at: "2026-12-01T12:00:00Z",
    updated_at: "2026-12-01T12:00:00Z",
  }));
}
type State = {
  catalog: Catalog;
  catalogError: string;
  reloadCatalog: () => void;
  demo: boolean;
  demoMember: boolean;
  setDemoMember: (v: boolean) => void;
  demoRows: OwnExperience[];
  setDemoRows: React.Dispatch<React.SetStateAction<OwnExperience[]>>;
  draft: CaseDraft;
  setDraft: React.Dispatch<React.SetStateAction<CaseDraft>>;
  clearDraft: () => void;
  transfer: Partial<Experience> | null;
  setTransfer: React.Dispatch<React.SetStateAction<Partial<Experience> | null>>;
  riskCategory: Service;
  setRiskCategory: (v: Service) => void;
  answers: Record<string, Answer>;
  setAnswers: React.Dispatch<React.SetStateAction<Record<string, Answer>>>;
  checks: Record<string, string>;
  setChecks: React.Dispatch<React.SetStateAction<Record<string, string>>>;
};
const Context = createContext<State | null>(null);
export function ProtegeProvider({ children }: { children: ReactNode }) {
  const route = useLocation(),
    demo = demoMode(),
    [catalog, setCatalog] = useState<Catalog>(DEFAULT_CATALOG),
    [catalogError, setError] = useState(""),
    [revision, setRevision] = useState(0);
  const [demoMember, setDemoMember] = useState(false),
    [demoRows, setDemoRows] = useState<OwnExperience[]>(syntheticExperiences);
  const [draft, setDraft] = useState<CaseDraft>(newCase),
    [transfer, setTransfer] = useState<Partial<Experience> | null>(null),
    [riskCategory, setRiskCategory] = useState<Service>("empleo"),
    [answers, setAnswers] = useState<Record<string, Answer>>({}),
    [checks, setChecks] = useState<Record<string, string>>({});
  // Never fetch catalog or case content in response to editing the private generator.
  const privateRoute = route.pathname.startsWith("/ya-he-pagado");
  useEffect(() => {
    if (demo || privateRoute) return;
    let active = true;
    rpc<Catalog>("protege_catalog")
      .then((data) => {
        if (active) {
          setCatalog(data);
          setError("");
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Las herramientas locales están disponibles. Las estadísticas y las aportaciones necesitan activar el backend de pruebas.",
          );
      });
    return () => {
      active = false;
    };
  }, [demo, privateRoute, revision]);
  return (
    <Context.Provider
      value={{
        catalog,
        catalogError,
        reloadCatalog: () => setRevision((r) => r + 1),
        demo,
        demoMember,
        setDemoMember,
        demoRows,
        setDemoRows,
        draft,
        setDraft,
        clearDraft: () => {
          setDraft(newCase());
          setTransfer(null);
        },
        transfer,
        setTransfer,
        riskCategory,
        setRiskCategory,
        answers,
        setAnswers,
        checks,
        setChecks,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useProtege = () => {
  const context = useContext(Context);
  if (!context) throw new Error("ProtegeProvider required");
  return context;
};
export async function saveExperience(value: Experience, id?: string) {
  const clean = validateExperience(value);
  return rpc<string>("protege_save_experience", {
    p_data: clean,
    p_id: id || null,
  });
}
