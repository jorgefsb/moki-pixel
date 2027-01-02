// Portal de juegos de Moki Studio. Sólo atiende las rutas de wrangler.jsonc.
// Moki Jump (/juegos/un-salto-mas/), la bitácora, /pixel y /hd siguen en sus propios Workers.
import { conteo } from './dyad-conteo.js';
import { favoritos } from './favoritos.js';
import MENU_PRUEBA from './menu-de-prueba.json';
const SITIO = 'https://moki.jorgesuarez.com.mx';
const JUEGOS = [
  { id: 'juegos-todos', es: 'Todos los juegos', en: 'All games', href: '/juegos/portal/', actualizado: '2027-01-01' },
  { id: 'juegos-between-two', es: 'Between Two', en: 'Between Two', href: '/juegos/between-two/', actualizado: '2026-12-25' },
  { id: 'juegos-moki-jump', es: 'Moki Jump', en: 'Moki Jump', href: '/juegos/moki-jump/' },
  { id: 'juegos-la-lampara', es: 'Enfold', en: 'Enfold', href: '/juegos/la-lampara/', actualizado: '2026-12-25' },
  { id: 'juegos-dyad', es: 'Dyad', en: 'Dyad', href: '/juegos/dyad/', actualizado: '2027-01-01' },
];

// El menú de todo el sitio sale de /menu.json. Aquí sólo se le suman las páginas de juegos:
// lo que ya traía se queda. Si algo no cuadra, sale el menú original tal cual.
async function menu(request) {
  // La dirección de prueba no puede leer el menú de verdad (la ruta es de este mismo Worker): usa una copia.
  const prueba = new URL(request.url).hostname.endsWith('.workers.dev');
  const res = prueba ? Response.json(MENU_PRUEBA) : await fetch(SITIO + '/menu.json');
  if (!res.ok || request.method !== 'GET') return res;
  const texto = await res.text();
  let cuerpo = texto;
  try {
    const m = JSON.parse(texto);
    const i = m.menu.findIndex((x) => x.id === 'juegos');
    if (i >= 0 && !m.menu[i].hijos) {
      const { id, es, en, ...resto } = m.menu[i];
      m.menu[i] = { id, es, en, hijos: [...JUEGOS, { id: 'juegos-hoy', es: 'La versión más nueva', en: 'Latest build', ...resto }] };
      cuerpo = JSON.stringify(m);
    }
  } catch {}
  return new Response(cuerpo, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
}

// Dos páginas que no viven aquí cargan su hoja de estilo por estas direcciones: la portada (moki-landing) y la
// galería (moki-galeria). Sale el original tal cual, más su acomodo (sitio/juegos/portal/ajustes/).
// Si el acomodo no abre, sale sólo el original.
const AJUSTES = { '/refinements.css': 'portada.css', '/galeria/galeria.css': 'galeria.css' };
async function estilos(request, env, ruta) {
  // La galería entra por ruta del mismo dominio y desde aquí sólo se alcanza con su conexión directa.
  const res = ruta.startsWith('/galeria/') ? await env.GALERIA.fetch(SITIO + ruta) : await fetch(SITIO + ruta);
  if (!res.ok || request.method !== 'GET') return res;
  const original = await res.text();
  const ajuste = await env.ASSETS.fetch(new URL('/juegos/portal/ajustes/' + AJUSTES[ruta], request.url)).then((r) => (r.ok ? r.text() : ''), () => '');
  return new Response(original + '\n' + ajuste, { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/juegos/dyad/encuentros/conteo') return conteo(request,env);
    if (url.pathname === '/juegos/portal/favoritos') return favoritos(request,env);
    if (url.pathname === '/menu.json') return menu(request);
    if (AJUSTES[url.pathname]) return estilos(request, env, url.pathname);
    const esVideo = url.pathname.endsWith('.mp4');
    const pide = new Headers(request.headers);
    pide.delete('Range');
    const res = await env.ASSETS.fetch(esVideo ? new Request(request, { headers: pide }) : request);
    // En la dirección de prueba (workers.dev) lo que no es del portal viene del sitio de verdad.
    // La portada, la galería y lo que cargan se entregan desde aquí para verlas completas con el acomodo nuevo.
    if (res.status === 404 && url.hostname.endsWith('.workers.dev')) {
      return /^\/($|assets\/|galeria\/|[^/]+\.(js|css|json|ico)$)/.test(url.pathname) ? fetch(SITIO + url.pathname) : Response.redirect(SITIO + url.pathname + url.search, 302);
    }
    if (!esVideo || res.status !== 200 || request.method !== 'GET') return res;
    // Safari sólo reproduce video si el servidor entrega pedazos (206).
    const h = new Headers(res.headers);
    h.set('Accept-Ranges', 'bytes');
    const r = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (!r || (!r[1] && !r[2])) return new Response(res.body, { headers: h });
    const b = await res.arrayBuffer();
    const n = b.byteLength;
    const a = r[1] ? Number(r[1]) : Math.max(0, n - Number(r[2]));
    const z = r[1] && r[2] ? Math.min(Number(r[2]), n - 1) : n - 1;
    if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    h.set('Content-Range', `bytes ${a}-${z}/${n}`);
    h.set('Content-Length', String(z - a + 1));
    return new Response(b.slice(a, z + 1), { status: 206, headers: h });
  },
};
