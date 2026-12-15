# Carga rápida y barras de carga

El arranque anterior esperaba al perfil completo, sus logros y varias consultas de Inicio. La configuración pública también volvía a evaluar la configuración completa 18 veces. Las tablas pequeñas con actualizaciones frecuentes acumulaban páginas sin visibilidad suficiente para utilizar sus índices sin leer el historial desde disco.

## Cambios

- `suizamente_v65_inicio_agrupado.sql`: calcula la configuración una vez y agrupa las cinco lecturas básicas de Inicio en una transacción, conservando los despachadores autorizados, las reglas y los premios existentes.
- `suizamente_v66_estadisticas_rapidas.sql`: sustituye los doce recorridos por categoría de los logros por dos agregaciones. Conserva la función anterior como respaldo y se comprueba la igualdad del progreso.
- `suizamente_v67_mantenimiento_tablas.sql`: reduce los umbrales de mantenimiento automático de las tablas del juego. Se realizó también `VACUUM (ANALYZE)` sobre esas tablas en producción; no elimina datos vigentes ni ejecuta acciones de jugadores.
- `suizamente_v68_entrada_ligera.sql`: devuelve únicamente el perfil guardado y el mapa necesarios para pintar la interfaz. Comprueba la sesión y el bloqueo de la cuenta; no calcula logros ni reclama premios. El arranque completo prepara las misiones, premios y tarjetas en segundo plano. Las compras y acciones siguen comprobándose en el servidor.
- Inicio reutiliza las respuestas agrupadas. Marcar avisos como leídos ya no invalida los datos de partidas, tienda y misiones. Las cachés siguen separadas por cuenta y se invalidan al modificar el juego.
- Las lecturas especulativas esperan al trabajo visible. El selector de modos/rivales se descarga cuando se necesita y el motor 3D deja de precargarse al abrir Inicio.
- Hay una barra desde el HTML inicial, durante el arranque, las pantallas suspendidas y las lecturas sin datos. Partidas, sobres, cofres y mapa tienen también barra en sus estados de carga. Es indeterminada, sin porcentajes ficticios, respeta movimiento reducido y se retira al terminar o abandonar la pantalla. Las actualizaciones en segundo plano con datos ya visibles no la muestran.

## Verificación

Desde `apps/suizamente`:

```powershell
node scripts/test-inicio-agrupado.mjs
node scripts/test-inicio-velocidad-browser.mjs
node scripts/test-inicio-velocidad-browser.mjs --webkit
node scripts/test-estabilidad-browser.mjs
node scripts/test-estabilidad-browser.mjs --webkit
node scripts/test-startup-recovery-browser.mjs --webkit
node scripts/test-carga-lecturas-browser.mjs --webkit
node scripts/test-carga-bloqueos-native.mjs
node scripts/test-actualizaciones-pwa-browser.mjs
npm run build
node scripts/test-suizamente-delivery.mjs
```

Las pruebas utilizan cuentas y bases locales. Se comprueban perfiles existentes y nuevos, bloqueos, aislamiento entre cuentas, igualdad de configuración y progreso, ausencia de premios duplicados, migraciones repetibles, navegación a otra pantalla con una petición pendiente y barras en 320/390/1440 píxeles.

Resultados: 20 pantallas por navegador sin fallos de renderizado; 32 entradas y arranques concurrentes aislados en 941 ms; otras 192 peticiones concurrentes en 685 ms. Son medidas locales, no un plazo garantizado para teléfonos o redes reales. La actualización instalada A→B conserva cuentas, partidas y aplaza la recarga durante una acción.

El código inicial del juego pasa de unos 135,6 kB a 125,2 kB. En producción se observó una lectura agregada pasar de 2.099 ms a 0,225 ms después del mantenimiento; la configuración respondió en 388 ms y después en 51/47 ms desde la caché. La entrada ligera respondió en 17 ms con los datos calientes; una primera lectura fría anterior tardó 3,6 s. Las cargas frías, la renovación de sesión y la red pueden seguir requiriendo espera y muestran la barra.

Las migraciones 65–68 se aplicaron y verificaron antes de publicar el cliente. La publicación corresponde a las ramas `suizamente` y `suizamente-social`; no modifica la producción de Latido en `main`.
