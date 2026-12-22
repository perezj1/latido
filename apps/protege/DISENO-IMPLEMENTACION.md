# App sencilla y avisos · 22 de diciembre de 2026

Entrega sobre `protege`, autorizada para commit, push y despliegue el 22.12.2026 después de las comprobaciones locales. No se ha ejecutado ninguna migración en Supabase: sigue vigente la instrucción de dejarlas preparadas para aplicación manual. Se leyó la especificación completa, el prompt adjunto del rediseño y los tableros nuevos. Los cambios de referencia proporcionados por el usuario en `DISENO.md` y `disenos/protege.html` se incluyen en la entrega; la implementación no los modifica.

## Cambios

- `/` pregunta siempre qué ofrecen; la landing está en `/como-funciona`. Tres pestañas y redirecciones de las rutas anteriores, conservando parámetros. Se actualizaron desarrollo, preview, cabeceras privadas, canonical, sitemap, manifiesto y caché PWA v4.
- Comprobar hace entre 5 y 7 preguntas positivas y convierte las respuestas a los valores internos del catálogo. Una respuesta avanza; Atrás del navegador conserva lo elegido y el foco pasa al título. Las preguntas retiradas no generan señales ni pendientes.
- Cualquier señal detectada es roja; el anticipo por sí solo también, incluso con un catálogo remoto que aún diga `atencion`. El nivel local y la semilla generada son `alta`. Naranja se reserva a pendientes sin señales.
- Nuevo lema en Inicio, landing, títulos, metadatos, manifiesto e imagen social PNG (fuente SVG incluida, con el escudo suministrado).
- Aviso completo siempre visible en los tres resultados y en la landing; corto en Inicio y Casos; frase nueva en el pie y primer punto de Condiciones.
- Casos consulta solo el tipo. Si falta la migración, muestra «Aún hay pocos casos». La frase y barra usan exclusivamente los tres recuentos redondeados; con un componente oculto o ausente no se deducen totales. No se copian cifras del tablero.
- Contar mi caso mantiene el formato cerrado y la RPC existente, el consentimiento, la edición/borrado, el límite y la confirmación de caso distinto. Se omiten las preguntas de pago/devolución cuando corresponde.
- Ya he pagado pide los datos en seis pantallas. Las plantillas y `documents.ts` se mantienen. Archivos y datos siguen exclusivamente en memoria; se conservan descarga ES/DE, impresión, copia, correo voluntario, confirmación al salir y borrado de sesión. Detalles adicionales son opcionales.
- Dónde denunciar resuelve los destinos con las reglas del catálogo y el cantón elegido. Se prioriza el organismo específico del cantón; si aún no está en el catálogo, se usa el directorio oficial general, sin inventar contactos.
- Se reutiliza el acceso existente con Google, Latido y correo. Los retornos nuevos se traducen a los alias admitidos por el backend actual, sin cambiar proveedores. Latido sigue usando sus credenciales existentes; el puente SSO y la gestión administrativa de identidades no se amplían en esta revisión.

## Aplicación manual en la base existente

Abrir el SQL Editor del proyecto de Supabase usado por Protege. Ejecutar cada archivo completo, por separado:

1. `supabase/protege_advance_alert.sql`: eleva a `alta` la regla existente de anticipo y comprueba que existe. La semilla `protege_content.sql` usa `ON CONFLICT DO NOTHING`, por lo que repetirla no sustituye la regla actual.
2. `supabase/protege_cases.sql`: retira las particiones anteriores y sustituye ambas publicaciones (manual y programada) y la consulta por grupos de tipo. El endpoint viejo deja de exponer las particiones antiguas. Mantiene los umbrales, la supresión complementaria, el redondeo, los permisos, el límite de peticiones y la fecha de la última publicación.

No hay que volver a ejecutar `protege.sql` ni `protege_operations.sql` sobre esta migración. En una instalación nueva, `protege_cases.sql` se aplica al final, después del esquema, catálogo, Auth y operaciones.

La actualización no fuerza una publicación inmediata ni reinicia el intervalo de 24 horas. El trabajo existente `protege-statistics` publicará cuando corresponda; un administrador puede usar la publicación manual una vez transcurrido el intervalo. Hasta entonces Casos puede seguir mostrando el estado sin muestra suficiente.

Comprobación posterior en SQL:

```sql
SELECT id, data->>'level' AS level FROM public.protege_risk_rules WHERE id='advance';
SELECT cohort FROM public.protege_radar_snapshots;
SELECT last_published_at FROM public.protege_settings;
```

La regla debe ser `alta`. Los grupos, cuando existan, empiezan por `service:`. No deben coexistir las claves antiguas por moneda/importe/canal/perfil. La función programada sigue sin permisos para las API públicas.

## Validación y capturas

Los tests incluyen anticipo solo rojo, catálogo remoto antiguo, conversión de preguntas y exclusión de las retiradas; avisos visibles en los tres resultados; Casos sin migración y con celdas ocultas; ambos caminos de contribución; documentos y privacidad de red/almacenamiento/XSS en 390, 768 y 1280. Los dos SQL se ensayan únicamente en PGlite local.

Capturas y comparación: `output/protege/sencilla/index.html`. Generar con `npm run test:protege:browser` y `node scripts/capture-protege-design.mjs`. Los scripts de captura de Cercano se retiraron porque apuntaban a rutas y tableros sustituidos.

Pasan `typecheck:protege`, `build:protege`, `test:protege`, `test:protege:browser`, `test:protege:landing`, `test:protege:auth`, `test:protege:access` y `test:protege:pwa` (esta última sobre la build). La comparación incluye 33 pares de capturas a 390, 768 y 1280 px. Diferencias deliberadas: los documentos muestran las plantillas reales conservadas y los campos declarados, no el ejemplo de texto del tablero; Casos usa cifras agregadas calculadas, no las cifras ilustrativas; Mi cuenta refleja los proveedores reales disponibles.

Pendiente manual: aplicar los dos SQL, volver a revisar los canales oficiales de cada cantón y los textos alemanes antes de una nueva publicación. Las cifras del prototipo y el supuesto estado de conexión de proveedores no se presentan como datos reales. La revisión visual no modifica los perfiles existentes ni crea funciones de conexión/borrado de identidad que el backend aún no ofrece.

---

# Entrega de la rama protege · 10 de diciembre de 2026

A petición del usuario, se reúnen en un commit y push de `protege` los cambios pendientes de producción, acceso, fuentes públicas, estilo Cercano y favicon. El diseño está publicado en https://protege.latido.ch; el despliegue del proyecto independiente se realiza mediante CLI desde esta rama. No se integra ni modifica `main`, que pertenece al sitio principal de Latido. Los apartados siguientes conservan el historial de cada entrega.

---

# Estilo Cercano · 10 de diciembre de 2026

Aplicado encima de los cambios pendientes en la rama `protege`, sin nuevo commit ni push. Esta revisión visual y el favicon se desplegaron posteriormente el 10 de diciembre en https://protege.latido.ch, tras la solicitud de ver el diseño en producción. Despliegue Vercel: `dpl_5MmEmULD8Zdp3tKUwBWhTqYNNj5g`. Se verificaron el selector, el fondo, la navegación flotante, los dos favicons originales, el recorrido de acceso con backend simulado y la PWA en el dominio definitivo. Vista local: http://localhost:8080.

Se revisaron las secciones 2–6 de `DISENO.md` y las pantallas del HTML mediante `?solo=Nombre`. El sistema compartido usa fondo #F3F6FB, separadores #EDF1F7, sombras `--shadow` y `--shadow-blue`, cuatro tintas suaves y los radios nuevos. Tarjetas, opciones, segmentados, chips, filas, controles de acceso, documentos en pantalla, pantalla sin conexión y asistentes comparten el estilo; se conservan los bordes funcionales de los campos, las marcas de selección, el foco y los documentos impresos.

Las cabeceras de sección ya no llevan banda ni borde. La navegación móvil flota a 16 px de los lados y 20 px del borde inferior, con altura 68, texto permanente y pestaña activa azul. Los asistentes tienen botones redondos de 44, título centrado, progreso por tramos de 6 y pie con degradado. El contenido deja espacio para la navegación fija. Los radios de selección conservan su funcionamiento con ratón, teclado y pantalla táctil.

Cambios de estructura:
- Inicio: saludo, tarjeta azul con botón al paso 1 y banda abajo, los cuatro accesos originales al paso 2 (Otra cosa al paso 1), ayuda tras pagar, herramientas y experiencias. En escritorio los accesos están a la derecha de la tarjeta y las tres secciones debajo, como en la referencia.
- Entrar: selector accesible Entrar / Crear cuenta con flechas, Home y End; tres métodos de acceso en ambos modos y Seguir sin cuenta. `/crear-cuenta` elige el modo; `/crear-cuenta/correo` conserva el formulario de registro. Se mantienen retorno al recorrido, consentimiento, confirmación, recuperación y Google.
- Resultado: bloque de estado con círculo blanco, recuentos derivados de las respuestas, señales en tarjetas y tres acciones en fila. Se mantienen explicaciones, fuentes y comprobaciones desplegables.
- Ya pagué: aviso del banco, lista de tres pasos unidos y tarjeta Sin cuenta.
- Landing: el teléfono completo y las dos tarjetas flotantes se escalan juntos con `zoom`; no se recorta ni se ocultan en móvil. Comprobado sin desbordamiento de 320 a 1280 px.

Capturas pedidas y comparaciones: `output/protege/cercano/index.html`, generadas por `scripts/capture-protege-cercano.mjs`. Incluyen Inicio, Entrar, EntrarCrear, Antes2, AntesFin, AntesSinSenales, Radar2, PagueInicio y LandingMovil a 390; Entrar y sus dos modos e InicioEscritorio a 1280. Se ocultan solo el aviso y el botón de demostración en estas capturas para comparar espacios, sin cuentas ni envíos reales. La galería completa de asistentes y estados está en `output/protege/cercano-completo/index.html`.

Diferencias de contenido que se conservan deliberadamente:
- Radar presenta grupos amplios, intervalos y recuentos aproximados/protegidos; no se sustituyen por las cifras exactas ilustrativas del prototipo. Su primer bloque mantiene «Qué les pasó» y las barras existentes.
- Antes de pagar conserva las explicaciones/fuentes del catálogo y el bloque de patrones documentados añadido en la preparación de producción; por eso la pantalla es más larga que el tablero estático.
- Inicio enseña la invitación si no hay experiencias y datos reales si las hay; no inventa el estado «Ya cuenta en Radar» de la referencia.
- El acceso con Latido sigue utilizando sus credenciales existentes. El puente SSO del sitio principal no se ha modificado; esta revisión es visual.

Validación: build de Protege, pruebas de lógica/SQL/PDF, aislamiento Auth, recorridos de navegador, landing/sesión, acceso y PWA local. Los tests se actualizaron para el selector, sus textos, los nuevos accesos de Inicio y la caché v3 de la pantalla sin conexión. Sin cambios de esquema, reglas, datos, proveedor OAuth ni plantillas PDF en esta revisión.

---

# Preparación de producción · 10 de diciembre de 2026

Protege está publicado en https://protege.latido.ch. DNS y certificado HTTPS comprobados. El proyecto Vercel independiente usa `apps/protege`; el backend y SMTP pertenecen a la infraestructura existente de Latido. El detalle operativo y los comandos actuales están en [docs/PROTEGE.md](../../docs/PROTEGE.md).

Se conectaron los patrones públicos a `/patrones`, al resultado de Antes de pagar y al estado sin muestra suficiente de Radar. Las fuentes públicas y las cifras nacionales permanecen separadas de las experiencias propias.

La pantalla de acceso ofrece correo/contraseña, Google, cuenta existente de Latido y registro; mantiene el enlace por correo como alternativa y añade recuperación. Google reutiliza el proveedor y callback de Suizamente, sin cambios en Google Cloud. La opción Latido solicita sus credenciales existentes; el puente SSO del sitio principal no se ha ampliado.

El aislamiento usa metadatos inmutables de servidor y una guarda contra perfiles públicos y rellenos posteriores. Para nuevas altas Google, un trigger diferido reconoce el flujo PKCE exacto y retira el perfil automático dentro de la misma transacción antes del COMMIT. Las altas ordinarias y las cuentas ya existentes mantienen sus perfiles. Las pruebas incluyen registro, contraseña, recuperación, acceso Latido y aceptación por Google del callback ya registrado.

Se aplicaron esquema, catálogo, guardas y publicación automática con intervalo mínimo de 24 horas. La primera comprobación SQL instaló el esquema por un COMMIT interno; se detectó, verificó y completó la instalación antes de abrir el acceso. No había datos previos de Protege.

Builds y pruebas locales correctas, además de pruebas reales de aislamiento, SMTP, acceso, aportación y retirada en el dominio definitivo. No se enviaron correos de prueba a terceros; las identidades y aportaciones temporales se eliminaron. La preparación permanece sin nuevo commit ni push en el worktree `latido-protege`.

---

## Historial de implementación anterior al lanzamiento

Los apartados siguientes describen las entregas anteriores y sus bloqueos en aquel momento. Para el estado actual, consultar el documento operativo enlazado arriba.

﻿# Protege: landing pública e inicio con sesión

Fecha: 9 de diciembre de 2026. Rama: `protege`.
Referencia: `DISENO.md` y `disenos/protege.html`, versión clara suministrada por el usuario.
La actualización parte de `7eb0b42`. El 10 de diciembre se autorizó reunir los cambios pendientes en un commit y subirlos a `protege`. No se han aplicado migraciones remotas ni cambios de Auth.

## Actualización: escudo sobre fondos oscuros

`Brand` usa el recurso suministrado `disenos/logo-protege-oscuro.svg` cuando recibe `light`, conservando `logo-protege.svg` sobre fondos claros. El SVG se incorpora tal cual: borde exterior y centro blancos, sin redibujar ni cambiar textos o tamaños. Actualmente solo el pie de la landing usa esta variante. La imagen para redes tiene fondo blanco; la página sin conexión no muestra escudo, por lo que ambas se conservan.

## Actualización: nombre y acceso directo desde Inicio

El producto se presenta como **Protege de latido.ch**, con **Protege** como nombre corto. El componente `Brand` conserva el escudo y usa dos líneas: Poppins 700 tinta a 0,6 × el escudo e Inter 600 azul a 0,33 ×, con mínimo 10,5 px y sin salto. En el pie oscuro usa blanco y #C7D5FF. Se comprobaron las proporciones en móvil (34 / 20,4 / 11,22 px) y escritorio (40 / 24 / 13,2 px).

Se actualizaron los textos visibles, títulos de pestaña, metadatos de compartir, etiquetas accesibles, nombre del manifest y etiquetas de administración en Latido. El dominio, las rutas, los identificadores, paquetes, tablas, RPC, escudo y colores permanecen iguales. La landing conserva su contenido y recorrido; solo cambia la marca.

Inicio con sesión tiene el bloque azul de «¿Te han hecho una oferta?». Los enlaces nativos de Trabajo, Vivienda y Trabajo y vivienda llevan a `/antes-de-pagar?oferta=empleo`, `vivienda` y `combinado`: inician el paso 2 y seleccionan la respuesta equivalente. Atrás lleva al paso 1 con esa respuesta marcada. Se validan los valores y la categoría activa del catálogo; un valor desconocido no salta el primer paso. Otra cosa abre el paso 1 completo. La URL permite abrir en otra pestaña y recargar el acceso directo.

Las opciones tienen 58 px de alto en móvil y 64 px desde tablet/escritorio; se comprobó el contenido a 320, 390, 768 y 1280 px. El bloque usa radios de 22/24 px, una h1, foco visible y nota de privacidad. Debajo quedan Ya he pagado, Más herramientas y Tus experiencias. En escritorio se reparten en las dos columnas del diseño y el pie dice «Protege de latido.ch · © 2026», con el dominio enlazado.

En los documentos, la vista previa y el PDF descargable usan los pies exactos solicitados en español y alemán; el paginado lleva `Protege | 1 / N | vX` y el productor `Protege (latido.ch), generación local`. Las plantillas de hechos, reglas, importes, anexos y cuotas no se cambian. Se verificaron 18 PDF / 25 páginas: texto, paginado, productor y límites A4, con renderizado para revisión.

Pruebas: TypeScript, lógica/SQL/PDF, navegador de herramientas, prueba de landing/sesión ampliada con las cuatro entradas y Atrás, instalación/offline de PWA y ambos builds. `scripts/check-protege-pdfs.py` comprueba también el nombre y los pies en los PDF generados. Las comparaciones de landing/inicio se regeneraron en `output/protege/landing/`; los detalles de la nueva cabecera están en `output/protege/nombre-inicio/`.

Los textos locales de acceso y avisos están revisados. No hay plantillas de correo de acceso con el nombre anterior en el repositorio. No se ha consultado ni modificado la configuración remota de correos de Supabase; su comprobación sigue pendiente junto al aislamiento de cuentas ya documentado. No se aplican migraciones ni se cambia el Auth compartido.

Esta actualización y la landing anterior se reúnen sobre `7eb0b42`, según la autorización del 10 de diciembre.

## Actualización: landing e inicio

- Sin sesión, `/` muestra `Landing.tsx` y `landing.css`: página fluida con cabecera sticky, héroe, señales, pasos, herramientas, ayuda tras el pago, privacidad, impacto, FAQ y pie. Sin cabecera de app ni pestañas.
- Con sesión, `/` muestra la cabecera «¿Te han hecho una oferta?», Ya he pagado, dos herramientas y la última experiencia propia o la invitación. El móvil conserva las pestañas; el escritorio, cabecera y pie corto.
- Mientras Auth comprueba la sesión se muestra solo el esqueleto. No se cambia `src/hooks/useAuth.jsx`. La prueba usa una renovación de sesión retrasada y comprueba que la landing nunca aparece, tampoco al recargar con sesión.
- `useOwnExperiences` comparte la lectura de `protege_my_experiences` entre Mi cuenta e Inicio. No se crea una RPC. Solo usa filas propias y descarta las estadísticas sintéticas de la demo. La más reciente se ordena por `created_at`.
- Entrar desde la landing vuelve a `/`; cerrar sesión también. Se evita que la redirección de Mi cuenta envíe al acceso durante la salida. Las herramientas mantienen sus rutas y funcionan sin registro.
- Ajustes de Mi cuenta reúne Privacidad, Condiciones, Contacto e instalación; Administración solo aparece para administración. La landing ofrece instalar cuando recibe `beforeinstallprompt`.
- Las ilustraciones del móvil y los papeles son HTML/CSS y están ocultas a lectores de pantalla. No usan capturas ni imágenes pesadas. Los SVG son los recursos del diseño.
- Título, descripción, Open Graph y Twitter están en `index.html`. `og-protege.png` exporta el logo multicolor; no se han cambiado los iconos, manifest o worker de la PWA. Vite sirve robots/sitemap en desarrollo y preview igual que el rewrite existente de Vercel.
- No se ha añadido SSR ni prerender. El comando de build de Latido mantiene su postbuild preexistente.

### Privacidad y textos que necesitan un matiz

Los seis compromisos se contrastaron con el código. Radar solo es anónimo en su publicación: la aportación está vinculada internamente a la cuenta. La landing lo aclara junto a los compromisos y enlaza la política. El expediente no se envía al servidor; los tests conservan la comprobación del marcador privado en red y almacenamiento.

No se utiliza «Ya cuenta en Radar» en la última experiencia: los snapshots no cambian al enviar una aportación. Se muestra solo su fecha de envío real. No se afirma que una verificación decorativa sea una consulta efectuada por Protege. El móvil ilustrado no contiene empresas, ofertas ni resultados de personas reales.

El impacto muestra «Aún reunimos experiencias». No hay una fuente pública existente para cifras de impacto, y no se usa una RPC administrativa ni se inventan cifras. El umbral en privacidad y FAQ procede de `catalog.settings.min_samples`, comprobado con un catálogo de prueba distinto del valor inicial.

El acceso real sigue con el bloqueo anterior de altas y OAuth; esta tarea no lo modifica ni crea cuentas de producción. Sigue pendiente autorizar el aislamiento descrito más abajo. El texto de «Sin tu nombre» describe los campos de Protege; no afirma que las cuentas existentes de Latido hayan dejado de tener perfil.

### Pruebas de esta actualización

- TypeScript, `test:protege`, navegador de todas las herramientas, `test:protege:landing`, PWA y builds independiente/Latido.
- La landing se muestra con el catálogo retenido por la prueba: no espera a su respuesta.
- Landings a 1280, 768, 390 y 320 px, sin scroll horizontal. Inicio con y sin experiencias a 390 y 1280 px. Ocho pares en `output/protege/landing/comparaciones.html` y `*-comparacion.png`.
- Sesión/catálogo/filas propias simulados con todas las llamadas interceptadas: no se usaron credenciales ni usuarios reales. Se comprueba renovación pendiente, recarga sin parpadeo, última experiencia y cierre de sesión.
- FAQ nativa con la primera abierta, teclado, anclas bajo la cabecera y scroll sin animación con movimiento reducido.
- `?demo=1` conserva el modo existente: Entrar → Probar con una cuenta ficticia abre el inicio con sesión; al cerrar sesión vuelve a la landing. No se persiste la cuenta ficticia ni el expediente.

Lighthouse móvil 12.8.2 sobre el build de producción servido localmente, sin mocks del catálogo:

| Categoría        | Puntuación |
| ---------------- | ---------: |
| Rendimiento      |         95 |
| Accesibilidad    |        100 |
| Buenas prácticas |         96 |
| SEO              |         92 |

Informes: `output/protege/landing/lighthouse-mobile.report.html` y `.json`. Son mediciones locales simuladas, no una garantía de producción ni certificación WCAG. El entorno actual devuelve 404 al catálogo aún no activado (aviso en consola, Buenas prácticas); SEO considera genérico el «Empezar» que exige el diseño. Ambas categorías superan 90. No se ha tocado el backend para ocultar estos avisos.

Para repetir:

```powershell
npm run dev:protege
npm run test:protege:landing
node scripts/capture-protege-landing.mjs
npm run build:protege
node node_modules/vite/bin/vite.js preview --config apps/protege/vite.config.js --port 18081
# En otra terminal:
$env:CHROME_PATH = (& node --input-type=module -e "import{chromium}from'@playwright/test';process.stdout.write(chromium.executablePath())")
npx --yes lighthouse@12.8.2 http://localhost:18081/ --chrome-flags="--headless --no-sandbox" --only-categories="performance,accessibility,best-practices,seo" --output=json --output=html --output-path=output/protege/landing/lighthouse-mobile
```

El resto del documento conserva el detalle del diseño claro de herramientas entregado en `7eb0b42`.

## Qué cambió

- Sistema propio en `design.tsx` y `design.css`: tokens, Inter/Poppins, logo, iconos de color, opciones nativas, chips, segmentados, notas, cabeceras, foco y estados.
- Cuatro pestañas móviles, cabecera desde 768 px, páginas con Atrás y asistentes con X. Sin hamburguesa. La landing reúne los enlaces secundarios; con sesión, pasan al pie corto o a Ajustes de Mi cuenta.
- Landing pública e inicio con sesión, con las dos puertas del diseño. El impacto público conserva la invitación y no muestra cifras inventadas.
- `/comprobar` reúne Antes de pagar y las seis categorías de Verifica. `/verifica` sin tipo redirige a Comprobar. El mensaje tiene su propia ruta `/verifica/preguntas`, con chips y copia fija.
- Antes de pagar tiene tres pasos y tres resultados. El motor, las activaciones y «No procede» se conservan; solo se acortó la redacción del catálogo local.
- Radar presenta tres grupos de filtros y Más filtros cerrado. Resultados separados de los filtros, con muestra protegida, distribuciones y estado sin muestra suficiente.
- Experiencia: entrada integrada, tres pasos de preguntas, revisión con Cambiar, consentimiento y Enviar. Cuenta permite gestionar aportaciones, descargar datos y retirar todas las aportaciones mediante las RPC existentes.
- Ya pagué tiene una sección de entrada y ayuda al banco. El expediente queda en ocho pasos; documentos con vista previa ES/DE, descarga, impresión, copia y correo preparado localmente. La pantalla final permite volver a los documentos o revisar una aportación estadística voluntaria.
- Vite reconoce las rutas nuevas en recargas directas. El hosting independiente conserva su rewrite general y añade no-store/noindex a las rutas privadas nuevas.
- Se retiró `v2.css`, sustituyendo estilos antiguos por el sistema actual. La limpieza también retiró salidas regenerables; los dos archivos ajenos encontrados se respaldaron fuera del repositorio antes de retirarlos.

En el diseño claro anterior se conservaron los documentos y el backend. Esta actualización solo cambia la marca en `documents.ts`, el nombre del manifest y etiquetas administrativas; siguen intactos el motor de `domain.ts`, SQL/RLS/RPC/cuotas, el worker y los puentes de Latido/Suizamente. El cambio de `state.tsx` solo amplía la exclusión de peticiones del catálogo a todas las rutas del expediente.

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
