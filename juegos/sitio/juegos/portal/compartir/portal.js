"use strict";
/* One line on every page of a game and that's it:
     <script defer src="/juegos/portal/compartir/portal.js"></script>
   It reads which game the page belongs to from the address, puts the Share button in the game's bar and, on the main page of a game that
   asks questions, what people answered. If anything fails to load, the page stays exactly as it was. */
(async()=>{
 const m=location.pathname.match(/^\/juegos\/([\w-]+)\/(?:en\/)?(.*)$/);if(!m||m[1]==="portal")return;
 const juego=m[1],idioma=/^en/i.test(document.documentElement.lang)?"en":"es",aqui=(document.currentScript||document.querySelector('script[src*="compartir/portal.js"]')).src.replace(/portal\.js.*$/,"");
 const trae=s=>new Promise((si,no)=>{const e=document.createElement("script");e.src=aqui+s;e.onload=si;e.onerror=()=>no(new Error(s));document.head.append(e)});
 const css=document.createElement("link");css.rel="stylesheet";css.href=aqui+"compartir.css";
 try{await Promise.all([trae("voz.js"),trae("vuelta.js"),trae("compartir.js"),new Promise((si,no)=>{css.onload=si;css.onerror=no;document.head.append(css)})]);await trae("fichas/"+juego+".js")}catch(e){return}
 const f=Compartir.fichas[juego];if(!f)return;
 (f.letra.fuentes||[]).forEach(([n,u,w])=>{try{document.fonts.add(new FontFace(n,`url(${u}) format("woff2")`,{weight:w}))}catch(e){}});
 const t=Compartir.X.abre[idioma==="en"?0:1];
 /* the button: in the game's bar, or in the header when the page is the game itself */
 const barra=document.querySelector(".sub .caja"),b=document.createElement("button");b.type="button";b.className="comp";b.setAttribute("aria-label",t);
 b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 15V4M7.5 8 12 3.5 16.5 8M5 12v7.5h14V12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const s=document.createElement("span");s.textContent=t;b.append(s);
 b.onclick=()=>{const v=document.querySelector(".mkr .mkr-k");/* from the answers, share the one on screen */Compartir.abre({juego,idioma,pregunta:v&&v.dataset.p})};
 if(barra)barra.append(b);else{const g=document.getElementById("grande")||document.querySelector(".top .mini");if(g)g.before(b)}
 /* what people answered: only on the main page of the game, before its last call to play */
 if(m[2]===""&&f.preguntas.length){const donde=document.querySelector("[data-voces]"),fin=document.querySelector("main .cierre")||document.querySelector("main .sigue"),el=donde||document.createElement("section");if(!donde){if(fin)fin.before(el);else document.querySelector("main").append(el)}Compartir.resultados(el,{juego,idioma});/* on a phone the site already keeps its own play button in view */if(document.querySelector(".pega"))el.classList.add("mkr-1")}
})();
