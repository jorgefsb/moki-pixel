# Moki · Publicar en el catálogo de juegos

Regla para todas las incorporaciones o cambios de portada en `sitio/juegos/`, `sitio/juegos/portal/` y `sitio/juegos/portal/en/`.

- Cada juego tiene una imagen estática y una vista previa con movimiento real. Preferir un fragmento corto de una partida, legible sin sonido. No usar un concepto como si fuera una captura. Comprobar derechos y ausencia de datos de jugadores. Localizar el texto visible.
- En `.cat .carta .foto` conservar la imagen y el enlace de Jugar. Añadir un solo `<video data-clip muted loop playsinline preload="none" src="…"></video>`. Guardar el clip local, sin pista de audio. Las portadas futuras usan el controlador compartido `miniaturas.js` y su hoja de estilo, sin excepciones por título.
- Probar al pasar el cursor y al navegar con Tab. La vista previa debe detenerse al salir, ocultar la pestaña o cambiar de juego. En táctil se muestra brevemente una sola portada visible. El primer toque sigue abriendo el juego. Ahorro de datos y movimiento reducido conservan la imagen quieta. Al fallar un clip se mantiene el enlace y un movimiento suave de reserva si procede.
- Antes de fusionar ejecuta `python juegos/tests/miniaturas.py https://pr-N-moki-juegos.jorgefsb.workers.dev` con Playwright y Chromium. Para la carpeta local omite la URL. Probar en los dos idiomas cada tarjeta, verificar que los fotogramas cambian y que todos los enlaces existentes se conservan. Revisar visualmente el recorte en teléfono y pantalla grande y repetir en producción. Revertir únicamente el PR de catálogo si falla.
- Mantener separados el catálogo y los archivos de cada juego. Publicar sólo recursos autorizados, sin fuentes privadas, sesiones, registros personales ni credenciales.

## Curva emocional del jugador

En cada nuevo juego o escena de Moki, partir de la emoción de llegada y de lo que la persona hace para llegar a ella. Unir motivación, mecánica, dinámica y experiencia con imagen, cámara y sonido. El GDD gráfico guarda las bifurcaciones, la prueba y la evidencia. Conocerlo y el diario muestran una versión ES/EN con los recursos autorizados y sin revelar el desenlace.

1. Crear un archivo de datos junto a `sitio/juegos/portal/recorrido/dyad.js` y registrar su título en la lista cerrada de `recorrido/index.html`. Usar la misma visualización aislada en cada idioma, enlazada desde el menú del juego y el catálogo. Incluir la entrada del juego en `JUEGOS` de `worker.js`. No tocar las demás rutas.
2. Cada punto nombra lo que la persona hace, ve, oye y desde dónde lo ve. Etiquetar imágenes y propuestas con honestidad. La altura de 0 a 10 describe intensidad prevista. Guardar la evidencia observada por separado. El dibujo libre para las pruebas se abre con `&recuerdo=1` y permanece en memoria local mientras la pestaña siga abierta.
3. Probar todos los puntos y el cambio de idioma, la vuelta a Jugar, el dibujo, los enlaces, el teclado, el tacto y el movimiento reducido. Mantener el hilo navegable en pantalla angosta. Hacer la prueba con personas sin mostrar la curva propuesta de antemano. Guardar únicamente resultados consentidos.
4. Al publicar, explicar en el diario una elección, un fallo y el cambio que pueda probarse. Separar las metas de las funciones comprobadas, guardar la versión y la forma de volver atrás. Conservar los créditos aprobados en ambos idiomas.
