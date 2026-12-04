# Gesto de tarjetas e integración de misiones

## Gesto

`ModeSwipe.jsx` es compartido por los dos modos. Guarda el puntero, la velocidad,
la respuesta bloqueada y los nodos en refs. Cada movimiento solo escribe
`transform`, `opacity` y atributos del DOM; no provoca un render de React.

Mantiene los 120 px, el gesto rápido de más de 0,5 px/ms y 24 px mínimos del
prototipo, la captura después de 10 px en el eje correcto, el margen lateral de
16 px y la supresión del clic posterior durante 400 ms. Un nuevo toque deliberado
continúa funcionando. La tarjeta horizontal gira 0,06° por px (máximo 20° como
en el prototipo), sigue el 15 % del movimiento vertical y sale con 28°. La vertical
sigue el 80 % del dedo y llega a escala 1,03. La cancelación dura 200 ms y la salida
300 ms con `cubic-bezier(.45,0,.9,.55)`.

La respuesta se manda al soltar; la petición y la animación transcurren en paralelo.
La pantalla de respuesta aparece cuando ambas han terminado. Se conserva una sola
petición y el servidor elige y comprueba todo. Los botones, el teclado, los datos
de la respuesta y el final de la ronda conservan su funcionamiento.

El velo cubre también la barra superior. Solo quedan por encima la tarjeta móvil,
la palabra, el botón elegido y el aviso blanco con `role=status`. Las tarjetas de
detrás no tienen contenido. En oscuro usan las superficies de Sistema y con menos
animaciones solo se usan opacidades.

Adaptaciones al diseño: la app ya tenía la etiqueta del tema dentro de la tarjeta,
arriba. El sello se coloca a 48 px del borde para conservar esa etiqueta sin
superponerlos. Se mantienen las dimensiones y colores de las tarjetas existentes.
El prototipo repone otra tarjeta al terminar la animación; la app muestra la
respuesta del servidor. No se adelanta la siguiente frase o cifra.

## Revisión de recompensas y retos

Latido aprobó integrar el progreso compatible en las misiones sin cambiar metas
ni premios. `misiones.incluirModos` está en `true`.

- Aciertos por categoría: se añaden las respuestas de El minuto suizo, Reto espejo
  y ¿Verdadero o falso? cuya categoría ya está definida en el juego.
- Rachas: se añaden también las respuestas de ¿Más o menos? Los fallos rompen la
  racha; no se inventan categorías para los temas numéricos.
- Wörtli y El misterio del día conservan sus premios, XP, récords y actividad.
  Sus letras, pistas y soluciones no se convierten en respuestas de otra categoría.
- Sellos, duelos, turnos y victorias siguen contando Ruleta. Las ligas y los logros
  específicos conservan sus reglas. No se añaden premios ni objetivos nuevos.
- Los pagos de las misiones reutilizan el libro de movimientos y el cofre diario.
  Se cobran una vez, también al terminar una respuesta en un modo nuevo.

La migración aditiva `supabase/suizamente_v60_misiones_modos.sql` registra eventos
privados desde las respuestas del servidor y conserva la función anterior para el
interruptor apagado. Respeta el inicio de una misión cambiada y la medianoche de
Zürich. Recupera las respuestas de hoy de Minuto y los dos modos nuevos, que tienen
hora individual guardada. No aproxima las horas de respuestas antiguas de Espejo;
en ese modo se empieza a contar al aplicar la migración. No modifica historiales,
monedas, premios o clasificaciones anteriores.

La auditoría verificó los límites diarios de los modos nuevos, Minuto y Wörtli;
los premios de victoria/participación/empate de Espejo; las pistas y fallos del
misterio; reintentos, enlaces, destinatarios, caducidad y privacidad. Se corrigió
una prueba de calendario que suponía que una semana nunca empezaba en el mes
anterior: el motor de clasificación ya calculaba el límite correctamente.

Premios actuales comprobados, conservados en esta entrega:

| Modo | Premio | Límite existente |
|---|---|---|
| ¿Verdadero o falso? y ¿Más o menos? | 1 moneda y 2 XP por acierto | 3 rondas terminadas por modo y día |
| El minuto suizo | 1 moneda por 10 puntos y 0,2 XP por punto | 5 partidas con premio por día |
| Wörtli | La bolsa que queda de 10 monedas; 5 XP al resolver y 2 XP al perder | 5 palabras con premio por día |
| Reto espejo | Victoria: 30 monedas y 40 XP; participación: 10 XP; empate: mitad de victoria | 10 retos abiertos, 48 horas por reto |
| El misterio del día | 60, 40 o 20 monedas según las pistas, y 20 XP | Un misterio diario; los fallos no dan el premio |

## Comprobaciones

- `node scripts/test-mode-swipe-cards.mjs` y `--webkit`: mitad y umbral, ambos ejes
  y sentidos, fechas, cancelar, gesto rápido, botones, ratón real, entrada táctil
  de Chromium, sin renders por movimiento, sin dobles POST y menos animaciones.
  También arrastra con ratón el prototipo suministrado.
- `node scripts/test-misiones-modos.mjs`: respuestas reales de los cuatro modos,
  pago único, metas/premios conservados, fallos, cambio de misión, límites del día,
  eventos privados, interruptor e idempotencia de la migración.
- Las pruebas existentes de servidor de modos, mejoras y Wörtli, contenido y build.

Capturas a 390 × 844 y 375 × 667, claras y oscuras, en
`disenos/capturas-gesto-tarjetas/`. Los informes de auditoría SQL quedan en
`output/auditoria-recompensas/`. La comprobación táctil es automatizada; no se ha
usado un teléfono físico conectado a esta sesión.
