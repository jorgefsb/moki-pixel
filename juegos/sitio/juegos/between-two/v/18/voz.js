"use strict";
/* Voz: in-game questions whose answers add up. No design in here: every game draws its own scene.
   const voz = Voz({game:"between-two"})
   voz.load()               -> brings the totals; never fails
   voz.pick("n1a", 2)       -> keeps your first answer and sends it once; resolves when the totals are in
   voz.mine("n1a")          -> your answer, or null
   voz.count("n1a", 3)      -> {n:[..], total, others, live}; live=false when the totals could not be read
   voz.marks(37)            -> {each:1, n:37}; with many answers one mark stands for 5, 10, 25...
   Totals are real or they are not shown. Automatic players are counted apart. Nothing about the person is sent. */
function Voz(o){
 const K="voz:"+o.game,U=o.url||"/juegos/portal/voces",q=new URLSearchParams(location.search).get("origen"),
  from=["equipo","bot"].includes(q)?q:navigator.webdriver||/bot|crawl|spider|preview|headless|playwright|puppeteer/i.test(navigator.userAgent)?"bot":"publico";
 let me={a:{},w:{},x:{}},n=null,asked=null,just={};/* just: totals that came back with an answer while a full read was on its way. a: answers. w: the ones still waiting to be sent, each with a random receipt so it is never counted twice. x: the ones the server refused */
 try{const s=JSON.parse(localStorage.getItem(K));if(s&&s.a&&typeof s.a==="object")me={a:s.a,w:s.w&&typeof s.w==="object"?s.w:{},x:s.x&&typeof s.x==="object"?s.x:{}}}catch(e){}
 const keep=()=>{try{localStorage.setItem(K,JSON.stringify(me))}catch(e){}},
  net=async(u,i)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);try{const r=await fetch(u,{credentials:"omit",...i,signal:c.signal});if(r.status===400||r.status===403||r.status===413)return{bad:1};if(!r.ok)return null;return await r.json()}catch(e){return null}finally{clearTimeout(t)}},
  good=a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=0);
 const going={};
 const send=p=>going[p]||(going[p]=(async()=>{const r=await net(U,{method:"POST",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({juego:o.game,p,o:me.a[p],origen:from,id:me.w[p]})});if(r&&(good(r.n)||r.bad)){delete me.w[p];if(r.bad)me.x[p]=1;keep()}if(r&&good(r.n))(n=n||{})[p]=just[p]=r.n;delete going[p];return!!(r&&good(r.n))})());
 return{from,
  async load(){return asked=asked||(async()=>{just={};const r=await net(U+"?juego="+encodeURIComponent(o.game)+"&origen="+from);if(r&&r.voces)n={...n,...r.voces,...just};for(const p of Object.keys(me.w))await send(p);asked=null;return!!n})()},
  async pick(p,i){if(me.a[p]==null){me.a[p]=i;me.w[p]=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+"00000000").slice(0,20);keep()}if(me.w[p])await send(p);return this.count(p)},
  mine:p=>me.a[p]==null?null:me.a[p],
  /* your own answer is in the totals once it has been sent; while it waits, or if it was refused, it is added here */
  count(p,k=3){const l=n&&good(n[p])?[...n[p]]:null,mi=me.a[p],a=l||Array(k).fill(0);while(a.length<k)a.push(0);if(mi!=null&&(me.w[p]||me.x[p]||!l))a[mi]++;const total=a.reduce((x,y)=>x+y,0);return{n:a,total,others:Math.max(0,total-(mi==null?0:1)),live:!!l}},
  marks(x,max=40){const each=[1,5,10,25,50,100,250,500,1e3,2500,5e3,1e4,1e5].find(e=>x/e<=max)||1e6;return{each,n:x?Math.max(1,Math.round(x/each)):0}}};
}
