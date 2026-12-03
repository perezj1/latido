# Dos modos para jugar solo

Los dos interruptores están en `true` en `server/suizamente/data/juego.json`:
`modos.verdaderoFalso.activo` y `modos.masOMenos.activo`. Los premios y límites son
los ejemplos de MODOS.md, sección 6, autorizados por Latido para esta entrega.
No se cambian las claves anteriores ni el banco de preguntas publicado.

## Cambio de tema al fallar

Por indicación posterior de Latido, `modos.masOMenos.cambiarTemaAlFallar` está en
`true`. En las rondas normales, un fallo conserva lo ya contestado y prepara las
comparaciones restantes empezando por otro tema y dos cosas que aún no han
salido en esa ronda. No termina la ronda, no altera los aciertos ni sus premios.
La nueva selección queda guardada: reintentar una respuesta o cambiar de
dispositivo no vuelve a sortearla. También se aplica a rondas que ya estaban
abiertas antes de instalar esta actualización.

Las pills se muestran al revelar la cifra: «Sale» para la de arriba y «Se queda»
para la de abajo cuando vaya a pasar arriba. Si la siguiente comparación cambia
de tema se indica «Nuevo tema», con su nombre debajo; al terminar, «Fin de ronda».
Los retos conservan las diez comparaciones y su orden, incluso cuando alguien
falla, para que ambas personas reciban exactamente la misma secuencia.

Esta actualización añade `supabase/suizamente_v57_masmenos_cambio_tema.sql`;
no modifica v55 ni v56. Se instala después de ambas y admite repetición.
Si se vuelve a generar contenido/configuración, el script escribe
`supabase/suizamente_modos_datos_actualizar.sql` para conservar intacta la
migración v56 ya publicada.

## Contenido

Verdadero o falso: **469 frases**, 369 de los manuales de Latido con su id `v_…`
original y **100 nuevas** con id `vf_…`. Las nuevas son 55 verdaderas y 45 mitos.
El conjunto tiene 55,22 % de verdaderas; ningún tema supera el 20 %.

| Tema de las frases nuevas | Nuevas |
|---|---:|
| Naturaleza | 15 |
| Cultura | 15 |
| Idioma | 10 |
| Comida | 10 |
| Casa | 10 |
| Trabajo | 10 |
| Transporte | 15 |
| Vida cotidiana | 15 |
| Total | 100 |

Más o menos: **301 cosas en 12 temas**, con **6588 comparaciones válidas con
orden** (3294 pares sin contar dos veces las direcciones).

| Tema | Cosas |
|---|---:|
| Habitantes | 26 |
| Hogares | 26 |
| Bosques | 26 |
| Tierras agrícolas | 26 |
| Agricultura ecológica | 26 |
| Tamaño de las granjas | 26 |
| Noches de hotel | 26 |
| Coches por habitante | 26 |
| Espacio para vivir | 26 |
| Superficie cantonal | 26 |
| Cota máxima del relieve | 26 |
| Fechas e inventos | 15 |
| Total | 301 |

Los **401 elementos nuevos tienen URL exacta**; ninguno lleva solo el nombre de
la fuente. Las cifras son datos históricos oficiales, con el año visible en cada
tarjeta: los retratos cantonales BFS de 2021 contienen datos de 2019 y estadísticas
de suelo de 2004/09; la geografía corresponde al 1 de enero de 2025. No se presentan
como cifras actuales. La cota máxima procede del modelo de elevaciones del BFS,
que no equivale a la altura topográfica puntual de una cima.

Los 286 valores estadísticos y geográficos se contrastaron con las descargas
oficiales. `fuentes/cifras-verificacion.json` conserva celdas, valores de origen y
huella SHA-256 del fichero BFS. `fuentes/verificacion-modos.json` registra una
muestra reproducible de 20 frases nuevas y 20 cifras, y la comprobación de URLs.
Algunos sitios rechazan la descarga automatizada con HTTP 403; su información se
contrastó mediante las páginas oficiales indexadas (EDA y SBB). Esto no se marca
como revisión editorial de Latido.

**Todo lo nuevo conserva `revisado: no`.** La lista completa está en
`fuentes/REVISAR-MODOS.md`. Tras revisarlo, cambiar a `sí` en los TXT y regenerar.
Con `soloRevisadas: false` se puede jugar ya. Con `true`, siguen disponibles las
369 frases originales, pero no hay suficientes cifras revisadas; el validador lo
advierte y el servidor no usa contenido sin revisar.

## Archivos e instalación

- `fuentes/verdadero-falso.txt`, `fuentes/cifras.txt`, sus dos JSON generados en
  `data/` y `server/suizamente/data/`, y los informes de revisión/verificación.
- `herramientas/generar-modos.js`, `validar-modos.js` y `modos-contenido.mjs`:
  generación determinista, campos y fuentes, duplicados, casi duplicados, reparto,
  mínimos, diferencias y preguntas rellenadas de hasta 140 caracteres.
- `supabase/suizamente_v55_modos.sql`: tablas privadas con RLS, RPC autenticada,
  selección, rondas, perfiles, respuestas, retos y clasificación. Conserva el
  selector anterior íntegro como `modo55_elegir_base`; una envoltura añade solo
  la exclusión de las frases reservadas hoy. Con el modo desactivado delega sin
  cambiar los argumentos anteriores. No se borra ni reemplaza ningún banco.
- `supabase/suizamente_v56_modos_datos.sql`: configuración y contenido de los
  modos nuevos. Se genera con `scripts/generar-modos-sql.mjs`. Los upserts no
  cambian datos de los otros juegos ni reinician rondas o perfiles.
- `server/suizamente/modos-routes.mjs` y la integración en `http.mjs`: solo rutas
  nuevas bajo `/api/suizamente/modos/`. No se envía la respuesta antes de contestar.
- `game/src/components/suizamente/v2/SoloModes.jsx`, `ModeSwipe.jsx`,
  `SoloModeCards.jsx`, `soloModes.css`, `soloModesStory.js` y `lib/soloModes.js`:
  pantallas, gesto común, entradas y PNG local sin solución.
- Inicio añade los accesos después de El minuto suizo; Menú, después de Wörtli.
  La intro, el récord y la ronda en curso pertenecen a la cuenta. Los retos de
  enlace nuevos usan `/suizamente/reto/m-…`; los enlaces de Reto espejo mantienen
  su funcionamiento. Los siete iconos se añaden al sprite sin regenerarlo, y los
  77 símbolos anteriores se conservan íntegros.

Aplicar v55, v56 y después v57 al mismo proyecto Supabase antes de publicar el frontend.
Las tres migraciones admiten repetición. Las rondas caducan a medianoche de Zúrich;
los premios se anotan una vez con motivo `modo-verdadero`/`modo-masmenos` y ref de
la ronda. Las tres primeras rondas terminadas por modo y día dan premio. Un reto
con una frase ya vista ese día en una partida se puede abrir al día siguiente,
dentro de su plazo; sus diez elementos nunca se sustituyen.

## Probar

Desde `apps/suizamente`:

```sh
npm run generar:modos
npm run test:modos:contenido
npm run test:modos:servidor
npm run test:modos:browser
npm run build
```

Las pruebas usan SQL temporal y cuentas ficticias locales. Cubren respuestas
ocultas, permisos, orden e idempotencia exacta, premios 1–3 y ausencia del cuarto,
retos privados y por enlace, cadena de cifras y cambio de tema, fechas, porcentaje
con menos de 20 y con 20 personas, rankings privados, medianoche y repetición de
migraciones. En Chromium y WebKit se comprueban rondas con botones y gestos,
teclado, gesto corto/eje equivocado/cancelación/velocidad, previsualización y menos
animaciones, reanudación y otro dispositivo con la misma cuenta, compartir sin
respuesta, textos largos y cuatro combinaciones de tamaño/tema. También se
capturan Inicio y Menú con ambos interruptores en false.

Las capturas de los modos están junto al diseño, en `disenos/capturas-modos/`.
Las salidas detalladas de la ejecución local están en `output/modos/`.

Los nombres geográficos se muestran en alemán mediante `suizamentePlaces.js`
(Luzern, Zürich, Bern, Genf, etc.), también en mapas, preguntas y contenido para
compartir. El formato se aplica a las respuestas de la API: no modifica los
bancos publicados, los identificadores ni el orden de las opciones. Los apodos,
nombres de negocios y enlaces conservan su texto original.
En «Juega ahora», las primeras cuatro tarjetas son Wörtli, Verdadero o falso,
Más o menos y El minuto suizo. La tarjeta Ruleta abre `/suizamente/nueva`, la
pantalla existente para elegir rival y empezar una partida. El orden y el acceso
se comparten con el diseño anterior del carrusel.
Se comprueba con `node scripts/test-home-places.mjs` y con la navegación inicial
de `scripts/test-modos-browser.mjs` en Chromium y WebKit.

El generador y validador originales de preguntas siguen produciendo 2000
preguntas, sin modificar el archivo. Pasan las pruebas de experiencia y Wörtli
de contenido y la prueba de independencia de las notificaciones de Latido.

### Pruebas antiguas que ya fallaban

`npm test` conserva dos fallos ajenos a estos cambios: el ejemplo `montana_lago`
en `datos-demo.test.mjs` y el contrato del worker anterior en
`service-worker-update.test.mjs`. Se reprodujeron con los archivos de `b221947`.
Tampoco pasa el presupuesto antiguo de 115 kB de `test-suizamente-delivery.mjs`:
la versión anterior ya medía 124646 bytes según ese mismo cálculo. No se cambia
el worker, el banco ni ese presupuesto para ocultar estos fallos.
Los scripts de iconos y de servidor de mejoras contienen asimismo expectativas
antiguas (sprite idéntico a una referencia sin los iconos de negocios y una
clasificación semanal cuya fixture presupone que la semana no cruza el mes).
La prueba nueva
de contenido sí comprueba que todos los dibujos publicados siguen idénticos y
que solo se incorporan los siete símbolos del encargo.
