# Registro y legibilidad móvil

El alta desde Suizamente termina en dos pasos: datos de la cuenta y cantón/idiomas. No presenta «¿Qué buscas en Latido?» ni el alta de creador, y envía los intereses vacíos. La cuenta sigue siendo la misma de Latido. El registro cuyo destino es Latido conserva sus tres pasos e intereses.

Cuando el servicio de acceso informa de que la cuenta existe, el formulario muestra «Esta cuenta ya existe en Latido» y el botón «Entrar con mi cuenta de Latido». Admite tanto el error explícito como la respuesta de usuario sin sesión y sin identidades. No se añaden consultas para buscar cuentas. El botón conserva el email y el destino original, incluido el enlace de amistad, limpia la contraseña de alta y permite entrar con email o Google. El aviso recibe el foco para que no quede fuera de la vista.

Los botones de los formularios cargan su estilo en la aplicación independiente: principal azul de Latido, secundario gris, al menos 52 px de alto y texto de 16 px. Los cuatro accesos de la pantalla de entrada y las acciones de un enlace de amistad fallido tienen al menos 58 px; las acciones de reintentar/ver amigos se separan y se distinguen visualmente.

En pantallas móviles, los campos de texto, contraseñas, selectores y áreas de texto tienen un mínimo de 16 px para evitar el aumento al enfocarlos en iPhone. Se conserva el zoom manual; no se restringe el viewport ni se alteran interruptores o casillas. La regla incluye los diálogos que se montan fuera de la pantalla principal.

La preparación del duelo agrupa las dos instrucciones en un recuadro neutro y opaco con los iconos propios. El texto conserva el número de preguntas configurado y explica el desempate. El fondo y el texto se adaptan a claro/oscuro con contraste mínimo 4,5:1. No cambia ninguna regla ni recompensa del duelo.

## Archivos

- `game/src/pages/Auth.jsx` y `Auth.css`: dos pasos en Suizamente, aviso y acceso de cuenta existente, botones completos.
- `game/standalone.css`: tamaño móvil de los controles sin restringir la ampliación manual.
- `game/src/components/suizamente/v2/production.css`: accesos grandes de la pantalla de entrada.
- `game/src/components/suizamente/v2/Community.jsx` y `play.css`: acciones del enlace de amistad.
- `game/src/components/suizamente/v2/Duels.jsx` y `play.css`: recuadro de instrucciones del duelo.
- `scripts/test-registro-y-legibilidad-browser.mjs`: duplicados explícitos y ocultos, enlace conservado al entrar, intereses solo en Latido, tamaños y colores de botones, campos móviles y duelo real.
- `scripts/test-suizamente-friend-invites-browser.mjs`: regresión del alta nueva con enlace de amistad, ahora en dos pasos.
- `disenos/capturas-registro-y-legibilidad/`: capturas a 390 × 844 y 375 × 667, claro/oscuro, Chromium/WebKit.

No requiere migraciones ni cambios en configuración. Comprobar con las dos pruebas de navegador (también con `--webkit`) y `npm run build`. Para probarlo en la app: abrir un enlace de amistad, intentar crear una cuenta con un email ya registrado y usar el botón del aviso; después abrir la preparación de un duelo.
