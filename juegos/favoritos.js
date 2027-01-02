// Favoritos de los juegos. Las ideas y las partidas de la portada usan otra instancia.
// El único dato persistente en el contador es el total por día y juego.
const games = ['dyad', 'between-two', 'enfold', 'moki-jump'];
const cookie = '__Secure-moki-voto';
const zone = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit'
});
function day(now) {
  const values = Object.fromEntries(zone.formatToParts(now).map(({ type, value }) => [type, value]));
  return values.year + '-' + values.month + '-' + values.day;
}
function secondsLeft(now, today) {
  // Recalcular el corte local en vez de fiarse del reloj del visitante.
  let a = Math.floor(now / 1000), b = a + 27 * 3600;
  while (b - a > 1) {
    const mid = Math.floor((a + b) / 2);
    if (day(mid * 1000) === today) a = mid;
    else b = mid;
  }
  return b - Math.floor(now / 1000);
}
function send(body, status = 200, extra = {}) {
  return Response.json(body, {status, headers:{
    'Cache-Control': 'private, no-store, max-age=0',
    'Vary': 'Cookie', 'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin', ...extra
  }});
}
async function readChoice(request) {
  if (!request.body || Number(request.headers.get('content-length')) > 80) return;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(80);
  let offset = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    if (value.length + offset > bytes.length) { await reader.cancel(); return; }
    bytes.set(value, offset);
    offset += value.length;
  }
  const input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)));
  if (input && Object.keys(input).length === 1 && games.includes(input.game)) return input.game;
}
export async function favoritos(request, env, now = Date.now()) {
  const url = new URL(request.url);
  const post = request.method === 'POST';
  if (!post && request.method !== 'GET') return send({error:'method'}, 405, {Allow:'GET, POST'});
  const today = day(now);
  const prefix = cookie + '=' + today + '.';
  const entry = (request.headers.get('cookie') || '').split(';').map(v=>v.trim()).find(v=>v.startsWith(prefix));
  const mine = entry && games.includes(entry.slice(prefix.length)) ? entry.slice(prefix.length) : null;
  let game;
  if (post) {
    if (request.headers.get('origin') !== url.origin ||
        (request.headers.get('sec-fetch-site') || 'same-origin') !== 'same-origin') return send({error:'origin'}, 403);
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return send({error:'type'}, 415);
    if (mine) return send({date:today, mine},409);
    try { game = await readChoice(request); } catch {}
    if (!game) return send({error:'game'},400);
  }
  try {
    const group = url.hostname === 'moki.jorgesuarez.com.mx' ? 'public' : 'preview';
    const id = env.FAVORITOS.idFromName('moki-juegos-favoritos-v1-' + group);
    const box = env.FAVORITOS.get(id);
    if (post) {
      await box.votar(today, game);
      const value = prefix + game + '; Path=/juegos/portal/favoritos; HttpOnly; Secure; SameSite=Strict; Max-Age=' + secondsLeft(now,today);
      // Nunca repetir el incremento si falla después la lectura del tablero.
      return send({date:today, mine:game},201,{'Set-Cookie':value});
    }
    const {ideas} = await box.votos('2027-01-01', today);
    const totals = {};
    for (const key of games) totals[key]={today:ideas[key]?.hoy ?? 0,total:ideas[key]?.periodo ?? 0};
    return send({date:today, mine, totals});
  } catch {
    return send({error:'unavailable'},503,{'Retry-After':'30'});
  }
}
