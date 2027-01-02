# Diario del estudio

[Leer en español](https://moki.jorgesuarez.com.mx/juegos/portal/diario/) · [Read in English](https://moki.jorgesuarez.com.mx/juegos/portal/diario/en/)

El diario cuenta qué decidió el estudio, qué falló, qué se puede probar hoy y qué falta por comprobar. El archivo muestra publicaciones web con fecha de Ciudad de México. Cada historia cuenta una vez aunque tenga traducción. Los historiales de versiones, los mensajes en redes, las tareas y los cambios de código llevan cuentas separadas. RSS es una selección reciente.

## Agregar una historia

1. Parte de una pregunta que se pueda responder jugando. Abre con una acción y da acceso al juego antes de revelar un resultado. Deja la solución detrás de una decisión explícita de lectura.
2. Cita la versión, el intento fallido y lo que cambió con una evidencia que se pueda repetir. Identifica cuándo se trata de una simulación o una partida automatizada. Atribuye cada juego y conserva su frase de presentación y sus créditos aprobados. Publica sólo capturas autorizadas sin identificadores, perfiles, sesiones o grabaciones privadas.
3. En `sitio/juegos/portal/diario/` y `en/`, conserva los enlaces anteriores. Cada historia tiene un identificador permanente. Si vive en otra página, enlaza el ancla de esa página. Agrega una sola fila al día de publicación en ambos índices. Actualiza el rango de fechas, los subtotales por título y el total de ese día.
4. Edita los dos `rss.xml`. Conserva los GUID al corregir el texto. Usa enlaces absolutos a producción y la misma identidad de la entrada en los dos idiomas, con sufijo `-es` o `-en`. Verifica el regreso al catálogo, al juego y a la historia desde el diario del juego.
5. Ejecuta `python3 juegos/tests/diario.py` en la copia completa. Prueba en la dirección del PR con móvil y escritorio, audio por toque, teclado, lector sin JavaScript, idioma, enlace al café y la ruta de vuelta. Aplica las comprobaciones de `AGENTS.md` al tocar portadas. Repite en producción. Para deshacer, revierte sólo el PR editorial sin afectar las partidas ni la votación.

## English

Use one dated web entry per story across both languages, with Mexico City dates. Each story has a question the player can try, a specific failure, the change, reproducible evidence and an open question. Put spoilers behind an opt-in. Label automated play and protect private material. Keep prior anchors and GUIDs stable. Update the same date, totals, cross-links and RSS selection in both languages. Run the local check above and verify the preview and the public site on small and large screens. Roll back only the editorial change if necessary.
