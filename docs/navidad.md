# Navidad · Road to Swiss × Latido.ch

Página pública: `/navidad` (también admite `/navidad/`). No requiere cuenta,
instalación ni completar el perfil de Latido. La campaña es Navidad y Año Nuevo
2026–2027. El diseño aplica la plantilla «Postal de Navidad»: verde pino, papel
y rojo, títulos en Instrument Serif y texto en Poppins. La postal incluye una
ilustración del chalet generada por código, sello, matasellos y mensaje manuscrito.
La imagen al compartir es `public/navidad/og-navidad-postal.jpg` (1200 × 630).
Las imágenes anteriores se conservan para los enlaces ya compartidos.
Se accede mediante la URL: no figura en la navegación, la landing, el buscador,
el sitemap ni el índice para asistentes. Los metadatos indican `noindex, nofollow`.

La sección de negocios y colaboradores abre un correo a `info@latido.ch` con
asunto y campos orientativos ya preparados. No envía mensajes automáticamente.

El marcado de la referencia está en `src/pages/navidad/estructura.html`, las
ilustraciones en `escenas.js` y el comportamiento en `experiencia.js`. React monta
la experiencia y cancela sus animaciones, observadores y listeners al salir.
El CSS se limita a `.xmas-page` para no cambiar el resto de Latido. Se respeta
movimiento reducido: postal quieta, mensaje completo, sin nieve ni rotor.
El botón flotante se oculta en el buscador y el pie para dejar los enlaces accesibles.
El mapa importa `src/lib/navidad-mapa.js` y comparte los datos de los 26 cantones
con el buscador; no duplica los enlaces de WhatsApp. Es una maqueta navideña
low poly de noche: relieve facetado iluminado por la luna (Meseta y Jura nevados,
cumbres blancas en los Alpes, lagos), bosques de pinos, una casita con la ventana
encendida en cada pueblo y edificios en las ciudades. El relieve viene ya calculado
en `src/pages/navidad/mapa-relieve.js`, que genera `node scripts/generar-mapa-navideno.mjs`;
para cambiarlo, edita el script y vuelve a ejecutarlo. Encima del SVG, un canvas
(`#map-fx`) hace que las luces titilen y pinta estrellas, una estrella fugaz, nieve
y el halo dorado. Sin zona elegida, toda Suiza brilla con su halo. Al elegir una,
sus cantones suben, se iluminan con borde y halo dorados y una estrella en la capital principal,
y los demás quedan en penumbra. Los cantones entran de oeste a este la primera vez
que se ve el mapa. El selector elige la zona; la búsqueda filtra sus opciones;
el mapa no recibe clics y no hay una segunda lista de tarjetas de cantón.
Los botones de acción muestran solo texto y los campos usan un único foco dorado.
Se han retirado las copias
públicas de la plantilla y del mapa del diseño anterior, que no utilizaba la página.

## Activar los grupos

En `src/lib/navidad.js`, `CHRISTMAS_GROUPS` agrupa los 26 cantones en seis zonas,
y `CHRISTMAS_WHATSAPP_LINKS` configura una única invitación por grupo:

| Grupo | Cantones |
| --- | --- |
| Zúrich y este | ZH, AG, AI, AR, GL, GR, SG, SH, TG |
| Tesino | TI |
| Ginebra | GE |
| Vaud y Valais | VD, VS, FR, NE |
| Berna y Basilea | BE, BL, BS, JU, SO |
| Lucerna y centro | LU, NW, OW, SZ, UR, ZG |

El selector muestra seis zonas; la búsqueda acepta sus nombres, los 26 cantones y
sus ciudades. Si el texto corresponde a una sola zona, esta se selecciona
automáticamente y aparece su enlace de WhatsApp. Una búsqueda vacía, ambigua o sin
resultados quita la selección para evitar mostrar un grupo que no corresponda.
Al elegir una zona se destacan todos sus cantones en el mapa.
El panel del grupo solo aparece con una selección. Cualquier persona
hispanohablante en Suiza puede participar, gratis y sin registro. Los créditos
identifican la propuesta como «Una propuesta de aridondetoque (Road to Swiss),
creada por Latido.ch», con enlace a Instagram de aridondetoque.
Un enlace vacío o inválido conserva el estado «En preparación» sin salida.
No se crean registros en Supabase ni se participa automáticamente en los grupos.

Se puede compartir una zona con `/navidad?grupo=zurich-este`. Los enlaces anteriores
como `/navidad?canton=ZH` siguen abriendo el grupo de esa zona. El botón de compartir
envía la página general, utiliza el menú nativo cuando está disponible y ofrece
copia al portapapeles o un campo seleccionable como alternativa.

## Comprobaciones

- `node scripts/test-navidad.mjs`
- `npm run build`
- Con Vite en ejecución: `node scripts/test-navidad-browser.mjs`

La compilación genera `dist/navidad/index.html` con metadatos y contenido para
buscadores. Vercel sirve ese archivo para la URL pública y su variante con barra.
Las seis invitaciones están activas; no hay encuentros confirmados
ni inscripciones guardadas en esta página.
