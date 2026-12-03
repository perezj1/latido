# Nueva partida · todos los modos

`modos.nuevaPartida.activo` está en `true`. Inicio oculta el carrusel «Juega ahora»
y muestra «Nueva partida · Ruleta y más modos de juego» en los dos filtros de
partidas, con el total de retos recibidos pendientes. El carrusel y sus modos
siguen en el código: con el interruptor en `false` se vuelve al comportamiento
anterior, incluido el título y el destino de la pantalla para elegir rival.

## Rutas y componentes

- `/suizamente/nueva`: `ModePage.jsx`, con Ruleta, «Para jugar solo» y «Para dos».
- `/suizamente/nueva/ruleta`: el componente existente `NewGame` de `Lobby.jsx`.
  Con el interruptor activo se titula «Elige rival» y vuelve a la página de modos.
- Los modos conservan todas sus rutas. Onboarding, la primera partida y las
  acciones de revancha usan `roulettePath(config)` cuando necesitan elegir rival.
  Las acciones que ya crean una partida con un amigo y las invitaciones siguen
  entrando directamente a la partida. Las invitaciones no cambian su cabecera.

`modePage.css` aplica el diseño de `disenos/modos.html` en claro, oscuro y con
menos animaciones. La página nueva usa la cabecera y las monedas de la app y no
tiene la barra inferior, como el diseño. La pantalla original de rival conserva
su barra inferior y sus secciones. El tiempo de los retos usa el formato existente
de la app (por ejemplo «2 d 0 h»); los apodos, monedas y récords son datos vivos.

Se ha añadido exclusivamente el símbolo `sz-ruleta` al sprite, y su SVG a
`public/suizamente-assets/iconos/`. Todos los símbolos publicados conservan sus
dibujos. No se ha ejecutado el generador de iconos.

## Servidor y configuración

`GET /api/suizamente/modos/pagina` hace una llamada a la nueva función autenticada
`public.suizamente_modos_pagina`. Devuelve `solo`, `paraDos`, `totalRetos` y
`servidorAhora`. Cada modo incluye su enlace, ficha y globo; Reto espejo incluye
las personas, caducidades y enlaces de los retos recibidos que aún se pueden
jugar. No devuelve preguntas, respuestas ni contenido privado de las rondas.

La migración aditiva `supabase/suizamente_v58_nueva_partida.sql` incorpora la
función y el bloque de configuración. No sustituye funciones de juego ni toca
reglas, premios, bancos o progreso. Es idempotente: reaplicarla conserva un
interruptor que ya se haya desactivado.

Las fichas se calculan a partir del estado guardado: récord de El minuto suizo,
ronda a medias de los modos nuevos, «Nuevo» sin haber jugado, misterio de hoy y
retos recibidos. El total solo suma retos; el «!» del misterio queda fuera. Los
retos caducados, terminados, de otra persona o de un modo desactivado no cuentan.
Abrir la página no empieza una ronda ni concede premios.

`server/suizamente/modos-pagina.mjs` aplica los interruptores y los órdenes de
`server/suizamente/data/juego.json` en cada respuesta. Cambiar `ordenSolo` o
`ordenParaDos` en ese JSON y desplegar cambia el orden sin cambiar código ni
reaplicar una migración. Los modos omitidos de una lista van al final. Una sección
vacía se oculta; Ruleta se muestra siempre.

## Comprobación

- `node scripts/test-mode-page-server.mjs`: autenticación, privacidad, fichas,
  orden, filtros, retos recibidos/terminados/caducados, importes intactos e
  idempotencia del interruptor apagado.
- `node scripts/test-mode-page-browser.mjs` y `--webkit`: entrada desde Inicio,
  todos los modos, elegir rival y volver, jugar un reto espejo hasta terminarlo,
  desaparición de ambos globos, intro y ronda a medias, misterio resuelto,
  secciones con uno o ningún modo, teclado y menos animaciones.
- Las pruebas existentes de contenido, servidor de los dos modos, experiencia,
  nombres alemanes y elección de rival siguen pasando.

Las capturas de Inicio, Modos y Elige rival, de las pantallas apagadas y de una
sección con un solo modo están en `disenos/capturas-modos/nueva-partida/`, para
Chromium y WebKit, en 390 × 844 y 375 × 667, claro y oscuro. Los avisos de descarga
cancelada al abandonar documentos que emite WebKit se tratan igual que en las
pruebas existentes; cualquier otro error del navegador hace fallar la prueba.
