# Diccio · implementación

Rama `diccio`, creada desde `main` en un worktree independiente. Las notas
de las tareas 01 a 17 describen su estado antes del primer commit. La tarea
18 incorpora la aplicación completa al repositorio por petición del titular.

## Estado

Primera versión web independiente, con despliegue manual en el proyecto Vercel
`diccio`, cuenta CLI `jobsauns-projects-667a520b`. URL principal:
https://diccio.latido.ch. DNS aplicado en Nominalia y dominio verificado en Vercel;
HTTPS válido con respuesta 200. Las cuentas se admiten en este dominio y localhost.

Por petición posterior del titular, **la cuenta es obligatoria**. Esta decisión
sustituye el acceso sin cuenta de la referencia y de `AGENTS.md`. En la portada,
«Entrar» abre `/entrar` y «Crear cuenta» abre `/crear-cuenta`. Se ha retirado
«Seguir sin cuenta». Las rutas de aprendizaje y Mi cuenta exigen una sesión real;
ni un perfil local del prototipo ni Atrás/Escape permiten saltarse el acceso.
Después de entrar se completa la bienvenida si hace falta. Cerrar sesión vuelve
a la portada y bloquea el contenido. Una sesión ya iniciada permite usar la app
sin conexión. El progreso local anterior se conserva para fusionarlo al entrar.

La app es React + Vite. `src/runtime.js` conserva los SVG, paisajes, textos y motor
de interacción del prototipo; React monta el marco, y los módulos de cuentas,
progreso, reglas y PWA realizan las operaciones reales. No se usa un iframe ni se
sirve el HTML de diseño como producto. La referencia no se ha modificado.

## Incluido

- Carga saltable, bienvenida completa con borrador local y cinco secciones de la versión B:
  Descubre, Juega, Ruta, Mochila y Yo.
- Descubre: scroll con imán, arrastre, teclado, voz del navegador, temas, ficha,
  guardadas, me gustan, listas, objetivo diario, racha y fondos.
- Ruta: ocho etapas. Juega: seis juegos, Aleatorio, tarjetas, retos, test y estadísticas.
  Las preguntas comparten el motor probado de `src/game-rules.js`.
- Mochila: búsqueda normalizada, colecciones, listas, palabras propias, eliminación
  de palabras propias desde su ficha e historial de las últimas 300.
- Yo, ajustes, Día/Noche y tipografías Poppins, Fraunces y Caveat alojadas con la app.
  Todos los temas, fondos y letras son gratuitos. Sin planes, pagos ni avisos push.
- Cuentas: correo/contraseña, verificación por correo propio de Diccio, recuperación
  genérica, Google con PKCE, exportación JSON y cierre de sesión local.
- Progreso local y sincronización por lotes (4 segundos de pausa), lectura al abrir,
  al volver a la ventana y cada 30 segundos. Reintentos y comparación de revisión
  para evitar sobreescrituras simultáneas.
- Manifest, iconos 180/192/512 y maskable, service worker con versión de contenido,
  uso sin conexión y actualización automática al detectar una versión publicada.
  Supabase, `/auth`, API y peticiones con Authorization quedan fuera de caché.
- Foco visible, diálogos con foco contenido, fondo inerte, objetivos de 44 px,
  avisos `role=status`, idioma de las palabras y preferencia de menos movimiento.

Los tres JSON canónicos están en `src/data/`; la marca en `public/marca/`.
Los SVG del diseño están en el motor y su CSS en `src/design.css`.
`src/app.css` contiene las adaptaciones de producción y accesibilidad.

## Backend aplicado, con autorización explícita

Se aplicó `infra/001-diccio.sql` al proyecto compartido `zmievixfjefjppofebbh`:

- `diccio_progreso`, con RLS por `auth.uid() = user_id` para las cuatro operaciones.
- `diccio_auth_limits`, sin acceso de visitantes o usuarios normales.
- `diccio_oauth_requests`, privada, para el flujo Google PKCE de un solo uso.
- Funciones y triggers `diccio_*`: marca de servidor `diccio_only`, guarda contra
  perfiles públicos y rellenos, aislamiento transaccional de nuevas altas Google.

No se sustituyeron funciones, tablas ni políticas de Latido, Suizamente o Protege.
La guarda se instala sobre `auth.users` y `public.profiles`, pero actúa únicamente
para altas marcadas de Diccio. Las identidades existentes conservan su perfil.
Las cuentas siguen perteneciendo al mismo Auth: el mismo correo corresponde a
la misma identidad. Son independientes el producto, las sesiones y el progreso.

Se desplegó `diccio-auth`, cuya fuente está en `infra/supabase/functions/diccio-auth`.
Reutiliza el SMTP existente. La comprobación de conexión devolvió 200; no se enviaron
correos de prueba ni se crearon identidades de prueba en producción.

El Auth compartido tiene autoconfirmación global. Para no cambiarla, Diccio usa
enlaces emitidos en servidor y la marca `diccio_email_verified` antes de admitir
una sesión propia. Los secretos existen solo en Supabase, nunca en Vite.

Se añadieron diez retornos concretos, preservando los doce existentes; el detalle
está en `infra/redirects-added.json`. No se cambiaron proveedores, Site URL, SMTP,
plantillas globales, contraseñas ni la caducidad global. Los textos de los enlaces
ya no prometen 24 horas o una hora.

## Fusión

Guardadas, favoritos, palabras y listas se unen por identificador. Listas homónimas
con identificadores diferentes se conservan. Las bajas tienen marcas con fecha.
Los contadores históricos toman el máximo; los eventos identificados evitan
duplicar respuestas y conservan el reinicio tras un fallo. El día combina las
palabras vistas y recalcula la racha. Un reinicio invalida copias anteriores.
Las preferencias llevan reloj de modificación; la antigua marca Plus se ignora y no se sube. El almacenamiento
local se separa por usuario e invitado. Al salir no se entrega el progreso privado
de esa cuenta al siguiente usuario.

## Diferencias y límites conocidos

- **Latido:** acceso por sus credenciales existentes. No está conectado el puente
  SSO de sesión abierta; no se ha modificado ni desplegado Latido para ello. La
  pantalla lo explica y no simula un permiso. Integrar el SSO es una tarea aparte.
- **Eliminar cuenta:** borra el progreso y datos de Diccio, conservando la identidad
  de acceso compartida. La confirmación lo dice expresamente. No existe borrado de
  una identidad exclusiva sin comprobar primero su uso en otras apps.
- Vincular Google necesita que el proyecto permita vinculación manual. No se ha
  activado esa opción global. Desvincular exige conservar otro método real; Latido
  no es un proveedor OAuth adicional.
- El banco tiene solo dos adverbios. Se usan en Descubre y tarjetas; una modalidad
  que no puede producir tres opciones distintas del mismo tipo no inventa opciones.
- Si se excluye el dialecto, no se inicia la etapa de dialecto hasta activarlo.
- La preferencia de recordatorio no programa notificaciones. No hay contenido
  reservado a Plus, planes ni precios: todo está disponible gratuitamente.
- Las fuentes adicionales son paquetes locales, para funcionar sin conexión.
- No se ha completado una autorización real de Google, recepción en un buzón,
  auditoría con un lector físico ni instalación en dos teléfonos. Estas pruebas
  manuales quedan para el dominio definitivo. No se afirma una certificación AA.

## Comprobar

En esta carpeta:

```powershell
npm ci
npm run dev
npm run lint
npm test
npm run test:browser
npm run test:accounts
npm run test:access
npm run test:install
npm run test:route-design
npm run test:free
npm run test:navigation
npm run test:navigation:route
npm run build
npm run preview
# Con preview abierto:
npm run test:offline
```

Desarrollo: http://127.0.0.1:5280. Preview: http://127.0.0.1:5281.
`.env.local` contiene solo URL y clave pública de Supabase y está ignorado.

Pruebas de reglas, fusión, cuentas y SQL/RLS: PostgreSQL temporal y buzón en memoria.
Las pruebas de navegador usan únicamente identidades sintéticas interceptadas.
Chromium y WebKit recorren bienvenida, guardar/recargar, juego, Bolsillo, Yo y
registro. `test:accounts` comprueba dos contextos con progreso compartido, descarga
y salida. `test:offline` comprueba app, palabras y juegos sin conexión y exclusión
de Auth/Supabase de la caché. El build de Latido también pasó.

La sincronización entre ventanas ya abiertas se comprueba también al volver al
foco. `npm run test:route` completa las seis casillas de una etapa con teclado y
comprueba el desbloqueo de la siguiente; la voz se intercepta solo en esa prueba.
Se añadió una regresión para rondas cuyo banco contiene palabras sin suficientes
distractores: repite una pregunta válida antes de producir una pregunta vacía.

Validación final: lint, 19 pruebas de reglas/cuentas/SQL, build, recorridos generales,
cuentas y sincronización en Chromium/WebKit, etapa completa y segunda etapa abierta,
y uso sin conexión en ambos motores. Se comprobó también el despliegue público en
`diccio.latido.ch`: HTTPS, portada, Entrar/Crear cuenta, bloqueo de rutas sin sesión,
retorno de formularios, cabeceras de Auth/worker, manifiesto e iconos. No se crearon
identidades reales durante las pruebas. El SMTP confirmó conexión (200), sin enviar
correos. `test:access` comprueba también casilla y ojo con teclado y que una identidad
guardada por el prototipo no puede sustituir una sesión real.
Último despliegue: `dpl_6nh7bHaShnZjsXgLiLP8hyvZ27Dk`.
Selector de acceso con flechas, Inicio/Fin, foco conservado y una sola pestaña
en el orden de Tab; comprobado en Chromium y WebKit.

Capturas: `output/diccio/06/` dentro de esta app, a 390×844, 375×667, 768×844 y
1280×900. `output/diccio/06/comparaciones/index.html` reúne pares diseño/app en Día
y Noche. Son artefactos locales ignorados, no forman parte del despliegue.

## Banner de instalación tras el acceso

El primer acceso en cada dispositivo ofrece «Diccio, a un toque» después de
completar la bienvenida. No aparece sin sesión, durante juegos o diálogos ni
cuando se detecta la app instalada. Se recuerda que ya se ofreció en
`diccio:install:offered`, fuera del progreso sincronizado. «Ahora no» lo cierra;
la instalación sigue disponible en Yo → Instalar en el móvil.

El evento de instalación se captura desde la entrada, antes de cargar la UI o
entrar. El botón llama al aviso nativo dentro del gesto del clic, sin esperas
previas. Aceptar el aviso no se confunde con terminar de instalar: solo
`appinstalled` o el modo de app confirman la instalación. Cancelar no marca la
app instalada. Si falta o falla el aviso, se abre la guía de la plataforma.

iPhone/iPad: pasos de Safari (Compartir, Añadir a pantalla de inicio y Abrir como
app web si aparece), con vídeo desplegable. Mac/Safari: Compartir → Añadir al
Dock. Android y escritorio: menú o icono de instalación de Chrome/Edge. Los
navegadores integrados muestran la indicación de abrir Safari/Chrome.

Se copió el vídeo existente de Latido, sin modificar el original, a
`public/videos/install-ios.mp4`. La guía aclara que muestra Latido y que los pasos
se hacen en `diccio.latido.ch` para instalar Diccio. No se asigna `src` al vídeo
hasta abrirlo; queda fuera del precache. La guía escrita funciona sin conexión.

Pruebas: `test:install` usa avisos nativos e identidades simulados en Chromium y
WebKit; comprueba gesto, cancelación, aceptación, app instalada, guía Android,
Safari/iOS, reproducción del vídeo, respuestas Range 206, teclado y tamaños
390×844, 375×667 y 1280×900. Capturas en `output/diccio/instalacion/`, también
en Noche. No instala software realmente ni crea identidades en producción.
No se ha cambiado SQL, Auth compartido ni configuración de Supabase.
Publicado en `diccio.latido.ch`; comprobados el código del banner y la entrega
del vídeo con Range 206 en el dominio real, sin entrar ni crear cuentas de prueba.

Referencias: [aviso nativo de instalación](https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent/prompt),
[iPhone](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios) y
[Safari en Mac](https://support.apple.com/es-es/guide/safari/ibrw9e991864/mac).

## Ruta 07 y correcciones de contenido

Se ha importado exclusivamente la actualización de Ruta de la referencia:
ficha blanca de 52×52 con inicial y cursor de seis colores, etiqueta inferior,
progreso por etapa, comprobaciones de casillas hechas y tramo recorrido en color.
Las casillas conservan las reglas de juego y desbloqueo por progreso; las
preferencias del usuario y sus partidas no se reinician.

`src/route-player.js` decide la inicial (nombre, correo o «d») y el lado contrario
al camino que llega. Normaliza los acentos compuestos. Se prueba con nombres,
acentos, ausencia de nombre/correo y las 48 posiciones de la Ruta.

La ficha es decorativa y deja pasar los eventos de puntero. Una extensión
transparente del botón cubre también su zona sobresaliente, para abrir la casilla
al tocar la propia ficha. Con menos movimiento se detienen ficha y cursor.

Además de la Ruta se aplicaron las tres correcciones solicitadas expresamente:
todos los temas, fondos y letras se desbloquean sin activar Plus; se retiran sus
planes, precios e invitaciones; el avatar de Mi cuenta mide 40×40 y no se estira;
el objetivo cumplido usa `public/marca/diccio-icono.svg`. La marca de Latido se
conserva en su acceso y en los pies de Yo/Ajustes. Estas decisiones sustituyen
las restricciones de Plus y la marca del objetivo de la referencia anterior.

Comprobaciones: lint, 23 tests y build. `test:route` completa las seis casillas y
abre la etapa siguiente en Chromium/WebKit. `test:route-design` compara la primera,
una intermedia y la copa a 390×844, 375×667 y 1280×900, en Día/Noche, y verifica
52×52, 124 px entre centros, ausencia de colisiones, toque sobre la ficha,
cabeceras, marcas y movimiento reducido. `test:free` comprueba temas antes
cerrados, todos los fondos, letra A mano, avatar circular y logo del objetivo,
sin Plus. No se crean identidades ni datos en producción.

Capturas y comparación: `output/diccio/07/index.html` (artefactos ignorados).
Los estados de prueba llevan versión 3 para conservar Noche al importar progreso.
Los 18 pares de capturas Chromium de Ruta coinciden píxel a píxel con la
referencia en los tamaños/estados probados. WebKit supera también los 18 escenarios.

Archivos de esta tarea:
- `src/runtime.js`, `src/design.css`: Ruta importada y adaptación funcional.
- `src/app.css`: zona de toque, avatar y logo del objetivo.
- `src/route-player.js`, `test/route-player.test.mjs`: reglas puras y tests.
- `scripts/import-design.py`: adaptación reproducible y contenido gratuito.
- `scripts/route-design-browser.mjs`, `scripts/free-content-browser.mjs`: navegador y capturas.
- `package.json`, `IMPLEMENTACION.md`: comandos y documentación.

No se han cambiado Auth, Supabase, la referencia ni otros productos. Sin commit ni push.

## Navegación 10 · versión B y nombres finales

La barra ahora tiene cinco botones iguales, siempre con icono y nombre:
**Descubre · Juega · Ruta · Mochila · Yo**. Son los nombres finales solicitados
durante esta tarea; sustituyen Palabras/Juegos/Bolsillo del primer mensaje.
Ruta conserva su círculo blanco de 64 px, banda cónica de seis colores y anillo
del fondo, también en Noche. Los iconos normales miden 22 px; el de Ruta, 28 px.
Se oculta la barra en partidas, tarjetas y pantallas de cuenta.

Direcciones definitivas: `/descubre`, `/juega`, `/ruta`, `/mochila`, `/yo`.
Con una sesión existente, `/` abre Descubre. Sin sesión conserva la portada
de acceso obligatorio. Se mantienen las direcciones anteriores:

| Entrada anterior | Destino |
| --- | --- |
| `/palabras` | `/descubre` |
| `/juegos`, `/juega/juegos`, `/juega/retos` | `/juega` |
| `/juega/ruta` | `/ruta` |
| `/bolsillo` | `/mochila` |

Juega reúne Aleatorio, los seis juegos, Retos, Practica, el acceso por tema y el
test. Se han aplicado los textos «10 preguntas con modo aleatorio», «Temas»,
«¿Qué temas te interesan?», «Tu mochila», «En tu mochila» y los avisos relacionados.
Mochila usa el icono de mochila del diseño. La página 404 vuelve a Descubre.
La Ruta tiene cabecera propia, conserva su ficha, deja la tarjeta inferior a
108 px y quita las etiquetas visuales Empezar/Te toca; el botón mantiene
«, te toca» en su nombre accesible.

No cambian las palabras, las reglas de las partidas, el progreso ni los datos
guardados. Los identificadores internos existentes se conservan para mantener
las listas y el historial. Todo sigue siendo gratuito. Los cambios de fondos,
selección masiva y nuevo selector de colecciones que aparecen en la referencia
no forman parte de esta tarea de navegación/nombres.

La copia de navegación se mantiene en `src/navigation-view.js.txt` y
`src/navigation.css`; `python scripts/import-design.py` integra esa copia y el
adaptador en el motor mantenido. Ya no se reimportan las simulaciones de cuentas
ni cambios ajenos de un prototipo que se está editando. La importación es idempotente.
La barra solo se activa cuando la sesión y la carga inicial de progreso están
preparadas, para no devolver a la primera sección tras un cambio prematuro.

Validación: lint, 26 tests y build. `test:navigation` revisa las cinco secciones,
redirecciones, 404, teclado, foco del centro, pulsación de la parte sobresaliente,
ocultación en cuentas/juegos y contenido final sin quedar bajo el círculo.
`test:navigation:route` revisa inicio, casilla intermedia y copa a 390×844,
375×667 y 1280×900 en Día/Noche, en Chromium/WebKit. También se comprueban
cuentas/sincronización, contenido gratuito, instalación y uso sin conexión.

Capturas: `output/diccio/10/index.html` y `output/diccio/10/ruta/index.html`.
La referencia utilizada en las comparaciones queda copiada en
`output/diccio/10/reference/`; sus cambios ajenos al alcance no se importan.

Archivos de implementación:
- `src/navigation.js`, `src/navigation-view.js.txt`, `src/navigation.css`.
- `src/runtime.js`, `src/shell.html`, `src/main.jsx`, `src/design.css`, `src/app.css`.
- `src/integration.js.txt`, `src/data/juego.json`.
- `scripts/import-design.py`, `test/navigation.test.mjs`.
- `scripts/navigation-browser.mjs`, `scripts/route-design-browser.mjs`.
- Recorridos actualizados: `scripts/browser.mjs`, `scripts/accounts-browser.mjs`,
  `scripts/free-content-browser.mjs`, `scripts/install-browser.mjs`,
  `scripts/offline-browser.mjs`, `scripts/route-browser.mjs`, `scripts/compare-design.mjs`.
- `package.json`, `IMPLEMENTACION.md`.

No se ha cambiado nada fuera de `apps/diccio/`, ni Auth compartido, SQL o
configuración de Supabase. Sin commit ni push.
Publicado en `https://diccio.latido.ch`. Se comprueba además la presencia del
texto final de Aleatorio y Tu mochila en el archivo público de esta versión,
sin entrar ni crear cuentas de prueba en producción (`scripts/production-smoke.mjs`).

## Diseño 11–15 · nombres, textos y fondos

Se conservan las cinco secciones **Descubre · Juega · Ruta · Mochila · Yo**,
con las rutas `/descubre`, `/juega`, `/ruta`, `/mochila`, `/yo`. Se mantiene
el acceso obligatorio decidido por el titular. Esta tarea completa los nombres
de la tarea 10 y aplica ahora el cambio de fondos que entonces quedó fuera.

### 11. Descubre

Se ha añadido `/inicio` → `/descubre`, junto a `/palabras` → `/descubre`.
La barra ya tenía «Descubre», las estrellitas exactas y su nombre accesible;
la página 404 ya decía «Volver a Descubre». Se comprueban de nuevo.
Archivos: `src/navigation.js`, `test/navigation.test.mjs`,
`scripts/navigation-browser.mjs`.

### 12. Juega, Aleatorio y Practica

Los nombres y textos ya estaban aplicados en `src/navigation-view.js.txt`,
`src/data/juego.json` y el motor: Juega, Aleatorio, «10 preguntas con modo
aleatorio» y Practica. Se mantienen y verifican, sin cambiar las reglas,
el identificador `mezcla` ni el progreso. `/juegos` sigue redirigiendo a `/juega`.
No ha sido necesario modificar esos textos otra vez.

### 13. Mochila

Además de los textos y el icono de la barra/Guardar ya existentes, se añade
el icono exacto de mochila al apartado Guardadas y el nombre accesible
«Apartados de tu mochila». Se verifican los avisos, el resultado de búsqueda
vacío, la palabra creada y la etapa completada. Las claves internas y los datos
guardados conservan sus identificadores.
Archivos: `src/runtime.js`, `src/app.css`.

### 14. Temas

Se conservan y comprueban «Temas», el nombre accesible «Elegir los temas de
tus palabras» y «¿Qué temas te interesan?». En Yo continúa mostrándose la
selección. No se importan otras modificaciones de la referencia, como la
selección masiva o un selector nuevo de colecciones de Mochila.
No ha sido necesario volver a modificar estos textos del motor.

### 15. Fondos

`src/backgrounds.js` define los ocho fondos gratuitos en el orden solicitado.
Se elimina Azul Latido y se añade Oscuro después de Claro. Claro usa siempre
`#E6EDFF` → `#EEF3FF`, montañas `#E3E9F6`/`#D7DFF0` y manchas al 20 %;
Oscuro comparte el dibujo con `#1A2034` → `#1A2440`, montañas
`#1B2132`/`#161B2A` y manchas al 26 %. Los SVG y sus miniaturas ya no dependen
de variables del tema. Ambas pantallas de selección, incluida la bienvenida,
usan la misma lista sin candados.

Claro y Nieve mantienen texto y controles de día también en Noche; los demás
fondos usan cristal oscuro y texto claro también en Día. La barra conserva
el tema de la app. El aviso para deslizar sigue esa misma regla.
Para mantener el contraste se refuerza el cristal oscuro (especialmente en
el lago), la placa de los artículos oscuros y los artículos rojo/verde claros.
Esta adaptación es deliberada: la transparencia anterior dejaba texto
secundario por debajo de 4,5:1 sobre las montañas y el amanecer.

La preferencia antigua `azul` se convierte a `suave` (Claro) al cargar el
dispositivo, fusionar la cuenta y restaurar el borrador de bienvenida. Se
normaliza también un progreso remoto posterior a un reinicio, sin borrar
listas, favoritas, respuestas ni relojes de sincronización. La siguiente
sincronización guarda el valor válido, sin SQL ni cambios de servidor.
Archivos: `src/backgrounds.js`, `src/progress.js`, `src/runtime.js`,
`src/design.css`, `src/app.css`, `test/backgrounds.test.mjs`.

### Verificación y capturas

Lint, 29 tests y build. Las pruebas de rutas incluyen `/`, las cinco rutas
canónicas y las redirecciones de `/inicio`, `/palabras`, `/juegos`, `/bolsillo`
y los antiguos subapartados. Se buscan los nombres anteriores en `src`:
solo quedan identificadores internos, comentarios y usos como «Palabras al día».

`test:navigation` comprueba las cinco secciones y cada botón activo, teclado,
404, Juega completo y la separación de la tarjeta de Ruta. `test:appearance`
comprueba Temas, Guardar antes/después y tras recarga, Mochila, los ocho fondos,
miniaturas idénticas entre temas, conversión de una cuenta con Azul Latido y
selección en la bienvenida, en Chromium/WebKit a 390×844, 375×667 y 1280×900.
La comprobación de contraste toma píxeles del paisaje y el cristal renderizados
bajo los textos de varias palabras, incluidos artículos der/die/das; los
informes quedan en JSON. No equivale a una auditoría integral de accesibilidad.
La ejecución final completa pasa en ambos motores: 32 informes de contraste
sin valores bajo el umbral probado. La prueba de recarga espera a que termine
la escritura simulada antes de navegar, para evitar un aborto de red al descargar
la página en WebKit. El importador sigue siendo idempotente y conserva esta tarea.

Comandos adicionales:
```powershell
$env:DICCIO_REFERENCE_URL='http://127.0.0.1:8002/disenos/diccio.html'
$env:DICCIO_OUTPUT='../output/diccio/11-15/navegacion/'
npm run test:navigation
npm run test:appearance
node scripts/appearance-comparison.mjs
```
La referencia queda congelada en `output/diccio/11-15/reference/` y se sirve
en el puerto 8002 para esas comparaciones, sin modificar el original.
Galerías: `output/diccio/11-15/index.html`, `navegacion/index.html` y
`pantallas/index.html`. Las capturas y resultados son artefactos ignorados.

Archivos comunes de pruebas/documentación: `scripts/appearance-browser.mjs`,
`scripts/appearance-comparison.mjs`, `scripts/feed-contrast.mjs`,
`scripts/navigation-browser.mjs`, `package.json`, `IMPLEMENTACION.md`.
`scripts/production-smoke.mjs` comprueba también la lista de fondos publicada.
Sin nuevas dependencias, commit ni push. No se modifica nada fuera de
`apps/diccio/`, ni Auth compartido, SQL o configuración de Supabase.
Publicado en `https://diccio.latido.ch`, despliegue
`dpl_6mMnAHzSQRHKq8t1PUCWAfX87dgH`. La comprobación pública verifica HTTPS,
acceso obligatorio, manifiesto, worker, vídeo y los archivos actuales con Oscuro
y sin Azul Latido, sin entrar ni crear identidades en producción.

## Actualización automática de web y PWA

Se sustituye la espera al cierre de ventanas por una actualización automática.
La web y la PWA comprueban `/version.json` al abrir, cada 15 segundos mientras
están visibles, al recuperar conexión y al volver al primer plano. Si hay una
versión diferente, guardan el estado local y recargan la misma dirección.
Con worker activo se espera a que el nuevo build esté precargado; una descarga
incompleta mantiene el build anterior en uso. Sin soporte de worker se utiliza
la comprobación HTTP y la recarga normal del navegador.
No se borran cuentas, almacenamiento local, sesión ni progreso; las escrituras
pendientes se fusionan y sincronizan después de la recarga. Una partida abierta
se interrumpe como con una recarga normal; las respuestas ya dadas se conservan.

El worker nuevo termina primero su precache y usa `skipWaiting`, sin exigir
cerrar otras ventanas. Comprueba la versión de cada ventana: las que ya tienen
la última no se recargan de nuevo. Para las versiones anteriores que todavía
no tenían este mecanismo, el worker navega la ventana a su misma URL después
de activarse. No se interrumpen los formularios de acceso ni los retornos OAuth;
el cliente nuevo aplaza también la recarga mientras se escribe en un campo.
La versión antigua empieza esta transición cuando el navegador comprueba su
worker (por ejemplo al volver a abrir la app); no se necesita reinstalarla.

Sin conexión se conserva la última versión descargada. Los navegadores pueden
suspender la PWA en segundo plano: se comprueba de nuevo al volver, sin prometer
ejecución ni descargas mientras el sistema la mantiene suspendida.

`version.json` lleva un identificador por build y nunca entra en la caché del
worker. Vercel lo sirve con `no-store`, igual que `sw.js`; el HTML se revalida.
Auth, API, Supabase y peticiones con Authorization siguen fuera de la caché.

Archivos: `src/updates.js`, `src/install.js`, `src/integration.js.txt`,
`src/runtime.js`, `public/sw.js`, `vite.config.js`, `vercel.json`,
`test/updates.test.mjs`, `scripts/updates-browser.mjs`,
`scripts/production-smoke.mjs`, `package.json`, `PRODUCCION.md` y esta guía.
Validación completada: lint, 35 tests y build. También pasan `npm run test:updates`
y `npm run test:offline`. El test de actualizaciones sirve tres builds reales
en local y usa Chromium/WebKit: versión publicada antigua, versión nueva y
siguiente; dos ventanas abiertas, web y modo instalado simulado, conservación
del almacenamiento, acceso sin interrupciones, ausencia de bucles, último build
sin conexión y web con workers bloqueados. No crea identidades ni prueba un
consentimiento real de Google. Artefactos en `output/diccio/actualizaciones/`.

Sin commit ni push, dependencias nuevas, cambios fuera de `apps/diccio/` o
modificaciones de Auth/Supabase.
Publicado en `https://diccio.latido.ch`, despliegue
`dpl_2Wpymwuj6uPV7FbTtr16d553hPYq`. Se comprueba en el dominio real que
`version.json` y el código de entrada corresponden al mismo build y que el
indicador de versión y `sw.js` se sirven con `no-store`.

## Revisión conjunta 07–15 · completar lo pendiente

Se comparan los siete apartados del nuevo encargo con la referencia actual y
se conserva lo que ya estaba implementado. Esta sección completa las exclusiones
históricas de la tarea 10/11–15 (barra de Mochila, selección masiva y fondo de Ruta).
Se mantienen las cuentas obligatorias, el avatar circular, el logo Diccio del
objetivo cumplido y las actualizaciones automáticas aprobadas anteriormente.

1. **Sin pago.** Ya estaban disponibles todos los temas, los ocho fondos y las
   tres letras, sin tarjeta, pantalla, planes ni rutas de pago. Faltaba un único
   interruptor: `src/features.js` contiene ahora `PAGO = false` y la comprobación
   común de acceso. La sincronización conserva el campo booleano heredado `plus`
   en ambos dispositivos y en la cuenta, pero no condiciona el acceso gratuito.
   Se elimina su borrado de los envíos y la sobreescritura local al recibir datos.
   Archivos: `src/features.js`, `src/runtime.js`, `src/progress.js`,
   `src/integration.js.txt`.
2. **Ruta.** Ya estaban la ficha de 52 px con inicial/correo/«d», los lados,
   movimiento reducido, casillas cada 124 px, progreso, marcas y camino recorrido;
   no había corazón ni etiqueta visual. Faltaban los puntos móviles cada 22 px
   y el halo al 16 % por etapa: se añaden detrás del camino, con recorte horizontal
   y manteniendo lisa la cabecera. Archivo: `src/design.css`.
3. **Descubre.** Ya estaban el nombre, estrellitas exactas, nombre accesible,
   redirecciones de `/inicio` y `/palabras`, apertura y 404. Sin cambios de
   implementación; se verifican las rutas y cada botón activo.
4. **Juega.** Ya estaban el nombre/ruta, redirección, Aleatorio en la tarjeta y
   el juego, su descripción y Practica. Sin cambios de implementación ni reglas.
5. **Mochila.** Ya estaban nombre, ruta, icono y todos los textos. Faltaba sustituir
   las píldoras laterales por cinco pestañas siempre visibles: iconos de 22 px,
   nombres, contadores con máximo «99+», `tablist`/`tab`/`aria-selected`, panel
   relacionado y foco conservado. Flechas, Inicio/Fin, Tab y Enter funcionan con
   teclado. El contador se ancla para no crear desplazamiento horizontal a 375 px.
   Las acciones existentes de Repasar/Jugar quedan en dos columnas iguales de
   48 px sin sombra, y la tercera ocupa la fila siguiente. Se conserva el contenido
   de listas e historial del diseño. Archivos: `src/runtime.js`, `src/design.css`,
   `src/app.css`, `scripts/import-design.py`.
6. **Temas.** Ya estaban «Temas», su nombre accesible y el título de la hoja.
   Se añade el contador y Seleccionar todos/Quitar todos en Descubre, Temas que
   sigues y bienvenida, con los avisos exactos. Cada cambio individual actualiza
   el contador. La selección masiva conserva temas ajenos a esa pantalla y no
   duplica identificadores. Vaciar la bienvenida desactiva Continuar; vaciar los
   temas seguidos permite palabras de todos. Yo abre ahora la pantalla existente
   «Temas que sigues», cuyo enlace en el prototipo seguía abriendo la otra hoja.
   Archivos: `src/topic-selection.js`, `src/runtime.js`, `src/design.css`.
7. **Fondos.** Ya estaban los ocho fondos gratuitos, Oscuro después de Claro,
   la migración de Azul Latido, paletas fijas y controles adaptados al fondo.
   Sin cambios de implementación. Se repiten comparaciones y medición de contraste
   en ambos temas, incluida la selección en la bienvenida.

No se reemplaza el motor completo por la referencia: se conservan las cuentas,
la sincronización, las reglas de juegos, los datos y el instalable. El importador
se ajusta para mantener las pestañas nuevas sin restaurar el desplazamiento lateral.
Los candados de etapas pendientes y el indicador HTTPS de Latido son funcionales;
no son restricciones de pago. No se alteran las palabras por incluir texto como
«Palabras de Suiza» o «Palabras al día».

Verificación: lint, 39 tests y build. Se mantienen los tests de rutas, inicial,
lado, fondo y fusión, y se añaden los de selección masiva, conteo y conservación
de `plus`. Navegador en Chromium/WebKit a 390×844, 375×667 y 1280×900 en Día/Noche:
Ruta al inicio/intermedio/copa, toque sobre la ficha, barra y rutas, Mochila con
todos los contadores/«99+» y vacía, acciones y teclado, tres selectores de temas,
bienvenida, Yo sin pago y fondos. También se revisan cuentas y sincronización.

Capturas y comparaciones en `output/diccio/07-15/index.html`, con las galerías
`ruta/`, `navegacion/` y `fondos/`. La referencia se copia a `reference/` y se
sirve en 8003; no se modifica el original. Para comparar «Temas que sigues»,
la prueba abre su renderizador ya existente en el prototipo mediante un evento
de prueba, ya que su enlace original no lo abre. El evento solo existe en la
respuesta de la referencia interceptada por la prueba, nunca en la app publicada.

Comandos:
```powershell
python -m http.server 8003 --bind 127.0.0.1 --directory output/diccio/07-15/reference
# Con dev y la referencia abiertos:
npm run test:catchup
# Para las otras galerías, fijar DICCIO_REFERENCE_URL al HTML del puerto 8003
# y DICCIO_OUTPUT a ../output/diccio/07-15/ruta/, navegacion/ o fondos/:
npm run test:navigation:route
npm run test:navigation
npm run test:appearance
npm run test:free
npm run test:accounts
```

Pruebas y documentación modificadas: `test/topic-selection.test.mjs`,
`scripts/catchup-browser.mjs`, `scripts/route-design-browser.mjs`,
`scripts/navigation-browser.mjs`, `scripts/appearance-browser.mjs`,
`scripts/free-content-browser.mjs`, `package.json` e `IMPLEMENTACION.md`.
`scripts/production-smoke.mjs` comprueba además los textos y las pestañas nuevas
en el archivo público de esta versión. Publicado en `https://diccio.latido.ch`,
despliegue `dpl_6nh7bHaShnZjsXgLiLP8hyvZ27Dk`, con el código y `version.json`
del mismo build para su actualización automática. No se crean cuentas en producción.
Sin dependencias nuevas, commit ni push, cambios fuera de `apps/diccio/`,
migraciones, SQL ni configuración de Auth/Supabase.

## Ampliación A1–C2 y elección de pronunciación (estado inicial)

La elección de género descrita en este apartado se retiró por petición posterior.
El comportamiento vigente está en «Pronunciación automática» más abajo.

**Estado de esta ampliación:** publicada en https://diccio.latido.ch junto al
gesto de actualización. Despliegue `dpl_4dXq92c2TM2ETjQFw6QjqBStk5hv` en estado
READY. Comprobados en el dominio los seis niveles y las dos opciones de voz con
backend de prueba interceptado, sin crear identidades reales. El selector nativo
no depende de la autorización pendiente para descargar Piper y generar audios
incluidos. No se ha instalado ni descargado ninguna dependencia de voz sin ella.

El banco pasa de 148 a **1.289 entradas**: A1 261, A2 201, B1 203, B2 207,
C1 207 y C2 210. Las 148 entradas originales conservan exactamente sus IDs y
su contenido, por lo que las listas y las estadísticas no se reinician.
La ampliación tiene traducción, tipo, plural/pasado cuando se indica y ejemplo
resaltado con traducción. No se inventan transcripciones IPA: cuando no hay una,
se muestra Escuchar. Se usa la ortografía suiza «ss» en las entradas nuevas.

`content/vocabulario-a1-c2.txt` contiene la selección editorial propia.
`python scripts/build-vocabulary.py` actualiza `src/data/palabras.json` y los
contadores/las seis categorías de `src/data/temas.json`, sin duplicar lemas ni
cambiar los IDs existentes. Los ejemplos nominales reutilizan construcciones
gramaticales por nivel; verbos y expresiones llevan ejemplos específicos.
El identificador nuevo depende del lema y tipo, para poder revisar su nivel
posteriormente sin perder el progreso. La clasificación es orientativa y
editable: no es una lista oficial ni garantiza cobertura exhaustiva del MCER.

En Yo se puede elegir A1–C2 o iniciar el test. Los ajustes y la bienvenida
incluyen también B2, C1 y C2; se mantiene A0 para perfiles anteriores, que usan
palabras A1. Descubre y las partidas generales usan el nivel elegido, respetando
temas, la exclusión de dialecto y las palabras propias. La Ruta guiada y el
repaso explícito de listas/fallos conservan sus contenidos y el progreso.
Los distractores se buscan en el mismo nivel que la palabra objetivo.

El test tiene 24 preguntas, cuatro por nivel, sin repetir palabra. Se necesitan
3/4 en cada bloque anterior para avanzar. El resultado llega hasta C2, muestra
seis barras y puede guardarse. Dice expresamente que orienta sobre vocabulario,
sin certificar comprensión, expresión oral/escrita u otras destrezas.
Referencia conceptual: [descriptores del MCER](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search).
La app y los JSON se sirven en chunks separados para no inflar el motor principal.

La pronunciación tiene preferencia masculina/femenina, selector y escucha de
prueba en Yo → Pronunciación y en Ajustes. Después de la primera reproducción
completada aparece la pregunta; las pruebas previas no la disparan. La preferencia
y la marca de aviso visto se guardan en `aj` y se sincronizan con la cuenta.
Se prioriza una voz alemana del género elegido y, entre ellas, de Suiza.
No se baja el tono de una voz femenina para llamarla masculina ni se atribuye
género a voces cuyo nombre no permite identificarlo. Si falta la voz pedida,
se informa de que se usa la voz alemana disponible. Las opciones que realmente
no están disponibles se muestran desactivadas.

**Límite pendiente:** [Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice)
ofrece las voces del dispositivo y no garantiza ambos géneros. En este equipo
la voz alemana de Windows encontrada es Hedda, femenina. `src/data/pronunciacion.json`
está preparado como índice de audios incluidos, pero permanece vacío hasta
autorizar su generación con Piper. El motor ya admite esos audios y utiliza
las voces del navegador para textos que no estén grabados. No se ha añadido un
servicio de pago, clave privada, RPC ni configuración de Supabase.
La autorización se pide por la regla de `AGENTS.md`: «instalar una dependencia
nueva que no use ya apps/suizamente» requiere preguntar antes.

Validación: lint, 45 tests y build. Se prueban mínimo 200 entradas por nivel,
IDs/acentos/ejemplos, selección por nivel, 24 preguntas, umbrales hasta C2,
elección de voz y cancelación sin falsos avisos. El recorrido de navegador usa
voces simuladas en Chromium/WebKit, completa el test y guarda C2, prueba la
pregunta inicial, el cambio en Yo, persistencia tras recarga y Día/Noche en
390×844, 375×667 y 1280×900. Las tarjetas de poca altura se compactan para
mantener visibles las acciones con palabras compuestas largas.
Las simulaciones comprueban la integración; no certifican la calidad de una
grabación masculina/femenina real que todavía no se ha generado.
También pasa el uso sin conexión en Chromium/WebKit con el banco ampliado
y el chunk independiente de vocabulario.

Comandos: `python scripts/build-vocabulary.py`, `python scripts/import-design.py`,
`npm run lint`, `npm test`, `npm run build`, `npm run test:levels-voice`.
Capturas y resultados en `output/diccio/niveles-y-voces/`.

Archivos de esta ampliación: `content/vocabulario-a1-c2.txt`,
`scripts/build-vocabulary.py`, `src/data/palabras.json`, `src/data/temas.json`,
`src/data/juego.json`, `src/data/pronunciacion.json`, `src/levels.js`,
`src/pronunciation.js`, `src/game-rules.js`, `src/runtime.js`,
`src/integration.js.txt`, `src/navigation-view.js.txt`, `src/app.css`,
`vite.config.js`, `test/levels-pronunciation.test.mjs`,
`scripts/levels-voice-browser.mjs`, `package.json` y esta guía.
Sin commit ni push ni cambios fuera de `apps/diccio/`.

## Actualización automática y gesto de recarga · 16 de diciembre

La app web y la instalada comprueban `/version.json` cada **15 segundos** mientras
están visibles, además de al abrir, recuperar conexión o volver a la app.
Cuando cambia la versión, esperan a que el worker descargue los archivos nuevos
y recargan automáticamente. No requieren un gesto ni una recarga del usuario.
La sesión y el progreso se conservan; antes de navegar se guarda el estado local.
Durante el acceso o la edición de un campo se aplaza la actualización.
Sin conexión se mantiene la última versión descargada. Si el sistema suspende la
PWA, la comprobación continúa al volver. La versión antes publicada comprueba cada
60 segundos; una vez recibida esta actualización pasa a comprobar cada 15.

En la versión inicial se añadió un gesto de recarga. Se retiró después a petición
del titular. El comportamiento actual se documenta en «Barras del móvil y evaluación».

## Pronunciación automática · 16 de diciembre

Publicada en https://diccio.latido.ch, despliegue READY
`dpl_9Yb27rhoDZqyT7NPicv2cYqckzBd`. Humo en producción comprueba los seis niveles
y ausencia de la selección de voz, con backend interceptado sin altas reales.

Se quitan la fila de elección de voz de Yo y Ajustes, sus opciones masculina y
femenina, el aviso tras la primera reproducción y las acciones asociadas.
La velocidad y «Pronunciar al deslizar» siguen en Ajustes. Las preferencias
antiguas de género se ignoran y el progreso se conserva.

`src/pronunciation.js` usa exclusivamente SpeechSynthesis del navegador: elige
de-CH, después de-DE y después otra voz alemana. Dentro de la misma prioridad
prefiere la voz predeterminada. No cambia el tono ni ofrece audios incluidos.
Espera brevemente si la lista de voces aún está cargando. Si no hay API o voz
alemana, muestra un aviso con la indicación de añadirla en los ajustes de voz del
dispositivo. Un fallo real de reproducción también avisa; cancelar no lo hace.
Los juegos de escuchar siguen sujetos a que haya una voz alemana disponible.

La API está ampliamente disponible, pero ni todos los dispositivos ni todos los
navegadores ofrecen las mismas voces. Algunas requieren conexión; instalar la
PWA no instala paquetes de voz. No se promete pronunciación universal ni offline
si el sistema no dispone de una voz local.
Referencia: [SpeechSynthesis.getVoices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices).

La propuesta anterior de descargar Piper queda descartada para esta solución;
no hace falta autorizar dependencias o configurar servicios de voz.
Validación: lint, 50 tests y build. `scripts/native-voice-browser.mjs` comprueba
en Chromium/WebKit voz automática femenina pese a preferencia antigua masculina,
ausencia de selector y modal, velocidad y aviso sin voz. Tres tamaños: 390×844,
375×667 y 1280×900, en Día/Noche, con capturas en
`output/diccio/voz-automatica/`. Las voces de estas pruebas son simuladas.
Se actualizan también las pruebas de niveles, gesto y humo de producción.

Archivos: `src/pronunciation.js`, `src/runtime.js`, `src/app.css`,
`test/levels-pronunciation.test.mjs`, `test/pronunciation.test.mjs`,
`scripts/levels-voice-browser.mjs`, `scripts/native-voice-browser.mjs`,
`scripts/pull-refresh-browser.mjs`, `scripts/production-smoke.mjs`,
`PRODUCCION.md` e `IMPLEMENTACION.md`. Sin commit ni push.

## Barras del móvil y evaluación

En Descubre se toma el color del cielo del SVG mostrado, incluso si el tema del
perfil es distinto. Al cambiar de pantalla se aplica el fondo de la sección o la
cuenta. Las hojas usan el tono oscurecido de su fondo. El navegador recibe el
color mediante theme-color. En iOS instalado se extiende el fondo bajo la barra
de estado y se respetan las áreas seguras. El sistema decide el resultado final.

Se sustituye la altura mínima del documento por la altura visible, limitada por
100dvh. Se vuelve a medir al abrir, volver a la app y cambiar el tamaño. La
barra inferior queda dentro del área visible y el aviso inicial de Desliza tiene
espacio propio. Se retiran el controlador táctil, los avisos y la recarga al
tirar hacia abajo. Se mantienen las comprobaciones automáticas cada 15 segundos
con la aplicación visible y al recuperar la conexión o volver al primer plano.

En Yo → Nivel, solo se desplazan las opciones A1–C2. El botón azul Evaluar mi
vocabulario se mantiene al pie, con 76 px de alto en vertical, la línea
«24 preguntas» y espacio para los gestos del sistema.

Se han comprobado lint, 47 pruebas, build y npm run test:updates (dos ventanas,
cambio de versión, modo instalado simulado y uso sin conexión). Con npm run
test:mobile y la previsualización en 5281 se prueban en Chromium y WebKit
390×844, 375×667 y 1280×900, Día y Noche, con cuentas simuladas. Se comprueba
la navegación tras recargar, el cambio de altura visible, la ausencia de recarga
al arrastrar, el color solicitado y la apertura del cuestionario desde el botón.
Chromium simula también las áreas seguras en 390×844. Capturas en
`output/diccio/barras-movil/`. Queda por contrastar el aspecto de la barra del
sistema en teléfonos físicos.

Archivos principales: `index.html`, `src/main.jsx`, `src/viewport.js`,
`src/app.css`, `src/runtime.js`, `src/integration.js.txt` y `src/updates.js`.
Se retiran `src/pull-refresh.js` y las pruebas del gesto antiguo. Se adaptan
`test/updates.test.mjs`, `package.json`, `scripts/mobile-browser.mjs`,
`scripts/production-smoke.mjs` y las guías. Sin commit ni push.

## 16 · Mapa de la Ruta y compartir Diccio · 17 de diciembre de 2026

Publicado en https://diccio.latido.ch con el despliegue
`dpl_4ZDURcZGzvNev8fbY728PhgFZ3Ff`. Se verificaron la versión, 16 cerros,
48 nombres y los dos accesos a compartir en el dominio con sesión simulada.

La Ruta sustituye los puntos y el halo por dos cerros en cada etapa. Las curvas
siguen la semilla y la geometría de `topo()` del prototipo. El SVG es decorativo,
se desplaza con el camino y se recorta en los laterales. Las casillas llevan
contorno de tinta, sombra y nombre. Se conservan la ficha, el progreso, el
camino, las reglas de desbloqueo y la tarjeta de la siguiente partida.

Al comparar con el dibujo aparecieron cruces en giros cerrados. En esos casos
se acerca el nombre a su casilla o se desplaza lateralmente si precede a la copa.
El dibujo lateral se estrecha en las etapas 5 y 6. El área de toque incluye la
parte de la ficha que sobresale, sin cambiar los 124 px entre casillas.

En Yo, usar el botón junto a Ajustes o la tarjeta sobre el pie. Ambos abren
«Comparte Diccio» con el icono de marca ya incluido en `public/marca/`. WhatsApp
y Correo abren una invitación preparada. Copiar enlace copia el texto con la URL
y anuncia el resultado. Más aparece si existe `navigator.share`. El mensaje y
la dirección pública están en `src/share.js`. El teclado permite recorrer las
opciones en ambos sentidos y Escape devuelve el foco al botón de origen.

### Comprobación

Pasaron `npm run lint`, `npm test` (49 pruebas), `npm run build`, `npm run test:route`
y `npm run test:route-share`. Para repetir los recorridos, arrancar dev en 5280,
preview en 5281 y servir la carpeta de referencia `diccio/` en 8000. La galería
`output/diccio/16/index.html` empareja prototipo y app en Chromium. La carpeta
también contiene capturas de WebKit. Tamaños 390 × 844, 375 × 667 y 1280 × 900,
en Día y Noche. Se comparan las curvas SVG con la referencia y se comprueban
los nombres, los toques sobre la ficha, el movimiento reducido, la copa y la
segunda etapa. Se completó la primera etapa con teclado en ambos motores.
Se verificaron además las 48 posiciones activas en Chromium a 375 × 667,
incluyendo los 5 px de movimiento de la ficha.

Las pruebas de compartir verifican los destinos y el mensaje codificado.
Simulan el portapapeles, el rechazo de copia y la presencia o ausencia del menú
nativo. No envían invitaciones. El selector de aplicaciones depende del teléfono.

Archivos de la tarea en `apps/diccio/`

- `src/topography.js`, `src/share.js`, `src/runtime.js`, `src/integration.js.txt`.
- `src/design.css`, `src/app.css`.
- `package.json`, `test/route-share.test.mjs`, `scripts/route-share-browser.mjs` y esta guía.

Sin commit ni push. Sin cambios de cuentas, base de datos ni dependencias.

## 17 · Palabras en el móvil y «Tú y los demás» · 17 de diciembre de 2026

### Qué se puede probar

1. Entra en Yo › Notificaciones o abre `/yo/notificaciones`. Toca la tarjeta de la pantalla bloqueada para ver otra palabra. Elige de una a cinco palabras, el intervalo y Las dos, Nuevas o Repaso. Cambia el fondo en Yo y vuelve a abrir la vista previa.
2. Pulsa «Probar una notificación». El aviso usa la misma palabra, se cierra a los cinco segundos y abre su ficha si lo pulsas. El recordatorio de la racha conserva su horario y días. Desactiva ambos interruptores y comprueba «Desactivadas» al volver a Yo.
3. En la bienvenida, elige la cantidad y recarga antes de continuar. Se recupera el borrador más reciente. Los ajustes antiguos conservan la racha y se completan con tres palabras, de 09:00 a 21:00, de ambos tipos.
4. Acierta una palabra en un juego y revisa en Yo los filtros de «Tú y los demás». Cada palabra se cuenta una vez por juego. En Aleatorio cuenta el modo de la pregunta. Los aciertos anteriores sin modo quedan en Todos los juegos. Al sincronizar se unen las marcas `w.am` de los dispositivos.

### Alcance

Solo se ha hecho la parte A. Las preferencias y marcas usan el JSON de progreso existente. La vista previa sigue la petición explícita de esta tarea, con el artículo delante y el ejemplo tras el significado. Se ha añadido una aclaración sobre el aviso de prueba y se ha compactado la bienvenida en pantallas bajas.

No se pide permiso al navegador ni se envían avisos del sistema. `obtenerReparto(juego)` devuelve `null`. La app pública muestra el número propio y «Pronto podrás compararte con quienes juegan en Diccio». Las barras, la media y el porcentaje solo se han ejercitado con un reparto inyectado por Playwright en el servidor local de desarrollo.

### Verificación

Ejecutar `npm run lint`, `npm test` (56 pruebas) y `npm run build`. Para `npm run test:notifications`, tener en marcha dev en 5280, preview en 5281 y el servidor del diseño en 8000. La galería `output/diccio/17/index.html` compara app y diseño en Chromium a 375 × 667, 390 × 844 y 1280 × 900, en Día y Noche. También hay capturas de WebKit a 390 × 844 en Día. Las pruebas usan cuentas simuladas, teclado y movimiento reducido. Incluyen los dos fondos, 1 y 5 palabras, el interruptor apagado, la racha, el aviso y su ficha, el paso de bienvenida y los tres estados de la comparación.

### Archivos de la tarea

- Interfaz y estado en `src/main.jsx`, `src/runtime.js`, `src/integration.js.txt`, `src/notifications.css`, `src/notifications.js`, `src/comparison.js` y `src/progress.js`.
- Pruebas en `test/notifications.test.mjs` y `scripts/notifications-browser.mjs`. Nuevo comando en `package.json`.
- Esta guía, [la propuesta del servidor](NOTIFICACIONES.md) y las capturas en `output/diccio/17/`.

Publicada la parte A en [diccio.latido.ch](https://diccio.latido.ch/yo/notificaciones) mediante el despliegue precompilado `dpl_JDw6X72pX77DSmWbejdv2sJhPPQY`. La verificación de producción pasó en la web pública. Con la sesión y las solicitudes a Supabase simuladas se acertó una pregunta, se comprobó el contador después de recargar y se abrió la ficha desde la prueba del aviso. No se probó entrega al sistema operativo, que depende de la parte B.

Sin commit ni push. No se han creado tablas, políticas, RPC, claves, funciones programadas ni dependencias.

## 18 · Formato de diccionario y frases desplegables · 17 de diciembre de 2026

### Prueba en el móvil

1. En [Descubre](https://diccio.latido.ch/descubre), busca un sustantivo. «See, der» conserva la coma en negrita y el artículo en peso 400. Con Artículos en color desactivado hereda el color del texto. Escuchar pronuncia «See».
2. Pulsa las comillas para mostrar la frase. Vuelve a pulsarlas para ocultarla. Con teclado, usa Tab desde Escuchar y luego Enter o Espacio. El nombre, `aria-expanded` y la visibilidad cambian juntos. Sin ejemplo no hay botón. El ejemplo respeta Traducir los ejemplos, y en la ficha se mantiene visible.
3. Comprueba la palabra en el menú de tres puntos, la ficha, A una lista, Mochila › Vistas, las tarjetas y el resultado de una partida. Der, die, das oculta el artículo hasta responder. Las frases alemanas y la información gramatical conservan su orden natural.
4. En [Notificaciones](https://diccio.latido.ch/yo/notificaciones), compara la vista previa y «Probar una notificación». El aviso y la bienvenida muestran «Termin, der» y «cita», sin ejemplo. El envío del sistema sigue pendiente de la parte B. Su propuesta ya recoge el nuevo formato.

### Verificación y capturas

Pasaron `npm run lint`, `npm test` (60 pruebas), `npm run build`, `npm run test:lema` y `npm run test:route`. La Ruta se completó hasta desbloquear la segunda etapa en Chromium y WebKit con teclado. La prueba de la compilación comprueba también el modo sin colores ni traducciones, la animación de 0,25 s, la hoja de listas y el aviso de prueba con sesión simulada.

Para repetir la comparación, iniciar `npm run dev` en 5280 y servir la referencia original en 8000. Ejecutar `npm run test:lema`. La prueba fija el orden de las palabras en memoria sin modificar los datos ni el diseño. La [galería local](output/diccio/18/index.html) contiene las parejas de Chromium a 375 × 667, 390 × 844 y 1280 × 900, en Día y Noche, con Claro y Alpes de noche. WebKit se comprueba a 390 × 844. Se guardan 234 capturas en `output/diccio/18/`, excluidas de Git.

### Archivos de la tarea

- Formato, voz y ejemplos en `src/lema.js`, `src/runtime.js` y `src/integration.js.txt`. Preguntas y opciones en `src/game-rules.js`.
- Estilos en `src/design.css` y `src/app.css`. Las comillas tienen un círculo de 38 px y un área táctil de 44 px. El texto de la ficha se ajusta para evitar separar la última letra de Aufenthaltsbewilligung. En `src/navigation-view.js.txt` solo se normalizó el final de archivo.
- Pruebas en `test/lema.test.mjs`, `scripts/lema-browser.mjs`, `scripts/route-browser.mjs`, `scripts/levels-voice-browser.mjs` y el comando en `package.json`.
- Documentación en `NOTIFICACIONES.md` y `IMPLEMENTACION.md`.

La publicación autorizada utiliza dos pasos independientes, el push a `origin/diccio` y el despliegue precompilado al proyecto Vercel `diccio`. El proyecto sigue sin integración automática con Git. La compilación verificada lleva la versión `2026-12-17T07:52:25.269Z`. No se modifica la rama principal ni se aplican cambios en Supabase.

## Atrás en Descubre

Si Descubre es la entrada a la app, Atrás cierra primero la hoja, la pantalla superpuesta o la frase visible. En la tarjeta sin nada abierto mantiene la palabra y muestra «Pulsa Atrás otra vez para salir» durante 2,3 segundos. Una segunda pulsación en ese plazo deja actuar al sistema. Al llegar desde otra pestaña se conserva el historial normal de navegación.

El control está en `src/discover-back.js`, integrado en `src/runtime.js` y `src/integration.js.txt`. Se activa al restaurar la sesión. En Android aprovecha también las solicitudes de cierre nativas donde el navegador las ofrece. No fuerza el cierre de la aplicación.

Para comprobarlo con `scripts/discover-back-browser.mjs`, compilar, iniciar la vista previa en 5281 y ejecutar `npm run test:discover-back`. Se simulan una cuenta y una página anterior en Chromium y WebKit. Probar también con el gesto físico de Android al abrir la PWA desde el icono.

## Revisión 18 · Artículo en píldora

Esta revisión sustituye el formato anterior de los títulos grandes. En Descubre y en Tarjetas aparece el artículo en una píldora de 16 px sobre el sustantivo. En la vista previa final de la bienvenida mide 12 px. El tamaño del título de Descubre se calcula solo con la palabra. Los verbos, adjetivos y expresiones van sin píldora. En las líneas de texto se conserva «See, der» y el audio pronuncia solo «See».

La ficha mantiene visibles las dos acciones en una línea. «Me gusta» alterna entre el botón azul y «Te gusta» con el corazón rojo, conserva el foco y comunica el estado con `aria-pressed`. En Alpes de noche se recuperó la transparencia del diseño. El aviso de prueba sigue mostrando solo el significado. La entrega Web Push sigue pendiente.

Pasaron `npm run lint`, `npm test` (61 pruebas), `npm run build` y `npm run test:lema`. La prueba de navegador necesita el servidor de desarrollo en 5280 y el diseño en 8000. Compara Chromium a 375 × 812, 390 × 844 y 1280 × 900 en Día y Noche, y WebKit a 390 × 844 en Día. Incluye la palabra larga, un verbo, el teclado y los dos estados del corazón.

[Las seis capturas](output/diccio/18/seis.html) siguen el orden de la referencia. La [galería](output/diccio/18/index.html) compara cada vista con el HTML. No se aprecia ninguna diferencia de composición relevante. La referencia es un montaje ampliado y las capturas se guardaron a tamaño nativo. Puede variar el suavizado del texto y de las transparencias. Se mantiene el ajuste de espaciado en títulos largos de la ficha para evitar cortes.

Archivos modificados en esta revisión `src/lema.js`, `src/runtime.js`, `src/design.css`, `src/app.css`, `test/lema.test.mjs`, `scripts/lema-browser.mjs` y esta guía. El titular autorizó el commit, el push a `origin/diccio` y la publicación en `diccio.latido.ch` de la compilación `2026-12-17T10:28:46.349Z`.

## Pronunciación sin artículo

La voz lee solo la palabra en Descubre, al deslizar, en las fichas, Mochila, Tarjetas y los juegos. El artículo sigue visible. «Escucha y elige» evita ofrecer la misma palabra con artículos diferentes. Se mantienen las expresiones completas.

## Pendiente del titular

Autorizar, si procede, la parte B descrita en [NOTIFICACIONES.md](NOTIFICACIONES.md). La propuesta usa una cuenta con un dispositivo de envío activo, Web Push con claves propias, programación en Supabase y agregados por juego a partir de 50 personas.

DNS y certificado ya comprobados. Quedan las pruebas con una cuenta propia:
recepción del correo de confirmación y recuperación, consentimiento de Google
e instalación en Safari/Chrome físicos. No se crearon usuarios ni se enviaron
correos de prueba en producción. No hace falta ninguna acción adicional de DNS.

## 19 · Tarjeta, pronunciación y ampliación A1–C2

Descubre reúne Escuchar, Frase y Guardar debajo del significado. El menú superior abre la ficha, las listas y la opción de compartir. La esquina roja identifica las entradas suizas y la bandera alemana acompaña el equivalente estándar. La ficha y la tarjeta comparten el estado de Guardar. Mochila abre Guardadas por defecto, también con enlaces antiguos. Al cargar o sincronizar se incorporan los identificadores de `favs` a `repaso` sin duplicados y se vacía la colección anterior. La sincronización conserva las bajas más recientes.

El test, las opciones de vocabulario, las respuestas y las tarjetas de repaso usan una píldora para el artículo. Der, die, das lo oculta hasta responder. La lectura en grafía española es orientativa y se calcula en `src/guide.js`. El audio usa la palabra original sin anteponer el artículo. Las listas y la ficha mantienen el formato de diccionario.

El catálogo pasa de 1.289 a 3.089 entradas. Cada nivel suma 200 en alemán estándar y 100 en dialecto. Hay 483 sustantivos nuevos y 1.317 expresiones, de las que 600 son variantes suizas con equivalente estándar. Se incluyen 379 plurales y se han modificado 269 significados previos. Los niveles son orientativos. Las formas dialectales pueden variar localmente y quedan pendientes de revisión por hablantes nativos.

| Nivel | Entradas totales |
| --- | ---: |
| A1 | 561 |
| A2 | 501 |
| B1 | 503 |
| B2 | 507 |
| C1 | 507 |
| C2 | 510 |

Para regenerar los JSON, ejecutar `python -B scripts/build-vocabulary.py` desde `apps/diccio`. Las fuentes están en `content/serie19.txt`, `content/plurales19.json` y `content/significados.json`. El generador `scripts/series19.py` combina los sustantivos con sus verbos y produce ejemplos bilingües. Conserva los identificadores anteriores. Los cambios no requieren migraciones de Supabase.

### Comprobación

- Ejecutar `npm run lint`, `npm test` y `npm run build`. Vite avisa del tamaño del vocabulario, unos 138 kB comprimidos.
- Con Vite en 5280 y la maqueta en 8000, ejecutar `npm run test:lema`, `npm run test:levels-voice` y `npm run test:route`. Revisar `output/diccio/19/index.html`. Las capturas se guardan localmente.
- Comparar a 375 × 812, 375 × 667, 390 × 844 y 1280 × 900. Probar Guardar desde la ficha y la tarjeta y comprobar los cuatro apartados en Mochila. En Yo, abrir Nivel y dificultad y hacer la prueba de 24 preguntas.
- Respecto a la referencia, la lectura sencilla sustituye a la transcripción IPA, se han abreviado significados y el historial de prueba tiene otro orden y recuento. Los ejemplos largos admiten desplazamiento interno en pantalla pequeña.
- Tras publicar ejecutar `node scripts/production-smoke.mjs`. Se usan sesiones simuladas para comprobar la interfaz sin crear cuentas reales.

### Revisión del español de A1 a C2

Revisadas las 3.089 entradas. Cambian 697 significados y 821 ejemplos en español. Se conservan los identificadores, los niveles y el contenido en alemán. Las traducciones que dependen de la combinación de verbo y sustantivo se editan en `content/expresiones-es.json` con la expresión alemana como clave. El generador aplica la misma traducción a la variante suiza y ajusta los pronombres de los ejemplos. Para comprobarlo, buscar «pérdida de ingresos» y abrir las fichas de «den Ertragsausfall ausgleichen» y «de Ertragsuusfall uusgliiche».

## 20 · Solo palabras y ejemplos de uso

El catálogo activo tiene 3.089 palabras distintas, 611 de ellas de suizo alemán. Se sustituyeron 1.404 expresiones por sustantivos de una sola palabra del mismo nivel y variedad lingüística. Se cambiaron 1.442 ejemplos alemanes de las tarjetas anteriores y se añadieron los ejemplos bilingües de las nuevas. Las palabras sueltas de saludo o cortesía siguen disponibles como interjecciones.

`content/expresiones-ocultas.json` conserva las 1.404 entradas originales con sus identificadores y ejemplos. Está fuera del paquete de Vite. Para volver a ofrecerlas, incorporar el archivo al catálogo activo y volver a habilitar el tema en el menú. El progreso antiguo mantiene los identificadores. Las listas, búsquedas y contadores filtran las tarjetas ocultas. Las entradas personales con varias palabras quedan almacenadas y ocultas y el formulario pide una sola palabra.

`scripts/build-vocabulary.py` utiliza `scripts/words20.py` y las fuentes `content/palabras20.txt`, `content/ejemplos20.txt` y `content/escenas20.txt`. En los ejemplos agrupados, `#` indica nominativo, `@` acusativo, `%` dativo y `~` forma sin artículo. La marca entre asteriscos mantiene el resaltado y la pregunta de hueco. Los ejemplos comparten estructuras por situación. La pronunciación escrita sigue siendo aproximada. Las formas regionales necesitan revisión por hablantes nativos. Los sustantivos nuevos sin plural documentado no participan en El plural.

Se verificó la integridad de los datos anteriores y el reparto por nivel. Ejecutar `npm run lint`, `npm test`, `npm run build` y, con Vite en 5280, `node scripts/words20-browser.mjs`, `npm run test:route` y `npm run test:lema`. Esta última prueba también necesita la maqueta en 8000. Se comprobó la altura de todas las tarjetas abiertas a 375 × 667. La compilación avisa del tamaño del vocabulario, unos 159 kB comprimidos.

## 20 y 21 · Fondos, lectura, Ruta y avisos locales

Trabajo local en la rama `diccio`. Sin cambios en Supabase, Vercel ni en otras aplicaciones.

- `public/fondos/` contiene los 13 SVG del paquete sin modificaciones, verificados por SHA-256. `src/backgrounds.js` migra los identificadores en el progreso local, la bienvenida y las fusiones de cuenta. Los siete fondos de la tarea 20 se mantienen en orden entre Tu foto y los cuatro animados. Los paisajes y sus capas se cargan como imágenes independientes. El service worker los incluye en la compilación.
- `src/photo.js` procesa la foto en el dispositivo y guarda el JPEG en IndexedDB por usuario. En el progreso solo queda el identificador del fondo. La luminosidad se obtiene localmente. Otro dispositivo sin imagen usa Claro. Se puede cambiar o quitar desde la bienvenida y desde Yo.
- `src/runtime.js`, `src/integration.js.txt`, `src/viewport.js` y `src/app.css` integran el selector, las vistas previas y el tono del fondo. La tarjeta tiene más opacidad para mantener el contraste. En móviles altos con la frase abierta cambia de posición según el paisaje. El recorte centrado puede ocultar detalles en pantallas anchas o bajas. La opción Menos animaciones omite la capa móvil.
- `src/fit.js` mide la palabra con su fuente al montar, añadir palabras o cambiar de tamaño. `src/notifications.css` deja margen a ambos lados de las etiquetas de comparación.
- `src/game-rules.js` usa el nivel actual en cada etapa, con A1 para principiantes desde cero. Mantiene las casillas superadas. Si falta vocabulario del tema se completa el conjunto con palabras del mismo nivel. La etapa de suizo alemán conserva su filtro.
- `src/daily-alerts.js` y `public/sw.js` permiten activar avisos desde Yo en una compilación con service worker. Se revisa la hora local cada 20 segundos y al volver a la app. Se guardan los turnos enviados por dispositivo, cuenta y fecha. Se usa el número elegido de 1 a 5 y el horario configurado. El recordatorio de racha va aparte. El aviso abre la ficha al tocarlo. Al suspenderse o cerrarse la app se pueden perder turnos. Para entrega en segundo plano falta el permiso para Web Push descrito en `NOTIFICACIONES.md`.

### Comprobaciones

Desde `apps/diccio` ejecutar `npm run lint`, `npm test` y `npm run build`. Pruebas en `test/backgrounds.test.mjs` y `test/notifications.test.mjs`. Con Vite local en 5280 ejecutar `node scripts/landscapes-browser.mjs`. Con la vista previa del build en 5281 ejecutar `node scripts/daily-alerts-browser.mjs`. Ambos usan cuentas simuladas. El segundo intercepta la presentación de avisos del sistema y comprueba la deduplicación y los márgenes. Se actualizaron las referencias a los fondos antiguos en los scripts de apariencia, lema, notificaciones y comprobación de producción.

Capturas locales en `output/diccio/20/` y `output/diccio/21/`. Chromium a 375 × 812, 390 × 844, 375 × 667 y 1280 × 900, Día y Noche. Medición de contraste de texto sobre capturas a 375 × 812. Prueba de desplazamiento con CPU ralentizada ×4, sin medición de fotogramas. Falta comprobar la galería y la entrega de avisos en móviles físicos.

## Publicación de 20 y 21 y activación posterior de Web Push

El titular autorizó activar, hacer commit y push. Se activaron en Supabase `infra/002-push.sql` y `infra/supabase/functions/diccio-push/index.ts`. La clave de `src/push-key.js` es pública. `scripts/push-catalog.mjs` genera el módulo de la función a partir de las reglas y las palabras activas. Ver `NOTIFICACIONES.md`. Verificados el rechazo sin credenciales, los privilegios, la ejecución de Cron y el cifrado y firma de un aviso sintético sin entrega real.

## 22 · Vocabulario y reparto de temas en toda la app

Se añadieron 2.148 palabras al catálogo de 3.089. Las 5.237 entradas tienen ID propio. Se mantienen los identificadores anteriores y el archivo de expresiones ocultas. Las 102 combinaciones de 17 temas y seis niveles tienen contenido. El recuento de `content/recuento.csv` cuenta los filtros de gramática y helvetismos, que se solapan con los temas de uso. Solo Der, die, das llega a 321 por nivel. No se han duplicado entradas para igualar cantidades. La asignación de nivel es orientativa. Se han usado ejemplos y familias de palabras con estructuras compartidas, sin una revisión lingüística externa de todas las entradas.

Para regenerar, ejecutar `python -B scripts/build-vocabulary.py`. Los datos nuevos están en `content/temas22.txt`, `content/familias22.txt` y `content/perfekt22.json`. El generador produce las palabras, los recuentos y los temas de `src/data`. Ejecutar `node scripts/push-catalog.mjs` y desplegar diccio-push según PRODUCCION.md para actualizar los avisos.

Descubre, juegos y retos alternan los temas disponibles. En la Ruta los mazos se barajan en cada visita sin reiniciar las casillas. Las tarjetas y partidas por tema usan el nivel activo, salvo que se elija explícitamente otro nivel. El test sigue evaluando cuatro palabras de cada nivel de alemán estándar. En los repasos personales se mantienen los conjuntos elegidos. Los avisos favorecen temas distintos durante el día. Escucha evita dialecto y usa el ejercicio de significado si no hay voz. El plural requiere un plural registrado. Los verbos nuevos de alemán estándar incluyen su forma de pasado.

Comprobaciones con `npm run lint`, `npm test`, `npm run build`, `node scripts/words20-browser.mjs` y `node scripts/topics22-browser.mjs` con Vite en el puerto 5280. Capturas en `output/diccio/22/`. Probado en Chromium y WebKit a 375 × 667, 390 × 844 y 1280 × 900 con cuentas simuladas.

## 23 · Límite de dos palabras seguidas por tema

`src/rotation.js` tiene en cuenta la palabra del día y las tandas anteriores de Descubre. `src/runtime.js` aplica la selección de temas a las partidas generales y retos. Si ningún tema elegido permite el ejercicio, se conserva el banco del nivel. `src/game-rules.js` reconstruye el historial en orden y prioriza cambiar de tema incluso si debe recuperar una palabra ya usada. En ejercicios de un tema o con una sola categoría apta se puede continuar. El test conserva sus bloques de cuatro preguntas de temas diferentes por nivel.

`test/topics22.test.mjs` comprueba las transiciones entre 15 tandas, los siete modos y el caso de un único tema apto. Pasaron lint, 78 pruebas, build y `node scripts/topics22-browser.mjs` en Chromium y WebKit.

## 23 · Aprendizaje y viaje por Suiza

Las cuatro fases comparten `src/runtime.js`, `src/integration.js.txt` (copia del adaptador), `src/rewards.css`, `src/rewards.js`, `test/rewards.test.mjs` y `scripts/rewards-browser.mjs`.

1. **Vocabulario y nivel.** Yo muestra los estados, metas y exámenes secuenciales A1–B1. El test orientativo cambia el perfil. El cursor solo suma colores con exámenes. `src/progress.js` fusiona los cinco últimos días de acierto, máximos de avance, niveles, mañanas y primera fecha de cada medalla. El bloque g y los días w[id].d viajan con el progreso existente. `src/daily-alerts.js` y `src/notifications.js` usan el mismo nivel efectivo. Sin cambios de esquema.
2. **Ruta.** Cada copa entrega una postal con un recorte del paisaje original. Hay ocho etapas y una postal final. El fondo anterior se conserva mientras esté seleccionado. Al cambiarlo, se vuelve a aplicar la regla de desbloqueo. La bienvenida ofrece solo foto, Claro y Oscuro.
3. **Medallas.** Las 13 reglas usan los datos de `src/data/progreso.json`. Al cerrar el juego se presentan los premios en orden, con foco en la acción principal. Las cuentas antiguas conservan sus aciertos. Los días de acierto y contadores sin historial empiezan a registrarse con esta versión.
4. **Situaciones.** Se usa el selector de dos botones de 23-selector.png del segundo encargo. Juega propone un tema opcional por semana ISO, repetible si ya se tienen todos los de nivel adecuado. Hay ocho situaciones, con tarjetas, Aleatorio y seis momentos cada una. En Mochila se pueden consultar las chuletas o ver los pasos. La pronunciación requiere pulsar el altavoz, salvo las preguntas de escucha.

**Datos.** El paquete original de palabras y temas está en `content/23/`. El generador `scripts/build-vocabulary.py` conserva 16 entradas equivalentes y añade 9 de las 25, para 5.246 en total. Mantiene `src/data/palabras.json`, `src/data/temas.json`, `src/data/situation-ids.json` y `content/recuento.csv`. La referencia «sich anmelden» utiliza la palabra activa «anmelden». Se actualizó `test/series19.test.mjs` para separar la nueva serie. Para actualizar los avisos se genera el catálogo con `node scripts/push-catalog.mjs` antes de desplegar diccio-push.

**Comprobación.** Ejecutar `npm run lint`, `npm test` y `npm run build`. Con Vite en 127.0.0.1:5280, ejecutar `node scripts/rewards-browser.mjs 1 2 3 4`. Se usa una sesión simulada en Chromium. Las capturas se guardan en `output/diccio/23/{1,2,3,4}`, en ambos temas a 375 × 812, 375 × 667, 390 × 844 y 1280 × 900. `node scripts/production-smoke.mjs` comprueba también el dominio publicado con sesión simulada.

Las palabras, los recuentos, la situación semanal y el avance pueden diferir del ejemplo del diseño. Los nombres largos del selector se acortan en pantalla y conservan el nombre accesible completo. Queda la verificación en teléfonos físicos con VoiceOver y TalkBack y la sincronización de logros con una misma cuenta real.

## 24 · Nivel automático y adaptación

El test tiene doce preguntas en tres bloques de cuatro, con tres aciertos para pasar cada bloque. El último combina B1 y B2 y otorga como máximo B1. La bienvenida deja empezar desde cero o iniciar el test. El resultado se guarda automáticamente y repetir excluye las doce preguntas anteriores. Un nivel anterior, incluso C1 o C2, se conserva hasta repetir la evaluación.

Los colores del primer test y los de evaluaciones ya guardadas se acreditan sin reiniciar la Ruta. Una repetición cambia el perfil y conserva los premios. Los exámenes aprobados se guardan aparte en g.exams y fijan un mínimo para la práctica. Los objetivos se limitan a 100, 150 y 200 palabras. Con diez o más vistas el examen usa ese subconjunto.

Descubre mezcla siete actuales, dos del siguiente nivel y una anterior por decena cuando hay suficientes. Prioriza palabras nuevas y alterna temas. Situaciones, partidas, Ruta y tarjetas comparten el filtro de dificultad. Las listas y los fallos conservan sus propias palabras.

Pruebas con Vite en 5280 mediante `node scripts/adaptation-browser.mjs` y `node scripts/topics22-browser.mjs`. Capturas locales en output/diccio/24 y output/diccio/25. La referencia usa un catálogo menor y un usuario de ejemplo, por eso cambian los contadores, los objetivos y los textos de descripción de nivel.

## 25 · Auditoría inicial A1

Ver FUENTES.md y los informes en output/diccio/25. El catálogo publicado se mantiene en 5.246 entradas. El paquete de vocabulario sigue ocupando 257,65 kB gzip. No hay incremento por datos ni cambio de carga. Las tandas editoriales quedan pendientes de revisión.

`npm run palabras:validar` informa de los defectos del catálogo existente y devuelve un código de error mientras queden incidencias. Faltan 5.104 IPA, 1.863 plurales y 65 pasados. Tres ejemplos superan diez palabras y hay tres usos de eszett en dos notas y una variante alemana. No se han completado automáticamente. La guía de pronunciación visible sigue siendo la simplificada.

## 26 · Revisión de A1 a C2

La evaluación pasa a 24 preguntas de reconocimiento, cuatro por nivel. Se alcanza el último bloque consecutivo con al menos tres aciertos de cuatro. El primer resultado da los colores hasta ese nivel. Repetir actualiza el perfil y conserva los colores, que también se pueden obtener por examen hasta C2. Los exámenes usan los mismos criterios de diez preguntas, tres vidas y ocho aciertos. Se mantiene el tope de 200 palabras desde B1. En juegos generales, retos, Ruta y situaciones se intenta practicar el nivel actual en tres de cada cuatro turnos y repasar en el cuarto, respetando tipos, temas y palabras disponibles.

Se conservaron los 5.246 identificadores y se añadieron 60 entradas. Cambiaron de nivel 325 palabras, entre ellas 52 de suizo alemán. Hay 1.022 en A1, 832 en A2, 890 en B1, 853 en B2, 876 en C1 y 833 en C2. Los recuentos por tema están en `content/recuento.csv`. La carga de vocabulario pasó de 257,65 a 303,04 kB gzip. El fichero descargable de atribución léxica queda fuera de la precarga del service worker.

Para regenerar el banco ejecutar `python -B scripts/build-vocabulary.py` y `node scripts/push-catalog.mjs`. El generador aplica `scripts/review26.py` después del catálogo anterior y recalcula los temas gramaticales. Las fuentes y los criterios están en FUENTES.md. En `output/diccio/26/` quedan capturas, muestras de 40 entradas por nivel y el listado de cambios de nivel. Se comprobó el recorrido con cuentas simuladas en Chromium y WebKit.

La validación estricta del catálogo histórico aún devuelve incidencias. Faltan 1.076 IPA de alemán estándar y 705 de dialecto. Quedan 629 plurales y 65 pasados dialectales por verificar. Las 60 nuevas fichas tienen IPA, ejemplo bilingüe y flexión cuando corresponde. La lectura simplificada de la interfaz sigue independiente del campo IPA. La revisión automática no reemplaza una revisión lingüística nativa.

## 27 · Situaciones en Descubre

Las ocho situaciones incorporan vocabulario relacionado del catálogo en `src/data/descubre-situaciones.json`. El selector muestra el nivel efectivo y el tamaño del grupo. Se usan las palabras de ese nivel y, si hay menos de ocho, se completa con repaso del nivel anterior. A0 practica con A1. El filtro se aplica al seleccionar, al volver a la última situación y al deslizar desde su ficha. Los pasos y las chuletas mantienen sus listas originales. Se probaron las 48 combinaciones del selector en Chromium con perfiles simulados.

## 27 · Selector de palabras en Descubre

Temas y Situaciones cambian de modo. Pulsar el activo conserva la vista. Sin situación previa, Situaciones abre la hoja para elegir la primera. Se reutilizan el recuento de temas y la última situación guardada. La media pastilla muestra la selección, abre la hoja activa y recupera el foco al cerrarla. Con cero temas o todos seleccionados indica «Todos los temas».

Se verificaron `npm run lint`, `npm test` (110 pruebas) y `npm run build`. Con Vite en el puerto 5280, `node scripts/selector-browser.mjs` comprueba los cambios de selección, Tab, Enter, Espacio, el retorno del foco y la posición del selector y el anillo en Chromium y WebKit.

Capturas en `output/diccio/27/` y recortes del prototipo en `referencia/`, a 375 × 812, 390 × 844, 375 × 667 y 1280 de ancho, en Día y Noche con Claro y Oscuro. El perfil de prueba B2 tiene palabras y progreso distintos del prototipo. No se apreciaron diferencias de diseño en el selector.

## 28 · Ficha de cada palabra

La ficha común de Descubre, Mochila, respuesta de juego y enlace de notificación presenta el artículo, la palabra, el audio y la traducción centrados. En la respuesta se abre al tocar la palabra. La ayuda del estado queda en el título y en el nombre accesible de la etiqueta junto al tema y al nivel. La esquina suiza reutiliza la de Descubre. Se conservan las acciones de lista, guardado y eliminación de palabras propias.

La ficha usa la transcripción del catálogo cuando existe y muestra «Escuchar» en los demás casos. Solo al pulsar su botón se pide audio con el artículo. El resto de la app mantiene su lectura sin artículo. El tamaño parte de 24 a 38 px y se ajusta al ancho disponible. Las notas y formas gramaticales aparecen solo cuando hay datos.

Verificación local con npm run lint, npm test (111 pruebas), npm run build y node scripts/word-fit-browser.mjs. La compilación mantiene el aviso de tamaño del vocabulario. Para reproducir la comparación, sirve la app con Vite en 127.0.0.1:5280 y el paquete de diseño en 127.0.0.1:8000. Ejecuta node scripts/word-sheet-browser.mjs. Usa cuentas y voz simuladas en Chromium y WebKit. Prueba teclado, orden de foco, audio, entradas a la ficha, una expresión sin detalles y cinco palabras en Día y Noche. Comprueba el enlace que abre una notificación, sin enviar avisos reales.

Capturas de Chromium en output/diccio/28/ y las correspondientes del HTML de diseño en referencia/ con el mismo nombre. Tamaños de 375 × 812, 390 × 844, 375 × 667 y 1280 × 900. La ficha conserva los datos reales de Diccio. En el catálogo, «Grüezi» figura como interjección, «Ausweis» tiene nivel A1 y una traducción más breve, y la nota de «gehen» explica la doble ese con otra redacción. El contenido detrás de la hoja puede variar. Se ha oscurecido el texto secundario y el color del artículo de día para mejorar el contraste.

## 29 · Nueva organización de Yo

El perfil reúne la ficha, el nombre, el nivel y la racha. El botón de Ajustes mantiene Mi cuenta en Tu cuenta. Los ocho ajustes rápidos reutilizan las acciones de la aplicación. La semana, el avance de nivel, el vocabulario y la comparación aparecen antes de las medallas y las nueve postales. El botón de compartir abre la misma hoja que antes.

La tarjeta de comparación siempre resume Todos los juegos. La hoja permite seleccionar otro juego y mantiene la nota de privacidad. En producción obtenerReparto sigue sin proporcionar una distribución agregada. La tarjeta muestra el recuento real de aciertos, sin inventar un percentil, una media ni un número de usuarios. Para el contraste visual, solo el navegador de pruebas recibe una distribución de ejemplo. La aplicación sigue requiriendo una cuenta. La fila de invitado se comprueba simulando ese estado, sin cambiar el acceso.

Se ejecutaron npm run lint, npm test (111 pruebas) y npm run build. Con la aplicación en 127.0.0.1:5280 y el diseño en 127.0.0.1:8000, node scripts/profile-browser.mjs comprueba el orden, los dos estados del perfil, los ocho botones, los cambios de valores, el teclado, la hoja, el nombre largo y el nivel C2 en Chromium y WebKit. En output/diccio/29/ hay 64 capturas de Chromium y otras 64 del diseño en referencia/, con Día y Noche, perfiles nuevos y con progreso, a 375 × 812, 390 × 844, 375 × 667 y 1280 × 900. Los objetivos del examen y las cifras del ejemplo varían según el catálogo y el progreso.

## Nivel y práctica unificados

El perfil conserva el mayor nivel acreditado por el test, los colores o los exámenes al abrir y al sincronizar. Desde cero se practica A1. Con A2 se conservan dos colores y se practica B1. Al terminar C2 se sigue practicando C2. Si falta el siguiente curso se mantiene el repaso.

Descubre reserva una de cada cinco palabras al nivel anterior y los juegos una de cada cuatro preguntas si hay material. Con al menos 20 respuestas del curso y más fallos que aciertos, Yo ofrece aumentar el repaso a la mitad. La preferencia solo se aplica al curso actual.

Yo permite practicar palabras pendientes de todos los temas del curso. Para acceder al examen hay que saber el 80 % del vocabulario de ese nivel, redondeado hacia arriba, respetando la preferencia de suizo alemán. Se aprueba con 8 de 10. Los avisos usan el curso en práctica.

Para verificar el flujo con Vite en el puerto 5280, ejecutar `node scripts/adaptation-browser.mjs`. Para publicar avisos, regenerar el catálogo con `node scripts/push-catalog.mjs` y desplegar diccio-push.

## 30 · Ruta suiza

### Fase 1 · Pantalla compartida

La pestaña se recuerda en el dispositivo con `diccio.route`. La cabecera utiliza el desplazamiento del mapa y un fotograma por actualización. La etapa se calcula mediante los títulos reales. La tarjeta de Jugar muestra el avance de la etapa. Al acabar Tu ruta, Ver abre la Ruta suiza.

### Fase 2 · Seis regiones

`src/data/ruta-suiza.json` usa los identificadores del catálogo local. De las 42 entradas desde Sali, nueve coincidían con palabras ya disponibles. Se conservan sus identificadores y niveles para mantener las estadísticas, con las equivalencias alemanas del paquete. Se añaden 33 entradas y se recuperan Merci vielmal y Uf Widerluege, necesarias para Züri. Estas expresiones regionales son la excepción a la regla de palabras sueltas. En total hay 49 entradas distintas en las seis etapas y 5.341 en el banco. Los recuentos de temas se basan en ese banco. En `public/disenos/sellos/` están los seis SVG originales.

La primera etapa es libre. A partir de la segunda se necesita B1 y la etapa anterior. Las preguntas siguen el orden regional y omiten entradas incompatibles con el ejercicio. Se usan distractores de la misma variedad y se excluye el dialecto de Escucha y elige. El progreso `g.rs` guarda de 0 a 6 casillas por índice de etapa dentro del JSON existente. Al fusionar se toma el máximo de cada etapa. No requiere cambios de base de datos.

### Fase 3 · Premios

Los sellos y la esquina suiza se derivan de las etapas acabadas. Solo se encolan celebraciones al avanzar. La última entrega el sello, la ficha y la medalla Chuchichäschtli. La cuadrícula existente ya tenía siete columnas. En Yo se incluye la fila de sellos tras las postales y la invitación desde B1. A diferencia del prototipo, se mantiene debajo el avance y examen de B2 a C2. Las pestañas tienen 44 px de alto para facilitar el toque, cuatro más que el diseño. La esquina se pinta con un degradado hasta el borde exterior sobre el blanco y el aro de la ficha.

### Comprobación local

Ejecutar `npm run lint`, `npm test` y `npm run build`. Con Vite en 127.0.0.1 y puerto 5280, ejecutar `node scripts/swiss-browser.mjs`. El recorrido usa una cuenta simulada, completa las 36 casillas, recarga, verifica el acceso, el orden de los premios, el teclado y la posición de la casilla actual. Las capturas de Chromium están en `output/diccio/30/{1,2,3}/`, con muestras del HTML de diseño en las subcarpetas `referencia/`. También se comprobó el perfil con `node scripts/profile-browser.mjs` en Chromium y WebKit con el diseño servido en el puerto 8000. No se han probado cuentas reales ni dispositivos físicos.

### Ampliación del vocabulario de la Ruta suiza

Las seis etapas reúnen ahora 240 entradas distintas (227 de suizo alemán y 13 helvetismos). Se mantienen las 49 iniciales. De las 191 añadidas a la Ruta, 143 proceden del catálogo y 48 son nuevas, con traducción, alemán estándar y ejemplo bilingüe. Total actualizado de 5.389 entradas, 788 del tema suizo. Los bloques agrupan vocabulario cotidiano por contexto y pueden incluir formas compartidas por varias regiones. Las grafías y niveles son orientativos. Referencias puntuales de vocabulario [Zürich Tourismus](https://www.zuerich.com/de/informieren-planen/nuetzliche-infos-und-services/zuerichdeutsch) y [Walliserdeutsch](https://www.walliserdeutsch.ch/wort/chuchi).

Cada etapa abierta ofrece «40 palabras» para practicar cuatro bloques de diez tarjetas sin adelantar casillas. El recorrido reparte las 40 entradas entre las tarjetas iniciales y cuatro juegos de ocho preguntas, reservando sustantivos para artículos. La copa repasa las diez con menos aciertos consecutivos. No se reinician las casillas ni los sellos. Las pruebas de ruta comprueban cobertura y orden. Las capturas del selector están en `output/diccio/30/2/*-bloques.png`.

### Revisión de la ficha suiza

Los tres tamaños usan el mismo componente. La cruz aparece con giro y rebote solo al conseguir el sexto sello y se mantiene estática con movimiento reducido. La W se ajusta al 90 % para separarla del pliegue rojo. El resto de las iniciales conserva el tamaño de referencia. El recorrido de navegador comprueba las medidas de la cruz, las capas de fondo y la animación. Incluye 18 capturas de detalle con T, M y W en Día y Noche en `output/diccio/30/3/detalles/`.

## 31 · Cabecera de Ruta suiza

La tarjeta Tus sellos aparece justo debajo de las pestañas. Los sellos obtenidos abren el mismo detalle que en Yo. Los huecos pendientes son informativos y solo se destaca la siguiente etapa abierta. La pista de acceso a B1 se oculta después de completar Züri, incluso sin test. La ficha suiza conserva los fondos por capas, la cruz animada y el ajuste para la W de la tarea 30.

En pantallas estrechas se reduce el margen para conservar seis objetivos de 44 × 52 px. A 600 px de alto o menos se compactan los espacios para que Jugar no tape el acceso al test. Se conserva el botón de repaso de las 40 palabras, ausente en la referencia. No se han modificado los datos ni el progreso.

Para comprobarlo con Vite en el puerto 5280, ejecutar `node scripts/swiss-browser.mjs --passport` y, para el recorrido de las seis etapas, `node scripts/swiss-browser.mjs`. Los estados de los sellos y las pistas se prueban en `test/route.test.mjs`. Capturas en `output/diccio/31/`, con detalles de las iniciales en `detalles/` y muestras del prototipo en `referencia/`. Se usaron cuentas simuladas en Chromium a 320 × 568, 375 × 812, 390 × 844 y 1280 × 900 en Día y Noche.

### Icono suizo en notificaciones

Se quitó la sombra de la diagonal roja de la ficha. La vista previa, los avisos locales y el envío push usan el icono suizo en palabras dialectales y helvetismos. Los recordatorios y las palabras estándar conservan el logo normal. El service worker solo acepta los dos recursos locales. Para regenerar el PNG de 192 px desde la marca original se ejecuta `node scripts/swiss-icon.mjs`. Para publicar, desplegar la web y el service worker, regenerar el catálogo con `node scripts/push-catalog.mjs` y desplegar `diccio-push`. Las capturas de prueba están en `output/diccio/31/iconos/`.

## 32 · Revisión de lanzamiento del 24 de diciembre de 2026

En Juegos se conserva el test rápido de 24 preguntas. La evaluación ampliada alterna las dos direcciones de traducción, con ocho preguntas por nivel y opciones del mismo tramo. Para avanzar hacen falta seis aciertos de ocho en cada tramo consecutivo. Al repetir se mantiene el formato y se excluyen las palabras del intento anterior. El resultado es orientativo y se conservan los colores alcanzados.

El catálogo conserva sus 5.389 entradas. Se añadieron 200 transcripciones IPA seleccionadas de Wiktionary mediante Kaikki y se revisaron 227 sustantivos suizos (183 plurales y 44 usos normalmente sin plural) y 25 perfectos. Las formas regulares y compuestas siguen los patrones de voCHabular y la grafía del lema. Son variantes de uso, sin pretensión de cubrir todos los dialectos. Stross remite a Strasse. Se revisaron 174 pares de ejemplos y 32 significados. Las fuentes figuran en Yo y en `public/fuentes-vocabulario.txt`.

`content/revision32.json` conserva las correcciones editoriales. El generador separa la Ruta suiza antes de filtrar expresiones y conserva los identificadores y el orden. Se comprobó la reconstrucción en una copia. `node scripts/validate-words.mjs` sigue avisando de 1.629 IPA, 435 plurales y 42 perfectos pendientes de verificación. La guía sencilla de pronunciación se mantiene. El informe local `output/diccio/revision/Pendientes-Diccio.csv` señala también los ejemplos cuyo patrón aparece al menos ocho veces para revisión humana. La frecuencia por sí sola no implica un error.

Verificación con lint, 127 pruebas, build y la evaluación ampliada en Chromium y WebKit con sesiones simuladas. Para verificar el aviso en el teléfono, abrir la versión actualizada, permitir las notificaciones y comparar una palabra suiza con una estándar. La presentación del icono depende del sistema.

## 33 · Frases y significados en contexto

Revisión del 24 de diciembre de 2026. Se actualizaron 1.609 pares de ejemplos, incluidos 156 de suizo alemán, y 414 significados. Se priorizaron los 1.458 ejemplos que repetían una estructura ocho veces o más al ocultar la palabra, además de traducciones poco naturales y vocabulario abstracto. Las frases revisadas tienen hasta diez palabras en alemán y quince en español. Los textos son editoriales. Las variantes regionales del dialecto pueden diferir.

`content/ejemplos33.txt` contiene lema, ejemplo resaltado, traducción y significado opcional. `python -B scripts/build-vocabulary.py` aplica la revisión al catálogo de 5.389 entradas. Se mantienen los identificadores, temas, niveles y datos gramaticales. `node scripts/push-catalog.mjs` regenera los significados que utiliza la función de avisos. Se comprobaron la reconstrucción, lint, 128 pruebas y el build. La validación lingüística sigue señalando las transcripciones, los plurales y los perfectos pendientes del apartado anterior. La comparación editorial se guardó localmente en `output/diccio/revision/Revision-33.csv`.

## Panel privado de administración de Diccio

Acceso desde **Yo → Panel de administración** o `/admin`. La huella local del identificador y correo solo sirve para decidir si se muestra el acceso. En Supabase se aplicó `infra/003-admin.sql`. La función de lectura `diccio_admin_resumen()` exige una sesión vigente de la cuenta concreta, su correo confirmado y coincidencia con el token. Rechaza el acceso anónimo y otras cuentas. Devuelve cifras agregadas e identificadores de palabras para el catálogo. No devuelve fichas de usuarios. Si se sustituye la cuenta o el correo del administrador, hay que actualizar ambas comprobaciones.

Las altas se cuentan por día natural de Zúrich, incluido hoy, para las cuentas propias de Diccio, incluso sin confirmar. Se indican aparte las cuentas anteriores con perfil guardado. Se estiman los activos únicos con las respuestas sincronizadas y el historial de hasta 300 palabras de cada cuenta. El progreso borrado o sin sincronizar afecta a los totales. El ranking de juegos conserva los aciertos únicos por persona y añade las respuestas por tipo de ejercicio desde esta versión, incluidas las tarjetas. Los rankings de palabras se limitan al catálogo. El panel se actualiza al abrir, al recuperar la visibilidad y con el botón de actualizar.

Verificación realizada con `npm run lint`, `npm test`, `npm run build` y, con el servidor local en el puerto 5280, `node scripts/admin-browser.mjs` en Chromium y WebKit. Las capturas de Día y Noche usan datos simulados en `output/diccio/admin/`. La prueba de base de datos `scripts/admin-access.sql` requiere una sesión vigente del propietario y acceso de administración a la base. Ejecuta una transacción de solo lectura con identidades simuladas y comprueba los permisos, el resultado agregado y los rechazos.
