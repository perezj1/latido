# Retoques de Inicio y Álbum

Se han aplicado únicamente los cuatro cambios de MODOS.md, sección 8.

## Barra inferior

`useNavigationClearance.js`, usado por la navegación compartida de `Shared.jsx`,
mide la altura exterior real de la barra, el botón de Inicio que sobresale y el
aviso de instalación cuando aparece. Observa los bordes exteriores con
`ResizeObserver`, incluyendo cambios de padding por el área segura. Reserva al
menos 16 px por encima de todo ello; incluye un píxel de protección para los
redondeos de desplazamiento de los navegadores.

`production.css` aplica ese hueco común, también a los pies adhesivos, y ajusta
el contenedor desplazable de Inicio. El tamaño mínimo heredado ya no puede
impedir que Inicio se reduzca cuando está abierto el aviso de instalación. No se
han modificado la barra ni los controles particulares de Mapa, Tienda o Amigos.
La prueba existente de elegir rival ahora comprueba el margen solicitado al
final de la página, en lugar de exigir que no haya ningún desplazamiento.

## Cofres

`PendingChest.jsx` y `homeNotices.css` contienen la fila compartida. En el Álbum
está antes del botón de sobres; Inicio la coloca bajo el botón principal y antes
de los filtros, solo con `experiencia.cofreEnInicio: true`. Con varios cofres se
mantiene una única fila que abre el primero, con el retorno a Inicio o Álbum.
El Álbum revalida su lectura al volver, para mostrar el siguiente sin quedarse
con una instantánea anterior. `ChestLinks` permanece en el Mapa como antes.

La migración aditiva `supabase/suizamente_v59_retoques_inicio.sql` conserva el
serializador original del cofre y añade `origen`, manteniendo `titulo`, la
propiedad del cofre y la ocultación del contenido antes de abrir. La lectura
existente de Inicio (`GET /api/suizamente/partidas`, también `inicio`) incorpora
`cofres` y `llamadaNegocio`. El Álbum y el Mapa reciben el mismo origen por su
serializador compartido. Abrir cofres conserva sus transacciones y premios.

## Negocios

`HomeBusinessCall.jsx` añade la tarjeta al final de Inicio, después de «Para ti».
La elegibilidad la calcula el servidor: ambos interruptores activos, ningún
negocio en revisión, con cambios pendientes o activo, ninguna entrada en espera
y ningún aplazamiento vigente. El enlace es `/suizamente/negocios/info`; el
acceso del Mapa sigue igual.

`POST /api/suizamente/negocios/llamada-inicio/ocultar` guarda en el jugador
`negocio_llamada_oculta_hasta`. Usa la cuenta autenticada y los días de la
configuración de negocios; no acepta una persona o duración elegida por el
navegador. Se conserva al cambiar de dispositivo. Las otras acciones y tablas
de negocios no se sustituyen.

Los valores publicados en `server/suizamente/data/juego.json` son
`experiencia.cofreEnInicio: true` y
`negocios.llamadaInicio: {activo:true, ocultarDias:30}`. La migración añade el
mismo bloque a la configuración de negocios sin cambiar claves anteriores.
Con los dos interruptores nuevos apagados, desaparecen solamente las dos
novedades de Inicio; el arreglo del Álbum, el margen y el sello siguen activos.

## Sello de Papeles y dinero

Se han copiado los dos SVG suministrados y cambiado exclusivamente los círculos
de la moneda en `sz-sello-papeles` y `sz-sello-papeles-gris`. La moneda es blanca
con verde en el sello conseguido y usa el borde gris claro en el pendiente.
Los demás símbolos se comparan completos con la versión anterior. No se ha
regenerado el sprite. El diseño actualizado de `disenos/modos.html` incluye las
mismas monedas; no hay un PNG independiente de ese sello en los recursos de la
app.

## Pruebas y capturas

- `node scripts/test-retouches-server.mjs`: orígenes, propiedad y cofres
  pendientes, títulos y premios intactos, exclusión de cuentas con negocio o en
  espera, ocultación por cuenta y caducidad configurada.
- `node scripts/test-retouches-assets.mjs`: moneda blanca/gris, todos los demás
  símbolos idénticos e interruptores activos.
- `node scripts/test-retouches-browser.mjs` y `--webkit`: uno, tres y ningún
  cofre; abrir y volver a ambas pantallas; ocultación en otro dispositivo;
  interruptores; latido y menos animaciones; margen al final de Inicio, Mapa,
  Álbum, Tienda, Amigos y elección de rival, y la página de modos sin barra.
- Se comprueba en 390 × 844 y 375 × 667, claro y oscuro, con instalación abierta
  y una reserva simulada de 34 px de área segura. Las capturas y mediciones están
  en `disenos/capturas-modos/retoques/`, junto al diseño.

Se reutilizan la barra, las cabeceras, los iconos y la apertura de cofres de la
app. El botón «Agrega tu negocio» usa el azul de acción del sistema, con su
contraste, y el resto mantiene los tamaños y textos del diseño. Las capturas
se toman con la página hasta abajo para comprobar que la última fila es visible.
