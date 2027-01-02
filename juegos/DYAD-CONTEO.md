# Dyad · De una liga a una partida

**Dyad, basado en el GDD de Mihai Pohontu, en colaboración con Moki Studio.**

> The other person is not a puzzle to solve. They are a system to encounter. And so are you.

La otra persona no es un acertijo por resolver. Es un sistema con el que te encuentras. Y tú también.

En Dyad eliges a quién conocer. La meta de la campaña es llegar al final de tu vida en una relación de amor y compromiso mutuo. La campaña tiene un final. Para Moki, Dyad es un juego infinito porque ganar es conectar mientras juegas y siempre puedes descubrir algo más de la otra persona y de ti.

[Partidas](https://moki.jorgesuarez.com.mx/juegos/dyad/encuentros/partidas/?lang=es) · [Playthroughs](https://moki.jorgesuarez.com.mx/juegos/dyad/encuentros/partidas/?lang=en) · [La taza](https://moki.jorgesuarez.com.mx/juegos/portal/diario/#taza)

## ¿Qué permite preguntar?

¿Una invitación concreta llevó a alguien a empezar una historia? ¿Hubo cierres o ganas de elegir una visita más? Este conteo es voluntario. No permite averiguar quién jugó, si le gustó, cuántas personas únicas llegaron ni si alguien regresó al día siguiente. Entra con una liga que lleve al juego. Por ejemplo, `/juegos/dyad/encuentros/?ref=diario&pieza=taza&lang=es`. Si se reenvía una liga etiquetada, su etiqueta viaja con ella. El botón de compartir genera una liga limpia con `ref=amigo` y el idioma. El conteo se limita a Encuentros. Otros juegos, votos y páginas se mantienen separados.

- Cada red usa su propia etiqueta. El navegador admite `x instagram linkedin facebook threads bluesky youtube tiktok diario portal amigo` y deja los demás casos como `directo`, sin etiqueta. Las piezas válidas son `tresgolpes taza foto` o `general`. Un parámetro duplicado vuelve a su valor neutro. No se sigue el historial de navegación.
- Una casilla vacía da permiso sólo si se marca antes de entrar. Se puede desactivar en el menú. Recargar o borrar la historia la apaga. No existe guardado de permisos ni envíos retroactivos. En archivo, automatización conocida, visita con `?equipo` o `?test`, DNT o GPC, no se ofrece ni se envía. Algunos navegadores integrados pueden quitar parámetros y algunos robots pueden pasar sin ser detectados.
- Al activar, se admite una vez cada etapa durante esa carga de la historia. `inicio` empieza una nueva y `continuar` reanuda una guardada. `encuentro` registra una nueva despedida al completar un diálogo. `cierre` llega al final del capítulo. `volver` elige un lugar desde ese final. Abrir la pantalla de compartir o consultar el diario jamás cuenta como partida. La portada no envía eventos de visitas. Para alcance o clics usar el comprobante del propio canal.
- Transporte mismo origen, POST de tres etiquetas cerradas. Sin credenciales, cookies, dirección de procedencia, consulta libre, frases, audio, ritmo, elecciones o datos personales. La infraestructura de red procesa solicitudes como cualquier visita. El contador de la aplicación guarda totales por fecha de Ciudad de México y tres etiquetas. El consumidor web sólo lee `GET /juegos/dyad/encuentros/conteo?dias=7`, también acepta 1 y 28. Reporta cifras a partir de cinco por casilla, los demás valores se ocultan. Evitar interpretar muestras pequeñas. No sumar valores faltantes como ceros ni inferir retención o conversión individual.
- La clase Partidas ya existe. Una instancia aparte por entorno para el conteo de Dyad, sin mezclar votos, otras partidas o vistas previas con producción. Una falla al enviar se descarta. Si falla una lectura, la página ofrece reintentar. Al revertir, restituir primero la portada con su archivo, retirar la ruta de conteo y conservar los recursos y los guardados.

## De la portada al museo

La imagen y el botón de Dyad en las tres portadas del catálogo llevan al juego con la etiqueta `ref=portal&pieza=tresgolpes` y el idioma. El diario usa `ref=diario` con `foto` o `taza`. El botón de compartir conserva sólo el idioma y `ref=amigo`. La página de partidas muestra «Eligió otro encuentro» cuando se selecciona otro lugar desde el final de esta historia. Una partida puede contribuir a varias columnas. Para comparar historias, usa la misma ventana de fechas y la misma etapa. Los clics y comprobantes se verifican en su canal. No sumar etapas como si fueran jugadores.

## Pruebas

`node --test juegos/tests/dyad-conteo.mjs juegos/tests/favoritos.mjs` usa SQLite en memoria. Se prueban cortes de medianoche, periodos, privacidad, límites, exclusión de otros orígenes, aislamiento y fallos. Comparar la vista vacía con la de suficientes datos en una vista previa. En producción sólo leer. Probar el juego sin marcar nada, con y sin WebGL, y después de cargar una despedida. Confirmar que la señal se limpia en movimiento reducido. Contrastar con el archivo 0.7. Antes de anunciar, cada publicación debe llevar una toma propia, el idioma y el enlace de la red comprobados. Registrar por separado autorización, URL real y ventana de lectura.

## English

Dyad, based on Mihai Pohontu’s game design document, in collaboration with Moki Studio. Choose who to meet. Your goal is to reach the end of your life in a loving, committed relationship. The campaign has an ending. Moki calls this an infinite game because you win when you connect.

Voluntary daily counts for the illustrated chapter only. A fresh, unchecked box on the title screen allows an anonymous count until reload, reset or withdrawal. Counts use a closed list of link labels and stages, without personal or story data. A new story and resuming are different. Completing a conversation, reaching the ending and choosing another visit can each count once per participating playthrough. A shared link contains only the source label and language. Counts below five are suppressed. These totals measure neither unique players nor satisfaction. No individual attribution or tracking across days. Preview and production use separate counter objects. The catalog artwork and Play button share a catalog label and preserve the language. Chose another encounter refers to a decision at the end of this chapter. Never sum stages as separate people. Run the in-memory tests and validate the UI in both languages. Never generate test submissions against production.
