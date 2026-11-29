# Álbum táctil y Wörtli

Petición de Latido del 29 de noviembre de 2026, incluido el adjunto de Wörtli.

## Álbum

`Rewards.jsx` y `useAlbumSwipe.js` reconocen el gesto horizontal sobre la cuadrícula
de cartas. Izquierda avanza y derecha retrocede; los extremos no dan la vuelta.
Los movimientos verticales y de varios dedos se conservan. El toque y el gesto
se distinguen; se descarta el clic de compatibilidad que un navegador puede emitir
después de abrir la ficha en un portal. Otro pointerdown lo restablece, por lo que
los controles del modal siguen respondiendo. Ratón y teclado conservan los clics
y flechas. El índice cambia en memoria: no añade peticiones ni altera el álbum.

## Wörtli y fuentes

La configuración es `server/suizamente/data/juego.json → mejoras.wortli`, con los
valores de MEJORAS.md y `activo: true`, por petición expresa de Latido del
29 de noviembre de 2026. Los otros campos y flags se conservan.
No existe selector de idioma. El banco actual incluye 414 palabras: las 114 de
las líneas DE de una palabra de `fuentes/vocabulario.txt`, copiado sin cambios
del paquete, y 300 nuevas de alemán estándar en `fuentes/wortli-aleman.txt`.
Las dos listas se mezclan y cada palabra conserva su etiqueta de idioma.
Las referencias por palabra y el hash de la fuente con saltos LF están en
`fuentes/wortli-aleman-referencias.json`. Los significados y géneros se contrastaron
con Langenscheidt, Duden y PONS; los textos breves de los datos son redacción propia.

`herramientas/generar-wortli.js` valida y, con `--escribir`, genera
`data/wortli.json` y `server/suizamente/data/wortli.json`. Rechaza campos vacíos,
duplicados entre listas, HTML, longitudes inválidas y letras fuera del teclado.
Las frases de la fuente suiza se excluyen. No modifica vocabulario, álbum,
preguntas, generadores previos ni otros bancos. El banco privado y las fuentes
no se sirven por Vite ni se copian al build público.

## Servidor y migraciones

**V50** añade `wortli_palabras`, `wortli_perfiles`, `wortli_partidas` y
`wortli_jugadas`, con RLS y sin acceso directo de anon/authenticated. La explicación
se guarda como `wortli_explicacion_vista` en el perfil del modo, vinculado a la
cuenta. Una partida activa por persona se reanuda en cualquier dispositivo.
La selección aleatoria mezcla ambas listas y agota cada ciclo antes de repetir.

Solo las rutas nuevas `mejoras/wortli/*` se procesan en el nuevo motor. La RPC
original se conserva como `wort50_mejoras_base`; apagado, las rutas anteriores
delegan en ella. El resumen solo añade la fila de Wörtli cuando está activo.

Cada jugada usa clave de idempotencia y versión, con bloqueo por cuenta. Las
letras muestran sus posiciones y la casilla descubre solo la posición elegida.
El coste de casilla es el techo de bolsa inicial / letras, no las monedas restantes.
La solución ignora espacios y mayúsculas, conserva las diéresis. La bolsa vacía,
rendición o acierto cierran la palabra; después se rechazan nuevas jugadas.

El premio se registra una vez con motivo `wortli` y ref de partida. Las nuevas
palabras traen una bolsa de 10 monedas: cada fallo saca 1, el significado y
resolver mal sacan 2. Al resolver se paga lo que quede (máximo 10), y 5 XP. Perder o rendirse da
2 XP y cero monedas. Todas dan premio: no hay límite de cinco palabras.
`monedasAlDiaMax: null` deja el tope opcional apagado. «Hoy» suma monedas
efectivamente pagadas durante el día de Zúrich. Nunca se descuentan monedas
de la persona. El porcentaje requiere veinte partidas
terminadas de esa palabra. Antes del final no se envían palabra, id del banco
ni dato; el significado solo llega al comprar su pista.

**V51** publica el banco privado y añade únicamente la configuración que falta,
apagada. No cambia los otros flags ni los datos de sistemas existentes. Las
migraciones se pueden repetir sin perder partidas o cambiar contenido publicado.

**V52** añade funciones para puntos, premios pequeños y total diario, y un índice
para consultar los premios de cada cuenta por fecha. No altera tablas existentes
ni los snapshots, jugadas o movimientos guardados. Una partida cuyo snapshot
no contiene `puntos` sigue en el motor V50 con su premio original. Se conservan
las claves antiguas `bote` y `palabrasConPremioAlDia` para compatibilidad; las
partidas nuevas no las usan. El seed añade las reglas nuevas solo si aún faltan,
sin activar Wörtli ni modificar la configuración de otras mejoras.

**V54** añade el motor de bolsa y el guardado de palabras en la libreta, sin
crear otra libreta ni modificar los motores publicados V50/V52. Las partidas
guardan sus reglas al empezar: las anteriores siguen en su motor y conservan
premios, costes y jugadas. Las claves `puntos`, `puntosPorMoneda`, `bote` y el
límite antiguo siguen presentes por compatibilidad, pero no se usan en las
partidas nuevas con `bolsa`. El servidor devuelve las monedas efectivamente
perdidas, limitadas a lo que había; nunca resta monedas de la cuenta.

`PUT mejoras/wortli/{id}/libreta` guarda o quita una palabra propia terminada.
Antes del final se rechaza y no se revela el identificador del banco. El dato
se construye con el snapshot del servidor, con palabra, significado y dato;
se ignora contenido enviado por el cliente. Usa `suizamente_libreta`, su límite
existente y la categoría `idioma`. La clave estable de la palabra evita duplicarla
entre ciclos; se puede quitar tanto con el marcador como desde la Libreta.
Guardar no modifica la partida, su versión ni el libro de movimientos.
La migración actualiza solo las reglas nuevas de Wörtli y, una vez, la versión
de configuración; conserva el interruptor encendido y el tope diario `null`.

## Pantallas y recursos

`MejorasWortli.jsx`, `WortliBag.jsx`, `wortli.css` y `wortliBag.css` implementan
explicación, juego, resuelto y bolsa vacía, sin barra de navegación superpuesta.
`public/suizamente-assets/wortli/bolsa.svg` conserva los trazos y colores del
dibujo original; solo añade el namespace requerido para cargarlo como imagen SVG.
Teclado QWERTZ con Ü, Ö y Ä, teclas
de al menos 44 px de alto y casillas que caben en 375 px. El «?» vuelve a las reglas;
«Otra palabra» continúa directamente. Cada coste anima hasta tres monedas y su
«−n». Con la preferencia del sistema o el ajuste de menos animaciones solo se
actualizan el número y el «−n». Al terminar: marcador de libreta, «Conseguiste»,
bolsa, monedas y XP, «Otra palabra» y «Volver». El porcentaje no se muestra en
el resultado nuevo; permanece disponible en el servidor. La vista de puntos
se conserva para las partidas que empezaron bajo las reglas anteriores.

La partida se juega únicamente con las letras del teclado y las pistas: no hay
botón «Resolver» ni formulario de palabra completa. Al descubrir todas las
casillas, el servidor termina y paga la partida automáticamente. El endpoint
anterior de resolver se conserva para compatibilidad; las reglas y los snapshots
de las partidas anteriores no cambian.

El icono Ü se copia del SVG original a `wortli.svg` y al sprite. Home, Menú,
MejorasShared, mejorasPreload, suizamenteModes y las rutas añaden únicamente los
accesos bajo el flag. Con cuatro modos, la fila de Inicio permite deslizar y deja
asomar el cuarto: Minuto, Wörtli, Misterio y Espejo. El Menú coloca Wörtli después
de Minuto y antes de Espejo. El icono Ü original y los paneles usan celeste; la
etiqueta suiza es naranja claro y la alemana, azul claro. Las rutas de datos
están en `mejoras-routes.mjs`.

## Comprobaciones

```sh
npm run test:album:swipe
npm run test:wortli
npm run test:mejoras:servidor
npm run test:mejoras:contenido
node herramientas/generar-calendario-misterios.mjs
node herramientas/generar-misterios.js
npm run build
```

Las pruebas del servidor cubren propiedad, moderación/auth heredadas, ciclos sin
repetición, cuenta compartida, letras y diéresis, costes corto/largo, significado,
resolver fallado, pérdida y rendición con XP, porcentaje 19/20, diez premios
consecutivos, total diario de Zúrich, tope opcional, reglas antiguas, duplicados,
versiones antiguas y jugadas tardías. Las del generador prueban alemán estándar
solo en una carpeta temporal; no se publica contenido de ejemplo.
`test-wortli-bolsa-servidor.mjs` cubre el motor nuevo, los dos motores anteriores,
guardado antes/después del final, propiedad, capacidad, contenido del servidor,
guardar/quitar repetidos y ausencia de nuevos pagos al guardar.

Chromium y WebKit prueban ambas direcciones del Álbum, sus límites, toque normal,
gestos verticales y de dos dedos, sin lecturas adicionales. Wörtli se prueba en
390 × 844 y 375 × 667, con las dos etiquetas y el banco alemán real, palabra de
15 letras, ayuda, casilla, significado, resolver fallado, resultado y sin bote,
y otra sesión de la misma cuenta. Apagado, no aparece ni carga módulo/API.

Capturas locales ignoradas por Git: `output/album-swipe/`, `output/wortli/` y sus
comparaciones junto a `mejoras.html` en `output/wortli/comparaciones/`.
Las capturas nuevas de la bolsa están en `output/wortli-bolsa/`, con Chromium
y WebKit a ambos tamaños, y las cuatro comparaciones en su carpeta
`comparaciones/`. Se generan con `node scripts/comparar-wortli.mjs --bolsa`.

## Operación

Wörtli está **encendido en producción** por petición expresa de Latido. Para
probarlo localmente con el banco real y sin tocar producción:

```js
const preview = await startSuizamentePreview(5762, {
  mejoras: { wortli: true, minuto: true, espejo: true, misterio: true, unToque: true }
})
```

El interruptor sigue disponible: debe coincidir en el archivo,
`suizamente_private.mejoras_configuracion.mejoras` y la configuración guardada
del juego. La migración V53 añade las 300 palabras sin tocar las 114 existentes
y activa solo Wörtli en ambas configuraciones. No cambia partidas ni premios.
Al activarlo incrementa una vez la versión de configuración que ya consulta el
juego. Así, una sesión abierta detecta el modo al volver a la app sin reinstalarla.
Reaplicar la migración no vuelve a incrementar la versión ni duplica palabras.
La publicación se reproduce con:

```sh
node herramientas/generar-wortli.js --escribir
node scripts/generar-wortli-publicacion.mjs --salida supabase/suizamente_v53_wortli_activar_300.sql --activar
```

Los archivos SQL publicados no se sobrescriben con otro contenido. Para un
lote posterior hay que utilizar un nombre nuevo. Sin `--activar`, la herramienta
solo añade palabras y conserva los interruptores. No se publican fixtures.

Para la bolsa, desplegar el código y aplicar `suizamente_v54_wortli_bolsa_libreta.sql`.
La vista sigue admitiendo las reglas de puntos mientras el servidor se actualiza;
el marcador aparece cuando el servidor confirma que admite el guardado. V54
mantiene el flag encendido. La preferencia de explicación vista y las palabras
ya jugadas no se reinician. Los dispositivos que ya tengan la app abierta
reciben las reglas mediante la versión de configuración; el código nuevo se
carga al abrir o recargar la app, sin reinstalar ni borrar sus datos.

V50 y V51 se aplicaron en producción el 29 de noviembre de 2026. Se comprobaron
114 palabras privadas, cero partidas de Wörtli y el flag apagado. Los hashes de
la configuración anterior y sus mejoras se mantienen; también se conservaron
los movimientos, partidas y preguntas existentes. No hace falta SQL manual.

V52 también está aplicada en producción. Ambas configuraciones guardadas tienen
100 puntos, conversión de 10 puntos por moneda, 5 XP al resolver, 2 al perder y
tope diario `null`. En esa publicación el flag quedó apagado. Se verificaron sin cambios los hashes
de las funciones anteriores, la configuración ajena a Wörtli, el libro de
movimientos y las partidas; no se crearon jugadas de prueba en producción.
