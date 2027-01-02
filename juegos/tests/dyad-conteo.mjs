// node --test juegos/tests/dyad-conteo.mjs · Node 22.13+ · sin servicios externos
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {conteo} from '../dyad-conteo.js';

const origin = 'https://moki.jorgesuarez.com.mx';
const preview = 'https://pr-1-moki-juegos.jorgefsb.workers.dev';
const endpoint = '/juegos/dyad/encuentros/conteo';
const now = Date.parse('2027-01-02T05:59:58Z');
const mock = new Map();
function counter(name) {
  assert.match(name,/^moki-dyad-encuentros-v1-(preview|public)$/);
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
const data={ref:'x',pieza:'tresgolpes',paso:'inicio'};
const output=(body,options={})=>{
 const host=options.host||origin;
 const headers={origin:host,'content-type':'application/json',...options.headers};
 const method=options.method || (body?'POST':'GET');
 const request=new Request(host+endpoint+(options.search||''),{method,headers,body:body&&typeof body!=='string'?JSON.stringify(body):body});
 return conteo(request,options.env||env,options.now||now);
};
const read=async(options={})=> (await output(null,options)).json();
test('Opt-in aggregate has no identifying fields. Closed labels, same origin, one exact counter.',async()=>{
 assert.deepEqual(await read(),{desde:'2026-12-26',hasta:'2027-01-01',zona:'America/Mexico_City',entorno:'public',muestra:'voluntaria',minimo:5,totales:[]});
 for(const body of [{},null,[],{...data,text:'no'},{...data,ref:'name'},{...data,pieza:'url'},{...data,paso:'accion'}, {...data,paso:['cierre']},'{}'.repeat(80),'{']){
   const r=await output(body??'null');
   assert.equal(r.status,400);
 }
 for(const [options,status] of [[{headers:{origin:preview}},403],[{headers:{'sec-fetch-site':'cross-site'}},403],[{headers:{'content-type':'text/plain'}},415],[{search:'?otro=1'},400],[{method:'PUT'},405],[{env:{}},503]]){
   assert.equal((await output(data,options)).status,status);
 }
 for(const search of ['?dias=','?dias=2','?dias=7&dias=1','?id=5'])assert.equal((await output(null,{search})).status,400);
 assert.deepEqual((await read()).totales,[]);
 const done=await output(data);
 assert.equal(done.status,204);
 assert.equal(done.headers.get('set-cookie'),null);
 assert.equal(done.headers.get('cache-control'),'no-store');
 const previewRun=await output({...data,paso:'encuentro'},{host:preview});
 assert.equal(previewRun.status,204);
 assert.deepEqual((await read()).totales,[]);
 assert.deepEqual((await read({host:preview})).totales,[]);
 for(let i=0;i<4;i++){
   await output(data);
   await output({...data,paso:'encuentro'},{host:preview});
 }
 for(let i=0;i<4;i++)await output({...data,paso:'volver'});
 const row=(await read()).totales[0];
 assert.deepEqual(row,{ref:'x',pieza:'tresgolpes',inicio:5,continuar:null,encuentro:null,cierre:null,volver:null});
 assert.equal((await read({host:preview})).totales[0].encuentro,5);
 assert.equal(mock.size,2);
 const tomorrow=now+2500;
 assert.deepEqual((await read({now:tomorrow,search:'?dias=1'})).totales,[]);
 assert.equal((await read({now:tomorrow})).totales[0].inicio,5);
 for(let i=0;i<5;i++)await Promise.all(['directo','x','linkedin','instagram','facebook','bluesky','tiktok','youtube','threads','portal','diario','amigo'].map(ref=>output({ref,pieza:'taza',paso:'cierre'},{now:tomorrow})));
 assert.equal((await read({now:tomorrow,search:'?dias=1'})).totales.length,12);
 assert.equal((await read({now:tomorrow,search:'?dias=28'})).totales.length,13);
 assert.equal((await read({now:tomorrow+28*86400000,search:'?dias=28'})).totales.length,0);
});

test('Dyad · catalog images and Play use the same labeled destination in both languages', () => {
  for (const [file, lang] of [['index.html', 'es'], ['portal/index.html', 'es'], ['portal/en/index.html', 'en']]) {
    const html = readFileSync(new URL('../sitio/juegos/' + file, import.meta.url), 'utf8');
    const links = Array.from(html.matchAll(/<a\b[^>]*\bhref="(\/juegos\/dyad\/encuentros\/\?[^"]+)"[^>]*>/g));
    assert.equal(links.length, 2, file);
    assert.equal(links.filter(([tag]) => tag.includes('class="foto"')).length, 1);
    assert.equal(links.filter(([tag]) => tag.includes('class="bot p"')).length, 1);
    for (const [, raw] of links) {
      const target = new URL(raw.replaceAll('&amp;', '&'), origin);
      assert.equal(target.origin, origin);
      assert.deepEqual([...target.searchParams], [['ref', 'portal'], ['pieza', 'tresgolpes'], ['lang', lang]]);
    }
  }
});
