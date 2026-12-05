# Actualización automática de la PWA instalada

Cada publicación genera una versión común para el HTML, `/app-version.json` y el service worker. La huella incluye el código, los estilos, los archivos públicos (también SVG con URL fija) y el identificador de despliegue/commit disponible. Los metadatos y el worker se consultan sin caché HTTP.

La app busca versiones nuevas al abrirse, volver al primer plano, recuperar conexión y cada minuto mientras esté visible. Comprueba que el nuevo worker haya instalado correctamente los archivos antes de recargar. La recarga es automática, conserva la URL, la sesión y los datos guardados; no hace falta borrar datos, reinstalar ni pulsar actualizar.

## Momento de la recarga

Se aplica en Inicio y otras pantallas de consulta, tras una breve pausa de interacción. Se aplaza durante partidas, preguntas, alta/acceso, edición de perfiles y otros editores; también con formularios, diálogos, texto modificado o escrituras API pendientes. Se vuelve a comprobar al cerrar el diálogo, terminar la escritura o llegar a una pantalla segura. Sin conexión se mantiene la app actual y se comprueba de nuevo al recuperarla. Una marca por versión evita recargas repetidas si falla la entrega.

Los clientes antiguos que aún no tienen el detector se adaptan cuando el navegador instala el nuevo worker: este les avisa y, si no reconocen el protocolo, espera una consulta pasiva reciente de Inicio antes de abrir la nueva versión. No se usa `WindowClient.url` para deducir la pantalla actual, porque puede conservar la URL de creación tras navegar dentro de React. Se toma el origen de la consulta y se cancela la recarga si después se inicia/prepara una partida o hay una escritura en curso. Las peticiones de escritura pasan una sola vez a la red, sin caché ni reintentos añadidos. El mecanismo no puede ejecutar código mientras el sistema tiene la PWA suspendida o sin conexión; la comprobación se hace al volver a estar activa.

El worker conserva las cachés que aún necesitan las ventanas abiertas de versiones anteriores, incluso si se publican varias versiones durante una partida. Retira solo cachés propias que ya no se usan; no borra las de otras aplicaciones. Los recursos públicos de la nueva versión se precargan evitando la caché HTTP antigua. Las respuestas personales, el acceso y los metadatos de versión nunca se almacenan en la caché del worker. Se mantienen las notificaciones push.

## Archivos

- `game/appUpdates.js`: detección, coordinación con el worker y recarga segura automática.
- `game/updateSafety.js` y `game/src/lib/suizamenteV2.js`: bloqueo mientras una escritura sigue pendiente.
- `game/main.jsx`: activación del detector en la app publicada.
- `public/sw.js`: protocolo de versión, adaptación de clientes antiguos y conservación/retirada de cachés.
- `vite.game.config.js`: versión coherente en los tres artefactos y huella de archivos públicos.
- `vercel.json`: cabecera sin caché para `/app-version.json`.
- `scripts/test-actualizaciones-pwa-browser.mjs`: publicaciones reales A → B → C con service workers en Chromium y WebKit.
- `test/service-worker-update.test.mjs`: cachés, rutas de clientes antiguos y paso único de escrituras.
- `scripts/test-suizamente-delivery.mjs`: metadatos y shell coherentes, descarga mínima y presupuesto del juego conservado en su tamaño publicado antes de este cambio (135.314 bytes).

Sin migraciones ni cambios en reglas, premios o configuración del juego.

## Validación

`npm run build`, `node --test test/service-worker-update.test.mjs`, `node scripts/test-suizamente-delivery.mjs`, `node scripts/test-suizamente-push-routing.mjs`, `node scripts/test-actualizaciones-pwa-browser.mjs` (también `--webkit`) y regresión `node scripts/test-seguir-jugando-browser.mjs`.

Se comprueban primera instalación sin recarga, detección al volver al primer plano, versión nueva sin bucles, sesión intacta, SVG con caché HTTP larga actualizado, pregunta/formulario/escritura/diálogo/texto pendiente protegidos, varias versiones abiertas, reconexión y adaptación de clientes anteriores. Para probarlo: mantener instalada y abierta la PWA en Inicio, publicar otra versión y volver a la app; durante una pregunta la versión se aplicará al volver a Inicio.
