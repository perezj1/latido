# Rondas pendientes en Inicio

Inicio incluye en «Seguir jugando» las rondas propias sin terminar de ¿Verdadero o falso?, ¿Más o menos?, Wörtli, El minuto suizo, El misterio del día y Reto espejo. Reutiliza las filas e iconos existentes; no cambia la Ruleta ni los diseños de las partidas.

El servidor añade `enCurso` a `partidas`/`inicio`, con identificador, modalidad, nombre, icono, ruta, resumen propio, fecha de actividad y caducidad. No devuelve preguntas, soluciones, palabras ocultas ni respuestas del rival. El navegador aplica además los interruptores de los modos y suma las rondas al contador de la pestaña.

Los enlaces recuperan la misma ronda y su posición pendiente. Wörtli usa su entrada habitual, que recupera la palabra abierta de la cuenta. Esto funciona también desde otro dispositivo y no depende del almacenamiento local. Una respuesta ya registrada no vuelve a ofrecerse al continuar.

Se respetan los plazos existentes: verdadero/falso y comparaciones durante su día en Zúrich, misterio del día, Minuto mientras quede tiempo y espejo antes de caducar. El listado no pausa ni amplía relojes, no finaliza partidas ni concede premios. Wörtli conserva su partida abierta sin añadir una caducidad. Un espejo empezado aparece en «Seguir jugando»; cuando terminas tu parte, pasa a «En espera» hasta que juegue la otra persona o caduque. Las rondas terminadas o caducadas salen del listado. No se incluyen invitaciones de espejo que aún no has empezado.

## Archivos y despliegue

- `game/src/components/suizamente/v2/Home.jsx`: filas, contadores y estados vacíos.
- `game/src/lib/suizamenteContinuations.js`: visibilidad por modalidad activa.
- `supabase/suizamente_v62_seguir_jugando.sql`: metadatos privados del titular y ampliación aditiva de la API, conservando v61 y sus permisos. Aplicar antes del frontend; se puede reaplicar sin reemplazar la función anterior guardada.
- `scripts/lib/modos-test-db.mjs`: instalación de v62 en pruebas aisladas.
- `scripts/test-seguir-jugando-servidor.mjs` y `scripts/test-seguir-jugando-browser.mjs`: pruebas reales SQL y navegador.
- `disenos/capturas-seguir-jugando/`: claro/oscuro, 390 × 844 y 375 × 667, Chromium y WebKit.

## Comprobación

Ejecutar `node scripts/test-seguir-jugando-servidor.mjs`, `node scripts/test-seguir-jugando-browser.mjs`, la misma prueba con `--webkit`, `node scripts/test-retos-permanentes-servidor.mjs` y `npm run build`.

Para probarlo: empezar una ronda, responder y salir con la cruz. En Inicio, «Seguir jugando» ofrece continuar por la siguiente pregunta; repetir desde otro dispositivo con la misma cuenta. Al terminarla deja de aparecer. En Minuto el reloj sigue corriendo mientras estás fuera. No hay cambios en datos de configuración, premios ni reglas; no requiere borrar datos.
