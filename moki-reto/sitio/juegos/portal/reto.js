"use strict";
/* MokiReto: the page side of the weekly challenge. No framework, like compartir.js.
   El lado de la página del reto semanal. Sin framework, como compartir.js.

   const r = MokiReto({juego:"moki-jump", lang:"es"})
   r.visita()                 -> counts this player once a day, anonymously. Llamarlo al abrir el juego.
   r.marca(1234, "Pizca")     -> sends a score; keeps the best of the week. Manda una marca.
   r.tabla()                  -> {semana, top:[{lugar,apodo,puntos}], mia, jugadores}
   r.pintaTabla(el)           -> draws the weekly top 10 into el. Dibuja el top 10 de la semana.
   r.pintaLista(el)           -> draws the mailing-list form into el, with consent. Dibuja el formulario de la lista.
   r.pintaMarca(el, puntos, ["m","m"]) -> after a run: asks for a nickname and sends the score. Después de una partida.

   Options: base (API path), aviso (privacy notice URL, shown next to the consent box). Opciones: base, aviso.
   The anonymous id lives only in localStorage. ?origen=equipo keeps our own tests apart.
   El id anónimo vive sólo en localStorage. ?origen=equipo deja nuestras pruebas aparte. */
function MokiReto(o){
 const BASE=o.base||"/juegos/portal/reto",J=o.juego,L=o.lang==="en"?0:1,
  ORI=(()=>{try{const v=new URLSearchParams(location.search).get("origen");return v==="equipo"||v==="bot"?v:"publico"}catch(e){return"publico"}})(),
  T=(en,es)=>L?es:en,
  get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},
  quien=(()=>{let q=get("moki:quien");if(!q||!/^[a-z0-9]{8,40}$/.test(q)){q="";const a=new Uint8Array(18);(globalThis.crypto||{}).getRandomValues?globalThis.crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256);a.forEach(b=>q+="abcdefghijklmnopqrstuvwxyz0123456789"[b%36]);put("moki:quien",q)}return q})(),
  post=(que,d)=>fetch(BASE+"/"+que,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...d,origen:ORI})}).then(r=>r.json().then(x=>({ok:r.ok,...x}))).catch(()=>({ok:false,error:"red"})),
  hoy=()=>new Date(Date.now()-6*3600e3).toISOString().slice(0,10),
  el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},
  num=n=>n.toLocaleString(L?"es-MX":"en-US");
 const api={quien,
  visita(){const k="moki:visita:"+J;if(get(k)===hoy())return Promise.resolve({ok:true,ya:true});put(k,hoy());return post("visita",{juego:J,quien})},
  marca(puntos,apodo){if(apodo)put("moki:apodo",apodo);return post("marca",{juego:J,quien,apodo:apodo||get("moki:apodo")||"",puntos:Math.max(0,Math.floor(puntos))})},
  tabla(){return fetch(BASE+"/tabla?juego="+encodeURIComponent(J)+"&quien="+quien+(ORI!=="publico"?"&origen="+ORI:"")).then(r=>r.ok?r.json():null).catch(()=>null)},
  pintaTabla(c,dato){
   const pinta=d=>{c.replaceChildren();c.classList.add("reto");
    c.append(el("h3","reto-t",T("This week's challenge","Reto de la semana")),el("p","reto-s",T("Best score of the week. It starts again every Monday.","La mejor marca de la semana. Vuelve a empezar cada lunes.")));
    if(d===null){c.append(el("p","reto-s",T("Reading the scores…","Leyendo las marcas…")));return}
    if(d===false){c.append(el("p","reto-s",T("Couldn't read the scores. Try again in a moment.","No se pudieron leer las marcas. Prueba en un momento.")));return}
    if(!d.top.length){c.append(el("p","reto-s",T("No one has a score yet. Yours can be the first.","Nadie tiene marca todavía. La tuya puede ser la primera.")));return}
    const u=d.unidad?" "+d.unidad[L]:"",ol=el("ol","reto-l");ol.setAttribute("role","list");
    d.top.forEach(f=>{const li=el("li",null);li.append(el("span","reto-a",f.apodo),el("b",null,num(f.puntos)+u));ol.append(li)});
    c.append(ol);
    if(d.mia)c.append(el("p","reto-mia",T("Your best: ","Tu mejor marca: ")+num(d.mia.puntos)+u+T(", place ",", lugar ")+d.mia.lugar+T(" of "," de ")+d.jugadores));};
   if(dato!==undefined){pinta(dato);return Promise.resolve(dato)}
   pinta(null);return api.tabla().then(d=>{pinta(d||false);return d})},
  pintaMarca(c,puntos,unidad){
   c.replaceChildren();c.classList.add("reto");
   const f=el("form","reto-f"),i=el("input");i.id="reto-apodo-"+J;i.maxLength=16;i.required=true;i.autocomplete="nickname";i.value=get("moki:apodo")||"";
   const lb=el("label",null,T("Your nickname for the leaderboard","Tu apodo para la tabla"));lb.htmlFor=i.id;
   const b=el("button","reto-b",T("Send my score","Mandar mi marca"));b.type="submit";const m=el("p","reto-s");
   m.setAttribute("role","status");f.append(el("p","reto-t",T("You made ","Hiciste ")+num(Math.floor(puntos))+(unidad?" "+unidad[L]:"")),lb,i,b,m);c.append(f);
   f.addEventListener("submit",e=>{e.preventDefault();b.disabled=true;m.textContent=T("Sending…","Mandando…");
    api.marca(puntos,i.value.trim()).then(r=>{b.disabled=false;
     if(r.ok){const t=el("div");c.replaceChildren(t);api.pintaTabla(t,r);const h=t.querySelector(".reto-t");if(h){h.tabIndex=-1;h.focus()}}
     else m.textContent=r.error==="apodo"?T("Try another nickname: 2 to 16 letters or numbers, nothing rude.","Prueba otro apodo: de 2 a 16 letras o números, sin groserías."):r.error==="espera"?T("Too fast. Try again in a minute.","Muy rápido. Prueba en un minuto."):T("It couldn't be sent. Your score is still yours: try again.","No se pudo mandar. Tu marca sigue siendo tuya: prueba otra vez.")})})},
  pintaLista(c){
   c.replaceChildren();c.classList.add("reto");
   const f=el("form","reto-f"),i=el("input"),ok=el("input"),b=el("button","reto-b",T("Sign me up","Apúntame")),m=el("p","reto-s");
   m.setAttribute("role","status");i.type="email";i.id="reto-correo-"+J;i.required=true;i.autocomplete="email";i.maxLength=120;
   ok.type="checkbox";ok.id="reto-permiso-"+J;ok.required=true;b.type="submit";
   const l1=el("label",null,T("Your email","Tu correo"));l1.htmlFor=i.id;
   const l2=el("label","reto-ok",T(" I'm 18 or older, or my parents said yes. I want to hear about new Moki games and challenges.","Tengo 18 años o más, o mis papás dijeron que sí. Quiero saber de juegos y retos nuevos de Moki."));l2.htmlFor=ok.id;l2.prepend(ok);
   if(o.aviso){const a=el("a",null,T(" Privacy notice."," Aviso de privacidad."));a.href=o.aviso;l2.append(a)}
   f.append(el("h3","reto-t",T("A new game or improvement every week","Un juego nuevo o una mejora cada semana")),el("p","reto-s",T("One email a week at most. You can leave whenever you want.","Un correo a la semana cuando mucho. Te sales cuando quieras.")),l1,i,l2,b,m);c.append(f);
   f.addEventListener("submit",e=>{e.preventDefault();b.disabled=true;
    post("lista",{correo:i.value.trim(),permiso:ok.checked,idioma:L?"es":"en",juego:J}).then(r=>{b.disabled=false;
     if(r.ok){const h=el("p","reto-t",T("You're in. See you next week.","Ya estás. Nos vemos la semana que entra."));h.tabIndex=-1;c.replaceChildren(h);h.focus()}
     else m.textContent=T("Check your email and the box, and try again.","Revisa tu correo y la casilla, y prueba otra vez.")})})}};
 return api;
}
if(typeof module!=="undefined")module.exports=MokiReto;
