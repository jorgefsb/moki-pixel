"use strict";
/* Between Two. Chapter 1, One night. Every text is [English, Spanish].
   The working title lives only here. */
const GAME={name:["Between","Two"],chapter:["One night","Una noche"],key:"between-two-v3",site:"https://moki.jorgesuarez.com.mx",page:"/juegos/between-two/"};
const W={
 leave:["When someone talks about leaving, you hear that they want to leave you.","Cuando alguien habla de irse, oyes que quiere irse de ti."],
 judge:["When someone teases you, you hear a verdict.","Cuando alguien te hace una broma, oyes una sentencia."],
 hide:["When someone asks about you, you hear an interrogation.","Cuando alguien pregunta por ti, oyes un interrogatorio."],
 fix:["When someone tells you a problem, you hear a request.","Cuando alguien te cuenta un problema, oyes un encargo."]};
const BOOK=[
 {q:["The school gate","La puerta de la escuela"],o:[
  {w:"leave",t:["They forgot you. The janitor waited with you until dark.","Se les olvidó pasar por ti. El conserje esperó contigo hasta que oscureció."],say:["They forgot me at school once. I still count how long people take.","Una vez se les olvidó pasar por mí a la escuela. Todavía cuento cuánto tarda la gente."],re:["Then I'm glad my ride is late.","Entonces qué bueno que mi carro viene tarde."]},
  {w:"fix",t:["They always came running, with a problem only you could solve.","Siempre llegaban corriendo, con un problema que sólo tú podías resolver."],say:["At nine I was the one who fixed things at home. I don't know how to just sit with something.","A los nueve yo era quien arreglaba todo en mi casa. Me cuesta oír un problema sin meterme."],say2:["At nine I was the one who fixed things at home. I don't know how to just sit with something.","A los nueve me tocaba arreglar todo en mi casa. Me cuesta oír un problema sin meterme."],re:["You're sitting with me now. It counts.","Ahorita estás aquí sin arreglar nada. Eso cuenta."]}]},
 {q:["The broken plate","El plato roto"],o:[
  {w:"judge",t:["Nobody yelled. Nobody talked to you for three days.","Nadie gritó. Nadie te habló en tres días."],say:["When I broke something, my house went quiet for three days. I hear that quiet everywhere.","Cuando rompía algo, en mi casa se callaban tres días. Oigo ese silencio en todos lados."],re:["That explains your face when I joke.","Eso explica tu cara cuando hago un chiste."]},
  {w:"hide",t:["Your brother took the blame. You never said it was you.","Tu hermano se echó la culpa. Nunca dijiste que fuiste tú."],say:["My brother got punished for something I did. I never told him. I never told anyone.","A mi hermano lo castigaron por algo que hice yo. Nunca se lo dije. Ni a él ni a nadie."],re:["You just did.","Me lo acabas de decir a mí."]}]},
 {q:["The first goodbye","El primer adiós"],o:[
  {w:"leave",t:["One day they stopped answering. You still don't know why.","Un día dejó de contestarte. Todavía no sabes por qué."],say:["Someone stopped answering me once. I wrote for a month. I check my phone like it's still that month.","Alguien dejó de contestarme. Le escribí un mes. Sigo viendo el teléfono como si fuera ese mes."],re:["Put it face down. I do.","Ponlo boca abajo. Como yo."]},
  {w:"judge",t:["They gave you a list of everything that was wrong with you.","Te dio una lista de todo lo que estaba mal contigo."],say:["Someone once wrote me a list of what was wrong with me. I know it by heart.","Alguien me escribió una lista de lo que estaba mal conmigo. Me la sé de memoria."],re:["Don't tell me the list. I'll make my own.","No me la digas. Yo hago la mía."]}]}];

/* o = how open she ends up, h = hurt, r = you gave something real, k = something you learned about her, p = you held on too tight */
const BEATS=[
 {id:"rain",w:"judge",f:"base",hf:"seria",d:["She was already smiling before she finished the sentence.","Ya venía sonriendo antes de terminar la frase."],
  t:["You've been staring at that speaker for five minutes. Is it that good, or are you hiding from the party?","Llevas cinco minutos viendo esa bocina. ¿Tan buena está, o te estás escondiendo de la fiesta?"],
  h:["Five minutes alone with a speaker. Nobody to talk to?","Cinco minutos a solas con una bocina. ¿No tienes con quién hablar?"],
  ho:[{t:["I was just leaving.","Ya me iba."],a:["Oh. Okay. The stairs are over there.","Ah. Bueno. La escalera está allá."],f:"seria",h:1,o:-1},{t:["I'm fine on my own.","Así estoy bien."],a:["I can see that.","Se nota."],f:"tel"}],
  to:[{t:["Both. It sounds like rain on a tin roof.","Las dos cosas. Suena a lluvia en un techo de lámina."],a:["It is rain on a tin roof. I recorded it. I'm Salomé.","Es lluvia en un techo de lámina. Yo la grabé. Soy Salomé."],f:"risa",o:1,k:"rain",j:"lluvia"},
      {t:["Hiding. Completely hiding.","Escondiéndome. Cien por ciento."],a:["Good. Me too. I'm Salomé.","Qué bueno. Yo también. Soy Salomé."],f:"risa",o:1,k:"hides",j:"escondite"},
      {t:["I happen to know a lot about speakers.","Sé bastante de bocinas."],a:["Sure you do. I'm Salomé.","Sí, claro. Soy Salomé."],f:"tel",j:"bocinas"}],
  slow:["You had to go home and think about it?","¿Te fuiste a tu casa a pensarlo?"],
  s:{a:["Okay. Mysterious. I'm Salomé.","Bueno. Con misterio. Soy Salomé."],f:"tel",j:"misterio"}},
 {id:"sit",w:"hide",f:"base",hf:"tel",d:["She moved her bag off the wall to make room for you.","Quitó su bolsa de la barda para hacerte lugar."],
  t:["Sit, it's only a little wet. So who are you when nobody needs anything from you?","Siéntate, nomás está tantito mojado. ¿Y quién eres cuando nadie te está pidiendo nada?"],
  h:["Sit. So what are you really doing up here?","Siéntate. ¿Y qué andas haciendo aquí en realidad?"],
  ho:[{t:["Nothing. Getting air.","Nada. Tomando aire."],a:["Air. Okay. There's plenty.","Aire. Bueno. Hay bastante."],f:"base",o:-1},{t:["Do you question everybody?","¿Así interrogas a todos?"],a:["Wow. No. Only the ones I sit with.","Uy. No. Sólo a quien se sienta conmigo."],f:"seria",h:1}],
  to:[{t:["Someone who walks at night with no music on.","Alguien que camina de noche sin música."],a:["No music. So you do listen.","Sin música. Entonces sí escuchas."],f:"base",o:1,r:1},
      {t:["Honestly, I'm not sure anymore.","La verdad, ya no sé."],a:["That's the first honest thing I've heard tonight.","Es la primera cosa honesta que oigo en toda la noche."],f:"base",o:1,r:1},
      {t:["Work, mostly.","Trabajo, más que nada."],a:["That's somebody needing something from you.","Eso es alguien pidiéndote algo."],f:"tel",z:["I'd rather not tell you.","Prefiero no contarte."]}],
  s:{a:["It's a hard one. I don't have my answer either.","Está difícil. Yo tampoco tengo mi respuesta."],f:"base"}},
 {id:"ride",w:"leave",f:"tel",hf:"ciudad",d:["She put the phone face down.","Puso el teléfono boca abajo."],
  t:["My ride says ten minutes. It always lies. Could be six, could be twenty.","La app dice que diez minutos. Siempre miente. Pueden ser seis, pueden ser veinte."],
  h:["My ride is almost here. Finally.","Ya casi llega mi carro. Por fin."],
  ho:[{t:["You should go down so you don't miss it.","Deberías bajar para que no se te vaya."],a:["Right. Maybe I should.","Sí. A lo mejor debería."],f:"seria",h:1,o:-1},{t:["Already? Everyone always leaves early.","¿Ya? Todo mundo se va siempre temprano."],a:["I didn't say I was leaving.","Yo no dije que me iba."],f:"tel",p:1}],
  to:[{t:["Then let's use the six.","Entonces hay que usar los seis."],a:["The six. Okay, {joke}. Go.","Los seis. Va, {joke}. Empieza."],f:"risa",o:1,z:["Six minutes is plenty.","Con seis minutos me basta."]},
      {t:["Which one do you want it to be?","¿Y tú cuántos quieres que sean?"],a:["Ask me in five.","Pregúntame en cinco."],f:"base",o:1,k:"twenty"},
      {t:["I could drive you home.","Yo te puedo llevar."],a:["That's kind. No.","Qué amable. No."],f:"tel",p:1,z:["You can't get home by yourself.","Sola no puedes llegar a tu casa."]}],
  s:{a:["Anyway. It lies.","En fin. Miente."],f:"tel"}},
 {id:"loss",w:"fix",f:"manos",hf:"manos",d:["Her thumb goes up and down the cable. It isn't plugged into anything.","Sube y baja el pulgar por un cable que no está conectado a nada."],
  t:["I lost a year of recordings today. The drive died this morning. Nobody downstairs knows.","Hoy perdí un año de grabaciones. El disco se murió en la mañana. Nadie de allá abajo sabe."],
  h:["My drive died and I lost a year of work. What am I supposed to do?","Se me murió el disco y perdí un año de trabajo. ¿Y ahora qué hago?"],
  ho:[{t:["I know someone who recovers drives.","Conozco a alguien que recupera discos."],a:["Everybody knows someone.","Todo mundo conoce a alguien."],f:"seria",h:1,x:1,z:["This is easy to fix. Why haven't you?","Eso se arregla fácil. ¿Por qué no lo has hecho?"]},{t:["Did you have a backup?","¿Tenías respaldo?"],a:["No. I did not have a backup.","No. No tenía respaldo."],f:"seria",h:1,x:1,z:["This is your fault.","Es culpa tuya."]}],
  to:[{t:["What was on it?","¿Qué había ahí?"],a:["My grandmother's kitchen. The five a.m. bus. People I can't record again.","La cocina de mi abuela. El camión de las cinco de la mañana. Gente que ya no puedo volver a grabar."],f:"manos",o:2,l:1,k:"kitchen",z:["Was it important, at least?","¿Y por lo menos era importante?"]},
      {t:["A whole year. I'm sorry.","Un año entero. Lo siento."],a:["Yeah. A whole year.","Sí. Un año entero."],f:"manos",o:1,l:1,z:["You wasted a whole year.","Tiraste un año entero."]},
      {t:["You'll make better ones.","Vas a hacer unas mejores."],a:["You sound like my mother.","Ya hablas como mi mamá."],f:"seria",h:1,z:["The old ones weren't that good.","Las otras no eran tan buenas."]}],
  s:{a:["Thank you for not saying anything.","Gracias por no decir nada."],f:"base",o:2,l:1,k:"quiet"}},
 {id:"city",w:"judge",f:"base",hf:"seria",d:["She says it low, and she doesn't look away.","Lo dice bajito y no te quita los ojos de encima."],
  t:["You do this thing. When it gets real, you look at the city.","Tienes una maña. Cuando la cosa se pone seria, volteas a ver la ciudad."],
  h:["You're not even here. It's exhausting.","Ni siquiera estás aquí. Qué cansancio."],
  ho:[{t:["Sorry. I'll leave you alone.","Perdón. Te dejo en paz."],a:["That is exactly the thing.","Esa es exactamente la maña."],f:"seria",h:1},{t:["You met me six minutes ago.","Me conoces desde hace seis minutos."],a:["True. My mistake.","Cierto. Mi error."],f:"seria",o:-1}],
  to:[{t:["I do. I'm doing it right now.","Sí. Lo estoy haciendo ahorita."],a:["I saw. It is a nice city, though.","Ya vi. Pero sí está bonita la ciudad."],a0:["You're not, though. Not right now.","No. Ahorita no lo estás haciendo."],f:"risa",o:1,r:1},
      {t:["And what do you do?","¿Y tú qué haces?"],a:["I put my headphones on. No music. Just so nobody talks.","Me pongo los audífonos. Sin música. Para que nadie me hable."],f:"base",o:1,k:"phones"},
      {t:["It's a good view.","Está buena la vista."],a:["Mm.","Mm."],f:"ciudad",z:["I'd rather look at anything else.","Prefiero ver cualquier otra cosa."]}],
  s:{a:["There. You just did it.","Ahí está. Lo acabas de hacer."],f:"risa"}},
 {id:"give",w:"hide",f:"base",hf:"seria",d:["She lifts one side of the headphones and doesn't put it on.","Levanta un lado de los audífonos y no se lo pone."],
  t:["Tell me something nobody down there knows. I already gave you mine.","Dime algo que nadie de allá abajo sepa. Yo ya te conté lo mío."],
  h:["Your turn. Prove you're worth the time.","Te toca. Demuestra que vales la pena."],
  ho:[{t:["I don't really do that.","No soy de contar esas cosas."],a:["Okay. I did, though.","Bueno. Pero yo sí te conté."],f:"seria",h:1,o:-1},{t:["What do you want to hear?","¿Qué quieres oír?"],a:["Not that.","Eso no."],f:"seria",h:1}],
  to:"book",
  s:{a:["You don't have to.","No es a fuerza."],f:"base"}},
 {id:"end",w:"leave",f:"ciudad",hf:"ciudad",d:["Headlights cross the wall. She hasn't stood up.","Unos faros cruzan la barda. No se ha levantado."],
  t:["That's me down there.","Ese de abajo es el mío."],
  h:["Well. That's it, then.","Bueno. Pues ya fue todo."],
  ho:[{t:["Goodbye, Salomé.","Adiós, Salomé."],e:"bye"},{t:["Stay. Five more minutes.","Quédate. Cinco minutos más."],p:1,e:"stay"}],
  to:[{t:["I'd like to hear the rain one again. With you.","Me gustaría volver a oír la de la lluvia. Contigo."],o:1,e:"ask"},{t:["Go. Tell me tomorrow if it lied.","Ve. Mañana me cuentas si mintió."],o:1,e:"free",z:["Go already.","Ya vete."]},{t:["Stay. Five more minutes.","Quédate. Cinco minutos más."],p:1,e:"stay"}],
  s:{e:"quiet"}}];
/* once a night the noise downstairs eats a word, and what you hear makes no sense at all. Answering it seriously is the joke */
const FUN={
 sit:{h:["Sit, it's only a little upset. So who are you when nobody needs anything from you?","Siéntate, nomás está tantito enojado. ¿Y quién eres cuando nadie te está pidiendo nada?"],
  ho:[{t:["Who's upset? The wall?","¿Quién está enojado? ¿La barda?"],a:["Wet. The wall is wet. Although, now that you mention it.","Mojado. Está mojado. Aunque, ahora que lo dices."],f:"risa",o:1},{t:["I'll sit down carefully, then.","Entonces me siento con cuidado."],a:["It's a wall. It forgives.","Es una barda. Perdona."],f:"risa"}]},
 ride:{h:["My ride says ten minotaurs. They always lie. Could be six, could be twenty.","La app dice que diez mininos. Siempre mienten. Pueden ser seis, pueden ser veinte."],
  ho:[{t:["Twenty won't fit in the car.","Veinte no caben en el carro."],a:["Twenty what?","¿Veinte qué?"],f:"risa",o:1},{t:["Do they bite?","¿Arañan?"],a:["The minutes? All the time.","¿Los minutos? Todo el tiempo."],f:"risa",o:1,k:"twenty"}]},
 loss:{h:["I lost a year of recordings today. Clive died this morning. Nobody downstairs knows.","Hoy perdí un año de grabaciones. Francisco se murió en la mañana. Nadie de allá abajo sabe."],
  ho:[{t:["When is the funeral?","¿Cuándo es el entierro?"],a:["For the drive? You know what? It should have one.","¿Del disco? ¿Sabes qué? Sí se merece uno."],f:"risa",o:1,l:1},{t:["How old was he?","¿Cuántos años tenía?"],a:["The drive? Eleven months. It had my whole year in it.","¿El disco? Once meses. Traía todo mi año."],f:"risa",o:1,l:1}]},
 city:{h:["You do this thing. When it gets real, you look for the kitty.","Tienes una maña. Cuando la cosa se pone seria, volteas a ver a la Trinidad."],
  ho:[{t:["There's a kitty?","¿Quién es Trinidad?"],a:["City. The city. And there, you just looked.","Ciudad. La ciudad. Y mira, ya volteaste."],f:"risa",o:1},{t:["I'd recognize it anywhere.","Yo la conozco."],a:["No, you don't. The city. The one you're looking at.","No es cierto. La ciudad. La que estás viendo."],f:"risa"}]}};
const JOKE={bocinas:["speaker expert","especialista en bocinas"],escondite:["hiding colleague","colega de escondite"],lluvia:["tin-roof ears","oído de lámina"],rincon:["corner detective","detective de rincones"],misterio:["mystery","misterio"]};
const FACTS={cable:["The cable belongs to the drive that died.","El cable es del disco que se murió."],rain:["She recorded the rain in the speaker.","Ella grabó la lluvia de la bocina."],hides:["She goes to parties and hides on the roof.","Va a las fiestas y se esconde en la azotea."],twenty:["She wanted it to be twenty minutes.","Quería que fueran veinte minutos."],kitchen:["Her grandmother's kitchen was on that drive.","En ese disco estaba la cocina de su abuela."],quiet:["She'd rather have quiet than advice.","Prefiere silencio a consejos."],phones:["The headphones are for keeping people out.","Los audífonos son para que nadie le hable."]};
const ENDS={
 bus:{win:1,t:["She let the ride go","Dejó ir el carro"],pre:["Here. This is the one that survived.","Toma. Esta es la que sobrevivió."],a:["Tomorrow at five I'm recording that bus again. Someone has to hold the microphone.","Mañana a las cinco grabo otra vez ese camión. Alguien tiene que detener el micrófono."],w:["You asked what she lost. Nobody else did.","Le preguntaste qué había perdido. Nadie más lo hizo."]},
 phones:{win:1,t:["She let the ride go","Dejó ir el carro"],a:["Here. This is the one that survived.","Toma. Esta es la que sobrevivió."],w:["The headphones are for keeping people out. She handed them to you.","Los audífonos son para que nadie le hable. Te los dio a ti."]},
 turn:{win:1,t:["She came back","Se regresó"],a:["You were supposed to ask me. Thursday. Bring ears.","Se supone que me ibas a preguntar. El jueves. Trae oídos."],w:["You gave up on it before she did.","Tú te rendiste antes que ella."]},
 fixer:{t:["She took the ride","Se fue en el carro"],w:["She told you she lost a year. You handed her a solution.","Te contó que perdió un año. Le diste una solución."]},
 hurt:{t:["She took the ride","Se fue en el carro"],w:["You kept answering things she never said.","Le contestaste cosas que nunca dijo."]},
 held:{t:["She took the ride","Se fue en el carro"],w:["You tried to keep her every time she looked at the street.","La quisiste detener cada vez que vio la calle."]},
 closed:{t:["She took the ride","Se fue en el carro"],w:["She told you a secret. She left without one of yours.","Te dijo algo de verdad. Se fue sin nada tuyo."]},
 nice:{t:["She took the ride","Se fue en el carro"],w:["It was a nice chat. She has had a lot of those.","Fue una plática agradable. Ha tenido muchas."]},
 gone:{t:["She took the ride","Se fue en el carro"],w:["You drifted off so often she stopped waiting for you.","Te fuiste tantas veces a pensar que dejó de esperarte."]}};
/* where you can look: x,y in % of the picture; img = close-up; away = looking at it is looking away from her */
const SPOTS={
 bulb:{x:11,y:19,n:["The bulb","El foco"],t:["It jumps with the bass. Downstairs they are still dancing.","Brinca con los bajos. Allá abajo siguen bailando."]},
 speaker:{x:32,y:48,img:"azotea",n:["The speaker","La bocina"],t:["A small old speaker on the wall. It isn't playing music. It's rain.","Una bocina vieja en la barda. No está tocando música. Es lluvia."]},
 phones:{x:54,y:72,n:["Her headphones","Sus audífonos"],t:["Around her neck. They are not plugged into anything.","Colgados del cuello. No están conectados a nada."]},
 phone:{x:55,y:75,img:"tel",n:["Her phone","Su teléfono"],t:["Held against her jacket, face down. It has buzzed three times.","Contra la chamarra, boca abajo. Ya vibró tres veces."]},
 cable:{x:55,y:82,img:"manos",n:["Her hands","Sus manos"],t:["A thin cable, wound around one finger. She's been winding it since you sat down.","Un cable delgado, enredado en un dedo. Lleva así desde que llegaste."]},
 car:{x:40,y:48,img:"calle",n:["The street","La calle"],t:["A car with its lights on, four floors down. Nobody gets out.","Un carro con las luces prendidas, cuatro pisos abajo. Nadie se baja."]},
 stairs:{x:88,y:38,img:"azotea",n:["The door","La puerta"],t:["The door to the stairs is open. She hasn't looked at it once.","La puerta de la escalera está abierta. No la ha volteado a ver ni una vez."]},
 city:{x:86,y:26,away:1,n:["The city","La ciudad"],t:["The city. Easier to look at than her.","La ciudad. Es más fácil verla que verla a ella."]}};
SPOTS.stairs.img="pierde0";
/* framing of each moment: x, y, zoom. AWAY: what you see while a minute goes by before it */
const FRAME={sit:[.51,.4,1.12],ride:[.53,.5,1.1],loss:[.52,.5,1.18],city:[.51,.37,1.34],give:[.51,.42,1.18]};
const AWAY={sit:["azotea",.33,.5,1.9],ride:["pierde0",.62,.3,1.9],loss:["manos",.54,.84,2.2],city:["pierde0",.12,.2,2],give:["azotea",.62,.62,1.6],end:["calle",.42,.45,1.35]};
const LOOK={rain:["bulb","speaker","city"],sit:["phones","bulb","city"],ride:["phone","city"],loss:["cable","phone","city"],city:["phones","city"],give:["phones","cable","city"],end:["stairs","car"]};
/* noticing something opens an answer you didn't have */
const SEEN={
 rain:{s:"bulb",t:["You found the only quiet corner.","Encontraste el único rincón callado."],a:["Took me an hour. Don't tell anyone. I'm Salomé.","Me tardé una hora. No le digas a nadie. Soy Salomé."],f:"risa",o:1,k:"hides",j:"rincon"},
 sit:{s:"phones",t:["Your headphones aren't plugged in.","Tus audífonos no están conectados."],a:["You're the first one to notice. They're so nobody talks to me.","Nadie se había dado cuenta. Son para que nadie me hable."],f:"risa",o:1,k:"phones"},
 ride:{s:"phone",t:["It buzzed three times and you didn't turn it over.","Vibró tres veces y no lo volteaste."],a:["It was a bad day. Ask me in a minute.","Fue un mal día. Pregúntame en un minuto."],f:"ciudad",o:1,k:"twenty"},
 loss:{s:"cable",t:["Is that the cable from the drive?","¿Ese es el cable del disco?"],a:["Yeah. I don't know why I brought it.","Sí. No sé para qué me lo traje."],f:"manos",o:2,l:1,k:"cable"},
 city:{s:"phones",t:["You hide too. Behind those.","Tú también te escondes. Detrás de esos."],a:["Fair. We can take turns.","Bueno, sí. Nos turnamos."],f:"risa",o:1,k:"phones"},
 give:{s:"phones",t:["Can I hear what's on them?","¿Puedo oír qué traen?"],a:["Nothing. That's my secret. Now yours.","Nada. Ese es mi secreto. Ahora el tuyo."],f:"risa",o:1,k:"phones"},
 end:{s:"stairs",t:["You haven't looked at the door.","No has volteado a ver la puerta."],o:1,e:"ask"}};
/* Teo means well. Odd nights he is right, even nights he is wrong. */
const TEO={who:"Teo",
 go:["Hey, it's Teo, your friend. Salomé is alone on the roof and her ride comes in eight minutes. Go up and give her a reason to see you again.","Soy Teo, tu amigo. Salomé está sola en la azotea. Pidió carro y llega en ocho minutos. Sube y dale una razón para volver a verte."],
 go2:["She's up there again. Eight minutes. You know what to do.","Ahí está otra vez. Ocho minutos. Ya sabes."],
 tip:[["Heard she had a terrible day. I wouldn't ask about it.","Oí que tuvo un día horrible. Yo no le preguntaría nada."],["Heads up, she can't stand people who fix everything.","Ojo, no soporta a la gente que todo lo arregla."]],
 read:["Read it in front of her","Leerlo frente a ella"],leave:["Leave it in your pocket","Dejarlo guardado"],
 r1:["She waited for you to finish reading.","Esperó a que acabaras de leer."],r0:["She saw you let it buzz.","Vio que lo dejaste vibrar."]};
/* a day later: what that night left behind */
const LATER={
 bus:{who:"Salomé",at:["Thursday, 4:31 AM","jueves, 4:31 AM"],t:["Corner of the bakery, {joke}. The bus won't wait. I might.","La esquina de la panadería, {joke}. El camión no espera. Yo a lo mejor sí."]},
 phones:{who:"Salomé",at:["Thursday, 7:10 PM","jueves, 7:10 PM"],t:["Track 9 has no name, {joke}. Tell me what you hear and I'll write it down.","La pista 9 no tiene nombre, {joke}. Dime qué oyes y se lo pongo."]},
 turn:{who:"Salomé",at:["Thursday, 6:02 PM","jueves, 6:02 PM"],t:["Still Thursday where you are, {joke}? Come down.","¿Allá también es jueves, {joke}? Baja."]},
 fixer:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She got three numbers for people who fix drives. She says nobody asked what was on it.","Le pasaron tres teléfonos de gente que arregla discos. Dice que nadie le preguntó qué había ahí."]},
 hurt:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She says you kept answering somebody else. Who was it?","Dice que le contestabas a otra persona. ¿A quién?"]},
 held:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She told her driver to go around the block once. You were still talking.","Le pidió al chofer dar una vuelta a la cuadra. Tú seguías hablando."]},
 closed:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She asked me what you're like. I thought you two had talked.","Me preguntó cómo eres. Yo creí que habían platicado."]},
 nice:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["I asked about you. She said: who? And then: oh, yes, nice.","Le pregunté por ti. Dijo: ¿quién? Y luego: ah, sí, amable."]},
 gone:{who:"Teo",at:["Thursday, 11:20 AM","jueves, 11:20 AM"],t:["She asked if you were okay. I told her you do that.","Me preguntó si estabas bien. Le dije que así te vas a veces."]}};
const CHAPTERS=[{i:"azotea",t:["One night","Una noche"],d:["Seven moments on a roof before her ride comes.","Siete momentos en una azotea antes de que llegue su carro."]},{i:"audifonos",t:["Thursday","El jueves"],d:["Record the five o'clock bus. Someone is late.","Grabar el camión de las cinco. Alguien llega tarde."]},{i:"m2",t:["The kitchen","La cocina"],d:["You meet her family and fix something that wasn't yours.","Conoces a su familia y arreglas algo que no era tuyo."]},{i:"m3",t:["The silence","El silencio"],d:["The first fight, from both sides.","El primer pleito, desde los dos lados."]},{i:"calle",t:["Staying","Quedarse"],d:["A job far away. Ask her to stay, let her go, or go with her.","Un trabajo lejos. Pedir, soltar o irse también."]}];
const SHORT={leave:["You hear goodbyes","Oyes despedidas"],judge:["You hear verdicts","Oyes sentencias"],hide:["You hear interrogations","Oyes interrogatorios"],fix:["You hear requests","Oyes encargos"],rain:["She recorded the rain","Grabó la lluvia"],hides:["She hides at parties","Se esconde en las fiestas"],twenty:["She wanted twenty minutes","Quería veinte minutos"],kitchen:["Her grandmother's kitchen","La cocina de su abuela"],quiet:["Quiet over advice","Silencio, no consejos"],phones:["Headphones, no music","Audífonos sin música"],cable:["The cable from the drive","El cable del disco"]};
const UI={left:["# minutes left","Faltan # minutos"],left1:["1 minute left","Falta 1 minuto"],here:["Her ride is here","Ya llegó su carro"],
 cont:["Continue","Continuar"],neu:["New night","Noche nueva"],chap:["Chapters","Capítulos"],know:["What you know","Lo que sabes"],set:["Settings","Ajustes"],
 tag:["She says one thing. You hear another. Her ride comes in eight minutes.","Ella dice una cosa. Tú oyes otra. Su carro llega en ocho minutos."],play1:["Play","Jugar"],how:["How to play","Cómo se juega"],
 howL:[{t:["The goal","La meta"],d:["Give Salomé a reason to see you again before her ride gets here. The two dots under the road show how close you two are.","Dale a Salomé una razón para volver a verte antes de que llegue su carro. Los dos puntos bajo el camino muestran qué tan cerca están."]},{t:["Say","Decir"],d:["Pick a reply. She reacts, and she remembers.","Escoge qué contestar. Ella reacciona y se acuerda."]},{t:["Hear her right","Oír bien"],d:["The pink label means you may have misheard. Press and hold her face to hear what she really said. It costs a minute, and from the third time on, she notices you drifting off.","La etiqueta rosa quiere decir que quizá oíste mal. Mantén presionado sobre su cara para oír lo que sí dijo. Cuesta un minuto, y desde la tercera vez ella siente que te vas."]},{t:["Look around","Ver sus cosas"],d:["Look around. What you notice gives you new answers. The first look is free; after that she notices.","Mira sus cosas. Lo que notas te da respuestas nuevas. La primera mirada es gratis; después se da cuenta."]},{t:["Stay quiet","Callar"],d:["Silence is an answer too. Sometimes the best one.","El silencio también contesta. A veces es lo mejor."]}],
 album:["Keep one photo. The other falls out of the album.","Escoge la foto que se queda. La otra se cae del álbum."],
 up:["Go up","Subir"],goal:["Get closer to her before her ride comes","Acércate a ella antes de que llegue su carro"],goalS:["Get closer before her ride","Acércate antes del carro"],closer:["You got closer.","Se acercaron."],farther:["You drifted apart.","Se alejaron."],
 look:["Look around","Ver sus cosas"],hold:["Hear her right, 1 min","Oír bien, 1 min"],holdS:["Hold","Sostener"],say:["Say","Decir"],quiet:["Stay quiet","Callar"],quietS:["Quiet","Callar"],back:["Back to her","Volver con ella"],
 heard:["What you think she said","Lo que creíste oír"],said:["What she said","Lo que sí dijo"],
 tSay:["Choose what you say to her.","Escoge qué le dices."],
 tHold:["You may have misheard. Keep your finger on her face to hear what she really said. It costs 1 minute.","Quizá oíste mal. Deja el dedo en su cara para oír lo que sí dijo. Cuesta 1 minuto."],
 tHoldK:["You may have misheard. Press and hold her face or the space bar to hear what she really said. It costs 1 minute.","Quizá oíste mal. Mantén presionado sobre su cara, o la barra espaciadora, para oír lo que sí dijo. Cuesta 1 minuto."],
 tNow:["You misheard her. These replies are new.","La habías oído mal. Estas respuestas son nuevas."],
 tLook:["New: “Look around”. What you notice gives you another reply. One look is free; look again and she notices.","Nuevo: «Ver sus cosas». Lo que notes te da otra respuesta. Una vez es gratis; si miras más, se da cuenta."],
 tQuiet:["New: you can also stay quiet. Sometimes it helps more than talking.","Nuevo: también puedes callarte. A veces ayuda más que hablar."],
 cost:["Holding her gaze takes a minute. The ride is closer.","Sostener la mirada toma un minuto. El carro está más cerca."],slow:["You took too long, so you said nothing.","Te tardaste y quedó en silencio."],
 why:["She never said that. Which memory made you hear it? It decides what else you will mishear tonight.","Ella nunca dijo eso. ¿Cuál recuerdo te lo hizo oír? De eso depende qué más vas a oír mal hoy."],album2:["And which one of these? She will never see them.","¿Y cuál de estos? Ella nunca los verá."],
 lookAt:["Pick something to look at.","Escoge qué mirar."],tutSay:["Choose what to say, or look around first.","Escoge qué decir, o mira primero a tu alrededor."],tutLook:["Look at things. What you notice opens new answers.","Mira las cosas. Lo que notas abre respuestas nuevas."],
 tutHold:["That came out crooked. Press and hold on her eyes to hear what she really said.","Eso se oyó chueco. Mantén presionado sobre sus ojos para oír lo que de verdad dijo."],
 lock:["Hear her right to unlock this","Se abre si la oyes bien"],lockT:["You misheard her. Press and hold her face first.","La oíste mal. Primero mantén presionado sobre su cara."],minus:["-1 min","-1 min"],near1:["You two are far apart","Están lejos"],near2:["You two are getting closer","Se están acercando"],near3:["You two are close","Están cerca"],
 keep:["Don't let go until she finishes","No sueltes hasta que termine"],rel:["That's what she said. Let go.","Eso fue lo que dijo. Suelta."],early:["You let go too soon.","Soltaste antes de tiempo."],same:["You heard her right the first time.","La habías oído bien."],over:["You stared. She looked away first.","Te le quedaste viendo de más. Ella volteó primero."],where:["“Where did you go?” She noticed you keep drifting off.","«¿A dónde te fuiste?» Notó que te vas a cada rato."],
 away:["She noticed you looking somewhere else.","Se dio cuenta de que miras a otro lado."],found:["You noticed #. There is a new reply.","Notaste #. Hay una respuesta nueva."],
 tk:["Saved in What you know.","Guardado en Lo que sabes."],th:["That one hurt.","Eso le dolió."],tx:["She wasn't asking you to fix it.","No te estaba pidiendo que lo arreglaras."],tr:["She'll remember you told her that.","Se va a acordar de que le contaste eso."],to2:["She'll remember you asked.","Se va a acordar de que preguntaste."],tq:["She'll remember you let it be quiet.","Se va a acordar de que no llenaste el silencio."],tp:["She felt you trying to keep her there.","Sintió que la querías detener."],to:["She liked that.","Le gustó."],tn:["She shrugged it off.","Lo dejó pasar."],tc:["She closed up a bit.","Se cerró un poco."],
 pause:["Pause","Pausa"],res:["Resume","Seguir"],log:["What's been said","Lo que se ha dicho"],replay:["Go back to a moment","Volver a un momento"],quit:["Back to the title screen","Volver a la pantalla de título"],home:["Home","Inicio"],games:["Games","Juegos"],gamesAll:["All the games","Todos los juegos"],homeAll:["Moki Studio home page","Portada de Moki Studio"],seen:["About this game","Ver la página del juego"],others:["Meet the other games","Conocer los otros juegos"],bk:["Back","Volver"],exitQ:["Leave the game?","¿Salir del juego?"],freshQ:["You have a night in progress","Tienes una noche a medias"],freshD:["Starting a new night erases it. You keep your endings and what you know.","Si empiezas otra, esa se borra. Los finales y lo que ya sabes se quedan."],freshY:["Start a new night","Empezar otra"],exit:["Leave the game","Salir del juego"],exitD:["Your night is saved in this browser.","Tu noche se queda guardada en este navegador."],then:["What now?","¿Y ahora?"],saved:["Saved","Guardado"],
 big:["Large text","Texto grande"],calm:["No rush","Sin prisa"],calmD:["No timers. One tap is enough to hear her right.","Sin límite de tiempo. Con un toque basta para oír bien."],snd:["Sound","Sonido"],lang:["Español","English"],on:["On","Sí"],off:["Off","No"],
 voice:["Her voice is in English.","Su voz está en inglés, con texto en español."],
 you:["You","Tú"],her:["Salomé","Salomé"],fog:["Not yet","Todavía no"],treeD:["It fills in with what you notice and what you say.","Se destapa con lo que notas y lo que dices."],
 map:["Your night","Tu noche"],mapD:["Tap a moment to live it again.","Toca un momento para volver a vivirlo."],cmp2:["What you said and what she heard","Lo que dijiste y lo que ella oyó"],cmp2D:["She mishears too. You just couldn't see it.","Ella también oye mal. Nada más que tú no lo veías."],cmp:["What you heard and what she said","Lo que oíste y lo que dijo"],never:["You never found out what she said.","Nunca supiste qué dijo."],clean:["Tonight you heard all of it.","Esta noche la oíste completa."],
 ends:["endings","finales"],of:["of","de"],again:["Another night, other photos","Otra noche, otras fotos"],retry:["Same photos, one more try","Las mismas fotos, otro intento"],next:["Chapter 2 comes later.","El capítulo 2 viene después."],soon:["Coming later","Viene después"],play:["Play","Jugar"],best:["Endings found","Finales encontrados"],
 fic:["Salomé and everyone else here are fictional. The images and voice were made with AI.","Salomé y todo lo de aquí es inventado. Las imágenes y la voz se hicieron con IA."],by:["A Moki Studio game","Un juego de Moki Studio"]};
if(typeof module!=="undefined")module.exports={GAME,W,FUN,JOKE,BOOK,BEATS,FACTS,ENDS,SPOTS,LOOK,SEEN,TEO,LATER,CHAPTERS,SHORT,UI};
