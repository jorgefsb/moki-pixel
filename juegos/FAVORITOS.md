# Votación del catálogo de Moki Studio

La pregunta es «¿Cuál volverías a jugar?». Se puede entrar a los cuatro juegos sin elegir, dar datos de contacto ni iniciar sesión.

- Rutas del catálogo en /juegos/, /juegos/portal/ y /juegos/portal/en/. El enlace #favoritos lleva al conteo. El botón Jugar de Dyad apunta a Tres golpes, en /juegos/dyad/encuentros/. Las ediciones anteriores siguen en la ficha.
- GET /juegos/portal/favoritos devuelve la fecha de Ciudad de México, mi elección por cookie y los totales por juego. POST en el mismo origen y con confirmación explícita añade un voto. El único campo es game y se valida contra los cuatro identificadores. Una segunda elección con la misma cookie devuelve 409. Las lecturas no se cachean.
- La cookie de sesión diaria contiene fecha y juego. Está limitada a esa ruta, HttpOnly, Secure y SameSite=Strict. Vence a medianoche en Ciudad de México. La aplicación almacena únicamente cantidades por día y juego. No envía datos de partida ni añade identificadores de visitante. La cookie es un límite práctico. Cambiar de navegador, borrar los datos o usar clientes distintos permite repetir. No inferir personas únicas, tiempo de juego ni retención.
- FAVORITOS se vincula a la clase Partidas ya desplegada en moki-landing. El grupo de pruebas y el de producción usan objetos independientes de los de partidas e ideas. Mantener los métodos públicos votar(dia, idea) y votos(desde, hoy) al revisar esa clase. No hay migración. Si falla la lectura, el catálogo ofrece reintentar y conserva todos los enlaces de juego.
- Antes de publicar, ejecutar node --test juegos/tests/favoritos.mjs con Node 22.13 o superior. Se usa SQLite en memoria. Ejecutar python juegos/tests/miniaturas.py y python juegos/tests/curvas.py contra la dirección de prueba según AGENTS.md. Comprobar GET en ambos entornos. En producción no confirmar elecciones artificiales. Una reversión del PR del catálogo restaura la portada anterior y deja intacto el contador, el capítulo de Dyad y los guardados.

## English

Choose a favorite only after a confirmation. Play remains open. Today rolls over at Mexico City midnight and totals accumulate from launch. Counts are indicative. A short-lived cookie stores the date and choice in this browser. The counter keeps game totals by date. The preview, public poll and existing Moki statistics use separate instances. Read-only production checks keep test votes off the public board. Rolling back this catalog change leaves saves and encounters intact.
