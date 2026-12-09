# Latido Protege · especificación para Codex

Diseño de referencia: `disenos/protege.html`, exportado del lienzo «Latido Protege» (páginas «Identidad y sistema», «Inicio y cuenta», «Antes de pagar y Verifica», «Radar y Cuenta tu experiencia», «Ya he pagado»).
- Cada pantalla es un `<figure id="p-Nombre">` con el nombre de su tablero (`#p-Entrar`, `#p-Pague6`…). Sus enlaces y botones llevan a la pantalla siguiente.
- `disenos/protege.html?solo=Nombre` enseña una sola pantalla a tamaño real y sin visor, para comparar capturas.
- Es una foto del estado inicial de cada pantalla. Lo que cambia al tocar está en la sección 10.
- Si este documento y el diseño no coinciden en algo visual, manda el diseño.

## 1. Principios que no se negocian

- Gratuito e independiente. Pensado primero para móvil. Muy sencillo.
- Sin inteligencia artificial. Sin intermediación laboral ni de vivienda. Sin acusaciones públicas.
- Sin muro, chat, comentarios, seguidores, valoraciones ni rankings.
- Radar no guarda nombres, teléfonos, IBAN ni datos de terceros. Solo muestra estadísticas agregadas de grupos que alcanzan el umbral mínimo, que se administra. En el diseño, «20» es un ejemplo de ese umbral.
- Latido no certifica ofertas ni decide si hubo delito. Nunca se muestran porcentajes de riesgo ni la palabra «seguro».
- Las herramientas de prevención y los documentos funcionan sin registro. Solo hace falta cuenta para aportar una experiencia.
- Protege tiene **sus propias cuentas**. No hace falta tener Latido: se entra o se crea la cuenta con Google, con la cuenta de Latido o con un correo (ver la sección 5).
- «Ya he pagado» trabaja solo en el navegador. Los datos personales, los del intermediario, las pruebas y los documentos nunca salen del dispositivo y nunca llegan a Radar.
- Nunca se afirma que algo se ha enviado o denunciado. La persona revisa y presenta los documentos.

## 2. Tokens

### Color

| Token | Hex | Uso |
|---|---|---|
| blue-900 | #1C3480 | Titulares en azul, pie oscuro |
| blue-800 | #2449B8 | Botón primario al pasar el ratón |
| blue-700 | #2F5BD6 | Destacar: botones, enlaces, selección, pestaña activa, progreso (texto blanco encima: AA) |
| latido-blue | #4A76EF | Azul oficial de Latido: gráficos, barras y anillo de foco (nunca texto pequeño) |
| blue-100 | #E8EEFD | Fondo de opción elegida, etiquetas |
| blue-50 | #F3F6FE | Fondo de avisos de información (borde #C9D6F7) |
| sky-50 | #E1F4FB | Etiqueta «Recomendado», datos del usuario en documentos |
| ink | #0F1A2B | Texto principal |
| text-2 | #4A5568 | Texto secundario |
| text-3 | #5F6B7D | Marcadores de posición |
| border-input | #7A8699 | Bordes de campos y casillas (3:1) |
| border-option | #CBD3DF | Opciones sin elegir |
| border | #DCE2EA | Tarjetas |
| divider | #E3E8EF / #E8ECF2 | Separadores de cabecera y de filas |
| bg | #F4F6F9 | Fondo de pantalla |
| disabled | #97A3B6 | Botón desactivado |
| success-700 / 500 / 50 | #187A43 / #2E9E5B / #E5F4EA | Confirmación: texto / icono / fondo (borde #A9D8BA) |
| warning-800 / 400 / 50 | #8A4B00 / #F9A719 / #FEF3DC | Advertencia: texto / icono / fondo (borde #F4D39A) |
| danger-700 / 500 / 50 | #B0242A / #E0353B / #FDECEC | Especial atención: texto / icono / fondo (borde #F3BDBF) |
| on-blue-eyebrow | #C7D5FF | Texto pequeño en mayúsculas sobre azul |

El rojo solo se usa para especial atención (resultado con señales de alerta, llamar al banco, errores). Nunca como color de marca o decoración.
La banda Latido de 6 colores (4 px) abre cada pantalla.

### Tipografía

- Títulos: Poppins 600 (logo «latido» 700). Texto: Inter 400/500/600/700.
- Escala: 34 escritorio · 22 título de pantalla móvil · 18–19 sección · 16 opciones y botones · 15 texto · 13,5 ayuda. Nada por debajo de 12.
- Interlineado 1,5 en texto y 1,25–1,3 en títulos.

### Forma y espacio

- Radios: 12 botones, campos y opciones · 16 tarjetas · 999 chips y etiquetas.
- Espaciado en múltiplos de 4. Margen de pantalla: 20 en móvil, 32 en escritorio. Ancho máximo del contenido: 1200–1280.
- Zonas táctiles de 44 px como mínimo. Botón principal de 52, opciones de 56.
- Foco: `outline: 3px solid #4A76EF; outline-offset: 2px` en `:focus-visible`.

## 3. Componentes

| Componente | Notas |
|---|---|
| Botón | primario (blue-700, texto blanco) · secundario (blanco, borde 2 px blue-700) · suave (blue-100) · texto (subrayado) · desactivado (#97A3B6, `aria-disabled`) |
| Fila de opción | 56 px, borde 2 px. Elegida: borde blue-700, fondo blue-100, marca llena. Radio redondo, casilla con radio 7. Icono de color opcional a la izquierda |
| Chip | 44 px, radio 999. Elegido: check de línea + borde blue-700 |
| Segmentado | Sí / No / No lo sé (o 2 opciones). Elegido: fondo blue-700, texto blanco |
| Campo | 50 px, borde 1,5 px border-input. Etiqueta visible encima, «(opcional)» en text-2, ayuda debajo con `aria-describedby`. Error: borde 2 px danger-700 + mensaje con icono |
| Aviso | info / ok / aviso / atención, siempre con icono de color y texto |
| Cabecera de paso | atrás · nombre de la herramienta · cerrar; «Paso n de N» + nombre del paso; barra segmentada |
| Pie de pasos | fijo abajo: Atrás (112 px) + Siguiente |
| Barra de pestañas | Riesgo · Verifica · Inicio (logo en anillo) · Radar · Ya pagué. Activa blue-700 en 700, inactiva text-2. Se oculta dentro de los formularios |
| Fila de enlace | icono de color, título, subtítulo, flecha |
| Etiqueta | Recomendado (sky-50 + blue-700) · Denuncia penal (blue-100 + blue-900) · Comunicación de incidente (sky-50 + blue-700) · Urgente (danger) |
| Insignia «Datos ficticios» | borde discontinuo. Obligatoria en todo dato de ejemplo |

Iconos: los iconos de color de Latido (48 viewBox) para herramientas, organismos y opciones; iconos de línea de 24 px en `currentColor` para acciones. Nunca emojis.

## 4. Pantallas

| Tablero | Contenido | Notas |
|---|---|---|
| Inicio, InicioEscritorio, InicioTablet | Cabecera, héroe «¿Te piden dinero para venir a Suiza?», 5 herramientas, impacto, pie | El impacto solo muestra datos reales; sin datos suficientes, una invitación (prop `impacto`) |
| Menu, MiCuenta | Menú móvil; formas de entrar conectadas; mis aportaciones (modificar, eliminar); privacidad (descargar datos, eliminar aportaciones, eliminar la cuenta) | Sin expedientes ni documentos guardados |
| Entrar, CrearCuenta, EntrarCorreo, CrearCorreo, RevisaCorreo, Recuperar, ConLatido | Acceso con Google, Latido o correo | Ver la sección 5 |
| Antes1–3, AntesFin, AntesSinSenales | 6 ofertas → solicitudes (varias) → 8 comprobaciones → resultado | 3 resultados: especial atención / comprobar / sin señales. Descargo siempre visible |
| Verifica1, Verifica2, Fuentes, Preguntas | Categoría → lista de comprobaciones → organismos → mensaje copiable | Sin resultados de verificación inventados ni sellos |
| Radar1, Radar2, RadarPocos | Filtros por características → estadística agregada → grupo por debajo del umbral | No es una probabilidad. Sin búsqueda por empresa o persona |
| Cuenta1–4, CuentaRevisar, CuentaGracias | Entrada (Google, Latido o correo) → 7 preguntas cerradas → confirmación obligatoria → gracias | Sin texto libre ni datos de terceros |
| Pague1–8, PagueVista, PagueEscritorio | Qué ocurrió (+ llama a tu banco) → datos → intermediario (opcional) → servicio y pagos → pruebas → documentos → dónde acudir → ayudar a otros | Todo en el navegador. Documentos ES/DE (FR/IT después) |
| Identidad, Sistema, Estados, Flujos | Marca, tokens, componentes, estados y recorridos | Referencia |

### Documentos de «Ya he pagado»

- Relación de hechos para la policía, comunicación de incidente digital, solicitud de devolución, comunicación al banco, comunicación a una autoridad laboral, índice de pruebas y expediente completo.
- Se generan con plantillas en el navegador, solo con hechos declarados, en lenguaje neutral («sospecha de fraude» / «Verdacht auf Betrug»).
- Pie obligatorio: «Documento preparado por la persona declarante con Latido Protege. No es un formulario oficial.» / «Kein amtliches Formular.»
- Acciones: descargar PDF ES, descargar PDF DE, imprimir, copiar texto, preparar correo (`mailto:` sin destinatario, que la persona rellena).
- Formato suizo en alemán: 1'500, fechas dd.mm.aaaa, «ss» en vez de «ß».

## 5. Cuentas y acceso

- Cuentas propias de Protege, independientes de Latido. Un mismo usuario puede tener conectadas varias formas de entrar.
- **Google:** OAuth de Google. Si el correo no existe en Protege, se crea la cuenta al momento.
- **Latido:** OAuth con Latido.ch (pantalla de permiso `ConLatido`). Protege recibe solo el correo y un identificador; no recibe perfil, publicaciones, actividad ni contraseña. Latido no ve nada de Protege.
- **Correo:** correo + contraseña (8 caracteres como mínimo), casilla obligatoria de condiciones y privacidad, enlace de confirmación (24 h). Recuperar la contraseña con un enlace de 1 h y un mensaje que no revela si el correo existe.
- No se pide el nombre. El correo nunca se muestra a otras personas.
- `Entrar` y `CrearCuenta` muestran los tres métodos y «Seguir sin cuenta». Al entrar desde Cuenta tu experiencia, se vuelve a la pregunta 1.
- Mi cuenta: formas de entrar (conectar o desconectar; nunca quitar la última), aportaciones, descargar datos, eliminar aportaciones y eliminar la cuenta.
- El icono de Latido en los botones es provisional: usa el logo oficial de Latido.

## 6. Responsive

- Móvil 390: una columna, barra de pestañas abajo, formularios con un tema por paso.
- Tablet (768) y escritorio: el inicio se reorganiza con container queries. Por debajo de 980 px de ancho de contenedor, el menú horizontal pasa al botón de menú (`.solo-ancha` / `.solo-estrecha`).
- Escritorio de «Ya he pagado»: lista de pasos a la izquierda (260 px), documento ES y DE en dos columnas (`auto-fit, minmax(340px, 1fr)`).

## 7. Estados

- Cargando: bloques grises con la forma del contenido + texto en `role="status"`.
- Vacío: explica el porqué y ofrece el siguiente paso (MiCuenta `aportaciones=ninguna`, RadarPocos).
- Error: sin tecnicismos, con «Reintentar» y una salida. En formularios, resumen arriba y mensaje junto al campo.
- Confirmación: el botón cambia de estado y aparece un aviso breve (4 s) en `role="status"`.

## 8. Accesibilidad

- WCAG 2.1 AA. Contraste de texto ≥ 4,5:1; bordes de controles ≥ 3:1. latido-blue (#4A76EF) y los fondos claros nunca llevan texto pequeño.
- Todo funciona con teclado y el foco siempre se ve. Opciones con `role="radio"`/`checkbox` y `aria-checked`, o inputs nativos.
- El color nunca va solo: siempre con icono y texto.
- `lang="es"` en la página y `lang="de"` en la vista previa alemana.

## 9. Antes de publicar

- Comprobar cada enlace oficial y formulario. En el prototipo aparecen: zefix.ch, avg-seco.admin.ch, ch.ch, eures.europa.eu, sem.admin.ch, eda.admin.ch, ncsc.admin.ch y report.ncsc.admin.ch, suisse-epolice.ch, kapo.zh.ch, arbeit.swiss.
- Mostrar un correo de un organismo solo si está verificado y es un canal adecuado.
- Revisar los textos en alemán con una persona nativa antes de publicarlos.
- Revisar los datos de Radar: umbral mínimo por grupo y sin campos de texto libre.

## 10. Estados que la foto no enseña

- Opciones, chips, casillas y segmentados se marcan al tocar (sección 3). Las pantallas enseñan una respuesta de ejemplo ya elegida.
- `Pague1`: «Sí» en «¿Pagaste en los últimos 7 días?» hace aparecer arriba el aviso rojo «Llama a tu banco ahora» (`role="alert"`).
- `Cuenta3`: «¿Recuperaste tu dinero?» solo sale si «¿Llegaste a pagar?» es «Sí».
- `AntesFin`: tres resultados, en `#p-AntesFin` (especial atención), `#p-AntesFin-comprobar` y `#p-AntesSinSenales`.
- `Inicio`: el impacto sin datos (`#p-Inicio`) y con datos (`#p-Inicio-con-datos`). `MiCuenta`: con una aportación y sin ninguna (`#p-MiCuenta-ninguna`).
- `Verifica2`: la lista cambia con el tipo elegido. Marcar un punto lo da por comprobado por la persona; nunca por Protege.
- `Preguntas`: «Copiar» pasa a «Copiado».
- `PagueVista`: pestañas ES y DE; la alemana lleva `lang="de"`.
- `EntrarCorreo`, `CrearCorreo`: el ojo muestra u oculta la contraseña (`aria-pressed`).
- `CrearCorreo`, `CuentaRevisar`: el botón final está desactivado hasta marcar la casilla, y debajo se explica por qué.
- `Recuperar`: tras «Enviar el enlace», el botón deja paso al aviso verde «Revisa tu correo».

## 11. Recursos

- `disenos/logo-protege.svg`: el escudo. Al lado va el texto: «latido» en Poppins 700 color ink y «protege» en blue-700, como en `#p-Identidad`.
- `disenos/iconos/*.svg`: los iconos de color de herramientas, organismos y opciones (48 × 48). Úsalos tal cual.
- Iconos de línea para acciones: 24 px, `currentColor`, trazo 2 (los de la app sirven).
- Google: la «G» de cuatro colores sin cambiarla, según las normas de marca de Google.
- Latido: el icono de «Continuar con Latido» es provisional. Usa el logo oficial de Latido que ya hay en el repositorio (`public/favicon.svg`, o `public/icon-192.png`).
