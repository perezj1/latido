# Latido Protege · diseño claro

Implementación en la rama `protege` del diseño de `apps/protege/DISENO.md` y
`apps/protege/disenos/protege.html`, actualizado el 9 de diciembre de 2026.
El usuario autorizó guardar y subir esta versión exclusivamente a `protege`.
No se han aplicado migraciones remotas, creado usuarios de producción, cambiado
Auth compartido, proveedores, puentes, DNS ni desplegado el dominio.

**Pendiente de autorización:** las cuentas propias no pueden activarse todavía.
El trigger actual crea un perfil de Latido para cualquier alta. Las nuevas altas,
Google y el puente Latido permanecen bloqueados; la interfaz se puede recorrer
con una cuenta ficticia en desarrollo. El acceso por contraseña para cuentas
existentes se conserva. Detalle y cambios necesarios en
[DISENO-IMPLEMENTACION.md](../apps/protege/DISENO-IMPLEMENTACION.md).

## Ejecutar y compilar

Desde la raíz, con Node 22.14 o posterior:

```powershell
npm ci
npm run dev:protege
# http://localhost:8080
npm run typecheck:protege
npm run build:protege
npm run preview:protege -- --port 8081
```

El desarrollo inicia en `?demo=1`, con identificación visible y estadísticas
sintéticas. La cuenta ficticia solo existe en desarrollo. Aportaciones, edición
y borrado de la demo permanecen en memoria. `?live=1` permite probar un backend
local/staging configurado, después de aplicar sus migraciones. No se ha aplicado
ninguna a Supabase remoto.

El generador privado funciona sin cuenta. Retroceder o navegar entre herramientas
conserva sus datos mientras la aplicación siga abierta. Recargar, cerrar o pulsar
**Borrar sesión** elimina el expediente de la memoria de la aplicación. Los PDF
descargados permanecen bajo control del usuario.

## Arquitectura y archivos

React/TypeScript estricto/Vite en `apps/protege`. Se reutilizan el cliente
Supabase, `AuthProvider` y almacenamiento Auth. El sistema visual usa Inter para
texto, Poppins para títulos y los recursos de color del diseño.
Se revisó la referencia de Suizamente y su puente, sin cambiar sus orígenes ni
compartir automáticamente sesiones. Las mismas credenciales funcionan en ambos
dominios, con sesiones independientes. No se pasan tokens por URL.

| Archivos                                                         | Función                                                                 |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `main.tsx`, `App.tsx`, `ui.tsx`, `design.tsx`, `design.css`      | Entrada, marco, rutas, portada, componentes, SEO y páginas informativas |
| `Access.tsx`                                                     | Acceso, validación visual y demostración; altas reales bloqueadas       |
| `domain.ts`, `content.ts`                                        | Tipos, enumeraciones, validación, reglas, fuentes y catálogo inicial    |
| `state.tsx`, `auth.ts`                                           | Estado temporal, RPC y frontera tipada con Auth de Latido               |
| `Prevention.tsx`                                                 | Antes de pagar, Verifica y Radar                                        |
| `Contributions.tsx`                                              | Aportación estructurada, cuenta, edición y retirada                     |
| `Generator.tsx`, `documents.ts`                                  | Asistente privado, hechos ES/DE, PDF e impresión                        |
| `AdminPanel.tsx`, `admin.css`                                    | Catálogos, organismos, plantillas, umbrales y métricas                  |
| `style.css`, `design.css`                                        | Base, tokens, componentes, responsive e impresión; `v2.css` se retiró   |
| `vite.config.js`, `tsconfig.json`, `package.json`, `vercel.json` | Build/hosting independientes                                            |
| `assets/`                                                        | Noto Sans local y licencia OFL                                          |
| `public/protege/` en la raíz                                     | Iconos, manifest, worker, ayuda offline, robots y sitemap               |
| `supabase/protege.sql`, `protege_content.sql`                    | Esquema, RPC, permisos y semillas                                       |
| `scripts/generate-protege-content.mjs`                           | Generación reproducible del catálogo SQL                                |
| `scripts/test-protege*.mjs`                                      | Pruebas de lógica, SQL, PDF, navegador y PWA                            |

Latido incorpora la entrada de administración y la entrada al build general. Su
routing Vercel se conserva: el futuro proyecto independiente usa el vercel.json
de Protege. No se cambia la implementación compartida de Auth ni de Suizamente.
Se añadieron pdf-lib/fontkit y herramientas TypeScript. El lock contiene parches
compatibles de seguridad para las vulnerabilidades detectadas por npm.

## Herramientas

**Antes de pagar:** tres pasos (oferta, solicitudes y comprobaciones), seis servicios; preguntas adaptadas, «Sí», «No», «No lo sé» y
«No procede» donde corresponde. Reglas con categorías, activación, nivel de
atención, explicación, recomendación, fuente, fecha y estado. Separación entre
señales y comprobaciones pendientes. Sin IA, probabilidades ni certificados. Las
respuestas se procesan localmente; solo características no identificativas pasan
a Verifica/Radar.

**Verifica:** las seis categorías se eligen en `/comprobar`;
`/verifica?tipo=<id>` abre directamente sus comprobaciones. Conserva los estados
pendiente/comprobada por el usuario/no aplicable (este último en Otras opciones).
`/verifica/preguntas` genera el mensaje con chips y copia fija abajo. Mensaje dinámico para los puntos pendientes. El usuario abre las
fuentes y envía el mensaje personalmente. Progreso solo en memoria.

**Experiencia:** tres pasos de preguntas y revisión final, sin texto libre ni archivos. Servicio, canal,
rango, moneda, pago, resultado, devolución y señales. La devolución es
independiente del resultado y no puede declararse dinero recuperado sin pago.
Cuenta con email confirmado, verificación de bloqueo y confirmación personal
obligatorias. Las aportaciones quedan vinculadas internamente a la cuenta.
El titular puede editarlas o eliminarlas; no hay muro, fichas ni identidades
públicas. No existen campos de empresas, personas, teléfonos, IBAN o documentos.

**Radar:** solo grupos fijos de servicio, moneda, tramo amplio, canal agrupado y
perfil de condiciones. Cada aportación pertenece a una sola combinación. No se
aceptan filtros libres o comodines que superpongan grupos. Umbral inicial 10,
ocultación de recuentos de 1 a 4, supresión complementaria, redondeo inicial de 5
y muestra en intervalos de 10. Los parámetros de privacidad son administrables.
La muestra voluntaria no es representativa de todos los intermediarios y no
calcula probabilidades de fraude.

Las publicaciones estadísticas son snapshots: no cambian con cada alta, edición
o baja. Se recalculan por administración como máximo una vez cada 24 horas.
Las consultas repetidas devuelven la misma publicación. Cambiar la protección
invalida los snapshots y mantiene el intervalo de republicación. Estas medidas
reducen inferencias, pero no garantizan anonimización absoluta ni constituyen
privacidad diferencial.

**Ya he pagado:** sección `/ya-he-pagado`, ayuda urgente
`/ya-he-pagado/banco`, ocho pasos en `/ya-he-pagado/pasos` y final voluntario
`/ya-he-pagado/fin`. Los pasos son qué pasó, tus datos, quién te cobró, el pago,
después del pago, pruebas, documentos y dónde acudir. La vista previa abre desde
la lista de documentos. ES y DE aparecen juntos en escritorio. Todo en memoria, sin login obligatorio ni subidas. Los céntimos
se calculan como enteros; abonado, recuperado y pendiente se separan por moneda.

Siete documentos ES/DE: relación de hechos, incidente digital, solicitud de
aclaración/cumplimiento/devolución, banco, autoridad laboral, índice y expediente
completo. Los idiomas comparten las mismas variables estructuradas. El texto
libre español se conserva como original sin traducir; la versión manual alemana
es opcional. Francés/italiano están preparados para ampliación, no implementados.

PDF A4 local con pdf-lib, fontkit y Noto Sans, márgenes, páginas, caracteres
españoles/alemanes, fecha/firma e identificación discreta. Sin logotipos oficiales.
Vista previa, descarga ES/DE, impresión, copia y preparación del texto de correo.
No se presenta una denuncia, envía un correo ni garantiza recuperar dinero.

Pruebas locales: PDF/JPG/PNG/WebP/TXT, hasta 20 archivos, 10 MB por archivo y 50 MB
en total. No se ejecutan ni se muestran como HTML. Índice numerado para todos;
unión opcional de PDF/JPG/PNG. WebP/TXT se conservan aparte. Las copias unidas
eliminan anotaciones y acciones activas; los originales no se modifican. Máximo
100 páginas por anexo PDF y 200 en total. Los PDF cifrados o incompatibles pueden
conservarse aparte junto al índice.

Tras los documentos, compartir una estadística es voluntario. Se elige una
moneda y se revisan exclusivamente los campos permitidos antes de confirmar.
Nunca se transfieren nombres, referencias, relatos, archivos o fechas exactas.

## Migraciones, RLS y límites

Aplicar únicamente en Supabase local/staging, en este orden:

1. `supabase/protege.sql`.
2. `supabase/protege_content.sql`.

Transaccionales e idempotentes. Dependen de auth.users, profiles.banned y
`is_business_promotion_admin()`. No crean buckets ni tablas de expedientes,
pruebas personales, pagos exactos o identificadores de terceros. Si se detecta
el piloto anterior `protege_reports`, la instalación se detiene: su retirada
debe revisarse expresamente. No se eliminan datos antiguos automáticamente.

RLS en todas las tablas, sin escritura directa concedida a usuarios. El titular
solo puede leer columnas autorizadas de sus filas. Los administradores tampoco
reciben filas ajenas. Las RPC verifican auth.uid() y no aceptan user_id del
cliente. Editar o eliminar un ID ajeno falla. Validación de claves, tipos,
enumeraciones y consistencia en frontend y PostgreSQL.

Cinco altas por cuenta/día mediante un contador independiente de las filas;
borrar y recrear no reinicia la cuota. Diez operaciones de aportación/minuto y
bloqueo transaccional por cuenta. Huella normalizada para detectar duplicados
recientes; se puede confirmar otro caso distinto manteniendo las cuotas.

Radar: 30 consultas/minuto por cuenta o techo anónimo compartido y 120 globales.
Los contadores no guardan IP, filtros ni documentos. Expiran a las dos horas;
los diarios a los dos días. El techo anónimo compartido reduce disponibilidad en
caso de abuso: evaluar límites adicionales en el edge antes de abrir tráfico
público significativo. El backend nunca entrega filas individuales de Radar.

RPC administrativas verificadas en servidor, sin privilegios asignables desde
el cliente. Catálogos con validación de claves, tipos, listas, referencias,
fuentes HTTPS y versiones. Historial de versiones de plantillas y auditoría de
acciones sin expedientes personales.

## Administrar contenidos

Panel `/admin` y entrada Latido `/admin?section=protege`. Preguntas, reglas,
categorías, señales, comprobaciones, fuentes/fechas, organismos, reglas de
orientación, plantillas, umbrales y métricas agregadas. No hay empresas
denunciadas ni puntuaciones de culpabilidad.

Para añadir un organismo, partir de un registro existente, asignar ID nuevo,
fuente contrastada, país/cantón, idioma, canal y fecha. Añadir la relación en
«Orientación de destinatarios». Las listas vacías significan ámbito general;
las reglas pueden limitar residencia, servicio, incidente, cantón e idioma.
La competencia siempre debe confirmarse. No asumir que un email admite denuncia.

Para actualizar una plantilla, editar los textos ES/DE y aumentar `version`.
La redacción común de hechos está en documents.ts y tiene pruebas equivalentes.
Añadir nuevos servicios/señales requiere también ampliar el esquema cerrado.
Para actualizar semillas desde content.ts: `npm run protege:content`. No se
sobrescriben revisiones ya realizadas en el entorno de destino.

## Fuentes y revisión jurídica

Se consultaron Zefix, SECO, ch.ch, SEM, EURES, OFCS/BACS e INCIBE. URLs y fechas
están en el catálogo. El directorio consular español se localizó en resultados
oficiales, pero falló su apertura directa en la herramienta: se indica su
revalidación pendiente antes del lanzamiento. No se inventan emails o teléfonos.
Se usan directorios cantonales generales; no se afirma haber comprobado cada
oficina de los 26 cantones. Para el banco se usa el canal conocido de la entidad.

Antes de lanzar: revisión jurídica de plantillas ES/DE, adecuación a cada
destinatario, condiciones/privacidad, responsable, conservación, derechos,
consentimiento y riesgos de inferencia. Confirmar otra vez enlaces y canales.
No se afirma riesgo jurídico cero ni exclusión total de responsabilidad.

## Vercel y dominio futuro

| Ajuste                                    | Valor                                         |
| ----------------------------------------- | --------------------------------------------- |
| Proyecto                                  | `latido-protege`                              |
| Root Directory                            | `apps/protege`                                |
| Node                                      | `22.x`                                        |
| Install Command                           | `npm --prefix ../.. ci`                       |
| Build Command                             | `npm run build`                               |
| Output Directory                          | `dist`                                        |
| Incluir archivos fuera del Root Directory | Activado, para dependencias y src compartidos |
| Variables públicas                        | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Nunca poner claves service role en VITE\_\*. En local se reutiliza .env.local de la
raíz. La configuración de redirecciones se revisará únicamente tras autorizar el
aislamiento de cuentas y el puente. No se ha ampliado ninguna allowlist.

Solo tras autorización: crear el proyecto, comprobar staging, asociar
protege.latido.ch y aplicar el DNS que indique Vercel. No tocar el dominio ni el
worker de Latido/Suizamente. Estos pasos no se han ejecutado.

Manifest, iconos y worker independientes; CSP, Referrer-Policy, noindex/no-store
para páginas privadas y sitemap sin formularios. El worker solo cachea recursos
estáticos y ayuda offline, nunca Supabase, expedientes ni documentos. PDF y
fuentes de documentos se cargan bajo demanda. Salida independiente:
`apps/protege/dist/index.html`; el build compartido de Latido también compila.

## Navegación y diseño

En móvil hay cuatro pestañas: Inicio, Comprobar, Radar y Ya pagué. Solo aparecen
en las secciones y sus páginas permitidas. Acceso, cuenta, Preguntas y asistentes
no las muestran. Desde 768 px las sustituye la cabecera de escritorio. El pie
largo y la instalación están en Inicio; no hay menú de hamburguesa.

Las páginas llevan Atrás; los pasos, Atrás y X arriba y un único botón fijo abajo.
La X vuelve a la sección correspondiente y confirma la salida del expediente si
contiene datos escritos. Salir conserva la memoria mientras la app siga abierta;
recargar o Borrar sesión la elimina. Campos adicionales conservados, diferencias
necesarias con la maqueta y autorización pendiente se detallan en
[DISENO-IMPLEMENTACION.md](../apps/protege/DISENO-IMPLEMENTACION.md).

## Validación de esta versión

- `npm run typecheck:protege`.
- `npm run test:protege`: reglas, esquema cerrado, aritmética por moneda,
  14 PDF bilingües y uno largo, anexos, RLS, duplicados, cuotas y Radar protegido.
- `npm run test:protege:browser`: navegación, tres resultados de riesgo,
  comprobaciones/mensaje, Radar, aportaciones y edición/borrado, ocho pasos,
  descarga ES/DE, impresión, XSS, transferencia permitida y ausencia del marcador
  privado en red, URL, localStorage y sessionStorage. Registro y recuperación
  solo simulados; verifica que las altas reales y OAuth no se ejecutan.
- `npm run test:protege:pwa`: manifest, iconos, worker independiente, scope,
  instalación en Chromium y ayuda offline.
- `npm run build:protege` y `npm run build` (incluye prerender de Latido).
- `python scripts/check-protege-pdfs.py`: 18 PDF sintéticos, 25 páginas A4,
  texto y límites válidos, incluida la impresión desde la nueva interfaz.
- `node scripts/capture-protege-design.mjs`: 180 comparaciones de pantallas,
  a 390×844, 375×667, 768×844 y 1280×900; una h1 y sin desbordamientos laterales.
  Ver `output/protege/diseno-claro/index.html`. La demo conserva su banner;
  los textos de los PDF y las opciones adicionales no se sustituyen por ejemplos
  del diseño. ConLatido no se simula como conexión real.

Los builds conservan el aviso informativo de tamaño de los paquetes PDF/fontkit.
Los resultados y capturas son locales e ignorados por Git. No se afirma una
certificación WCAG ni una validación de proveedores Auth en producción. Antes
del lanzamiento siguen pendientes staging, revisión jurídica/idiomática y la
revalidación de enlaces oficiales mencionada arriba.
