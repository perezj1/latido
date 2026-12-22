# Entrega App sencilla · 22.12.2026

El usuario autorizó commit, push de `protege` y publicación de esta versión en el proyecto independiente `latido-protege`. El despliegue por CLI es necesario además del push: el proyecto no tiene Git conectado. El estado de producción descrito más abajo conserva el historial de la entrega anterior. La app nueva abre Inicio en `/`, y la landing está en `/como-funciona`; Radar pasa a `/casos`. El detalle actualizado está en `apps/protege/DISENO-IMPLEMENTACION.md`.

Hay dos SQL nuevos **pendientes de aplicación manual**, no ejecutados en el servidor: `supabase/protege_advance_alert.sql` y `supabase/protege_cases.sql`. Primero se actualiza la regla de anticipo; después se sustituye la publicación/consulta de Casos por tipo únicamente. La semilla no actualiza registros existentes. No se debe reinstalar el esquema ni la publicación antigua después. Se conserva la fecha de publicación y el intervalo mínimo de 24 horas.

Hasta aplicar el segundo SQL, Casos muestra «Aún hay pocos casos» sin error. Los avisos completos son visibles en todos los resultados, en la landing y al comienzo de Condiciones. El lema nuevo es «Antes de decidir, compruébalo.».

---

# Protege de latido.ch · producción

Actualizado el 10 de diciembre de 2026. Rama `protege`.

## Estado del servicio

- URL pública: https://protege.latido.ch (DNS y HTTPS comprobados).
- Alojamiento independiente: proyecto Vercel `latido-protege`, raíz `apps/protege`, Node 22, acceso a fuentes fuera de esa raíz habilitado.
- URL alternativa: https://latido-protege.vercel.app.
- Backend compartido de Latido: Supabase `zmievixfjefjppofebbh`. Se instalaron exclusivamente los componentes de Protege y sus guardas de aislamiento.
- Se reutiliza el SMTP ya existente en las funciones de Latido. Se conservan las contraseñas, los proveedores y la confirmación global de Auth de Latido. Solo se amplía su lista de retornos con las URL concretas de Protege.
- El código de esta preparación se versiona en la rama `protege`, desde el worktree `latido-protege`. La publicación de producción se hace mediante CLI sobre esos archivos; el proyecto independiente no tiene conectado el despliegue automático de Git. Publicar una nueva revisión requiere ejecutar el despliegue de este proyecto, además del push de la rama.

## Qué funciona desde el primer día

Antes de pagar, Verifica y el asistente de documentos funcionan sin casos comunitarios. Las respuestas y expedientes se procesan en la memoria del navegador; los archivos del expediente no se envían al servidor.

`/patrones` incorpora 12 patrones documentados, con 10 fuentes primarias y datos estadísticos nacionales de 2021 a 2025. Los datos públicos se sirven con la app desde `apps/protege/data/public-knowledge.json`, sin enviar las respuestas del usuario a un tercero. Se muestran también en el resultado de Antes de pagar y cuando Radar no alcanza la muestra mínima. El mapeo de señales es editorial y no produce probabilidades ni certificaciones. Los agregados oficiales nunca se insertan como experiencias.

Radar de experiencias consulta datos reales. Con cero aportaciones muestra que no hay muestra suficiente y ofrece patrones públicos. No se instalaron experiencias ficticias. El mínimo inicial es 10 por grupo fijo comparable; las celdas pequeñas se suprimen y los recuentos se redondean. La muestra voluntaria no representa a todas las ofertas.

## Acceso y aislamiento

`/entrar` ofrece correo, Google, cuenta de Latido y crear cuenta. Correo y Latido tienen formulario de correo/contraseña, recuperación y alternativa de enlace sin contraseña. El registro exige al menos 8 caracteres y aceptación de condiciones; se confirma con un enlace antes de acceder con la contraseña. No se pide el nombre.

Google reutiliza exactamente el proveedor Supabase de Latido/Suizamente y su retorno de Google ya registrado (`https://zmievixfjefjppofebbh.supabase.co/auth/v1/callback`). No se necesita una nueva credencial ni cambiar Google Cloud. Solo se añadieron las URL concretas `/auth/callback` de Protege a la lista de retornos de Supabase, conservando las anteriores. El navegador guarda un verificador PKCE aleatorio en sessionStorage; la función registra su desafío y destino, y canjea el código una sola vez. Se retira el código de la barra antes de inicializar el cliente compartido. No viajan tokens de sesión en la URL.

La opción Latido usa el mismo correo y contraseña de una cuenta existente. Conserva su identidad y perfil. Todavía no comparte automáticamente la sesión abierta en latido.ch: el puente SSO actual de Latido admite Suizamente y no se ha modificado ni desplegado el sitio principal para ampliarlo. La interfaz explica el acceso con credenciales y no promete SSO.

`protege-auth` genera un enlace de un solo uso con Supabase y lo entrega por el SMTP existente. El token está en el fragmento de la URL, se retira de la barra al abrir la app y se consume solo tras pulsar Confirmar acceso. Esto evita consumir el enlace por la mera visita de un escáner de correo. El token no se guarda en registros propios ni se devuelve al solicitar el enlace. La sesión se entrega solo después de verificarlo.

El servidor marca la titularidad comprobada en `raw_app_meta_data.protege_email_verified`. La guarda de aportaciones exige esa marca, independientemente de la confirmación automática configurada en el Auth compartido.

Las nuevas identidades creadas desde Protege se marcan en metadatos de servidor como `protege_only`. Una guarda anterior a la inserción en `profiles` impide que se conviertan en un perfil público, también ante rellenos posteriores o cambios de metadatos del usuario. No se alteran perfiles existentes. Los límites de correo se guardan mediante hash y se depuran al cabo de un día.

Las altas nuevas de Google se aíslan mediante un trigger diferido de INSERT en `auth.users`. Antes del COMMIT, comprueba el flujo PKCE exacto en `auth.flow_state` contra la intención privada de Protege, marca la cuenta y retira el perfil automático dentro de la misma transacción. No existe una ventana de exposición pública entre alta y callback. Una cuenta existente nunca vuelve a ejecutar ese trigger de alta; un alta Google ordinaria de Latido/Suizamente queda intacta. Esta guarda depende de las columnas `user_id`, `provider_type`, `code_challenge`, `code_challenge_method` de Supabase Auth; volver a comprobarla después de una actualización importante de Auth. Se verificó también mediante un ensayo SQL en producción finalizado con ROLLBACK.

La recuperación envía un enlace de tipo `recovery`; tras confirmarlo se elige una contraseña nueva. Si la identidad es compartida con Latido, la pantalla informa de que cambia para ambos. Un correo inexistente recibe la misma respuesta genérica. El registro duplicado no sustituye contraseñas. La retirada de aportaciones funciona; las solicitudes sobre la cuenta se atienden por info@latido.ch. No hay borrado administrativo de identidades desde el navegador.

## Publicación de estadísticas

`supabase/protege_operations.sql` instala un punto de entrada del programador sin permiso de ejecución para las API anónima, autenticada o de servicio. Usa los mismos grupos, umbrales, supresión y redondeo que la publicación manual.

El trabajo pg_cron `protege-statistics` se comprueba cada hora en el minuto 17 y solo publica si han pasado al menos 24 horas desde la publicación anterior. La administración conserva su publicación manual. Las altas, ediciones o retiradas no cambian la publicación en tiempo real.

## Instalación reproducible del backend

En un entorno nuevo, revisar los requisitos de cada archivo y ejecutar en este orden:

1. `supabase/protege.sql`: esquema, RPC, RLS y permisos.
2. `supabase/protege_content.sql`: catálogo inicial, 12 reglas, 9 fuentes y 7 plantillas.
3. `supabase/protege_auth.sql`: aislamiento de perfiles, comprobación de correo y límites privados.
4. `supabase/protege_oauth.sql`: intenciones PKCE privadas y aislamiento de altas Google antes del COMMIT.
5. `supabase/protege_operations.sql`: publicación programada. Requiere pg_cron habilitado para instalar el trabajo.

Estos archivos ya están aplicados en el proyecto de producción indicado. No volver a aplicar el catálogo sobre cambios editoriales de administración sin revisarlo: la semilla puede sustituirlos. No concatenar migraciones como si fueran un ensayo con ROLLBACK: contienen transacciones propias. Para ensayar, usar una base de pruebas.

Desplegar la función desde la raíz del repositorio:

```powershell
supabase functions deploy protege-auth --project-ref zmievixfjefjppofebbh --use-api --no-verify-jwt
```

Necesita los secretos ya existentes `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y `SMTP_HOSTNAME`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`. No copiar claves de servidor al frontend. `PROTEGE_APP_URL` es opcional; por defecto usa https://protege.latido.ch. Los orígenes admitidos son el dominio público, su alias Vercel y localhost:8080; otros entornos deben añadirse explícitamente mediante `PROTEGE_ALLOWED_ORIGINS`, la validación de orígenes de `protege_oauth_begin` y la lista de retornos de Auth. No se admiten comodines de subdominios.

## Desarrollo y despliegue

El frontend solo necesita `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Ambas están configuradas en producción y preview de Vercel. Desarrollo puede usar `.env.local` ignorado por Git.

```powershell
npm ci
npm run dev:protege
# http://localhost:8080 · demo local; ?live=1 conecta al backend configurado
npm run build:protege
npm run test:protege
npm run test:protege:auth
npm run test:protege:access
npm run test:protege:browser
npm run test:protege:landing
```

Desde la raíz del worktree, con `.vercel/project.json` apuntando al proyecto independiente `latido-protege`:

```powershell
npx --yes vercel@latest deploy --prod --yes
```

El CLI instalado globalmente era demasiado antiguo para el endpoint actual; usar el comando anterior. `apps/protege/vercel.json` define build, routing SPA, CSP, rutas privadas sin caché/indexación y alcance del service worker. No desplegar la raíz como el proyecto principal Latido.

El dominio ya tiene CNAME `protege` hacia `decac96d43a234ba.vercel-dns-017.com.` y el TXT de verificación de Vercel en `_vercel`. Se añadieron mediante el panel de Nominalia después de la verificación de identidad del titular. No se modificaron A, MX, NS ni los demás registros existentes.

## Comprobaciones realizadas

- Ambas builds: independiente de Protege y general de Latido.
- Lógica, SQL/RLS, PDF ES/DE, navegador de herramientas, landing/sesión y PWA.
- Prueba nueva de aislamiento: un alta ordinaria mantiene su perfil; un alta Protege no crea perfil, ni un relleno ni la edición de metadatos lo eluden. La guarda exige prueba de correo, limita solicitudes y protege el programador privado.
- En el backend real: conexión y autenticación SMTP, tokens de un solo uso, dos identidades temporales aisladas y creación/edición/borrado de aportaciones con aislamiento entre usuarios. No se enviaron correos.
- En https://protege.latido.ch: confirmación real del token en navegador, sesión, envío de una aportación, recarga de cuenta y retirada. La identidad temporal se eliminó después.
- PWA instalable y fallback sin conexión comprobados en el dominio definitivo. Rutas privadas con `no-store` y `noindex`; service worker con alcance raíz; CSP y HTTPS.
- Al terminar: cero experiencias de prueba y cero identidades temporales restantes; el punto del programador no es ejecutable por visitantes. Las pruebas no subieron expedientes ni documentos personales.

El nuevo acceso se comprobó con registro, contraseña, recuperación, cuenta existente de Latido y apertura de Google con el callback registrado. El envío del handler se verificó con un buzón en memoria y Auth real, sin correos a terceros. El consentimiento final con una cuenta de Google real lo completa la persona que inicia sesión; no se introdujeron credenciales de Google durante las pruebas.

La entrega real de un enlace a una bandeja de entrada se comprueba entrando con un correo propio. Se verificó el transporte SMTP sin enviar mensajes de prueba a terceros.
