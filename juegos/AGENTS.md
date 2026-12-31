# Moki · Publicar en el catálogo de juegos

Regla para todas las incorporaciones o cambios de portada en `sitio/juegos/`, `sitio/juegos/portal/` y `sitio/juegos/portal/en/`.

- Cada juego tiene una imagen estática y una vista previa con movimiento real. Preferir un fragmento corto de una partida, legible sin sonido. No usar un concepto como si fuera una captura. Comprobar derechos y ausencia de datos de jugadores. Localizar el texto visible.
- En `.cat .carta .foto` conservar la imagen y el enlace de Jugar. Añadir un solo `<video data-clip muted loop playsinline preload="none" src="…"></video>`. Guardar el clip local, sin pista de audio. Las portadas futuras usan el controlador compartido `miniaturas.js` y su hoja de estilo, sin excepciones por título.
- Probar al pasar el cursor y al navegar con Tab. La vista previa debe detenerse al salir, ocultar la pestaña o cambiar de juego. En táctil se muestra brevemente una sola portada visible. El primer toque sigue abriendo el juego. Ahorro de datos y movimiento reducido conservan la imagen quieta. Al fallar un clip se mantiene el enlace y un movimiento suave de reserva si procede.
- Antes de fusionar ejecuta `python juegos/tests/miniaturas.py https://pr-N-moki-juegos.jorgefsb.workers.dev` con Playwright y Chromium. Para la carpeta local omite la URL. Probar en los dos idiomas cada tarjeta, verificar que los fotogramas cambian y que todos los enlaces existentes se conservan. Revisar visualmente el recorte en teléfono y pantalla grande y repetir en producción. Revertir únicamente el PR de catálogo si falla.
- Mantener separados el catálogo y los archivos de cada juego. Publicar sólo recursos autorizados, sin fuentes privadas, sesiones, registros personales ni credenciales.
