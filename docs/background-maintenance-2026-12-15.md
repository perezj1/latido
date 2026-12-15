# Mantenimiento de procesos en segundo plano, 15 de diciembre de 2026

## Diagnóstico y reparación en producción

Las estadísticas acumuladas de `pg_stat_statements` empezaron el 1 de septiembre de 2026 a las 20:37 UTC. Los tiempos del diagnóstico son medias históricas, no una medición de la sesión actual.

`net._http_response` tenía 278 MB para unas 567 respuestas y estadísticas sin mantenimiento registrado. El índice oficial sobre `created` ya existía: añadir otro índice habría sido redundante. Se ejecutó `VACUUM (ANALYZE)` sin vaciar tablas, cambiar la retención de seis horas ni reiniciar extensiones. También se mantuvieron `net.http_request_queue` y `cron.job_run_details`.

Después del mantenimiento, el plan de limpieza utiliza el índice sobre `created` y localiza las filas a eliminar por `ctid`. En una muestra de 11 ejecuciones naturales del worker, la diferencia de contadores fue 1,827 ms en total (0,166 ms por ejecución), cero bloques leídos de disco y 96 aciertos de caché. La media histórica anterior era aproximadamente 660 ms. No se reiniciaron los contadores ni se generaron envíos de prueba.

La tabla conserva espacio reutilizable; `VACUUM` normal no implica que todo ese espacio se devuelva inmediatamente al disco. No se utilizó `VACUUM FULL`, que bloquearía el acceso.

La limpieza anterior de avisos de creadores buscaba candidatos recorriendo los avisos de todos los usuarios en cada ejecución, incluso sin trabajo pendiente. `creator_notification_cleanup_queue.sql` sustituye esa búsqueda por una cola privada:

- Ocultar, despublicar o eliminar un creador encola solamente su identificador.
- El worker procesa hasta 20 creadores y elimina como máximo 50 avisos por defecto, con límite absoluto de 200.
- Los avisos ocultos siguen desapareciendo inmediatamente mediante la política RLS restrictiva.
- Reactivar cancela la limpieza antes del trigger de difusión. Si un worker tiene la fila bloqueada, la difusión espera a que termine y restaura los avisos después.
- La carga inicial de la cola incluye avisos de creadores eliminados antes de instalarla.

La ejecución real inicial de la cola duró 19,208 ms; una posterior sin trabajo, 1,952 ms. La media histórica de la implementación anterior era aproximadamente 26,7 segundos. Estas medidas de base de datos no garantizan tiempos de carga completos en dispositivos.

`background_maintenance.sql` añade mantenimiento independiente y escalonado en UTC:

| Tarea | Frecuencia |
|---|---|
| Retención de registros de ejecución terminados hace más de 30 días | Minutos 7, 22, 37 y 52 de cada hora; máximo 1.000 candidatos |
| `VACUUM (ANALYZE) net._http_response` | 03:41 |
| `VACUUM (ANALYZE) net.http_request_queue` | 03:46 |
| `VACUUM (ANALYZE) cron.job_run_details` | 03:51 |

La retención usa el índice primario existente sobre `runid`, tanto para seleccionar los primeros candidatos como para eliminarlos. Conserva los registros recientes y los que no han terminado. Evita barridos completos en ejecuciones sin trabajo y no exige modificar índices de tablas administradas por Supabase. Los registros antiguos se retiran gradualmente. El primer lote real se procesó en 49,001 ms.

Se mantienen las frecuencias de emails, avisos, caducidad de publicaciones y tareas de juego: sus condiciones tienen efectos funcionales. Por ejemplo, el resumen de inactividad comprueba cada hora si corresponde enviar; convertirlo en una ejecución semanal cambiaría la entrega. En la revisión de los últimos 30 minutos, los cron examinados habían terminado correctamente; las 25 respuestas HTTP de los últimos 15 minutos tenían código 200 y ninguna había agotado su tiempo. Esta comprobación no acredita por sí sola toda entrega final de email o push.

## Aplicación y comprobaciones

En una instalación existente, aplicar en este orden:

1. `supabase/creator_notification_performance.sql` (índices concurrentes, fuera de transacción).
2. `supabase/creator_notification_cleanup.sql` (política de visibilidad y difusión).
3. `supabase/creator_notification_cleanup_queue.sql` (worker definitivo por cola).
4. `supabase/background_maintenance.sql` (requiere `pg_cron`).

El mantenimiento inicial es independiente de esas transacciones; ejecutar cada comando por separado:

```sql
VACUUM (ANALYZE) net._http_response;
VACUUM (ANALYZE) net.http_request_queue;
VACUUM (ANALYZE) cron.job_run_details;
```

La primera pasada de `cron.job_run_details` alcanzó el límite de 120 segundos del proyecto. Una pasada con `INDEX_CLEANUP OFF, TRUNCATE OFF` permitió avanzar; la siguiente pasada normal de `VACUUM (ANALYZE)` completó correctamente. Los trabajos diarios conservan el límite de tiempo existente del proyecto.

Pruebas locales:

```powershell
node scripts/test-creator-notification-performance.mjs
node scripts/test-background-maintenance.mjs
node scripts/test-creators.mjs
node scripts/test-notifications.mjs
node scripts/test-creator-write-recovery.mjs
```

Las pruebas SQL ejecutan las migraciones repetidamente y cubren ocultación inmediata por RLS, ocultación/reactivación, borrado y cascadas, avisos huérfanos, lotes parciales, límite de trabajo de la cola, permisos y conservación de cron recientes/en curso. No simulan varias conexiones concurrentes: la protección de reactivación se basa en el orden alfabético de los triggers y el bloqueo transaccional de la fila de cola.

Referencias: [pg_net en Supabase](https://supabase.com/docs/guides/database/extensions/pg_net), [implementación instalada de pg_net v0.20.0](https://github.com/supabase/pg_net/blob/v0.20.0/src/core.c), [mantenimiento de cron](https://supabase.com/docs/guides/cron/quickstart), [restricciones de índices y retención en cron](https://supabase.com/kb/troubleshooting/supabase_troubleshooting_cron).
