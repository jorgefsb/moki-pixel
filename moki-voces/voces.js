// Voces: guarda lo que contesta la gente dentro de los juegos de Moki Studio. Sólo totales por pregunta.
// No guarda nombres, direcciones, cookies ni qué contestó cada quien.
// Vive en su propio Worker, moki-voces, en la misma dirección del sitio.
import { DurableObject } from 'cloudflare:workers';
import PREGUNTAS from './voces.json';
import AVISOS from './avisos.json';

const RUTA = '/juegos/portal/voces';
const RUTA_AVISOS = RUTA + '/avisos';
const POCAS = 20; // con menos, del público sólo sale el total y no cómo se reparte
const POR_DIA = ['empieza', 'arranque', 'unidad', 'otra', 'comparte'];
const ORIGENES = ['publico', 'equipo', 'bot'];
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

export class Voces extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS voces (juego TEXT, p TEXT, o INTEGER, origen TEXT, dia TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (juego, p, o, origen, dia))');
    // Un recibo al azar por respuesta, para no contarla dos veces si la red falla y el juego la vuelve a mandar. Se borra a los tres días.
    this.sql.exec('CREATE TABLE IF NOT EXISTS recibos (id TEXT PRIMARY KEY, t INTEGER)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS recibos_t ON recibos (t)');
    this.hecho = new Map(); // totales ya sumados, para no recorrer la tabla en cada lectura
    this.prisa = new Map(); // freno contra abuso: vive en memoria un minuto y no se guarda
  }
  frena(quien) {
    const m = Math.floor(Date.now() / 60000);
    if (this.m !== m) { this.m = m; this.prisa.clear(); }
    const n = (this.prisa.get(quien) || 0) + 1;
    this.prisa.set(quien, n);
    return n > 30;
  }
  suma(juego, p, o, origen, id) {
    const ahora = Date.now();
    this.sql.exec('DELETE FROM recibos WHERE t < ?', ahora - 3 * 864e5);
    if (this.sql.exec('SELECT 1 FROM recibos WHERE id = ?', id).toArray().length) return this.lee(juego, origen)[p];
    this.sql.exec('INSERT INTO recibos VALUES (?, ?)', id, ahora);
    const dia = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
    this.sql.exec('INSERT INTO voces VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', juego, p, o, origen, dia);
    this.hecho.clear();
    return this.lee(juego, origen)[p];
  }
  // Una lista por pregunta, en el orden de las respuestas. Lo que nadie ha escogido va en cero.
  lee(juego, origen = 'publico', desde = '') {
    const k = juego + '|' + origen + '|' + desde;
    if (this.hecho.has(k)) return this.hecho.get(k);
    const r = Object.fromEntries(Object.entries(PREGUNTAS[juego]).map(([p, n]) => [p, Array(n).fill(0)]));
    for (const f of this.sql.exec('SELECT p, o, SUM(n) AS n FROM voces WHERE juego = ? AND origen = ? AND dia >= ? GROUP BY p, o', juego, origen, desde)) if (r[f.p] && f.o < r[f.p].length) r[f.p][f.o] = f.n;
    if (this.hecho.size > 200) this.hecho.clear();
    this.hecho.set(k, r);
    return r;
  }
  // Avisos del juego (empieza, unidad, termina...): sólo cuántas veces pasó cada cosa por día. Vive en otra casa ('avisos'), así que no toca las respuestas.
  tablaAvisos() {
    if (!this.lista) this.sql.exec('CREATE TABLE IF NOT EXISTS avisos (juego TEXT, clave TEXT, cubeta TEXT, origen TEXT, dia TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (juego, clave, cubeta, origen, dia))');
    this.lista = true;
  }
  anota(juego, avisos, origen, id) {
    this.tablaAvisos();
    const ahora = Date.now();
    this.sql.exec('DELETE FROM recibos WHERE t < ?', ahora - 3 * 864e5);
    if (this.sql.exec('SELECT 1 FROM recibos WHERE id = ?', id).toArray().length) return;
    this.sql.exec('INSERT INTO recibos VALUES (?, ?)', id, ahora);
    const dia = new Date(ahora - 6 * 3600e3).toISOString().slice(0, 10);
    for (const [clave, cubeta] of avisos) this.sql.exec('INSERT INTO avisos VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', juego, clave, cubeta, origen, dia);
    this.hecho.clear();
  }
  leeAvisos(juego, origen = 'publico', desde = '') {
    this.tablaAvisos();
    const k = 'avisos|' + juego + '|' + origen + '|' + desde;
    if (this.hecho.has(k)) return this.hecho.get(k);
    const claves = AVISOS[juego], total = {}, detalle = {}, dias = {};
    for (const c of Object.keys(claves)) { total[c] = 0; detalle[c] = Object.fromEntries(claves[c].map((x) => [x, 0])); }
    for (const f of this.sql.exec('SELECT clave, cubeta, dia, n FROM avisos WHERE juego = ? AND origen = ? AND dia >= ?', juego, origen, desde)) {
      if (!claves[f.clave] || !claves[f.clave].includes(f.cubeta)) continue;
      total[f.clave] += f.n; detalle[f.clave][f.cubeta] += f.n;
      if (POR_DIA.includes(f.clave)) { const d = (dias[f.dia] ||= Object.fromEntries(POR_DIA.map((x) => [x, 0]))); d[f.clave] += f.n; }
    }
    const pocas = origen === 'publico' ? Object.keys(claves).filter((c) => total[c] < POCAS) : [];
    for (const c of pocas) delete detalle[c];
    const r = { total, detalle, pocas, dias };
    if (this.hecho.size > 200) this.hecho.clear();
    this.hecho.set(k, r);
    return r;
  }
}

// Una casa con IPv6 trae millones de direcciones: se frena por la red (/64), no por la dirección suelta.
// Viene abreviada (2001:db8::1), así que primero se completan los ceros.
const casaDe = (ip) => {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [a, b] = ip.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : [];
  const todo = b === undefined ? x : [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y];
  return todo.slice(0, 4).map((h) => h.replace(/^0+(?=.)/, '')).join(':');
};

/** Contesta sólo lo que cae en /juegos/portal/voces. Lo demás regresa null y sigue el portal como siempre. */
export async function voces(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== RUTA) return null;
  const casa = env.VOCES.get(env.VOCES.idFromName('todas'));
  if (request.method === 'GET') {
    const juego = url.searchParams.get('juego') || '', origen = url.searchParams.get('origen') || 'publico', desde = url.searchParams.get('desde') || '';
    if (!Object.hasOwn(PREGUNTAS, juego) || !ORIGENES.includes(origen) || (desde && !/^\d{4}-\d\d-\d\d$/.test(desde))) return json({ error: 'no' }, 400);
    return json({ juego, origen, voces: await casa.lee(juego, origen, desde) });
  }
  if (request.method !== 'POST') return json({ error: 'no' }, 405);
  // Sólo desde nuestras páginas. Hay navegadores que ya no mandan Origin cuando la página y el servidor son del mismo sitio; ésos lo dicen en Sec-Fetch-Site.
  const de = request.headers.get('origin');
  if (de ? de !== url.origin : request.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: 'no' }, 403);
  let d;
  try { const t = await request.text(); if (t.length > 300) return json({ error: 'no' }, 413); d = JSON.parse(t); } catch { return json({ error: 'no' }, 400); }
  const { juego, p, o, id, origen = 'publico' } = d || {};
  if (typeof juego !== 'string' || !Object.hasOwn(PREGUNTAS, juego) || typeof p !== 'string' || !Object.hasOwn(PREGUNTAS[juego], p) || !Number.isInteger(o) || o < 0 || o >= PREGUNTAS[juego][p] || !ORIGENES.includes(origen) || typeof id !== 'string' || !/^[a-z0-9]{8,40}$/.test(id)) return json({ error: 'no' }, 400);
  if (await casa.frena(casaDe(request.headers.get('cf-connecting-ip') || '-'))) return json({ error: 'espera' }, 429);
  return json({ juego, p, n: await casa.suma(juego, p, o, origen, id) });
}

// Sólo desde nuestras páginas, igual que las respuestas.
const esNuestra = (request, url) => { const de = request.headers.get('origin'); return de ? de === url.origin : request.headers.get('sec-fetch-site') === 'same-origin'; };

/** Avisos del tablero de cada juego. Todo sale de la lista cerrada de avisos.json: nada de texto libre ni de datos de la persona. */
export async function avisos(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== RUTA_AVISOS) return null;
  const casa = env.VOCES.get(env.VOCES.idFromName('avisos'));
  if (request.method === 'GET') {
    const juego = url.searchParams.get('juego') || '', origen = url.searchParams.get('origen') || 'publico', desde = url.searchParams.get('desde') || '';
    if (!Object.hasOwn(AVISOS, juego) || !ORIGENES.includes(origen) || (desde && !/^\d{4}-\d\d-\d\d$/.test(desde))) return json({ error: 'no' }, 400);
    return json({ juego, origen, ...(await casa.leeAvisos(juego, origen, desde)) });
  }
  if (request.method !== 'POST') return json({ error: 'no' }, 405);
  if (!esNuestra(request, url)) return json({ error: 'no' }, 403);
  let d;
  try { const t = await request.text(); if (t.length > 1000) return json({ error: 'no' }, 413); d = JSON.parse(t); } catch { return json({ error: 'no' }, 400); }
  const { juego, avisos: lista, id, origen = 'publico' } = d || {};
  if (typeof juego !== 'string' || !Object.hasOwn(AVISOS, juego) || !ORIGENES.includes(origen) || typeof id !== 'string' || !/^[a-z0-9]{8,40}$/.test(id)) return json({ error: 'no' }, 400);
  const vale = (a) => Array.isArray(a) && a.length === 2 && typeof a[0] === 'string' && Object.hasOwn(AVISOS[juego], a[0]) && AVISOS[juego][a[0]].includes(a[1]);
  if (!Array.isArray(lista) || !lista.length || lista.length > 20 || !lista.every(vale) || new Set(lista.map((a) => a[0])).size !== lista.length) return json({ error: 'no' }, 400);
  if (await casa.frena(casaDe(request.headers.get('cf-connecting-ip') || '-'))) return json({ error: 'espera' }, 429);
  await casa.anota(juego, lista, origen, id);
  return json({ ok: true });
}

/** Va en su propio Worker (moki-voces) para no tocar el portal. Ver LEEME.md. */
export default { async fetch(request, env) { return (await avisos(request, env)) || (await voces(request, env)) || json({ error: 'no' }, 404); } };
