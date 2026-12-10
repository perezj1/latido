// Server-only auth. Tokens, passwords, addresses and SMTP credentials must never be logged.
export function createAuthHandler({
  admin,
  client,
  mailer,
  config,
  fetcher = fetch,
}) {
  const origins = new Set([
    "https://protege.latido.ch",
    "https://latido-protege.vercel.app",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    ...(config.allowedOrigins || []),
  ]);
  const returns = new Set([
    "/",
    "/experiencia",
    "/cuenta-tu-experiencia",
    "/radar",
    "/mi-cuenta",
  ]);
  const canonical = config.canonical || "https://protege.latido.ch";
  const hash = async (value) =>
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    );
  const hex = (bytes) =>
    [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const digest = async (value) => hex(await hash(value));
  const challenge = async (value) =>
    btoa(String.fromCharCode(...(await hash(value))))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  const rpc = async (name, args) => {
    const r = await admin.rpc(name, args);
    if (r.error)
      throw new Error("Solicitud caducada o no válida. Vuelve a empezar.");
    return r.data;
  };
  const rate = async (value, action) =>
    rpc("protege_auth_rate", {
      p_email_hash: await digest(value),
      p_action: action,
    });
  const trustedUser = async (user) => {
    const r = await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { ...user.app_metadata, protege_email_verified: true },
    });
    if (r.error)
      throw new Error("No se pudo confirmar el acceso. Inténtalo de nuevo.");
    return r.data.user;
  };
  return async (req) => {
    const origin = req.headers.get("origin") || "";
    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origins.has(origin) ? origin : "null",
      "Access-Control-Allow-Headers":
        "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    };
    const respond = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers });
    if (!origins.has(origin))
      return respond({ error: "Origen no permitido." }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return respond({ error: "Método no permitido." }, 405);
    try {
      const raw = await req.text();
      if (raw.length > 4096)
        return respond({ error: "Solicitud no válida." }, 400);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return respond({ error: "Solicitud no válida." }, 400);
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        return respond({ error: "Solicitud no válida." }, 400);
      const returnTo = returns.has(body.return_to) ? body.return_to : "/";
      if (body.action === "health") {
        const permission = await client(
          req.headers.get("authorization") || "",
        ).rpc("protege_auth_rate", {
          p_email_hash: await digest("smtp-health"),
          p_action: "verify",
        });
        if (permission.error) return respond({ error: "No autorizado." }, 403);
        await mailer.verify();
        return respond({ smtp_connected: true });
      }
      if (body.action === "google_start") {
        if (!/^[A-Za-z0-9_-]{43}$/.test(body.challenge || ""))
          return respond({ error: "Solicitud no válida." }, 400);
        if (!(await rate(body.challenge, "request")))
          return respond(
            { error: "Espera unos minutos y vuelve a intentarlo." },
            429,
          );
        await rpc("protege_oauth_begin", {
          p_challenge: body.challenge,
          p_origin: origin,
          p_return: returnTo,
        });
        // Same Google OAuth provider and registered callback as Suizamente; no new Google credentials.
        const q = new URLSearchParams({
          provider: "google",
          redirect_to:
            origin +
            "/auth/callback" +
            (origin.startsWith("http:") ? "?live=1" : ""),
          code_challenge: body.challenge,
          code_challenge_method: "s256",
          prompt: "select_account",
        });
        return respond({ url: config.url + "/auth/v1/authorize?" + q });
      }
      if (body.action === "google_finish") {
        if (
          typeof body.code !== "string" ||
          body.code.length > 1024 ||
          !/^[A-Za-z0-9_-]{43}$/.test(body.verifier || "")
        )
          return respond(
            {
              error:
                "Vuelve a iniciar el acceso con Google desde este dispositivo.",
            },
            400,
          );
        const saved = await rpc("protege_oauth_finish", {
          p_challenge: await challenge(body.verifier),
          p_origin: origin,
        });
        // Auth verifies Google, consumes the code and checks the browser's PKCE verifier.
        const response = await fetcher(
          config.url + "/auth/v1/token?grant_type=pkce",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: config.anonKey,
            },
            body: JSON.stringify({
              auth_code: body.code,
              code_verifier: body.verifier,
            }),
          },
        );
        const data = await response.json();
        if (
          !response.ok ||
          !data.access_token ||
          !data.refresh_token ||
          !data.user ||
          !data.user.app_metadata?.providers?.includes("google")
        )
          return respond(
            { error: "El acceso con Google ha caducado. Vuelve a intentarlo." },
            400,
          );
        const profile = await admin
          .from("profiles")
          .select("id,banned")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile.error || profile.data?.banned)
          return respond({ error: "Esta cuenta no está disponible." }, 403);
        return respond({
          session: { ...data, user: await trustedUser(data.user) },
          return_to: saved.return_to,
        });
      }
      if (body.action === "verify") {
        if (
          !/^[a-f0-9]{40,128}$/i.test(body.token_hash || "") ||
          !["signup", "magiclink", "recovery"].includes(body.token_type)
        )
          return respond(
            { error: "El enlace no es válido. Solicita otro." },
            400,
          );
        if (!(await rate(body.token_hash, "verify")))
          return respond(
            { error: "Espera unos minutos y vuelve a intentarlo." },
            429,
          );
        const { data, error } = await client().auth.verifyOtp({
          token_hash: body.token_hash,
          type: body.token_type,
        });
        if (error || !data.session || !data.user)
          return respond(
            { error: "El enlace ha caducado o ya se ha usado. Solicita otro." },
            400,
          );
        return respond({
          session: { ...data.session, user: await trustedUser(data.user) },
        });
      }
      if (
        !["login", "signup", "request", "recovery"].includes(body.action) ||
        typeof body.email !== "string"
      )
        return respond({ error: "Solicitud no válida." }, 400);
      const email = body.email.trim().toLowerCase();
      if (
        email.length > 254 ||
        !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email)
      )
        return respond({ error: "Revisa el correo electrónico." }, 400);
      if (!(await rate(email, body.action === "login" ? "verify" : "request")))
        return respond(
          { error: "Espera unos minutos antes de volver a intentarlo." },
          429,
        );
      if (body.action === "login") {
        if (
          typeof body.password !== "string" ||
          !body.password ||
          body.password.length > 256
        )
          return respond({ error: "Introduce tu contraseña." }, 400);
        const { data, error } = await client().auth.signInWithPassword({
          email,
          password: body.password,
        });
        if (error || !data.session || !data.user)
          return respond(
            {
              error:
                "Correo o contraseña incorrectos. También puedes entrar con un enlace.",
            },
            400,
          );
        const profile = await admin
          .from("profiles")
          .select("id,banned")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile.error) throw new Error("No se pudo comprobar la cuenta.");
        if (profile.data?.banned)
          return respond({ error: "Esta cuenta no está disponible." }, 403);
        if (
          body.method === "latido" &&
          (!profile.data || data.user.app_metadata.protege_only)
        )
          return respond(
            { error: "Usa el acceso con correo para esta cuenta de Protege." },
            400,
          );
        if (
          data.user.app_metadata.protege_only &&
          !data.user.app_metadata.protege_email_verified
        )
          return respond(
            {
              error:
                "Confirma primero tu correo. Puedes pedir un enlace para entrar.",
            },
            403,
          );
        return respond({
          session: { ...data.session, user: await trustedUser(data.user) },
        });
      }
      if (
        body.action === "signup" &&
        (typeof body.password !== "string" ||
          body.password.length < 8 ||
          body.password.length > 256)
      )
        return respond(
          { error: "La contraseña debe tener entre 8 y 256 caracteres." },
          400,
        );
      if (!config.smtpAvailable)
        return respond(
          {
            error:
              "El correo no está disponible temporalmente. Inténtalo más tarde.",
          },
          503,
        );
      const type =
        body.action === "signup"
          ? "signup"
          : body.action === "recovery"
            ? "recovery"
            : "magiclink";
      const { data, error } = await admin.auth.admin.generateLink({
        type,
        email,
        ...(type === "signup" ? { password: body.password } : {}),
        options: {
          data: { registro_origen: "protege" },
          redirectTo: canonical + "/confirmar",
        },
      });
      if (error || !data.properties?.hashed_token) {
        if (
          (type === "recovery" && error?.code === "user_not_found") ||
          (type === "signup" &&
            ["email_exists", "user_already_exists"].includes(error?.code))
        )
          return respond({ sent: true });
        if (error?.code === "weak_password")
          return respond(
            {
              error:
                "Elige una contraseña más segura, de al menos 8 caracteres.",
            },
            400,
          );
        throw new Error("No se pudo preparar el acceso. Inténtalo más tarde.");
      }
      const tokenType = data.properties.verification_type;
      if (!["signup", "magiclink", "recovery"].includes(tokenType))
        throw new Error("No se pudo preparar el enlace.");
      const link =
        canonical +
        "/confirmar#token_hash=" +
        encodeURIComponent(data.properties.hashed_token) +
        "&token_type=" +
        tokenType +
        "&volver=" +
        encodeURIComponent(returnTo);
      const recovering = type === "recovery",
        label = recovering ? "Recuperar contraseña" : "Confirmar acceso";
      const text = `Protege de latido.ch\n\nAbre este enlace y pulsa «${label}»:\n${link}\n\nEs de un solo uso. Si no lo has solicitado, puedes ignorar este correo.\n\nProtege de latido.ch`;
      await mailer.sendMail({
        from: config.mailFrom,
        to: { address: email, name: "" },
        subject: recovering
          ? "Recupera tu contraseña de Protege"
          : "Tu enlace para entrar en Protege",
        text,
        html: `<div style="font:16px/1.6 Arial,sans-serif;color:#0f1a2b;max-width:560px;margin:auto"><h1>Protege</h1><p>Una herramienta de latido.ch</p><p>Abre el enlace y confirma que has solicitado este acceso.</p><p><a style="display:inline-block;background:#2f5bd6;color:white;padding:14px 22px;border-radius:12px;text-decoration:none" href="${link}">${label}</a></p><p>Es de un solo uso. Si no lo has solicitado, puedes ignorar este correo.</p><p>Protege de latido.ch</p></div>`,
      });
      return respond({ sent: true });
    } catch {
      return respond(
        {
          error:
            "No se pudo completar la solicitud. Inténtalo de nuevo o pide otro enlace.",
        },
        503,
      );
    }
  };
}
