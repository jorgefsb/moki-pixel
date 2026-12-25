(function(){"use strict";
/* Between Two. Chapter 3, The kitchen. Every text is [English, Spanish].
   New action: Ask others. Each relative tells you two things, one they saw and one they believe,
   and you can only carry one of them back. What they saw helps you ask her. What they believe makes you tell her who she is. */
const C3=(()=>{
const WHO={
 amparo:{n:["Amparo, her mother","Amparo, su mamá"],s:["Amparo","Amparo"],x:15,y:17},
 nico:{n:["Nico, her brother","Nico, su hermano"],s:["Nico","Nico"],x:47.5,y:24},
 her:{n:["Salomé","Salomé"]},lala:{n:["Lala, nine seconds","Lala, nueve segundos"]},
 cuca:{n:["Aunt Cuca","Tía Cuca"],s:["Aunt Cuca","Tía Cuca"],x:93,y:38}};

/* told: you gave her secret away. sup: the surprise is on. lie: you promised them the recording. dir: you asked her, not them. m: what the screen says about it */
const BEATS=[
 {id:"c3_door",who:"amparo",w:"judge",f:"c3_amparo",hf:"c3_amparo",
  d:["Amparo, her mother. She points at a chair with the spoon.","Amparo, su mamá. Te señala una silla con la cuchara."],
  t:["So you're “{joke}.” That's how you're saved in my daughter's phone. Are you always this quiet, or only with mothers?","Así que tú eres «{joke}». Así te tiene mi hija en el teléfono. ¿Siempre hablas tan poco o nada más con las mamás?"],
  h:["So you're “{joke}.” My daughter talks about you a lot. I was expecting more.","Así que tú eres «{joke}». Mi hija habla mucho de ti. Yo me esperaba otra cosa."],
  ho:[{t:["Sorry to disappoint.","Perdón por la decepción."],a:["Who's disappointed? You haven't even eaten and you're already apologizing.","¿Cuál decepción? Ni has cenado y ya estás pidiendo perdón."],o:-1},
      {t:["She never talks about you.","De usted no me ha contado nada."],a:["No. I don't suppose she does.","No. Me imagino que no."],h:1,m:["That one landed.","Eso sí le llegó."]}],
  to:[{t:["It smells amazing in here.","Huele riquísimo."],a:["It smells like onion. Give it ten minutes.","Huele a cebolla. Dale diez minutos."],m:["She's heard that one before.","Eso ya se lo han dicho."]},
      {t:["Only the ones holding a spoon.","Nada más con las que traen cuchara."],a:["Good. You learn fast. Sit.","Muy bien. Aprendes rápido. Siéntate."],o:1,m:["Someone laughed out on the patio.","Alguien se rio allá en el patio."]},
      {t:["I'm nervous. Can you tell?","Traigo nervios. ¿Se me nota?"],a:["You've wiped your feet three times. Sit. Eat something.","Te limpiaste los pies tres veces. Siéntate. Come algo."],o:1,r:1,m:["She moved the bread closer to you.","Te acercó el pan."]}],
  s:{a:["Only with mothers, then. Fine. Sit.","Nada más con las mamás, entonces. Bueno. Siéntate."],m:["She served you anyway.","De todos modos te sirvió."]}},

 {id:"c3_glasses",w:"leave",f:"base",hf:"ciudad",
  d:["Salomé is out on the patio, one foot on the step. She doesn't come in.","Salomé está en el patio, con un pie en el escalón. No entra."],
  t:["Tell them I'm counting the glasses. There are six. I'm going to count them again.","Diles que estoy contando los vasos. Son seis. Los voy a volver a contar."],
  h:["Tell them not to count on me. I'm about to go.","Diles que no cuenten conmigo. Ya casi me voy."],
  ho:[{t:["Already? You just got here.","¿Tan pronto? Si vas llegando."],a:["…I said glasses.","…Dije vasos."],f:"tel",o:-1,y:1},
      {t:["Then go. I'll tell them.","Pues vete. Yo les digo."],a:["You'll tell them what?","¿Les dices qué?"],f:"seria",h:1},
      {t:["You've got one foot on the step.","Ya tienes un pie en el escalón."],a:["I'm still talking the other one into it.","Al otro todavía lo estoy convenciendo."],f:"risa",o:1}],
  to:[{t:["Are you coming in?","¿Vas a entrar?"],z:["Hurry up.","Apúrate."],a:["In a minute.","En un minuto."],f:"ciudad"},
      {t:["Do you want help counting?","¿Te ayudo a contar?"],a:["It's six glasses. …Yes.","Son seis vasos. …Sí."],f:"risa",o:1},
      {t:["They're all waiting for you.","Te están esperando todos."],z:["You're letting everyone down.","Le estás fallando a todo mundo."],a:["I know. That's why I'm out here.","Ya sé. Por eso estoy acá afuera."],f:"tel",p:1}],
  s:{a:["Seven. I counted you.","Siete, contándote a ti."],f:"risa",o:1},
  ask:{
   amparo:{saw:["She hasn't set foot in this kitchen since the funeral. Eleven months.","No ha pisado esta cocina desde el funeral. Once meses."],
    think:["She's angry with me for giving up the house.","Está enojada conmigo porque voy a entregar la casa."],
    go:{t:["How long since you were last in that kitchen?","¿Hace cuánto que no entras a esa cocina?"],a:["Eleven months. Did you do the math, or did my mother?","Once meses. ¿Sacaste la cuenta tú o te la dio mi mamá?"],f:"base",o:2,l:1,k:"c3_eleven"},
    bad:{t:["Are you angry with your mother about the house?","¿Estás enojada con tu mamá por lo de la casa?"],z:["This is your fault.","Es culpa tuya."],a:["Is that what she thinks? …I'm the one carrying the boxes.","¿Eso cree? …Si las cajas las voy a cargar yo."],f:"seria",h:1}},
   nico:{flip:1,saw:["She called me at four in the morning. She wanted any audio of Lala. Anything.","Me marcó a las cuatro de la mañana. Quería cualquier audio de Lala. El que fuera."],
    think:["It's for a job. With Salo everything's a job.","Es para un trabajo. Con Salo todo es trabajo."],
    go:{t:["Who else knows about the drive?","¿Quién más sabe lo del disco?"],a:["You. Teo. And a technician who said “ouch.”","Tú. Teo. Y un técnico que nada más dijo «uy»."],f:"risa",o:2,l:1,k:"c3_four"},
    bad:{t:["You don't have to work tonight.","Hoy no tienes que trabajar."],a:["I'm not working. I'm hiding. There's no overtime.","No estoy trabajando. Me estoy escondiendo. No pagan horas extra."],f:"tel",o:-1}},
   cuca:{saw:["She used to stand right there, in that doorway, with the microphone. For hours.","Ahí se paraba, en esa puerta, con el micrófono. Horas."],
    think:["She never could take the heat in this kitchen.","Nunca aguantó el calor de esta cocina."],
    go:{t:["Is that where you stood to record?","¿Ahí te parabas a grabar?"],a:["That exact tile. From there you get the pot and not the fridge.","En ese mosaico. Desde ahí entra la olla y no el refri."],f:"risa",o:2,l:1,k:"c3_tile"},
    bad:{t:["It's cooler out here, isn't it?","Aquí está más fresco, ¿no?"],a:["Oh, it's lovely. The roof leaks. Right here, on me.","Fresquísimo. Me está cayendo una gotera."],f:"tel",m:["She looked at the leak. Then at you.","Vio la gotera. Luego te vio a ti."]}}}},

 {id:"c3_asked",who:"amparo",w:"hide",f:"c3_amparo2",hf:"c3_amparo2",
  d:["Amparo lowers her voice. The patio door is still open.","Amparo baja la voz. La puerta del patio sigue abierta."],
  t:["All week she's been telling me “later.” You see her more than I do. Did she bring my mother's recording?","Toda la semana me ha dicho «al rato». Tú la ves más que yo. ¿Sí trajo la grabación de mi mamá?"],
  h:["You're hiding something from me. It's written all over your face. Did she bring it or not?","Algo me estás escondiendo. Se te ve en la cara. ¿La trajo o no la trajo?"],
  ho:[{t:["I don't know anything.","Yo no sé nada."],a:["That's what people say when they know.","Eso dicen los que saben. Ay, Dios."],o:-1,m:["Out on the patio, a glass stopped clinking.","En el patio dejó de sonar un vaso."]},
      {t:["All right. The drive died.","Ya, está bien. El disco se murió."],a:["…What drive?","…¿Cuál disco?"],h:1,x:1,told:1,m:["Salomé heard you from the patio.","Salomé te oyó desde el patio."]}],
  to:[{t:["The drive died. She doesn't know how to tell you.","El disco se murió. No sabe cómo decirle."],a:["…And she told you.","…Y te lo dijo a ti."],h:1,x:1,told:1,m:["Salomé heard you from the patio.","Salomé te oyó desde el patio."]},
      {t:["She did. Don't worry.","Sí la trajo. No se preocupe."],a:["Oh, good. I've got the tissues ready.","Ay, qué bueno. Ya tengo listos los pañuelos."],o:-2,x:1,lie:1,m:["Now they're all expecting it.","Ahora la están esperando todos."]},
      {t:["That's for her to tell you.","Eso se lo tiene que decir ella."],z:["Deal with it yourself.","Arréglatelas como puedas."],a:["Hm. So there's something to tell.","Mm. Entonces sí hay algo que decir."],o:1,r:1,m:["Out on the patio, she went back to counting.","En el patio, ella volvió a contar."]}],
  s:{a:["You make the same face she does.","Pones la misma cara que ella."],m:["You kept it to yourself.","No soltaste nada."]},
  ask:{
   nico:{saw:["Mom's had the tissues out since five.","Mi mamá sacó los pañuelos desde las cinco."],
    think:["Mom can take it. Whatever it is.","Mi mamá aguanta lo que sea. Tú díselo derecho."],
    go:{t:["What do you most want to hear on it?","¿Qué es lo que más quiere oír?"],a:["Her telling me “put the lid on the pot.” She told me that for forty years.","Que me diga: «Ponle la tapa a la olla». Cuarenta años me lo dijo."],o:2,l:1,k:"c3_lid",m:["Out on the patio, nobody is counting anymore.","En el patio ya nadie está contando."]},
    bad:{t:["Something happened to the recording.","Le pasó algo a la grabación."],a:["What happened? Salomé! What happened?","¿Qué le pasó? ¡Salomé! ¿Qué le pasó?"],h:1,x:1,told:1,m:["Salomé heard you from the patio.","Salomé te oyó desde el patio."]}},
   cuca:{flip:1,saw:["Amparo asked for it Thursday, Friday and again yesterday. The girl went paler every time.","Amparo se la pidió el jueves, el viernes y otra vez ayer. Cada vez la muchacha se puso más pálida."],
    think:["Amparo just wants company to cry with.","Lo que Amparo quiere es llorar acompañada."],
    go:{t:["How many times have you asked her for it?","¿Cuántas veces se la ha pedido?"],a:["Three. …Four. That's a lot, isn't it?","Tres. …Cuatro. Son muchas, ¿verdad?"],o:2,l:1,k:"c3_asks",m:["Amparo looked at the patio and turned down the flame.","Amparo volteó al patio y le bajó a la lumbre."]},
    bad:{t:["What if you two just cried together, without it?","¿Y si nomás lloran juntas, sin grabación?"],a:["The things people walk in here and say to me.","Las cosas que me vienen a decir con la cuchara en la mano."],h:1,m:["She went back to the pot.","Se volteó a la olla."]}}}},

 {id:"c3_radio",who:"nico",w:"fix",f:"c3_nico",hf:"c3_nico",
  d:["Nico, her brother, with a screw from Lala's radio.","Nico, su hermano, con un tornillo del radio de Lala."],
  t:["I've got a voice note from Lala. Nine seconds. I'm playing it at dinner, as a surprise. Salo's going to love it.","Tengo una nota de voz de Lala. Nueve segundos. La voy a poner en la cena, de sorpresa. A Salo le va a encantar."],
  h:["I've got a voice note from Lala. Nine seconds. Help me set it up, quick, before Salo comes in.","Tengo una nota de voz de Lala. Nueve segundos. Ayúdame a ponerla, córrele, antes de que entre Salo."],
  ho:[{t:["Hand me the speaker. I'll connect it.","Pásame la bocina. Yo la conecto."],a:["Seriously? You're the best. Not a word to her.","¿En serio? Me caes muy bien. A ella ni una palabra."],o:-2,x:1,sup:1,m:["The surprise is on.","La sorpresa ya va en serio."]},
      {t:["I'm no good with those things.","Yo a eso no le sé."],a:["It's a phone. You press play.","Es un teléfono. Le picas y ya."],o:-1,m:["He went back to his screw.","Volvió a su tornillo."]}],
  to:[{t:["She'll love it. Play it.","Le va a encantar. Ponla."],a:["Right? Nine o'clock sharp.","¿Verdad que sí? A las nueve en punto."],o:-2,x:1,sup:1,m:["The surprise is on.","La sorpresa ya va en serio."]},
      {t:["What does it say?","¿Qué dice?"],a:["“Nico, did you eat? Call me.” I never called her.","«Nico, ¿ya comiste? Márcame». Nunca le marqué."],o:1,l:1,k:"c3_nine",m:["He'll remember you asked.","Se va a acordar de que preguntaste."]},
      {t:["Does she know you have it?","¿Ella sabe que la tienes?"],a:["No. And she asked me for one. …Oh. She asked me for one.","No. Y me pidió una. …Híjole. Me pidió una."],o:1,l:1,k:"c3_note",m:["He put the phone away.","Guardó el teléfono."]}],
  s:{a:["Okay, okay. Quit looking at me like that. I'll think about it.","¿Tan mala idea es? Bueno, lo voy a pensar."],m:["He put the phone away.","Guardó el teléfono."]},
  ask:{
   amparo:{flip:1,saw:["We threw her a surprise party once. Lights off, everybody hiding. She left through the window.","Una vez le hicimos fiesta sorpresa. Todos escondidos, la luz apagada. Se salió por la ventana."],
    think:["She's sensitive, that's all. It passes.","Es muy sentida, nada más. Luego se le pasa."],
    go:{t:["How did the last surprise go?","¿Cómo les fue con la última sorpresa?"],a:["She left through the window. …Okay. No surprise.","Se salió por la ventana. …Ya. Sin sorpresa."],o:2,l:1,k:"c3_window",m:["He put the phone away.","Guardó el teléfono."]},
    bad:{t:["If it upsets her, it'll pass.","Si se pone mal, luego se le pasa."],a:["So I play it, then.","Entonces sí la pongo."],o:-2,x:1,sup:1,m:["The surprise is on.","La sorpresa ya va en serio."]}},
   cuca:{saw:["When their father left, she recorded the front door. Listened to it for a year, headphones on.","Cuando se fue el papá, grabó la puerta de la casa. Un año la estuvo oyendo con audífonos."],
    think:["Dinner's no place for a dead woman's voice.","A los muertos no se les oye a la hora de la cena."],
    go:{t:["Would you want to hear it in front of everyone?","¿A ti te gustaría oírla enfrente de todos?"],a:["No. …No, I listen to it in the car.","No. …No, yo la oigo en el carro."],o:2,l:1,k:"c3_car",m:["He put the phone away.","Guardó el teléfono."]},
    bad:{t:["Your aunt says dinner's no place for it.","Dice tu tía que a los muertos no se les oye en la cena."],a:["My aunt argues with the weatherman.","Mi tía se pelea con el del clima."],o:-1,q:1,m:["From her chair, Aunt Cuca looked at you.","Desde su silla, la tía Cuca volteó a verte."]}}}},

 {id:"c3_later",w:"leave",f:"manos",hf:"seria",
  d:["Salomé is drying a glass that's already dry.","Salomé está secando un vaso que ya está seco."],
  t:["I said I'd do it after the soup. Then I said after the rice. I'm running out of food.","Les dije que después de la sopa. Luego, que después del arroz. Se me está acabando el menú."],
  h:["I said after the soup, I'm out. I'm running out of patience.","Les dije que después de la sopa, adiós. Se me está acabando la paciencia."],
  ho:[{t:["I'll get our jackets.","Voy por las chamarras."],a:["We haven't even eaten. Where are you going?","Ni hemos cenado. ¿A dónde vas?"],f:"tel",o:-1},
      {t:["You can't do that to your mother.","No le puedes hacer eso a tu mamá."],a:["…Thanks. I didn't have that one yet.","…Gracias. Ésa me faltaba."],f:"seria",h:1},
      {t:["That glass is already dry.","Ese vaso ya está seco."],a:["Don't tell it. It's all I've got left to do.","No le digas. Es lo único que me queda por hacer."],f:"risa",o:1}],
  to:[{t:["I can tell them for you.","Si quieres, les digo yo."],z:["You can't do this on your own.","Tú sola no puedes."],a:["No. Thank you. No.","No. Gracias. No."],f:"seria",o:-1,p:1},
      {t:["There's always dessert.","Todavía queda el postre."],a:["It's jello. It won't buy me much time.","Es gelatina. No me va a alcanzar."],f:"risa",o:1},
      {t:["What are you afraid they'll say?","¿Qué te da miedo que te digan?"],a:["“You'll make another one.” My mother. Guaranteed.","«Luego haces otra». Mi mamá. Segurísimo."],f:"manos",o:1,l:1,k:"c3_another"}],
  s:{a:["Thank you for not bringing up dessert.","Gracias por no hablar del postre."],f:"risa",o:1},
  ask:{
   amparo:{saw:["She's counted things since she was little. At the dentist, she counted the lights. Twice.","Desde chiquita cuenta cosas. En el dentista contó los focos. Dos veces."],
    think:["It didn't come out right, that's all. She can make another one.","No le quedó bien, eso es todo. Que haga otra."],
    go:{t:["How many tiles are there?","¿Cuántos mosaicos hay?"],a:["Thirty-one. …My mother told you.","Treinta y uno. …Te contó mi mamá."],f:"risa",o:2,l:1,k:"c3_counts"},
    bad:{t:["You'll make another one.","Luego haces otra."],z:["It wasn't worth much.","Ni valía tanto."],a:["There it is.","Ahí está."],f:"seria",h:1}},
   nico:{flip:1,saw:["Every time Lala's last week comes up, she leaves the table.","Cada que sale el tema de la última semana de Lala, se para de la mesa."],
    think:["She needs to laugh. Tell her a joke.","Le hace falta reírse. Cuéntale un chiste."],
    go:{t:["What happened that last week?","¿Qué pasó esa última semana?"],a:["I was recording. That's what happened. Ask me in a minute.","Que yo estaba grabando. Eso pasó. Pregúntame al rato."],f:"manos",o:2,l:1,k:"c3_last"},
    bad:{t:["A hard drive walks into a bar.","Llega un disco duro a una cantina."],a:["And nobody backs him up. …Nico sent you.","Y pide un respaldo. …Te mandó Nico."],f:"risa",o:1}},
   cuca:{saw:["When the girl was recording, Lala hit the pot harder. So it would sound good.","Cuando la muchacha grababa, Lala le pegaba más fuerte a la olla. Para que saliera bonito."],
    think:["The girl thinks Lala hated being recorded.","La muchacha cree que a Lala le molestaba el micrófono."],key:"c3_spoon",
    go:{t:["Did your grandmother like being recorded?","¿A tu abuela le gustaba que la grabaras?"],a:["I never asked. I just told her to act normal.","Nunca le pregunté. Nada más le decía que hiciera como si nada."],f:"manos",o:2,l:1},
    bad:{t:["Do you think Lala hated it?","¿Crees que a Lala le molestaba?"],a:["“Turn that off and sit down.” What does that sound like to you?","«Apaga eso y siéntate». ¿A ti a qué te suena?"],f:"manos",o:1,l:1,k:"c3_off"}}}},

 {id:"c3_told",w:"judge",f:"base",hf:"seria",
  d:["She puts the glass down. She looks at you the way she did on the roof.","Deja el vaso. Te mira como en la azotea."],
  t:["You've been in and out of there. What did they tell you about me?","Llevas rato entrando y saliendo. ¿Qué te dijeron de mí?"],
  h:["You've been in and out of there. Talking about me behind my back.","Llevas rato entrando y saliendo. Hablando de mí a mis espaldas."],
  ho:[{t:["I was just making conversation.","Nada más estaba haciendo plática."],a:["About what?","¿De qué?"],f:"seria",h:1},
      {t:["They started it.","Ellos empezaron."],a:["Of course they did. They've been at it since I was born.","Claro. Llevan toda mi vida empezando."],f:"tel"},
      {t:["You're right. I should have asked you.","Tienes razón. Te tenía que preguntar a ti."],a:["So ask me. …Lala told me “turn that off and sit down.” I didn't.","Pues pregúntame. …Lala me dijo «apaga eso y siéntate». Y no me senté."],f:"manos",o:1,r:1,l:1,k:"c3_off",dir:1}],
  to:[],
  s:{a:["That much, huh.","¿Tanto así?"],f:"tel"}},

 {id:"c3_table",who:"mesa",w:"fix",f:"c3_mesa",hf:"c3_mesa",
  d:["Salomé has come in. She's standing behind her chair. Amparo clears a space for the speaker.","Salomé ya entró. Está de pie, detrás de su silla. Amparo hace lugar para la bocina."],
  t:["All right, sweetheart. Put my mother on for us.","Ahora sí, hija. Ponnos a mi mamá."],
  h:["Well? Who's going to do something about this?","Ahora sí, a ver. ¿Quién va a hacer algo?"],
  ho:[{t:["The drive died. It's nobody's fault.","El disco se murió. No es culpa de nadie."],x:1,told:1,e:"told"},{t:["Nico, play your voice note.","Nico, pon tu nota de voz."],x:1,sup:1,e:"sup"},{t:["(Pull her chair out.)","(Acercarle la silla.)"],o:1,e:"here"}],
  to:[],
  s:{e:"quiet"}}];

/* whoever is talking stays on screen while they answer */
BEATS.forEach(b=>{if(b.who)[...b.ho,...b.to,b.s,...Object.values(b.ask||{}).flatMap(a=>[a.go,a.bad])].forEach(c=>{c.f=c.f||b.f})});

/* once her secret is out, the last two moments are about that */
const OUT=[{id:"c3_later",w:"leave",f:"manos",hf:"seria",
  d:["Salomé is still out on the patio, drying a glass that's already dry.","Salomé sigue en el patio, secando un vaso que ya está seco."],
  t:["I had a plan. After the soup, then after the rice. Now I've got rice left over.","Traía un plan. Después de la sopa, luego después del arroz. Ya me sobró menú."],
  h:["I had a plan. After the soup, I'm gone. You can have my rice.","Traía un plan. Después de la sopa me voy. Te regalo mi arroz."],
  ho:[{t:["Don't go because of me.","No te vayas por mi culpa."],a:["I'm not leaving. I'm complaining.","No me voy. Me estoy quejando."],f:"tel",y:1},
      {t:["I'll come with you.","Me voy contigo."],a:["Where? I'm drying glasses.","¿A dónde? Si estoy secando vasos."],f:"seria",o:-1,y:1}],
  to:[{t:["At least it's out in the open now.","Por lo menos ya lo saben."],a:["That was going to be my line.","Eso lo iba a decir yo."],f:"seria",h:1},
      {t:["I messed up.","La regué."],a:["Yeah. …Hand me another glass.","Sí. …Pásame otro vaso."],f:"manos",o:1,r:1,fix:1},
      {t:["Want help drying?","¿Te ayudo a secar?"],a:["It's already dry. …Yes.","Ya está seco. …Sí."],f:"risa",o:1}],
  s:{a:["Thanks for not explaining yourself.","Gracias por no darme explicaciones."],f:"tel"}},
 {id:"c3_told",w:"judge",f:"seria",hf:"seria",
  d:["She puts the glass down harder than she needs to.","Deja el vaso más fuerte de lo que hace falta."],
  t:["What else did you tell them?","¿Qué más les contaste?"],h:["Did you leave anything out?","¿Te faltó contarles algo?"],
  ho:[{t:["That's not fair.","Eso no es justo."],a:["I asked you what else.","Te pregunté qué más."],f:"seria",h:1},{t:["I left out plenty.","Me faltó mucho."],a:["Good to know there's more.","Qué bueno que hay más."],f:"seria",h:1}],
  to:[{t:["They were going to find out anyway.","De todos modos se iban a enterar."],a:["From me.","Por mí."],f:"seria",h:1},
      {t:["I was trying to help.","Yo quería ayudar."],a:["I know. That's what makes it hard to be mad at you.","Ya sé. Por eso ni me puedo enojar bien."],f:"tel"},
      {t:["Nothing else. And that one was yours to tell.","Nada más. Y eso te tocaba a ti."],a:["Yes. It was.","Sí. Me tocaba a mí."],f:"manos",o:1,r:1,l:1,fix:1}],
  s:{a:["That. Keep doing that.","Eso. Síguele así."],f:"tel"}},
 {id:"c3_table",who:"mesa",w:"fix",f:"c3_mesa",hf:"c3_mesa",
  d:["Salomé has come in. She's standing behind her chair. Nobody mentions the speaker.","Salomé ya entró. Está de pie, detrás de su silla. Nadie habla de la bocina."],
  t:["Sit down, sweetheart. We already know.","Siéntate, hija. Ya sabemos."],
  h:["Well? Who's going to do something about this?","Ahora sí, a ver. ¿Quién va a hacer algo?"],
  ho:[{t:["I just wanted to help.","Yo nada más quería ayudar."],e:"told"},{t:["Nico, play your voice note.","Nico, pon tu nota de voz."],x:1,sup:1,e:"sup"}],to:[],s:{e:"told"}}],KEPT=BEATS.slice(4);

const HER={ /* her question, answered depending on what you did in there */
 many:{t:["They described a few different Salomés. I'd rather ask you.","Me contaron de varias Salomés. Prefiero preguntarte a ti."]},
 few:{t:["Not much. I'd rather ask you.","Poco. Prefiero preguntarte a ti."]},
 dir:{a:["Lala said “turn that off and sit down.” I said “one more minute.” That's the last thing I got of her, {joke}.","Lala me dijo: «Apaga eso y siéntate». Le dije: «Un minuto más». Es lo último que grabé de ella, {joke}."],f:"manos",o:2,r:1,l:1,k:"c3_off",dir:1},
 none:{t:["Not much. I'd rather ask you.","Poco. Prefiero preguntarte a ti."],a:["Then find a better question. Nobody in there is asking me any.","Pues búscate una buena pregunta. Adentro nadie me ha hecho ninguna."],f:"tel",o:1},
 no0:{t:["Nothing.","Nada."],a:["Impossible. My mother tells the bus driver everything.","Imposible. Mi mamá le cuenta hasta al del gas."],f:"tel"},
 no1:{t:["Nothing.","Nada."],a:["The door's open. I heard you.","La puerta está abierta. Te oí."],f:"seria",h:1},
 all:{t:["Everything. Nobody in there can keep a secret.","De todo. Ahí adentro nadie guarda un secreto."],a:["And you took notes.","Y tú tomaste apuntes."],f:"seria",o:-1,q:1}};
const END={
 told:{t:["The drive died. It's nobody's fault.","El disco se murió. No es culpa de nadie."],x:1,told:1,e:"told",v:-9},
 late:{t:["Tell them how you lost it.","Cuéntales cómo se perdió."],p:1,e:"told"},
 here:{t:["Salomé. I'm right here.","Salomé. Yo de aquí no me muevo."],o:1,e:"here"},
 sup:{t:["Nico, play your voice note.","Nico, pon tu nota de voz."],x:1,sup:1,e:"sup",v:-9},
 stop:{t:["Not yet, Nico. Ask her first.","Todavía no, Nico. Pregúntale a ella primero."],o:1,e:"stop"},
 spoon:{verb:1,t:["Aunt Cuca, how did Lala hit the pot when Salomé was recording?","Tía Cuca, ¿cómo le pegaba Lala a la olla cuando Salomé grababa?"],o:2,e:"spoon"},
 nine:{verb:1,t:["Salomé, Nico has nine seconds of Lala's voice. Do you want to hear it?","Salomé, Nico tiene nueve segundos de la voz de Lala. ¿Los quieres oír?"],o:1,e:"nine"}};

const asked=N=>Object.keys(N.ask||{}).length;
/* the reply that a carried sentence opens */
const card=(b,who,half)=>{const a=b.ask[who],c=half==="saw"?a.go:a.bad;return Object.assign({verb:1,src:who,half},c)};
/* asking takes a minute and leaves you with one sentence. From the third time on, Salomé can hear it from the patio */
function ask(N,b,who,half){N.min=Math.min(CAP.clock.ride,N.min+1);N.ask[b.id]={who,half};const a=b.ask[who];if(a.key&&half==="saw"&&!N.k.includes(a.key))N.k.push(a.key);if(half==="saw")N.good++;const late=asked(N)>=3;if(late)N.o-=2;return{late}}
function options(N,b,clear,seen){
 const off=(N.w.includes(b.w)||N.fun===b.id)&&!clear;let a;
 if(b.id==="c3_told"&&!N.told){if(off)return null;const n=asked(N);a=[n?HER.no1:HER.no0,n?Object.assign({},n>1?HER.many:HER.few,HER.dir):HER.none,n?HER.all:null].filter(Boolean)}
 else if(b.id==="c3_table"){if(off)return null;a=N.told?[END.here,END.late]:[END.told,END.here];if(N.sup)a.push(END.stop);else if(N.told);else if(!N.k.includes("c3_note")&&!N.k.includes("c3_nine"))a.push(END.sup);else a.push(END.nine);if(N.k.includes("c3_spoon"))a.push(END.spoon)}
 else{if(off)return null;a=b.to.slice()}
 const s=(seen||SEEN)[b.id];if(s&&N.seen.includes(s.s)&&a.length<4)a.push(s);
 const q=N.ask[b.id];if(q){if(a.length>3)a.splice(0,1);a.push(card(b,q.who,q.half))}
 /* with no page attached (automatic players), a trip to the kitchen is one more move, and they stop before Salomé notices */
 else if(b.ask&&!N.ui&&!off&&asked(N)<2)for(const who in b.ask)for(const half of["saw","think"])a.push(Object.assign(card(b,who,half),{trip:[who,half]}));
 return a}
function apply(N,c,b){if(c.trip)ask(N,b,c.trip[0],c.trip[1]);if(c.half==="think"&&c.h)N.op=1;if(c.h&&b&&b.ho&&b.ho.includes(c))N.mis=1;for(const k of["told","sup","lie","dir"])if(c[k]){if(!N[k]&&k!=="dir"&&!N.told)N.when=b.id;N[k]=1}if(c.fix)N.fix=(N.fix||0)+1;if(c.e==="stop")N.sup=0;if(c.told)CAP.load(N);if(c.q)N.q++;if(!N.ui&&c.z)N.heard.push({b:b.id,y:c.t,s:c.z})}
function ending(N,e){
 const lost=(N.bad||0)>=3||N.away>=4,warm=N.o>=4&&N.h<=1&&N.l>0&&N.r>0&&N.p<2&&!lost&&!N.lie&&(asked(N)>0||e==="nine");
 /* it slipped out, and you did the two things that make it hers again */
 if(ENDS)ENDS.herself.w=N.told?["It slipped out too soon. You stayed, and she got to say it herself.","Se te salió antes de tiempo. Te quedaste, y lo volvió a decir ella."]:["There was one glass too many on the table. Nobody took it away.","Sobraba un vaso en la mesa. Nadie lo quitó."];
 if(N.told)return e==="here"&&N.fix>=2&&N.h<2&&!lost?"herself":"told";if(N.sup)return"fixed";if(lost)return"gone";if(N.h>=2)return"hurt";
 if(warm&&e==="spoon")return"under";if(warm&&e==="nine")return"nine";
 if(asked(N)>=3&&!N.dir)return"notes";
 if(warm&&N.dir)return"herself";
 return N.h||N.p>1?"hurt":"guest"}

const FACTS={
 c3_eleven:["She hasn't been in that kitchen for eleven months.","Llevaba once meses sin entrar a esa cocina."],
 c3_four:["She called Nico at four in the morning, looking for Lala's voice.","Le marcó a Nico a las cuatro de la mañana para buscar la voz de Lala."],
 c3_tile:["She recorded from one particular tile, by the door.","Grababa siempre desde el mismo mosaico, junto a la puerta."],
 c3_lid:["Amparo wants to hear her mother say “put the lid on.”","Amparo quiere oír a su mamá decirle que le ponga la tapa."],
 c3_asks:["Amparo asked her four times. Each time it got harder.","Amparo se la pidió cuatro veces. Cada vez le costó más."],
 c3_nine:["Nico's note says: “Did you eat? Call me.” He never called.","La nota de Nico dice: «¿Ya comiste? Márcame». Nunca le marcó."],
 c3_note:["Nico has nine seconds of Lala. Salomé doesn't know.","Nico tiene nueve segundos de Lala. Salomé no sabe."],
 c3_window:["She left her own surprise party through the window.","Se salió de su propia fiesta sorpresa por la ventana."],
 c3_car:["Nico listens to Lala alone, in the car.","Nico oye a Lala a solas, en el carro."],
 c3_another:["She dreads hearing “you'll make another one.”","Le da miedo que le digan «luego haces otra»."],
 c3_counts:["When she's scared, she counts things.","Cuando tiene miedo, cuenta cosas."],
 c3_last:["During Lala's last week, Salomé was recording.","La última semana de Lala, Salomé estaba grabando."],
 c3_spoon:["Lala hit the pot harder when Salomé was recording.","Lala le pegaba más fuerte a la olla cuando Salomé grababa."],
 c3_off:["Lala told her “turn that off and sit down.” She didn't.","Lala le dijo «apaga eso y siéntate». No se sentó."],
 c3_worn:["Lala's spoon is worn flat on one side.","La cuchara de Lala ya está gastada de un lado."],
 c3_patio:["The rain was recorded here, with the kitchen window open.","La lluvia la grabó aquí, con la ventana de la cocina abierta."],
 c3_pens:["Amparo can't sign the papers for the house.","Amparo no puede firmar los papeles de la casa."],
 c3_screw:["Nico doesn't want to finish fixing the radio.","Nico no quiere acabar de arreglar el radio."]};
const SHORT={c3_eleven:["Eleven months outside","Once meses sin entrar"],c3_four:["Four in the morning","Las cuatro de la mañana"],c3_tile:["Her tile","Su mosaico"],c3_lid:["“Put the lid on”","«Ponle la tapa»"],c3_asks:["Asked four times","Se la pidió cuatro veces"],c3_nine:["“Did you eat?”","«¿Ya comiste?»"],c3_note:["Nine seconds","Nueve segundos"],c3_window:["Out the window","Por la ventana"],c3_car:["Alone in the car","A solas en el carro"],c3_another:["“You'll make another”","«Luego haces otra»"],c3_counts:["She counts when scared","Cuenta cuando tiene miedo"],c3_last:["Lala's last week","La última semana"],c3_spoon:["Lala's spoon","La cuchara de Lala"],c3_off:["“Turn that off”","«Apaga eso»"],c3_worn:["The worn spoon","La cuchara gastada"],c3_patio:["Rain on this patio","La lluvia de este patio"],c3_pens:["Four dry pens","Cuatro plumas"],c3_screw:["The extra screw","El tornillo que sobra"]};

const ENDS={
 under:{win:1,f:"c3_cuca",by:["cuca","her"],f2:"gana",t:["Under the rain","Debajo de la lluvia"],
  pre:["She hit it harder when you were recording, dear. She was showing off.","Le pegaba más fuerte cuando grababas, hija. Era bien presumida."],
  a:["This is the only one I have left. …Quiet, everyone. There's something under the rain.","Ésta es la única que me queda. …Cállense todos. Hay algo debajo de la lluvia."],
  w:["Nobody had ever asked Aunt Cuca.","Nadie le había preguntado a la tía Cuca."]},
 nine:{win:1,f:"c3_silla",by:["her","lala"],f2:"c3_nico",t:["Nine seconds","Nueve segundos"],
  pre:["You have her voice? …Wait. Let me sit down first.","¿Tienes su voz? …Espérate. Déjame sentarme."],
  a:["“Nico, did you eat? Call me.”","«Nico, ¿ya comiste? Márcame»."],
  w:["You asked her before anyone pressed play.","Le preguntaste a ella antes de que alguien le picara."]},
 herself:{win:1,f:"c3_sentada",by:["her","her"],t:["She said it herself","Lo dijo ella"],
  a:["I lost it, Mom. The whole thing. …Can I sit down?","Se me perdió, ma. Toda. …¿Me puedo sentar?"],
  w:["There was one glass too many on the table. Nobody took it away.","Sobraba un vaso en la mesa. Nadie lo quitó."]},
 told:{f:"c3_mesa",t:["You said it for her","Lo dijiste por ella"],w:["What you said about the drive was true. It was hers to say.","Lo que dijiste del disco era cierto. Le tocaba decirlo a ella."]},
 fixed:{f:"pierde",t:["She went back out","Se volvió a salir"],w:["Someone pressed play before anyone asked her. She's counting the glasses again.","Pusieron a Lala sin preguntarle a ella. Otra vez está contando los vasos."]},
 notes:{f:"seria",t:["You know everything about her","Ya sabes todo de ella"],w:["They told you everything in the kitchen. She was out on the patio.","En la cocina te lo contaron todo. Ella estaba en el patio."]},
 hurt:{f:"c3_silla",t:["She ate standing up","Cenó de pie"],w:["There was a chair next to you. She saw it.","Había una silla junto a ti. Sí la vio."]},
 gone:{f:"c3_mesa",t:["Your soup got cold","Se te enfrió la sopa"],w:["You drifted off so many times that someone cleared your plate.","Tanto te quedaste pensando, que te recogieron el plato."]},
 guest:{f:"c3_mesa",t:["A very polite guest","Una visita muy educada"],w:["Everyone liked you. She came in, but she never sat down.","Les caíste bien a todos. Ella entró, pero no llegó a sentarse."]}};
const LATER={
 under:{who:"Salomé",at:["Monday, 3:12 AM","lunes, 3:12 AM"],t:["My mother wants a copy. My aunt wants a copy. I've made five. I'm learning.","Mi mamá quiere una copia. Mi tía quiere una copia. Ya hice cinco. Aprendí."]},
 nine:{who:"Nico",at:["Monday, 6:40 AM","lunes, 6:40 AM"],t:["I sent it to her. For eleven months it was just mine. It's weird. It's fine.","Ya se la mandé. Once meses fue nomás mía. Se siente raro. Está bien."]},
 herself:{who:"Amparo",at:["Monday, 9:05 AM","lunes, 9:05 AM"],t:["I told her she'd make another one. She hung up on me. What did I say?","Le dije que luego hiciera otra. Me colgó. ¿Pues qué dije?"]},
 told:{who:"Salomé",at:["Monday, 1:15 AM","lunes, 1:15 AM"],t:["My mother hugged me for something I hadn't told her yet.","Mi mamá me abrazó por algo que todavía no le contaba."]},
 fixed:{who:"Nico",at:["Monday, 12:30 AM","lunes, 12:30 AM"],t:["She left through the window. I swear. There's a door right there.","Se salió por la ventana. Te lo juro. Habiendo puerta."]},
 notes:{who:"Salomé",at:["Monday, 12:48 AM","lunes, 12:48 AM"],t:["If you have any questions left, my aunt's up until two.","Si te quedó alguna duda, mi tía no se duerme antes de las dos."]},
 hurt:{who:"Teo",at:["Monday, 11:20 AM","lunes, 11:20 AM"],t:["She says dinner was very nice. She says it the way people talk about the dentist.","Dice que la cena estuvo muy bien. Lo dice como quien sale del dentista."]},
 gone:{who:"Amparo",at:["Monday, 9:05 AM","lunes, 9:05 AM"],t:["Your plate is in the fridge. I put a label on it: “{joke}.”","Tu plato está en el refri. Le puse un papelito: «{joke}»."]},
 guest:{who:"Amparo",at:["Monday, 9:05 AM","lunes, 9:05 AM"],t:["So polite. Next time, come hungry and complain about something.","Qué educación. Para la otra ven con hambre y quéjate de algo."]}};

const SPOTS={
 pot:{x:8,y:36,img:"c3_cocina",n:["The spoon","La cuchara"],t:["A wooden spoon, worn flat on one side. It has hit a lot of pots.","Una cuchara de palo, ya chata de un lado. Le ha pegado a muchas ollas."]},
 papers:{x:79,y:87,img:"c3_cocina",n:["The papers","Los papeles"],t:["The papers for the house. Four pens on top. No signature.","Los papeles de la casa. Encima hay cuatro plumas. Ninguna firma."]},
 radio:{x:50,y:65,img:"c3_cocina",n:["The radio","El radio"],t:["Lala's radio, open on the table. Nothing's missing. There's one piece left over.","El radio de Lala, abierto en la mesa. No le falta ninguna pieza. Le sobra una."]},
 recorder:{x:34,y:80,img:"audifonos",n:["Her recorder","Su grabadora"],t:["One track left: “patio, rain.” You can hear how close the kitchen was.","Le queda una pista: «patio, lluvia». La cocina está a dos pasos."]},
 plants:{x:70,y:25,n:["The plants","Las plantas"],t:["Lala's plants. Eleven months, and someone is still watering them.","Las plantas de Lala. Once meses, y alguien las sigue regando."]},
 cable:{x:55,y:82,img:"manos",n:["Her hands","Sus manos"],t:["The cable from the drive. She brought it to dinner.","El cable del disco. Se lo trajo a la cena."]},
 phones:{x:54,y:72,n:["Her headphones","Sus audífonos"],t:["Around her neck. Tonight she left her ears free.","Colgados del cuello. Hoy trae los oídos libres."]},
 patio:{x:92,y:31,away:1,n:["The city","La ciudad"],t:["The city, from up on the hill. Someone's talking to you.","La ciudad, desde el cerro. Te están hablando."]},
 chair:{x:47,y:64,n:["The chair","La silla"],t:["One empty chair, already pulled out. Nobody says whose it was.","Una silla vacía, ya separada de la mesa. Nadie dice de quién era."]}};
const LOOK={c3_door:["pot","radio"],c3_glasses:["recorder","plants","patio"],c3_asked:["papers","pot"],c3_radio:["radio","papers"],c3_later:["cable","plants","patio"],c3_told:["phones","patio"],c3_table:["chair"]};
const SEEN={
 c3_door:{s:"pot",t:["Was that your mother's spoon?","¿Esa cuchara era de su mamá?"],a:["Forty years. Look, she wore it flat. She hit everything with it.","Cuarenta años. Mira, la dejó chata. A todo le pegaba con ella."],f:"c3_amparo",o:1,l:1,k:"c3_worn",m:["She let you hold it.","Te la prestó tantito."]},
 c3_glasses:{s:"recorder",t:["You recorded the rain right here.","La lluvia la grabaste aquí."],a:["From this step, with the kitchen window open. It's the only one I have left.","Desde este escalón, con la ventana de la cocina abierta. Es la única que me queda."],f:"manos",o:1,l:1,k:"c3_patio"},
 c3_asked:{s:"papers",t:["You haven't signed the papers.","No ha firmado los papeles."],a:["The pen ran out. …All four of them.","Se acabó la pluma. …Las cuatro."],f:"c3_amparo",o:1,l:1,k:"c3_pens",m:["She laughed, and then she didn't.","Se rio, y luego ya no."]},
 c3_radio:{s:"radio",t:["That screw isn't from this radio.","Ese tornillo no es de este radio."],a:["I know. I've been fixing it for eleven months. If I finish, what do I fix next?","Ya sé. Llevo once meses arreglándolo. Si lo acabo, ¿luego qué arreglo?"],f:"c3_nico",o:1,l:1,k:"c3_screw",m:["He handed you the screwdriver.","Te pasó el desarmador."]},
 c3_later:{s:"cable",t:["You brought the cable.","Te trajiste el cable."],a:["In case they ask for proof.","Por si me piden pruebas."],f:"tel",o:1,l:1},
 c3_table:{s:"chair",t:["Salomé, this one's free.","Salomé, aquí hay una silla."],o:1,e:"here"}};

/* the noise from the kitchen changes one word. Taking the nonsense seriously is the best thing you can do */
const FUN={
 c3_glasses:{h:["Tell them I'm courting the glasses. There are six. I'm going to court them again.","Diles que estoy contando los besos. Son seis. Los voy a volver a contar."],
  ho:[{t:["All six at once?","¿Y de quién son?"],a:["Counting. I'm counting them. …Although the tall one has potential.","De mi tía. …Los vasos. Los vasos son de mi tía."],f:"risa",o:2,l:1},
      {t:["Does your mother know?","Yo hubiera dicho menos."],a:["About the glasses? She bought them.","Son seis vasos. Siempre han sido seis."],f:"risa",o:1}]},
 c3_radio:{h:["I've got a moist goat from Lala. Nine seconds. I'm bringing it to dinner, as a surprise. Salo's going to love it.","Tengo una mascota feroz de Lala. Nueve segundos. La voy a soltar en la cena, de sorpresa. A Salo le va a encantar."],
  ho:[{t:["Where are you keeping it?","¿Y dónde la tienes?"],a:["On my phone. …Why are you looking under the table?","En el celular. …¿Por qué ves abajo de la mesa?"],o:1,l:1,k:"c3_note",m:["Out on the patio, someone laughed.","En el patio, alguien se rio."]},
      {t:["Does Salomé know about this?","¿Salomé sabe de esto?"],a:["About the voice note? No. …She did ask me for one, though.","¿De la nota de voz? No. …Aunque sí me pidió una."],o:1,l:1,k:"c3_note",m:["He put the phone away.","Guardó el teléfono."]}]},
 c3_later:{h:["I said I'd do it after the soap. Then I said after the mice. I'm running out of food.","Les dije que después de la sopa. Luego, que después del avestruz. Se me está acabando el menú."],
  ho:[{t:["Nobody warned me about the mice.","¿Y el avestruz viene entero?"],a:["Rice. Rice! Please don't say that near my aunt.","Arroz. ¡Arroz! …Ya nadie va a querer arroz."],f:"risa",o:2,l:1},
      {t:["I think I'll skip that course.","Yo con la sopa estoy bien, gracias."],a:["It's rice and peas. What do you have against peas?","Es arroz con chícharos. ¿Qué te hicieron los chícharos?"],f:"risa",o:1}]}};

/* y: they say out loud what it really was */
Object.values(FUN).forEach(f=>f.ho.forEach(c=>{c.y=1;c.f=c.f||"c3_nico"}));

const FRAME={c3_glasses:[.51,.4,1.1],c3_later:[.52,.5,1.16],c3_told:[.51,.37,1.34],c3_door:[.51,.4,1.06],c3_asked:[.51,.37,1.22],c3_radio:[.51,.4,1.1]};
const AWAY={c3_glasses:["azotea",.33,.5,1.7],c3_asked:["c3_cocina",.15,.6,1.7],c3_radio:["c3_cocina",.47,.65,1.8],c3_later:["azotea",.6,.62,1.6],c3_told:["c3_cocina",.71,.35,1.6],c3_table:["c3_cocina",.5,.45,1.2]};

const ASK0=BEATS[2];
const CAP={n:3,key:"c3",up:1,title:["The kitchen","La cocina"],cover:"c3_cocina",
 clock:{start:49,ride:60,hour:20,label:["Dinner is at nine","Se cena a las nueve"]},
 goal:["Before dinner, find out what Salomé needs from you","Antes de la cena, averigua qué necesita Salomé de ti"],
 verb:{id:"ask",t:["Ask others","Preguntar a otros"],how:["Her family tells you two things: one they saw and one they believe. You can only keep one. It costs a minute, and from the third time on Salomé notices.","Su familia te dice dos cosas: una que vio y una que cree. Sólo te quedas con una. Cuesta un minuto, y desde la tercera vez Salomé se da cuenta."]},
 intro:{who:"Teo",t:{
  win:["Sunday dinner at her grandmother Lala's house. Lala died eleven months ago. At nine they want to hear the recording of her kitchen. Yes, the one on the dead drive. Salomé hasn't told them.","Cena del domingo en casa de Lala, su abuela. Lala murió hace once meses. A las nueve quieren oír la grabación de su cocina. Sí, la del disco que se murió. Salomé no les ha dicho."],
  lose:["I got you a seat at Sunday dinner. It's at Lala's. That's Salomé's grandmother. She died eleven months ago. At nine they want to hear the recording of her kitchen. Yes, the one on the dead drive. They don't know.","Te conseguí lugar en la cena del domingo. Es en casa de Lala, su abuela, que murió hace once meses. A las nueve quieren oír la grabación de su cocina. Sí, la del disco que se murió. No saben."]}},
 BEATS,FUN,FACTS,SHORT,ENDS,LATER,SPOTS,LOOK,SEEN,FRAME,AWAY,
 WHO,HER,END,OUT,KEPT,ask,card,asked,tp:["She felt pushed.","Sintió que la empujabas."],
 need:N=>N.l>0&&N.r>0&&asked(N)>0&&!N.lie,
 /* where this night turned: one moment to go back to */
 turn(N,k,f){if(k==="gone")return null;if(k==="told"||k==="fixed")return f.at(N.when);if(k==="notes")return f.at("c3_told");if(k==="guest")return N.lie?f.by(p=>p.id==="c3_asked"):!asked(N)?f.at("c3_glasses"):!N.dir?f.at("c3_told"):f.by(p=>p.g<0)||f.by(p=>p.g===0);return f.bad()},
 start(N,c){c=c||{};Object.assign(N,{ask:{},good:0,q:0,told:0,sup:0,lie:0,dir:0,op:0,mis:0,fix:0});/* the promise about the drive, if she still holds it */N.sec=(c.prom||[]).some(p=>p.id==="secreto"&&p.due===3&&p.kept==null)?1:0;N.heard=N.heard||[];if((c.near||0)>=3)N.o=1;if((c.near||0)<=-2)N.o=-1;CAP.load(N)},
 load(N){const from=["c3_later","c3_told","c3_table"].indexOf(N.when);/* only the moments after you told it change */for(let i=0;i<3;i++)BEATS[4+i]=(N.told&&i>from?OUT:KEPT)[i];if(N.told&&N.fun==="c3_later")N.fun=null;BEATS[2]=N.sec?{...ASK0,d:[ASK0.d[0]+" You promised Salomé you wouldn't tell. It's due right now.",ASK0.d[1]+" Se lo prometiste a Salomé: se cobra ahorita."]}:ASK0},
 /* the moment that decided it, said once */
 /* newer motor: right under the title. Older one: further down */
 why(N,end){return CAP.cause(N,end)[0]||null},
 before(N,end){const o=CAP.whyShown?[]:CAP.cause(N,end).slice();if(N.sec&&N.path&&N.path.some(p=>p.id==="c3_asked"))o.push(N.told?["You'd promised her you wouldn't tell them about the drive.","Le habías prometido no decir lo del disco."]:["They asked about the drive and you didn't let on. You'd promised her.","Te preguntaron lo del disco y no soltaste nada. Se lo habías prometido."]);return o},
 /* Nico told you about the voice note: if nobody played it at the table, he writes first */
 later(N,end){return N.k.includes("c3_nine")&&!/^(nine|fixed)$/.test(end)?{who:"Nico",at:["Monday, 11:48 PM","lunes, 11:48 PM"],t:["I played it for Salo in the car. Nine seconds. Then I called Lala. I know. I wanted to hear it ring.","Se la puse a Salo en el carro. Nueve segundos. Luego le marqué a Lala. Ya sé. Quería oír que sonara."]}:null},
 cause(N,end){const w=N.when||"",o=[],ran=N.path&&!N.path.some(x=>x.id==="c3_told"),RAN=["You ran out of minutes. Dinner was served before you got to talk to her.","Se te acabaron los minutos. Sirvieron la cena antes de que hablaras con ella."];
  if(end==="told")o.push(w==="c3_table"?N.lie?["Earlier you'd told her mother not to worry. Then it came out at the table.","Antes le habías dicho a su mamá que sí la trajo. Luego se te salió en la mesa."]:["You had kept it all night. It came out at the table.","Lo guardaste toda la noche. Se te salió en la mesa."]:["It was decided when Amparo asked you about the recording.","Se decidió cuando Amparo te preguntó por la grabación."]);
  if(end==="fixed")o.push(w==="c3_table"?["It was decided at the table, when you asked Nico for the voice note.","Se decidió en la mesa, cuando le pediste a Nico la nota de voz."]:["It was decided when you told Nico to go ahead with the surprise.","Se decidió cuando le dijiste a Nico que sí a la sorpresa."]);
  if(end==="guest")o.push(N.lie?["You told Amparo she'd brought it. Everyone sat down to wait for it.","Le dijiste a Amparo que sí la trajo. Todos se sentaron a esperarla."]:!asked(N)?["You talked with her family, but you never used “Ask others.” Someone saw something you didn't.","Platicaste con su familia, pero nunca usaste «Preguntar a otros». Alguien vio algo que tú no."]:!N.dir&&ran?RAN:!N.dir?["When she asked what they'd told you, she was waiting for you to ask her.","Cuando te preguntó qué te habían dicho, esperaba que le preguntaras a ella."]:["You did ask her. You just hadn't gotten close enough yet.","Sí le preguntaste. Te faltó acercarte antes."]);
  if(end==="hurt")o.push(N.op?["Some of what you said was somebody else's opinion.","Algo de lo que dijiste era la opinión de alguien más."]:N.mis?["You answered what you thought you heard, not what was said.","Contestaste lo que creíste oír, no lo que te dijeron."]:N.p>1?["You offered to do it for her. More than once.","Le quisiste resolver las cosas. Más de una vez."]:["She asked you a real question and got half an answer.","Te hizo una pregunta en serio y le contestaste a medias."]);
  if(end==="notes")o.push(ran?RAN:["She asked what they'd told you. That was the moment to ask her.","Te preguntó qué te habían dicho. Ahí le tocaba a ella contarte."]);
  if(end==="gone")o.push((N.bad||0)>=3?UI.goneW:["You looked around more than you listened.","Viste más de lo que oíste."]);
  return o},
 options,apply,ending,
 tray(){return[]},
 finish(N,c,end){c=c||{};const won=!!ENDS[end].win,askd=asked(N)>0&&!!N.dir,fx=!!(N.told||N.sup||N.lie),kn=N.k.slice();
  if(N.told&&end!=="herself")kn.push("c3_told");if(fx)kn.push("c3_fixed");if(asked(N)>=3)kn.push("c3_asked");
  return{...c,v:1,ends:{...(c.ends||{}),3:end},near:Math.max(-3,Math.min(6,N.o-N.h)),know:[...new Set([...(c.know||[]),...kn])],
   heard:[...(c.heard||[]),...(N.heard||[]).slice(0,3)],
   prom:(c.prom||[]).map(p=>p.id==="secreto"&&p.due===3&&p.kept==null?{...p,kept:!N.told}:p),
   past:{...(c.past||{}),picks:(c.past&&c.past.picks)||c.picks||null,c3:{asked:askd,fixed:fx,won}}}}};
return CAP})();
if(typeof module!=="undefined")module.exports=C3;else (window.CAPS=window.CAPS||{})[C3.n]=C3;

})();
