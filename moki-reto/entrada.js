// Entry of the moki-reto Worker. Only the Durable Object class and the handler are exported here,
// because workerd reads every named export of the entry as an entrypoint.
// Entrada del Worker: aquí sólo salen la clase y el manejador.
import { reto, json } from './reto.js';
export { Reto } from './reto.js';

/** Lives in its own Worker (moki-reto) so it never touches the portal. Vive en su propio Worker para no tocar el portal. */
export default {
  async fetch(request, env) {
    const r = (await reto(request, env)) || json({ error: 'no' }, 404);
    // The test copy stays out of search engines. La copia de prueba no sale en buscadores.
    if (env.PRUEBA === '1') r.headers.set('x-robots-tag', 'noindex, nofollow');
    return r;
  }
};
