"use strict";
/* Between Two: what the share piece needs to know. Texts are [English, Spanish]. */
Compartir.ficha({
 juego:"between-two",nombre:["Between Two","Between Two"],pagina:"/juegos/between-two/",corta:"moki.jorgesuarez.com.mx/juegos",ancla:"puerta",
 jugar:"/juegos/between-two/jugar/?play",jugarT:["Play the night","Jugar la noche"],
 color:{fondo:"#0b0a0c",tinta:"#f7efe3",segundo:"#cbbdac",acento:"#ffb24d",tuya:"#ff5fb2",marca:"#eee8d8"},
 letra:{titulo:"Newsreader",texto:"'Hanken Grotesk',Inter,sans-serif",peso:400,italica:true,
  /* faces the site may not have declared */ fuentes:[["Hanken Grotesk","/juegos/between-two/jugar/fonts/hanken.woff2","100 900"]]},
 base:"/juegos/between-two/jugar/img/",
 /* x, y: the point of the picture that must stay in view */
 fotos:[
  {id:"escucha",src:"base.jpg",x:.51,y:.36,alt:["Salomé listening","Salomé te escucha"]},
  {id:"risa",src:"risa.jpg",x:.51,y:.36,alt:["Salomé laughing","Salomé se ríe"]},
  {id:"ciudad",src:"ciudad.jpg",x:.51,y:.4,alt:["Salomé looking at the city","Salomé ve la ciudad"]},
  {id:"azotea",src:"azotea.jpg",x:.5,y:.55,alt:["The roof at night","La azotea de noche"]},
  {id:"calle",src:"calle.jpg",x:.5,y:.5,alt:["The street","La calle"]},
  {id:"puerta",src:"puerta.jpg",x:.5,y:0,solo:1,alt:["The rooftop door","La puerta de la azotea"]}],
 ia:["Character and pictures made with AI","Personaje e imágenes hechos con IA"],
 frase:["She says one thing. You hear another.","Ella dice una cosa y tú oyes otra."],
 invita:["Eight minutes on a roof with Salomé, before her ride comes. The trouble is, you keep mishearing her. It runs in your browser:","Ocho minutos en una azotea con Salomé, antes de que llegue su carro. El problema es que oyes mal. Se juega en el navegador:"],
 firma:["I was playing Between Two:","Jugando Between Two:"],
 arranques:[["I realized that","Me di cuenta de que"],["Next time I mishear something, I'll","La próxima vez que oiga mal, voy a"],["It reminded me of","Me acordé de"]],
 estudio:[
  ["A survey inside a game has to be something you do, with your hand.","Una encuesta dentro de un juego tiene que ser algo que haces, con la mano."],
  ["Whoever makes the game already knows the point, so they can't see what still needs explaining.","Quien hace el juego ya sabe a qué va, y por eso no ve lo que falta explicar."],
  ["Translating isn't enough. Each language is filmed and checked on its own.","Traducir no alcanza. Cada idioma se filma y se revisa aparte."]],
 /* how people leave their mark, and what we call it */
 marca:{tipo:"raya",foto:"puerta",una:["mark","raya"],varias:["marks","rayas"],donde:["on the door","en la puerta"],titulo:["What people scratched on the door","Lo que la gente rayó en la puerta"]},
 /* same keys and same order as voces.json. jugado: it only makes sense after playing that night, so from outside you can look but not answer */
 preguntas:[
  {id:"n1a",q:["Someone says something and you don't catch it. What do you do?","Alguien te dice algo y no lo oíste bien. ¿Qué haces?"],o:[["Ask again","Pregunto otra vez"],["Answer what I think I heard","Contesto a lo que creí oír"],["Say yes and smile","Digo que sí y sonrío"]]},
  {id:"n2a",q:["“I'll call you tomorrow.” What does it mean?","«Te llamo mañana.» ¿Qué quiere decir?"],o:[["That I'll call tomorrow","Que te llamo mañana"],["That I'll call someday","Que te llamo algún día"],["That I want to leave","Que ya me quiero ir"]]},
  {id:"n3a",q:["You have to pass on an awkward message. How do you do it?","Te toca dar un recado incómodo. ¿Cómo lo das?"],o:[["Word for word","Tal cual"],["I tone it down","Le bajo dos rayitas"],["I forget it on purpose","Se me olvida a propósito"]]},
  {id:"n4a",q:["A long silence with someone you like is…","Un silencio largo con alguien que te gusta es…"],o:[["The best part","Lo mejor"],["Torture","Una tortura"],["When I take out my phone","Cuando saco el celular"]]},
  {id:"n5a",q:["What deserves to be written in pen?","¿Qué merece escribirse con pluma?"],o:[["An apology","Un perdón"],["A date","Una fecha"],["Nothing, all in pencil","Nada, todo con lápiz"]]},
  {id:"n1b",jugado:1,q:["Would you come back up to this roof?","¿Volverías a subir a esta azotea?"],o:[["Right now","Ahorita mismo"],["Some other night","Otra noche"],["No, once was enough","No, con una tuve"]]},
  {id:"n2b",jugado:1,q:["How did it go with the promises?","¿Cómo te fue con las promesas?"],o:[["Easy","Fácil"],["I barely made it","Apenas la libré"],["I never knew what I'd promised","Ni supe qué había prometido"]]},
  {id:"n3b",jugado:1,q:["After that kitchen, what did you feel like doing?","Después de esa cocina, ¿qué te dieron ganas de hacer?"],o:[["Staying for dinner","Quedarme a cenar"],["Running","Salir corriendo"],["No idea, I lost track of who said what","Ni idea, me perdí con los recados"]]},
  {id:"n4b",jugado:1,q:["Tonight's silence felt…","El silencio de esta noche se te hizo…"],o:[["Short","Corto"],["Just right","Justo"],["Endless","Eterno"]]},
  {id:"n5b",jugado:1,q:["If there were five more nights, would you come?","Si hubiera otras cinco noches, ¿vendrías?"],o:[["I'm coming","Vengo"],["Only if things change","Sólo si algo cambia"],["This is my stop","Hasta aquí llego"]]}],
 /* what the game already keeps on this device: the lines you misheard, your drawn marks and how your last night ended */
 guardado(){const s=JSON.parse(localStorage.getItem("between-two"));return s?{frases:(Array.isArray(s.fr)?s.fr:[]).filter(o=>o&&o.h&&o.t&&!o.s),trazos:s.mk||{},final:s.fin&&Array.isArray(s.fin.t)?s.fin:null}:null},
 propias(c){const e=c.estado||{},l=[],fr=(e.frases||[]).slice().sort((a,b)=>(b.f||0)-(a.f||0)),dos=o=>({forma:"dos",foto:o.f?"risa":"escucha",dos:[{lab:c.T(["I heard","Yo oí"]),t:c.T(o.h),c:"#ff5fb4"},{lab:c.T(["She said","Ella dijo"]),t:c.T(o.t),c:"#ffb24d"}],texto:c.T(["I heard {a}. She said {b}. It runs in your browser:","Yo oí {a}. Ella dijo {b}. Se juega en el navegador:"],{a:c.cita(c.T(o.h)),b:c.cita(c.T(o.t))}).replace(/([.?!…])([”»])\./g,"$1$2")});
  if(fr.length)l.push({id:"oi",n:["What I misheard","Lo que oí mal"],k:Math.min(fr.length,20),haz:i=>dos(fr[i])});
  if(e.final)l.push({id:"final",n:["How my night ended","Cómo terminó mi noche"],haz:()=>({forma:"frase",foto:"azotea",grande:c.T(e.final.t),chico:c.T(["That's how my night ended. There are 43 endings.","Así terminó mi noche. Hay 43 finales."]),texto:c.T(["My night in Between Two ended like this: {t} There are 43 endings. Which one do you get?","Mi noche en Between Two terminó así: {t} Hay 43 finales. ¿Cuál te toca?"],{t:c.cita(c.T(e.final.t))+(/[.?!…]$/.test(c.T(e.final.t))?"":".")})})});
  return l}
});
