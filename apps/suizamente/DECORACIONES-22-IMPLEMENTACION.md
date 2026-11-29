# 22 decoraciones y avisos al aceptar

Implementación solicitada por Latido el 29 de noviembre de 2026.

## Archivos

- `server/suizamente/data/decoraciones.json` y `data/decoraciones.json`: catálogo
  de 22, colecciones, tipos de hueco y condiciones. Los ocho primeros y las
  referencias de huecos se mantienen. No se modifica `data/huecos.json` ni su
  copia privada.
- `public/suizamente-assets/decoraciones3d.js` y las 14 miniaturas nuevas:
  copias exactas del paquete. `scripts/ampliar-decoraciones-datos.mjs` comprueba
  matrices, geometrías y materiales de las ocho figuras iniciales antes de
  copiar. El cargador `suizamenteDecoraciones.js` versiona la URL del motor.
- `MejorasDecorar.jsx`, `mejoras.css`: momento agrupado y figuras en páginas de
  nueve, con Anterior/Siguiente y la ficha de cómo conseguir cada una al tocarla.
  Se incluyen las bloqueadas; cambiar de pestaña vuelve a la primera página.
  Pestañas ordenadas y catálogo completo
  por colección. Prestigio solo aparece en Todo y en el catálogo. La comparación
  con amigos usa el total disponible. Se conserva la edición por cantón.
- `MapPage3D.jsx`: texto del mapa actualizado. `HomeMapPhoto.jsx` descarta un
  resize pendiente tras desmontarse; evita una excepción observada en WebKit.
- `suizamentePushConsent.js`, `pushNotifications.js`, `PushPrompt.jsx`,
  `NotificationBell.jsx`, `Account.jsx`, `MejorasAvisos.jsx`: activación explícita
  de todos los avisos y controles individuales. El estado de activación se
  anuncia cuando las preferencias están guardadas; se comprueba la cuenta antes
  de guardar tras el permiso del navegador. Sincronizar una suscripción existente
  no modifica las elecciones de la persona. La franja nocturna se conserva.

## Migraciones y publicación

1. **V47** añade lectores y validadores para las nuevas condiciones, conserva
   las funciones originales como respaldo y añade índices para aciertos,
   récord y victorias espejo. Los desbloqueos se anotan una vez con el motivo
   `decoracion` y la referencia del id. La reclamación agrupada es atómica.
   Las condiciones de un modo apagado se ocultan, no desbloquean y no permiten
   colocar su figura; su propiedad y colocación guardadas no se borran.
2. **V48** añade únicamente los tipos que faltan al catálogo de la base. No
   reemplaza los ocho anteriores, los huecos, las propiedades ni las posiciones.
3. **V49** conserva la entrega y el programador originales y añade preferencias
   individuales, consentimiento del reto diario, deduplicación diaria y horario
   de Zúrich. Los endpoints de entrega/programación siguen limitados al rol de
   servicio. No se activan avisos retroactivamente a las cuentas existentes.

Secuencia de publicación: V47 y V49, despliegue de los modelos y la interfaz,
y después V48. Así el catálogo nuevo llega cuando sus recursos están disponibles.
Las migraciones se pueden repetir. No hay nuevas tablas ni se elimina ninguna.
No se modifican premios, niveles, asaltos, pagos ni el banco de preguntas.

La hoguera cuenta actividad en fechas de Zúrich del 31 de julio al 2 de agosto,
incluidos ambos extremos. Los datos del evento están en el catálogo. La región
completa se reconoce por sus cofres o sus cantones completos en una misma vuelta;
los demás requisitos usan el historial de partidas, aciertos, asaltos, vueltas,
récord terminado, victorias espejo y rachas de misterios resueltos.

## Pruebas y capturas

```sh
npm run test:decoraciones:22
npm run test:avisos:consentimiento
node scripts/test-decoraciones-22-apagadas.mjs
node scripts/test-decoraciones-22-render.mjs
npm run test:mejoras:servidor
npm run test:mejoras:contenido
npm run test:misterios:calendario
npm run build
```

Las pruebas cubren las 14 condiciones, concesión retroactiva única, reclamación
agrupada repetida, modos apagados, agua/aire y fechas del evento. Chromium y
WebKit comprueban las pantallas a 390 × 844 y 375 × 667, el momento agrupado,
las páginas de 9/9/4, las fichas de todas las páginas, una cuenta nueva sin figuras,
las pestañas y las preferencias tras recargar. Con Decorar apagado no se pide su
API, motor ni miniaturas y las otras pantallas siguen disponibles.

Capturas locales en `output/decoraciones-22/`, con comparaciones lado a lado en
`comparaciones/`. Zúrich tiene ocho huecos: Latido autorizó revisar las 14 nuevas
en dos tandas. Se usa una decoración por hueco, conservando sus coordenadas.
El renderizado con 22 figuras reutiliza las mismas geometrías y materiales en
100 actualizaciones y desactiva sus sombras en el perfil de móvil lento.
La referencia local por software obtuvo aproximadamente 7,20 FPS con ocho y
7,29 con 22; actualizar las posiciones costó 0,079 ms de media. Es una comparación
local, no una medición de teléfonos físicos.

Prueba manual: abre el juego para recibir lo que ya cumplas; elige un cantón
construido, «＋ → Decorar», y entra en «Ver las 22». Para los avisos, acepta el
permiso y revisa los interruptores de Ajustes e Ideas para seguir; desactiva uno
y recarga. El permiso del sistema depende del dispositivo.
