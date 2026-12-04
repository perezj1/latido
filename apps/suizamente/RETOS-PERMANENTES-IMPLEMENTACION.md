# Retos para compartir y jugar

Latido aprobó cuatro retos permanentes, con premio una sola vez por cuenta:

| Reto | Cuándo cuenta | Premio |
|---|---|---|
| Invita a 5 personas | Cinco cuentas distintas aceptan tu enlace de amistad | 120 monedas y 1 sobre |
| Ruleta con 5 amigos | Cinco amistades distintas; ambas personas han respondido una pregunta real en la partida | 120 monedas y 1 sobre |
| Prueba los 5 modos | Una ronda terminada de Misterio, Wörtli, Verdadero o falso, Más o menos y Minuto | 60 monedas |
| Juega en 3 días distintos | Tres días de actividad, sin necesidad de que sean consecutivos | 40 monedas |

Se muestran en **Misiones**, debajo del cofre diario. No caducan y no sustituyen
las tres misiones diarias ni cambian su cofre. Cada tarjeta muestra progreso,
premio y un acceso a la actividad. El premio se cobra automáticamente al abrir
o actualizar la sección; después queda «Premio recibido».

## Verificación y límites

- Compartir/copiar un enlace no prueba que haya llegado a cinco personas. No se
  solicita acceso a contactos ni se leen mensajes: se cuentan aceptaciones del
  enlace en el servidor, una vez por cuenta destinataria. No cuentan enlaces
  propios, caducados ni cuentas sin autenticar.
- Las aceptaciones anteriores a v61 no tenían un registro de procedencia y no se
  inventan. Las invitaciones empiezan a contar al activar esta entrega.
- Ruleta reutiliza partidas reales con amistades mutuas. No cuentan partidas
  vacías, respuestas de una sola persona, respuestas omitidas ni tiempos agotados.
  Varias partidas con la misma amistad siguen contando una sola persona.
- Los modos y los días recuperan la actividad existente. Wörtli rendido, Minuto
  abandonado antes de su fin o sin respuestas y rondas incompletas no cuentan como
  modos terminados. Un misterio terminado sin acertar sí es una ronda jugada.
- Los días usan la actividad guardada por el juego y la fecha de Zürich, incluyendo
  misterios terminados. Abrir la sección o aceptar una invitación no añade un día.
- No se envían mensajes en nombre de quien juega. «Invitar» abre la hoja existente;
  la persona decide si copia o comparte el enlace.

Los objetivos y premios están en `server/suizamente/data/juego.json`, bloque
`retosPermanentes`. Las metas y los premios se guardan al abrir los retos por
primera vez, para respetar el progreso y las recompensas ya prometidas. Los
títulos sustituyen `{n}` con la meta guardada. El cobro usa el libro existente con
`motivo=reto_permanente`, `ref=id del reto`. El índice único impide repetirlo.

## Archivos

- `PermanentChallenges.jsx`, `permanentChallenges.css` y su acceso en `Duration.jsx`.
- `Community.jsx`: el enlace `amigos?invitar=1` abre la hoja de invitación.
- `server/suizamente/http.mjs`: `GET /api/suizamente/misiones/retos`.
- `server/suizamente/config.mjs`: configuración pública de los retos.
- `supabase/suizamente_v61_retos_permanentes.sql.in`: motor, tablas privadas y RPC.
- `scripts/generar-retos-permanentes-sql.mjs`: genera la migración v61 desde el JSON,
  sin alterar el resto de la configuración. Reaplicarla conserva los pagos, las
  reglas de cada cuenta y un interruptor desactivado explícitamente.
- Pruebas de servidor y navegador `scripts/test-retos-permanentes-*.mjs`.

## Comprobar

Ejecutar `node scripts/test-retos-permanentes-servidor.mjs` y
`node scripts/test-retos-permanentes-browser.mjs`, también con `--webkit`.
Cubren aceptaciones repetidas, cinco amistades jugando de verdad, rondas y días,
340 monedas y dos sobres una sola vez, cuentas distintas, privacidad, desactivado,
repetición de la migración, rutas y la hoja de compartir existente.

Las capturas a 390 × 844 y 375 × 667, claras y oscuras, quedan junto a los diseños,
en `disenos/capturas-retos-permanentes/`.
