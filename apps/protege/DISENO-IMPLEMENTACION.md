# Implementación del diseño claro de Protege

Fecha: 9 de diciembre de 2026. Rama: `protege`.
Referencia: `DISENO.md` y `disenos/protege.html`, versión clara suministrada por el usuario.
La instrucción posterior del chat autoriza commit y push a esta rama; no autoriza cambios de producción.

## Qué cambió

- Sistema propio en `design.tsx` y `design.css`: tokens, Inter/Poppins, logo, iconos de color, opciones nativas, chips, segmentados, notas, cabeceras, foco y estados.
- Cuatro pestañas móviles, cabecera desde 768 px, páginas con Atrás y asistentes con X. Sin hamburguesa. El pie de Inicio reúne enlaces secundarios, administración e instalación.
- Inicio con las dos puertas del diseño, otras tres herramientas e invitación a aportar. No se muestran cifras de impacto inventadas.
- `/comprobar` reúne Antes de pagar y las seis categorías de Verifica. `/verifica` sin tipo redirige a Comprobar. El mensaje tiene su propia ruta `/verifica/preguntas`, con chips y copia fija.
- Antes de pagar tiene tres pasos y tres resultados. El motor, las activaciones y «No procede» se conservan; solo se acortó la redacción del catálogo local.
- Radar presenta tres grupos de filtros y Más filtros cerrado. Resultados separados de los filtros, con muestra protegida, distribuciones y estado sin muestra suficiente.
- Experiencia: entrada integrada, tres pasos de preguntas, revisión con Cambiar, consentimiento y Enviar. Cuenta permite gestionar aportaciones, descargar datos y retirar todas las aportaciones mediante las RPC existentes.
- Ya pagué tiene una sección de entrada y ayuda al banco. El expediente queda en ocho pasos; documentos con vista previa ES/DE, descarga, impresión, copia y correo preparado localmente. La pantalla final permite volver a los documentos o revisar una aportación estadística voluntaria.
- Vite reconoce las rutas nuevas en recargas directas. El hosting independiente conserva su rewrite general y añade no-store/noindex a las rutas privadas nuevas.
- Se retiró `v2.css`, sustituyendo estilos antiguos por el sistema actual. La limpieza también retiró salidas regenerables; los dos archivos ajenos encontrados se respaldaron fuera del repositorio antes de retirarlos.

No se modificaron `documents.ts`, el motor de `domain.ts`, SQL/RLS/RPC/cuotas, el panel de administración, el manifest, el worker ni los puentes de Latido/Suizamente. El cambio de `state.tsx` solo amplía la exclusión de peticiones del catálogo a todas las rutas del expediente.

## Cómo probar

Desde la raíz:

```powershell
npm run dev:protege
# http://localhost:8080
npm run typecheck:protege
npm run test:protege
npm run test:protege:browser
npm run build:protege
npm run preview:protege -- --port 8081
npm run test:protege:pwa
npm run build
python scripts/check-protege-pdfs.py
node scripts/capture-protege-design.mjs
```

El puerto 8080 queda servido para probar. En desarrollo se añade `?demo=1`; los datos sintéticos y la cuenta ficticia se quedan en memoria. `?live=1` conserva las herramientas locales y el acceso por contraseña existente, pero no permite crear cuentas nuevas ni iniciar un OAuth que pudiera crearlas.

Recorridos principales:

1. Inicio → Comprobar → Antes de pagar; completar todas las comprobaciones y probar Sí, No y No lo sé.
2. Comprobar → una categoría → marcar comprobaciones → Pedir los datos por escrito → copiar.
3. Radar → Ver casos parecidos; elegir Permisos para comprobar el estado sin muestra en la demo.
4. Cuenta tu experiencia → cuenta ficticia → tres pasos → revisión → Enviar → editar/eliminar en Mi cuenta.
5. Ya he pagado → Tu banco → Empezar → ocho pasos → los siete documentos → PDF ES/DE → Terminar → compartir o no compartir.

Validación realizada: TypeScript, lógica/SQL/PDF, navegador, PWA y ambos builds correctos. Se renderizaron 18 PDF sintéticos (25 páginas A4, texto y límites válidos). El navegador verifica también aritmética de pagos CHF/EUR, XSS, ausencia de datos del expediente en red/almacenamiento, transferencia de campos permitidos y borrado de sesión.

Teclado y menos animaciones: se comprobaron radios con flechas, casillas con Espacio, Enter, desplegables, foco visible de 3 px, encierro del foco en el modal móvil, Escape y restauración al botón que lo abrió.

Comparaciones: `output/protege/diseno-claro/index.html`, con 180 pares de app/referencia a 390×844, 375×667, 768×844 y 1280×900. Los archivos `*-comparacion.png` tienen ambas capturas juntas. La demo añade su banner. El mockup contiene ejemplos y textos de PDF que no se copiaron a los documentos reales. Las capturas son artefactos locales, no archivos para publicar o subir a Git.

## Funciones conservadas fuera de la maqueta

- **Preguntas de riesgo:** se mantienen todas las del catálogo por categoría, aunque sean más que las ocho dibujadas. Se conserva su formulación negativa cuando la regla se activa con Sí; invertirla cambiaría el resultado. Las solicitudes del paso 2 sirven para organizar el recorrido; las comprobaciones explícitas siguen siendo la fuente de las reglas.
- **Verifica:** se mantienen las comprobaciones existentes y sus fuentes; no se inventan comprobaciones ya hechas. No aplicable está en Otras opciones. La lista puede tener menos filas que el ejemplo de la maqueta.
- **Radar:** conserva los dos grupos de canales, dos tramos amplios, moneda y perfil fijo existentes. No se introducen Instagram/TikTok, importes o promesas como filtros individuales: darían una precisión que el backend no publica y podrían superponer cohortes. El umbral sale de `catalog.settings.min_samples`, nunca del 20 de ejemplo.
- **Fuentes:** se conservan todas las fuentes y organismos. Residencia, país de los hechos, cantón, idioma, formulario y demás orientación están en Encuentra dónde acudir según tu situación.
- **Aportaciones:** rangos y códigos originales, devolución independiente del servicio, controles de coherencia, confirmación personal y confirmación de caso distinto. Esta última está plegada bajo ¿Ya contaste otro caso parecido hoy?
- **Expediente:** se conservan los tres tipos de situación originales. Residencia está en Tus datos y lugar de los hechos/cantón en Dónde acudir. No se añaden respuestas que las plantillas no sepan representar.
- **Intermediario:** nombre/empresa y contacto existentes; los campos nuevos de teléfono/correo/web/redes/titular/cuenta se integran en el campo privado de contacto existente, con su límite de 600 caracteres. No se crea ninguna columna ni se pasan a Radar.
- **Pagos:** siguen los pagos múltiples, referencias, recuperación por pago, rangos solicitados y separación por moneda. Resultado, reclamación y relatos permanecen en Después del pago; relatos y traducción manual están plegados por ser opcionales.
- **Pruebas:** selección local, límites, índice y unión opcional siguen disponibles. No se usan nombres o archivos de ejemplo del mockup.
- **Documentos:** los siete modelos y todos sus textos, incluidos pies, permanecen intactos. Los nombres de la lista son cortos; los PDF no se reescriben para parecerse a los ejemplos. ES y DE se muestran en columnas en escritorio y por pestañas en móvil.
- **Correo:** se prepara texto y un `mailto:` sin destinatario; nunca se envía nada.
- **Privacidad:** descargar datos incluye solo correo y aportaciones propias. Retirar todas usa la RPC de borrado existente por cada aportación. El expediente no forma parte de la cuenta.
- **Instalación y administración:** siguen accesibles en el pie de Inicio.

## Cuentas: bloqueo que requiere permiso

El documento del usuario exige parar si una cuenta de Protege acabaría visible en Latido. La auditoría encontró:

1. `public.handle_new_user`, en `supabase/schema.sql` y su variante de perfiles, inserta un perfil para toda alta de `auth.users`, sin excluir `registro_origen = 'protege'`.
2. `public.profile_public` expone perfiles a visitantes/autenticados.
3. `supabase/admin_dashboard_read_policies.sql` contiene un relleno de perfiles para todas las cuentas sin perfil; también necesitaría respetar el aislamiento.
4. El puente actual admite Suizamente, no Protege. No basta con añadir un botón o reutilizar su URL.

Por eso no se ha ejecutado `signUp` ni OAuth de Google/Latido desde esta interfaz. Registro, confirmación y recuperación pueden recorrerse como demostración identificada; no envían correos ni crean identidades. No se ha dado por probado un aislamiento que no existe.

Se preguntó en el chat si se autorizaba preparar y probar **solo localmente** el aislamiento y el puente, sin aplicar cambios en producción. No llegó una autorización explícita. Queda pendiente:

- Aislar las altas de Protege, incluidos trigger, relleno de perfiles y flujos de perfil/correos que correspondan; verificar con pruebas que no aparecen en Latido.
- Integrar el registro con `registro_origen: 'protege'`, confirmación y recuperación reales tras aislarlo.
- Ampliar el puente y sus orígenes con intercambio de sesión seguro y permiso explícito. No se ha tocado el Auth compartido.
- Revisar redirecciones, proveedores y duraciones de enlaces en Supabase; no se afirma que 24 h/1 h estén configuradas.
- Conectar/desconectar métodos sin quitar el último. La cuenta muestra los métodos realmente conectados, pero no ofrece operaciones sin infraestructura lista.
- Eliminar la cuenta: requiere una operación de servidor que no existe en el alcance actual. El botón se omite, como pidió el usuario; no se creó una RPC.

La pantalla de permiso ConLatido y el impacto con datos reales no tienen simulaciones que finjan estar operativas. El informe visual señala estas limitaciones. Antes del lanzamiento siguen pendientes staging y revisión jurídica/idiomática y de enlaces oficiales.

## Limpieza local

Los dos archivos ajenos a Protege se copiaron, verificando sus hashes, a:
`C:\Users\jose1\.codex\backups\latido\protege-limpieza-20261209\`.

Son `probar-prototipo-momentos.mjs` y `alemania_premium_without_billing.sql`. No se publica su contenido. Las capturas/PDF se pueden regenerar y permanecen ignorados por Git en `output/protege/`.
