# Protege · especificación para Codex

El producto se llama **Protege de latido.ch** (en corto, «Protege»). Nunca «Latido Protege».

Diseño de referencia: `disenos/protege.html`, exportado del lienzo «Protege» (páginas «Identidad y sistema», «Landing», «Inicio y cuenta», «Comprobar», «Radar y Cuenta tu experiencia», «Ya he pagado»).
- Cada pantalla es un `<figure id="p-Nombre">` con el nombre de su tablero (`#p-Entrar`, `#p-Pague7`…). Sus enlaces y botones llevan a la pantalla siguiente.
- `disenos/protege.html?solo=Nombre` enseña una sola pantalla a tamaño real y sin visor, para comparar capturas.
- Es una foto del estado inicial de cada pantalla. Lo que cambia al tocar está en la sección 11.
- Si este documento y el diseño no coinciden en algo visual, manda el diseño.

## 1. Principios que no se negocian

- Gratuito e independiente. Pensado primero para móvil. Muy sencillo.
- Sin inteligencia artificial. Sin intermediación laboral ni de vivienda. Sin acusaciones públicas.
- Sin muro, chat, comentarios, seguidores, valoraciones ni rankings.
- Radar no guarda nombres, teléfonos, IBAN ni datos de terceros. Solo muestra estadísticas agregadas de grupos que alcanzan el umbral mínimo, que se administra. En el diseño, «20» es un ejemplo de ese umbral.
- Latido no certifica ofertas ni decide si hubo delito. Nunca se muestran porcentajes de riesgo ni la palabra «seguro».
- Las herramientas de prevención y los documentos funcionan sin registro. Solo hace falta cuenta para contar una experiencia.
- Protege tiene **sus propias cuentas**. No hace falta tener Latido: se entra o se crea la cuenta con Google, con la cuenta de Latido o con un correo (sección 6).
- «Ya he pagado» trabaja solo en el navegador. Los datos personales, los de quien cobró, las pruebas y los documentos nunca salen del dispositivo y nunca llegan a Radar.
- Nunca se afirma que algo se ha enviado o denunciado. La persona revisa y presenta los documentos.

## 2. Pantallas claras (reglas de UX)

Se tiene que entender de un vistazo qué hay que hacer. Todas las pantallas siguen estas reglas:

- **Estilo «Cercano»: limpio y amable.** Tarjetas blancas con sombra suave sobre un gris muy claro, sin bordes. Azul Latido para actuar. Cada tipo de ayuda lleva un color suave de Latido detrás de su icono. Botones grandes y redondeados. El rojo, solo para lo que requiere especial atención.
- **Una pantalla, una tarea.** El título dice qué hacer. Un solo botón principal.
- **Textos cortos.** Títulos de 2 a 6 palabras. Subtítulo de una línea, o ninguno. Botones con verbo: «Empezar», «Siguiente», «Ver el resultado», «Copiar el mensaje».
- **Un aviso, solo si importa.** Los avisos con caja se reservan para lo importante: llamar al banco, el resultado de Antes de pagar, enlace enviado. Lo demás (privacidad, consejos, descargos) va en una **nota**: una línea de 13,5 px con un icono de línea.
- **Nada repetido.** Lo que ya está en una puerta o en una pestaña no se vuelve a listar en la misma pantalla.
- **Lo urgente, primero.** En «Ya pagué», el aviso del banco va antes que cualquier formulario.
- Los textos del diseño son los definitivos: no los alargues. Si falta un texto, escríbelo con el mismo estilo.

## 3. Navegación

- **La dirección principal (`/`) depende de la sesión:**
  - **Sin sesión: la landing** (`Landing`). Es la página pública: explica Protege y lleva directo a las herramientas, que funcionan sin cuenta. Se indexa.
  - **Con sesión: el inicio de la app** (`Inicio`, `InicioEscritorio`). Muy sencillo: «Hola · ¿En qué te ayudamos hoy?», la tarjeta azul «¿Te han hecho una oferta?» con «Comprobar mi oferta», y debajo ¿Qué te ofrecen? (4 accesos), ¿Ya has pagado?, Más herramientas y Tus experiencias.
  - La pestaña Inicio y el logo llevan siempre a `/`.
  - Al entrar o crear la cuenta desde la landing, se vuelve a `/`, que ya enseña el inicio. Al cerrar sesión, también.
- **La landing no lleva barra de pestañas.** Su cabecera: banda, logo, enlaces en pastilla, a sus secciones (Cómo funciona, Herramientas, Privacidad, Preguntas), «Entrar» y «Revisar mi oferta». Por debajo de 960 px de ancho se quitan los enlaces, y por debajo de 600 px también «Revisar mi oferta».
- **Cuatro secciones**, en la barra de pestañas de abajo (móvil) y en la cabecera (escritorio):
  - **Inicio** (`/`: la landing sin sesión, `Inicio` con sesión)
  - **Comprobar** (`Comprobar`): Antes de pagar y Verifica
  - **Radar** (`Radar1`)
  - **Ya pagué** (`PagueInicio`)
- **Cabecera de sección** (`cab_marca`): sin banda ni borde, sobre el fondo. Logo a la izquierda (lleva a Inicio) y «Entrar» a la derecha, en una pastilla blanca con sombra. Con sesión, «Entrar» pasa a un botón redondo blanco de 44 px con el icono de perfil que abre Mi cuenta. Siempre en el mismo sitio.
- **La barra de pestañas se ve** en las cuatro secciones y en sus páginas (Verifica, Fuentes, Radar2, RadarPocos, PagueBanco).
- **La barra de pestañas no se ve** en:
  - la landing;
  - los asistentes por pasos: Antes de pagar, Cuenta tu experiencia y Ya he pagado;
  - el acceso: Entrar, EntrarCorreo, CrearCorreo, RevisaCorreo, Recuperar y ConLatido;
  - Mi cuenta;
  - las pantallas con un botón fijo abajo: Preguntas y CuentaRevisar.
- **Asistentes**: cabecera con Atrás (izquierda), nombre de la herramienta centrado y X para salir (derecha), los dos en botones redondos blancos de 44 px con sombra; debajo, «Paso n de N» y una barra de progreso por tramos. El botón fijo de abajo solo avanza: no hay botón «Atrás» abajo.
- **Páginas dentro de una sección**: Atrás (botón redondo) y el título centrado.
- **Adónde lleva la X**: en Antes de pagar, a Comprobar; en Ya he pagado, a Ya pagué; en Cuenta tu experiencia, a Inicio.
- **Sin menú de hamburguesa.** Los enlaces secundarios (Cómo funciona, Privacidad, Condiciones, Contacto, Latido.ch) van en el pie de la landing y en el pie corto del inicio en escritorio. En el móvil con sesión, Mi cuenta lleva a Privacidad. En escritorio, las mismas tres secciones van en la cabecera, más Entrar.

## 4. Tokens

### Color

| Token | Hex | Uso |
|---|---|---|
| blue-900 | #1C3480 | Titulares en azul, texto de la pestaña activa y del botón «Entrar» |
| blue-800 | #2449B8 | Botón primario al pasar el ratón |
| blue-700 | #2F5BD6 | Destacar: botones, enlaces, selección, progreso, héroe de Inicio (texto blanco encima: AA) |
| latido-blue | #4A76EF | Azul oficial de Latido: gráficos, barras y anillo de foco (nunca texto pequeño) |
| blue-100 | #E8EEFD | Etiquetas, cuadro de icono azul suave |
| blue-50 | #F3F6FE | Fondo de opción elegida, frase para el banco, archivos añadidos |
| sky-50 | #E1F4FB | Datos del usuario en documentos, etiquetas de comunicación |
| ink | #0F1A2B | Texto principal |
| text-2 | #4A5568 | Texto secundario, notas, pestañas inactivas |
| text-3 | #5F6B7D | Marcadores de posición, flechas de fila |
| border-input | #7A8699 | Bordes de campos y casillas (3:1) |
| border-option | #CBD3DF | Borde de «Secundario» en la landing |
| progress-off | #DCE2EA | Tramos de progreso sin hacer |
| divider | #EDF1F7 | Separadores entre filas de una tarjeta |
| bg | #F3F6FB | Fondo de pantalla (el acceso va sobre blanco) |
| tint-green / orange / blue / sky | #E2F7F3 / #FEF1DA / #E8EEFD / #E0F5FB | Un color suave de Latido por tipo de ayuda: fondo del cuadro del icono (Trabajo, Vivienda, Trabajo y vivienda, Otra cosa; y en las filas) |
| disabled | #97A3B6 | Botón desactivado |
| success-700 / 500 / 50 | #187A43 / #2E9E5B / #E5F4EA | Confirmación: texto / icono / fondo (borde #A9D8BA) |
| warning-800 / 400 / 50 | #8A4B00 / #F9A719 / #FEF3DC | Advertencia: texto / icono / fondo (borde #F4D39A) |
| danger-700 / 500 / 50 | #B0242A / #E0353B / #FDECEC | Especial atención: texto / icono / fondo (borde #F3BDBF) |

El rojo solo se usa para especial atención: resultado con señales, llamar al banco, eliminar y errores. Nunca como color de marca o decoración.
La banda Latido de 6 colores es un detalle, no un borde: va abajo en la tarjeta azul de Inicio, arriba en la pantalla Entrar y arriba en la cabecera de la landing. No abre las secciones.

Sombras (el estilo «Cercano» no usa bordes en tarjetas):
- `--shadow`: `0 1px 2px rgba(20,40,90,.05), 0 8px 24px rgba(20,40,90,.07)` en tarjetas, filas, opciones, chips, pastillas y botones redondos.
- `--shadow-blue`: `0 10px 24px rgba(47,91,214,.28)` en el botón primario y la tarjeta azul de Inicio.

### Tipografía

- Títulos: Poppins 600 (logo «latido» 700). Texto: Inter 400/500/600/700.
- Escala móvil: 26 título de pantalla y saludo · 24 tarjeta azul · 17 sección · 16 opciones, preguntas y botones · 15–15,5 texto · 13,5 notas · 12,5 pestañas. Escritorio: 46 héroe · 30 título. Nada por debajo de 12.
- Interlineado 1,45–1,5 en texto y 1,2–1,3 en títulos.

### Forma y espacio

- Radios: 14 campos y segmentado · 16 botones y cuadros de icono · 18 opciones · 20 tarjetas · 24 tarjeta azul y barra de pestañas · 999 chips, etiquetas, «Entrar» y pestaña activa.
- Espaciado en múltiplos de 4. Margen de pantalla: 20 en móvil (24 en el acceso), 32 en escritorio. Ancho máximo del contenido: 1200–1280.
- Zonas táctiles de 44 px como mínimo. Botón principal de 54, opciones de 58 (68 con icono), botones redondos de 44.
- Foco: `outline: 3px solid #4A76EF; outline-offset: 2px` en `:focus-visible`.

## 5. Componentes

| Componente | Notas |
|---|---|
| Botón | 54 px, radio 16. Primario (blue-700, texto blanco, `--shadow-blue`, flecha → cuando avanza) · secundario (blanco, texto blue-900, `--shadow`, sin borde) · claro (blanco sobre la tarjeta azul) · texto (blue-700, sin subrayado) · desactivado (#97A3B6, sin sombra, `aria-disabled`) |
| Tarjeta azul (Inicio) | Degradado blue-700 → #2449B8, radio 24, `--shadow-blue`, el escudo de línea de fondo y la banda Latido abajo. «Antes de pagar», «¿Te han hecho una oferta?», «Compruébala gratis antes de pagar.», pastilla «2 minutos · 3 pasos · Anónimo» y el botón claro «Comprobar mi oferta» (abre el paso 1). En escritorio, a la derecha, «O empieza por lo que te ofrecen» con 4 filas blancas |
| ¿Qué te ofrecen? (Inicio) | 4 accesos en fila: cuadro de 64 px con el color suave de cada uno y el icono de color, y el nombre debajo. Trabajo, Vivienda y Trabajo y vivienda abren el paso 2 de Antes de pagar con el paso 1 ya contestado (`?oferta=`); «Otra cosa» abre el paso 1 |
| Tarjeta | Blanca, radio 20, `--shadow`, sin borde. Icono de color en un cuadro de 44–48 px con un color suave |
| Fila de opción | Tarjeta blanca de 58 px (68 con icono), radio 18, `--shadow`, borde 2 px transparente. Elegida: borde blue-700, fondo blue-50, marca llena. Marca redonda (una opción) o casilla con radio 8 (varias), de 26 px. Icono opcional en un cuadro de 48 px con color suave |
| Chip | 44 px, radio 999, blanco con `--shadow`. Elegido: check de línea + borde blue-700 |
| Segmentado | Sí / No / No lo sé (o 2 opciones). 44–48 px, radio 14, blanco con `--shadow`. Elegido: fondo blue-700, texto blanco |
| Campo | 50 px, radio 14, borde 1,5 px border-input. Etiqueta visible encima, «(opcional)» en text-2, ayuda debajo con `aria-describedby`. Error: borde 2 px danger-700 + mensaje con icono |
| Nota | Una línea, 13,5 px, text-2, icono de línea de 16 px (candado para privacidad, info, alerta). Sustituye a los avisos que no son importantes |
| Aviso | ok / atención, fondo suave sin borde, radio 14, con icono de color. Solo para lo importante (sección 2) |
| Cabecera de sección | Logo y «Entrar» o perfil, sin banda ni borde (sección 3) |
| Cabecera de asistente | Atrás · herramienta · X en botones redondos de 44 px; «Paso n de N» + barra por tramos de 6 px (hechos blue-700, el resto progress-off) |
| Cabecera de página | Atrás (redondo) · título centrado |
| Pie fijo | Sin borde: degradado de transparente al color de fondo, un botón primario a todo el ancho con flecha |
| Barra de pestañas | Flotante: pastilla blanca de 68 px, radio 24, `--shadow`, a 16 px de los lados y 20 px del borde de abajo. 4 pestañas con icono de línea de 20 px y el texto siempre visible. Activa: fondo blue-700, icono y texto blancos, radio 18, `aria-current="page"`. Inactiva: text-2. Deja 112 px libres al final de la pantalla |
| Fila de enlace | Icono de color en un cuadro de 44 px con color suave, título, una línea, flecha. Separador divider entre filas de la misma tarjeta |
| Desplegable | `<details>` con `summary` de 44–48 px en blue-700 y chevron que gira. Para «Más filtros» (Radar1), «Añadir correo, web o redes» (Pague3) y «Cómo hacerlo» (Pague8). Empieza cerrado |
| Número de paso | Círculo de 28–36 px: blue-100 + blue-900 en listas (en «Te ayudamos en 3 partes», unidos por una línea #C9D6F7); blue-700 + blanco en el orden de «Dónde acudir» |
| Etiqueta | Urgente (danger) · Denuncia (blue-100 + blue-900) · Comunicación / Si fue una agencia (sky-50 + blue-700) |
| Insignia «Datos ficticios» | Borde discontinuo. Solo en cifras de ejemplo (Radar2, Inicio con datos) |

Iconos: los iconos de color de Latido (48 viewBox) para herramientas, organismos y opciones; iconos de línea de 24 px en `currentColor` para acciones, notas y pestañas. Nunca emojis.

## 6. Cuentas y acceso

- Cuentas propias de Protege, independientes de Latido. Un mismo usuario puede tener conectadas varias formas de entrar.
- **Una sola pantalla de acceso, `Entrar`** (prop `modo`: entrar / crear; `EntrarCrear` la enseña en modo crear): banda Latido arriba, X, el escudo en un cuadro blanco con sombra y «Protege de latido.ch». Debajo, un selector Entrar / Crear cuenta (`role="tablist"`) que cambia el título («Hola de nuevo» / «Crea tu cuenta») y los tres botones: «Entrar con Google / Latido / tu correo» o «Crear cuenta con …». Después, «o», «Seguir sin cuenta» (vuelve a la landing) con «Todas las herramientas funcionan sin cuenta.», y abajo «Solo tu correo, sin tu nombre.» y la línea legal. «Crear cuenta con tu correo» abre `CrearCorreo`.
- **Google:** OAuth de Google. Si el correo no existe en Protege, se crea la cuenta al momento.
- **Latido:** OAuth con Latido.ch (pantalla de permiso `ConLatido`). Protege recibe solo el correo y un identificador; no recibe perfil, publicaciones, actividad ni contraseña. Latido no ve nada de Protege.
- **Correo:** `EntrarCorreo` (correo, contraseña, «He olvidado la contraseña», «¿No tienes cuenta? Crear cuenta»). `CrearCorreo`: correo + contraseña (8 caracteres como mínimo) y casilla obligatoria de condiciones y privacidad. Después, enlace de confirmación de 24 h (`RevisaCorreo`). `Recuperar`: enlace de 1 h y un mensaje que no revela si el correo existe.
- No se pide el nombre. El correo nunca se muestra a otras personas.
- `Cuenta1` lleva los tres botones dentro («Entra para empezar»). Al entrar desde ahí, se vuelve a `Cuenta2`.
- Mi cuenta (`MiCuenta`):
  - mis experiencias: modificar y eliminar;
  - formas de entrar: conectar o desconectar, nunca quitar la última;
  - tus datos: descargar mis datos y eliminar mi cuenta;
  - ajustes: idioma y privacidad;
  - cerrar sesión.
- El icono de Latido en los botones es provisional: usa el logo oficial de Latido.

## 7. Pantallas

| Tablero | Contenido | Notas |
|---|---|---|
| Landing (+ LandingTablet, LandingMovil) | Sin sesión. Una sola página fluida: cabecera · héroe con «Revisar mi oferta» y «Ya he pagado» y una pantalla del resultado · Cuatro señales para desconfiar · Cómo funciona (3 pasos) · Herramientas (4) · Si ya has pagado (banco y documentos) · Privacidad (6 compromisos) · Juntos (impacto) · Preguntas frecuentes · llamada final · pie | El impacto solo muestra datos reales; sin datos, «Aún reunimos experiencias» (prop `impacto`). La pantalla del héroe y los papeles son decorativos (`aria-hidden`) |
| Inicio, InicioEscritorio | Con sesión. Saludo · tarjeta azul «¿Te han hecho una oferta?» · ¿Qué te ofrecen? (4 accesos, un toque y empieza) · ¿Ya has pagado? · Más herramientas (Verificar una empresa, Casos en Radar) · Tus experiencias (la última, o una invitación) | Prop `experiencias`. Móvil con barra de pestañas; escritorio con la cabecera y «Mi cuenta» |
| Barra | La barra de pestañas (prop `activo`) | |
| MiCuenta | Sección 6 | |
| Entrar, EntrarCrear, EntrarCorreo, CrearCorreo, RevisaCorreo, Recuperar, ConLatido | Acceso | Sección 6. Sin barra de pestañas |
| Comprobar | «Antes de pagar» (3 pasos · 2 minutos, «Revisar mi oferta») · «Verifica quién te la ofrece» (6 tipos) · Más ayuda (Preguntas, Fuentes) | Sección con barra |
| Antes1–3 | ¿Qué te ofrecen? (6) → ¿Qué te piden? (varias) → Responde lo que sepas (8 preguntas Sí / No / No lo sé) | Asistente |
| AntesFin, AntesSinSenales | Estado (hay señales / te falta información / no vemos señales) · Por qué · Te falta comprobar · Antes de pagar (solo sin señales) · Qué hacer ahora (Preguntas, Verifica, Radar2) · nota de descargo | Prop `resultado`. Sin porcentajes |
| Verifica | Lista de comprobaciones de un tipo, con progreso y enlace a la fuente | Prop `tipo` (6 listas). Nunca resultados ni sellos de Protege |
| Fuentes | 7 fuentes oficiales: para qué sirve, cómo y el enlace | |
| Preguntas | Chips de lo que preguntar → mensaje → «Copiar el mensaje» fijo abajo | |
| Radar1 | ¿Qué te ofrecen? · ¿Dónde la viste? · ¿Cuánto te piden? · Más filtros (anticipo, promesas, contrato, prisa) | Sin búsqueda por empresa o persona |
| Radar2, RadarPocos | Casos parecidos (qué les pasó, señales más repetidas, recuperaron el dinero) · por debajo del umbral | No es una probabilidad |
| Cuenta1–4, CuentaRevisar, CuentaGracias | Entrar → La oferta → Qué pasó → Señales → Revisa y envía (casilla obligatoria) → Gracias | Sin texto libre ni datos de terceros |
| PagueInicio, PagueBanco | Sección Ya pagué: aviso del banco (¿Pagaste hace menos de 7 días?) + «Te ayudamos en 3 partes» + Empezar · Qué decir a tu banco (3 pasos y la frase) | Con barra |
| Pague1–8, PagueVista, PagueFin | 1 Qué pasó · 2 Tus datos · 3 Quién te cobró · 4 El pago · 5 Después del pago · 6 Pruebas · 7 Documentos (+ vista previa ES/DE) · 8 Dónde acudir · final (ayudar a otros) | Todo en el navegador |
| PagueEscritorio | Paso 7 en escritorio: pasos a la izquierda, documento ES y DE en dos columnas | |
| Identidad, Sistema, Estados, Flujos | Marca, reglas, tokens, componentes, estados y recorridos | Referencia |

### Documentos de «Ya he pagado»

- Carta al banco, relación de hechos (para la policía), petición de devolución, índice de pruebas, aviso de fraude en internet (BACS), aviso a la autoridad laboral y todo en un PDF.
- Se generan con plantillas en el navegador, solo con hechos declarados, en lenguaje neutral («sospecha de fraude» / «Verdacht auf Betrug»).
- Pie obligatorio: «Documento preparado por la persona declarante con Protege de latido.ch. No es un formulario oficial.» / «Kein amtliches Formular.»
- Acciones: «Descargar PDF en español» o «en alemán» (según la pestaña), imprimir, copiar y correo (`mailto:` sin destinatario, que la persona rellena).
- Formato suizo en alemán: 1'500, fechas dd.mm.aaaa, «ss» en vez de «ß».

## 8. Responsive

- Móvil 390: una columna, barra de pestañas abajo, un tema por paso.
- **La landing es una sola página** que se adapta con container queries: más de 960 px (escritorio), de 600 a 960 (tablet) y menos de 600 (móvil). En móvil, las tarjetas pasan a filas compactas con el icono a la izquierda y los botones ocupan todo el ancho. El teléfono del héroe se ve entero también en móvil, con sus dos tarjetas flotantes: es la misma composición de escritorio, reducida para que quepa en el ancho (en el diseño, `.lvis` con `zoom`). Las clases `.l*` del diseño lo hacen así.
- Tablet (768) y escritorio de la app: la cabecera lleva el logo, Comprobar · Radar · Ya pagué y Entrar (o «Mi cuenta» con sesión); cabe desde 768 sin menú.
- Escritorio de «Ya he pagado»: lista de pasos a la izquierda (250 px, `.solo-ancha`), documento ES y DE en dos columnas (`auto-fit, minmax(340px, 1fr)`).

## 9. Estados

- Cargando: bloques grises con la forma del contenido + texto en `role="status"`.
- Vacío: explica el porqué en una línea y ofrece el siguiente paso (MiCuenta `aportaciones=ninguna`, RadarPocos).
- Error: sin tecnicismos, con «Reintentar» y una salida. En formularios, resumen arriba y mensaje junto al campo.
- Confirmación: el botón cambia de estado y aparece un aviso breve (4 s) en `role="status"`.

## 10. Accesibilidad

- WCAG 2.1 AA. Contraste de texto ≥ 4,5:1; bordes de controles ≥ 3:1. latido-blue (#4A76EF) y los fondos claros nunca llevan texto pequeño.
- Todo funciona con teclado y el foco siempre se ve. Opciones con `role="radio"`/`checkbox` y `aria-checked`, o inputs nativos. Pestaña activa con `aria-current="page"`.
- Una sola `h1` por pantalla: el título del cuerpo (o el del estado en AntesFin).
- El color nunca va solo: siempre con icono y texto.
- `lang="es"` en la página y `lang="de"` en la vista previa alemana.

## 11. Estados que la foto no enseña

- Opciones, chips, casillas y segmentados se marcan al tocar (sección 5). Las pantallas enseñan una respuesta de ejemplo ya elegida.
- Desplegables (`<details>`): la foto los enseña cerrados.
  - `Radar1` «Más filtros»: dentro, «¿Te piden pagar por adelantado?», «¿Qué te prometen?» (chips, varias), «¿Tienes contrato escrito?» y «¿Te meten prisa para pagar?».
  - `Pague3` «Añadir correo, web o redes»: tres campos.
  - `Pague8` «Cómo hacerlo»: las instrucciones y los enlaces oficiales de cada sitio.
- `Cuenta3`: «¿Recuperaste el dinero?» solo sale si «¿Llegaste a pagar?» es «Sí».
- `AntesFin`: tres resultados, en `#p-AntesFin` (hay señales), `#p-AntesFin-comprobar` y `#p-AntesSinSenales`.
- `Landing`: el impacto sin datos (`#p-Landing`) y con datos (`#p-Landing-con-datos`). Preguntas frecuentes: la primera abierta, las demás cerradas.
- `Inicio`: con una experiencia (`#p-Inicio`) y sin ninguna (`#p-Inicio-ninguna`). «Contar otra experiencia» y «Contar mi experiencia» van directos a `Cuenta2`: ya hay sesión.
- `MiCuenta`: con una experiencia y sin ninguna (`#p-MiCuenta-ninguna`).
- `Verifica`: el título y la lista cambian con el tipo elegido en Comprobar (prop `tipo`: Agencia, Empresa, Oferta de empleo, Vivienda, Permiso, Asesoramiento). Marcar un punto lo da por comprobado por la persona; nunca por Protege.
- `Preguntas`: «Copiar el mensaje» pasa a «Copiado» con la línea «Pégalo en WhatsApp o en un correo.».
- `PagueVista`: pestañas Español y Deutsch; la alemana lleva `lang="de"` y el botón dice «Descargar PDF en alemán».
- `EntrarCorreo`, `CrearCorreo`: el ojo muestra u oculta la contraseña (`aria-pressed`).
- `CrearCorreo`, `CuentaRevisar`: el botón final está desactivado hasta marcar la casilla.
- `Recuperar`: tras «Enviar el enlace», el botón deja paso al aviso verde «Enlace enviado».
- Con sesión iniciada, «Entrar» de la cabecera pasa a un botón redondo de 40 px con el icono de perfil (`aria-label="Mi cuenta"`), como en `#p-Inicio`. En escritorio, una pastilla «Mi cuenta» con el icono (`#p-InicioEscritorio`).

## 12. Recursos

- `disenos/logo-protege.svg`: el escudo, para fondos claros. Al lado va el nombre en dos líneas: «Protege» en Poppins 700 color tinta y debajo «de latido.ch» en Inter 600 azul Latido, como en `#p-Identidad`.
- `disenos/logo-protege-oscuro.svg`: el mismo escudo para fondos oscuros o de color (el pie de la landing, el bloque azul de `#p-Identidad`): lleva un borde fino blanco por fuera y el centro blanco. Al lado, «Protege» en blanco y «de latido.ch» en #C7D5FF.
- `disenos/iconos/*.svg`: los iconos de color de herramientas, organismos y opciones (48 × 48). Úsalos tal cual.
- Iconos de línea: 24 px, `currentColor`, trazo 2,2, puntas redondas. Los de las pestañas (inicio, comprobar = escudo con check, radar, salvavidas para Ya pagué) están dentro de `#p-Barra`: copia sus trazados.
- Google: la «G» de cuatro colores sin cambiarla, según las normas de marca de Google.
- Latido: el icono de «Continuar con Latido» es provisional. Usa el logo oficial de Latido que ya hay en el repositorio (`public/favicon.svg`, o `public/icon-192.png`).

## 13. Antes de publicar

- Comprobar cada enlace oficial y formulario. En el diseño aparecen: zefix.ch, avg-seco.admin.ch, ch.ch, eures.europa.eu, sem.admin.ch, eda.admin.ch, ncsc.admin.ch, report.ncsc.admin.ch, suisse-epolice.ch, kapo.zh.ch y arbeit.swiss.
- Mostrar un correo de un organismo solo si está verificado y es un canal adecuado.
- Revisar los textos en alemán con una persona nativa antes de publicarlos.
- Revisar los datos de Radar: umbral mínimo por grupo y sin campos de texto libre.
