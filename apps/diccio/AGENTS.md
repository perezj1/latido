# Diccio · reglas para Codex (léelas en cada tarea)

**Diccio de latido.ch** es una app web para aprender vocabulario alemán de la vida en Suiza, para la comunidad
hispanohablante. Vive en **https://diccio.latido.ch**, como app independiente de latido.ch: su propio proyecto
de Vercel, su propio dominio y su propia app instalable. Solo comparte con Latido el Supabase (las cuentas).

## La carpeta `diccio/`
- Es **material de referencia**. No la borres ni la cambies. Si no quieres que se suba, añade `diccio/` a
  `.gitignore`.
- Lo que la app necesite (los JSON de `diccio/data/` y los logos de `diccio/marca/`) **cópialo** dentro de
  `apps/diccio/` y di dónde lo has puesto.
- El diseño de referencia es `diccio/disenos/diccio.html`: se usa entero en el navegador. La app tiene que verse y
  recorrerse igual.

## Siempre
- **Ni commit ni push.** Yo reviso y subo.
- **Pregúntame antes** de:
  - crear o cambiar una migración, una tabla, una RPC o una política RLS;
  - tocar el Auth compartido de Latido (`src/hooks/useAuth.jsx`) o el puente de cuentas de Latido (SSO) y sus
    orígenes permitidos;
  - cambiar la configuración de Supabase: proveedores, plantillas de correo o URLs de redirección;
  - instalar una dependencia nueva que no use ya `apps/suizamente`.
- **No toques nada de Latido, Suizamente ni Protege** fuera de `apps/diccio/`. Si de verdad hace falta, dime qué
  y por qué antes de hacerlo.
- **Una cuenta creada en Diccio no puede acabar visible en Latido**: ni perfil, ni listados, ni correos de Latido.
  Si pasaría, para y dímelo.
- **Nunca claves de servicio en el código del navegador.** Solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- **Textos:** los del diseño, tal cual y en español. Tono cercano pero no infantil. Las palabras alemanas llevan
  `lang="de"`.
- **Nada de emojis en la interfaz.** Iconos de línea (los del diseño) y las ilustraciones del diseño.
- **Letra Poppins** en toda la app (`@fontsource/poppins`, ya la usa Latido). La «Clásica» (Fraunces) y la «A
  mano» (Caveat) solo para las palabras, si la persona las elige.
- **Accesibilidad:** se usa con teclado y lector de pantalla, el foco se ve, zonas táctiles de 44 px o más, y con
  «Menos animaciones» se entiende igual.
- **Sin cuenta también se juega.** El progreso se guarda en el dispositivo y, con cuenta, también en Supabase.
- **Plus es solo diseño.** No hay cobros. Ninguna clave de pago, ni de prueba, sin que yo lo diga.

## Al acabar cada tarea
- Pasa lint, tests y build de `apps/diccio` (y el build de Latido si has tocado algo compartido).
- Compara cada pantalla con el diseño a 390 × 844, 375 × 667 y 1280 de ancho. Guarda las capturas en
  `output/diccio/`.
- Escribe o actualiza `apps/diccio/IMPLEMENTACION.md`: qué has hecho, cómo probarlo, lo que no cabía en el diseño
  y dónde lo has puesto, y lo que necesita mi permiso.
