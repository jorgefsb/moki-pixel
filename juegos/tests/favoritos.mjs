// node --test juegos/tests/favoritos.mjs · Node 22.13+ · sin servicios externos
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {favoritos} from '../favoritos.js';

const origin = 'https://moki.jorgesuarez.com.mx';
const preview = 'https://pr-1-moki-juegos.jorgefsb.workers.dev';
const endpoint = '/juegos/portal/favoritos';
const now = Date.parse('2027-01-02T05:59:58Z');
const mock = new Map();
function counter(name) {
  assert.match(name,/^moki-juegos-favoritos-v1-(preview|public)$/);
  if (!mock.has(name)) {
    const sql = new DatabaseSync(':memory:');
    sql.exec('CREATE TABLE v (dia TEXT, idea TEXT, n INTEGER, PRIMARY KEY (dia,idea))');
    mock.set(name,{
      votar(dia,idea) {
        sql.prepare('INSERT INTO v(dia,idea,n) VALUES (?,?,1) ON CONFLICT(dia,idea) DO UPDATE SET n=n+1').run(dia,idea);
      },
      votos(desde,hoy) {
        const ideas = {};
        for (const row of sql.prepare('SELECT * FROM v WHERE dia>=?').all(desde)) {
          const g = ideas[row.idea] ||= {hoy:0,periodo:0};
          g.periodo += row.n;
          if (row.dia === hoy) g.hoy += row.n;
        }
        return {desde,hoy,ideas};
      }
    });
  }
  return mock.get(name);
}
const env={FAVORITOS:{get:counter,idFromName:id=>id}};
const send=(game,options={})=>{
  const host=options.host || origin;
  const headers={origin:host,'content-type':'application/json',...options.headers};
  const body=game ? JSON.stringify({game}) : options.body;
  const method=options.method || (body ? 'POST':'GET');
  return favoritos(new Request(host+endpoint,{method,headers,body}),options.env||env,options.now||now);
};
test('only four game ids and an explicit same-origin POST can change a counter',async()=>{
  for (const game of ['sample','jump','not-yet',1,{}]) assert.equal((await send(game)).status,400);
  for (const body of ['{','null','{}','{"game":"dyad","other":1}',' '.repeat(85)]) assert.equal((await send(null,{body})).status,400);
  assert.equal((await send('dyad',{headers:{origin:preview}})).status,403);
  assert.equal((await send('dyad',{headers:{'content-type':'text/plain'}})).status,415);
  assert.equal((await send(null,{method:'PUT'})).status,405);
  assert.equal(mock.size,0);
  assert.equal((await send(null,{env:{}})).status,503);
  assert.equal((await send('dyad',{env:{}})).status,503);
});
test('separate counters, zero, daily browser choice, local midnight, cumulative totals',async()=>{
  const initial=await send();
  assert.equal(initial.headers.get('set-cookie'),null);
  assert.match(initial.headers.get('cache-control'),/no-store/);
  const {totals}=await initial.json();
  assert.equal(Object.keys(totals).length,4);
  assert.ok(Object.values(totals).every(v=>v.total===0&&v.today===0));
  const res=await send('dyad');
  assert.equal(res.status,201);
  const value=res.headers.get('set-cookie');
  assert.match(value,/Max-Age=2$/);
  assert.match(value,/HttpOnly; Secure; SameSite=Strict/);
  const headers={cookie:'lang=es; '+value.split(';')[0]};
  let result=await (await send(null,{headers})).json();
  assert.equal(result.date,'2027-01-01');
  assert.equal(result.mine,'dyad');
  assert.deepEqual(result.totals.dyad,{today:1,total:1});
  assert.equal((await send('enfold',{headers})).status,409);
  assert.equal((await send('dyad',{headers})).status,409);
  const later=now+2000;
  result=await (await send(null,{headers,now:later})).json();
  assert.equal(result.mine,null);
  assert.equal(result.date,'2027-01-02');
  assert.deepEqual(result.totals.dyad,{today:0,total:1});
  assert.equal((await send('enfold',{headers,now:later})).status,201);
  result=await (await send(null,{host:preview})).json();
  assert.ok(Object.values(result.totals).every(v=>!v.total));
  await Promise.all(Array.from({length:25},()=>send('moki-jump',{host:preview})));
  result=await (await send(null,{host:preview})).json();
  assert.deepEqual(result.totals['moki-jump'],{today:25,total:25});
  result=await (await send(null,{now:later})).json();
  assert.deepEqual(result.totals['moki-jump'],{today:0,total:0});
  assert.deepEqual(result.totals.enfold,{today:1,total:1});
  assert.equal(mock.size,2);
});
