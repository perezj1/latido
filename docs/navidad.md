# Navidad · Latido × Road to Swiss

Página pública: `/navidad` (también admite `/navidad/`). No requiere cuenta,
instalación ni completar el perfil de Latido. La campaña es Navidad y Año Nuevo
2026–2027. El diseño aplica la plantilla «Una noche en los Alpes»: ilustraciones
low poly generadas por código, portada de los Alpes, entrada por la ventana del
chalet y salón con amigos, pizza y nachos. No hay foto en la cabecera.
La imagen al compartir es `public/navidad/og-navidad.jpg` (1200 × 630).
Las imágenes anteriores se conservan para los enlaces ya compartidos.
Se accede mediante la URL: no figura en la navegación, la landing, el buscador,
el sitemap ni el índice para asistentes. Los metadatos indican `noindex, nofollow`.

La sección de negocios y colaboradores abre un correo a `info@latido.ch` con
asunto y campos orientativos ya preparados. No envía mensajes automáticamente.

El marcado de la referencia está en `src/pages/navidad/estructura.html`, las
ilustraciones en `escenas.js` y el comportamiento en `experiencia.js`. React monta
la experiencia y cancela sus animaciones, observadores y listeners al salir.
El CSS se limita a `.xmas-page` para no cambiar el resto de Latido. Se respeta
movimiento reducido: sin parallax ni animaciones, con el salón ya abierto.
El mapa importa `src/lib/navidad-mapa.js` y comparte los datos de los 26 cantones
con el buscador; no duplica los enlaces de WhatsApp. La fuente original facilitada
se conserva en `public/navidad/plantilla.html` y el mapa en `public/navidad/`.

## Activar los grupos

En `src/lib/navidad.js`, completar `CHRISTMAS_WHATSAPP_LINKS` con el enlace de
invitación `https://chat.whatsapp.com/...` del cantón correspondiente. Un valor
vacío o inválido mantiene el estado «En preparación» sin enlace de salida.
No hace falta cambiar la página ni crear registros en Supabase.

Cada entrada tiene las siglas oficiales de su cantón. Por ejemplo, ZH es Zúrich,
GE es Ginebra, VD es Vaud (Lausana) y LU es Lucerna. Después de añadir enlaces,
compilar y desplegar la web para publicarlos.

Se puede compartir una selección con `/navidad?canton=ZH`. El botón de compartir
envía la página general, utiliza el menú nativo cuando está disponible y ofrece
copia al portapapeles o un campo seleccionable como alternativa.

## Comprobaciones

- `node scripts/test-navidad.mjs`
- `npm run build`
- Con Vite en ejecución: `node scripts/test-navidad-browser.mjs`

La compilación genera `dist/navidad/index.html` con metadatos y contenido para
buscadores. Vercel sirve ese archivo para la URL pública y su variante con barra.
Los enlaces individuales se activan al recibirlos; no hay encuentros confirmados
ni inscripciones guardadas en esta página.
