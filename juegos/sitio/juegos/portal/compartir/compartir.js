"use strict";
/* Compartir: one share piece for every Moki Studio game. A game brings a data sheet (fichas/<game>.js); this file does the rest.
   Compartir.ficha({...})                          registers a game
   Compartir.abre({juego, tarjeta, pregunta})      opens the post maker
   Compartir.boton(el, {juego, ...})               turns any element into a share button
   Compartir.resultados(el, {juego})               what people answered, for the page outside the game.
                                                   abierto:true shows the answers without asking yours first
   Every text is [English, Spanish], as in the games. Needs voz.js and vuelta.js only if the game asks questions.
   Nothing is posted from here: the network opens with the draft and the person sends it. What they type never leaves the page. */
const Compartir=(()=>{
const F={},AJ={base:{},sitio:"https://moki.jorgesuarez.com.mx",guardar:null,estado:{},voz:{},compartir:null};
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==="button")e.type="button";return e};
const idioma=o=>{const l=o&&o.idioma||document.documentElement.lang||"es";return/^en/i.test(l)?0:1};
const di=(a,L,m)=>{let s=Array.isArray(a)?a[L]:a||"";if(m)for(const k in m)s=s.split("{"+k+"}").join(m[k]);return s};
const cita=(t,L)=>L?"«"+t+"»":"“"+t+"”";
const num=(n,L)=>n.toLocaleString(L?"es-MX":"en-US");

const X={
 abre:["Share","Compartir"],titulo:["Make your post","Arma tu post"],cerrar:["Close","Cerrar"],
 que:["What do you want to show?","¿Qué quieres contar?"],forma:["Shape","Tamaño"],post:["Post","Post"],historia:["Story","Historia"],ancho:["Wide","Horizontal"],
 foto:["Picture","Foto"],otraFoto:["Another picture","Otra foto"],texto:["Text for your post","Texto de tu post"],suger:["Back to the suggested text","Volver al texto sugerido"],
 tuyo:["In your words","Con tus palabras"],arranca:["Start with","Empieza con"],vacio:["Write something and it shows up on the picture.","Escribe algo y sale en la imagen."],
 ant:["Previous","Anterior"],sig:["Next","Siguiente"],de:["{a} of {b}","{a} de {b}"],
 manda:["Share","Compartir"],baja:["Download picture","Descargar imagen"],copiaI:["Copy picture","Copiar imagen"],copiaT:["Copy text and link","Copiar texto y liga"],
 listoT:["Text and link copied.","Texto y liga copiados."],listoI:["Picture copied. Paste it in your post.","Imagen copiada. Pégala en tu post."],listoB:["Picture saved.","Imagen guardada."],
 no:["That didn't work here. Try the other button.","Aquí no se pudo. Prueba con el otro botón."],
 redes:["Open a network with your text","Abrir una red con tu texto"],redesD:["The text and the link go along. The picture doesn't: download it or copy it first. For Instagram and TikTok, download it and post it from the app.","Se van el texto y la liga. La imagen no: descárgala o cópiala antes. Para Instagram y TikTok, descárgala y súbela desde la app."],
 dedo:["You can also press and hold the picture to save it.","También puedes dejar el dedo sobre la imagen para guardarla."],
 fbD:["Facebook and LinkedIn only take the link. Copy the text first.","Facebook y LinkedIn sólo reciben la liga. Copia antes el texto."],
 largo:["Too long for {r}: {n} of {m} characters.","Muy largo para {r}: {n} de {m} letras."],
 priv:["Nothing goes out until you post it. What you write here isn't saved.","Nada sale hasta que tú lo publiques. Lo que escribas aquí no se guarda."],
 alt:["Preview of your picture: ","Así queda tu imagen: "],
 t_juego:["The game","El juego"],t_momento:["A moment","Un momento"],t_gente:["What people answer","Lo que contesta la gente"],t_yo:["My answer","Lo que contesté"],t_llevo:["What I got out of it","Lo que me llevé"],t_estudio:["How it was made","Cómo se hizo"],
 yo:["My answer","Yo contesté"],tuT:["And you?","¿Y tú?"],tuTexto:["{q} My answer: {o}. What's yours?","{q} Yo contesté: {o}. ¿Y tú?"],
 gana:["{q} {o} is ahead {d}, with {n} of {t} {m}. What would you say?","{q} Va ganando {o} {d}, con {n} de {t} {m}. ¿Tú qué contestas?"],
 empate:["{q} It's a tie {d}, with {t} {m}. What would you say?","{q} Va empatado {d}, con {t} {m}. ¿Tú qué contestas?"],
 pocas:["{q} {t} {m} {d} so far. What would you say?","{q} Hasta ahora hay {t} {m} {d}. ¿Tú qué contestas?"],
 nadie:["{q} Nobody has answered yet. Be the first?","{q} Todavía nadie la contesta. ¿La estrenas?"],sinRed:["{q} Tell me yours:","{q} Cuéntame la tuya:"],
 corte:["{t} {m}, as of {f}","{t} {m} al {f}"],cero:["Nobody has answered yet. What would you say?","Todavía nadie contesta. ¿Tú qué dices?"],
 van:["{t} {m} so far {d}.","Hasta ahora hay {t} {m} {d}."],vanCero:["Nobody has left a mark {d} yet. Yours could be the first.","Todavía no hay {m} {d}. La primera puede ser la tuya."],
 lee:["Reading the {m}…","Leyendo las {m}…"],noVe:["The totals can't be read right now. Your answer still counts.","Ahorita no se alcanzan a leer los totales. Tu respuesta sí cuenta."],
 ojo:["This counts {m}, not people: anyone can answer again on another device.","Se cuentan {m}, no personas: alguien puede contestar otra vez en otro aparato."],
 nuevas:["New since you last looked: {n}.","{n} desde la última vez que viniste."],nada:["Nothing new since you last looked.","Nada nuevo desde la última vez que viniste."],
 rayaTu:["Pick yours, then see the rest.","Escoge la tuya y luego ves las demás."],ver:["Just show me","Nada más quiero ver"],tu:["you","tú"],
 jugaron:["This one is answered in the game.","Ésta se contesta dentro del juego."],
 vale:["Each one drawn stands for {n}","Cada marca dibujada vale por {n}"],
 estaN:["New here: {n}","{n} aquí, desde la última vez"],
 comparteQ:["Share this question","Compartir esta pregunta"],juega:["Play","Jugar"]};
const MES=[["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"]];
const hoy=L=>{const d=new Date();return L?`${d.getDate()} ${MES[1][d.getMonth()]} ${d.getFullYear()}`:`${MES[0][d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`};

/* ---------- the marks people leave ---------- */
/* hand-made tally marks in groups of five: no two alike, and the same line always gets the same ones */
function rayas(n,seed){let r=seed*9301+49297;const out=[],j=a=>{r=(r*9301+49297)%233280;return(r/233280-.5)*a};
 for(let k=0;k<n;k+=5){const m=Math.min(5,n-k),d=[];for(let q=0;q<m;q++){const x=4+q*5.6,l=q<4?[x+j(1.8),2+j(3),x+j(2.6),26+j(3)]:[1+j(2),22+j(4),27+j(2),6+j(4)];d.push(`M${l[0].toFixed(1)} ${l[1].toFixed(1)}Q${((l[0]+l[2])/2+j(2.6)).toFixed(1)} ${((l[1]+l[3])/2+j(2)).toFixed(1)} ${l[2].toFixed(1)} ${l[3].toFixed(1)}`)}out.push({d,w:m<5?3+m*5.6:30})}return out}
/* cut paper stars, for games that aren't about scratching */
function estrellas(n,seed){let r=seed*9301+49297;const j=a=>{r=(r*9301+49297)%233280;return(r/233280-.5)*a};return Array.from({length:n},()=>{const p=[],g=j(.7);for(let i=0;i<10;i++){const R=i%2?5.6:12.4+j(1.6),a=g-Math.PI/2+i*Math.PI/5;p.push((13+Math.cos(a)*R).toFixed(1)+" "+(14+Math.sin(a)*R).toFixed(1))}return{d:["M"+p.join("L")+"Z"],w:26,lleno:1}})}
const marcas=(f,n,s)=>(f.marca.tipo==="estrella"?estrellas:rayas)(n,s);
const DTU="M8 2Q10 14 7 27";
const svg=(g,c)=>`<svg class="${c||""}" viewBox="0 0 ${g.w.toFixed(1)} 28" style="--w:${(g.w/28).toFixed(3)}" aria-hidden="true">${g.d.map(d=>`<path class="${g.lleno?"ll":""}" d="${d}"/>`).join("")}</svg>`;
const cuantas=(f,n,L)=>`${num(n,L)} ${di(n===1?f.marca.una:f.marca.varias,L)}`;
/* the mark you drew in the game, if there is one. It comes from your own device, and still it is checked before it is drawn */
const trazo=(f,id)=>{const e=estado(f.juego),m=e&&e.trazos&&e.trazos[id];return m&&typeof m.d==="string"&&/^M[\d. L-]+$/.test(m.d)&&m.w>0&&m.w<80?{d:[m.d],w:+m.w}:null};
const estado=j=>{const e=AJ.estado[j];try{return(typeof e==="function"?e():e)||(F[j].guardado&&F[j].guardado())||null}catch(x){return null}};
const voces=j=>{const f=F[j];if(!f||!f.preguntas||!f.preguntas.length||typeof Voz!=="function")return null;return AJ.voz[j]=AJ.voz[j]||Voz({game:j})};

/* ---------- what can be told: each one gives a picture and a text ---------- */
/* {forma, foto, grande, chico, dos, q, ops, texto, p}. A game adds its own with ficha.propias */
function tarjetas(f,L){const c={L,T:(a,m)=>di(a,L,m),cita:t=>cita(t,L),estado:estado(f.juego),voz:voces(f.juego)},v=c.voz,l=[];
 l.push({id:"juego",n:X.t_juego,haz:()=>({forma:"frase",grande:c.T(f.frase),chico:f.pronto?c.T(f.pronto):"",texto:c.T(f.invita)})});
 (f.propias?f.propias(c):[]).forEach(t=>t&&l.push(t));
 if(v){l.push({id:"gente",n:X.t_gente,k:f.preguntas.length,haz:i=>{const q=f.preguntas[i],x=v.count(q.id,q.o.length),m=Math.max(...x.n),t=x.live?x.total:0,Q=c.T(q.q),uno=x.n.indexOf(m)===x.n.lastIndexOf(m),
    say=!x.live?X.sinRed:!t?X.nadie:t<5?X.pocas:uno?X.gana:X.empate;return{forma:"voces",foto:f.marca.foto,q:Q,ops:q.o.map((o,j)=>({t:c.T(o),n:t?x.n[j]:null})),total:t,vivo:x.live,seed:i*7+3,id:q.id,p:q.id,
    texto:c.T(say,{q:Q,o:cita(c.T(q.o[x.n.indexOf(m)]),L),d:c.T(f.marca.donde),n:num(m,L),t:num(t,L),m:c.T(t===1?f.marca.una:f.marca.varias)})}}});
  const mias=f.preguntas.filter(q=>v.mine(q.id)!=null);
  if(mias.length)l.push({id:"yo",n:X.t_yo,k:mias.length,haz:i=>{const q=mias[i],o=c.T(q.o[v.mine(q.id)]);return{forma:"mia",foto:f.marca.foto,q:c.T(q.q),grande:o,lab:c.T(X.yo),chico:c.T(X.tuT),id:q.id,p:q.id,texto:c.T(X.tuTexto,{q:c.T(q.q),o:cita(o,L)})}}})}
 if(f.momentos)l.push({id:"momento",n:X.t_momento,k:f.momentos.length,haz:i=>{const m=f.momentos[i];return{forma:"frase",foto:m.foto,grande:c.T(m.t),texto:c.T(m.texto||m.t)+" "+c.T(f.invita)}}});
 if(f.arranques)l.push({id:"llevo",n:X.t_llevo,libre:1,haz:(i,s)=>({forma:"frase",grande:s||c.T(X.vacio),tenue:!s,texto:s?s+(/[.!?…]$/.test(s)?"":".")+" "+c.T(f.firma):c.T(f.invita)})});
 if(f.estudio)l.push({id:"estudio",n:X.t_estudio,k:f.estudio.length,haz:i=>({forma:"frase",grande:c.T(f.estudio[i]),chico:c.T(["What the studio learned making it","Lo que aprendió el estudio al hacerlo"]),texto:c.T(f.estudio[i])+" "+c.T(["That's one thing Moki Studio learned making {j}.","Es algo que Moki Studio aprendió haciendo {j}."],{j:c.T(f.nombre)})})});
 return l}

/* ---------- the picture ---------- */
const FORMAS={post:[1080,1350],historia:[1080,1920],ancho:[1600,900]};
const fotos={};const carga=src=>fotos[src]=fotos[src]||new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>{delete fotos[src];r(null)};i.src=src});
const srcFoto=(f,p)=>(AJ.base[f.juego]!=null?AJ.base[f.juego]:f.base)+p.src;
function parte(x,t,w){const r=[];String(t).split("\n").forEach(h=>{let l="";h.split(" ").forEach(p=>{while(x.measureText(p).width>w&&p.length>4){let n=p.length;while(n>2&&x.measureText(p.slice(0,n)).width>w)n--;if(l){r.push(l);l=""}r.push(p.slice(0,n));p=p.slice(n)}const n=l?l+" "+p:p;if(l&&x.measureText(n).width>w){r.push(l);l=p}else l=n});r.push(l)});return r}
/* the biggest size at which the text fits */
function cabe(x,t,fn,w,h,a,b,k=1.16){let z=a,l;for(;;z-=2){x.font=fn(z);l=parte(x,t,w);if(l.length*z*k<=h||z<=b)return{z,l,h:l.length*z*k,k}}}
const letra=(x,b,X0,y)=>{b.l.forEach((l,i)=>x.fillText(l,X0,y+b.z*.86+i*b.z*b.k));return y+b.h};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
/* draws one card on a canvas of the right size */
async function pinta(cv,f,t,forma,L,foto){const[W,H]=FORMAS[forma],x=cv.getContext("2d"),C=f.color,ti=(z,it)=>`${it&&f.letra.italica?"italic ":""}${f.letra.peso} ${z}px ${f.letra.titulo}`,tx=(z,p)=>`${p||600} ${z}px ${f.letra.texto}`,an=forma==="ancho",hi=forma==="historia";cv.width=W;cv.height=H;
 const ph=f.fotos.find(p=>p.id===(foto||t.foto))||f.fotos[0],im=await carga(srcFoto(f,ph));
 if(document.fonts&&document.fonts.load)await Promise.all([ti(60),ti(60,1),tx(30),"800 40px Outfit"].map(q=>document.fonts.load(q).catch(()=>{})));
 const M=an?84:hi?84:80,arr=hi?230:an?64:62,aba=hi?300:an?60:62;/* stories: the app draws its own buttons over the top and the bottom */
 x.fillStyle=C.fondo;x.fillRect(0,0,W,H);
 const cubre=(X0,Y0,w,h)=>{if(!im)return;const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;x.save();x.beginPath();x.rect(X0,Y0,w,h);x.clip();x.drawImage(im,X0+Math.min(0,Math.max(w-iw,w/2-iw*ph.x)),Y0+Math.min(0,Math.max(h-ih,h/2-ih*ph.y)),iw,ih);x.restore()};
 const velo=(a,b,p)=>{const g=x.createLinearGradient(...a,...b);p.forEach(([q,o])=>g.addColorStop(q,rgba(C.fondo,o)));x.fillStyle=g;x.fillRect(0,0,W,H)};
 const pared=t.forma==="voces"||t.forma==="mia";let y,w=W-M*2,bottom=H-aba-(an?70:84);
 if(pared){cubre(0,0,W,H);velo([0,0],[0,H],[[0,.3],[.5,.5],[1,.78]])}
 else if(an&&ph.abajo){cubre(0,-H*.17,W,H);velo([0,H*.42],[0,H*.68],[[0,0],[1,1]]);velo([0,0],[0,210],[[0,.7],[1,0]])}
 else if(an){const X0=W*.36;cubre(X0,0,W-X0,H);velo([X0,0],[W*.8,0],[[0,1],[.55,.42],[1,.05]]);velo([0,H],[0,H*.7],[[0,.75],[1,0]]);w=W*.5}
 else{const h=H*(hi?.6:.62);cubre(0,0,W,h);velo([0,h*.45],[0,h],[[0,0],[1,1]]);velo([0,0],[0,arr+190],[[0,.8],[1,0]])}
 x.textBaseline="alphabetic";x.fillStyle=C.tinta;x.font=ti(an?46:54);x.fillText(di(f.nombre,L),M,arr+42);
 /* who made it and where it is played */
 let mx=M;const py=H-aba;x.font=`800 ${an?32:34}px Outfit`;[["MOK","#F4E8D5"],["I","#FF6B35"],[" Studio","#D0C4B3"]].forEach(([q,k])=>{x.fillStyle=k;x.fillText(q,mx,py);mx+=x.measureText(q).width});
 x.font=tx(an?26:28,400);x.fillStyle="#D0C4B3";x.textAlign="right";x.fillText(f.corta,W-M,py);/* a person who does not exist: the picture says so by itself, wherever it ends up */if(f.ia){x.font=tx(24,400);x.fillText(di(f.ia,L),W-M,py+36)}x.textAlign="left";
 const top=arr+(an?96:hi?130:110);
 if(t.forma==="voces"){const nk=t.total?marca1(Math.max(...t.ops.map(o=>o.n)),an?60:40):{each:1},anchoDe=k=>f.marca.tipo==="estrella"?k*33:Math.floor(k/5)*37+(k%5?10+k%5*5.6:0),n=t.ops.length,pie=an?52:58,q=cabe(x,t.q,z=>ti(z),w,(bottom-top)*(an?.3:.34),an?66:hi?92:86,38,1.1);y=letra2(q,top);y+=an?26:44;
  const alto=Math.min((bottom-pie-y)/n,hi?270:an?190:220);
  t.ops.forEach((o,i)=>{const Y=y+i*alto,der=o.n==null?0:230;x.fillStyle=rgba(C.tinta,.34);x.fillRect(M,Y,w,2);const b=(x.fillStyle=C.tinta,cabe(x,o.t,z=>ti(z),w-der,alto*(t.total?.46:.8),an?40:48,26,1.12));letra(x,b,M,Y+16);
   if(o.n!=null){x.textAlign="right";x.font=tx(an?30:34);x.fillStyle=C.tinta;x.fillText(t.total>=20?pct(o.n,t.total):cuantas(f,o.n,L),W-M,Y+16+b.z*.86);x.textAlign="left";
    const k=nk.each>1?Math.round(o.n/nk.each):o.n,mh=Math.min(alto-b.h-40,an?52:84,(w-20)/Math.max(1,anchoDe(k))*28);if(mh>16){let X0=M;marcas(f,k,i+t.seed).forEach(g=>{raya(g,X0,Y+24+b.h,mh/28,C.marca);X0+=(g.w+7)*mh/28})}}});
  x.font=tx(an?26:29,400);x.fillStyle=C.segundo;const ln=t.total?di(X.corte,L,{t:num(t.total,L),m:di(t.total===1?f.marca.una:f.marca.varias,L),f:hoy(L)}):t.vivo===false?"":di(X.cero,L);x.fillText(ln+(t.total&&nk.each>1?". "+di(X.vale,L,{n:num(nk.each,L)}):""),M,Math.min(y+n*alto+36,bottom));return cv}
 if(t.forma==="mia"){const q=cabe(x,t.q,z=>ti(z),w,(bottom-top)*.4,an?58:72,34,1.12);x.fillStyle=C.tinta;y=letra2(q,top)+(an?34:64);x.fillStyle=C.tuya;x.font=tx(an?28:32);x.fillText(t.lab,M,y+24);y+=an?44:58;const g=trazo(f,t.id)||(f.marca.tipo==="estrella"?estrellas(1,5)[0]:{d:[DTU],w:15}),k=(an?150:hi?250:210)/28;
  x.fillStyle=C.tinta;const b=cabe(x,t.grande,z=>ti(z,1),w-g.w*k-40,(bottom-y)*(an?.6:.5),an?84:112,40,1.08);letra(x,b,M+g.w*k+40,y);raya(g,M,y+Math.max(0,(b.h-28*k)/2),k,C.tuya,2);x.fillStyle=C.tinta;x.font=ti(an?64:92);x.fillText(t.chico,M,bottom);return cv}
 if(t.forma==="dos"){let a,b;for(let z=an?54:66;z>28;z-=2){x.font=ti(z,1);a=parte(x,cita(t.dos[0].t,L),w-40);x.font=ti(z);b=parte(x,cita(t.dos[1].t,L),w-40);a.z=z;if((a.length+b.length)*z*1.2+190<(bottom-(an?top:H*(hi?.44:.42))))break}
  const lh=a.z*1.2;y=bottom-((a.length+b.length)*lh+170);[[t.dos[0],a,1],[t.dos[1],b,0]].forEach(([d,l,it])=>{const y0=y;x.fillStyle=d.c;x.font=tx(an?28:32);x.fillText(d.lab,M+40,y+30);y+=50;x.font=ti(a.z,it);x.fillStyle=C.tinta;l.forEach(q=>{y+=lh;x.fillText(q,M+40,y-lh*.22)});x.fillStyle=d.c;x.fillRect(M,y0+4,6,y-y0-4);y+=40});return cv}
 const chico=t.chico?(x.font=tx(an?28:32,400),parte(x,t.chico,w)):[],hc=chico.length*(an?40:46),bajo=!an||ph.abajo,b=cabe(x,t.grande,z=>ti(z),w,(an?bajo?H*.3:bottom-top:H*(hi?.34:.36))-hc,an?88:t.grande.length<60?112:92,36,1.08);
 y=!bajo?top+Math.max(0,(bottom-top-b.h-hc-20)/2):bottom-b.h-hc-(hc?18:0);x.fillStyle=t.tenue?rgba(C.tinta,.5):C.tinta;y=letra(x,b,M,y)+(hc?18:0);x.font=tx(an?28:32,400);x.fillStyle=C.segundo;chico.forEach((l,i)=>x.fillText(l,M,y+34+i*(an?40:46)));return cv;
 function letra2(b,Y){x.font=(pared?ti(b.z):x.font);x.fillStyle=C.tinta;return letra(x,b,M,Y)}
 function raya(g,X0,Y0,k,c,gr){x.save();x.translate(X0,Y0);x.scale(k,k);x.strokeStyle=x.fillStyle=c;x.lineWidth=gr||1.7;x.lineCap=x.lineJoin="round";g.d.forEach(d=>{const p=new Path2D(d);g.lleno?x.fill(p):x.stroke(p)});x.restore()}}
const pct=(n,t)=>{const v=n/t*100;return(n&&v<1?"<1":n<t&&v>99?">99":Math.round(v))+"%"};
const marca1=(m,max)=>{const each=[1,5,10,25,50,100,250,500,1e3,2500,5e3,1e4,1e5].find(e=>m/e<=max)||1e6;return{each}};

/* ---------- the way to each network ---------- */
const liga=(f,L,red,p)=>AJ.sitio+f.pagina+(L?"":"en/")+"?ref=c-"+red+(p?"&p="+encodeURIComponent(p)+"#"+(f.ancla||"voces"):"");
const E=encodeURIComponent;
const REDES=[["whatsapp","WhatsApp",(t,u)=>"https://wa.me/?text="+E(t+"\n"+u)],["x","X",(t,u)=>`https://x.com/intent/tweet?text=${E(t)}&url=${E(u)}`,280,t=>[...t].length+24],["threads","Threads",(t,u)=>`https://www.threads.com/intent/post?text=${E(t)}&url=${E(u)}`,500,t=>[...t].length],
 ["bluesky","Bluesky",(t,u)=>"https://bsky.app/intent/compose?text="+E(t+"\n"+u),300,(t,u)=>[...(t+"\n"+u)].length],["facebook","Facebook",(t,u)=>"https://www.facebook.com/sharer/sharer.php?u="+E(u)],["linkedin","LinkedIn",(t,u)=>"https://www.linkedin.com/sharing/share-offsite/?url="+E(u)]];

/* ---------- the post maker ---------- */
let abierto=null;
function abre(o){const f=F[o.juego];if(!f)return null;if(abierto)abierto.close();const L=idioma(o),TT=(a,m)=>di(a,L,m),v=voces(f.juego),d=mk("dialog","mkc"),antes=document.activeElement;let l=tarjetas(f,L);
 const s={t:l.find(t=>t.id===o.tarjeta)||l[0],i:0,forma:o.forma||"post",foto:null,libre:"",texto:null,seq:0,blob:null,url:""};
 if(o.pregunta&&v){const i=(s.t.id==="yo"?f.preguntas.filter(q=>v.mine(q.id)!=null):f.preguntas).findIndex(q=>q.id===o.pregunta);if(i>=0)s.i=i}
 d.style.cssText=`--c-fondo:${f.color.fondo};--c-tinta:${f.color.tinta};--c-ac:${f.color.acento};--c-seg:${f.color.segundo};--c-ti:${f.letra.titulo}`;d.setAttribute("aria-label",TT(X.titulo)+": "+TT(f.nombre));
 const cab=mk("header"),x=mk("button","mkc-x",TT(X.cerrar));cab.append(mk("h2","",TT(X.titulo)),x);x.onclick=()=>d.close();
 const cu=mk("div","mkc-cu"),ve=mk("div","mkc-ve"),im=mk("img"),co=mk("div","mkc-co");ve.append(im);const tacto=typeof matchMedia==="function"&&matchMedia("(pointer:coarse)").matches;
 const bloque=(t,c)=>{const b=mk("section",c||"");if(t)b.append(mk("h3","",t));return b};
 /* what to tell */
 const bq=bloque(TT(X.que)),ch=mk("div","mkc-ch");bq.append(ch);const op=mk("div","mkc-op");
 l.forEach(t=>{const b=mk("button","",TT(t.n));b.dataset.t=t.id;b.onclick=()=>{s.t=t;s.i=0;s.foto=null;pon()};ch.append(b)});
 /* shape */
 const bf=bloque(TT(X.forma)),fo=mk("div","mkc-ch");["post","historia","ancho"].forEach(k=>{const b=mk("button","",TT(X[k]));b.dataset.f=k;b.onclick=()=>{s.forma=k;pon()};fo.append(b)});bf.append(fo);
 /* text */
 const bt=bloque(""),lb=mk("label","mkc-h",TT(X.texto)),ta=mk("textarea"),av=mk("p","mkc-n"),su=mk("button","mkc-l",TT(X.suger));ta.id="mkc-texto";lb.htmlFor=ta.id;ta.rows=4;ta.oninput=()=>{s.texto=ta.value;ligas()};su.onclick=()=>{s.texto=null;pon()};bt.append(lb,ta,av,su);
 /* ways out */
 const ac=mk("div","mkc-ac"),b1=mk("button","mkc-p"),b2=mk("button","mkc-s",TT(X.copiaT)),b3=mk("button","mkc-s",TT(X.copiaI)),b4=mk("button","mkc-s",TT(X.baja)),es=mk("p","mkc-es");es.setAttribute("role","status");
 const br=bloque(TT(X.redes)),rs=mk("div","mkc-rs");br.append(rs,mk("p","mkc-n",TT(X.redesD)+" "+(tacto?TT(X.dedo)+" ":"")+TT(X.fbD)));
 co.append(bq,op,bf,bt,br,mk("p","mkc-n",TT(X.priv)));cu.append(ve,co);ac.append(b1,b4,b3,b2);d.append(cab,cu,es,ac);
 const carta=()=>s.t.haz(s.i,s.libre.trim()),texto=()=>s.texto!=null?s.texto:carta().texto,u=r=>liga(f,L,r,carta().p);
 const ligas=()=>{const t=texto(),lar=[];rs.textContent="";REDES.forEach(([id,n,h,max,mide])=>{const a=mk("a","",n);a.href=h(t,u(id));a.target="_blank";a.rel="noopener";rs.append(a);if(max&&mide(t,u(id))>max)lar.push(TT(X.largo,{r:n,n:mide(t,u(id)),m:max}))});av.textContent=lar.join(" ");av.hidden=!lar.length;su.hidden=s.texto==null};
 const dibuja=async()=>{const q=++s.seq,c=carta(),cv=document.createElement("canvas");b1.disabled=b3.disabled=b4.disabled=true;await pinta(cv,f,c,s.forma,L,s.foto);const bl=await new Promise(r=>{try{cv.toBlob(r,"image/png")}catch(e){r(null)}});if(q!==s.seq||!bl)return;if(s.url)URL.revokeObjectURL(s.url);s.blob=bl;s.url=URL.createObjectURL(bl);im.src=s.url;im.alt=TT(X.alt)+[c.q,c.lab,c.grande,...(c.dos||[]).map(z=>z.lab+": "+z.t),...(c.ops||[]).map(z=>z.t+(z.n==null?"":", "+cuantas(f,z.n,L))),c.chico].filter(Boolean).map(z=>/[.?!…]$/.test(z)?z:z+".").join(" ");ve.dataset.f=s.forma;s.file=new File([bl],f.juego+".png",{type:"image/png"});
  let can=!!AJ.compartir;try{can=can||!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[s.file]}))}catch(e){}b1.hidden=!can;b4.className=can?"mkc-s":"mkc-p";b1.disabled=b3.disabled=b4.disabled=!!c.tenue};
 let espera;const pon=()=>{ch.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===s.t.id));fo.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===s.forma));op.textContent="";
  if(s.t.k>1){const n=mk("div","mkc-pa"),a=mk("button","mkc-s",TT(X.ant)),z=mk("button","mkc-s",TT(X.sig)),mv=k=>()=>{s.i=(s.i+k+s.t.k)%s.t.k;s.foto=null;pon();op.querySelectorAll(".mkc-pa button")[k<0?0:1].focus()};a.onclick=mv(-1);z.onclick=mv(1);n.append(a,mk("span","",TT(X.de,{a:s.i+1,b:s.t.k})),z);op.append(n)}
  if(s.t.libre){const lt=mk("label","mkc-h",TT(X.tuyo)),t=mk("textarea"),ar=mk("div","mkc-ar");t.id="mkc-libre";lt.htmlFor=t.id;t.rows=2;t.maxLength=140;t.value=s.libre;t.oninput=()=>{s.libre=t.value;if(s.texto==null)ta.value=texto();ligas();clearTimeout(espera);espera=setTimeout(dibuja,220)};ar.append(mk("span","",TT(X.arranca)));f.arranques.forEach(a=>{const b=mk("button","",TT(a)+"…");b.onclick=()=>{t.value=TT(a)+" ";t.oninput();t.focus();t.setSelectionRange(t.value.length,t.value.length)};ar.append(b)});op.append(lt,t,ar)}
  const c=carta();if((c.forma==="frase"||c.forma==="dos")&&f.fotos.filter(p=>!p.solo).length>1&&!c.foto){const w=mk("div","mkc-fo");w.setAttribute("role","group");w.setAttribute("aria-label",TT(X.foto));f.fotos.filter(p=>!p.solo).forEach((p,i)=>{const b=mk("button"),g=mk("img");g.src=srcFoto(f,p);g.alt="";b.setAttribute("aria-label",TT(p.alt));b.setAttribute("aria-pressed",s.foto?s.foto===p.id:i===0);b.append(g);b.onclick=()=>{s.foto=p.id;pon();op.querySelectorAll(".mkc-fo button")[i].focus()};w.append(b)});op.append(mk("h3","",TT(X.foto)),w)}
  op.hidden=!op.childElementCount;ta.value=texto();ligas();return dibuja()};
 let tm;const dice=t=>{es.textContent=TT(t);clearTimeout(tm);tm=setTimeout(()=>es.textContent="",5000)};
 const bajar=async()=>{try{if(AJ.guardar){if(await AJ.guardar(s.blob,s.file.name)===false)return}else{const a=mk("a");a.href=s.url;a.download=s.file.name;document.body.append(a);a.click();a.remove()}dice(X.listoB)}catch(e){dice(X.no)}};
 b1.textContent=TT(X.manda);b1.onclick=async()=>{const q={files:[s.file],text:texto()+"\n"+u("app")};try{await(AJ.compartir||(z=>navigator.share(z)))(q)}catch(e){if(e&&e.name!=="AbortError")dice(X.no)}};
 b4.onclick=bajar;b2.onclick=async()=>{try{await navigator.clipboard.writeText(texto()+"\n"+u("liga"));dice(X.listoT)}catch(e){dice(X.no)}};
 b3.hidden=typeof ClipboardItem==="undefined";b3.onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({"image/png":s.blob})]);dice(X.listoI)}catch(e){dice(X.no)}};
 /* the game listens to the keyboard: nothing typed here may reach it */
 ["keydown","keyup","pointerdown","pointerup"].forEach(k=>d.addEventListener(k,e=>e.stopPropagation()));d.onclick=e=>{if(e.target===d)d.close()};
 d.onclose=()=>{abierto=null;if(s.url)URL.revokeObjectURL(s.url);d.remove();if(antes&&antes.isConnected)antes.focus({preventScroll:true});if(o.alCerrar)o.alCerrar()};
 document.body.append(d);d.showModal();abierto=d;const ya=pon();
 /* the totals may land after the window opens */
 if(v)v.load().then(y=>{if(y&&abierto===d&&s.t.id==="gente"&&s.texto==null)pon()});
 d.listo=ya;return d}
const boton=(el,o)=>{el.addEventListener("click",()=>abre(typeof o==="function"?o():o));return el};

/* ---------- what people answered, on the page of the game ---------- */
function resultados(el,o){const f=F[o.juego],v=f&&voces(f.juego);el.textContent="";if(!v){el.hidden=true;return null}el.hidden=false;const L=idioma(o),TT=(a,m)=>di(a,L,m),P=f.preguntas,M={m:TT(f.marca.varias),d:TT(f.marca.donde)},vu=typeof Vuelta==="function"?Vuelta({game:f.juego,voz:v,ids:Object.fromEntries(P.map(q=>[q.id,q.o.length]))}):null,
  pide=new URLSearchParams(location.search).get("p"),visto={};let i=Math.max(0,P.findIndex(q=>q.id===(o.pregunta||pide))),lee=true;/* until the totals arrive or give up, it says it is reading, not that it failed */const sin=()=>TT(lee?X.lee:X.noVe,M);
 el.classList.add("mkr");el.id=el.id||f.ancla||"voces";el.style.cssText=`--c-fondo:${f.color.fondo};--c-tinta:${f.color.tinta};--c-ac:${f.color.acento};--c-seg:${f.color.segundo};--c-tu:${f.color.tuya};--c-ma:${f.color.marca};--c-ti:${f.letra.titulo};--foto:url("${srcFoto(f,f.fotos.find(p=>p.id===f.marca.foto)||f.fotos[0])}")`;
 const ca=mk("div","mkr-ca"),tt=mk("p","mkr-t"),nv=mk("p","mkr-nv"),pz=mk("div","mkr-pz"),pi=mk("div","mkr-pi"),oj=mk("p","mkr-oj",TT(X.ojo,M));tt.setAttribute("role","status");nv.hidden=true;ca.append(mk("h2","",TT(f.marca.titulo)),tt,nv);el.append(ca,pz,pi,oj);
 const suma=()=>{const c=P.map(q=>v.count(q.id,q.o.length)),live=c.some(x=>x.live),t=c.reduce((a,x)=>a+x.total,0);tt.textContent=!live?sin():TT(t?X.van:X.vanCero,{...M,t:num(t,L),m:TT(t===1?f.marca.una:f.marca.varias)});oj.hidden=!live;
  if(vu&&live){const n=vu.nuevas();nv.hidden=n==null;if(n!=null)nv.textContent=TT(n?X.nuevas:X.nada,{n:cuantas(f,n,L)+(L?(f.marca.fem===false?" más":" más"):"")})}return live};
 const muestra=(foco)=>{const q=P[i],mi=v.mine(q.id),c=v.count(q.id,q.o.length),jug=!!q.jugado,ver=mi!=null||jug||o.abierto||visto[q.id],h=mk("h3","",TT(q.q)),ops=mk("div","mkr-o"+(ver?" ve":"")),pie=mk("div","mkr-p");pz.textContent="";h.tabIndex=-1;const kk=mk("p","mkr-k",TT(X.de,{a:i+1,b:P.length}));kk.dataset.p=q.id;pz.append(kk,h,ops,pie);
  const k=marca1(Math.max(...c.n),innerWidth<700?30:45);
  q.o.forEach((t,j)=>{if(!ver){const b=mk("button","",TT(t));b.onclick=async()=>{ops.querySelectorAll("button").forEach(z=>z.disabled=true);await v.pick(q.id,j);suma();muestra(1)};ops.append(b);return}
   const x=mk("div",j===mi?"tu":""),a=mk("b","",TT(t)),z=mk("span","mkr-m"),n=c.n[j];if(j===mi)a.append(mk("small","",TT(X.tu)));if(c.live||j===mi){const r=k.each>1?Math.round(n/k.each):n-(j===mi?1:0),g=j===mi?trazo(f,q.id)||(f.marca.tipo==="estrella"?estrellas(1,5)[0]:{d:[DTU],w:15}):null;z.innerHTML=(g?svg(g,"tu"):"")+marcas(f,Math.max(0,r),j+3+i*7).map(m=>svg(m)).join("")}
   x.append(a,z);if(c.live)x.append(mk("em","",c.total>=20?pct(n,c.total):cuantas(f,n,L)));ops.append(x)});
  if(!ver){const b=mk("button","mkr-l",TT(X.ver));b.onclick=()=>{visto[q.id]=1;muestra(1)};pie.append(mk("p","",TT(X.rayaTu)),b)}
  else{const n=vu&&vu.nuevas(q.id),ln=[!c.live?sin():c.total?TT(X.corte,{t:num(c.total,L),m:TT(c.total===1?f.marca.una:f.marca.varias),f:hoy(L)})+".":TT(X.vanCero,M)];if(n)ln.push(TT(X.estaN,{n:cuantas(f,n,L)+(L?" más":"")})+".");if(jug&&mi==null)ln.push(TT(X.jugaron));if(c.live&&k.each>1)ln.push(TT(X.vale,{n:num(k.each,L)})+".");pie.append(mk("p","",ln.join(" ")));const b=mk("button","mkr-s",TT(X.comparteQ));b.onclick=()=>abre({...o,tarjeta:"gente",pregunta:q.id});pie.append(b)}
  if(foco)h.focus({preventScroll:true})};
 const nav=k=>{const b=mk("button","mkr-s",TT(k<0?X.ant:X.sig));b.onclick=()=>{i=(i+k+P.length)%P.length;muestra()};return b};pi.append(nav(-1),nav(1));if(o.jugar!==false&&f.jugar){const a=mk("a","mkr-j",TT(f.jugarT||X.juega));a.href=o.jugar||f.jugar+(L?"":(f.jugar.includes("?")?"&":"?")+"lang=en");pi.append(a)}
 suma();muestra();const tope=setTimeout(()=>{lee=false;suma();const p=pz.querySelector(".mkr-o.ve")&&!v.count(P[i].id,P[i].o.length).live&&pz.querySelector(".mkr-p p");if(p)p.textContent=p.textContent.replace(TT(X.lee,M),TT(X.noVe))},6000),ya=v.load().then(()=>{clearTimeout(tope);lee=false;if(suma()&&vu)vu.visto();muestra()});
 if(pide&&P[i].id===pide)ya.then(()=>el.scrollIntoView&&el.scrollIntoView({block:"start"}));
 return{listo:ya,ve(id){i=Math.max(0,P.findIndex(q=>q.id===id));muestra()}}}

return{ficha(f){F[f.juego]=f},fichas:F,ajustes(a){for(const k in a)AJ[k]=a[k]&&typeof a[k]==="object"&&AJ[k]&&typeof AJ[k]==="object"?{...AJ[k],...a[k]}:a[k]},abre,boton,resultados,tarjetas,pinta,liga,REDES,FORMAS,X};
})();
if(typeof module!=="undefined")module.exports=Compartir;
