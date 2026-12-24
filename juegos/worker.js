// Portal de juegos de Moki Studio. Sólo atiende las rutas de wrangler.jsonc.
// Moki Jump (/juegos/un-salto-mas/), la bitácora, /pixel y /hd siguen en sus propios Workers.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const esVideo = url.pathname.endsWith('.mp4');
    const pide = new Headers(request.headers);
    pide.delete('Range');
    const res = await env.ASSETS.fetch(esVideo ? new Request(request, { headers: pide }) : request);
    if (!esVideo || res.status !== 200) return res;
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
