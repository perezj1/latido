# Revisión de estabilidad: Latido y Suizamente

## Aplicado en producción

- `supabase/creator_notification_performance.sql`: índices concurrentes para localizar avisos por tipo/origen e interacciones por destino. Ambos índices comprobados como válidos.
- `supabase/creator_notification_cleanup.sql`: ocultar un creador deja de borrar miles de avisos dentro de la petición. Una política RLS restrictiva los oculta inmediatamente, conservando las políticas de acceso existentes. La limpieza elimina hasta 50 filas cada diez minutos; solo el servidor puede ejecutarla.
- `apps/suizamente/supabase/suizamente_v64_mantenimiento_sin_esperas.sql`: el mantenimiento de misiones conserva el orden de bloqueos de la liga, cede ante cuentas ocupadas y prepara un máximo de 25 perfiles por ejecución. El juego mantiene su preparación de misiones al entrar.

Se reprodujo el fallo de ocultación de un creador visible con 2.013 avisos: la consulta superaba el límite de seis segundos dentro de `sync_new_creator_notifications`. Los índices por sí solos no bastaban. Después de separar la limpieza, la misma prueba terminó en 1.699 ms y en 1.098 ms al repetirla. Todas esas pruebas se revirtieron mediante una subtransacción: el creador y sus avisos conservaron su estado.

No se eliminaron creadores, partidas ni publicaciones reales para verificar los cambios. La limpieza programada sí elimina los avisos antiguos que corresponden a creadores ocultos o eliminados.

## Correcciones de código

- Las publicaciones confirmadas de creadores, cambios de estado, orden y eliminaciones actualizan la vista con el resultado guardado. Una recarga del directorio fallida ya no convierte la escritura en un falso error. Las lecturas iniciadas antes de la escritura no pueden borrar el resultado reciente de la caché.
- El administrador maneja también errores de transporte al modificar un creador.
- Suizamente no prepara invitaciones hasta tener configuración. Se reprodujo un `TypeError` al recibir el jugador antes de la configuración; corregidos tanto la condición como las dependencias del efecto.
- La configuración pública comparte lecturas simultáneas y se conserva 15 segundos en la instancia del servidor. Su petición tiene un plazo de 2,5 segundos y utiliza configuración pública de respaldo si falla la base de datos o la conexión; el respaldo no se guarda en la caché y conserva los indicadores de funciones.
- La consulta de capacidades administrativas espera a la carga inicial del jugador. Los fallos de configuración y jugador se conservan por separado; al recuperar conexión se vuelve a intentar el arranque.
- La prueba de entrega simula tipos MIME reales del service worker. El presupuesto del código inicial admite hasta 1 KiB adicional para las comprobaciones de arranque y recuperación; el incremento medido es de 297 bytes sin comprimir. La instalación sigue sin precargar pantallas que no se han abierto.

La publicación se realiza por la integración GitHub–Vercel del equipo `joses-projects-58c1a8e4`: `main` publica Latido y `suizamente` publica el juego. Latido se prepara desde el `main` vigente en una copia aislada, aplicando solo las correcciones de estabilidad. No se sustituye `main` por la rama del juego ni se incluyen los cambios de Navidad que estaban sin confirmar.

## Verificación

Desde la raíz:

```powershell
node scripts/test-creator-notification-performance.mjs
node scripts/test-creator-write-recovery.mjs
node scripts/test-creators.mjs
node scripts/test-account-cooperators.mjs
node scripts/test-auth-storage.mjs
node scripts/test-notifications.mjs
npm run build
```

Desde `apps/suizamente`:

```powershell
node scripts/test-startup-config.mjs
node scripts/test-startup-recovery-browser.mjs
node scripts/test-startup-recovery-browser.mjs --webkit
node scripts/test-estabilidad-browser.mjs
node scripts/test-estabilidad-browser.mjs --webkit
node scripts/test-carga-lecturas-browser.mjs --webkit
node scripts/test-app-recovery-browser.mjs
node scripts/test-suizamente-retry.mjs
node scripts/test-carga-bloqueos-native.mjs
npm run build
```

Las pruebas utilizan cuentas locales. PostgreSQL 17.6: 32 jugadores, 192 peticiones concurrentes, sin fallos; aproximadamente 0,9 segundos en conjunto y p95 de 0,84 segundos en la primera ejecución. Se comprobó también la cesión del mantenimiento ante bloqueos de cuentas/ligas, los lotes de 25+7 perfiles, permisos y migración repetible. Son medidas locales, no tiempos garantizados en producción.

Chromium y WebKit: 20 pantallas por motor con las funciones activadas, sin errores de renderizado. Las pruebas nuevas cubren jugador antes de configuración, fallo de configuración, recuperación al recibir `online` y prioridad del jugador sobre administración.

Comprobación pública tras los cambios de base de datos: Latido y Suizamente devolvieron HTTP 200; la API pública de configuración de Suizamente devolvió sus seis categorías. Esta lectura anónima no sustituye la verificación de publicación autenticada tras el despliegue.
