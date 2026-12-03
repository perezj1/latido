# Experiencia

Implementa las cinco propuestas de `suizamente/EXPERIENCIA.md` y
`disenos/experiencia.html`. Por indicación posterior de Latido, los cinco
interruptores de `server/suizamente/data/juego.json` quedan **en true** para
probarlos en producción. Cada uno admite `false` independientemente.

## Archivos

- `game/src/lib/suizamenteExperience.js`: estados de región, selección de la
  siguiente partida y primera sesión, resumen persistente separado por cuenta.
- `ExperienceMap.jsx` y `MapPage3D.jsx`: hoja de regiones y visita de solo lectura;
  usan `WorldMap.verRegion` sin alterar modelos, niveles, progreso ni costes.
- `ExperienceModes.jsx` y `MejorasShared.jsx`: descripción y disposición de los
  modos existentes con 0, 1, 2, 3 y 4 accesos.
- `ExperienceFinals.jsx`, `Game.jsx`, `Home.jsx`, `MejorasMinuto.jsx`,
  `MejorasEspejo.jsx`, `MejorasMisterio.jsx`, `MejorasWortli.jsx`,
  `Duels.jsx`, `Rewards.jsx` y `SuizamenteApp.jsx`:
  finales, cofre dentro del resumen, sobre explícito y novedades agrupadas.
  Inicio no muestra el aviso de novedades ni reserva espacio para él; los avisos
  pequeños siguen disponibles en los resúmenes de resultados.
  Las confirmaciones de lectura reutilizan la cola existente con reintento.
- `ExperienceShare.jsx`, `experienceStory.js`, `ShareImage.jsx` y `mapPhotos.js`:
  imágenes locales 390 × 693, radios, apodo opcional y fotos del cantón sin
  deformación. El misterio usa una lista explícita de campos seguros: no incluye
  solución, opciones ni dato. Un apodo con `@` no se incorpora a estas imágenes.
- `Onboarding.jsx` y `experience.css`: bienvenida de dos pasos y estilos
  acotados a los componentes nuevos, con tamaños bajos y tema oscuro.
- `server/suizamente/{config,http}.mjs`: exposición de los interruptores mediante
  la configuración existente; no cambia ninguna ruta.

**No hay migraciones, tablas, endpoints, premios ni contenido nuevos.** No es
necesario ejecutar SQL en Supabase para esta entrega. La configuración pública
superpone estos interruptores desde el archivo del servidor, aunque la versión
almacenada de la configuración sea anterior.

## Probar

Desde `apps/suizamente`:

```sh
npm run dev:experiencia
npm run dev:experiencia -- --solo=mapaRegiones
npm run dev:experiencia -- --apagada
npm run test:experiencia
npm run test:experiencia:browser
npm run test:experiencia:finales
npm run test:experiencia:apagada
npm run capturas:experiencia
npm run build
```

La vista local usa cuentas y PostgreSQL temporales. No escribe en Supabase.
La prueba completa usa React y las operaciones SQL existentes para terminar una
partida, dejar el cofre guardado, abrirlo una sola vez, iniciar otra ronda,
resolver un misterio y completar la bienvenida con una cuenta nueva.

Las capturas de Chromium y WebKit se guardan en `output/experiencia/`, a
390 × 844 y 375 × 667, en claro y oscuro. Los archivos `*-completa-*` muestran el
contenido desplazable de Inicio entero; las capturas normales conservan el
viewport móvil. `comparaciones/index.html` pone cada pantalla al lado del diseño
original; las imágenes para compartir conservan su resolución nativa.

`test:experiencia:apagada` carga las fuentes reales de la versión anterior
`506b2c1` con las mismas cuentas. Compara controles, etiquetas, geometría y
colores, y tolera únicamente diferencias mínimas de rasterizado; mantiene el
orden de las hojas de estilo para aislar la comparación de las precargas.

En dispositivos: abrir Inicio y deslizar los modos; Mapa → nombre de región →
región completada → cantón → Decorar o Compartir; terminar una partida y abrir
el cofre sin salir del final; probar Compartir desde Minuto y Misterio. La
bienvenida se puede repetir desde Ajustes sin volver a cobrar el regalo.

Las tarjetas de «Juega ahora» reservan el mismo espacio para el título y la
descripción, y alinean las pastillas al pie. La pastilla genérica de Reto espejo
dice «Sin turnos»; los retos recibidos conservan su texto personal. El selector
de regiones muestra la flecha en un círculo azul y «Añadir mi negocio» usa el
icono propio `tuNegocio`, manteniendo sus destinos y acciones.

Por indicación de Latido, se unifica también el resto de la identidad de
Negocios con `tuNegocio`: presentación gratuita y de pago, filas de negocio,
fichas, plazas y marcadores del mapa. Las figuras 3D y sus miniaturas siguen
representando el tipo y el color elegidos por cada negocio.

## Límites de verificación

Los diálogos y los nombres accesibles se prueban con teclado, Escape, foco y
movimiento reducido. La hoja nativa de compartir se comprueba con un sustituto
de `navigator.share`: queda la comprobación manual en iPhone/Android y con un
lector de pantalla real. Los datos personales, el progreso y la economía siguen
siendo los del servidor.

La suite general ya tenía dos fallos antes de esta entrega:
`test/datos-demo.test.mjs` y `test/service-worker-update.test.mjs`.
La prueba antigua de compartir también espera `.sv-canton-build`, el botón de
la barra de cantón retirada por una tarea anterior. No se cambian reglas ni
pantallas para satisfacer esos contratos antiguos.
