(function(){"use strict";
/* Between Two. Chapter 4, The silence. Every text is [English, Spanish].
   New action: Hear yourself. Press and hold one of your own lines to hear how it reaches her.
   z = what she hears. q = which of her three photos bends it. No q and no z: it reaches her whole. */
const C4=(()=>{

/* ---------- her three photos: why your lines reach her crooked ---------- */
const EAR={
 later:{img:"c4_luego",k:"c4_later",
  t:["“Turn that off and sit down,” said Lala, her grandmother. “One more minute,” said Salomé, and kept recording. Lala never got to ask again.","«Apaga eso y siéntate», le dijo Lala, su abuela. Ella contestó «un minuto más» y siguió grabando. Nunca se volvieron a sentar juntas."],
  rule:["Any kind of “later” sounds to her like “never.”","Todo lo que es para luego le suena a «nunca»."]},
 calm:{img:"c4_tanto",k:"c4_calm",
  t:["The day her father left, she cried at dinner. “It's not that bad,” they told her, and kept eating.","El día que se fue su papá, ella lloró en la cena. «No es para tanto», le dijeron, y siguieron cenando."],
  rule:["Playing it down sounds to her like “you're overreacting.”","Todo lo que le quita importancia le suena a «qué exagerada»."]},
 fix:{img:"c4_radio",k:"c4_fix",
  t:["She built a radio for the school fair. Her father rebuilt it overnight so it would win. It won.","Hizo un radio para la feria de la escuela. Su papá lo rehízo en la noche para que ganara. Ganó."],
  rule:["“I took care of it” sounds to her like “yours was no good.”","«Yo te lo resuelvo» le suena a «lo tuyo no servía»."]}};

/* ---------- the third moment of the fight: whatever is still pending between you two ---------- */
const OLD={
 told:{id:"c4_old",w:"judge",nb:1,f:"seria",hf:"seria",d:["She unplugs the speaker. She does it slowly.","Desconecta la bocina. Se toma su tiempo."],
  t:["My mother should have heard about the hard drive from me. Not from you.","Lo del disco se lo iba a decir yo a mi mamá. Yo."],
  h:["You had no right to tell my mother.","No tenías ningún derecho de decirle a mi mamá."],ho:[],
  to:[{t:["Somebody had to tell her.","Alguien se lo tenía que decir."],a:["Yes. Me.","Sí. Yo."],f:"seria",o:-1,x:1,q:"fix",z:["You were never going to do it.","Tú no ibas a poder."]},
      {t:["It's done, and it went fine.","Ya pasó, y salió bien."],a:["It went fine.","Salió bien."],f:"tel",o:-1,q:"calm",z:["Get over it.","Ya supéralo."]},
      {t:["That was yours to tell, and I took it.","Eso te tocaba a ti, y te lo quité."],a:["…Yes. That's the word. Took.","…Sí. Me lo quitaste."],f:"manos",o:1,r:1}],
  s:{t:["(silence)","(silencio)"],a:["You didn't have this much trouble talking to her.","Con ella no te costó tanto hablar."],f:"seria",o:-1,z:["I'd do it again.","Lo volvería a hacer."]}},
 owed:{id:"c4_old",w:"judge",nb:1,f:"seria",hf:"seria",d:["She unplugs the speaker. She does it slowly.","Desconecta la bocina. Se toma su tiempo."],
  t:["You promised me something once: “{y}” I waited.","Una vez me prometiste algo: «{y}». Y yo esperé."],
  h:["You never do what you say.","Nunca cumples lo que dices."],ho:[],
  to:[{t:["I broke it. And I didn't even warn you.","No cumplí. Y ni siquiera te avisé."],a:["…I can't argue with that.","…Así no me puedo pelear."],f:"manos",o:1,r:1},
      {t:["Something came up. I didn't think it mattered that much to you.","Se me complicó. No pensé que te importara tanto."],a:["No. I just waited.","Ya ves. Nada más esperé."],f:"seria",o:-1,q:"calm",z:["Everything matters too much to you.","Todo te lo tomas muy a pecho."]},
      {t:["I'll make it up to you next week.","Te lo repongo la próxima semana."],a:["Next week.","La próxima semana."],f:"tel",o:-1,q:"later",z:["Don't wait for me.","No me esperes."]}],
  s:{t:["(silence)","(silencio)"],a:["That's what waiting sounded like, too.","Sí. Así se oía también cuando te esperé."],f:"seria",o:-1,z:["I didn't even remember.","Ni me acordaba."]}},
 quote:{id:"c4_old",w:"judge",nb:1,f:"seria",hf:"seria",d:["She unplugs the speaker. She does it slowly.","Desconecta la bocina. Se toma su tiempo."],
  t:["You told me once, “{s}” I still think about it.","Una vez me dijiste: «{s}». Todavía me acuerdo."],
  h:["You always say things like that.","Siempre dices cosas así."],ho:[],
  to:[{t:["I never said that.","Yo nunca dije eso."],a:["I heard it.","Yo lo oí."],f:"seria",o:-1,q:"calm",z:["You make things up.","Te inventas las cosas."]},
      {t:["What I said was, “{y}”","Lo que dije fue: «{y}»."],a:["…That's not how it sounded.","…Así no sonó."],f:"manos",o:1,k:"c4_heard"},
      {t:["It's late. Let's talk tomorrow.","Ya es tarde. Lo hablamos mañana."],a:["Tomorrow.","Mañana."],f:"tel",o:-1,q:"later",z:["We're done here.","Hasta aquí llegamos."]}],
  s:{t:["(silence)","(silencio)"],a:["That. Exactly that.","Eso. Justo eso."],f:"seria",o:-1,z:["I meant it.","Lo dije en serio."]}}};
/* the third night you helped Nico play Lala without asking her */
OLD.fixed={...OLD.told,t:["You knew Nico was going to play Lala. You let me walk in.","Sabías que Nico iba a poner a Lala. Y me dejaste entrar."],h:["You wanted me to cry in front of everybody.","Querías que llorara enfrente de todos."],
  to:[{t:["I helped him with the speaker. I never asked you.","Le ayudé con la bocina. A ti no te pregunté."],a:["…No. And I was ten steps away.","…No. Y yo estaba a diez pasos."],f:"manos",o:1,r:1},
      {t:["It was nine seconds.","Fueron nueve segundos."],a:["I counted them.","Los conté."],f:"tel",o:-1,q:"calm",z:["You make everything bigger.","Todo lo haces grande."]},
      {t:["I'll set it up again, the right way.","Te lo vuelvo a armar, ahora bien."],a:["It's not a speaker.","No es una bocina."],f:"seria",o:-1,x:1,q:"fix",z:["You ruined it.","Tú lo echaste a perder."]}],
  s:{t:["(silence)","(silencio)"],a:["Nobody said anything that night either.","Esa noche tampoco dijo nada nadie."],f:"seria",o:-1,z:["You'd have said no.","Ibas a decir que no."]}};
/* no crooked line to quote: she tells you what your silence sounds like */
OLD.hush={...OLD.quote,t:["When you go quiet, I hear “go already.” I still think about it.","Cuando te quedas sin decir nada, yo oigo «ya vete». Todavía me acuerdo."],
 to:OLD.quote.to.map((o,i)=>i===1?{...o,t:["I never meant that. I didn't know what to say.","Nunca quise decir eso. No supe qué decirte."]}:o)};
/* a promise nobody was waiting on: the phone, the secret */
OLD.broke={...OLD.owed,t:["You promised me something once: “{y}” You didn't keep it.","Una vez me prometiste algo: «{y}». Y no lo cumpliste."],
 to:OLD.owed.to.map((o,i)=>i===1?{...o,a:["It mattered. You were the one who promised.","Sí me importaba. Tú fuiste quien lo prometió."]}:i===2?{...o,t:["Next time I'll keep it.","A la próxima sí cumplo."],a:["Next time.","A la próxima."],z:["Stop asking me for things.","Ya no me pidas nada."]}:o),
 s:{...OLD.owed.s,a:["You went quiet that time, too.","Esa vez también te quedaste sin decir nada."]}};
const QUOTE={y:["Go. Text me when you get home.","Ve. Me avisas cuando llegues."],s:["Go already.","Ya vete."]};
const fill=(o,v)=>{if(Array.isArray(o)&&o.length===2&&typeof o[0]==="string")return o.map((t,i)=>t.replace(/\{([ys])\}([.»”]?)/g,(m,k,c)=>{const x=v[k][i];return i===1?x.replace(/\.$/,"")+c:x+c}));
 if(Array.isArray(o))return o.map(x=>fill(x,v));if(o&&typeof o==="object"){const r={};for(const k in o)r[k]=k==="q"||k==="f"||k==="hf"||k==="w"||k==="id"||k==="k"?o[k]:fill(o[k],v);return r}return o};

/* ---------- the night ---------- */
const BEATS=[
 /* YOUR SIDE: the fight. You can't hear yourself yet */
 {id:"c4_chair",w:"judge",f:"seria",hf:"seria",d:["Everyone has gone home. She asked you not to get up, and you did. Yours is the only chair she hasn't folded.","Ya se fueron todos. Te pidió que no te levantaras y te levantaste. Tu silla es la única que no ha doblado."],
  t:["That was a good chair. Front row. I looked at it for four minutes.","Buena silla te tocó. Primera fila. La estuve viendo cuatro minutos."],
  h:["I gave you the best chair and you couldn't even stay in it.","Te di la mejor silla y ni quedarte pudiste."],
  ho:[{t:["Nobody noticed.","Nadie se dio cuenta."],a:["I did.","Yo sí."],f:"seria",o:-1,q:"calm",z:["You don't count.","Tú no cuentas."]},
      {t:["I came, didn't I?","Vine, ¿no?"],a:["For a while.","Un rato."],f:"tel",o:-1,z:["I've done my part.","Yo ya cumplí."]}],
  to:[{t:["I was gone a minute. You can play it for me later.","Salí un minuto. Luego me la pones."],a:["Four.","Cuatro."],f:"seria",o:-1,q:"later",z:["I didn't need to hear it.","No me urgía oírla."]},
      {t:["Teo wouldn't shut up. I took care of it.","Teo no se callaba. Lo resolví."],a:["I asked you for one thing. It wasn't that.","Te pedí una sola cosa. No era ésa."],f:"seria",o:-1,x:1,q:"fix",z:["Without me your night was ruined.","Sin mí se te arruinaba la noche."]},
      {t:["It was fine. You couldn't hear a thing up here.","No pasó nada. Acá arriba ni se oyó."],a:["It was fine. Okay.","No pasó nada. Bueno."],f:"tel",o:-1,q:"calm",z:["You're making a scene.","Estás haciendo un drama."]}],
  s:{t:["(silence)","(silencio)"],a:["That's what the chair said.","Eso mismo dijo la silla."],f:"seria",o:-1,z:["I have nothing to say to you.","No tengo nada que decirte."]}},
 {id:"c4_thanks",w:"leave",f:"tel",hf:"ciudad",d:["She counts on her fingers. One finger stays up.","Cuenta con los dedos. Se queda con uno en el aire."],
  t:["I thanked everyone tonight. Even the ice guy. I left somebody out.","Hoy les di las gracias a todos. Hasta al señor del hielo. Me faltó alguien."],
  h:["I thanked everyone who stayed. We're done here.","Ya les di las gracias a los que se quedaron. Ya acabamos."],
  ho:[{t:["Then I'll get going.","Entonces ya me voy."],a:["You know where the door is.","La puerta ya la conoces."],f:"seria",o:-1,q:"later",z:["I was leaving anyway.","De todos modos ya me iba."]},
      {t:["Must be nice, being the ice guy.","Pues qué suerte la del señor del hielo."],a:["He stayed.","Él sí se quedó."],f:"tel",o:-1,z:["You'll thank anybody.","A cualquiera le das las gracias."]}],
  to:[{t:["It doesn't matter.","No importa."],a:["No. Of course not.","No. Claro que no."],f:"seria",o:-1,q:"calm",z:["I don't care what you say up there.","Me da igual a quién le des las gracias."]},
      {t:["Next time I'll help you with the list, so you don't miss anybody.","A la otra te ayudo con la lista, para que no se te vaya nadie."],a:["I'm thirty-three. I know the names.","Tengo treinta y tres años. Me sé los nombres."],f:"seria",o:-1,x:1,q:"fix",z:["You can't even do this right.","Ni esto te sale bien."]},
      {t:["Me. You said every name but mine.","Yo. Dijiste todos los nombres menos el mío."],a:["…I know. Your chair was empty.","…Ya sé. Tu silla estaba vacía."],f:"manos",o:1,r:1}],
  s:{t:["(silence)","(silencio)"],a:["Say it.","Dilo."],f:"seria",o:-1,z:["Guess.","Adivina."]}},
 OLD.quote,

 /* THE TWO OF YOU: nine nights later, same roof. Now you can hear yourself */
 {id:"c4_nine",act:2,w:"hide",f:"base",hf:"seria",d:["She set a small speaker down between you. It's already playing the recording from that night.","Puso una bocina chiquita entre tú y ella. Ya suena la grabación de esa noche."],
  t:["Nine days. How are you? And don't say fine.","Nueve días. ¿Cómo estás? Y no me digas que bien."],
  h:["Nine days. Where were you? Go on, explain yourself.","Nueve días. ¿Dónde andabas? A ver, explícame."],
  ho:[{t:["I've had a lot of work.","He tenido mucho trabajo."],a:["Right. Me too. Tons.","Ajá. Yo también. Muchísimo."],f:"tel",o:-1,q:"calm",z:["I barely thought about it.","Casi ni me acordé."]},
      {t:["You didn't write either.","Tú tampoco escribiste."],a:["No. I didn't.","No. Yo tampoco."],f:"base"}],
  to:[{t:["Better, I think. The worst of it is over now.","Ya mejor. Lo bueno es que ya pasó."],a:["Is it over? Nobody told me.","¿Ya pasó? A mí nadie me avisó."],f:"seria",h:1,q:"calm",z:["Are you still hung up on that?","¿Todavía sigues con eso?"]},
      {t:["Bad. Eleven texts, all deleted.","Mal. Once mensajes borrados."],a:["I know. Eleven times it said “typing.”","Ya sé. Once veces me salió «escribiendo»."],f:"base",o:1,r:1,g:["I missed you.","Te extrañé."]},
      {t:["I brought bread.","Traje pan."],a:["About time. …Oh. Bread. That works too.","¿Otro plan? No, gracias. …Ah. Pan. Sí, dame."],f:"risa",o:1,fun:1,z:["I brought regret.","Traje un plan."]}],
  s:{t:["(silence)","(silencio)"],a:["Well. It's not “fine.”","Bueno. Por lo menos no fue «bien»."],f:"base",z:["Fine.","Bien."]}},
 {id:"c4_door",act:2,w:"leave",nb:1,f:"ciudad",hf:"ciudad",d:["On the recording, a door closes. She hits pause and looks at the one behind you.","En la grabación se cierra una puerta. Le pone pausa y voltea a ver la de atrás de ti."],
  t:["Hear the door? Minute twenty-seven. That's you leaving.","¿Oyes la puerta? Minuto veintisiete. Eres tú, saliéndote."],
  h:["There's the door. You always leave.","Ahí está la puerta. Siempre te vas."],ho:[],
  to:[{t:["That was me. I was holding it shut.","Fui yo. La estaba deteniendo."],g:["I never left.","Nunca me fui."],a:["…You were right there? On the other side?","…¿Ahí estabas? ¿Del otro lado?"],take:"c4_side",f:"manos",o:2,r:1,k:"c4_side"},
      {t:["I'm sorry I got up. It won't happen again.","Perdón por levantarme. No vuelve a pasar."],a:["What won't?","¿Qué no vuelve a pasar?"],f:"seria",h:1,q:"later",z:["There won't be a next time.","No vuelvo."]},
      {t:["I just wanted it to go well for you.","Yo nada más quería que te saliera bien."],a:["Somebody always has to save my night.","Siempre hay alguien salvándome la noche."],f:"tel",h:1,x:1,q:"fix",z:["On your own it was going to go badly.","Sola no te iba a salir."]}],
  s:{t:["(silence)","(silencio)"],a:["You don't say anything on the recording either.","En la grabación tampoco dices nada."],f:"seria",z:["No comment.","Sin comentarios."]}},
 {id:"c4_turn",act:2,w:"judge",f:"base",hf:"seria",d:["She turns to face you, and she stays.","Se acomoda de frente a ti y ahí se queda."],
  t:["Your turn. You've been chewing on something since that night. Say it ugly if you have to.","Te toca. Traes algo atorado desde esa noche. Dímelo feo, si quieres."],
  h:["Out with it. You've got that face again.","Ya suéltalo. Otra vez traes esa cara."],
  ho:[{t:["What face?","¿Cuál cara?"],a:["That one.","Ésa."],f:"tel"},
      {t:["It's nothing.","No tengo nada."],a:["Nine days of nothing.","Nueve días de nada."],f:"seria",o:-1,q:"calm",z:["You'll just make it into a thing.","Vas a hacer un drama."]}],
  to:[{t:["I'll tell you later. Tonight is yours.","Luego te digo. Hoy es tu noche."],a:["Later.","Luego."],f:"seria",h:1,q:"later",z:["I'm never going to tell you.","Nunca te lo voy a decir."]},
      {t:["It's stupid. I don't want to ruin tonight for you.","Es una tontería. No te quiero amargar el rato."],a:["Okay. So I'm stupid for asking.","Bueno. Entonces llevo nueve días con una tontería."],f:"tel",h:1,q:"calm",z:["This whole thing is stupid.","Todo esto es una tontería."]},
      {t:["It made me mad. The ice guy, but not me?","Me dio coraje. Al del hielo sí y a mí no."],g:["I wanted you to say my name.","Quería que dijeras mi nombre."],a:["I was saving you for last. Then I looked at the chair.","Ibas al final. Vi tu silla vacía y se me fue la voz."],take:"c4_name",f:"manos",o:2,r:1,k:"c4_name"}],
  s:{t:["(silence)","(silencio)"],a:["I said ugly. I didn't say silent.","Dije feo. No dije en silencio."],f:"tel",z:["You already know.","Ya sabes qué."]}},
 {id:"c4_cut",act:2,w:"fix",nb:1,f:"tel",hf:"tel",d:["The empty kitchen comes next. Her finger is on play.","Lo que sigue es la cocina vacía. Tiene el dedo en el botón de seguir."],
  t:["It goes to the radio station tomorrow. I can cut the door out. Nobody would ever know. Cut it or leave it?","Mañana la mando a la radio. Puedo quitarle la puerta y nadie se entera. ¿La quito o la dejo?"],
  h:["Do it for me. You always do.","Hazlo tú. Siempre lo haces."],ho:[],
  to:[{t:["I can clean it up for you. There's an app.","Yo te la limpio. Hay una app."],a:["I'm an audio engineer.","Soy ingeniera de audio."],f:"tel",h:1,x:1,q:"fix",z:["You don't know how to do your job.","No sabes hacer tu trabajo."]},
      {t:["Leave it. That's me in there.","Déjala. Ahí estoy yo."],g:["I was there. Don't erase me.","Ahí estuve. No me borres."],a:["Making noise. Yes. That's you.","Haciendo ruido. Sí. Eres tú."],f:"risa",o:1,r:1,cut:"keep"},
      {t:["Sleep on it. We can decide later.","Piénsalo con calma. Luego vemos."],a:["It goes out tomorrow. I just said that.","Mañana la mando. Eso dije."],f:"seria",h:1,q:"later",z:["You'll never send it.","Nunca la vas a mandar."]},
      {t:["Cut it. Those four minutes are Lala's, not mine.","Quítala. Esos cuatro minutos son de Lala, no míos."],g:["I know what she means to you.","Sé lo que es ella para ti."],a:["…She would have liked you. She would have fed you.","…Le hubieras caído bien. Te hubiera dado de cenar."],f:"manos",o:1,l:1,cut:"cut"}],
  s:{t:["(silence)","(silencio)"],a:["Okay. I'll decide.","Bueno. Yo decido."],f:"tel",z:["Do whatever you want.","Haz lo que quieras."]}},
 {id:"c4_end",act:2,w:"hide",nb:1,f:"base",hf:"base",d:["Four minutes of Lala's kitchen. Your chair is folded, right next to hers.","Cuatro minutos de la cocina de Lala. Tu silla está doblada, junto a la suya."],
  t:["Here. This is where it starts.","Aquí empieza."],
  h:["This is the part you didn't want to hear.","Ésta es la parte que no quisiste oír."],ho:[],
  to:[{t:["Thank you for waiting for me.","Gracias por esperarme."],e:"talk"},
      {t:["It's beautiful.","Está preciosa."],e:"talk"}],
  s:{t:["(silence)","(silencio)"],e:"quiet"}}];

/* noise from the street turns one word into another. One a night, on a moment your own past leaves alone */
const NOISE={
 c4_thanks:{h:["I thanked everyone tonight. Even the mice guy. I left somebody out.","Hoy les di las gracias a todos. Hasta al Señor del Cielo. Me faltó alguien."],
  ho:[{t:["We have a mice guy?","¿Y qué te contestó?"],a:["Two bags. Up four floors. …Ice. The ice guy.","Que traía dos bolsas. …Del hielo. El señor del hielo."],f:"risa",o:1,y:1},
      {t:["Are the mice okay?","No sabía que creías."],a:["They melted. …Did you say mice?","Llegó tarde, pero llegó. …¿Tú qué oíste?"],f:"risa",o:1,y:1}]},
 c4_door:{h:["Hear the dork? Minute twenty-seven. That's you.","¿Oyes la puerca? Minuto veintisiete."],
  ho:[{t:["Excuse me?","¿Cuál puerca?"],a:["The door. You, leaving. …What did you hear?","La de la escalera. Rechina. …La puerta. Tú, saliéndote."],f:"risa",o:1,y:1},
      {t:["How can you tell?","¿Está bien, la pobre?"],a:["It squeaks. …The door. I said the door.","Le falta aceite. Es una puerta. Eras tú, saliéndote."],f:"risa",o:1,y:1}]}};

/* ---------- the message you send on the ninth day: the first time you hear yourself ---------- */
const MSG=[
 {t:["Can we talk? Whenever you have time.","¿Podemos hablar? Cuando tengas tiempo."],q:"later",z:["I'm in no hurry.","No me urge."],a:["I have time today. The roof. Same time.","Hoy tengo tiempo. En la azotea. A la misma hora."]},
 {t:["I booked you another night.","Te conseguí otra fecha."],q:"fix",z:["The first one didn't count.","La primera no contó."],a:["I don't want another night. I want that one. The roof, today.","No quiero otra fecha. Quiero ésa. En la azotea, hoy."]},
 {t:["I want to hear the four minutes.","Quiero oír los cuatro minutos."],o:1,g:["Tell me what I missed.","Cuéntame qué me perdí."],a:["The roof. Same time. Bring a chair.","En la azotea. A la misma hora. Trae silla."]}];

const FACTS={c4_later:EAR.later.rule,c4_calm:EAR.calm.rule,c4_fix:EAR.fix.rule,c4_side:["You were on the other side of the door.","Estabas del otro lado de la puerta."],c4_name:["She was saving your name for last.","Tu nombre lo estaba dejando para el final."],c4_heard:["She remembers things you never said.","Se acuerda de cosas que nunca dijiste."]};
const SHORT={c4_later:["She said “one more minute”","Dijo «un minuto más»"],c4_calm:["Dinner went on","Siguieron cenando"],c4_fix:["The radio that won","El radio que ganó"],c4_side:["You held the door shut","Atrancaste la puerta"],c4_name:["Your name was last","Tu nombre iba al final"],c4_heard:["What you never said","Lo que nunca dijiste"]};

const ENDS={
 chair:{win:1,f:"gana",t:["You sat down","Te sentaste"],pre:["“Somebody's missing. Where'd you go?” That's her own voice, on the recording.","«Me falta alguien. ¿Dónde se metió?» Es su propia voz, en la grabación."],a:["Found you, {joke}.","Ya apareciste, {joke}."],w:["The four minutes lasted four minutes. This time you heard them too.","Los cuatro minutos duraron cuatro minutos. Esta vez tú también los oíste."]},
 laugh:{win:1,f:"risa",t:["You broke the silence","Rompiste el silencio"],a:["Four minutes. You couldn't do four minutes.","Cuatro minutos. No aguantaste cuatro minutos."],w:["You both laughed so hard you had to start it over. Neither of you minded.","Les ganó la risa y tuvieron que ponerla otra vez. A nadie le molestó."]},
 polite:{f:"pierde",t:["She thanked you for coming","Te dio las gracias por venir"],a:["Thank you for coming. Really.","Gracias por venir. De veras."],w:["When something hurts her, she gets polite.","Cuando algo le duele, se pone amable."]},
 saved:{f:"pierde",t:["You tried to save it","Quisiste salvarla"],a:["You've been very helpful. Good night.","Qué servicial. Buenas noches."],w:["Every time you fixed something, she heard “yours was no good.”","Cada vez que le resolviste algo, oyó que lo suyo no servía."]},
 small:{f:"pierde",t:["It was that bad","Sí era para tanto"],a:["You're right. It's nothing. Good night.","Tienes razón. No es nada. Buenas noches."],w:["You told her it was nothing. To her it was nine days.","Le dijiste que no era nada. Para ella fueron nueve días."]},
 later:{f:"pierde",t:["There was no later","No hubo luego"],a:["Later, then.","Luego, entonces."],w:["You left it for later. She knows how that ends.","Lo dejaste para luego. Ella ya sabe cómo acaba eso."]},
 rehearsed:{f:"ciudad",t:["You rehearsed it too much","Lo ensayaste demasiado"],a:["You keep starting to say something.","Llevas rato a punto de decir algo."],w:["You spent the night rehearsing and barely talked to her.","Te la pasaste ensayando y con ella casi ni hablaste."]}};
const LATER={
 chair:{who:"Salomé",at:["Saturday, 10:12 AM","sábado, 10:12 AM"],t:["Teo wants to know if he's allowed to order ice now.","Teo pregunta si ya puede pedir hielo."]},
 laugh:{who:"Salomé",at:["Saturday, 1:37 AM","sábado, 1:37 AM"],t:["I played it again, alone. Minute three. I lost it at minute three.","La volví a poner, sola. En el minuto tres me volvió a ganar la risa."]},
 polite:{who:"Teo",at:["Saturday, 11:20 AM","sábado, 11:20 AM"],t:["She says thank you, you were very kind. That's how she talks to the bank.","Dice que muy amable y que gracias. Así le habla al del banco."]},
 saved:{who:"Teo",at:["Saturday, 11:20 AM","sábado, 11:20 AM"],t:["She says she's got people for doors and people for audio. What she's hiring for is listening.","Dice que para cuidar puertas y limpiar audio ya tiene quien. Que la vacante es para oír."]},
 small:{who:"Teo",at:["Saturday, 11:20 AM","sábado, 11:20 AM"],t:["She asked me if she overreacts. I said, give me a minute. I think that was the wrong answer.","Me preguntó si exagera. Le dije: dame un minuto. Creo que contesté mal."]},
 later:{who:"Teo",at:["Saturday, 11:20 AM","sábado, 11:20 AM"],t:["She left your chair at my place, with the others. For later, she says.","Dejó tu silla en mi casa, con las demás. Que para luego, dice."]},
 rehearsed:{who:"Salomé",at:["Saturday, 12:48 AM","sábado, 12:48 AM"],t:["It says you're typing. It's been saying that for half an hour.","Me sale que estás escribiendo. Llevas media hora."]}};

const SPOTS={
 c4_s_chair:{x:80,y:66,c:[.51,.76,2],img:"c4_silla",n:["Your chair","Tu silla"],t:["Still open. On the other side there's a strip of tape with your nickname: “{joke}.”","Sigue abierta. Del otro lado del respaldo tiene una cinta con tu apodo: «{joke}»."]},
 c4_s_door:{x:88,y:64,c:[.5,.3,2.5],img:"c4_escalera",n:["The door","La puerta"],t:["Half open. On the other side, low down, there's still a print from your shoe.","Está entreabierta. Por el otro lado, abajo, quedó la marca de tu zapato."]},
 c4_s_rec:{x:24,y:92,c:[.6,.62,1.7],img:"audifonos",n:["The recorder","La grabadora"],t:["It ran all that night, from the first chair to the last. The red light is on again.","Esa noche grabó desde que pusieron la primera silla. Ahorita también está grabando."]},
 c4_s_city:{x:93,y:24,away:1,n:["The city","La ciudad"],t:["The city. Easier to look at than her.","La ciudad. Es más fácil verla que verla a ella."]}};
const LOOK={c4_chair:["c4_s_chair","c4_s_city"],c4_door:["c4_s_door","c4_s_city"],c4_cut:["c4_s_rec","c4_s_city"]};
const SEEN={
 c4_chair:{s:"c4_s_chair",t:["You put my nickname on it.","Le pusiste mi apodo."],g:["I noticed.","Me di cuenta."],a:["I haven't gotten around to peeling it off.","No me ha dado tiempo de despegarlo."],f:"manos",o:1},
 c4_door:{s:"c4_s_door",t:["That's my shoe on the door. I held it shut with my foot.","Esa marca es de mi zapato. Atranqué la puerta con el pie."],g:["I never left.","Nunca me fui."],a:["With your foot. For four minutes.","Con el pie. Cuatro minutos."],f:"risa",o:2,r:1,k:"c4_side"},
 c4_cut:{s:"c4_s_rec",t:["Is it recording us right now?","¿Nos está grabando ahorita?"],g:["I want this to last.","Quiero que esto quede."],a:["It records everything. You're in minute twenty-seven, and now you're in this one, too.","Graba todo. Sales en el minuto veintisiete y ahora sales en éste."],f:"risa",o:1,l:1,again:["So? Do I cut it or keep it?","¿Entonces? ¿La quito o la dejo?"]}};

/* ---------- the rules ---------- */
const FILTERS=["later","calm","fix"];
const BASE=BEATS.slice();
const v4=N=>N.c4||(N.c4={said:[],hits:{later:0,calm:0,fix:0},echo:0,ph:[],cut:null,msg:null,side:0,old:"quote",q:null,noise:null});
const CAP={
 n:4,key:"c4",up:1,/* what became of the door goes before the buttons */roof:1,title:["The silence","El silencio"],cover:"c4_silla",
 clock:{start:50,ride:60,hour:23,label:["Thirty chairs on the roof. She asked you for one thing: don't get up during the last recording.","Treinta sillas en la azotea. Te pidió una sola cosa: que no te levantes en la última grabación."]},
 goal:["Get her to hear what you meant","Que ella oiga lo que quisiste decir"],
 verb:{id:"echo",t:["Hear yourself","Oírte"],how:["Press and hold one of your own lines to hear how it reaches her. It costs 1 minute.","Deja el dedo puesto en una de tus frases y oyes cómo le llega a ella. Cuesta 1 minuto."]},
 intro:{who:"Teo",t:{
  win:["It's Teo. The whole building is up there. Thirty chairs, and she saved you one in the front row. She asked me to keep it down tonight. Me. Fine. Quick question: do you know if there's any ice left?","Soy Teo. Ya subió todo el edificio. Treinta sillas, y te apartó una en primera fila. A mí me pidió que hoy no hiciera ruido. A mí. Bueno. Oye, ¿sabes si queda hielo?"],
  lose:["It's Teo. She saved you a chair after all, front row, so that's something. She asked me to keep it down tonight. Me. Fine. Quick question: do you know if there's any ice left?","Soy Teo. Al final sí te apartó silla, en primera fila, algo es algo. A mí me pidió que hoy no hiciera ruido. A mí. Bueno. Oye, ¿sabes si queda hielo?"]}},
 BEATS,NOISE,FACTS,SHORT,ENDS,LATER,SPOTS,LOOK,SEEN,EAR,MSG,OLD,
 FRAME:{c4_chair:[.51,.4,1.1],c4_thanks:[.53,.48,1.16],c4_old:[.51,.37,1.36],c4_nine:[.51,.42,1.08],c4_door:[.53,.42,1.2],c4_turn:[.51,.37,1.36],c4_cut:[.53,.5,1.14],c4_end:[.51,.42,1.06]},
 AWAY:{c4_thanks:["c4_silla",.5,.62,1.7],c4_old:["azotea",.62,.62,1.6],c4_door:["c4_escalera",.5,.3,1.7],c4_turn:["pierde0",.12,.2,2],c4_cut:["audifonos",.6,.66,1.5],c4_end:["c4_silla",.51,.5,1.25]},
 start(N,c){N.c4=null;const v=v4(N),ls=x=>Array.isArray(x)?x.filter(Boolean):[],two=x=>Array.isArray(x)&&x.length===2&&x.every(s=>typeof s==="string"&&s),know=ls(c.know),broken=ls(c.prom).filter(p=>p.kept===false&&two(p.t)).pop(),h=ls(c.heard).filter(x=>x.b!=="c3_asked"&&two(x.y)&&two(x.s)&&x.y[0]!==x.s[0]&&!/silenc/.test(x.y[0])).pop();
  v.old=know.includes("c3_told")?"told":(c.ends||{})[3]==="fixed"?"fixed":broken?(/^(telefono|tel|secreto|sec)$/.test(broken.id||"")?"broke":"owed"):h?"quote":"hush";v.q=broken&&/^(owed|broke)$/.test(v.old)?{y:broken.t,s:broken.t}:h?{y:h.y,s:h.s}:null;N.o=3;
  const free=Object.keys(NOISE).filter(id=>id==="c4_door"||!N.w.includes(BASE.find(b=>b.id===id).w));v.noise=free[(N.nid||Math.random()*9|0)%free.length];this.load(N)},
 load(N){const v=v4(N);BASE.forEach((b,i)=>BEATS[i]=b);BEATS[2]=fill(OLD[v.old],v.q||QUOTE);const i=BEATS.findIndex(b=>b.id===v.noise);if(i>=0)BEATS[i]={...BEATS[i],...NOISE[v.noise],w:N.w[0],nb:0}},
 options(N,b,clear,see){if(!b.nb&&N.w.includes(b.w)&&!clear)return b.ho;const s=SEEN[b.id];return s&&N.seen.includes(s.s)?b.to.concat(s):b.to},
 need:N=>!(N.c4&&N.c4.nine)||N.r>0&&(N.k.includes("c4_side")||N.k.includes("c4_name")),
 /* where this night turned. The fight itself never decides it, only what came nine nights later */
 turn(N,k,f){const v=v4(N),q={later:"later",small:"calm",saved:"fix"}[k];if(k==="rehearsed")return null;if(q)return v.hits[q]>1&&f.by(p=>p.q===q)||f.bad();const both=N.k.includes("c4_side")||N.k.includes("c4_name");return!both?f.at("c4_door"):N.h>=2?f.bad():N.o>=4&&N.r?f.at("c4_end"):f.by(p=>p.g<0&&p.id!=="c4_end")||f.by(p=>p.g===0&&p.id!=="c4_end")},
 why(N,k){if(k!=="polite")return null;if((N.bad||0)>=3)return UI.goneW;const v=v4(N),both=N.k.includes("c4_side")||N.k.includes("c4_name");
  if(!both)return["You never told her where you were during those four minutes, or what hurt you.","Nunca le dijiste dónde estabas en esos cuatro minutos, ni qué te dolió."];
  if(N.h>=2)return["Twice you said one thing and she heard another. You could have heard your line first.","Dos veces dijiste algo y ella oyó otra cosa. Podías oír tu frase antes de decirla."];
  if(N.o>=4&&N.r)return v.broke?["She asked for silence, and you broke it.","Te pidió silencio y lo rompiste."]:["She asked for silence, and you talked.","Te pidió silencio y hablaste."];
  return["You told her the truth. You two just hadn't found your way back yet.","Le dijiste la verdad. Todavía les faltaba acercarse."]},
 /* how a line reaches her: whole, bent, or as nonsense */
 lands(c){return c.fun?"fun":c.z?"bent":"whole"},
 /* hear yourself: a minute, and from the fourth time on she sees you rehearsing */
 echo(N){const v=v4(N);v.echo++;N.min++;return v.echo>=4},
 meet(N,q){const v=v4(N);if(!q||v.ph.includes(q))return false;v.ph.push(q);const k=EAR[q].k;if(!N.k.includes(k))N.k.push(k);return true},
 apply(N,c,b){const v=v4(N);
  if(!b.act){v.said.push({t:c.t,z:c.z||null,q:c.q||null,a:c.a||null,b:b.id});
   return}
  if(!v.nine){this.nine(N);N.o+=c.o||0;N.h+=c.h||0;N.x+=c.x||0;N.r+=c.r||0}
  if(c.q){v.hits[c.q]++;v.lq=c.q}if(c.cut)v.cut=c.cut},
 /* nine days pass: the fight weighs, but it doesn't decide. The clock starts again on the recording */
 nine(N){const v=v4(N),f=v.said.filter(s=>!s.z).length;v.nine=1;N.o=f>1?1:f?0:-1;N.h=0;N.x=0;N.r=0;N.min=53;N.hf=0;N.breaths=0;N.away=0;N.bad=0;N.fr=0;N.badAt=null},
 /* the roof opens the way your message left her, and the last scene shows how far apart you are */
 far(N){return N.o<4||N.h>1},
 scene(N){const v=v4(N),i=N.i;if(i===3)BASE[3].f=BEATS[3].f=v.msg===2?"base":"seria",BASE[3].d=v.msg===2?["You brought a chair. She'd already opened one for you, next to hers. A small speaker is playing the recording from that night.","Llegaste con tu silla. Ella ya había abierto otra para ti, junto a la suya. En una bocina chiquita suena la grabación de esa noche."]:["She came up anyway. On the floor, a small speaker is playing the recording from that night.","Subió de todos modos. En el piso, una bocina chiquita toca la grabación de esa noche."];
  if(i===7)BASE[7].d=this.far(N)?["Lala's kitchen. Before pressing play, she moved your chair over to the wall. She puts a finger to her lips.","La cocina de Lala. Antes de ponerla, llevó tu silla hasta la pared. Ella se pone un dedo en la boca."]:["Lala's kitchen. Your chair is right next to hers. She puts a finger to her lips.","La cocina de Lala. Tu silla está junto a la suya. Ella se pone un dedo en la boca."];return i===3||i===7?BASE[i].d:null},
 message(N,i){const v=v4(N),m=MSG[i];v.msg=i;if(m.o)N.o+=m.o;return m},
 tray(N){const v=v4(N);return FILTERS.map(q=>({t:SHORT[EAR[q].k],on:v.ph.includes(q)}))},
 ending(N,e){const v=v4(N),H=v.hits,n=H.later+H.calm+H.fix,both=N.k.includes("c4_side")||N.k.includes("c4_name");
  if((N.bad||0)>=3)return"polite";
  if(N.o>=4&&N.h<=1&&N.r>0&&both&&v.echo<5){if(e==="quiet"&&!v.broke)return"chair";return N.o>=5&&N.h===0?"laugh":"polite"}
  if(v.echo>=5)return"rehearsed";if(n>=2){const top=FILTERS.slice().sort((a,b)=>H[b]-H[a]||(b===v.lq)-(a===v.lq))[0];return{later:"later",calm:"small",fix:"saved"}[top]}
  return"polite"},
 finish(N,c,end){const v=v4(N),win=!!ENDS[end].win,h=(N.heard||[]).filter(x=>x.y&&x.s).slice(-3).map(x=>({b:x.b,y:x.y,s:x.s,ok:win?1:0}));
  return{...c,v:1,ends:{...(c.ends||{}),4:end},near:Math.max(-3,Math.min(6,N.o-N.h)),know:[...new Set([...(c.know||[]),...N.k])],heard:[...(Array.isArray(c.heard)?c.heard:[]).map(x=>win?{...x,ok:1}:x),...h],fixedHeard:win?1:0,past:{...(c.past||{}),c4:{heard:win,/* you owned the broken promise to her face */own:/^(owed|broke)$/.test(v.old)&&v.said.some(s=>s.b==="c4_old"&&s.t[0]===OLD.owed.to[0].t[0])?1:0}},cut:v.cut}},
 /* the choice with no right answer: what became of the door */
 before(N,k){const v=v4(N),w=!!ENDS[k].win,know=(N.k||[]).includes("c4_side"),who=know?["Somebody holding it shut for me,","Alguien que me estaba cuidando la puerta"]:["Somebody I know,","Alguien que conozco"],put=x=>x.map((t,i)=>t.replace("{who}",who[i]));
  if(v.cut==="keep")return[!w&&know?["She sent in the recording with the door left in. The radio host asked what that noise was. “Somebody holding it shut,” she said, and changed the subject.","La mandó con la puerta. En la radio le preguntaron qué era ese ruido. «Alguien que la estaba deteniendo», dijo, y cambió de tema."]:w?put(["She sent in the recording with the door left in. The radio host asked what that noise was. “{who}” she said.","La mandó con la puerta. En la radio le preguntaron qué era ese ruido. «{who}», dijo."]):["She sent in the recording with the door left in. The radio host asked what that noise was. “Somebody leaving,” she said.","La mandó con la puerta. En la radio le preguntaron qué era ese ruido. «Alguien que se fue», dijo."]];
  if(v.cut==="cut")return[w?["She sent in the recording without the door. It's perfect. Nobody will ever know you were there, and some nights that bothers you.","La mandó sin la puerta. Quedó perfecta. Nadie va a saber que ahí estuviste, y hay noches en que eso te pesa."]:["She sent in the recording without the door. Nobody will ever know you were there.","La mandó sin la puerta. Nadie va a saber que ahí estuviste."]];
  return[["She sent in the recording. She didn't tell you what she did with the door.","La mandó. No te dijo qué hizo con la puerta."]]}
};
return CAP})();
if(typeof module!=="undefined")module.exports=C4;else(window.CAPS=window.CAPS||{})[4]=C4;

})();
