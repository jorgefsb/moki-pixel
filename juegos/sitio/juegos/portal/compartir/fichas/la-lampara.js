"use strict";
/* The Lamp: playable, under construction. Texts are [English, Spanish]. The name inside the game is still being chosen: here it stays as on its page. */
Compartir.ficha({
 juego:"la-lampara",nombre:["The Lamp","La lámpara"],pagina:"/juegos/la-lampara/",corta:"moki.jorgesuarez.com.mx/juegos",ancla:"luces",
 jugar:"/juegos/la-lampara/jugar/",
 color:{fondo:"#0f1210",tinta:"#F4E8D5",segundo:"#D0C4B3",acento:"#FFB24D",tuya:"#FFB24D",marca:"#F4E8D5"},
 letra:{titulo:"Outfit",texto:"Inter,sans-serif",peso:700,italica:false},
 base:"/juegos/portal/img/",
 fotos:[
  {id:"casa",src:"la-casa.webp",x:.6,y:.6,alt:["Pizca by the lamp, with Nudo far away in the water","Pizca junto a la lámpara, con Nudo a lo lejos en el agua"]},
  {id:"paramo",src:"la-paramo.webp",x:.42,y:.5,alt:["A ray of sun reaches Pizca through Nudo's gap","Un rayo de sol llega hasta Pizca por el hueco de Nudo"]},
  {id:"lago",src:"la-lago.webp",x:.3,y:.5,alt:["Nudo in the lake at night","Nudo en el lago, de noche"]},
  {id:"pueblo",src:"la-pueblo.webp",x:.5,y:.5,alt:["Nudo shelters three little ones in the village","Nudo tapa a tres chiquitos en el pueblo"]},
  {id:"tormenta",src:"la-tormenta.webp",x:.35,y:.5,alt:["Nudo is the roof in the storm","Nudo hace de techo en la tormenta"]}],
 ia:["Made with AI. Under construction.","Hecho con IA. En construcción."],
 frase:["The lamp a giant follows home is going out.","Se apaga la lámpara con la que un gigante encuentra su casa."],
 invita:["A giant is losing the light that leads him home, and Pizca, who barely reaches his ankle, sets off to find him another. About six minutes, in your browser, still under construction:","Un gigante se queda sin la luz que lo lleva a su casa, y Pizca, que le llega al tobillo, sale a buscarle otra. Dura unos seis minutos, se juega en el navegador y sigue en construcción:"],
 firma:["I was playing The Lamp:","Jugando La lámpara:"],
 momentos:[
  {foto:"paramo",t:["His body blocks. The gap lets things through.","Su cuerpo tapa. Su hueco deja pasar."]},
  {foto:"tormenta",t:["When it rains, the giant is the roof.","Cuando llueve, el gigante es el techo."]}],
 arranques:[["It made me think of","Me hizo pensar en"],["The place I got stuck was","Me atoré en"],["If it rained on us, I'd","Si nos agarrara la lluvia, yo"]],
 estudio:[["Find the characters first.","Primero se buscan los personajes."],["In the storm test, a bot that never looked won 99 out of 100 nights. Now you have to read the wind.","En la prueba de la tormenta, un robot que no miraba ganaba 99 de cada 100 noches. Ahora hay que leer el viento."],["Everything working doesn't mean it looks the way we dreamed it.","Que todo funcione no quiere decir que ya se vea como lo soñamos."]],
 marca:{tipo:"estrella",foto:"casa",una:["light","luz"],varias:["lights","luces"],donde:["by the lamp","junto a la lámpara"],titulo:["Leave a light by the lamp","Deja una luz junto a la lámpara"]},
 /* same keys and same order as voces.json */
 preguntas:[
  {id:"lluvia",q:["You're walking with someone small and it starts to rain. What do you do?","Vas con alguien chiquito y empieza a llover. ¿Qué haces?"],o:[["I cover them and get wet","Lo tapo y me mojo yo"],["We run together","Corremos juntos"],["We play in the rain","Jugamos en la lluvia"]]},
  {id:"oscuras",q:["When your light goes out, who do you look for?","Cuando se te apaga la luz, ¿a quién buscas?"],o:[["Someone in my family","A alguien de mi familia"],["A friend","A un amigo o amiga"],["Nobody. I wait it out","A nadie. Espero a que pase"]]},
  {id:"cansancio",q:["Someone who has always looked after you is tired today. What do you do?","Quien siempre te ha cuidado hoy anda cansado. ¿Qué haces?"],o:[["I help without asking","Le ayudo sin preguntar"],["I ask what they need","Le pregunto qué necesita"],["I wait for them to ask","Espero a que me lo pida"]]}]
});
