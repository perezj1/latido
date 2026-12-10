// Read and scrub auth material before the shared Supabase client initializes.
const params = new URLSearchParams(location.hash.slice(1));
export const authReturn = {
  type: params.get("token_type") || "magiclink",
  token:
    location.pathname === "/confirmar" ? params.get("token_hash") || "" : "",
  returnTo: params.get("volver") || "/",
  code:
    location.pathname === "/auth/callback"
      ? new URLSearchParams(location.search).get("code") || ""
      : "",
  error:
    location.pathname === "/auth/callback"
      ? new URLSearchParams(location.search).get("error") ||
        params.get("error") ||
        ""
      : "",
};
if (authReturn.token || authReturn.code || authReturn.error)
  history.replaceState(
    null,
    "",
    location.pathname +
      (location.pathname === "/auth/callback" &&
      ["localhost", "127.0.0.1"].includes(location.hostname)
        ? "?live=1"
        : ""),
  );
