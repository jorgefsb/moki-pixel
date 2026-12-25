"use strict";
/* Moki Jump: what the share piece needs to know. It has no questions yet: the ones in `propuestas` wait for their scene inside the game. */
Compartir.ficha({
 juego:"moki-jump",nombre:["Moki Jump","Moki Jump"],pagina:"/juegos/moki-jump/",corta:"moki.jorgesuarez.com.mx/juegos",ancla:"estrellas",
 jugar:"/juegos/moki-jump/jugar/",
 color:{fondo:"#1d1712",tinta:"#F4E8D5",segundo:"#D0C4B3",acento:"#FF6B35",tuya:"#FFA500",marca:"#F4E8D5"},
 letra:{titulo:"Outfit",texto:"Inter,sans-serif",peso:700,italica:false},
 base:"/juegos/portal/img/",
 fotos:[
  {id:"lluvia",src:"moki-lluvia.webp",x:.62,y:.5,alt:["Moki in the rain","Moki en la lluvia"]},
  {id:"atardecer",src:"mj-atardecer.webp",x:.35,y:.6,abajo:1,alt:["Sunset in a paper forest","Atardecer en el bosque de papel"]},
  {id:"grulla",src:"mj-grulla.webp",x:.45,y:.55,abajo:1,alt:["The paper crane","La grulla de papel"]},
  {id:"estrellas",src:"mj-estrellas.webp",x:.4,y:.6,abajo:1,alt:["Paper stars","Estrellas de papel"]},
  {id:"noche",src:"mj-noche.webp",x:.4,y:.6,abajo:1,alt:["The night","La noche"]}],
 frase:["A cardboard astronaut, one button and two jumps.","Un astronauta de cartón, un botón y dos saltos."],
 invita:["Tap for a short jump, hold for a high one. Free, nothing to install:","Un toque es un salto corto; si lo mantienes, llega más alto. Gratis y sin instalar nada:"],
 firma:["I was playing Moki Jump:","Jugando Moki Jump:"],
 momentos:[
  {foto:"grulla",t:["The first obstacle that moves: go under it, or jump.","El primer obstáculo que se mueve: pasas por debajo o saltas."]},
  {foto:"atardecer",t:["The world turned into paper.","El mundo se volvió papel."]},
  {foto:"estrellas",t:["Paper stars.","Estrellas de papel."]},
  {foto:"noche",t:["This night took us two tries.","Esta noche nos costó dos intentos."]}],
 arranques:[["I got as far as","Llegué hasta"],["The jump I can't get is","El salto que no me sale es"],["The trick is to","El truco es"]],
 estudio:[["Moki was first a yellow box jumping over a brown one. That took minutes.","Moki primero fue una caja amarilla que brincaba otra café. Salió en minutos."],["We tested it blind against an award-winning game and lost 3 out of 3. It lacked light and depth.","Lo medimos a ciegas contra un juego premiado y perdió 3 de 3. Le faltaba luz y profundidad."]],
 marca:{tipo:"estrella",foto:"noche",una:["star","estrella"],varias:["stars","estrellas"],donde:["in the game","en el juego"],titulo:["What people answer in the game","Lo que contesta la gente en el juego"]},
 preguntas:[],
 propuestas:[
  {id:"camino",q:["Two paths. Which one do you take?","Dos caminos. ¿Por dónde te vas?"],o:[["Up high, more pieces","Por arriba, hay más piezas"],["Down low, I want to make it","Por abajo, quiero llegar"],["Wherever I land","Por donde caiga"]],para:["Whether the upper path is worth the risk.","Si el camino de arriba vale el riesgo."]},
  {id:"caida",q:["Why did you fall?","¿Por qué te caíste?"],o:[["I jumped too late","Salté tarde"],["I held too long","Me pasé de altura"],["I didn't see it coming","Ni lo vi venir"]],para:["Many “I didn't see it” means the obstacle isn't readable.","Mucho «ni lo vi venir» es que el obstáculo no se lee."]}]
});
