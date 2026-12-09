# Timeouts del 9 de diciembre de 2026

Los 147 registros aportados contienen 109 cancelaciones PostgreSQL `57014` y 38
`TimeoutError`. Afectan a varias pantallas y también a acciones de partidas y mapa.
No se han cambiado reglas, premios, contenido, interruptores ni límites de tiempo.

## Causa reproducida y corrección

El dispatcher de mejoras conservaba el bloqueo global de ligas `7217840` durante
toda la petición, incluso para operaciones de una sola cuenta. Una transacción de
Wörtli retenida bloqueaba las decoraciones de otra cuenta. La prueba concurrente
con PostgreSQL 17.6 reproduce la cancelación anterior y comprueba que desaparece
después de la migración 63. El mismo experimento mantiene bloqueadas las
peticiones simultáneas de la misma cuenta y respeta un cierre semanal pendiente.

La migración conserva la coordinación global para espejo, caducidad de retos en
el resumen, retos de minuto a amigos y visitas a mapas de amigos. Para las demás
acciones comprueba primero el cierre de ligas y utiliza los bloqueos por cuenta
ya existentes. Conserva `mej_actor`, autenticación, sanciones y límites.

Además, `v3_sincronizar` actualizaba inventarios aunque no hubiera cambios y se
ejecutaba varias veces por consulta. Las estadísticas acumuladas mostraban 8
jugadores y más de 199.000 actualizaciones de inventario; no son cifras del
intervalo de la alerta. Ahora solo escribe cantidades y JSON realmente distintos,
manteniendo la reconstrucción desde el libro de movimientos. Se conserva una
copia privada de la función anterior para facilitar una restauración.

El navegador limita a dos sus lecturas simultáneas y antepone consultas
interactivas a precargas pendientes. Las escrituras pasan directamente, sin
esperar a la cola. Se conserva la deduplicación, aislamiento entre cuentas,
invalidación de caché y serialización inicial de invitados.

La API identifica `57014` como servicio temporalmente ocupado y devuelve `503`,
`codigo: DB_TIMEOUT` y `Retry-After: 2`. Los timeouts de transporte también llevan
esa cabecera. El navegador no los repite inmediatamente. Se mantiene un reintento
para fallos de gateway de lectura sin esa cabecera y la recuperación existente
de transacciones abortadas `40P01`/`40001`. No se repiten escrituras tras resultados
de red inciertos.

## Archivos

- `supabase/suizamente_v63_carga_y_bloqueos.sql`: funciones, permisos privados y notificación de esquema; sin cambios de tablas o saldos.
- `game/src/lib/suizamenteReadQueue.js` y `suizamenteV2.js`: cola de lectura y respeto del aviso de saturación.
- `server/suizamente/http.mjs`: clasificación de cancelaciones y cabecera.
- `scripts/test-carga-bloqueos-native.mjs`: bloqueo reproducido antes/después, cierre semanal, reparación de inventario, compra concurrente con una sola transacción y ACL.
- `scripts/test-carga-lecturas-browser.mjs`: transporte real en Chromium y WebKit, prioridad, deduplicación, acciones, reintentos y cambio de cuenta; entrada en Inicio, Tienda, Álbum y Nueva partida.
- `scripts/test-suizamente-retry.mjs`: verifica también cancelaciones y timeouts sin repetición de la mutación.
- `package.json`: comandos de validación.

## Validación

```sh
npm run test:carga:incidente
node scripts/test-session-transport.mjs
node scripts/test-suizamente-push-routing.mjs
npm run build
```

La prueba de concurrencia usa PostgreSQL nativo local, sin credenciales remotas:

```sh
npm install --prefix output/pg-incidente --no-save embedded-postgres@17.6.0-beta.15 pg
npm run test:carga:postgres
```

También pasan las pruebas de lecturas rápidas, modos, mejoras y bolsa de Wörtli.
`npm run test:session` se detiene en una prueba de navegador antigua que busca
«Notificaciones» en Inicio. Ese botón está ahora en Menú. Se ha repetido la
prueba con el transporte anterior de `94d9602` y falla en el mismo punto; no es
una regresión de esta corrección. No se cambia esa pantalla ni el contrato de
sesiones como parte del incidente. Las pruebas nuevas sí cubren aislamiento de
cuentas y cancelación de lecturas pendientes al salir.
Los informes temporales quedan en `output/incidente-57014/`, ignorado por Git.
El experimento local de cuentas independientes tarda aproximadamente 88 ms; es
una comprobación controlada, no una medida de latencia de todos los usuarios.

## Producción

Migración 63 aplicada al proyecto Supabase de Latido el 9 de diciembre de 2026.
Comprobados los marcadores de ambos dispatchers y los permisos: solo el RPC
público sigue accesible a `authenticated`; las funciones privadas no lo son.
Las consultas de jugador, tienda, álbum y decoraciones se han ejecutado con rol
autenticado en una transacción revertida, con límites de 4 s por consulta y
500 ms de espera por bloqueo. Todas terminaron sin error; la última consulta,
decoraciones, tardó unos 101 ms en esa comprobación aislada.

No hay SQL pendiente que ejecutar manualmente. La comprobación restante es la
evolución de la tasa real de errores y latencia durante un nuevo intervalo con
usuarios, después del despliegue. Una consulta aislada no demuestra que la alerta
esté cerrada. La CLI de Vercel disponible pertenece a otra cuenta y no permite
inspeccionar la alerta del equipo indicado; el diagnóstico parte de los registros
aportados y de consultas directas a Supabase.
