# Nuevos modos de juego: «¿Verdadero o falso?» y «¿Más o menos?»

Propuesta de la «Page 5 · Nuevos modos de juego» del lienzo. El diseño exacto está en `disenos/modos.html`: 24
pantallas. Son dos modos para jugar solo, en uno o dos minutos, con un toque o un deslizamiento por respuesta. Y
**todos los modos pasan a «Nueva partida»** (sección 7): Inicio ya no los enseña. La sección 8 son **retoques**: el
cofre sin abrir que no se pierde, «¿Tienes un negocio?» en Inicio y el sello de Papeles y dinero con la moneda
blanca. Los premios y los números son **ejemplos pendientes de aprobar por Latido**.

| Modo | Pantallas (`modos.html#…`) |
|---|---|
| «Nueva partida» con todos los modos (sección 7) | `Inicio`, `Modos`, `NuevaPartida` |
| Retoques (sección 8) | `InicioAvisos`, `AlbumCofre` |
| «¿Verdadero o falso?» | `VerdadIntro`, `VerdadJuego`, `VerdadDesliza`, `VerdadDeslizaFalso`, `VerdadAcierto`, `VerdadFallo`, `VerdadFin`, `ImagenVerdad`, `VerdadReglas` |
| «¿Más o menos?» | `MasMenosIntro`, `MasMenosJuego`, `MasMenosDesliza`, `MasMenosDeslizaMenos`, `MasMenosFechas`, `MasMenosAcierto`, `MasMenosFallo`, `MasMenosFin`, `ImagenMasMenos`, `MasMenosReglas` |

`VerdadReglas` y `MasMenosReglas` son hojas de reglas para quien programa, no pantallas de la app.

## Cómo verlo

- **`disenos/modos.html`**, con un servidor local, como `pantallas.html`:
  - «Ir a» lleva a una pantalla y «Ver todas» enseña las cuatro filas;
  - los enlaces llevan de una pantalla a otra, así que es un prototipo navegable;
  - «Oscuro» enseña los colores de la hoja «Sistema» y «375 px» estrecha todas las pantallas;
  - `modos.html?foto=VerdadJuego&ancho=375&tema=oscuro` enseña una sola pantalla sin el visor (para capturas).
- **El lienzo:** «Page 5 · Nuevos modos de juego». Con ▶ se prueba cualquier pantalla. El círculo gris de las
  pantallas «deslizando» es el dedo.
- **Capturas:** en `capturas-modos/`, junto a esta carpeta (no van en el zip): las 24 pantallas en 390 y 375 de
  ancho, claras y oscuras, y 8 hojas `_hoja-…` para verlas de un vistazo (`_hoja-retoques-…`, la sección 8).
- **Iconos:** `disenos/iconos.html`, en «Modos de juego: la ruleta y los nuevos».

## 0 · Reglas para los dos

1. **Se añade, no se quita nada.** Partidas, preguntas, El minuto suizo, Reto espejo, El misterio del día, Wörtli,
   Inicio, Menú… siguen igual, con sus pantallas, rutas, tablas, claves de `data/juego.json`, generadores, reglas y
   textos. Las migraciones solo añaden. Los tests que ya hay siguen pasando. La única excepción la ha pedido Latido:
   con `modos.nuevaPartida.activo`, la fila «Juega ahora» deja de pintarse en Inicio (sección 7); su código se queda.
2. **Un interruptor por cambio** en el bloque nuevo `modos` de `data/juego.json` (sección 6):
   - `modos.verdaderoFalso.activo`, `modos.masOMenos.activo` y `modos.nuevaPartida.activo`;
   - con `false`, la app queda exactamente como hoy;
   - **en esta entrega van en `true`**, porque Latido quiere poder jugarlos ya.
3. **El servidor manda:**
   - elige las frases y las cifras, comprueba las respuestas y da los premios;
   - el navegador no sabe si una frase es verdadera, ni la cifra de abajo, hasta que respondes.
4. **Nada cuenta dos veces.** El premio de cada ronda es una transacción con su fila en el libro de movimientos,
   con clave única `modo-verdadero:{ronda}` o `modo-masmenos:{ronda}`.
5. **Aspecto:** igual que `modos.html`:
   - Poppins, los 6 colores de Latido con sus tintes y neutros, y tinta `#0F1A2B`;
   - «¿Verdadero o falso?»: verde `#03AA98` / `#D3F8F3` para verdadero y rojo `#FA2F35` / `#FFE1E2` para falso;
   - «¿Más o menos?»: azul `#4A76EF` / `#DFE7FC`, con la «o» del medio en amarillo `#F9A719`;
   - **los iconos nuevos ya están en el paquete** (`disenos/iconos/` y el sprite `iconos.svg`, de
     `herramientas/generar-iconos.py`): `verdadero-falso` y `mas-o-menos` (los modos), `verdadero` y `falso` (los botones y
     los puntos de la ronda), `arriba` y `abajo` (Más y Menos, o Antes y Después), `desliza` (el gesto) y `ruleta`
     (el modo principal, en «Nueva partida»). No se llaman `mas` ni `check`, porque esos nombres ya los usan los
     iconos de `MEJORAS.md`;
   - nada de emojis de interfaz ni de banderas. Los emojis de las frases y de las cosas son contenido.
6. **Textos:** cortos, de «tú», sin dar por hecho el género, «hispanohablantes en Suiza» y **nunca cuántas frases o
   cifras hay en total**.
7. **Privacidad:**
   - «El X % lo acertó» solo con 20 respuestas o más (`minimoVotosParaPorcentajes`), siempre anónimo;
   - en «Hoy, entre tus amigos» solo se ve el apodo, el avatar y el resultado, nunca el email;
   - quien desactive «Aparecer en los rankings» no sale en esas clasificaciones.
8. **Accesible y en todos los móviles:**
   - 390 × 844 y 375 × 667, claro y oscuro;
   - **deslizar es opcional:** los botones de 64 px hacen lo mismo;
   - con lector de pantalla se oye la frase (o las dos cosas), el resultado y el dato;
   - con «menos animaciones», nada gira ni se desplaza.

## 1 · El gesto: se desliza en toda la pantalla

Lo pidió Latido: deslizar tiene que ser fácil, con **toda la pantalla de juego como zona de gesto**, y que se vaya viendo
qué vas a responder. Pocos elementos, pero que todo se entienda.

| | «¿Verdadero o falso?» | «¿Más o menos?» | Con fechas |
|---|---|---|---|
| Derecha | Verdadero | — | — |
| Izquierda | Falso | — | — |
| Arriba | — | Más | Antes |
| Abajo | — | Menos | Después |

- **Dónde:** en cualquier sitio de la pantalla de juego, también encima de la tarjeta o de los botones. Quedan fuera
  la barra de arriba (✕ y marcador) y una franja de 16 px a cada lado, para el gesto de volver del sistema.
- **Solo cuenta el eje del modo.** Tras 10 px se decide el eje: si el dedo va por el otro, no pasa nada. La pantalla
  de juego no se desplaza (`touch-action: none` en la zona de gesto), así que no choca con el scroll.
- **Mientras deslizas** (progreso `p` = distancia ÷ 120 px, de 0 a 1):
  - «¿Verdadero o falso?»: la tarjeta sigue al dedo en horizontal y gira un poco (en el diseño, 44 px y 6° al
    completar), y aparece el sello «VERDADERO» o «FALSO» arriba de la tarjeta;
  - «¿Más o menos?»: la tarjeta con «?» se mueve un poco (8 px) y la «o» del medio se convierte en la palabra:
    «Más», «Menos», «Antes» o «Después», con su flecha;
  - el borde de ese lado se ilumina y la palabra va apareciendo con `p`.
- **Al llegar a 120 px** (o con un gesto rápido, más de 0,5 px/ms hacia ese lado):
  - la palabra sale entera y el móvil vibra una vez, si se puede (`navigator.vibrate(10)`);
  - el botón de ese lado se enciende (un poco más grande, con halo) y el otro se queda gris;
  - abajo sale «Suelta para decir «Verdadero»» (o la palabra que toque), con `role="status"`.
- **Al soltar:** si llegaste, respondes. Si no, la tarjeta vuelve a su sitio en 200 ms y no pasa nada. Lo mismo con
  `pointercancel`.
- **Una respuesta por frase o cifra:** después de responder no cuenta ningún gesto hasta «Siguiente».
- **Teclado:** ← y → en «¿Verdadero o falso?»; ↑ y ↓ en «¿Más o menos?».
- **Con «menos animaciones»:** la tarjeta no gira ni se mueve y la palabra aparece sin desplazarse.
- Es un solo componente para los dos modos, con el eje y las palabras como parámetros.

## 2 · «¿Verdadero o falso?»

**Qué es:** 10 frases sobre Suiza. Para cada una, «Verdadero» o «Falso». Algunas parecen inventadas y son verdad;
otras, al revés. Después de cada una, el dato. Sin reloj.

**Accesos:**
- «Nueva partida» (sección 7), en «Para jugar solo»: la losa «¿Verdadero o falso?», «10 frases curiosas sobre
  Suiza», con la ficha «Nuevo» (con `modos.nuevaPartida.activo` en `false`, la tarjeta de «Juega ahora» en Inicio);
- Menú, «Juega y participa»: una fila después de Wörtli, con el mismo componente que las demás (no está dibujada);
- el enlace de un reto.

**Pantallas:**
- `#VerdadIntro`: solo **la primera vez**. «Así se juega» con los dos botones y la línea del gesto, y la
  clasificación de hoy entre tus amigos. Después, su losa de «Nueva partida» empieza la ronda directamente. Que la has
  visto se guarda en la cuenta, no en el navegador.
- `#VerdadJuego`: la barra de 10 tramos, «Frase 3 de 10», tus aciertos, el tema, el emoji, la frase y los dos
  botones. Nada más.
- `#VerdadDesliza` y `#VerdadDeslizaFalso`: el gesto a medio hacer (sección 1).
- `#VerdadAcierto` y `#VerdadFallo`:
  - «¡Bien visto! Es falso.» o «¡Uy! Es falso. Tú dijiste «Verdadero»», con `role="status"`;
  - la tarjeta con su sello, «El dato» y «El X % lo acertó» (con menos de 20 respuestas: «Aún hay pocas
    respuestas»);
  - «Siguiente ›» y «Compartir esta frase».
- `#VerdadFin`:
  - aciertos de 10, un punto por frase y tu récord;
  - «Lo que te llevas» (si la ronda tiene premio);
  - «Las que fallaste», con lo que era y su dato;
  - «Hoy, entre tus amigos»;
  - «Otra ronda» (el botón grande), «Retar a alguien» y «Compartir».
- `#ImagenVerdad`: la imagen para compartir, con una frase **sin la respuesta**, «Yo acerté 8 de 10. ¿Y tú?» y el
  enlace. Desde una frase, esa frase; desde el final, la primera que fallaste (o la última, si no fallaste ninguna).

**Reglas (valores de ejemplo en `modos.verdaderoFalso`):**
- **Las 10 frases:** las elige el servidor entre las activas:
  - ninguna que hayas visto en los últimos `diasSinRepetir` días; si no quedan, las que viste hace más tiempo;
  - entre `verdaderasMin` y `verdaderasMax` verdaderas, para que no se pueda contestar siempre lo mismo;
  - temas variados: como mucho `maxPorTema` del mismo tema;
  - las frases que también son preguntas «¿Verdad o mito?» del banco: si una sale en tu ronda, ese día no sale en tus
    partidas, y al revés.
- **«El X %»:** de todas las primeras respuestas a esa frase en este modo, el porcentaje que acertó.
- **Si sales con ✕**, la ronda queda a medias: desde su losa sigues donde ibas, hasta las 00:00 (Europe/Zurich). Sin
  terminar no hay premio.
- **Premio:** `monedasPorAcierto` y `xpPorAcierto` por acierto, solo en las `rondasConPremioAlDia` primeras rondas que
  terminas cada día. Las demás se juegan igual, sin premio. Nunca se quitan monedas.
- **Récord:** tus mejores aciertos en una ronda.
- **Retar a alguien:** manda **las mismas 10 frases, en el mismo orden**, como el Reto espejo:
  - a un amigo o por enlace (`…/suizamente/reto/{código}`);
  - la otra persona tiene `retoHoras` para jugar; su ronda cuenta como una ronda normal, también para el premio;
  - cuando ha jugado, se avisa a quien retó y las dos salen en «Hoy, entre tus amigos».

## 3 · «¿Más o menos?»

**Qué es:** cifras de Suiza para comparar. Arriba, una cosa con su cifra. Abajo, otra del mismo tema con «?».
¿La de abajo es más o menos? Con fechas: ¿antes o después? 10 cifras por ronda, **siempre de temas variados** y
**si fallas, sigues**.

**Accesos:** como «¿Verdadero o falso?»: la losa de «Nueva partida» («10 cifras de Suiza para comparar», «Nuevo»), la
fila del Menú y el enlace de un reto.

**Pantallas:**
- `#MasMenosIntro`: solo la primera vez, como `#VerdadIntro`, con tu récord y «Reta a alguien».
- `#MasMenosJuego`: la barra, «Cifra 5 de 10», tus aciertos, el tema y la racha («2 seguidas»), la pregunta
  («¿La Jungfrau mide más o menos que el Cervino?»), las dos tarjetas con la «o» en medio y los botones «Más» y
  «Menos».
- `#MasMenosDesliza` y `#MasMenosDeslizaMenos`: el gesto a medio hacer.
- `#MasMenosFechas`: una comparación de fechas, con «Antes» (arriba) y «Después» (abajo).
- `#MasMenosAcierto` y `#MasMenosFallo`:
  - «¡Bien! Mide menos.» o «¡Uy! Mide menos. Tú dijiste «Más»»;
  - la diferencia: «320 m menos que el Cervino · racha de 3»;
  - la cifra de abajo sale contando hasta su número (con «menos animaciones», directamente);
  - las etiquetas «Sale» (la de arriba) y «Se queda» (la de abajo);
  - «Siguiente ›» y debajo «Ahora, la Jungfrau contra la siguiente» o «La racha vuelve a 0, pero sigues: quedan 5».
- `#MasMenosFin`: aciertos de 10, mejor racha, récord, «Lo que te llevas», «Las que fallaste» (la cosa con su cifra,
  la diferencia, el tema y lo que dijiste), «Hoy, entre tus amigos» y los mismos tres botones.
- `#ImagenMasMenos`: dos cosas con «?», «Acerté 7 de 10. ¿Me superas?» y el enlace.

**Reglas (valores de ejemplo en `modos.masOMenos`):**
- **Cada comparación es de un mismo tema y una misma unidad.** El tema se ve encima de la pregunta.
- **La ronda** son 10 comparaciones en `temasPorRonda` bloques de temas distintos (por ejemplo 4 + 3 + 3), en orden al
  azar:
  - al empezar un bloque salen dos cosas nuevas;
  - dentro del bloque, **se queda la nueva** (la de abajo sube) y entra otra. No se queda la que gana: si se quedara
    la mayor, al salir la más alta todas las demás serían «menos».
- **Nunca dos cifras iguales ni casi iguales:** la diferencia mínima es la de su tema (sección 4), normalmente un 5 %,
  y con fechas, 5 años.
- **Más y menos:**
  - arriba = la de abajo es **mayor**; abajo = es **menor**;
  - con fechas (unidad `año`): arriba = **antes** (año menor); abajo = **después** (año mayor), como una línea del
    tiempo que se lee hacia abajo.
- **La diferencia** se escribe sola: «{n} {unidad} más/menos que {cosa}», y con fechas «{n} años antes/después que
  {cosa}». Números con coma decimal y espacio de miles desde 5 cifras: «57,1 km», «12 345 habitantes», «4478 m».
- **Si fallas, sigues:** la racha vuelve a 0, ves la cifra buena y la ronda continúa. Al final cuentan los aciertos
  de 10 y la mejor racha.
- **Salir con ✕, premio, récord y «Retar»:** como en «¿Verdadero o falso?» («Retar» manda las mismas 10 cifras, en el
  mismo orden).

## 4 · El contenido: al menos 300 por juego

**Nadie inventa nada.** Cada frase y cada cifra es real y se puede comprobar en una fuente fiable, que va escrita al
lado. Lo nuevo lo revisa Latido.

### «¿Verdadero o falso?»: frases

- **Las que ya hay:** las líneas `V` de `fuentes/manual-*.txt` (las de «¿Verdad o mito?»), que escribió Latido. Se
  leen tal cual y no se tocan. Llevan el mismo `id` que en el banco (`v_…`).
- **Las nuevas:** `fuentes/verdadero-falso.txt`, solo para este modo. Al menos **100**, para que el modo no sea solo
  lo que ya sale en las partidas. Formato:

```
# tema | emoji | afirmación | V o M | dato | fuente | revisado
V|transporte|🚠|El funicular del Stoos es el más empinado del mundo.|V|Llega a una pendiente del 110 %.|https://…|no
```

  - `V` si la afirmación es verdadera, `M` si es un mito. En los mitos, el dato explica lo que es verdad;
  - los mitos son cosas que la gente cree de verdad o que suenan creíbles, no frases falsas al azar;
  - temas: los 12 de `LEEME-FUENTES.md`; afirmación ≤ 140 caracteres y dato ≤ 300;
  - **reparto parecido al de siempre: 55 % verdaderas y 45 % mitos**, y ningún tema con más del 20 %;
  - ni repetidas ni casi repetidas de las que ya hay;
  - `revisado`: `no` al escribirla; Latido lo cambia a `sí` cuando la ha comprobado;
  - `id`: `vf_` + hash de la afirmación, como el resto del banco.
- **En total, al menos 300 activas.** Con las que ya hay y las nuevas pasan de sobra.

### «¿Más o menos?»: cifras

Archivo nuevo `fuentes/cifras.txt`, con dos tipos de línea:

```
# T | tema | nombre | unidad | pregunta ({a} arriba, {b} abajo) | diferencia mínima
T|alturas|Alturas|m|¿{b} mide más o menos que {a}?|5%
T|fechas|Fechas|año|¿{b} es de antes o de después que {a}?|5
# C | tema | emoji | cosa | cifra | detalle | fecha del dato | fuente | revisado
C|alturas|🏔️|La Jungfrau|4158||2024|https://…|no
C|fechas|❤️|La Cruz Roja|1863|Fundada en Ginebra|2024|https://…|no
```

- **`T`, los temas:**
  - la unidad es la misma para todo el tema (`m`, `km`, `km²`, `habitantes`, `CHF`, `%`, `año`…);
  - con la unidad `año`, el tema es de fechas: «Antes» y «Después»;
  - la pregunta lleva `{a}` y `{b}`; el artículo de `{a}` va en minúscula en medio de la frase («que el Cervino»);
  - la diferencia mínima es un porcentaje (`5%`) o una cantidad en la unidad del tema (`5` años).
- **`C`, las cosas:**
  - `cosa`, con su artículo, como se lee en la pregunta («La Jungfrau», «El túnel de base del San Gotardo»), ≤ 40
    caracteres;
  - `cifra` con punto decimal (`57.1`);
  - `detalle`, opcional, una línea corta bajo el nombre («Para un año», «La primera vez que te pillan»), ≤ 40;
  - `fecha del dato`: el año en que la cifra era cierta (habitantes, precios) o el de la fuente;
  - `revisado`: como en las frases;
  - `id`: `c_` + hash del tema y la cosa.
- **Cuánto:**
  - **al menos 300 cosas**, en **al menos 12 temas**, con 15 o más por tema y ningún tema con más del 15 %;
  - **al menos 300 comparaciones válidas** (de un mismo tema y por encima de la diferencia mínima). Con esas cosas
    salen miles.
- **Temas que funcionan** (ideas; todos con datos públicos y estables):
  - alturas de montañas (swisstopo);
  - puertos de montaña, pueblos y estaciones de tren altos;
  - lagos: superficie y profundidad (dos temas);
  - ríos: longitud en Suiza;
  - ciudades: habitantes (BFS, con su año);
  - cantones: habitantes y superficie (dos temas);
  - túneles: longitud;
  - glaciares: longitud;
  - presas, puentes y edificios: altura;
  - trenes de montaña y funiculares: pendiente;
  - fechas: historia, inventos, fundaciones y estrenos. Se pueden usar los hechos de `fuentes/fechas.txt` y
    `fuentes/inventos.txt`, escritos como nombre corto («El voto de las mujeres a nivel federal»);
  - precios y multas oficiales, siempre con fecha: la viñeta, viajar sin billete, el abono medio precio…;
  - idiomas: porcentaje de población por lengua principal (BFS).
- **Nada de** política, religión, estereotipos, personas particulares ni cifras discutidas. Si hay dudas, fuera.

### Fuentes y revisión

- **Fuentes preferidas:** las oficiales (admin.ch, BFS, swisstopo, MeteoSuiza, CFF/SBB, cantones y municipios), y
  después museos, enciclopedias y medios suizos. Wikipedia solo si otra fuente lo confirma.
- **Sin acceso a internet no se inventan enlaces:** se pone el nombre de la fuente donde se puede comprobar (por
  ejemplo «BFS · STATPOP 2023») y la línea queda con `revisado: no`.
- **`fuentes/REVISAR-MODOS.md`:** la lista de todo lo nuevo, por tema, con su fuente, para que Latido lo repase.
- **`soloRevisadas`:** con `false` (como sale) se juega con todo; con `true`, solo con lo de Latido y lo que tenga
  `revisado: sí`. El generador avisa si así quedan menos de 300.

### Generador y validador

- `herramientas/generar-modos.js` (prueba y `--escribir`) lee los archivos de arriba y escribe
  `data/verdadero-falso.json` y `data/cifras.json`. Como los otros generadores, no se editan a mano.
- `herramientas/validar-modos.js` comprueba el resultado:
  - formato, temas, longitudes, `V`/`M`, números, unidades y que no falte ninguna fuente;
  - repetidas y casi repetidas;
  - los mínimos: 300 frases activas, 300 cosas, 12 temas, 15 por tema, 300 comparaciones válidas;
  - el reparto de verdaderas y mitos, y que ningún tema se pase;
  - que ninguna pregunta de «¿Más o menos?», ya rellenada, pase de 140 caracteres.
- `generar-preguntas.js`, `data/preguntas.json` y los `fuentes/*.txt` que ya había no cambian.

## 5 · El servidor

**Tablas** (nombres de ejemplo):
- `modos_rondas`: id, persona, modo (`verdadero` o `masmenos`), día (Europe/Zurich), elementos (la lista de id en
  orden; en «¿Más o menos?», también los bloques), reto (vacío si no lo es), posición, aciertos, mejor racha, creada,
  terminada y premiada;
- `modos_respuestas`: ronda, posición, elemento (en «¿Más o menos?», las dos cosas), respuesta (`V`/`F` o
  `arriba`/`abajo`), correcta y creada, con clave única (ronda, posición);
- `modos_retos`: id, modo, creador, ronda de origen, rival (vacío si es por enlace), código, caduca y estado;
- en la cuenta: la intro vista y el récord de cada modo.

**Llamadas** (adáptalas a las rutas que ya hay):
- **Empezar:** devuelve la ronda abierta de hoy o una nueva, con la primera frase o comparación **sin la respuesta**:
  - «¿Verdadero o falso?»: id, tema, emoji y frase;
  - «¿Más o menos?»: tema, pregunta, la cosa de arriba con su cifra y la de abajo sin cifra, y las palabras de arriba
    y abajo («Más»/«Menos» o «Antes»/«Después»).
- **Responder** (posición y respuesta): solo la posición que toca. Devuelve si acertaste, la solución (si era
  verdadera, el dato y el porcentaje; o la cifra, la diferencia y la racha) y lo siguiente, o el final. Responder dos
  veces lo mismo devuelve lo mismo y no cuenta dos veces.
- **Final:** aciertos, récord, premio, las que fallaste y la clasificación de hoy entre tus amigos.
- **Retar:** a un amigo o por enlace, con los mismos elementos.

**Premio:** al terminar, en una transacción con clave `modo-verdadero:{ronda}` o `modo-masmenos:{ronda}`, si es una de
las `rondasConPremioAlDia` primeras que terminas hoy.

## 6 · El bloque `modos` de `data/juego.json` (valores de ejemplo)

```json
"modos": {
  "_leeme": "MODOS.md. Premios y números de ejemplo, pendientes de aprobar por Latido. Con activo: false, la app queda como hoy.",
  "verdaderoFalso": { "activo": true, "frases": 10, "verdaderasMin": 4, "verdaderasMax": 6, "maxPorTema": 3,
                      "diasSinRepetir": 30, "monedasPorAcierto": 1, "xpPorAcierto": 2, "rondasConPremioAlDia": 3,
                      "retoHoras": 48, "diasConFichaNuevo": 14, "soloRevisadas": false,
                      "archivo": "data/verdadero-falso.json" },
  "masOMenos": { "activo": true, "cifras": 10, "temasPorRonda": 3, "diasSinRepetir": 30,
                 "monedasPorAcierto": 1, "xpPorAcierto": 2, "rondasConPremioAlDia": 3,
                 "retoHoras": 48, "diasConFichaNuevo": 14, "soloRevisadas": false,
                 "archivo": "data/cifras.json" },
  "nuevaPartida": { "activo": true,
                    "ordenSolo": ["misterio", "verdaderoFalso", "masOMenos", "minuto", "wortli"],
                    "ordenParaDos": ["espejo"] }
}
```

La ficha «Nuevo» (en «Nueva partida», o en «Juega ahora» con `nuevaPartida.activo` en `false`) se quita cuando juegas
una ronda o pasados `diasConFichaNuevo` días.

## 7 · «Nueva partida» abre todos los modos

**Ahora:** Inicio enseña los modos en «Juega ahora», una fila de tarjetas que se desliza, y «Nueva partida» abre
directamente «Elige rival». Con seis modos, la fila ocupa mucho y los últimos casi no se ven.

**Propuesta** (`Inicio`, `Modos`, `NuevaPartida`), pedida por Latido:

- **Inicio ya no enseña los modos.** La fila «Juega ahora» no se pinta. Lo demás sigue igual: el botón grande
  («Tu turno contra Lu»), «Seguir jugando / En espera», «Para ti», los accesos de la escena y la barra de abajo.
- **«Nueva partida» abre la página de los modos.** En el dibujo es la primera fila de «Seguir jugando» (también en
  «En espera»):
  - el icono `ruleta`, «Nueva partida» y «Ruleta y más modos de juego», en tinte azul `#DFE7FC`;
  - con el globo rojo de los retos por jugar, si hay; el `aria-label` lo dice («… 1 reto por jugar»);
  - si la app tiene el botón grande «＋ Nueva partida» (`FUNCIONES.md` 23.21), ese botón abre la misma página.
- **La página «Nueva partida»** (`#Modos`, ruta `/suizamente/nueva`), con «Volver» a Inicio y tus monedas arriba:
  1. **Ruleta, el modo principal**, grande: la ficha «El modo principal», «Ruleta», «1 contra 1 por turnos. Gira,
     acierta y consigue los 6 sellos.», los 6 sellos, el botón con el aro de colores «Elegir rival» y, debajo, «Con
     amigos, por enlace o al azar». El botón abre «Elige rival». La ruleta grande de la esquina es decorativa.
  2. **«Para jugar solo»**, con la ficha «Sin esperar a nadie»: una rejilla de 2 columnas con El misterio del día
     (ancho, arriba, porque es del día), «¿Verdadero o falso?», «¿Más o menos?», El minuto suizo y Wörtli. Cada losa
     lleva su icono, una frase y su ficha viva (las de «Juega ahora», `EXPERIENCIA.md` 2: «Récord 180», «Nuevo»,
     «Hoy · 3 pistas», «Letra a letra», «Sigue: frase 4 de 10»), y el globo «!» del misterio sin resolver. Toda la
     losa se toca y abre el modo, igual que su tarjeta de «Juega ahora».
  3. **«Para dos»**, con la ficha «También 1 contra 1»: el Reto espejo con «Retar» (abre `Espejo`) y, debajo, una
     fila por cada reto que te han mandado y aún no has jugado («Lu te ha retado · Quedan 2 d», «Jugar»). El icono
     lleva el globo con cuántos hay.
- **«Elige rival»** (`#NuevaPartida`, ruta nueva `/suizamente/nueva/ruleta`) es la pantalla de siempre: tus amigos,
  invitar y rival al azar. Solo cambian el título («Elige rival», con el icono de la ruleta) y «Volver», que vuelve a
  «Nueva partida».

**Reglas:**

- **Solo salen los modos activos.** La ruleta, siempre. Los demás, según su interruptor: `mejoras.misterio`,
  `modos.verdaderoFalso`, `modos.masOMenos`, `mejoras.minuto`, `mejoras.wortli` y `mejoras.espejo`. Si una sección se
  queda sin modos, no sale.
- **El orden** sale de `modos.nuevaPartida.ordenSolo` y `ordenParaDos`; lo que no está en la lista va al final. Si
  en «Para jugar solo» hay un número impar de modos, el primero va ancho.
- **Las fichas y los globos** se calculan como los de «Juega ahora» (`EXPERIENCIA.md` 2, `MEJORAS.md` y las secciones
  2 y 3), en el servidor.
- **El globo de «Nueva partida»** cuenta los retos que te han mandado y aún puedes jugar: los del Reto espejo y los
  de los modos nuevos. Un reto de un modo nuevo sale en su losa: la ficha dice «Lu te ha retado» y lleva el mismo
  globo. El «!» del misterio no cuenta aquí.
- **Lo que ya es una partida de ruleta va directo, como hoy:** el onboarding, «Revancha», «Jugar» con un amigo desde
  Amigos o su perfil y las invitaciones van a «Elige rival» o a la partida, sin pasar por esta página.
- **Con `modos.nuevaPartida.activo` en `false`**, todo queda como en la página 4 del lienzo: «Juega ahora» en Inicio y
  «Nueva partida» abre «Elige rival» en `/suizamente/nueva`. **En esta entrega va en `true`.** Si «Juega ahora» ya
  está programado, no se borra: con `true` no se pinta, y sus tarjetas, fichas y globos se reutilizan en las losas.
- **Accesible:** cada losa es un enlace con nombre («¿Verdadero o falso?: 10 frases curiosas sobre Suiza. Nuevo»);
  las secciones tienen `aria-label`; todo lo que se toca mide 44 px o más; con «menos animaciones», el aro de
  «Elegir rival» no gira.

## 8 · Retoques: el cofre sin abrir, «¿Tienes un negocio?» y el sello de Papeles

**Ahora**, en la app:
- en el Álbum, la fila del cofre sin abrir va la última, debajo de los sobres, y la barra de abajo la tapa: no se ve
  ni se toca bien;
- un cofre sin abrir solo se ve en el Mapa y en el Álbum, así que se olvida;
- «Añadir mi negocio» solo está en el menú del mapa;
- el sello de Papeles y dinero lleva una moneda amarilla y rompe con los demás sellos, que tienen todo el dibujo en
  blanco.

**Propuesta** (`InicioAvisos`, `AlbumCofre`, la cuarta fila de `modos.html`):

1. **Nada queda debajo de la barra.** En todas las pantallas con la barra de abajo (Inicio, Mapa, Álbum, Tienda,
   Amigos y las demás), lo último de la página acaba **al menos 16 px por encima del borde de arriba de la barra**,
   contando:
   - el botón redondo de Inicio, que sobresale;
   - el área segura del móvil (`env(safe-area-inset-bottom)`);
   - el aviso de instalar la app, si está abierto.
2. **El cofre sin abrir, en una fila que se ve.** Es el mismo componente en Inicio y en el Álbum:
   - fondo `#FEEDD1`, borde de 2 px `#F9A719`, esquinas de 20 px y 64 px de alto como mínimo;
   - a la izquierda, el icono `cofre` de 36 px en una placa blanca de 48 px con un punto rojo `#FA2F35`. El cofre late
     suave (`sz-latido`) y con «menos animaciones» se queda quieto;
   - en el centro, «Cofre sin abrir» y, debajo, de dónde viene: «De tu victoria contra Lu», «De la región Suiza
     central»… Ese texto lo da el servidor;
   - a la derecha, la píldora «Abrir» (tinta sobre `#F9A719`, 40 px de alto). Toda la fila es un enlace: abre el
     cofre (`/suizamente/cofre/{id}`), con `volver` a la pantalla de donde sales;
   - con varios cofres, una sola fila: «3 cofres sin abrir» y de dónde viene el primero, que es el que abre. Al
     abrirlo, la fila pasa al siguiente. Sin cofres, no sale;
   - `aria-label`: «Cofre sin abrir: De tu victoria contra Lu. Abrir»;
   - **en Inicio** (`#InicioAvisos`) va debajo del botón grande y encima de «Seguir jugando / En espera»;
   - **en el Álbum** (`#AlbumCofre`) va encima del botón de los sobres, en lugar de la lista de cofres que hoy va al
     final;
   - **en el Mapa**, la lista de cofres sigue como hoy.
3. **«¿Tienes un negocio?» en Inicio** (`#InicioAvisos`), una tarjeta blanca al final, después de «Para ti»:
   - el icono `tuNegocio` en una placa azul `#DFE7FC` de 56 px, «¿Tienes un negocio?» y «Ponlo en el mapa de
     Suizamente, donde juegan hispanohablantes en Suiza.»;
   - «Agrega tu negocio» (azul, 46 px) abre la presentación `#NegocioInfo` (`NEGOCIOS.md` 3.2);
   - «Ahora no» la oculta `ocultarDias` días. Se guarda en el servidor con el jugador, para que no vuelva a salir en
     otro móvil;
   - sale solo con `negocios.activo` y `negocios.llamadaInicio.activo` en `true`, y si la cuenta no tiene ya un
     negocio (en revisión, activo o en la lista de espera);
   - el «Añadir mi negocio» del mapa sigue igual.
4. **El sello de Papeles y dinero, con la moneda blanca.** La moneda pasa de amarilla a blanca, con el aro y el
   centro en el verde del sello (`#03AA98`), como el resto del dibujo de los sellos. En gris, el borde es gris claro
   (`#E4E8EF`). Ya está en `herramientas/generar-iconos.py`, `disenos/iconos/sello-papeles.svg`,
   `sello-papeles-gris.svg`, el sprite `iconos.svg` y en todos los diseños (`pantallas.html`, `juego.html`,
   `experiencia.html`, `mejoras.html`, `modos.html` y el lienzo).

**El bloque de `data/juego.json`** (los valores son ejemplos), sin tocar lo demás:

```json
"experiencia": { "cofreEnInicio": true },
"negocios": { "llamadaInicio": { "activo": true, "ocultarDias": 30 } }
```

- Las dos claves se añaden a los bloques que ya hay.
- Con `cofreEnInicio: false` y `llamadaInicio.activo: false`, Inicio queda como hoy.
- El arreglo de la barra, la fila del cofre en el Álbum y el sello no van detrás de un interruptor: son arreglos.

## Archivos y pantallas

**Nuevos:**
- `disenos/modos.html`: el diseño y el prototipo navegable;
- `MODOS.md`: este archivo;
- los 8 iconos de los modos en `disenos/iconos/` (los 7 de los modos nuevos y `ruleta`), el sprite y el catálogo
  `disenos/iconos.html`;
- `../capturas-modos/`: 96 capturas y 8 hojas;
- en el lienzo, «Page 5 · Nuevos modos de juego»: 24 tableros `*-v5.dc.html`.

**Cambiado solo por la moneda blanca del sello de Papeles** (sección 8): `sello-papeles.svg`,
`sello-papeles-gris.svg`, el sprite, `pantallas.html`, `juego.html`, `experiencia.html`, `mejoras.html` y los
tableros del lienzo donde sale ese sello.

**Sin cambios:** `negocios.html`, lo demás de las páginas 1 a 4 del lienzo, la app, el servidor, el SQL y los datos.

**Lo que tiene que crear Codex** (prompt `prompts-codex/48-modos-verdadero-mas-menos.md`): el bloque `modos`, los dos
archivos de fuentes con su contenido, `REVISAR-MODOS.md`, el generador y el validador, los dos JSON, las tablas y
llamadas, el componente del gesto, las pantallas, los accesos y las imágenes para compartir. Con el prompt
`prompts-codex/49-nueva-partida-modos.md`: la página «Nueva partida» con todos los modos, «Elige rival» en su ruta
nueva e Inicio sin «Juega ahora» (sección 7). Con el prompt `prompts-codex/50-retoques-cofre-negocio-sello.md`:
solo los retoques de la sección 8.

## Lo que se ha comprobado

- **390 × 844 y 375 de ancho:** todas las pantallas caben, también las hojas de reglas.
- **Contraste:** los textos nuevos tienen 4,5:1 o más, en claro y en oscuro. La «o» del medio lleva tinta sobre
  amarillo y el «+1» del marcador, blanco sobre verde oscuro `#03776A`.
- **Táctil y nombres:** los botones de respuesta miden 64 px; todo lo que se toca mide 44 px o más y tiene nombre.
- **«Nueva partida» (sección 7):** `Modos` cabe en 390 y en 375, claro y oscuro. Los textos de sus losas tienen
  4,5:1 o más; los globos rojos, «Retar» y «Jugar» usan los colores de siempre de la app (blanco sobre rojo o azul,
  azul sobre blanco), como los de Inicio.
- **Retoques (sección 8):** `InicioAvisos` y `AlbumCofre` caben en 390 y en 375, claro y oscuro, y lo último acaba
  por encima de la barra. La fila del cofre y la tarjeta del negocio tienen 4,5:1 o más, y lo que se toca mide 44 px
  o más.
- **Iconos:** se leen desde 24 px, en claro y en oscuro.
- **Lo que no se ha tocado:** los avatares de «Hoy, entre tus amigos» son el componente de siempre. En la vista
  oscura de prueba su inicial queda con poco contraste; en la app, el modo oscuro sale de los colores de «Sistema».
