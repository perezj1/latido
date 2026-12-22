# Protege · especificación para Codex

El producto se llama **Protege de latido.ch** (en corto, «Protege»). Nunca «Latido Protege».

Diseño de referencia: `disenos/protege.html`, exportado del lienzo «Protege» (páginas «App», «Ya he pagado», «Entrar y Mi cuenta», «Landing» e «Identidad y sistema»).
- Cada pantalla es un `<figure id="p-Nombre">` con el nombre de su tablero (`#p-Entrar`, `#p-Pague3`…). Sus enlaces y botones llevan a la pantalla siguiente.
- `disenos/protege.html?solo=Nombre` enseña una sola pantalla a tamaño real y sin visor, para comparar capturas.
- Es una foto del estado inicial de cada pantalla. Lo que cambia al tocar está en la sección 11.
- Si este documento y el diseño no coinciden en algo visual, manda el diseño.

## 1. Principios que no se negocian

- Gratuito e independiente. Pensado primero para móvil. Muy sencillo.
- Sin inteligencia artificial. Sin intermediación laboral ni de vivienda. Sin acusaciones públicas.
- Sin muro, chat, comentarios, seguidores, valoraciones ni rankings.
- Casos (antes, «Radar») no guarda nombres, teléfonos, IBAN ni datos de terceros. Solo muestra estadísticas agregadas de grupos que alcanzan el umbral mínimo, que se administra. En el diseño, «20» es un ejemplo de ese umbral.
- **Pagar por adelantado no es normal.** Si a alguien le piden un pago por adelantado, es siempre una señal de alerta, y basta para el resultado rojo. Ningún texto lo presenta como habitual.
- **Protege es solo informativa** y no debe usarse para tomar una decisión. Cada persona es responsable de informarse, de contrastar la información, de sus decisiones y de sus consecuencias. El aviso se ve sin desplegar nada (sección 7, «Aviso»).
- Latido no certifica ofertas ni decide si hubo delito. Nunca se muestran porcentajes de riesgo ni la palabra «seguro».
- Las herramientas de prevención y los documentos funcionan sin registro. Solo hace falta cuenta para contar una experiencia.
- Protege tiene **sus propias cuentas**. No hace falta tener Latido: se entra o se crea la cuenta con Google, con la cuenta de Latido o con un correo (sección 6).
- «Ya he pagado» trabaja solo en el navegador. Los datos personales, los de quien cobró, las pruebas y los documentos nunca salen del dispositivo y nunca llegan a Casos.
- Nunca se afirma que algo se ha enviado o denunciado. La persona revisa y presenta los documentos.

## 2. «App sencilla» (reglas de UX)

Es la versión elegida el 22.12.2026. Mantiene el estilo «Cercano» (tarjetas blancas, sombra suave, azul Latido) y quita todo lo que no ayuda a decidir.

- **La app se abre preguntando.** `/` es ya la primera pregunta: «¿Qué te ofrecen?», con cuatro botones. Sin portada.
- **Una pantalla, una pregunta.** Si solo hay una respuesta posible, tocar es contestar: pasa sola a la siguiente, sin botón «Siguiente».
- **Casi sin texto.** Un título y, si hace falta, una línea. Nada de explicaciones, eslóganes ni avisos legales repetidos.
- **Todo grande.** Títulos de 30 px, botones de 58 o más, respuestas de 64 a 76.
- **Un solo botón azul por pantalla.** Lo demás, enlace de texto debajo.
- **Lo urgente, primero.** Si ya has pagado, lo primero es llamar al banco.
- Los textos del diseño son los definitivos: no los alargues ni añadas otros.

## 3. Navegación

| Ruta | Pantalla |
|---|---|
| `/` | `Inicio`, con sesión y sin ella. Se indexa |
| `/comprobar` | Las preguntas y el resultado (`Pregunta`, `ResultadoSenales`, `ResultadoFalta`, `ResultadoBien`). `?oferta=` lleva el tipo elegido. El botón Atrás del navegador vuelve a la pregunta anterior |
| `/verificar`, `/verificar/mensaje`, `/fuentes` | `Verificar`, `Preguntas`, `Fuentes` |
| `/casos`, `/contar` | `Casos`, `Cuenta` |
| `/ya-he-pagado`, `…/banco`, `…/documentos`, `…/denunciar` | `Pague`, `PagueBanco`, `Pague1`–`Pague6` + `PagueDocs`, `PagueDonde` |
| `/como-funciona` | `Landing`. Se indexa |
| `/entrar`, `/mi-cuenta` | Sección 6 |

- **Redirecciones de las rutas antiguas** (conservan sus parámetros): `/antes-de-pagar` → `/comprobar` (sin `oferta`, a `/`), `/verifica` → `/verificar`, `/verifica/preguntas` → `/verificar/mensaje`, `/radar` → `/casos`, `/experiencia` y `/cuenta-tu-experiencia` → `/contar`, `/sobre-protege` → `/como-funciona`, `/ya-he-pagado/pasos` → `/ya-he-pagado/documentos`, `/ya-he-pagado/fin` → `/ya-he-pagado/denunciar`. `/comprobar` sin tipo elegido lleva a `/`.
- **Tres pestañas** (`Barra`): Inicio, Verificar y Casos. Solo se ven en esas tres pantallas. Ya he pagado está siempre en Inicio.
- **Preguntas y pasos:** arriba, Atrás, una barra de progreso continua y X. Sin «Paso n de N» a la vista (sí en `aria-label`).
- **Páginas interiores:** solo Atrás arriba a la izquierda; el título va debajo, grande.
- **Adónde lleva la X:** en Comprobar, a Inicio; en Contar mi caso, a Casos; en Ya he pagado, a «Haz esto ahora».
- **Cuenta:** icono de perfil arriba a la derecha en Inicio (`aria-label` «Entrar» sin sesión, «Mi cuenta» con sesión).
- **Privacidad, Condiciones y Contacto** van en el pie de la landing; Privacidad, también en Mi cuenta.
- **Escritorio** (desde 1024 px): las mismas tres secciones arriba y sin barra de pestañas (`InicioEscritorio`, `PreguntaEscritorio`).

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
| disabled | #6B778A | Botón desactivado |
| success-700 / 500 / 50 | #187A43 / #2E9E5B / #E5F4EA | Confirmación: texto / icono / fondo (borde #A9D8BA) |
| warning-800 / 400 / 50 | #8A4B00 / #F9A719 / #FEF3DC | Advertencia: texto / icono / fondo (borde #F4D39A) |
| danger-700 / 500 / 50 | #B0242A / #E0353B / #FDECEC | Especial atención: texto / icono / fondo (borde #F3BDBF) |

El rojo solo se usa para especial atención: resultado con señales, llamar al banco, eliminar y errores. Nunca como color de marca o decoración.
La banda Latido de 6 colores ya no va en las pantallas de la app ni en la landing.

Sombras (el estilo «Cercano» no usa bordes en tarjetas):
- `--shadow`: `0 1px 2px rgba(20,40,90,.05), 0 8px 24px rgba(20,40,90,.07)` en tarjetas, filas, opciones, chips, pastillas y botones redondos.
- `--shadow-blue`: `0 10px 24px rgba(47,91,214,.28)` en el botón primario.

### Tipografía

- Títulos: Poppins 600 (logo «latido» 700). Texto: Inter 400/500/600/700.
- Escala móvil: 32 inicio · 29–30 título de pantalla · 18–19 respuestas y secciones · 17 botones y filas · 16–16,5 texto · 13–14,5 notas y pestañas. Escritorio: 60 landing · 52 inicio · 36 pregunta.
- Interlineado 1,45–1,5 en texto y 1,2–1,3 en títulos.

### Forma y espacio

- Radios: 16 botones · 18 campos · 20–22 respuestas y filas · 24 tarjetas grandes y barra de pestañas · 32 cabecera azul · 999 chips.
- Espaciado en múltiplos de 2 o 4. Margen de pantalla: 20 en móvil.
- Zonas táctiles de 44 px como mínimo. Botón principal de 58, respuestas de 64 o más.
- Foco: `outline: 3px solid #4A76EF; outline-offset: 2px` en `:focus-visible`.

## 5. Componentes

| Componente | Notas |
|---|---|
| Cabecera azul | Inicio y Entrar. Degradado 150°: #4A76EF → #2F5BD6 (55 %) → #2449B8, radio 32 abajo (40 en escritorio y landing). El contenido se monta 96 px sobre ella |
| Ficha de oferta | 138 px de alto, radio 22, icono en un cuadro de 56 y el nombre debajo. Dos por fila; cuatro en escritorio, de 190 px |
| Botón | 58 px, radio 16, texto de 17. Primario (blue-700 y `--shadow-blue`), secundario (blanco y `--shadow`), enlace de texto (46 px). Desactivado: #6B778A y `aria-disabled` |
| Pregunta | Icono de 76 en un cuadro de 128 (radio 40), título de 29 centrado y tres botones de 68: Sí y No en blanco, «No lo sé» sin fondo |
| Respuesta en lista | Tarjeta blanca de 64 (76 con icono), radio 20–22, texto de 18. Tocar contesta. Al volver atrás, la elegida lleva borde blue-700 y fondo blue-50 |
| Varias respuestas | Fila de 58 con casilla. Solo en «¿Qué notaste?» |
| Resultado | Bloque de color arriba (rojo, naranja o verde suave), icono de 64, título de 30, una línea; debajo, listas de una línea por motivo |
| Fila grande | 84 px, radio 22, icono en un cuadro de 54, título de 17, una línea y flecha (o el icono de enlace externo) |
| Barra de progreso | 8 px, continua, blue-700 sobre #DCE2EA, `role="progressbar"` |
| Campo | 60 px, radio 18, borde 1,5 px border-input, etiqueta visible encima. Importe: 72 px, Poppins 28 |
| Selector de dos | Pastilla #E3E9F3 con la opción elegida en blanco: EUR / CHF, Español / Deutsch, Entrar / Crear cuenta |
| Chip | 44 px, radio 999. Elegido: check + borde blue-700. En Casos, Pide los datos y ¿Cómo pagaste? |
| Barra de pestañas | Flotante, 68 px, radio 24, a 20 px de los bordes. 3 pestañas con icono de 22 y texto. Activa: fondo blue-700 |
| Nota | Una línea de 13,5 px con icono. Como mucho una por pantalla |
| Insignia «Datos ficticios» | Solo en el prototipo o con datos de ejemplo |

Iconos: los de color de Latido (48 viewBox) para ofertas, preguntas y organismos; de línea en `currentColor` para acciones y pestañas. Nunca emojis.

## 6. Cuentas y acceso

- Cuentas propias de Protege. Se entra o se crea la cuenta con Google, con Latido o con un correo. Solo hace falta para contar un caso.
- **`Entrar`** (prop `modo`: entrar / crear): cabecera azul con el escudo, el selector Entrar / Crear cuenta y los tres botones: «Con Google», «Con Latido» y «Con tu correo». El nombre accesible de cada botón incluye la acción («Entrar con Google»). La X vuelve a donde se estaba.
- «Contar mi caso» sin sesión abre `Entrar` y, después, vuelve a `/contar`.
- **Google:** si el correo no existe en Protege, se crea la cuenta al momento.
- **Latido:** permiso en `ConLatido`. Protege recibe solo el correo y un identificador; Latido no ve nada de Protege.
- **Correo:** `EntrarCorreo`, `CrearCorreo` (8 caracteres como mínimo y casilla obligatoria), `RevisaCorreo` (enlace de 24 h) y `Recuperar` (enlace de 1 h; el mensaje no revela si el correo existe).
- **`MiCuenta`:** Mis casos (tocar uno abre la revisión, con cambiar y borrar) · Entro con (conectar o quitar, nunca la última forma de entrar) · Ajustes (idioma, descargar mis datos, privacidad, cerrar sesión, eliminar mi cuenta, con confirmación).
- El icono de Latido es provisional: usa el logo oficial.

## 7. Pantallas

| Tablero | Contenido |
|---|---|
| Inicio, InicioEscritorio | «¿Qué te ofrecen?» · 4 fichas · Ya he pagado · «Gratis y anónimo · Cómo funciona» · el aviso corto |
| Pregunta, PreguntaEscritorio | Una pregunta: Sí, No, No lo sé |
| ResultadoSenales, ResultadoFalta, ResultadoBien | Estado · Por qué · Te falta comprobar · (sin señales) Antes de decidir · el aviso completo · «Pedir los datos por escrito» · «Verificar quién lo ofrece» |
| Verificar | Zefix, SECO, SEM y Pedir los datos · «Más webs oficiales» |
| Preguntas | Chips, el mensaje y «Copiar mensaje» |
| Fuentes | Las 7 webs oficiales |
| Casos, CasosPocos | Trabajo / Vivienda / Ambos · la frase, la barra y 3 filas · «Contar mi caso» · por debajo del umbral, «Aún hay pocos casos» · el aviso corto |
| Cuenta, CuentaCuanto, CuentaSenales, CuentaRevisar, CuentaGracias | De 5 a 7 preguntas, revisar y enviar |
| Pague | «Haz esto ahora»: 1 banco, 2 documentos, 3 denuncia |
| PagueBanco | La frase para el banco |
| Pague1–Pague6 | ¿Qué pagaste? · ¿Qué recibiste? · ¿Cuánto pagaste? · ¿A quién pagaste? · ¿Qué pruebas tienes? · ¿Quién eres? |
| PagueDocs, PagueVista, PagueDetalles, PagueEscritorio | Los 4 documentos, vista previa ES/DE y detalles opcionales |
| PagueDonde | Cantón y 4 sitios: policía, fraude en internet, oficina de trabajo y consulado |
| Entrar… ConLatido, MiCuenta | Sección 6 |
| Landing, LandingTablet, LandingMovil | «Cómo funciona»: cabecera («Antes de decidir, compruébalo.»), pago por adelantado, 3 pasos, «Esta web es solo informativa», «¿Ya has pagado?», 3 compromisos, 3 preguntas y pie |
| Identidad, Sistema, Estados, Flujos | Referencia |

### Preguntas de Comprobar

En este orden. Usan las reglas que ya hay en el catálogo (`question_id`), pero con la pregunta en positivo:

| Pregunta | `question_id` | Sale en | Sí | No | No lo sé |
|---|---|---|---|---|---|
| ¿Te piden dinero por adelantado? | `advance` | todas | señal | — | por comprobar |
| ¿Tienes un contrato escrito? | `no_contract` | todas | — | señal | por comprobar |
| ¿Sabes quién recibe el dinero? | `beneficiary` | todas | — | señal | por comprobar |
| ¿Te meten prisa para pagar? | `pressure` | todas | señal | — | por comprobar |
| ¿Has hablado con la empresa? | `no_employer` | Trabajo, Trabajo y vivienda | — | por comprobar | por comprobar |
| ¿Has visto la vivienda? | `no_visit` | Vivienda, Trabajo y vivienda | — | por comprobar | por comprobar |
| ¿Has comprobado quién te lo ofrece? | `authorization` | todas | — | por comprobar | por comprobar |

- Rojo, «Hay señales de riesgo»: hay señal en anticipo, contrato, quién cobra o prisa. Con una basta. Si hay anticipo, debajo del título va «No es normal que te pidan dinero por adelantado.»; si no, «No pagues todavía.».
- Naranja, «Falta comprobar»: no hay señales, pero queda algo por comprobar.
- Verde, «No vemos señales de riesgo»: nada de lo anterior. Nunca «seguro».
- Las demás preguntas del catálogo se conservan, pero ya no se preguntan ni cuentan como pendientes.

### Aviso

- **Completo**, en los tres resultados (debajo de los botones, siempre visible) y en la landing: «Es solo información.» / «Esta web es solo informativa» + «No debe usarse para tomar una decisión. Eres responsable de informarte, de contrastar la información, de tus decisiones y de sus consecuencias.»
- **Corto**, en Inicio y Casos: «Esta web es solo informativa. No debe usarse para tomar una decisión.»
- En el pie de la landing: «Protege es una herramienta de latido.ch, no es un servicio oficial y no certifica ofertas. Es solo informativa y no debe usarse para tomar una decisión.»
- En Condiciones, el aviso completo es el primer punto.

### Contar mi caso

¿Qué te ofrecieron? · ¿Dónde lo viste? · ¿Cuánto te pidieron? (EUR / CHF) · ¿Pagaste? · ¿Qué recibiste? · ¿Te devolvieron el dinero? · ¿Qué notaste? · revisar.

- «¿Pagaste?» no sale si pidieron «Nada». «¿Te devolvieron el dinero?» solo sale si pagaste. «No seguí adelante» solo sale si no pagaste.
- Se guardan los mismos valores cerrados que ahora. Sin texto libre.

### Documentos de «Ya he pagado»

- Carta al banco, relación de hechos (policía), petición de devolución y lista de pruebas, en español y alemán. Desde Dónde denunciar se preparan también el aviso de fraude en internet y el de la autoridad laboral.
- Se generan en el navegador, solo con hechos declarados y lenguaje neutral («sospecha de fraude» / «Verdacht auf Betrug»). Lo que falte se deja en blanco o se omite; nunca se inventa.
- Pie obligatorio: «Documento preparado por la persona declarante con Protege de latido.ch. No es un formulario oficial.» / «Kein amtliches Formular.»
- Formato suizo en alemán: 1’500, fechas dd.mm.aaaa, «ss» en vez de «ß».

## 8. Responsive

- Móvil 390: una columna. El botón principal queda abajo; si el contenido no cabe, va detrás de él y nunca lo tapa.
- Escritorio de la app: las preguntas, los pasos y las páginas van en una columna centrada de 560 px. Inicio, 4 fichas en 1000 px. Documentos, lista a la izquierda (300 px) y las dos hojas a la derecha.
- **La landing es una sola página** con container queries: más de 960, de 640 a 960 y menos de 640. El teléfono se ve entero en todos los tamaños (clases `.l*` del diseño). Es decorativo: `aria-hidden` e `inert`.
- En escritorio, «móvil» pasa a «ordenador» en las notas de privacidad.

## 9. Estados

- Cargando: bloques grises con la forma del contenido + texto en `role="status"`.
- Vacío: explica el porqué en una línea y ofrece el siguiente paso (MiCuenta `aportaciones=ninguna`, CasosPocos).
- Error: sin tecnicismos, con «Reintentar» y una salida. En formularios, resumen arriba y mensaje junto al campo.
- Confirmación: el botón cambia de estado y aparece un aviso breve (4 s) en `role="status"`.

## 10. Accesibilidad

- WCAG 2.1 AA. Contraste de texto ≥ 4,5:1; bordes de controles ≥ 3:1. latido-blue (#4A76EF) y los fondos claros nunca llevan texto pequeño.
- Todo funciona con teclado y el foco siempre se ve. Opciones con `role="radio"`/`checkbox` y `aria-checked`, o inputs nativos. Pestaña activa con `aria-current="page"`.
- Una sola `h1` por pantalla: el título del cuerpo (o el del estado en el resultado).
- El color nunca va solo: siempre con icono y texto.
- `lang="es"` en la página y `lang="de"` en la vista previa alemana.

## 11. Estados que la foto no enseña

- `Pregunta`: al tocar una respuesta, la elegida se marca un instante (unos 150 ms) y entra la siguiente. Con `prefers-reduced-motion`, sin animación. El foco pasa al nuevo título y el lector de pantalla lo anuncia.
- `Preguntas`: el mensaje cambia con los chips. «Copiar mensaje» pasa a «Copiado» con «Pégalo en WhatsApp o en un correo.».
- `CuentaSenales`: sin nada marcado, el botón dice «Nada de esto».
- `CrearCorreo`, `CuentaRevisar`: el botón final está desactivado hasta marcar la casilla.
- `PagueDonde`: los sitios son desplegables; el primero empieza abierto. Cambian con el cantón.
- `PagueVista`: la pestaña Deutsch lleva `lang="de"` y el botón dice «Descargar en alemán».
- `Pague5`: sin archivos, solo el botón de añadir. Se puede seguir sin pruebas.
- `Recuperar`: tras enviar, aviso verde «Enlace enviado».
- `MiCuenta`: con un caso y sin ninguno (`#p-MiCuenta-ninguna`).

## 12. Recursos

- `disenos/logo-protege.svg`: el escudo, para fondos claros. Al lado va el nombre en dos líneas: «Protege» en Poppins 700 color tinta y debajo «de latido.ch» en Inter 600 azul Latido, como en `#p-Identidad`.
- `disenos/logo-protege-oscuro.svg`: el mismo escudo para fondos oscuros o de color (el pie de la landing, el bloque azul de `#p-Identidad`): lleva un borde fino blanco por fuera y el centro blanco. Al lado, «Protege» en blanco y «de latido.ch» en #C7D5FF.
- `disenos/iconos/*.svg`: los iconos de color de herramientas, organismos y opciones (48 × 48). Úsalos tal cual.
- Iconos de línea: 24 px, `currentColor`, trazo 2,2, puntas redondas. Los de las pestañas (inicio, escudo con check y personas) están dentro de `#p-Barra`: copia sus trazados.
- Google: la «G» de cuatro colores sin cambiarla, según las normas de marca de Google.
- Latido: el icono de «Con Latido» es provisional. Usa el logo oficial de Latido que ya hay en el repositorio (`public/favicon.svg`, o `public/icon-192.png`).

## 13. Antes de publicar

- Comprobar cada enlace oficial y formulario. En el diseño aparecen: zefix.ch, avg-seco.admin.ch, ch.ch, eures.europa.eu, sem.admin.ch, eda.admin.ch, ncsc.admin.ch, report.ncsc.admin.ch, suisse-epolice.ch, kapo.zh.ch y arbeit.swiss.
- Mostrar un correo de un organismo solo si está verificado y es un canal adecuado.
- Revisar los textos en alemán con una persona nativa antes de publicarlos.
- Revisar los datos de Casos: umbral mínimo por grupo y sin campos de texto libre.
