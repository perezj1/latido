# Diccio · publicación independiente

16 de diciembre de 2026. Proyecto Vercel `diccio`, ID
`prj_xbUW7gOzp3tgd6KiICseWpxv541l`, en `jobsauns-projects-667a520b`.
URL principal: https://diccio.latido.ch. Alias del despliegue: https://diccio.vercel.app.

## DNS aplicado en Nominalia

Se añadieron estos registros de la zona `latido.ch`, con autorización del titular:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| CNAME | `diccio` | `6994b8386decab90.vercel-dns-017.com.` |
| TXT | `_vercel` | `vc-domain-verify=diccio.latido.ch,6bf650903c5bfa58370d` |

El TXT es otro valor del conjunto existente; no sustituir otros TXT de `_vercel`.
No cambiar A, MX, NS, SPF o los registros de Latido, Suizamente y Protege.
Vercel devuelve `verified: true`, sin conflictos y con `misconfigured: false`.
Se comprobó HTTPS válido con respuesta 200 y el título «Diccio de latido.ch».
El titular completó el inicio de sesión y la verificación adicional de Nominalia.

Para revisar de nuevo el estado: `node scripts/configure-vercel.mjs --verify-domain --domain`.

## Proyecto y variables

Configuración de Vercel:

```text
Project: diccio
Root Directory: apps/diccio
Install: npm ci
Build: npm run build
Output: dist
Node: 22.x
Production Branch: diccio (cuando se conecte Git)
```

Está desplegado por CLI con archivos compilados, sin commit ni push y sin conectar
Git. Un futuro push no publica por sí solo esta configuración manual.

Variables públicas ya configuradas en Production y Preview:
`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Nunca añadir claves de servicio con
prefijo `VITE_`. La función `diccio-auth` utiliza los secretos ya existentes del
proyecto Supabase y el SMTP del servidor.

Para volver a publicar desde esta carpeta con las credenciales Vercel del titular:

```powershell
npm ci
npm run lint
npm test
npm run build
node scripts/configure-vercel.mjs --prebuilt --publish
```

El script sube exclusivamente la salida de la app. Durante el envío precompilado
ajusta temporalmente Root Directory para el CLI y lo restaura a `apps/diccio` en
un `finally`. No modifica otros proyectos. Usa un CLI actual mediante `npx` porque
el global 44.4.1 no admite el endpoint de despliegue actual.

## Supabase

Backend compartido: `zmievixfjefjppofebbh`. Las tablas de Diccio son exclusivamente
`diccio_progreso`, `diccio_auth_limits` y `diccio_oauth_requests`.
`infra/001-diccio.sql` **ya está aplicado**, con aprobación explícita del titular.
Es una instalación de una vez: no volver a ejecutarlo sin revisar las políticas y
triggers existentes. No hay palabras estáticas en la base de datos.

La función `diccio-auth` también está desplegada. Su código es independiente de
las funciones de las otras apps. Para desplegar una revisión de esa función:

```powershell
npx --yes supabase@3.6.0 functions deploy diccio-auth --remote=zmievixfjefjppofebbh --workdir infra --no-verify-jwt --use-api --yes
```

El handler comprueba orígenes y valida la sesión en las operaciones autenticadas.
El registro y los enlaces necesitan poder ejecutarse sin una sesión previa.

Retornos de producción añadidos, conservando los anteriores:

- `https://diccio.latido.ch/auth/callback`
- `https://diccio.latido.ch/auth/restablecer`

Se añadieron también los equivalentes de localhost/127.0.0.1 en 5280 y 5281.
El alias Vercel no está autorizado para cuentas; utilizar siempre `diccio.latido.ch`.
La cuenta es obligatoria por la decisión posterior del titular. No se cambiaron Google Cloud ni los
proveedores compartidos. La función genera el flujo PKCE, que la guarda de alta
reconoce antes del COMMIT. Confirmación por SMTP propio porque la autoconfirmación
global de Latido está activada; no se ha cambiado ese ajuste global.

No se ha ampliado el puente de Latido. Su integración requiere revisar y desplegar
un permiso y origen específicos en el sitio principal. Actualmente se ofrece su
correo/contraseña, sin afirmar que se reutiliza automáticamente su sesión abierta.

## Comprobar tras el DNS

1. Abrir `https://diccio.latido.ch` en Safari de un iPhone y Chrome de Android.
   Comprobar certificado, marca, bienvenida y rutas directas al recargar.
2. Sin sesión: comprobar que «Entrar» abre el acceso y «Crear cuenta» el registro.
   No debe aparecer «Seguir sin cuenta». Una ruta directa a Descubre, Juega,
   Bolsillo o Yo debe pedir cuenta. Repetir tras cerrar sesión y con Atrás/Escape.
3. Con un correo propio: registrar, confirmar el enlace, entrar, recuperar y cerrar
   sesión. La contraseña requiere ocho caracteres y la casilla es obligatoria.
   Comprobar que no aparece un perfil de esa alta en Latido.
4. Completar personalmente el consentimiento de Google. Confirmar retorno a Diccio,
   progreso y permanencia de la sesión al cerrar/abrir.
5. En los dos teléfonos con la misma cuenta: guardar y quitar palabras, crear listas,
   esperar sincronización y volver a la ventana del otro teléfono. No crear cuentas
   de ensayo ni datos ficticios en producción mediante scripts.
   Deslizar, escuchar, jugar y revisar Día/Noche y menos movimiento ya con sesión.
6. Instalar: Safari → Compartir → Añadir a pantalla de inicio; Chrome → Instalar.
   Tras la primera carga, activar modo avión y probar Descubre, Bolsillo y un juego.
   Al entrar por primera vez, comprobar el banner después de la bienvenida.
   En Chrome/Android debe abrir el aviso nativo cuando esté disponible; confirmar
   la instalación en ese aviso. En Safari debe mostrar los pasos y el vídeo de
   Latido explicando que se instala Diccio. «Ahora no» cierra la oferta; Yo sigue
   ofreciendo la guía. No debe mostrarse el banner al abrir desde el icono instalado.
7. Publicar una actualización dejando Diccio abierto. Con conexión, debe recargarse
   al comprobar la versión (cada 15 segundos mientras está visible). Repetir al volver
   desde otra app y al recuperar conexión, con dos ventanas abiertas. Comprobar
   que conserva sesión y progreso y que no aparecen datos de otra cuenta. Un
   formulario de acceso espera a que se termine; sin conexión permanece la última
   versión descargada. No hace falta reinstalar. Una instalación anterior a este
   mecanismo lo incorpora cuando el navegador comprueba su worker al abrirla.
   Tirar hacia abajo al principio de Descubre debe mantener la pantalla actual.
   Al volver o actualizar, comprobar que los cinco nombres de la barra quedan
   visibles sobre el área de gestos del móvil. Con el fondo Oscuro y tema Día,
   la barra de estado debe pasar de azul oscuro a claro al ir de Descubre a Yo
   si el sistema admite el color solicitado. En Yo → Nivel, comprobar que el
   botón de evaluación sigue completo al llegar a C2 y abre el cuestionario.
   La pronunciación usa automáticamente una voz alemana del
   dispositivo, sin selector ni aviso de género. Si falta, debe informar de ello.
8. Revisar con teclado y lector de pantalla real. Las pruebas automáticas de AX,
   foco y movimiento reducido no sustituyen esta comprobación manual.

`node scripts/verify-production.mjs` comprueba HTTP y la conexión SMTP sin enviar
mensajes. Lee las credenciales existentes solo en memoria; no imprime claves.

## Actualización del 17 de diciembre de 2026

Se añade `diccio_push` con RLS y la función `diccio-push`. Para actualizar la función al cambiar el vocabulario o las reglas, desde apps/diccio:

```powershell
node scripts/push-catalog.mjs
npx --yes supabase@3.6.0 functions deploy diccio-push --remote=zmievixfjefjppofebbh --workdir infra --no-verify-jwt --use-api --yes
```

La función valida la sesión internamente o la credencial de Cron. No regenerar las claves. La publicación web se verifica con `node scripts/production-smoke.mjs`. Para comprobar la entrega, activar desde Yo, elegir un turno próximo y cerrar la app. Confirmar que al pulsar el aviso se abre la ficha.
