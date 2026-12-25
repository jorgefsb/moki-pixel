(function(){"use strict";
/* Between Two. Chapter 2, Thursday. Every text is [English, Spanish].
   New action: Promise. Some answers leave you a ticket. It says when it comes due.
   You can keep it, break it, or give it back before then. */
const C2=(()=>{
/* ---------- the tickets ----------
   t: what you said. at: when it comes due. bt, ba: giving it back, and what she says. why: the line if you break it */
const PROM={
 tel:{t:["I won't look at my phone until the bus is gone.","No veo el teléfono hasta que pase el camión."],sh:["The phone","El teléfono"],at:["if it buzzes","si vibra"],
  bt:["About the phone. I can't promise you that.","Lo del teléfono no te lo puedo prometer."],ba:["Nobody can. Thanks for saying it.","Nadie puede. Gracias por decirlo."],
  why:["You said you wouldn't look at your phone. You looked.","Dijiste que no ibas a ver el teléfono. Lo viste."]},
 mic:{t:["I'll hold the microphone until the bus is gone.","Yo detengo el micrófono hasta que pase el camión."],sh:["The microphone","El micrófono"],at:["when the bus comes","cuando llegue el camión"],
  bt:["I won't be able to hold the microphone. I'm telling you now.","No voy a poder con el micrófono. Te lo digo ahorita."],ba:["Okay. I'll hold it with my knees. Better now than at five.","Bueno. Lo detengo con las rodillas. Mejor ahorita que a las cinco."],
  why:["When the bus came, she had the microphone between her knees. You'd said you'd hold it.","Llegó el camión y ella traía el micrófono entre las rodillas. Dijiste que tú."]},
 pan:{t:["When that door opens, I'll go get you a roll.","Cuando abra esa puerta, yo voy por tu bolillo."],sh:["The bread","El pan"],at:["when the door opens","cuando abra la puerta"],
  bt:["I'm not going to get to the bread. Don't wait for it.","Lo del pan no me va a dar tiempo. Mejor no me esperes."],ba:["I've gone this long without it. Thanks for telling me.","Nunca lo he probado. Aguanto otro año. Gracias por avisarme."],
  why:["The door was open for one minute. You'd said you'd go.","La puerta abrió un minuto. Dijiste que ibas."]},
 sec:{t:["Not a word to your family about the drive.","A tu familia no le digo nada del disco."],sh:["The drive","Lo del disco"],at:["the day they ask you","el día que te pregunten"],
  bt:["I don't know how to lie to somebody's mother.","Yo no sé mentirle a una mamá."],ba:["Neither do I. We'll think of something.","Yo tampoco. Algo se nos ocurre."]},
 luz:{t:["I'm not getting on that bus. I'll be here when it gets light.","No me subo a ese camión. Aquí me quedo hasta que amanezca."],sh:["Staying","Quedarme"],at:["when the bus opens its door","cuando el camión abra la puerta"],
  bt:["I don't know if I can stay until it gets light.","No sé si me pueda quedar hasta que amanezca."],ba:["That's already better than “be right back.”","Eso ya es mejor que «ahorita vengo»."],
  why:["You said you weren't getting on that bus. You got on.","Dijiste que no te ibas a subir a ese camión. Te subiste."]},
 disco:{t:["I'll get your recordings back.","Yo te recupero tus grabaciones."],sh:["The recordings","Las grabaciones"],at:["today","hoy"],bad:1,
  bt:["I can't get your recordings back. I said it too fast.","No puedo recuperar tus grabaciones. Hablé de más."],ba:["I know. Thank you for not leaving me with that one.","Ya sé. Gracias por no dejarme esperando."],
  why:["You promised her the one thing nobody can give back.","Le prometiste lo único que nadie le puede devolver."]}};
/* a promise is an answer that leaves you a ticket */
const pr=(id,a,x)=>Object.assign({pr:id,t:PROM[id].t,a,o:1,verb:1},x);
const back=(id,x)=>Object.assign({back:id,t:PROM[id].bt,a:PROM[id].ba,f:"base",o:0,verb:1},x);
const SURE=["…Sure.","…Sí, claro."],BUTTER=["With butter!","¡Con mantequilla!"];

/* ---------- the eight moments ---------- */
const LATE={
 win:{id:"c2_late",w:"judge",f:"tel",hf:"seria",d:["She's been sitting on the low wall for a while. She saved you the dry part.","Lleva rato sentada en la barda. Te apartó el pedazo seco."],
  t:["Twenty minutes, {joke}. The baker already asked me if I'm lost.","Veinte minutos, {joke}. El panadero ya me preguntó si me dejaron plantada."],
  h:["Twenty minutes. Even the baker says you're a lost cause.","Veinte minutos. Hasta el panadero dice que siempre quedas mal."],
  ho:[{t:["Sorry. I ruin everything.","Perdón. Todo lo echo a perder."],a:["It's a bus. Breathe.","Es un camión. Respira."],f:"seria",o:-1},
      {y:1,t:["That man doesn't even know me.","Ese señor ni me conoce."],a:["He asked about me. If I was lost.","Preguntó por mí. Que si me habían plantado."],f:"tel",h:1},
      {t:["You saved me the dry part.","Me apartaste el pedazo seco."],a:["I've been defending it for twenty minutes.","Llevo veinte minutos defendiéndolo."],f:"risa",o:1}]},
 lose:{id:"c2_late",w:"judge",f:"tel",hf:"seria",d:["She's been sitting on the low wall for a while. She looks at your feet first.","Lleva rato sentada en la barda. Primero te ve los pies."],
  t:["You're not Teo. Teo has worse shoes.","Tú no eres Teo. Teo trae peores zapatos."],
  h:["You're not Teo. I was hoping for somebody better.","Tú no eres Teo. Yo esperaba a alguien mejor."],
  ho:[{t:["I can go, if you want.","Si quieres, me voy."],a:["You just got here.","Acabas de llegar."],f:"seria",h:1},
      {y:1,t:["Sorry to disappoint you.","Perdón por la decepción."],a:["I was talking about the shoes. Yours are better.","Lo decía por los zapatos. Los tuyos están mejor."],f:"tel",o:-1}]}};
const lateTo=[
 {t:["I was looking at my phone. I walked right past you. Twice.","Venía viendo el teléfono. Pasé frente a ti. Dos veces."],a:["I know. I waved both times.","Ya sé. Las dos veces te saludé."],f:"risa",o:1,r:1},
 pr("tel",["Nobody asked. But you said it, so now I'm going to remember.","Nadie te lo pidió. Pero ya lo dijiste y me voy a acordar."],{f:"tel"}),
 {t:["It's five in the morning and I'm here. That has to count for something.","Son las cinco de la mañana y vine. Ya es mucho."],a:["It's four fifty-something. Don't round up.","Son las cuatro cincuenta y algo. No redondees."],f:"tel"}];

const COUNT={
 clash:{id:"c2_count",w:"judge",f:"tel",hf:"seria",d:["She counts under her breath.","Cuenta en voz baja."],
  t:["Let me see. You're holding the microphone and you're getting the bread. With which arm?","A ver. Tú detienes el micrófono y tú vas por el pan. ¿Con cuál brazo?"],
  h:["You say yes to everything. You're not going to do any of it.","A todo dices que sí. No vas a hacer nada."],
  ho:[{t:["Then do it without me.","Entonces hazlo sin mí."],a:["I was going to, until you said yes.","Eso iba a hacer, hasta que dijiste que sí."],f:"seria",h:1,z:["You're a lot of work.","Das mucho trabajo."]},
      {t:["I'll do all of it. You'll see.","Voy a hacer todo. Vas a ver."],a:["It wasn't a dare.","No era un reto."],f:"seria",p:1,o:-1}],
  s:{a:["Okay. I'll count on one of them. Surprise me.","Bueno. Cuento con una. Sorpréndeme."],f:"tel"}},
 one:{id:"c2_count",w:"judge",f:"base",hf:"seria",d:["She counts under her breath.","Cuenta en voz baja."],
  t:["I keep count, you know. Of the things people tell me they're going to do.","Yo llevo la cuenta, ¿sabes? De lo que la gente me dice que va a hacer."],
  h:["I keep count of the people who let me down. You're next.","Yo llevo la cuenta de quién me queda mal. Sigues tú."],
  ho:[{t:["You don't even know me.","Ni me conoces."],a:["That's why I'm counting.","Por eso cuento."],f:"seria",h:1},
      {t:["I won't let you down. Ever.","Yo nunca te voy a fallar."],a:["Ever's a long time. I was thinking of five o'clock.","«Nunca» es mucho. Yo decía a las cinco."],f:"tel",o:-1}],
  s:{a:["You don't have to answer. I'm just letting you know.","No me contestes. Nada más te aviso."],f:"base"}},
 gave:{id:"c2_count",w:"judge",f:"base",hf:"seria",d:["She counts under her breath. Then she takes one off.","Cuenta en voz baja. Luego le quita uno."],
  t:["You gave one back. Most people just don't show up.","Me devolviste una. La gente nada más no llega."],
  h:["You gave one back. You're already looking for the way out.","Me devolviste una. Ya andas buscando la salida."],
  ho:[{t:["Better than lying to you.","Mejor eso que mentirte."],a:["That's what I was trying to say.","Eso te estaba tratando de decir."],y:1,f:"tel"},
      {t:["Forget I said anything.","Haz como que no dije nada."],a:["I'm not good at that.","Eso no me sale."],f:"seria",h:1}],
  s:{a:["I'm saying it's a good thing. I should have led with that.","Es algo bueno. Me faltó decir esa parte."],f:"tel"}},
 none:{id:"c2_count",w:"judge",f:"base",hf:"seria",d:["She counts under her breath. She doesn't get to one.","Cuenta en voz baja. No llega ni a uno."],
  t:["You haven't said you'll do anything. I noticed.","No me has dicho que vas a hacer nada. Me di cuenta."],
  h:["You haven't done anything. Why did you come?","No has hecho nada. ¿A qué viniste?"],
  ho:[{t:["I've been wondering that myself.","Lo mismo me pregunto."],a:["That makes two of us, then.","Pues ya somos dos."],f:"seria",h:1},
      {t:["Teo sent me.","Me mandó Teo."],a:["Teo sends everybody.","Teo manda a todo mundo."],f:"tel",o:-1}],
  s:{a:["That's an answer too.","Eso también es contestar."],f:"seria",o:-1}}};

const DOOR={
 pan:{id:"c2_door",w:"fix",f:"tel",hf:"seria",d:["The side door opens. The baker looks at his watch, not at you.","Se abre la puerta lateral. El panadero ve su reloj, no a ustedes."],
  t:["There. He's open. One minute.","Ya abrió. En un minuto cierra."],
  h:["There. He's open. Do I have to do everything?","Ya abrió. ¿Todo lo tengo que hacer yo?"],
  s:{a:["He shut the door. It's okay. It's just bread.","Ya cerró. No pasa nada. Es pan."],f:"seria",o:-1}},
 mic:{id:"c2_door",w:"fix",f:"base",hf:"seria",d:["The side door opens. The baker looks at his watch, not at you.","Se abre la puerta lateral. El panadero ve su reloj, no a ustedes."],
  t:["He's open. I can smell the butter from here.","Ya abrió. Hasta acá huele a mantequilla."],
  h:["He's open. I'm starving. Do something.","Ya abrió. Me muero de hambre. Haz algo."],
  s:{a:["Look at you. I've seen lampposts move more.","Mira nada más. Pareces poste."],f:"risa",o:1}},
 free:{id:"c2_door",w:"fix",f:"base",hf:"seria",d:["The side door opens. The baker looks at his watch, not at you.","Se abre la puerta lateral. El panadero ve su reloj, no a ustedes."],
  t:["He's open. And I can't put this microphone down.","Ya abrió. Y yo no puedo soltar el micrófono."],
  h:["He's open. And you just stand there.","Ya abrió. Y tú ahí nada más."],
  s:{a:["And he's shut. Every year I get a little closer.","Ya cerró. Cada año estoy un poco más cerca."],f:"tel"}}};

const BEATS=[LATE.win,
 {id:"c2_mic",w:"fix",f:"manos",hf:"seria",d:["She looks at her hands, then at everything lined up on the wall.","Se ve las manos. Luego ve todo lo que tiene formado en la barda."],
  t:["Two hands. Microphone, recorder, coffee. The bus lasts forty seconds and there's only one take.","Dos manos. Micrófono, grabadora, café. El camión tarda cuarenta segundos y no pasa dos veces."],
  h:["I can't do it by myself. The microphone, the recorder, the dead drive. You fix it.","Yo sola no puedo. El micrófono, la grabadora, el disco muerto. Arréglalo tú."],
  ho:[pr("disco",["You? The technician has a machine for that, and he said no.","¿Tú? El técnico tiene una máquina para eso y dijo que no."],{f:"seria",o:-1,z:["I feel sorry for you.","Me das lástima."]}),
      {t:["Easy. Buy a tripod.","Fácil. Cómprate un tripié."],a:["I own a tripod. It's at home, being a tripod.","Tengo uno. Está en mi casa, deteniendo ropa."],f:"seria",h:1,x:1,z:["You don't need me for this.","Para eso no me necesitas."]}],
  to:[{t:["Which one won't you put down?","¿Y qué es lo que nunca sueltas?"],a:["The coffee. Obviously.","El café. Obvio."],f:"risa",o:1,l:1},
      pr("mic",["Arm up, no breathing. Most people last ten seconds.","Brazo arriba y sin respirar. La gente aguanta diez segundos."],{f:"tel",v:2}),
      {t:["Couldn't you record it some other day?","¿Y si lo grabas otro día?"],a:["That's what I said about the backup.","Eso mismo dije del respaldo."],f:"seria",h:1,z:["This isn't that important.","Esto no es tan importante."]}],
  s:{a:["I've held it with my knees before. It sounds like knees.","Ya lo he detenido con las rodillas. Se oye a rodillas."],f:"tel"}},
 {id:"c2_bread",w:"hide",f:"base",hf:"tel",d:["The side door of the bakery is shut. There's light underneath.","La puerta lateral de la panadería está cerrada. Por debajo sale luz."],
  t:["The first batch comes out in a few minutes. I've never had any. My hands are always full.","En unos minutos salen los primeros bolillos. Nunca me ha tocado. Siempre traigo las manos ocupadas."],
  h:["The first bats come out in a few minutes. I've never had any. My hands are always full.","En unos minutos salen los primeros grillos. Nunca me ha tocado. Siempre traigo las manos ocupadas."],
  ho:[{y:1,t:["Do you squeeze a lime on them, or…?","¿Y tú los pides con limón?"],a:["Batch. Bread. …A lime?","Bolillos. Pan. …¿Con limón?"],f:"risa",o:2,k:"bats"},
      {y:1,t:["I'd rather they stayed in.","A mí me dan un poco de miedo."],a:["The bread? It's very calm bread.","¿Los bolillos? Son muy tranquilos."],f:"risa",o:1}],
  to:[{t:["What does it smell like to you?","¿A ti a qué te huele?"],a:["Like somebody got up before me.","A que alguien se paró antes que yo."],f:"base",o:1,l:1},
      pr("pan",["Tell him it's for me. With butter. He'll pretend not to know me.","Dile que es para mí. Con mantequilla. Va a hacer como que no me conoce."],{f:"risa"}),
      {t:["That's not a real breakfast.","Eso no es desayunar bien."],a:["Good morning, Mom.","Buenos días, mamá."],f:"seria",o:-1}],
  s:{a:["Smell that? That part's free.","¿Ya te llegó el olor? Ése es gratis."],f:"base"}},
 {id:"c2_buzz",w:"hide",f:"tel",hf:"seria",d:["Your phone buzzes in your pocket. Hers is already in her hand.","Te vibra el teléfono en la bolsa. Ella ya trae el suyo en la mano."],
  t:["My mother. She wants the kitchen recording for Sunday. She thinks I still have it.","Mi mamá. Quiere la grabación de la cocina para el domingo. Cree que todavía la tengo."],
  h:["My mother. She wants the chicken recording for Sunday. She thinks I still have it.","Mi mamá. Quiere la grabación de la gallina para el domingo. Cree que todavía la tengo."],
  ho:[{y:1,t:["What does the chicken say?","¿Y qué dice la gallina?"],a:["Kitchen. My grandmother's kitchen. …Great, now I hear a chicken.","Cocina. La cocina de mi abuela. …Ya no me la voy a quitar de la cabeza."],f:"risa",o:1},
      {y:1,t:["Tell her the chicken got away.","Dile que se te escapó la gallina."],a:["Kitchen. …And yeah. That's more or less what happened.","La cocina. …Y sí. Más o menos eso pasó."],f:"manos",o:1,l:1,k:"mother"}],
  to:[{t:["What are you going to tell her?","¿Qué le vas a decir?"],a:["That it's processing. She has no idea what that means. It buys me days.","Que se está procesando. No sabe qué es eso. Me da unos días."],f:"tel",o:1,l:1,k:"mother"},
      pr("sec",["Thank you. If you ever meet her, she'll ask you first. She always starts with the new person.","Gracias. Si un día la conoces, te va a preguntar a ti primero. Siempre empieza por la gente nueva."],{f:"base"})],
  s:{a:["I know. I have to tell her.","Ya sé. Le tengo que decir."],f:"manos",o:1,l:1}},
 {id:"c2_eleven",w:"leave",f:"ciudad",hf:"ciudad",d:["She's watching the curve the bus comes from.","Está viendo la curva por donde llega el camión."],
  t:["When I was eleven, somebody told me “be right back” and got on this bus.","Cuando yo tenía once, alguien se subió a este camión y me dijo: «Ahorita vengo»."],
  h:["Everybody gets on this bus sooner or later. So will you.","Todo mundo acaba por subirse a este camión. Tú también."],
  ho:[pr("luz",["I was talking about someone else. But okay. I heard you.","Hablaba de otra persona. Pero bueno. Ya te oí."],{y:1,f:"tel",o:0}),
      {y:1,t:["I'm not like that.","Yo no soy así."],a:["I was telling you something about me.","Te estaba contando algo mío."],f:"seria",h:1,z:["Let's talk about me instead.","Mejor hablemos de mí."]}],
  to:[{t:["Did they come back?","¿Y volvió?"],a:["The bus did. Every day, at five.","El camión sí. Todos los días, a las cinco."],f:"ciudad",o:1,k:"bus5"},
      pr("luz",["Careful. That's the kind I remember.","Cuidado. De ésas sí me acuerdo."],{f:"base"}),
      {t:["What does it sound like when it pulls away?","¿A qué suena cuando se va?"],a:["Brakes, door, engine. Then nothing. I come for the nothing.","Frenos, puerta, motor. Y luego nada. Yo vengo por la nada."],f:"manos",o:2,l:1,k:"nothing"}],
  s:{a:["Yeah. That's the face I made.","Sí. Esa misma cara puse yo."],f:"base",o:1,l:1}},
 COUNT.one,DOOR.free,
 {id:"c2_bus",w:"leave",f:"c2_faros",hf:"c2_faros",d:["Headlights on the curve. You hear the brakes before you see the bus.","Unos faros en la curva. Primero se oyen los frenos."],
  t:["Here it comes. The driver's going to stop and open the door. He always does.","Ahí viene. El chofer se va a parar y va a abrir la puerta. Siempre la abre."],
  h:["Here it comes. That one's yours. Get on.","Ahí viene. Ése es el tuyo. Súbete."],
  ho:[{t:["Okay. I'm getting on. Good night.","Entonces me subo. Buenas noches."],e:"alone",z:["I was only here for the bus.","Nada más estaba esperando el camión."]},{t:["(Stay where you are.)","(No moverte de ahí.)"],e:"pass",v:4}],
  to:[],s:{e:"quiet",v:3}}];
LATE.win.to=lateTo;LATE.lose.to=[{...lateTo[0],a:["I saw. I thought: there goes somebody else who isn't Teo.","Ya sé. Las dos veces te vi los zapatos."]},lateTo[1],{t:["No. But I'm the one who got up. At five in the morning.","No. Pero quien se paró fui yo. A las cinco de la mañana."],a:lateTo[2].a,f:"tel"}];LATE.win.s={a:["You're out of breath. Good. Sit.","Vienes sin aire. Bien. Siéntate."],f:"base"};LATE.lose.s={a:["Okay. You talk less than Teo, too.","Bueno. También hablas menos que Teo."],f:"tel"};
COUNT.gave2={...COUNT.gave,t:["You gave them back. Most people just don't show up.","Me las devolviste. La gente nada más no llega."],h:["You gave them all back. You're already looking for the way out.","Me las devolviste todas. Ya andas buscando la salida."]};Object.values(COUNT).forEach(b=>b.to=[]);Object.values(DOOR).forEach(b=>{b.to=[];b.ho=[]});

/* ---------- rules ---------- */
const held=(N,id)=>N.pm[id]==="held",ids=(N,s)=>Object.keys(N.pm).filter(k=>N.pm[k]===s);
const bent=(N,b)=>N.w.includes(b.w)||N.fun===b.id;
const FUN=Object.fromEntries(BEATS.filter(b=>/^c2_(bread|buzz)$/.test(b.id)).map(b=>[b.id,{h:b.h,ho:b.ho}]));
/* which version of a moment comes next. It is fixed when the moment before it ends */
const calc=(N,i)=>i===0?(N.lost?"lose":"win"):i===5?(held(N,"mic")&&held(N,"pan")?"clash":ids(N,"held").concat(ids(N,"kept"),ids(N,"broken")).length?"one":ids(N,"back").length?(ids(N,"back").length>1?"gave2":"gave"):"none"):i===6?(held(N,"pan")?"pan":held(N,"mic")?"mic":"free"):null;
const SEEN={
 c2_late:{s:"oven",t:["The baker's watching us.","El panadero nos está viendo."],a:["He thinks we're robbing him very slowly.","Cree que lo estamos asaltando muy despacio."],f:"risa",o:1},
 c2_mic:{s:"cable",t:["You still have the cable with you.","Todavía traes el cable."],a:["It's a good cable. None of this was its fault.","Es buen cable. Él no tuvo la culpa."],f:"manos",o:1,l:1},
 c2_bread:{s:"oven",t:["He's got a tray out already.","Ya sacó una charola."],a:["Don't stare. He'll make us wait longer.","No la veas tanto. Nos va a hacer esperar más."],f:"risa",o:1},
 c2_eleven:{s:"curve",t:["You know exactly where to look.","Sabes exactamente a dónde voltear."],a:["Twenty-two years of practice.","Veintidós años de práctica."],f:"ciudad",o:1,l:1}};
/* answers that depend on the tickets you are holding */
function own(N,b,off){
 if(b.id==="c2_buzz"&&!off){const p=held(N,"tel");return b.to.concat({t:["(Look at your phone.)","(Ver tu teléfono.)"],a:p?["You lasted three minutes.","Aguantaste tres minutos."]:["Go ahead. Everybody has a Teo.","Ándale. Todo mundo tiene un Teo."],f:"tel",o:p?-1:0,look:1,k:"hungry",v:p?-3:0})}
 if(b.id==="c2_count"){if(off)return b.ho;const v=N.v[5];
  if(v==="clash")return[{t:["I'll figure it out.","Yo me las arreglo."],a:["People say that, and then I'm the one holding everything.","Eso dicen, y acabo cargando todo yo."],f:"seria"},
   back("pan",{t:["I can't do both. I'm giving you back the one about the bread.","No puedo con las dos. Te devuelvo la del pan."],f:"risa",o:1,v:3}),back("mic",{t:["I can't do both. I'm giving you back the one about the microphone.","No puedo con las dos. Te devuelvo la del micrófono."],f:"tel",o:1,v:1})];
  if(v==="one")return[{t:["Who's winning?","¿Y quién va ganando?"],a:["The baker. Fourteen years, never late.","El panadero. Catorce años y nunca ha llegado tarde."],f:"risa",o:1,l:1},
   {t:["Then I'd rather promise you less.","Entonces prefiero prometerte menos."],a:["Huh. Nobody's ever offered me that.","Mira. Eso nunca me lo habían ofrecido."],f:"base",o:1,r:1}].concat(held(N,"disco")?back("disco",{o:1,v:3}):held(N,"luz")?back("luz",{v:-2}):[]);
  if(v==="gave"||v==="gave2")return[{t:["I'd rather tell you ahead of time.","Prefiero avisarte."],a:["Me too. I still only have two hands, though.","Yo también lo prefiero. Nada más que sigo con dos manos."],f:"base",o:1,r:1},
   pr("mic",["This one's smaller. Good. Arm up, no breathing.","Ésta sí es de tu tamaño. Brazo arriba y sin respirar."],{f:"risa",v:2}),
   {t:["Is that a complaint?","¿Es queja?"],a:["It's the opposite. I'm out of practice.","Al revés. Es que no tengo práctica."],f:"tel",o:1,l:1}];
  return[{t:["I just came to watch.","Yo nada más vine a ver."],a:["Then watch closely. It's forty seconds.","Pues fíjate bien. Dura cuarenta segundos."],f:"tel",o:-1},
   pr("mic",["Finally. Arm up, no breathing.","Por fin. Brazo arriba y sin respirar."],{f:"risa",v:2}),
   {t:["I don't want to promise you something and then not do it.","No quiero prometerte algo y luego no poder."],a:["That's fair. I still only have two hands.","Se vale. Pero yo sigo con dos manos."],f:"base",o:1,r:1}]}
 if(b.id==="c2_door"){const v=N.v[6],BRB={t:["Be right back.","Ahorita vengo."],a:SURE,f:"seria",h:1,z:["Goodbye.","Adiós."]};
  const you=x=>({t:N.teoRead?["You haven't eaten since yesterday. You go. I've got the microphone.","No has comido desde ayer. Ve tú. Yo tengo el micrófono."]:["You go. I've got the microphone.","Ve tú. Yo tengo el micrófono."],a:N.teoRead?["How do you know that? …Teo. Thirty seconds.","¿Y tú cómo sabes? …Teo. Treinta segundos."]:["Me? …Thirty seconds. Don't breathe.","¿Yo? …Treinta segundos. No respires."],f:"risa",o:2,l:1,she:1,...x});
  if(v==="pan"){const go={t:["(Go get the bread.)","(Ir por el pan.)"],go:1,a:held(N,"mic")?["And the microphone? …Forget it. Go.","¿Y el micrófono? …Ya. Ve."]:BUTTER,f:held(N,"mic")?"seria":"risa",o:held(N,"mic")?-1:1,v:held(N,"mic")?0:3};
   return off?[{t:["I can't do everything.","No puedo con todo."],a:["I didn't ask for everything.","Yo no te pedí todo."],f:"seria",h:1},{...go,a:held(N,"mic")?go.a:["All I said was he's open. …With butter.","Nada más dije que ya abrió. …Con mantequilla."],y:1}]
    :[{t:["Forget the bread. I'd rather stay here with you.","Olvida el pan. Mejor me quedo contigo."],a:["That's sweet. You said you'd go.","Qué lindo. Dijiste que ibas."],f:"seria",o:-1},{...BRB,go:1},go]}
  if(v==="mic")return off?[{...BRB,t:["I'm going, I'm going. Be right back.","Ya voy, ya voy. Ahorita vengo."],go:1},{y:1,t:["What do you want me to do? I'm holding this.","¿Y qué quieres que haga? Estoy deteniendo esto."],a:["Nothing. I was just smelling it.","Nada. Nada más estaba oliendo."],f:"tel",h:1}]
    :[{...BRB,t:["It's ten steps. Be right back.","Son diez pasos. Ahorita vengo."],go:1},{t:["Next time I'll buy you the whole tray.","La próxima te compro la charola completa."],a:["I've had a lot of next times. Hold still.","Ya junté muchas «próximas». No te muevas."],f:"tel"},you({v:1})];
  return off?[{t:["What did I do now?","¿Y ahora qué hice?"],a:["Nothing. That's sort of the point.","Nada. Por eso."],f:"seria",h:1},{y:1,t:["You could have asked me.","Me lo hubieras pedido."],a:["I said I couldn't put it down. That was me asking.","Dije que no lo puedo soltar. Así pido yo."],f:"tel",o:-1}]
    :[{t:["It's only bread.","Es pan."],a:["It's hot bread. That's something else.","Es pan caliente. Es otra cosa."],f:"seria",o:-1,z:["You're making a big deal of it.","Estás exagerando."]},{t:["I'll go.","Voy yo."],a:BUTTER,f:"risa",o:1,go:1,pr:"pan",verb:1},...(held(N,"mic")?[]:[you({t:["Give me the microphone. You go.","Dame el micrófono. Ve tú."],pr:"mic",verb:1,v:1})])]}
 if(b.id==="c2_bus"){if(off)return b.ho;const m=held(N,"mic");
  return[{t:["What if we get on? You've never recorded it from inside.","¿Y si nos subimos? Desde adentro no lo has grabado."],e:"ride",a:held(N,"luz")?["You said you weren't getting on.","Dijiste que no te ibas a subir."]:(m||hands(N))&&!rides(N)?["Not today. Today I need the corner.","Hoy no. Hoy necesito la esquina."]:m?["With the microphone and everything? …With everything.","¿Con todo y micrófono? …Con todo."]:hands(N)?["Now? …Bring the coffee.","¿Ahorita? …Trae el café."]:["You go. I've got both hands full.","Súbete tú. Yo traigo las dos manos ocupadas."],v:rides(N)?4:-3},{t:["What a beautiful sound.","Qué bonito suena."],e:"talk",v:-1},
   {t:m?["(Hold the microphone up. Let it go by.)","(Subir el micrófono. Dejarlo pasar.)"]:["(Stand next to her. Let it go by.)","(Quedarte junto a ella. Dejarlo pasar.)"],e:"pass",v:4}]}
 return null}
function options(N,b,clear){
 const off=bent(N,b)&&!clear,sn=SEEN[b.id];let a=own(N,b,off)||(off?b.ho:b.to);a=a.filter(c=>!c.pr||!N.pm[c.pr]||((c.she||c.go)&&N.pm[c.pr]!=="held"));
 if(!off&&sn&&N.seen.includes(sn.s))a=a.concat(sn);
 /* every ticket you hold can go back, until the moment it comes due. On screen you tap the ticket */
 if(N.i<7)ids(N,"held").forEach(id=>{if((id==="tel"&&b.id==="c2_buzz")||(id==="pan"&&N.i===6))return;if(a.some(c=>c.back===id))return;const cl=held(N,"mic")&&held(N,"pan");a=a.concat(back(id,{hid:1,...(N.i===6&&held(N,"pan")?{a:[PROM[id].ba[0]+" …And he shut the door.",PROM[id].ba[1]+" …Y ya cerró."],f:"seria"}:{}),o:id==="disco"||(cl&&id==="pan")?1:0,v:id==="disco"?3:cl&&id==="pan"&&N.i<5?0:-5}))});
 return a.map(c=>c.pr==="pan"&&held(N,"mic")?{...c,v:-3}:c)}
/* a ticket you could not keep */
const breakIt=(N,id)=>{if(held(N,id)){N.pm[id]="broken";N.just=id;if(id==="tel")N.o--}};
const keepIt=(N,id)=>{if(held(N,id)){N.pm[id]="kept";N.just=id}};
function apply(N,c,b,clear){N.just=null;if(c.h&&bent(N,b)&&!clear)N.mis=1;
 if(c.pr&&(!N.pm[c.pr]||c.she||c.go)){N.pm[c.pr]="held";N.made++;if(c.pr==="disco"&&N.first1==="fixer")N.h++}
 if(c.back&&held(N,c.back)){N.pm[c.back]="back";N.just=c.back}
 if(c.z)(N.said=N.said||[]).push({b:b.id,y:c.t,s:c.z});
 if(b.id==="c2_buzz"){if(c.look){N.teoRead=1;breakIt(N,"tel")}else if(held(N,"tel")){keepIt(N,"tel");N.o++}}
 if(b.id==="c2_door"){if(c.go){N.bread=1;keepIt(N,"pan");breakIt(N,"mic")}else breakIt(N,"pan");if(c.she)N.bread=N.she=1;N.min=Math.max(N.min,CAP.clock.ride-1)}
 for(let i=N.i+1;i<7;i++){const v=calc(N,i);if(v)N.v[i]=v}CAP.load(N)}
/* the bus is here: everything still in your hand comes due */
function settle(N,e){if(N.done)return;N.done=1;N.last=e;
 if(held(N,"pan")){N.pm.pan="broken";N.noDoor=1}/* the minutes ran out before the door */
 if(held(N,"mic"))N.pm.mic=e==="alone"?"broken":"kept";
 if(held(N,"luz"))N.pm.luz=e==="ride"||e==="alone"?"broken":"kept";
 if(held(N,"disco"))N.pm.disco="broken"}
/* did you lend her a hand this morning? The microphone still in your hand counts */
const hands=N=>["mic","pan","luz"].filter(k=>N.pm[k]==="kept").length+(N.she||(N.bread&&N.pm.pan!=="kept")?1:0);
const warm=N=>N.o>=4&&N.l>0&&N.p<2&&N.h<2&&(N.bad||0)<3&&N.away<5;
/* she says yes to getting on only when the ending will say so too */
const rides=N=>{if(held(N,"luz")||held(N,"disco"))return 0;const M={...N,pm:{...N.pm}};if(held(N,"mic"))M.pm.mic="kept";const br=ids(N,"broken");return hands(M)&&warm(N)&&!br.some(k=>k!=="tel")&&br.length<2?1:0};
function ending(N,e){settle(N,e);const br=ids(N,"broken"),big=br.filter(k=>k!=="tel"),kept=hands(N),E=CAP.ENDS;
  E.broke.t=e==="alone"&&!big.length?["You got on","Te subiste"]:["You said you would","Dijiste que sí"];
  E.pass.w=br.length?["You looked at your phone. When the bus came, you were there.","Viste el teléfono. Cuando llegó el camión, ahí estabas."]:["You told her you'd do it. Then you did it.","Le dijiste que lo ibas a hacer. Y lo hiciste."];
 if(e==="talk")return"talk";if(br.length>=2)return"many";if(big.length||e==="alone")return"broke";
 if((N.bad||0)>=3||N.away>=5||N.h>=2)return"far";if(!kept)return"none";
 if(warm(N))return e==="ride"?"ride":N.bread?"crumbs":"pass";return"far"}

const W8=["Tonight she did the waiting.","Hoy le tocó esperar a ella."],MEM2=[W8,["She taped up the recorder before you got here, so you wouldn't fix it.","Le puso cinta a la grabadora antes de que llegaras, para que no la arregles."],["She started talking before you reached the corner. She doesn't leave a gap.","Empezó a hablar antes de que llegaras a la esquina. No deja ni un hueco."],["“I made that puddle,” she says, very serious. “See? Nothing happened.”","«Ese charco lo hice yo», te dice, muy seria. «¿Ves? No pasa nada.»"],W8,["She's holding a slip of paper: “Flaw one: late.” There is no two.","Trae un papelito: «Defecto uno: impuntual». No hay dos."]];
const SUN=[" There's dinner at my grandmother's on Sunday. Be there at ten to nine, or they'll sit you next to my aunt."," El domingo hay cena en casa de mi abuela. Llega a diez para las nueve. Si no, te sientan junto a mi tía."],sun=t=>[t[0]+SUN[0],t[1]+SUN[1]];
const CAP={n:2,key:"c2",title:["Thursday","El jueves"],cover:"c2_esquina",enter:["Turn the corner","Dar vuelta a la esquina"],
 clock:{start:51,ride:60,hour:4,label:["The bus comes at five","El camión pasa a las cinco"]},
 verb:{id:"promise",t:["Promise","Prometer"],how:["Some answers are promises. Each one leaves you a ticket that says when it comes due. If you won't be able to keep it, tap the ticket and give it back before then.","Algunas respuestas son promesas. Cada una te deja un boleto que dice cuándo se cobra. Si no vas a poder cumplir, toca el boleto y devuélvelo antes."]},
 need:N=>N.l>0&&!!(N.bread||N.she||["mic","pan","luz"].some(k=>/^(kept|held)$/.test(N.pm[k]))),
 /* where this night turned: the promise you made and couldn't keep, or the moment she needed a hand */
 turn(N,k,f){const br=ids(N,"broken"),made=id=>f.by(p=>p.pr===id);if(k==="talk"||k==="broke"&&!br.filter(x=>x!=="tel").length)return f.at("c2_bus");
  if(k==="broke"||k==="many"){const b=br.find(x=>x!=="tel")||br[0];return b==="tel"?f.at("c2_buzz"):b==="disco"||b==="pan"&&N.noDoor?made(b):b==="luz"||b==="mic"&&!N.path.some(p=>p.m)?f.at("c2_bus"):f.at("c2_door")}
  if(k==="none")return f.at("c2_mic");if(N.away>=5)return null;return N.h>=2?f.bad():br.includes("tel")?f.at("c2_buzz"):f.by(p=>p.g<0&&p.id!=="c2_bus")||f.by(p=>p.g===0&&p.id!=="c2_bus")},
 goal:["Tell her you'll do something, and do it before the bus is gone","Dile que vas a hacer algo, y hazlo antes de que se vaya el camión"],
 intro:{who:"Teo",t:{
  win:["Salomé told me you're going to record the five o'clock bus together. It's 4:50. She's already on the corner by the bakery. Run.","Me dijo Salomé que vas a grabar con ella el camión de las cinco. Son las 4:50. Ella ya está en la esquina de la panadería. Córrele."],
  lose:["I told Salomé I'd help her record the five o'clock bus. I can't get out of bed. She's on the corner by the bakery, by herself, with only two hands. Go. Please.","Le dije a Salomé que le ayudaba a grabar el camión de las cinco. No me puedo parar. Está sola en la esquina de la panadería y nada más tiene dos manos. Ve tú. Por favor."]}},
 BEATS,PROM,LATE,COUNT,DOOR,TEO:["Teo: She hasn't eaten since yesterday. You didn't hear it from me.","Teo: No ha comido desde ayer. Yo no te dije nada."],
 FACTS:{bats:["She will never look at a bat the same way.","El bolillo no lleva limón."],mother:["Her mother thinks the recording still exists.","Su mamá cree que la grabación todavía existe."],hungry:["She hadn't eaten since the day before.","No había comido desde el día anterior."],bus5:["Somebody got on that bus when she was eleven.","Alguien se subió a ese camión cuando ella tenía once."],nothing:["She records what's left after the bus.","Graba lo que queda cuando se va el camión."]},
 SHORT:{bats:["The first bats","Los primeros grillos"],mother:["Her mother is waiting","Su mamá la espera"],hungry:["Nothing since yesterday","Nada desde ayer"],bus5:["She was eleven","Tenía once"],nothing:["She records the nothing","Graba la nada"]},
 ENDS:{
  pass:{f:"c2_alba",win:1,t:["The bus went by","Pasó el camión"],a:["Forty seconds. You didn't breathe. I can hear you not breathing.","Cuarenta segundos. No respiraste. Se oye que no respiraste."],w:["You told her you'd do it. Then you did it.","Le dijiste que lo ibas a hacer. Y lo hiciste."]},
  ride:{f:"c2_camion",win:1,t:["You both got on","Se subieron"],a:["Twenty-two years looking at that corner. I'd never seen it from in here.","Veintidós años viendo esta esquina. Nunca la había visto desde aquí."],w:["She got on the bus she had only ever watched leave.","Se subió al camión que siempre había visto irse."]},
  crumbs:{f:"c2_alba",win:1,t:["There are crumbs in the recording","Quedaron migajas en la grabación"],a:["Second thirty-one. That crunch is me. It stays in.","Segundo treinta y uno. Ese tronido soy yo. Ahí se queda."],w:["She recorded the five o'clock bus with her mouth full.","Grabó el camión de las cinco con la boca llena."]},
  broke:{f:"seria",t:["You said you would","Dijiste que sí"],a:["It's okay. Really. Thank you for coming.","No pasa nada. De verdad. Gracias por venir."],w:["All of a sudden she was very polite.","De repente se puso muy amable."]},
  many:{f:"c2_amanece",t:["You said yes to everything","A todo dijiste que sí"],w:["She counted your promises on one hand. Then she closed it.","Contó tus promesas con una mano. Luego la cerró."]},
  none:{f:"c2_amanece",t:["You came to watch","Viniste a ver"],w:["She did it herself, with the microphone between her knees.","Lo hizo sola, con el micrófono entre las rodillas."]},
  talk:{f:"tel",t:["You're in the recording","Saliste en la grabación"],a:["“What a beautiful sound.” Second twelve. Right on top of it.","«Qué bonito suena.» Segundo doce. Justo encima."],w:["All you had to do was be quiet for forty seconds. You lasted twelve.","Había que quedarse en silencio cuarenta segundos. Aguantaste doce."]},
  far:{f:"c2_amanece",t:["She packed up","Guardó todo"],w:["She got her recording. Then she took the long way home.","Ya grabó su camión. Se fue a su casa por el camino largo."]}},
 LATER:{
  pass:{who:"Salomé",at:["Thursday, 11:40 PM","jueves, 11:40 PM"],t:sun(["It sounds exactly like the one I lost. I've played it six times. Something's missing.","Suena igual que el que perdí. Ya lo oí seis veces. Algo le falta."])},
  ride:{who:"Salomé",at:["Thursday, 11:40 PM","jueves, 11:40 PM"],t:sun(["The driver says “good morning” right over the brakes. I lost the corner. I got this.","El chofer dice «buenos días» justo encima de los frenos. Perdí la esquina. Me quedé con esto."])},
  crumbs:{who:"Salomé",at:["Thursday, 11:40 PM","jueves, 11:40 PM"],t:sun(["Two people already asked me what the crunch is. I said it's the street.","Ya dos personas me preguntaron qué es el tronido. Les dije que la calle."])},
  broke:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She's not mad. She said “it's okay” twice. I'd worry about the second one.","No está enojada. Dijo «no pasa nada» dos veces. A mí me preocupa la segunda."]},
  many:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She asked if you always do that. I said no. Then I remembered the day I moved.","Me preguntó si siempre haces eso. Le dije que no. Luego me acordé del día de mi mudanza."]},
  none:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She says you were very good company for the wall.","Dice que le hiciste muy buena compañía a la barda."]},
  talk:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She played it for me. I'll say this: your voice comes through very clearly.","Me puso la grabación. Hay que reconocerlo: tu voz se oye clarita."]},
  far:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She says the bus was on time. That's all I could get out of her.","Dice que el camión llegó puntual. Es todo lo que le saqué."]}},
 SPOTS:{
  oven:{x:22,y:53,img:"c2_esquina",n:["The bakery","La panadería"],t:["One window lit. A man in white looks out, looks at the clock, goes back to his dough.","Una sola ventana con luz. Un señor de blanco se asoma, ve el reloj y regresa a su masa."]},
  phones:{x:54,y:72,n:["Her headphones","Sus audífonos"],t:["Around her neck. Still not plugged into anything.","En el cuello. Siguen sin estar conectados a nada."]},
  cable:{x:55,y:82,img:"manos",n:["Her hands","Sus manos"],t:["The cable from the dead drive. She winds it around one finger and lets it go.","El cable del disco muerto. Se lo enreda en un dedo y lo suelta."]},
  curve:{x:66,y:56,img:"c2_esquina",n:["The curve","La curva"],t:["Wet stones and a streetlight. She checks it every few seconds.","Piedras mojadas y un poste de luz. La revisa cada pocos segundos."]},
  hill:{x:90,y:30,away:1,n:["The hill","El cerro"],t:["Other people's lights. Nobody's up at this hour for fun.","Luces de otra gente. A esta hora nadie está despierto por gusto."]}},
 LOOK:{c2_late:["oven","phones","hill"],c2_mic:["cable","phones","hill"],c2_bread:["oven","hill"],c2_buzz:["phones","hill"],c2_eleven:["curve","cable","hill"]},
 SEEN,FUN,FRAME:{c2_mic:[.52,.5,1.12],c2_buzz:[.53,.48,1.1],c2_eleven:[.52,.4,1.24],c2_count:[.51,.4,1.12],c2_bus:[.56,.45,1.1]},
 AWAY:{c2_mic:["c2_esquina",.42,.5,1.3],c2_bread:["c2_esquina",.27,.55,2.1],c2_buzz:["c2_esquina",.7,.4,1.5],c2_eleven:["c2_esquina",.56,.52,2],c2_door:["c2_puerta",.45,.5,1.15],c2_bus:["c2_camion_lejos",.56,.52,1.35]},
 start(N,c){c=c||{};const e=(c.ends||{})[1];N.pm={};N.v={};N.made=0;N.just=null;N.bread=0;N.she=0;N.teoRead=0;N.done=0;N.first1=e||null;N.mem=c.mem==null?null:c.mem;N.lost=e&&!/^(bus|phones|turn)$/.test(e)?1:0;
  if((c.near||0)>=3)N.o=1;if((c.near||0)<=-2)N.o=-1;[0,5,6].forEach(i=>N.v[i]=calc(N,i));CAP.load(N)},
 load(N){const v=N.v||{};BEATS[0]=LATE[v[0]||"win"];/* what you told her about yourself the first night comes back in the first line */{const m=MEM2[N.mem];if(m)BEATS[0]={...BEATS[0],d:[BEATS[0].d[0]+" "+m[0],BEATS[0].d[1]+" "+m[1]]}}BEATS[5]=COUNT[v[5]||"one"];BEATS[6]=DOOR[v[6]||"free"]},
 options,apply,ending,
 /* the tickets, in the order you made them. s: held, kept, back or broken */
 tray(N){return Object.keys(N.pm||{}).map(id=>({id,t:PROM[id].t,sh:PROM[id].sh,at:PROM[id].at,s:N.pm[id],on:N.pm[id]==="held"||N.pm[id]==="kept"}))},
 why(N,end){const br=ids(N,"broken"),big=br.filter(k=>k!=="tel"),did=k=>N.pm[k]==="kept";
  if(end==="broke"&&!big.length)return["You heard goodbye and you left. She hadn't said goodbye.","Oíste una despedida y te fuiste. Ella no se había despedido."];
  if(end==="broke"||end==="many"){const k=big[0]||br[0];return k==="pan"&&N.noDoor?["The door opened and closed while you were off thinking. You'd said you'd go.","La puerta abrió y cerró mientras tú pensabas. Dijiste que ibas."]:PROM[k].why}
  if(end==="none")return N.last==="ride"?["You asked her to get on the bus with you. She had her hands full: nobody was helping her.","La invitaste a subirse. Traía las manos ocupadas: nadie le estaba ayudando."]
   :br.includes("tel")?PROM.tel.why
   :did("tel")?["You kept your word about the phone. When the bus came, what she needed was hands.","Cumpliste lo del teléfono. Cuando llegó el camión, lo que le faltaba eran manos."]
   :ids(N,"back").length?["You were right to give it back. She still had only two hands when the bus came.","Hiciste bien en devolver lo que no ibas a poder. Pero llegó el camión y ella seguía con dos manos."]
   :N.pm.sec==="held"?["You'll keep her secret. When the bus came, what she needed was hands.","Le vas a guardar el secreto. Pero cuando llegó el camión, lo que le faltaba eran manos."]
   :["You didn't have to promise everything. One would have been enough.","No tenías que prometer todo. Con una bastaba."];
  if(end==="far")return(N.bad||0)>=3?UI.goneW:N.away>=5?["You looked away so many times that she stopped waiting for you.","De tanto voltear a otro lado, ella dejó de esperarte."]
   :N.h>=2?(N.mis?["You kept answering things she never said.","Le contestaste cosas que nunca dijo."]:["You were short with her more than once.","Le contestaste mal más de una vez."])
   :br.length?["You kept one and broke one. She remembers both.","Cumpliste una y rompiste otra. Ella se acuerda de las dos."]
   :N.last==="ride"?["You asked her to get on. She didn't trust you that much yet.","La invitaste a subirse. Todavía no te tenía tanta confianza."]
   :!N.l?["You did your part. You never asked her anything.","Hiciste tu parte. Nunca le preguntaste nada."]:["You did your part. It just wasn't enough to get close.","Hiciste tu parte. Te faltó acercarte."];
  return null},
 /* what giving back in time left behind */
 before(N,end){const o=[];if(CAP.ENDS[end].win&&ids(N,"back").length)o.push(["You gave one back in time. She'd rather have that than a yes.","Devolviste una a tiempo. Eso le sirve más que un sí."]);if(N.pm.sec==="held")o.push(["One promise is still open. It comes due the day they ask you.","Te queda una promesa pendiente. Se cobra el día que te pregunten."]);return o},
 finish(N,c,end){c=c||{};const br=ids(N,"broken"),kp=ids(N,"kept"),p=Object.keys(N.pm).filter(k=>N.pm[k]!=="back").map(k=>k==="sec"?{id:"secreto",t:PROM.sec.t,due:3,kept:null}:{id:k,t:PROM[k].t,due:2,kept:N.pm[k]==="kept"});
  /* the heaviest one goes last: the chapters after this one quote the last broken promise */
  p.sort((a,b)=>(a.id==="tel"?0:1)-(b.id==="tel"?0:1));
  return{...c,v:1,ends:{...(c.ends||{}),2:end},near:Math.max(-3,Math.min(6,N.o-N.h)),know:[...new Set([...(c.know||[]),...N.k])],
   heard:[...(c.heard||[]),...(N.said||[]).slice(-3)],prom:[...(c.prom||[]).filter(x=>x.due!==2&&x.id!=="secreto"),...p],
   past:{...(c.past||{}),picks:(c.past&&c.past.picks)||c.picks||null,c2:{kept:br.length?false:kp.length?true:null,back:ids(N,"back").length,won:!!CAP.ENDS[end].win}}}}};
return CAP})();
if(typeof module!=="undefined")module.exports=C2;else (window.CAPS=window.CAPS||{})[C2.n]=C2;

})();
