(function(){"use strict";
/* Between Two. Chapter 5, Staying. Every text is [English, Spanish].
   New action: Agree. Instead of answering you write a line on the paper. Only three fit. */
const C5=(()=>{
/* ---------- the lines of the paper ----------
   of: whose need it covers (her, you, both). bad: written from something misheard. fun: misheard, but she keeps it as a joke */
const LINES={
 fear:{of:"her",t:["If one of us gets scared, we say it. Nobody fixes it.","Si a alguien le da miedo, lo dice. Y nadie se lo arregla."],sh:["we say it when we're scared","decir cuando dé miedo"]},
 rec:{of:"her",t:["You keep recording. Here or there.","Tú sigues grabando. Aquí o allá."],sh:["you keep recording","que sigas grabando"]},
 once:{of:"both",t:["A year is a year. Then we ask again, together.","Un año es un año. Luego nos volvemos a preguntar."],sh:["in a year, we ask again","al año, volver a preguntar"]},
 ten:{of:"her",t:["Ten minutes of sound a night. No talking.","Diez minutos de sonido cada noche. Sin hablar."],sh:["ten minutes of sound a night","diez minutos de sonido"]},
 before:{of:"both",t:["If one of us can't keep a promise, we say so before. Not after.","Si alguien no va a poder cumplir, avisa antes. No después."],sh:["we say so before, not after","avisar antes, no después"]},
 need_leave:{of:"you",t:["If you ever want to leave me, tell me to my face.","Si un día me quieres dejar, me lo dices de frente."],sh:["if you leave me, face to face","si me quieres dejar, de frente"]},
 need_judge:{of:"you",t:["If something bothers you, tell me that day. No lists.","Lo que te moleste me lo dices ese día. Sin listas."],sh:["say it that day, no lists","decirlo ese día, sin listas"]},
 need_hide:{of:"you",t:["When I say I'm fine, ask me again. Once.","Cuando diga que estoy bien, pregúntame otra vez."],sh:["ask me twice if I'm fine","preguntarme dos veces"]},
 need_fix:{of:"you",t:["Tell me when you want help and when you want company.","Dime cuándo quieres ayuda y cuándo compañía."],sh:["help or company, say which","decir si es ayuda o compañía"]},
 x_fear:{bad:1,is:"fear",t:["I'll decide for you.","Yo decido por ti."],sh:["I decide for you","yo decido por ti"]},
 x_once:{bad:1,is:"once",t:["Nobody waits for anybody.","Nadie espera a nadie."],sh:["nobody waits for anybody","nadie espera a nadie"]},
 x_before:{bad:1,is:"before",t:["I will never let you down. Ever.","Nunca te voy a fallar. Nunca."],sh:["I never let you down","nunca fallarte"]},
 x_need:{bad:1,is:"need",t:["Don't worry about me.","Por mí no te preocupes."],sh:["don't worry about me","por mí no te preocupes"]},
 f_rec:{fun:1,of:"her",is:"rec",t:["Warren gets a proper goodbye.","A la sirena se le hace su despedida."],sh:["Warren's goodbye","la despedida de la sirena"]},
 f_ten:{fun:1,of:"her",is:"ten",t:["Ten mittens. No talking.","Diez menudos. Sin hablar."],sh:["ten mittens","diez menudos"]}};
const W4=["leave","judge","hide","fix"];

/* a write option: picking it puts the line on the paper */
const wr=(line,a,x)=>Object.assign({line,t:LINES[line].t,a},x);

/* the fifth moment depends on whether you kept your word in the chapters before */
const WORD={
 kept:{id:"c5_word",w:"judge",f:"risa",hf:"seria",d:["She laughs before she gets to it.","Se ríe antes de decirlo."],
  t:["Everything you said you'd do, you did. It's very inconvenient tonight.","Todo lo que me has prometido lo has cumplido. Hoy me estorba muchísimo."],
  h:["You do everything right. It's exhausting.","Todo lo haces bien. Qué cansancio."],
  ho:[wr("x_before",["“Never” is a lot of days.","«Nunca» son muchos días."],{f:"seria",o:-1}),
      {t:["Somebody has to.","Alguien tiene que hacerlo."],a:["Wow. Okay.","Uy. Bueno."],f:"seria",h:1},
      {t:["Would you rather I didn't?","¿Preferirías que no?"],a:["No! No. I was trying to say something nice. I'm terrible at it.","¡No! No. Te quería decir algo bonito. Soy malísima."],f:"tel"}],
  to:[{t:["Inconvenient how?","¿Cómo que te estorba?"],a:["If you promise me something tonight, I'm going to believe you.","Que si hoy me prometes algo, te lo creo."],f:"base",o:1,l:1},
      {t:["I was scared every single time.","Me dio miedo todas las veces."],a:["You never said. I would have brought coffee.","Nunca me dijiste. Hubiera llevado café."],f:"risa",o:1,r:1},
      wr("before",["Before. Yes. Even if it's five minutes before.","Antes. Sí. Aunque sea cinco minutos antes."],{f:"base",o:1})],
  s:{a:["You're blushing. In the dark, but you are.","Te pusiste como jitomate. Está oscuro, pero se ve."],f:"risa"}},
 broken:{id:"c5_word",w:"judge",f:"seria",hf:"seria",d:["She doesn't raise her voice. She never does.","No levanta la voz. Nunca la levanta."],
  t:["You promised me something once and it didn't happen. I keep thinking about it tonight.","Una vez me prometiste algo y me quedé esperando. Hoy me acordé."],
  h:["You always let me down. I'm used to it.","Siempre me fallas. Ya me acostumbré."],
  ho:[{t:["That's not fair.","Qué injusto."],a:["I said once.","Dije una vez."],f:"seria",h:1},
      wr("x_before",["Don't write never. Write Thursday.","No pongas «nunca». Pon «el jueves»."],{f:"seria",o:-1}),
      {t:["Then what am I doing up here?","¿Entonces qué hago aquí arriba?"],a:["I was about to ask you.","Eso te iba a preguntar."],f:"tel",o:-1}],
  to:[{t:["I won't let you down again.","No te vuelvo a fallar."],a:["Don't tell me that. Tell me something smaller.","No me digas eso. Dime algo más chiquito."],f:"tel",p:1},
      {t:["It didn't, and I never warned you. That was on me.","No cumplí y tampoco te avisé. Eso fue culpa mía."],a:["That. That's all I wanted that day.","Eso. Nada más eso quería ese día."],f:"base",o:1,r:1,own:1},
      wr("before",["Before. Yes. Even if it's five minutes before.","Antes. Sí. Aunque sea cinco minutos antes."],{f:"base",o:1})],
  s:{a:["Okay. At least you didn't make something up.","Bueno. Por lo menos no inventaste nada."],f:"base"}},
 none:{id:"c5_word",w:"judge",f:"base",hf:"seria",d:["She's counting something on her fingers, low, where she thinks you can't see.","Está contando algo con los dedos, abajo, donde cree que no la ves."],
  t:["We work at night, you and me. I don't know if we work on Tuesdays.","Tú y yo funcionamos de noche. No sé si funcionamos en martes."],
  h:["We only work at night, you and me. In daylight, forget it.","Tú y yo nomás funcionamos de noche. De día, ni al caso."],
  ho:[{t:["Then let's leave it here.","Entonces hasta aquí."],a:["That was fast.","Qué rápido."],f:"seria",h:1},
      {t:["You've never seen me in daylight.","No me has visto de día."],a:["Is that a threat?","¿Es amenaza?"],f:"risa",o:1},
      wr("x_before",["“Never” is a lot of days.","«Nunca» son muchos días."],{f:"seria",o:-1})],
  to:[{t:["What do your Tuesdays sound like?","¿A qué suenan tus martes?"],a:["Batteries charging. And me, talking to the batteries.","A pilas cargándose. Y a mí, platicando con las pilas."],f:"risa",o:1,l:1},
      wr("before",["Before. Yes. Even if it's five minutes before.","Antes. Sí. Aunque sea cinco minutos antes."],{f:"base",o:1}),
      {t:["I'm late on Tuesdays. You should know that.","Los martes llego tarde. Para que sepas."],a:["See? That I can use.","¿Ves? Eso sí me sirve."],f:"base",o:1,r:1,own:1}],
  s:{a:["Tuesday face. There it is.","Ahí está. Cara de martes."],f:"tel"}}};

/* you two already talked about the broken promise after the fight */
const TALKED={d:["You two already talked about it. She brings it up again, more quietly.","Ya lo hablaron. Lo saca otra vez, más bajito."],t:["I still don't have an excuse.","Sigo sin tener pretexto."],a:["Good. I've run out of answers for excuses.","Mejor. Ya se me acabaron las respuestas para los pretextos."]};
WORD.talked={...WORD.broken,d:TALKED.d,to:WORD.broken.to.map(o=>o.own?{...o,t:TALKED.t,a:TALKED.a}:o)};
/* the second night she told you about the man who got on the bus. If you got it, you can put the two together yourself */
const BUS={t:["“Be right back.” That was him.","«Ahorita vengo». Era él."],a:["That's what he said on the bus. The year came later, by phone.","Eso dijo en el camión. Lo del año fue por teléfono."],f:"manos",o:2,l:1};
/* the memory you told her the first night comes back in the grey line */
const MEM=[["She remembers the janitor who waited with you.","Se acuerda del conserje que esperó contigo."],["She remembers who fixed everything at nine years old.","Se acuerda de quién arreglaba todo a los nueve años."],
 ["She remembers the three days nobody spoke to you.","Se acuerda de los tres días en que nadie te habló."],["She remembers your brother.","Se acuerda de lo de tu hermano."],
 ["She remembers the month you kept writing.","Se acuerda del mes que seguiste escribiendo."],["She remembers your list. She didn't bring one.","Se acuerda de tu lista. Ella no trae ninguna."]];
const NEED={
 leave:wr("need_leave",["To your face. Even if it takes a plane.","De frente. Aunque haya que tomar un avión."],{f:"base",o:1,r:1}),
 judge:wr("need_judge",["That day. Some of them are going to be very small.","Ese día. Te van a tocar cosas muy chiquitas."],{f:"risa",o:1,r:1}),
 hide:wr("need_hide",["So. Are you fine?","¿Estás bien?"],{f:"risa",o:1,r:1}),
 fix:wr("need_fix",["Right now: company. See? Easy.","Ahorita: compañía. ¿Ves qué fácil?"],{f:"base",o:1,r:1})};

const BEATS=[
 {id:"c5_offer",w:"fix",f:"tel",hf:"seria",d:["She's been holding the phone against her jacket since before you got here.","Trae el teléfono pegado a la chamarra desde antes de que llegaras."],
  t:["I got the job. A year on an island. I've been happy and terrified for an hour.","Me dieron el trabajo. Un año en una isla. Llevo una hora feliz y muerta de miedo."],
  h:["I got the job. A year on an island. Get me out of this.","Me dieron el trabajo. Un año en una isla. Sácame de ésta."],
  ho:[{t:["Okay. What do we tell them?","A ver. ¿Qué les decimos?"],a:["We? I haven't even said what I want.","¿Les decimos? Ni siquiera te he dicho qué quiero."],f:"seria",h:1,x:1},
      wr("x_fear",["You wrote that very fast.","Eso lo escribiste muy rápido."],{f:"seria",o:-1})],
  to:[{t:["Congratulations. You earned it.","Felicidades. Te lo ganaste."],a:["That's what people say right before they change the subject.","Eso dice la gente antes de cambiar de tema."],f:"tel"},
      {t:["Which one's winning?","¿Cuál va ganando?"],a:["Happy, right now. You're still “{joke}” in my phone, by the way.","Ahorita, feliz. Sigues en mi teléfono como «{joke}», por cierto."],f:"risa",o:1,l:1,k:"joke5"},
      wr("fear",["Oh, we're writing things down. Careful. Only three fit.","Ah, vamos a apuntar. Con cuidado, que nomás caben tres."],{f:"base",o:1})],
  s:{a:["You said nothing. Good choice.","No dijiste nada. Y estuvo bien."],f:"base",o:1}},
 {id:"c5_why",w:"judge",f:"base",hf:"base",d:["She says it like she practiced in front of a mirror.","Lo dice como si lo hubiera ensayado frente al espejo."],
  t:["It's an archive of sounds that are disappearing. They're retiring the old foghorn in March.","Es un archivo de sonidos que se están acabando. En marzo apagan la sirena del faro."],
  h:["It's an archive of sounds that are disappearing. They're retiring the old frog, Warren, in March.","Es un archivo de sonidos que se están acabando. En marzo jubilan a una sirena."],
  ho:[wr("f_rec",["I have no idea what that means and I'm not crossing it out.","¿Despedida? Es una bocina. Y no lo pienso tachar."],{f:"risa",o:1}),
      {y:1,t:["How is Warren taking it?","¿Y la sirena cómo lo está tomando?"],a:["Who's Warren? Oh. The foghorn. Badly. Thank you for asking.","¿Cuál sirena? Ah, la del faro. Pésimo. Treinta años de servicio y ni pastel."],f:"risa",o:2,k:"warren"},
      {y:1,t:["I'm not good with animals.","Yo de pescados no sé nada."],a:["It's a foghorn. You don't have to feed it.","Es con micrófono, no con limón."],f:"tel"}],
  to:[{t:["Can't you do that from here? There's plenty to record here.","¿Y eso no se puede hacer desde aquí? Aquí también hay qué grabar."],a:["The foghorn isn't here.","El faro no está aquí."],f:"seria",p:1},
      wr("rec",["I didn't ask you to write that. Leave it.","Eso no te lo pedí. Déjalo ahí."],{f:"base",o:1}),
      {t:["And after March, nobody hears it again?","¿Y después de marzo nadie la vuelve a oír?"],a:["Nobody. Unless someone gets up at five with a microphone. I know someone.","Nadie. A menos que alguien se pare a las cinco con un micrófono. Conozco a alguien."],f:"risa",o:1,l:1,k:"horn"}],
  s:{a:["It's a very specific job. I know.","Es un trabajo muy raro. Ya sé."],f:"tel"}},
 {id:"c5_father",w:"leave",f:"ciudad",hf:"ciudad",d:["She says it to the lights, not to you.","Se lo dice a las luces, no a ti."],
  t:["My father said one year, too. I was eleven. He calls on Sundays.","Mi papá también dijo que un año. Yo tenía once. Me habla los domingos."],
  h:["My father said one year and never came back. Now I get why.","Mi papá dijo que un año y nunca volvió. Ya entendí por qué."],
  ho:[{t:["So you're not coming back either.","Entonces tú tampoco vas a volver."],a:["That's the scary version. Thanks for reading it out loud.","Ésa es la versión de terror. Gracias por leerla en voz alta."],f:"seria",h:1},
      {t:["I'd understand.","Yo lo entendería."],a:["Don't be so understanding. It's cold enough up here.","No entiendas tanto. Ya bastante frío hace."],f:"tel",o:-1},
      wr("x_once",["Huh. If that's what you heard.","Ah. Si eso fue lo que oíste."],{f:"seria",o:-1})],
  to:[wr("once",["He never asked again. It just kept being one more year.","Él nunca volvió a preguntar. Siempre faltaba un año más."],{f:"base",o:1}),
      {t:["You're not him.","Tú no eres él."],a:["He wasn't him either, when he left.","Él tampoco era así cuando se fue."],f:"ciudad"},
      {t:["What do you two talk about on Sundays?","¿De qué hablan los domingos?"],a:["The weather. His, then mine. Twenty-two years of weather.","Del clima. El de allá y luego el de acá. Veintidós años de clima."],f:"manos",o:2,l:1,k:"sundays"}],
  s:{a:["Yeah. That one doesn't need an answer.","Sí. Eso no hay que contestarlo."],f:"base",o:1,l:1}},
 {id:"c5_nights",w:"fix",f:"base",hf:"base",d:["She says it like a deal. The last two words come with half a smile.","Lo dice como un trato. En lo último se le escapa media sonrisa."],
  t:["If I go, no calls. Send me ten minutes of wherever you are. No talking.","Si es de lejos, nada de llamadas. Mándame diez minutos de donde estés. Sin hablar."],
  h:["If I go, no calls. Send me ten mittens, wherever you are. No talking.","Si es de lejos, nada de llamadas. Mándame diez menudos de donde estés. Sin hablar."],
  ho:[{y:1,t:["I can't knit.","A mí el menudo no me queda."],a:["Knit? It's ten minutes. You don't even have to talk.","Son diez minutos. Y ni siquiera tienes que hablar."],f:"seria",o:-1},
      {y:1,t:["Ten? How many hands do you have?","¿Diez? ¿Con pata o sin pata?"],a:["…Minutes. Ten minutes. Although now I'm worried about my hands.","…Minutos. Diez minutos. Aunque ya se me antojó."],f:"risa",o:2,k:"mittens"},
      wr("f_ten",["You wrote… No, leave it. I want to see that arrive.","Escribiste… No, déjalo. Quiero ver cómo llega eso."],{f:"risa",o:1})],
  to:[{t:["What would yours sound like?","¿A qué sonarían los tuyos?"],a:["Wind on a door. And me, not saying I miss you.","A viento en una puerta. Y a mí, sin decir que te extraño."],f:"base",o:1,l:1},
      wr("ten",["You can hear a lot in ten minutes of someone not talking.","En diez minutos sin hablar se oye todo. Hasta el refri."],{f:"base",o:1}),
      {t:["Long distance never works.","De lejos nunca funciona."],a:["Never. Great. Good talk.","Nunca. Bueno, qué rápido acabamos."],f:"seria",h:1}],
  s:{a:["Just like that. See? You're good at it.","Así mero. ¿Ves? Sí se te da."],f:"risa",o:1,l:1}},
 WORD.none,
 {id:"c5_you",w:"hide",f:"base",hf:"seria",d:["She puts the phone away. Now she's only looking at you.","Guarda el teléfono. Ya nada más te ve a ti."],
  t:["And you? Don't tell me what's good for me. What do you need?","¿Y tú? No me digas qué me conviene. ¿Tú qué necesitas?"],
  h:["And you? What are you hiding from me? Come on, out with it.","¿Y tú? ¿Qué me estás escondiendo? Ándale, suéltalo."],
  ho:[{t:["Nothing. I'm fine.","Nada. Estoy bien."],a:["You say that the way I say my ride's two minutes away.","Lo dices como yo digo que ya viene mi carro."],f:"tel",o:-1},
      wr("x_need",["Great. Two people doing fine, at midnight, on a roof, in the cold.","Perfecto. Dos personas muy bien, de noche, en una azotea, con frío."],{f:"seria",o:-1}),
      {y:1,t:["I'm not hiding anything.","No te escondo nada."],a:["I asked what you need.","Te pregunté qué necesitas."],f:"seria",h:1}],
  to:[{t:["I need you to be happy, wherever that turns out to be.","Necesito que seas feliz, donde sea que eso te quede."],a:["That one's mine. Get your own.","De eso me encargo yo. Pide otra cosa."],f:"tel"},
      {t:["I need to not be the one who decides this.","Necesito que esto no lo decida yo."],a:["Me too. That's why there's a paper.","Yo también. Por eso hay papel."],f:"base",o:1,r:1}],
  s:{a:["I can wait. About three minutes, but I can wait.","Puedo esperar. Como tres minutos, pero puedo."],f:"base"}},
 {id:"c5_read",w:"leave",f:"base",hf:"ciudad",d:["She keeps her finger on her corner.","No quita el dedo de su esquina."],
  t:["Read it to me. Then tell me: do I stay, do I go, or are you coming?","Léemelo. Y luego dime: ¿me quedo, me voy o te vienes?"],
  h:["Read it to me. Then I'm going.","Léemelo. Y ya me voy."],
  ho:[],to:[],
  s:{a:["You're thinking. Do it out loud.","Estás pensando. Hazlo en voz alta."],f:"tel"}},
 {id:"c5_end",w:"hide",f:"tel",hf:"tel",d:["The message is written. Her thumb is over Send.","El mensaje ya está escrito. Trae el pulgar sobre Enviar."],
  t:["It's almost midnight. So?","Ya casi es medianoche. ¿Entonces?"],
  h:["It's almost midnight. You decide.","Ya casi es medianoche. Tú decides."],
  ho:[],to:[],
  s:{e:"quiet"}}];

/* ---------- the four ways out. None is the right one ---------- */
const DIR={
 stay:{t:["Stay. I'm asking you to.","Quédate. Te lo estoy pidiendo."],key:["rec"]},
 far:{t:["Go. We'll do long distance.","Vete. Y seguimos de lejos."],key:["ten","once"]},
 along:{t:["I'm coming with you.","Me voy contigo."],key:["need"]},
 bye:{t:["Go. And let's say goodbye properly.","Vete. Y nos despedimos bien."],key:[]}};
const SIGN={stay:["Sign it, and ask her to stay.","Firmar y pedirle que se quede."],far:["Sign it, and go long distance.","Firmar y seguir de lejos."],along:["Sign it, and go with her.","Firmar e irte con ella."],bye:["Sign it, and say goodbye.","Firmar y despedirse."]};
/* what she says when you read her the paper: the first thing that is missing */
const SAY={
 blank:["There's nothing written here.","Aquí no hay nada escrito."],
 mine:["Line #. I never said that.","El renglón #. Eso nunca lo dije."],
 odd:["One of these doesn't sound like me.","Aquí hay uno que no suena a mí."],
 odds:["Some of these don't sound like me.","Aquí hay varios que no suenan a mí."],
 word:["You've promised me things before. What if you can't?","Ya me habías prometido cosas. ¿Y si no puedes?"],
 stay:["And recording? If I stay, where does that go?","¿Y grabar? Si me quedo, ¿eso dónde queda?"],
 far:["Long distance how? It doesn't say.","¿De lejos cómo? Aquí no dice."],
 along:["And you? What's over there for you? It doesn't say.","¿Y tú? ¿Allá qué hay para ti? Aquí no dice."],
 you:["I kept listening for something of yours. There isn't any.","Estuve esperando a ver qué pedías tú. No pediste nada."],
 her:["This is all you. Where am I?","Aquí nada más estás tú. ¿Y yo?"],
 few:["One line. Aren't we brave.","Un solo renglón. Qué valor."],
 cold:["You read it like a lease.","Lo leíste como contrato de renta."],
 fast:["You're saying goodbye very fast.","Te estás despidiendo muy rápido."],

 yes:["I'd sign that.","Eso sí lo firmo."],
 bye:["Nobody's ever said goodbye to me on time.","Nadie se había despedido de mí a tiempo."]};

/* ---------- rules ---------- */
const on=(P,id)=>P.some(l=>l===id||(id==="need"&&/^need_/.test(l)));
/* what is wrong with this paper for this way out. null: it holds */
function flaw(N,dir,P){P=P||N.paper;const L=P.map(i=>LINES[i]),good=P.filter(i=>!LINES[i].bad&&!LINES[i].fun);
 if(!P.length)return"blank";
 if(L.some(l=>l.bad))return N.ear?"mine":"odd";
 if(dir==="bye")return N.h>1||N.o<3?"cold":!(N.r||on(P,"need"))||!N.l?"fast":null;
 if(!DIR[dir].key.some(k=>on(P,k)))return dir;
 if(N.word===false&&!N.own&&!on(P,"before"))return"word";
 if(!L.some(l=>l.of!=="her"))return"you";
 if(!L.some(l=>l.of!=="you"))return"her";
 if(P.length<2||!good.length)return"few";
 if(N.h>1||N.o<3||!N.l)return"cold";
 return null}
/* she can say no: you held on too tight, or you asked for a lot and gave little */
/* what would still be missing if the lines you misheard were not there */
const lacks=(N,dir)=>{const P=N.paper.filter(i=>!LINES[i].bad),f=P.length?flaw(N,dir,P):dir==="bye"?null:dir;return/^(stay|far|along|word|you|fast)$/.test(f||"")?f:null};
const TOO={stay:[" And what about recording?"," ¿Y grabar?"],far:[" And long distance how?"," ¿Y de lejos cómo?"],along:[" And you, over there?"," ¿Y tú, allá, qué?"]};
const refuses=(N,dir)=>(dir==="stay"||dir==="along")&&(N.p>=2||(N.o<2&&!DIR[dir].key.some(k=>on(N.paper,k))));
/* she reads the paper back to you */
function reply(N,dir){const f=flaw(N,dir);if(!f)return dir==="bye"?SAY.bye:SAY.yes;let s=f==="you"&&dir==="stay"?["You're asking me that tonight. On the page you asked for nothing.","Eso me lo pides hoy. En el papel no pediste nada."]:SAY[f];if(f!=="odd"&&f!=="mine")return s;/* she names everything that is wrong, not only the first thing */const m=TOO[lacks(N,dir)]||["",""],n=N.paper.findIndex(i=>LINES[i].bad)+1;if(N.paper.filter(i=>LINES[i].bad).length>1)s=SAY.odds;return[s[0].replace("#",n)+m[0],s[1].replace("#",n)+m[1]]}
/* writing on a full paper crosses out one line: a misheard one first, then a joke, then the oldest one that this way out does not need */
function crossed(N,line){if(N.paper.length<3)return-1;const P=N.paper;let i=P.findIndex(l=>LINES[l].bad);if(i>=0)return i;i=P.findIndex(l=>LINES[l].fun);if(i>=0)return i;const keep=N.dir?DIR[N.dir].key:[];const same=P.findIndex(l=>/^need_/.test(l)&&/^need_/.test(line));if(same>=0)return same;i=P.findIndex(l=>!keep.some(k=>l===k||(k==="need"&&/^need_/.test(l)))&&!(l==="before"&&N.word===false));return i<0?0:i}
function put(N,line){const i=crossed(N,line);if(i>=0){N.gone=N.paper[i];N.paper=N.paper.slice();N.paper.splice(i,1,line)}else{N.gone=null;N.paper=N.paper.concat(line)}}
/* how much this line helps the paper you already have. Only the automatic players read it */
const helps=(N,line)=>{const l=LINES[line];if(N.paper.includes(line)||l.bad)return-3;if(N.paper.length>=3)return l.of==="you"&&!on(N.paper,"need")?3:-2;return 3};

const bent=(N,b)=>N.w.includes(b.w);
function options(N,b,clear){
 const off=bent(N,b)&&!clear,seen=CAP.SEEN[b.id];let a;
 if(b.id==="c5_read"||(b.id==="c5_end"&&!N.dir)){const last=b.id==="c5_end";
  a=(last?["far","along","stay","bye"]:["bye","stay","along","far"]).map(d=>({t:DIR[d].t,dir:d,yes:!flaw(N,d)&&d!=="bye",a:reply(N,d),f:flaw(N,d)?"tel":"risa",v:flaw(N,d)?0:d==="bye"?1:3,...(last?{e:d}:{})}));
  if(off&&!last)a=a.map(c=>({...c,o:-1}));return a}
 if(b.id==="c5_end"){
  /* one last change: lines you heard right and left out */
  const c=N.known.filter(l=>!N.paper.includes(l)),val=l=>{const M={...N,paper:N.paper.slice()};put(M,l);return flaw(M,N.dir)?0:3};
  const good=c.filter(l=>val(l)),rest=c.filter(l=>!val(l)),pick=good.slice(0,2).concat(rest).slice(0,good.length?3:2).sort();
  a=pick.map(l=>{const i=crossed(N,l),x=i<0?null:LINES[N.paper[i]].sh,s=LINES[l].sh;return{t:x?[`Cross out “${x[0]}”. Write “${s[0]}”.`,`Tachar «${x[1]}». Poner «${s[1]}».`]:[`Add “${s[0]}”.`,`Agregar «${s[1]}».`],line:l,verb:1,e:"sign",v:flaw(N,N.dir)&&val(l)?4:0}});
  /* "You read it like a lease": the paper is fine and the night was cold. One reply says why, and signs */
  if(flaw(N,N.dir)==="cold")a.push({t:["Wait. I read it cold because I'm scared too.","Espérate. Lo leí así porque a mí también me da miedo."],e:"sign",warm:1,l:1,r:1,un:1,o:Math.max(1,3-N.o),v:4});
  a.splice(Math.min(1,a.length),0,{t:SIGN[N.dir],e:"sign",sign:1,v:flaw(N,N.dir)?0:3});return a}
 if(off)a=b.ho;else if(b.id==="c5_you"){const w=[...new Set(N.w)].slice(0,2),n=w.map(x=>NEED[x]);a=[b.to[0],n[0],b.to[1],...n.slice(1)]}else a=b.to;
 if(!off&&seen&&N.seen.includes(seen.s))a=a.concat(seen);
 return a.map(c=>{if(!c.line)return c;const i=N.paper.includes(c.line)?-1:crossed(N,c.line);return{...c,pen:1,verb:1,v:helps(N,c.line),out:i<0?null:LINES[N.paper[i]].sh}})}
/* what this moment teaches you, if you heard it right */
const YOU=BEATS.find(b=>b.id==="c5_you");
const TEACH={c5_offer:"fear",c5_why:"rec",c5_father:"once",c5_nights:"ten",c5_word:"before"};
function apply(N,c,b,clear){
 if(c.warm)N.h=Math.min(N.h,1);if(c.line){put(N,c.line);if(!N.pen1)N.pen1=b.id}if(c.dir){N.dir=c.dir;const n="need_"+N.w[0],l={word:"before",stay:"rec",far:"ten",along:n,you:n,fast:n}[lacks(N,c.dir)];if(l&&!N.known.includes(l))N.known.push(l)}if(c.own)N.own=1;if(c.x&&N.fixed)N.h++;
 const right=!bent(N,b)||clear||(!!c.t&&(b.to||[]).some(x=>x.t===c.t))||(c.line&&!LINES[c.line].bad&&!LINES[c.line].fun)||c===CAP.SEEN[b.id];
 if(right&&TEACH[b.id]&&!N.known.includes(TEACH[b.id]))N.known.push(TEACH[b.id]);
 if(right&&b.id==="c5_you")[...new Set(N.w)].slice(0,2).forEach(w=>{const l="need_"+w;if(!N.known.includes(l))N.known.push(l)})}
function ending(N,e){
 if(DIR[e])N.dir=e;N.flaw=null;N.mute=e==="quiet"&&N.dir?1:0;
 if(N.mute)return"alone";/* saying nothing is not signing */
 if(!N.dir||(N.bad||0)>=3||N.away>=5||N.h>=3)return"alone";
 if(refuses(N,N.dir))return"no";
 N.flaw=flaw(N,N.dir);return N.dir+(N.flaw?"_no":"_ok")}

const FATHER=BEATS.find(b=>b.id==="c5_father");
const CAP={n:5,key:"c5",title:["Staying","Quedarse"],cover:"azotea",
 clock:{start:50,ride:59,hour:23,label:["The island's offer expires at midnight","La isla cierra la oferta a medianoche"]},
 verb:{id:"agree",t:["Agree","Acordar"],how:["Instead of answering, write a line on the paper. Only three fit. What happens to you two depends on that paper: something of hers, something of yours.","En lugar de contestar, apunta un renglón en el papel. Nada más caben tres. De ese papel depende lo que sigue: que haya algo de ella y algo tuyo."]},
 goal:["Before midnight, write something you can both keep","Escriban algo que sí puedan cumplir, antes de medianoche"],
 intro:{who:"Teo",t:{
  win:["The people who heard Lala's kitchen on the radio called her again today. She has until midnight to answer, and she won't tell me what. She's on the roof with a pen and no paper. Bring paper.","Hoy le volvieron a llamar los que oyeron la cocina de Lala en el radio. Tiene hasta medianoche para contestar, y no me dice qué. Está en la azotea con pluma y sin papel. Llévale papel."],
  lose:["I know it's been rough with you two. The people who heard Lala's kitchen on the radio called her again today. She has until midnight to answer, and she won't tell me what. She asked me if you'd come up. I said yes. Bring paper.","Ya sé que han andado mal. Hoy le volvieron a llamar los que oyeron la cocina de Lala en el radio. Ella tiene hasta medianoche para contestar, y no me dice qué. Me preguntó si ibas a subir. Le dije que sí. Llévale papel."]}},
 BEATS,WORD,NEED,LINES,DIR,SAY,
 FACTS:{joke5:["Your nickname is still in her phone.","Tu apodo sigue en su teléfono."],warren:["The foghorn is called Warren now.","La sirena del faro ya es un personaje."],horn:["She wants the last night of the foghorn.","Quiere grabar la última noche de la sirena."],sundays:["Her father calls on Sundays. They talk about the weather.","Su papá le habla los domingos. Hablan del clima."],mittens:["You owe her ten mittens.","Le debes diez menudos."],plugged:["Tonight the headphones are plugged in.","Hoy los audífonos sí están conectados."]},
 SHORT:{joke5:["Your nickname","Tu apodo"],warren:["Warren","La sirena"],horn:["The last foghorn","La última sirena"],sundays:["Sundays, weather","Domingos y clima"],mittens:["Ten mittens","Diez menudos"],plugged:["Plugged in, finally","Por fin conectados"]},
 ENDS:{
  stay_ok:{f:"risa",win:1,t:["She stayed","Se quedó"],a:["I told them no. In a year, ask me if I was wrong.","Les dije que no. En un año me preguntas si me equivoqué."],w:["You asked her to stay, and you wrote down what she'd need.","Se lo pediste y apuntaste lo que iba a necesitar."]},
  far_ok:{f:"pierde",win:1,t:["Gone for a year","Se fue un año"],a:["It's only a year. I know how that sounds.","Es nada más un año. Ya sé cómo suena."],w:["You wrote down how to go on. And she came back on a Sunday.","Apuntaste cómo seguir. Y volvió en domingo."]},
  along_ok:{f:"gana",win:1,t:["You went with her","Te fuiste con ella"],a:["Pack something that makes noise.","Empaca algo que haga ruido."],w:["You went, and you took something of your own.","Te fuiste, y te llevaste algo tuyo."]},
  bye_ok:{f:"base",win:1,t:["You said goodbye","Se despidieron"],a:["On time. Look at us.","A tiempo. Quién nos viera."],w:["It ended and you both know why.","Se acabó, y ella y tú saben por qué."]},
  stay_no:{f:"ciudad",t:["She stayed halfway","Se quedó a medias"],w:["She stayed. She still thinks about the island.","Se quedó. Todavía piensa en la isla."]},
  far_no:{f:"pierde",t:["The distance won","Ganó la distancia"],w:["You said long distance. The paper didn't hold up that long.","Dijeron que de lejos. El papel no aguantó tanto."]},
  along_no:{f:"ciudad",t:["You never unpacked","Nunca desempacaste"],w:["You packed in one night. The paper took nine minutes.","Hiciste la maleta en una noche. El papel lo hicieron en nueve minutos."]},
  bye_no:{f:"pierde",t:["It ended","Se acabó"],w:["You said goodbye before you said the rest.","Te despediste antes de decir lo demás."]},
  no:{f:"pierde",t:["She said no","Te dijo que no"],w:["You asked. She thought about it and said no. She's allowed.","Se lo pediste. Lo pensó y dijo que no. Se vale."]},
  alone:{f:"pierde",t:["She answered alone","Contestó sola"],w:["Midnight got there first.","La medianoche llegó primero."]}},
 LATER:{
  stay_ok:{who:"Salomé",at:["one year later, 4:31 AM","un año después, 4:31 AM"],t:["I'm on the corner by the bakery. Come on. I finally put your real name in my phone. Sorry, “{joke}.”","Estoy en la esquina de la panadería. Vente. Ya puse tu nombre en el teléfono. Perdón, «{joke}»."]},
  far_ok:{who:"Salomé",at:["one year later, 9:12 PM","un año después, 9:12 PM"],t:["I've got your street in my headphones. I land on Sunday. I said a year and it was a year.","Traigo tu calle en los audífonos. Llego el domingo. Dije un año y fue un año."]},
  along_ok:{who:"Salomé",at:["one year later, 5:02 AM","un año después, 5:02 AM"],t:["I'm at the lighthouse. Bring batteries, and whatever you're working on.","Estoy en el faro. Tráete pilas y lo que estés haciendo tú."]},
  bye_ok:{who:"Salomé",at:["one year later, 6:40 PM","un año después, 6:40 PM"],t:["I found the paper in my jacket. In my phone you're still “{joke}”. That stays.","Encontré el papel en la chamarra. En mi teléfono sigues siendo «{joke}». Eso se queda."]},
  stay_no:{who:"Salomé",at:["one year later, 2:15 AM","un año después, 2:15 AM"],t:["I looked up the island again tonight. I don't know why.","Hoy volví a buscar la isla en el mapa. No sé para qué."]},
  far_no:{who:"Salomé",at:["one year later, a Sunday","un año después, un domingo"],t:["They offered me another year. How's the weather over there?","Me ofrecieron otro año. ¿Qué tal el clima por allá?"]},
  along_no:{who:"Salomé",at:["one year later, 7:20 PM","un año después, 7:20 PM"],t:["Your boxes are still closed. I can help you open them. Or ship them.","Tus cajas siguen cerradas. Si quieres te ayudo a abrirlas. O a mandarlas."]},
  bye_no:{who:"Teo",at:["one year later, 1:05 PM","un año después, 1:05 PM"],t:["She asked how you are. I said fine. She said: ask again.","Me preguntó cómo estás. Le dije que bien. Me dijo: vuelve a preguntar."]},
  no:{who:"Salomé",at:["one year later, 11:50 PM","un año después, 11:50 PM"],t:["I went. It's so loud here. You'd like it.","Me fui. Aquí todo hace ruido. Te gustaría."]},
  alone:{who:"Teo",at:["one year later, 1:05 PM","un año después, 1:05 PM"],t:["I still have the box she left you. There's nothing in it but a pen. Want to come get it?","Todavía tengo la caja que te dejó. Adentro nada más hay una pluma. ¿Pasas por ella?"]}},
 SPOTS:{
  phone:{x:55,y:75,img:"tel",n:["Her phone","Su teléfono"],t:["One message, read many times. She hasn't called anyone.","Un mensaje, leído muchas veces. No le ha marcado a nadie."]},
  speaker:{x:32,y:48,img:"azotea",n:["The speaker","La bocina"],t:["The same old speaker from the first night. Someone put a plastic bag over it for the rain.","La misma bocina de la primera noche. Alguien le puso una bolsa para la lluvia."]},
  phones:{x:54,y:72,img:"audifonos",n:["Her headphones","Sus audífonos"],t:["The cable goes into her jacket. Tonight they are plugged into something.","El cable se mete en la chamarra. Hoy sí están conectados a algo."]},
  cable:{x:55,y:82,img:"manos",n:["Her hands","Sus manos"],t:["The cable from the drive isn't on her finger anymore. There's ink there instead.","Ya no trae el cable del disco en el dedo. Trae tinta."]},
  stairs:{x:88,y:38,img:"pierde0",n:["The door","La puerta"],t:["The door to the stairs. She picked the spot facing away from it.","La puerta de la escalera. Escogió sentarse de espaldas a ella."]},
  city:{x:73,y:27,away:1,n:["The city","La ciudad"],t:["The city. Easier to look at than her.","La ciudad. Es más fácil verla que verla a ella."]}},
 LOOK:{c5_offer:["phone","city"],c5_why:["speaker","city"],c5_father:["stairs","city"],c5_nights:["phones","city"],c5_word:["cable","city"],c5_you:["stairs","city"],c5_read:["cable","city"],c5_end:["phone","city"]},
 SEEN:{
  c5_offer:{s:"phone",t:["You haven't called anyone else.","No le has marcado a nadie más."],a:["No. Teo found out because he's Teo. You're still “{joke}” in my phone.","No. Teo se enteró porque es Teo. Sigues en mi teléfono como «{joke}»."],f:"risa",o:1,l:1,k:"joke5"},
  c5_why:{s:"speaker",t:["You covered the speaker.","Tapaste la bocina."],a:["Somebody has to. That's basically the job.","Alguien tenía que hacerlo. De eso se trata el trabajo."],f:"risa",o:1,l:1},
  c5_father:{s:"stairs",t:["You sat with your back to the door.","Te sentaste de espaldas a la puerta."],a:["If I can't see it, I haven't left yet.","Si no la veo, todavía no me voy."],f:"base",o:2,l:1},
  c5_nights:{s:"phones",t:["They're plugged in. Since when?","Están conectados. ¿Desde cuándo?"],a:["An hour or so. It's the rain from the first night. I play it when I can't think.","Como desde hace una hora. Es la lluvia de la primera noche. La pongo cuando no puedo pensar."],f:"risa",o:2,l:1,k:"plugged"},
  c5_word:{s:"cable",t:["You've got ink on your finger.","Traes tinta en el dedo."],a:["I tried answering them by hand. Four times. That's where the paper went.","Quise contestarles a mano. Me acabé el papel."],f:"tel",o:1,l:1}},
 FRAME:{c5_why:[.51,.4,1.12],c5_father:[.55,.42,1.2],c5_nights:[.52,.5,1.14],c5_word:[.51,.37,1.3],c5_you:[.51,.36,1.42],c5_read:[.51,.42,1.16],c5_end:[.53,.5,1.2]},
 AWAY:{c5_why:["azotea",.33,.5,1.9],c5_father:["calle",.42,.45,1.35],c5_nights:["audifonos",.4,.5,1.5],c5_word:["azotea",.62,.62,1.6],c5_you:["pierde0",.12,.2,2],c5_read:["manos",.54,.84,2.2],c5_end:["pierde0",.86,.4,1.9]},
 /* what came before */
 load(N){{const j=BEATS.findIndex(b=>b.id==="c5_you"),m=MEM[N.mem];BEATS[j]=m?{...YOU,d:["She puts the phone away and looks at you. "+m[0],"Guarda el teléfono y te ve. "+m[1]]}:YOU}const i=BEATS.findIndex(b=>b.id==="c5_word"),w=N.word===true?"kept":N.word===false?"broken":"none";BEATS[i]=w==="broken"&&N.adm?WORD.talked:WORD[w];{const k=BEATS.findIndex(b=>b.id==="c5_father");BEATS[k]=N.bus5?{...FATHER,to:FATHER.to.concat(BUS)}:FATHER}/* one line, three takes */if(typeof TAKES!=="undefined"){const t=TAKES["c5_word_"+w];if(t)TAKES.c5_word=t;else delete TAKES.c5_word}},
 start(N,c){c=c||{};N.mem=c.mem==null?null:c.mem;const p=c.prom||[],e=c.ends||{},won=k=>/_ok$|^(bus|phones|turn)$/.test(k||"")||!!(c.won&&c.won[k]);
  N.paper=[];N.known=[];N.dir=null;N.gone=null;N.own=0;
  N.bus5=(c.know||[]).includes("bus5")?1:0;N.adm=c.past&&c.past.c4&&c.past.c4.own?1:0;/* the secret you let out was charged in the fight; here only the promises she waited for */N.word=p.some(x=>x.kept===false&&x.id!=="secreto")?false:p.some(x=>x.kept===true)?true:null;
  {const q=c.past&&c.past.c4;N.ear=q&&q.heard!=null?(q.heard?1:0):e[4]&&(c.fixedHeard||(c.heard||[]).some(h=>h.ok))?1:0}
  N.fixed=(c.know||[]).includes("c3_fixed")?1:0;
  N.from={first:e[1]||null,near:c.near==null?0:c.near,joke:c.joke||"misterio",spoon:(c.know||[]).some(k=>/cuchara|spoon/.test(k))?1:0};
  if((c.near||0)>=3)N.o=1;if((c.near||0)<=-2)N.o=-1;CAP.load(N)},
 options,apply,need:N=>N.l>0,
 /* where this night turned: a line you misheard, a night that went cold, or the moment she asked what you needed, with time left to write it */
 turn(N,k,f){if(N.away>=5)return null;if(k==="no"&&N.p>=2)return f.by(p=>p.p);if(N.mute&&N.paper.length)return f.at("c5_end");const i=N.paper.find(i=>LINES[i].bad),l=i&&LINES[i];if(l&&/_no$|^no$/.test(k)){const id=Object.keys(TEACH).find(b=>TEACH[b]===l.is)||"c5_you";return f.at(id)||f.at("c5_you")}if(N.h>=3)return f.bad();const q={stay:"c5_why",far:"c5_nights",along:"c5_you",word:"c5_word",you:N.pen1||"c5_you",her:N.pen1,fast:"c5_you"}[N.flaw];if(q&&f.at(q))return f.at(q);if(N.flaw==="cold")return f.bad();return f.at("c5_you")||f.at("c5_end")},
 /* the refusal quotes the paper, so its last line is chosen here */
 ending(N,e){const k=ending(N,e);/* the end quotes what she really said behind a misheard line, so the summary shows it too */N.paper.forEach(i=>{const l=LINES[i];if(l.bad||l.fun)(N.log||[]).forEach(o=>{const m=l.is==="need"||!l.is?"c5_you":Object.keys(TEACH).find(b=>TEACH[b]===l.is)||"c5_you";if(o.id===m){if(!o.cleared)o.late=1;o.cleared=true}})});if(k==="no")CAP.ENDS.no.a=CAP.closing(N,k);return k},
 tray(N){return N.paper.map(i=>({id:i,t:LINES[i].t,on:!LINES[i].bad,own:LINES[i].of,heard:!!(LINES[i].bad||LINES[i].fun)}))},
 finish(N,c,end){const ok=/_ok$/.test(end),d=N.dir,y=d?DIR[d].t:["…","…"],s=ok||!d?y:{stay:["I can't do it without you.","Sin ti no puedo."],far:["I'm tired of you.","Ya me cansé de ti."],along:["You won't manage alone.","Sola no vas a poder."],bye:["Finally.","Por fin."]}[d];
  return{...c,v:1,ends:{...(c.ends||{}),5:end},near:Math.max(-3,Math.min(6,N.o-N.h)),know:[...new Set([...(c.know||[]),...N.k])],heard:[...(c.heard||[]),...(d?[{b:"c5_read",y,s,ok:ok?1:0}]:[])],paper:N.paper.slice()}},
 /* one year later, line by line: g 1 it held, 0 it broke */
 epilogue(N,end){const d=N.dir,out=[],alive=!/^(alone|no)$/.test(end),wordOk=N.word!==false||N.own||on(N.paper,"before");
  const said=i=>{const b=BEATS.find(x=>TEACH[x.id]===LINES[i].is)||BEATS.find(x=>x.id==="c5_you");return[" What she really said on the roof: “"+b.t[0]+"”"," Lo que te había dicho en la azotea fue: «"+b.t[1]+"»"]};
  if(!alive)N.paper.forEach(i=>{const l=LINES[i],x=l.bad||l.fun?said(i):null;out.push({line:i,g:l.bad?0:1,t:l.bad||l.fun?[x[0].trim(),x[1].trim()]:end==="no"?["She read this one twice.","Éste lo leyó dos veces."]:["It never got signed.","Se quedó sin firmar."]})});
  if(alive)N.paper.forEach(i=>{let y=YEAR[i],x=i==="ten"&&d==="far"&&!wordOk?YEAR.ten.off:Array.isArray(y)?y:y[d]||y.all;const miss=LINES[i].fun&&/_no$/.test(end)&&DIR[d].key.includes(LINES[i].is)&&!DIR[d].key.some(k=>on(N.paper,k));if(LINES[i].bad||miss){const s=said(i);x=[x[0]+s[0],x[1]+s[1]]}out.push({line:i,t:x,g:LINES[i].bad||miss||(i==="ten"&&d==="far"&&!wordOk)?0:1})});
  return out},
 /* one plain sentence: why it ended this way */
 why(N,end){if(/_ok$/.test(end))return null;if(end==="alone")return(N.bad||0)>=3&&N.dir&&!N.mute?UI.goneW:N.mute&&N.paper.length?["The paper was ready. You never signed it.","El papel ya estaba. Nunca lo firmaste."]:N.mute?["Midnight came and you were still thinking.","Dieron las doce y tú seguías pensando."]:!N.dir?["You never told her what you wanted.","Nunca le dijiste qué querías."]:N.h>=3?["You had already hurt her too many times tonight.","Esa noche ya la habías lastimado de más."]:["You spent the night looking somewhere else.","Te pasaste la noche viendo para otro lado."];
  if(end==="no")return N.p>=2?["You had already pushed her too many times tonight.","Esa noche ya la habías presionado de más."]:N.paper.some(i=>LINES[i].bad)?["The paper answered something she never said.","El papel contestaba algo que ella nunca dijo."]:["You asked for something big and the paper didn't back it up.","Le pediste algo grande y el papel no lo sostenía."];
  return WHY[N.flaw]||null},
 /* the last thing she says, when it depends on the paper */
 closing(N,end){if(end!=="no")return null;const l=N.paper.find(i=>LINES[i].bad);return l?["“"+LINES[l].t[0]+"” No.","«"+LINES[l].t[1].replace(/\.$/,"")+"». No."]:["No. But thank you for asking out loud.","No. Pero gracias por pedírmelo en voz alta."]},
 before(N,end){const o=[],f=N.from||{},y=CAP.whyShown?null:CAP.why(N,end);if(y)o.push(y);if(f.first)o.push(/^(bus|phones)$/.test(f.first)?["It started with a ride she didn't take.","Empezó con un carro que ella dejó ir."]:f.first==="turn"?["It started when she came back up the stairs.","Empezó cuando ella volvió a subir la escalera."]:["That first night, she took the ride home. There were more nights anyway.","La primera noche se fue en el carro. Aun así hubo más noches."]);
  if(N.word===true&&/_ok$/.test(end))o.push(["She believed you tonight because you had shown up before.","Hoy te creyó porque ya le habías cumplido."]);
  if(N.word===false)o.push(N.adm?["You broke a promise once. You told her to her face"+(on(N.paper,"before")?", and tonight it's in writing.":"."),"Una vez no cumpliste. Se lo dijiste de frente"+(on(N.paper,"before")?", y hoy quedó por escrito.":".")]:N.own||on(N.paper,"before")?["You broke a promise once. Tonight one of you said it out loud.","Una vez no cumpliste. Hoy por fin se habló."]:["You broke a promise once, and the paper says nothing about it.","Una vez no cumpliste, y el papel no dice nada de eso."]);
  if(N.ear&&N.flaw==="mine")o.push(["She told you which line you had misheard. You both learned that from the fight.","Te dijo cuál renglón habías oído mal. Eso lo aprendieron en el pleito."]);
  return o},
 /* the rain she recorded, and what is under it */
 /* midnight: you read her the paper, and she does what she does with the message */
 midnight:{t:["You read it to her.","Se lo lees."],stay_ok:["23:59. She deletes the message.","23:59. Borra el mensaje."],stay_no:["23:59. She deletes the message. Types it again. Deletes it again.","23:59. Borra el mensaje. Lo vuelve a escribir. Lo vuelve a borrar."],far_ok:["23:59. She hits Send.","23:59. Aprieta Enviar."],far_no:["23:59. She hits Send.","23:59. Aprieta Enviar."],along_ok:["23:59. She adds one line: there are two of us. She hits Send.","23:59. Le agrega un renglón: somos dos. Aprieta Enviar."],along_no:["23:59. She adds one line: there are two of us. She hits Send.","23:59. Le agrega un renglón: somos dos. Aprieta Enviar."],bye_ok:["23:59. She hits Send. She lets you watch.","23:59. Aprieta Enviar. Te deja ver."],bye_no:["23:59. She hits Send before you finish.","23:59. Aprieta Enviar antes de que termines."],no:["23:59. She folds the paper. She hits Send.","23:59. Dobla el papel. Aprieta Enviar."]},
 spoon:{at:["the same night","esa misma noche"],d0:["Play the rain from the first night again. Under it, very low, someone is hitting a pot.","Vuelve a poner la lluvia de la primera noche. Debajo, muy quedito, alguien le pega a una olla."],a0:["A year in my headphones and I only heard it today. That's my grandmother. She was playing for the microphone.","Un año la traje en los audífonos y hasta hoy la oí. Es mi abuela. Estaba tocando para el micrófono."],last:["She renamed the recording from the first night. It used to say “patio, rain.” Now it says “Lala, playing.”","Le cambió el nombre a la grabación de la primera noche. Decía «patio, lluvia». Ahora dice «Lala, tocando»."],
  t:["One more thing","Una cosa más"],d:["Play the rain from the first night again. Under it, very low, someone is hitting a pot with a spoon. Harder than she needs to.","Vuelve a poner la lluvia de la primera noche. Debajo, muy quedito, alguien le pega a una olla con la cuchara. Más fuerte de lo que hace falta."],a:["That's my grandmother. She was playing for the microphone.","Es mi abuela. Estaba tocando para el micrófono."],b:["Listen","Oír"]}};

const WHY={blank:["You signed a blank paper.","Firmaron un papel en blanco."],mine:["One line answered something she never said.","Un renglón contestaba algo que ella nunca dijo."],odd:["One line answered something she never said.","Un renglón contestaba algo que ella nunca dijo."],
 stay:["Nothing on it said she could keep recording.","En el papel no decía que ella iba a seguir grabando."],far:["It never said how you two would do long distance.","No decía cómo le iban a hacer de lejos."],along:["It never said what you needed.","No decía qué necesitabas tú."],
 word:["You had broken a promise before, and the paper didn't say what happens if it happens again.","Ya habías fallado una vez, y el papel no decía qué hacer si volvía a pasar."],you:["Every line was for her.","Todos los renglones eran para ella."],her:["Every line was for you.","Todos los renglones eran para ti."],few:["One line isn't much for a whole year.","Un renglón es muy poco para un año."],
 cold:["The lines were fine. But that night you two never really understood each other.","Los renglones estaban bien. Pero esa noche nunca se acabaron de entender."],fast:["You said goodbye without telling her what you needed.","Te despediste sin decirle qué necesitabas."]};
const YEAR={
 fear:{all:["In April someone said “I'm scared.” The other one made coffee and listened.","En abril alguien dijo «tengo miedo». La otra persona hizo café y se quedó oyendo."],bye:["She wrote you once: “I'm scared.” You answered: “Me too.” That was all.","Un día te escribió: «Tengo miedo». Contestaste: «Yo también». Y ya."]},
 rec:{all:["She recorded the foghorn on its last night. You can hear her breathing.","Grabó la sirena en su última noche. Se le oye la respiración."],stay:["She still goes out to record before five. Now there are two coffees.","Sigue saliendo a grabar antes de las cinco. Ahora son dos cafés."]},
 once:{all:["The year ended and you asked again. It took all Sunday.","Se cumplió el año y se volvieron a preguntar. Les tomó todo el domingo."],bye:["The year ended and she wrote to ask how you were. Nothing else.","Se cumplió el año y te escribió para saber cómo estabas. Nada más."]},
 ten:{all:["You live ten steps apart. On Sundays you still send each other ten minutes. No talking.","Viven a diez pasos. Los domingos se mandan sus diez minutos de todos modos. Sin hablar."],far:["312 nights. Some were just a refrigerator.","312 noches. Algunas eran puro refrigerador."],bye:["One arrived in August. Ten minutes of rain. It didn't need an answer.","Llegó uno en agosto. Diez minutos de lluvia. No pedía respuesta."],off:["You sent eleven. After that you kept meaning to.","Mandaste once. Después siempre era «mañana te lo mando»."]},
 before:{all:["Twice you said “I won't make it.” Both times, before.","Dos veces dijiste «no voy a llegar». Las dos, antes."],bye:["Neither of you waited for the other to notice.","Nadie esperó a que la otra persona se diera cuenta."]},
 need_leave:{all:["In October she had doubts. She told you to your face.","En octubre tuvo dudas. Te lo dijo de frente."],bye:["You said it face to face, on a roof. It hurt anyway.","Se lo dijiste de frente, en una azotea. De todos modos dolió."]},
 need_judge:{all:["There was one about how you store batteries. She told you that day.","Le molestó cómo guardas las pilas. Te lo dijo ese día."],bye:["Nobody brought out a list.","Nadie sacó una lista."]},
 need_hide:{all:["In June you said “I'm fine.” She asked again. You weren't.","En junio dijiste «estoy bien». Te volvió a preguntar. No estabas bien."],bye:["She asked twice that night, too.","Esa noche también te preguntó dos veces."]},
 need_fix:{all:["“Company,” she says now, before you open your mouth.","«Compañía», te dice ahora, antes de que abras la boca."],bye:["She said “company,” and you stayed until the car came.","Dijo «compañía», y te quedaste hasta que llegó el carro."]},
 x_fear:["You decided for her once. Once was enough.","Decidiste por ella una vez. Con una tuvo."],
 x_once:["Nobody waited. It said so on the paper.","Nadie esperó. Ahí decía."],
 x_before:["“Never” lasted until February.","El «nunca» duró hasta febrero."],
 x_need:["Nobody worried about you. You had put it in writing.","Nadie se preocupó por ti. Lo habías puesto por escrito."],
 f_rec:{stay:["In March the foghorn went quiet. The two of you gave it a minute of silence.","En marzo apagaron la sirena. Le guardaron un minuto de silencio."],all:["The last recording of the foghorn is filed under “Warren.”","La última grabación del faro se llama «La sirena, su último turno»."]},
 f_ten:["Ten mittens came in the mail. All lefts.","Llegaron diez menudos. Nadie dijo nada."]};
CAP.YEAR=YEAR;CAP.flaw=flaw;CAP.crossed=crossed;
return CAP})();
if(typeof module!=="undefined")module.exports=C5;else (window.CAPS=window.CAPS||{})[C5.n]=C5;

})();
