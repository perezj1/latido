import { useAuth as useLatidoAuth } from "../../src/hooks/useAuth.jsx";
import type { User, AuthError } from "@supabase/supabase-js";
type Result = { error: AuthError | null };
export type LatidoAuth = {
  authUser: User | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (credentials: { email: string; password: string }) => Promise<Result>;
  signInWithGoogle: (options: { redirectTo: string }) => Promise<Result>;
  signOut: () => Promise<void>;
};
// The existing Latido provider is JavaScript. This boundary supplies its public
// contract without changing the authentication implementation used by other apps.
export const useAuth = useLatidoAuth as unknown as () => LatidoAuth;
