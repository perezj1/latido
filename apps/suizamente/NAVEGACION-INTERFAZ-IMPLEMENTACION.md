# Retroceso e interfaz

El botón de cabecera y Atrás del navegador recorren pantallas útiles. El historial
de la pestaña distingue formularios y rutas de juego: al retroceder las omite,
también después de recargar, y evita repetir la pantalla de la que se viene.
Si no hay otra pantalla anterior, vuelve a Inicio. Desde Inicio, Atrás sigue
saliendo de la app. Las rutas siguen disponibles cuando se abren expresamente.

La política está en `game/navigationHistory.js` y la usa el proveedor existente
`game/navigation.jsx`. Las cabeceras compartidas pasan por esa política; los
destinos explícitos «Nueva partida» y «Elige rival» conservan su navegación.

Al elegir Colocar o Mover una decoración, se enfoca y se muestra el mapa con los
huecos disponibles. Con menos animaciones, el desplazamiento es inmediato.
El foco del buscador de rival se dibuja alrededor de la pill, y el icono de
Compartir de la imagen se muestra entero en blanco sobre azul. Los finales de
los modos solos y El minuto suizo incluyen Volver a Inicio bajo Otra ronda/Otra
vez; los títulos pasan a Ranking de tus amigos.

Pruebas: `scripts/test-navigation-history.mjs`,
`scripts/test-back-and-ui-browser.mjs` (también `--webkit`) y las pruebas
existentes `scripts/test-suizamente-navigation-browser.mjs` en ambos motores.
La prueba de interfaz guarda capturas en `output/retroceso-ui/` y verifica
formularios, una ronda respondida, foco del buscador, compartir y colocación.
No hay migraciones ni cambios de reglas o premios.
