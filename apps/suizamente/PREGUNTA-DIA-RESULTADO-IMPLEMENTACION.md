# Resultado de la pregunta del día y recuperación de carga

El nuevo resultado está activo mediante `preguntaDia.resultadoNuevo` en
`server/suizamente/data/juego.json`. Se añade a la configuración HTTP para que
no dependa de actualizar la copia de configuración de Supabase. No requiere SQL
ni migraciones. Con `false`, `Community.jsx` mantiene su render anterior.

## Cambios

- `DayResult.jsx` y `dayResult.css`: fondo claro, resumen según los votos,
  opciones en lista, progreso, desglose con pestañas accesibles, un solo compartir
  y próxima medianoche de Zúrich. Estilos también en oscuro y 375 px.
- `Sharing.jsx`: variante opcional de FactCard para esta pantalla; reutiliza las
  acciones existentes de libreta y corrección, sin cambiar las demás vistas.
- `config.mjs`, `http.mjs`, `data/juego.json`: publicación del interruptor.
- `public/app-recovery.js`, `game/Recovery.jsx`, `game/main.jsx`, `index.html`,
  `game/loading.css`, `vite.game.config.js`: recuperación ante entrada o módulos
  fallidos, pantalla vacía al volver a primer plano y errores de React. Como
  máximo una recarga automática en dos minutos. Reintento manual si persiste y
  espera de conexión si no hay red. No borra almacenamiento ni repite votos.
- `package.json` y dos scripts de pruebas de navegador.

No se añade el aviso del resultado, por petición expresa de Latido. No cambian
el voto, el premio +5 ni el mínimo para porcentajes y desgloses: el servidor
existente sigue filtrando los grupos antes de enviarlos.

## Probar

```sh
npm run test:dia:resultado
npm run test:recuperacion
npm run build
```

Las pruebas usan React y PostgreSQL desechable, sin datos de producción. Cubren
primer voto, pocos votos, mayoría/minoría/empate, grupos ocultos con menos del
mínimo, premio único, libreta, corrección y compartir. Capturan cada caso a
390 × 844 y 375 × 667 en claro/oscuro, incluida la vista anterior. Comprueban
tamaños táctiles, nombres accesibles y las flechas de las pestañas. El cálculo
de medianoche prueba jornadas de 23 y 25 horas.

Las pruebas de recuperación cortan la entrada y una pantalla, mantienen un
fallo persistente, provocan un error de React y una restauración vacía y simulan
sin conexión. Comprueban el límite de recargas, la ruta y la sesión conservadas,
el botón de reintento y que no se recargue por una precarga fallida.

Capturas y comparaciones con el diseño original:
`output/dia-resultado/{chromium,webkit}/ResultadoPocos-comparacion.html` y
`Resultado-comparacion.html`, con sus PNG. No se modifica `mejoras.html`.
La variante `false` se comparó píxel a píxel con `Community.jsx` del commit
anterior `eb4a4eb`: resultado idéntico en los dos tamaños y los dos temas.

## Comprobación general

Las pruebas específicas pasan en Chromium y WebKit. `npm test` mantiene 27 de
29 pruebas aprobadas: hay dos fallos anteriores a este cambio, reproducidos
también con los archivos de HEAD extraídos en un directorio aislado. Están en
`datos-demo.test.mjs` (dato de ejemplo `montana_lago`) y
`service-worker-update.test.mjs` (contrato del service worker de la aplicación
antigua). Esos archivos, sus datos y el service worker no se modifican aquí.
El script antiguo `test-suizamente-loading-browser.mjs` tampoco está actualizado
al formulario Nueva partida actual: busca `.sv-start-random small`, que ya no
existe antes de este cambio. Las pruebas de recuperación nuevas ejercitan la
entrada y los fallos de módulos con la app actual.
El script antiguo de Inicio avanza por el resultado nuevo y falla después al
buscar el control antiguo del mapa (`button` en vez del enlace actual), sin
cambios aquí en el mapa. La comprobación de presupuesto de entrega conserva
un límite anterior de 115 kB; tanto producción anterior como este build tienen
121.925 bytes en ese mismo grafo inicial, sin crecimiento por esta mejora.
La prueba actual de Nueva partida pasa.

La navegación y el lector de pantalla se comprueban mediante la estructura
ARIA y teclado en navegador; queda pendiente la revisión con un lector de
pantalla físico en dispositivo.
