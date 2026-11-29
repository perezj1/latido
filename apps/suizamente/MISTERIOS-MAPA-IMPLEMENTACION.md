# Misterios completos y mapa compacto

Solicitud de Latido del 29 de noviembre de 2026.

## Contenido y SQL

El calendario de 366 días se conserva hasta el 28 de noviembre de 2027. La
adaptación anterior escondía la palabra en la segunda pista y dejaba preguntas
sin referente visible. Se corrigen 261 preguntas o conjuntos de pistas a partir
del banco editorial existente. No se añaden hechos ni se modifica el banco de
preguntas, las opciones, su orden, la correcta, el dato final o las recompensas.

`herramientas/generar-calendario-misterios.mjs --corregir --escribir` permite una
corrección explícita; el modo normal mantiene congelado el calendario publicado.
`node herramientas/generar-misterios.js --escribir` valida y compila las fuentes.
El manifiesto de procedencia conserva origen y hash de cada adaptación.
`herramientas/validar-misterios-coherencia.mjs` impide preguntas de vocabulario
sin palabra/definición, primeras pistas vacías, pistas repetidas y marcadores
incompletos. Las siluetas deben tener geometría.

`scripts/generar-misterios-correccion.mjs` compara el calendario con la publicación
original V43 y genera `supabase/suizamente_v46_misterios_coherentes.sql`. Esta
transacción bloquea cada día y comprueba opciones, correcta y dato. Solo actualiza
pregunta y pistas; rechaza otra revisión editorial que no sea la original o esta
misma corrección. Aplicarla dos veces produce el mismo resultado. No toca intentos
ni movimientos. La solución, el dato final y las pistas cerradas siguen privados.

## Interfaz

- `MapActions.jsx`, `MapPage3D.jsx`, `mapCards.css`: botón «＋» inferior derecho,
  opciones hacia arriba, cierre exterior/Escape y foco recuperado. Decorar
  transmite el cantón y la decoración pendiente; exige nivel 1 o superior.
- `MejorasDecorar.jsx`: flecha compacta para elegir otro cantón. No se amplía el
  alcance de la edición a toda Suiza.
- `NegociosGratis.jsx`, `negocios.css`, `WorldMap.jsx`: ejemplo ilustrativo de
  Zúrich con el modelo original de café, una plaza real y una chincheta con
  etiqueta propia. Es solo una vista local; no registra un negocio, una oferta,
  una impresión ni un pago. El alta y la revisión de Latido se conservan.

## Verificación

```sh
npm run test:misterios:calendario
npm run test:mejoras:contenido
npm run test:mejoras:servidor
node scripts/test-carga-canton-browser.mjs
node scripts/test-carga-canton-browser.mjs --webkit
node scripts/test-negocios-gratis-browser.mjs
node scripts/test-negocios-gratis-browser.mjs --webkit
npm run build
```

La prueba del calendario aplica V43 y V46 dos veces, compara las respuestas y
conserva intentos previos, resueltos o en curso, y el libro de movimientos.
El navegador comprueba el vocabulario visible con una sola pista, las opciones
del mapa y el ejemplo 3D, además del flujo gratuito completo. Tamaños: 390 × 844
y 375 × 667; Chromium y WebKit. Capturas en `output/carga-rapida/` y
`output/negocios-gratis/` (artefactos locales ignorados por Git).

Prueba manual: abrir el misterio; la palabra debe verse antes de pedir pistas.
Elegir un cantón construido en el Mapa, abrir «＋», entrar en Decorar y regresar
con la flecha. «Añadir mi negocio» lleva a la presentación y su maqueta de ejemplo.
No hay contenido comercial ficticio en la base de producción.

V46 aplicada en producción el 29 de noviembre de 2026. La comprobación anterior
y posterior conserva 366 días, 2 intentos y 2 premios; el hash de opciones,
correctas y datos finales no cambia. La pregunta de «Grüezi» ya tiene su palabra.
No hace falta ejecutar SQL manual. Los generadores, el calendario, contenido y
servidor de mejoras, los dos navegadores móviles y la compilación han pasado.
