# moki-reto (copia de prueba / test copy)

Reto semanal de los juegos de Moki: tabla de la semana, cuántos regresan y lista de correos con permiso. Esta carpeta es sólo la copia de prueba: su propio Worker (`moki-reto-prueba`), sus propios datos y jugadores inventados. No tiene ruta en `moki.jorgesuarez.com.mx`, así que no toca el sitio.

Moki's weekly challenge: the week's leaderboard, how many come back, and a consent-based mailing list. This folder is only the test copy: its own Worker (`moki-reto-prueba`), its own data and invented players. It has no route on `moki.jorgesuarez.com.mx`, so it doesn't touch the site.

- Prueba / test: `https://moki-reto-prueba.jorgefsb.workers.dev/juegos/portal/reto/prueba/` (`?lang=en` en inglés).
- La lista sólo acepta correos `@example.com`, `.org` o `.net`, y nada sale en buscadores. / The list only takes `@example.com`, `.org` or `.net` addresses, and nothing is indexed.
- Se sube sola en cada pull request que cambia esta carpeta (`.github/workflows/reto-prueba.yml`). Nunca al fusionar. / It deploys on each pull request that changes this folder, never on merge.
- La fuente y sus pruebas viven en el repo privado de módulos de Moki. / Source and tests live in Moki's private modules repo.
