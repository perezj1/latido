# Diccio · Propuesta de notificaciones y comparación

## Estado de producción del 17 de diciembre de 2026

En Yo › Notificaciones, Activar avisos aquí solicita permiso y registra la suscripción del navegador en `diccio-push`. La cuenta utiliza el último dispositivo activado. Para trasladar los avisos, desactivar en el anterior y activar en el nuevo. La prueba activa usa el service worker del dispositivo. Sin permiso se muestra una vista previa. En desarrollo, solo se simulan turnos con la app abierta.

`infra/002-push.sql` está aplicado. La tabla `diccio_push` tiene RLS sin acceso directo de clientes y referencia el progreso. El trabajo `diccio-push-minute` solo invoca la función cuando hay suscripciones. Lee el secreto del trabajo en Vault. Las claves privadas permanecen en Supabase. El navegador solo incluye la clave VAPID pública. No ejecutar la migración otra vez ni reemplazar las claves al publicar.

El servidor consulta el progreso sincronizado y el horario local registrado al activar, reserva cada turno con control de versión y elimina los destinos caducados. Si se cambia de zona horaria, volver a activar. La entrega depende de los permisos, la conexión y el sistema operativo. No se recuperan turnos perdidos. Falta verificar la recepción en dispositivos físicos.

## Propuesta original y estadísticas pendientes

Las secciones siguientes son el diseño histórico. El trabajo desplegado usa una sola tabla para los turnos y no activa las estadísticas agregadas.

## 1. Activación por dispositivo

- En Yo › Notificaciones se ofrecerá activar en este dispositivo las palabras, el recordatorio o ambos. Solo un toque explícito para activarlos podrá pedir permiso al navegador. Las preferencias iniciales, los cambios en la bienvenida y los valores recuperados de la cuenta nunca equivaldrán a consentimiento. Si se rechaza, explicar cómo cambiar el permiso, sin insistir.
- En iPhone y iPad se mostrará primero la guía de instalación cuando haga falta. Web Push requiere una app añadida a la pantalla de inicio desde iOS/iPadOS 16.4 y una interacción directa. [Requisitos de WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
- El service worker de Diccio recibirá el evento `push`. Usará el mismo formato que la vista previa de la tarea 18. El título será `lema(p)` («Termin, der») y el cuerpo contendrá solo el significado («cita»). Mostrará el icono de Diccio y una etiqueta estable por palabra. La pantalla de bloqueo puede ser visible para otras personas. Limitar el contenido a vocabulario del catálogo, sin nombres, fallos ni texto privado.
- Al tocar la notificación, abrir o enfocar Diccio en `/descubre?palabra=<id>`. Conservar el parámetro al resolver alias y al iniciar sesión. Validar el identificador contra el catálogo local y abrir la ficha incluso en una ventana ya abierta. Si falta la palabra, mostrar una explicación y la pantalla de palabras. La racha abre la app sin ficha.
- Desactivar el último tipo de aviso revocará la suscripción. Al cerrar sesión se desasociará ese dispositivo. Borrar los datos de Diccio eliminará también sus suscripciones y envíos pendientes.

## 2. Datos y permisos

Propongo limitar el envío a **cuentas de Diccio**. La app requiere entrar y ya guarda el progreso por cuenta. Un identificador anónimo introduciría una segunda identidad que habría que proteger, borrar y fusionar. No lo crearía ahora.

| Recurso propuesto | Contenido y acceso |
| --- | --- |
| `diccio_push` | Suscripción y claves del navegador, propietario, zona horaria IANA, canales consentidos, ajustes de aviso, temas, fecha de actualización y estado. Un dispositivo de envío activo por cuenta para empezar. Al activar otro, informar de que sustituye al anterior. |
| Registro privado de envíos | Identificador interno de cuenta y dispositivo, fecha local, tipo, turno, palabra, estado y caducidad. Conservar solo lo necesario para reintentos y deduplicación, inicialmente 7 días. |
| Caché privada de comparación | Una fila por juego y una de Todos, con los agregados y el momento de cálculo. Nunca una lista pública de jugadores. |

Activar RLS y revocar permisos generales. Sin acceso anónimo. El registro y la baja validarán la sesión y tomarán el propietario de la identidad autenticada. Las políticas de propietario exigirán `auth.uid() = user_id` tanto en lectura y borrado como en la comprobación de altas y actualizaciones. No exponer endpoints ni claves a otras cuentas. Los registros internos y la caché solo los manejará el servidor. Validar los destinos HTTPS de proveedores de push admitidos, los tamaños, la zona, los temas y el límite de cinco en el servidor. No registrar suscripciones completas en los logs.

## 3. Envío y horario

Usaría [Supabase Cron](https://supabase.com/docs/guides/cron) con un trabajo exclusivo de Diccio cada 15 minutos y una Edge Function propia. En el repositorio ya existe el patrón de Cron y peticiones HTTP en `supabase/conversation_followups_cron.sql` y un ejemplo de Web Push en `supabase/functions/latido_push_notification/index.ts`. Se pueden reutilizar las técnicas sin alterar esos recursos ni depender de un segundo programador en Vercel.

1. El trabajo lee las preferencias vigentes y la zona local del dispositivo. Se actualiza la zona al abrir la app y al volver al primer plano. Reutiliza `notificationTimes` y `chooseNotification` de `src/notifications.js` sobre el mismo catálogo. Prioriza nivel y temas, evita repetir la última palabra si hay alternativas y excluye el dialecto cuando corresponde.
2. Los horarios redondeados a cinco minutos no siempre coinciden con el cuarto de hora. Propongo que el trabajo prepare los turnos de los próximos 15 minutos en una cola privada. Un despachador ligero de base de datos revisaría cada minuto los turnos vencidos y llamaría a la función de envío solo cuando los haya. Requiere autorización también para ese segundo trabajo. Una alternativa más sencilla es aceptar hasta 14 minutos de retraso y descartar turnos que ya estén fuera del intervalo.
3. Antes de enviar, comprobar de nuevo consentimiento, zona y ventana inclusiva. Reservar en una transacción un turno único por cuenta, fecha local y canal. Bloquear el contador diario por cuenta y suscripción. Respetar el menor entre la cantidad elegida y cinco, aunque se cambien preferencias, dispositivo o zona. No repetir un turno por reintento, llamada simultánea o cambio de hora. Ante un intervalo de duración cero o turnos que coinciden, propongo un solo aviso en ese instante. Si un horario local no existe por el cambio de hora, omitirlo. No recuperar de golpe palabras atrasadas. Limitar la caducidad de cada mensaje al final del intervalo. La entrega final depende del móvil y de la red.
4. La racha tiene un aviso independiente como máximo, en el día marcado y a su hora. Consultar los eventos de juego sincronizados del día local antes de enviarlo. Una partida sin conexión todavía no sincronizada puede hacer que llegue un recordatorio innecesario.
5. Borrar las suscripciones caducadas ante 404 o 410. Reintentar fallos temporales con espera y caducidad, sin generar nuevas reservas ni duplicar un envío de resultado incierto.

## 4. Claves y biblioteca

Generar un par VAPID **exclusivo de Diccio**. La pública se entrega al navegador. La privada, el contacto VAPID y la credencial del programador se configuran en secretos del servidor o Vault según corresponda. Ninguna clave privada en Vite, Git, capturas, chat ni respuestas al cliente. Solicito autorización para usar `web-push` en la función de servidor, fijando una versión revisada. No se ha instalado ninguna dependencia. Al desactivar el servicio, detener los trabajos y vaciar los turnos pendientes antes de retirar las claves.

## 5. Tú y los demás

- Cada hora calcular por cuenta el número de palabras distintas con acierto en cada uno de los seis modos reales. Aleatorio ya registra el modo de cada pregunta. Para Todos, deduplicar por palabra e incluir aciertos históricos sin modo. Una misma palabra cuenta una vez aunque se haya acertado varias veces. Para el máximo de cada juego usar el catálogo y sus criterios de elegibilidad.
- Contar solo cuentas que juegan en ese modo, sin segmentar por tema, nombre, ubicación o nivel. Para incluir en el futuro a quienes han participado sin acertar, registrar también el modo de cada intento nuevo. Cuando no haya constancia del modo antiguo, no atribuirlo. Si hay menos de **50 participantes** en un juego, devolver `null` para ese juego.
- Una RPC de solo lectura, accesible a usuarios autenticados, admitirá únicamente uno de los siete filtros y devolverá `{ personas, maximo, barras[20], media }` o `null`. Sin nombres, correos, identificadores, marcas de tiempo individuales ni filas por persona. Ejecutarla sobre la caché con privilegios mínimos y ruta de búsqueda fija. Sin consultas del navegador al progreso ajeno.
- La app conectará `obtenerReparto(juego)` a esa respuesta. La media se calcula con los totales reales. El porcentaje se estima interpolando dentro de la barra, como en el diseño. Con cero aciertos se omite la ficha. Ante falta de datos o error se mantiene el número propio sin porcentaje.

## 6. Costes, pruebas y autorización

El planificador de 15 minutos se ejecuta 96 veces al día, 2.880 en 30 días. La caché añade 720 cálculos SQL mensuales. El segundo trabajo propuesto haría 43.200 comprobaciones SQL mensuales. Las comprobaciones vacías pueden quedar en la base de datos. Con 1.000 personas y cinco palabras se alcanzarían 150.000 mensajes en 30 días, más hasta 30.000 recordatorios. Enviar por lotes permite agrupar mensajes en menos invocaciones.

[Tarifas de Supabase para Edge Functions](https://supabase.com/docs/guides/platform/manage-your-usage/edge-function-invocations). La cuota incluida es de 500.000 invocaciones en Free y 2 millones en Pro. En planes con exceso facturable se cobran 2 USD por bloque adicional de un millón. La cuota se comparte con el resto de la organización. El coste adicional puede ser cero si queda capacidad. Falta comprobar el plan, consumo actual, transferencia y carga de base de datos antes de habilitar envíos. No se ha contratado ningún servicio.

Antes de abrirlo a usuarios, probar con cuentas de prueba en Safari instalado y Chrome Android. Verificar rechazo y baja, cambio de teléfono, zona y horario de verano, cinco envíos como máximo, racha omitida tras jugar, 404/410, aislamiento RLS entre dos cuentas, agregados con 49 y 50 participantes y apertura de ficha con la app cerrada y abierta.

**Decisión pendiente.** ¿Autorizas las tablas privadas y sus políticas, la RPC y su caché, los trabajos de Supabase, la Edge Function con `web-push`, las claves VAPID propias y la integración Web Push? Propongo empezar con una cuenta por usuario, un dispositivo activo y el despachador por minuto para respetar las horas elegidas. Necesitaré un contacto técnico VAPID y confirmar la cuota disponible. No envíes claves privadas por chat.
