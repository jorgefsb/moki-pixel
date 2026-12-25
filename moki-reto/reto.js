// Reto: the weekly challenge of Moki Studio games. One Worker, three jobs:
//   1. who comes back each week (anonymous: a random id kept on the player's device),
//   2. a weekly leaderboard with a nickname, that starts again every Monday,
//   3. the mailing list, with consent, that no one but Jorge can read.
// Reto: el reto semanal de los juegos de Moki Studio. Un Worker, tres trabajos:
//   1. quién regresa cada semana (anónimo: un id al azar que vive en el aparato del jugador),
//   2. una tabla de récords semanal con apodo, que vuelve a empezar cada lunes,
//   3. la lista de correo, con permiso, que sólo Jorge puede leer.
// No cookies, no names, no IP addresses are stored. Sin cookies; no guarda nombres ni direcciones IP.
import { DurableObject } from 'cloudflare:workers';
import JUEGOS from './juegos.js';

export const RUTA = '/juegos/portal/reto';
const ORIGENES = ['publico', 'equipo', 'bot'];
const MX = 6 * 3600e3; // Mexico City is UTC-6 all year since 2022. La CDMX es UTC-6 todo el año desde 2022.
const DIA = 864e5;
export const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

// Day and ISO week in Mexico City time. Día y semana ISO en hora de la Ciudad de México.
export const diaMX = (t = Date.now()) => new Date(t - MX).toISOString().slice(0, 10);
export function semanaMX(t = Date.now()) {
  const d = new Date(t - MX); d.setUTCHours(0, 0, 0, 0);
  const dow = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - dow);
  const y = d.getUTCFullYear(), w = Math.ceil(((d - Date.UTC(y, 0, 1)) / DIA + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
// Monday 00:00 MX of a week key, in UTC ms. Lunes 00:00 de la semana, en ms UTC.
export function lunesDe(semana) {
  const [y, w] = semana.split('-W').map(Number), ene4 = Date.UTC(y, 0, 4), dow = new Date(ene4).getUTCDay() || 7;
  return ene4 - (dow - 1) * DIA + (w - 1) * 7 * DIA + MX;
}
export const semanaAnterior = (s) => semanaMX(lunesDe(s) - DIA);

// Nicknames: short, plain characters, no insults. Apodos: cortos, letras simples, sin groserías.
const BIEN = ['maricela', 'maricruz', 'computadora', 'diputad', 'hancock', 'sussex', 'essex'];
const FEAS = ['puta', 'puto', 'pendej', 'verga', 'chinga', 'culer', 'mierda', 'pinche', 'joto', 'maric', 'naco', 'fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fag', 'dick', 'cock', 'pussy', 'nazi', 'hitler', 'sex', 'porn'];
export function apodoLimpio(a) {
  if (typeof a !== 'string') return null;
  const t = a.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (t.length < 2 || t.length > 16 || !/^[\p{L}\p{N} ._-]+$/u.test(t)) return null;
  const plano = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[013457@$]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' })[c]).replace(/[^a-z]/g, '');
  const resto = BIEN.reduce((x, b) => x.split(b).join(''), plano);
  return FEAS.some((f) => resto.includes(f)) ? null : t;
}
export const correoValido = (c) => typeof c === 'string' && c.length <= 120 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(c);
const juegoOk = (j) => typeof j === 'string' && Object.hasOwn(JUEGOS, j);
const semanaOk = (s) => /^\d{4}-W\d\d$/.test(s) && semanaMX(lunesDe(s)) === s;
const idValido = (x) => typeof x === 'string' && /^[a-z0-9]{8,40}$/.test(x);

export class Reto extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS visitas (juego TEXT, quien TEXT, dia TEXT, origen TEXT, PRIMARY KEY (juego, quien, dia, origen))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS marcas (juego TEXT, semana TEXT, quien TEXT, apodo TEXT, puntos INTEGER, origen TEXT, t INTEGER, PRIMARY KEY (juego, semana, quien, origen))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS lista (correo TEXT PRIMARY KEY, idioma TEXT, juego TEXT, origen TEXT, dia TEXT)');
    // Indexes so reads don't scan the whole table (Durable Objects bill rows read). Índices para no recorrer toda la tabla.
    this.sql.exec('CREATE INDEX IF NOT EXISTS visitas_od ON visitas (origen, dia, juego, quien)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS visitas_dia ON visitas (dia)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS marcas_tabla ON marcas (juego, semana, origen, puntos DESC, t)');
    this.prisa = new Map();
  }
  frena(quien, tope = 30) {
    const m = Math.floor(Date.now() / 60000);
    if (this.m !== m) { this.m = m; this.prisa.clear(); }
    const n = (this.prisa.get(quien) || 0) + 1;
    this.prisa.set(quien, n);
    return n > tope;
  }
  visita(juego, quien, origen, t = Date.now()) {
    // Visits older than 70 days are deleted: two months is enough to see who comes back.
    // Las visitas de más de 70 días se borran: con dos meses basta para ver quién regresa.
    if (this.limpio !== diaMX(t)) { this.limpio = diaMX(t); this.sql.exec('DELETE FROM visitas WHERE dia < ?', diaMX(t - 70 * DIA)); }
    this.sql.exec('INSERT OR IGNORE INTO visitas VALUES (?, ?, ?, ?)', juego, quien, diaMX(t), origen);
    return true;
  }
  // Weekly return rate. jugadores: distinct players this week. regresan: of them, how many played on 2 or more days.
  // vuelven: of last week's players, how many played again this week (the classic weekly retention).
  // Regreso semanal. jugadores: distintos esta semana. regresan: cuántos jugaron 2 días o más.
  // vuelven: de los de la semana pasada, cuántos volvieron esta semana.
  regreso(juego, semana, origen = 'publico') {
    const rango = (s) => [diaMX(lunesDe(s)), diaMX(lunesDe(s) + 6 * DIA)];
    const [a, b] = rango(semana), [pa, pb] = rango(semanaAnterior(semana));
    const filtro = juego ? 'juego = ? AND ' : '', p = juego ? [juego] : [];
    const uno = (q, ...x) => this.sql.exec(q, ...x).toArray()[0];
    const jugadores = uno(`SELECT COUNT(DISTINCT quien) AS n FROM visitas WHERE ${filtro}origen = ? AND dia BETWEEN ? AND ?`, ...p, origen, a, b).n;
    const regresan = uno(`SELECT COUNT(*) AS n FROM (SELECT quien FROM visitas WHERE ${filtro}origen = ? AND dia BETWEEN ? AND ? GROUP BY quien HAVING COUNT(DISTINCT dia) >= 2)`, ...p, origen, a, b).n;
    const antes = uno(`SELECT COUNT(DISTINCT quien) AS n FROM visitas WHERE ${filtro}origen = ? AND dia BETWEEN ? AND ?`, ...p, origen, pa, pb).n;
    const vuelven = uno(`SELECT COUNT(DISTINCT quien) AS n FROM visitas WHERE ${filtro}origen = ? AND dia BETWEEN ? AND ? AND quien IN (SELECT quien FROM visitas WHERE ${filtro}origen = ? AND dia BETWEEN ? AND ?)`, ...p, origen, a, b, ...p, origen, pa, pb).n;
    const pct = (x, de) => (de ? Math.round((1000 * x) / de) / 10 : null);
    return { juego: juego || 'todos', semana, origen, jugadores, regresan, pct_regresan: pct(regresan, jugadores), semana_pasada: antes, vuelven, pct_vuelven: pct(vuelven, antes) };
  }
  // Keeps only each player's best score of the week. Guarda sólo la mejor marca de la semana de cada jugador.
  marca(juego, quien, apodo, puntos, origen, t = Date.now()) {
    const semana = semanaMX(t);
    this.sql.exec('INSERT INTO marcas VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET apodo = excluded.apodo, puntos = MAX(puntos, excluded.puntos), t = CASE WHEN excluded.puntos > puntos THEN excluded.t ELSE t END', juego, semana, quien, apodo, puntos, origen, t);
    return this.tabla(juego, semana, origen, quien);
  }
  tabla(juego, semana, origen = 'publico', quien = '') {
    const top = this.sql.exec('SELECT apodo, puntos FROM marcas WHERE juego = ? AND semana = ? AND origen = ? ORDER BY puntos DESC, t ASC LIMIT 10', juego, semana, origen).toArray().map((f, i) => ({ lugar: i + 1, apodo: f.apodo, puntos: f.puntos }));
    let mia = null;
    if (quien) {
      const f = this.sql.exec('SELECT puntos, t FROM marcas WHERE juego = ? AND semana = ? AND origen = ? AND quien = ?', juego, semana, origen, quien).toArray()[0];
      if (f) mia = { puntos: f.puntos, lugar: 1 + this.sql.exec('SELECT COUNT(*) AS n FROM marcas WHERE juego = ? AND semana = ? AND origen = ? AND (puntos > ? OR (puntos = ? AND t < ?))', juego, semana, origen, f.puntos, f.puntos, f.t).toArray()[0].n };
    }
    const n = this.sql.exec('SELECT COUNT(*) AS n FROM marcas WHERE juego = ? AND semana = ? AND origen = ?', juego, semana, origen).toArray()[0].n;
    return { juego, semana, origen, jugadores: n, top, mia };
  }
  apunta(correo, idioma, juego, origen, t = Date.now()) {
    const c = correo.trim().toLowerCase();
    this.sql.exec('INSERT OR IGNORE INTO lista VALUES (?, ?, ?, ?, ?)', c, idioma, juego, origen, diaMX(t));
    return true;
  }
  cuantos(origen = 'publico') { return this.sql.exec('SELECT COUNT(*) AS n FROM lista WHERE origen = ?', origen).toArray()[0].n; }
  exporta() { return this.sql.exec('SELECT correo, idioma, juego, origen, dia FROM lista ORDER BY dia').toArray(); }
  baja(correo) { this.sql.exec('DELETE FROM lista WHERE correo = ?', correo.trim().toLowerCase()); return true; }
}

// A home with IPv6 has millions of addresses: limit by the /64 network. Igual que en voces.js.
const casaDe = (ip) => {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [a, b] = ip.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : [];
  const todo = b === undefined ? x : [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y];
  return todo.slice(0, 4).map((h) => h.replace(/^0+(?=.)/, '')).join(':');
};
const csvCampo = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
// Same-length, constant-time comparison for the list key. Comparación en tiempo constante para la llave.
const igual = (a, b) => {
  const e = new TextEncoder(), x = e.encode(a), y = e.encode(b);
  if (x.length !== y.length) return false;
  if (crypto.subtle && crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y); // Workers
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0; // Node, for the tests
};

/** Answers only what falls under /juegos/portal/reto. Anything else returns null. */
export async function reto(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== RUTA && !url.pathname.startsWith(RUTA + '/')) return null;
  const que = url.pathname.slice(RUTA.length).replace(/^\//, '');
  const casa = env.RETO.get(env.RETO.idFromName('todo'));
  const q = (k) => url.searchParams.get(k) || '';
  const origen = q('origen') || 'publico';
  if (!ORIGENES.includes(origen)) return json({ error: 'no' }, 400);

  if (request.method === 'GET') {
    if (que === 'tabla') {
      const juego = q('juego'), semana = q('semana') || semanaMX(), quien = q('quien');
      if (!juegoOk(juego) || !JUEGOS[juego].max || !semanaOk(semana) || (quien && !idValido(quien))) return json({ error: 'no' }, 400);
      return json({ ...(await casa.tabla(juego, semana, origen, quien)), unidad: JUEGOS[juego].unidad || null });
    }
    if (que === 'regreso') {
      const juego = q('juego'), semana = q('semana') || semanaMX();
      if ((juego && !juegoOk(juego)) || !semanaOk(semana)) return json({ error: 'no' }, 400);
      return json(await casa.regreso(juego, semana, origen));
    }
    if (que === 'lista') {
      // Only Jorge reads the list, with the key kept as a Worker secret. Sólo Jorge la lee, con la llave guardada como secreto.
      const llave = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!llave || !env.LISTA_LLAVE) return json({ n: await casa.cuantos(origen) });
      if (await casa.frena('llave:' + casaDe(request.headers.get('cf-connecting-ip') || '-'), 10)) return json({ error: 'espera' }, 429);
      if (!igual(llave, env.LISTA_LLAVE)) return json({ n: await casa.cuantos(origen) });
      const filas = await casa.exporta();
      const csv = ['correo,idioma,juego,origen,dia', ...filas.map((f) => [f.correo, f.idioma, f.juego, f.origen, f.dia].map(csvCampo).join(','))].join('\n');
      return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' } });
    }
    return json({ error: 'no' }, 404);
  }
  if (request.method !== 'POST') return json({ error: 'no' }, 405);
  // Only from our pages. Sólo desde nuestras páginas.
  const de = request.headers.get('origin');
  if (de ? de !== url.origin : request.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: 'no' }, 403);
  if (+(request.headers.get('content-length') || 0) > 400) return json({ error: 'no' }, 413);
  let d;
  try { const t = await request.text(); if (t.length > 400) return json({ error: 'no' }, 413); d = JSON.parse(t); } catch { return json({ error: 'no' }, 400); }
  if (!d || typeof d !== 'object') return json({ error: 'no' }, 400);
  const o = ORIGENES.includes(d.origen) ? d.origen : 'publico';
  if (await casa.frena(casaDe(request.headers.get('cf-connecting-ip') || '-'))) return json({ error: 'espera' }, 429);

  if (que === 'visita') {
    if (!juegoOk(d.juego) || !idValido(d.quien)) return json({ error: 'no' }, 400);
    await casa.visita(d.juego, d.quien, o);
    return json({ ok: true, semana: semanaMX() });
  }
  if (que === 'marca') {
    const cfg = juegoOk(d.juego) ? JUEGOS[d.juego] : null, apodo = apodoLimpio(d.apodo);
    if (!cfg || !cfg.max || !idValido(d.quien) || !Number.isInteger(d.puntos) || d.puntos < 0 || d.puntos > cfg.max) return json({ error: 'no' }, 400);
    if (!apodo) return json({ error: 'apodo' }, 400);
    return json({ ...(await casa.marca(d.juego, d.quien, apodo, d.puntos, o)), unidad: cfg.unidad || null });
  }
  if (que === 'lista') {
    // Test Worker: only invented addresses, never real ones. Worker de prueba: sólo correos inventados, nunca reales.
    if (env.PRUEBA === '1' && !/@example\.(com|org|net)$/i.test(String(d.correo || ''))) return json({ error: 'prueba' }, 400);
    if (!correoValido(d.correo) || d.permiso !== true || !['es', 'en'].includes(d.idioma) || (d.juego && !juegoOk(d.juego))) return json({ error: 'no' }, 400);
    await casa.apunta(d.correo, d.idioma, d.juego || '', o);
    return json({ ok: true });
  }
  if (que === 'baja') {
    if (!correoValido(d.correo)) return json({ error: 'no' }, 400);
    await casa.baja(d.correo);
    return json({ ok: true });
  }
  return json({ error: 'no' }, 404);
}

// The Worker's entry is entrada.js: workerd takes every named export of the entry as an entrypoint,
// so RUTA and the helpers can't live there. La entrada es entrada.js.
