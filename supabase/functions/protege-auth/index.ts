import { createClient } from "npm:@supabase/supabase-js@2.103.2";
import nodemailer from "npm:nodemailer@10.6.6";
import { createAuthHandler } from "./handler.mjs";
const url = Deno.env.get("SUPABASE_URL")!;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(
  url,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  options,
);
const client = (authorization?: string) =>
  createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    ...options,
    ...(authorization
      ? { global: { headers: { Authorization: authorization } } }
      : {}),
  });
const mailer = nodemailer.createTransport({
  host: Deno.env.get("SMTP_HOSTNAME") || "authsmtp.securemail.pro",
  port: Number(Deno.env.get("SMTP_PORT") || 465),
  secure: Deno.env.get("SMTP_SECURE") !== "false",
  auth: {
    user: Deno.env.get("SMTP_USERNAME"),
    pass: Deno.env.get("SMTP_PASSWORD"),
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});
Deno.serve(
  createAuthHandler({
    admin,
    client,
    mailer,
    config: {
      url,
      canonical: Deno.env.get("PROTEGE_APP_URL"),
      allowedOrigins: (Deno.env.get("PROTEGE_ALLOWED_ORIGINS") || "")
        .split(",")
        .filter(Boolean),
      anonKey: Deno.env.get("SUPABASE_ANON_KEY"),
      smtpAvailable:
        !!Deno.env.get("SMTP_USERNAME") && !!Deno.env.get("SMTP_PASSWORD"),
      mailFrom: Deno.env.get("SMTP_FROM") || Deno.env.get("SMTP_USERNAME"),
    },
  }),
);
