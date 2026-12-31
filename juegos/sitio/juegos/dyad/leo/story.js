// Discrete facts and role-bound dialogue. No access to free-form transcripts.
function scriptFor(f,T){
 const {p,who:k,origin:o,opening:v,response:r,photo:q,boundary:b,pledge:g,follow:l,invite:a,night:y,seen,witness:w}=f;
 const n=k?'Leo':'Inés', atCafe=p===15||p===17||p===18||p===19||(p===20&&a)||(p===22&&a);
 const s={scene:atCafe?'cafe':'near',title:'',say:'',line:'',by:n,actions:[],speak:false,at:T('Viernes · 20:16','Friday · 8:16 pm'),hint:''};
 const act=(id,icon,es,en)=>s.actions.push([id,icon,T(es,en)]);
 const tell=(es,en)=>s.say=T(es,en);
 const note=(es,en)=>s.line=T(es,en);
 const title=(es,en)=>s.title=T(es,en);
 const talk=(es,en)=>{s.speak=true;s.hint=T(es,en)};
 const cam=()=>act(0,'camera','Mirar por el visor','Look through the lens');
 const show=T('La inauguración','The opening');
 const quiet=T('El paseo','The walk');
 if(atCafe)s.at=T('Domingo · 10:42','Sunday · 10:42 am');
 switch(p){
 case 0:
  s.scene='lobby';s.by=T('I   /   Ciudad de México','I   /   Mexico City');
  title('¿A qué suena una foto?','What does a photo sound like?');
  note('El metro pasa bajo la galería. Los vasos vibran. Alguien más lo oyó.','The train passes under the gallery. Two glasses rattle. Someone else heard it.');
  break;
 case 1:
  s.scene='camera';s.by=T('Vera · anfitriona','Vera · host');
  title('Una sola toma','One shot');
  tell('Te presto mi cámara. Mañana a las seis dejo de recibir fotos. Si quieres colgar algo, pregúntale antes a quien salga contigo.','Borrow my camera. Tomorrow at six I close submissions. If you want to hang something, ask whoever’s in it with you first.');
  act(0,'back','Volver a la galería','Back to the gallery');break;
 case 2:
  s.scene='art';s.by=T('Sala 01   /   Luz sobre manta','Room 01   /   Light on canvas');
  title('Dos minutos antes','Two minutes before');
  note('En la ficha alguien escribió a lápiz «Mi hermana sostuvo el tripié durante la tormenta. Es una foto de las dos, aunque no nos vean».','Penciled on the label. “My sister held the tripod through the storm. This is a picture of us both, even if you can’t see us.”');
  act(0,'back','Volver a la galería','Back to the gallery');break;
 case 3:
  s.by=n+'  ·  '+(k?'32':'30');
  if(w&1)note('Me reconoce y baja la voz. Lo que le conté se queda entre los dos.','A familiar glance. What I shared is still just between us.');

  talk('Dile algo a '+n+'…','Say something to '+n+'…');
  act(1,'eye','Sostener la mirada','Meet their eyes');act(2,'pause','Esperar en silencio','Wait in silence');act(3,'back','Volver','Step back');break;
 case 4:
  note('El clic de una cámara me devuelve a las fotos de familia. ¿Dónde estaba yo?','A shutter clicks. For a second I’m back in the family photos. Where was I?');
  act(0,'sun','Haciendo reír a todos','Making everyone laugh');act(1,'camera','Detrás de la cámara','Behind the camera');act(2,'skip','Dejar pasar el recuerdo','Let the memory pass');break;
 case 5:
  talk('Respóndele con tus palabras…','Answer in your own words…');
  act(1,'eye',k?'Escuchar el cristal':'Señalar las sombras',k?'Listen to the glass':'Point to the shadows');
  if(seen>1)act(3,'art','Contarle de las dos hermanas','Tell him about the sisters');
  break;
 case 6:case 7:
  s.by=T('Por dentro','Inside');
  if(p===6){title('Se me va la voz','My voice catches');note('Iba a contar algo personal. Me escondo detrás del visor, como antes. '+n+' espera.','I was going to share something personal. I hide behind the lens, like I used to. '+n+' waits.');}
  else {title('Casi hago un chiste','I almost make a joke');note('Iba a dejar un silencio. Me sale una risita para romperlo. Todavía puedo parar.','I meant to leave a little silence. A nervous laugh slips out instead. I can still pause.');}
  act(0,'pause',p===6?'Respirar y terminar la frase':'Respirar y escuchar',p===6?'Breathe and finish the sentence':'Breathe and listen');act(1,'sun','Tomarlo con humor','Make light of it');break;
 case 8:
  talk('¿Qué te gustaría hacer?','What would you like to do?');
  cam();act(1,'pocket','Guardar la cámara','Put the camera away');break;
 case 9:
  s.scene='lens';s.by='';break;
 case 10:
  note('Levanta la mano. No hubo clic. Todavía queda una toma.','A hand goes up. No click. You still have one shot.');
  talk('Dile algo…','Say something…');act(0,'down','Bajar la cámara','Lower the camera');act(2,'pocket','Guardar la cámara','Put the camera away');break;
 case 11:
  note(q===1?'Clic. Dos sombras sobre la manta.':'Clic. Las flores todavía tiemblan.',q===1?'Click. Two shadows on the canvas.':'Click. The flowers are still shaking.');
  talk('¿Qué puedes prometer?','What can you promise?');
  break;
 case 12:
  s.scene='lab';s.at=T('Sábado · 17:54','Saturday · 5:54 pm');s.by=T('Mensaje de Vera','Message from Vera');
  tell('Se cayó una pieza. Puedo poner su foto en la pared si me la pasas ahora. Abro en seis minutos.','An artist pulled out. I can put your photo on the wall if you send it now. Doors open in six minutes.');
  note(g===2?'Acordamos que la copia se quedaría conmigo, en privado.':k?'Le prometí a Leo guardarle la copia y no exponerla.':'Le prometí a Inés que la vería y elegiría el título antes de exponerla.',g===2?'We agreed I’d keep the print private.':k?'I promised Leo the print would be his, away from the public wall.':'I promised Inés she could see and name the print before it went on display.');
  act(0,'mail',g===2?'Guardarla en mi cajón':'Entregarle el sobre',g===2?'Keep it in my drawer':'Deliver the envelope');
  act(1,'call','Consultar a '+n+' primero','Check with '+n+' first');act(2,'art','Colgarla sin avisar','Hang it without asking');break;
 case 13:
  talk('¿Quieres otro encuentro?','Would you like to meet again?');
  act(0,'check','Asentir','Nod yes');act(1,'back','Despedirme','Say goodbye');break;
 case 14:
  s.at=T('Sábado · 18:10','Saturday · 6:10 pm');s.scene='lab';
  talk('Puedes reconocer lo que pasó…','You can acknowledge what happened…');
  act(0,'down','Retirar la foto','Take down the print');break;
 case 15:
  if(b===1)note('«Me acuerdo de cuando bajaste la cámara. Gracias».','“I remember you lowering the camera. Thank you.”');
  else if(w&1)note('Acerca la silla para que nadie más escuche.','The chair moves closer so no one else can hear.');
  else if(w&2)note(k?'Trae la grabadora de su trabajo.':'Hay tinta de imprenta en sus dedos.',k?'He brought his field recorder.':'She has printer’s ink on her fingers.');
  talk('Propón un plan o despídete…','Make a plan or say goodbye…');break;
 case 16:
  s.at=T('Sábado · 17:57','Saturday · 5:57 pm');s.scene='lab';
  act(0,'mail','Rechazar la exposición','Turn down the exhibition');act(1,'art','Exponerla de todos modos','Hang it anyway');break;
 case 17:
  talk('Dile si te late el plan…','Say how you feel about that…');act(0,'check','Asentir','Nod yes');act(1,'back','Negar con la cabeza','Shake my head');break;
 case 18:case 19:
  title(p===19?'Cambiamos el plan':'Otra cita',p===19?'A change of plan':'Another date');
  note(p===19?'La invitación cambió de manos. Acordamos volver a vernos.':'Anoto la hora en el reverso del boleto. Los dos elegimos volver.',p===19?'The invitation changed hands. We chose to meet again.':'I write the time on the back of the ticket. We both chose to come back.');break;
 case 20:
  title('Un poco de espacio','A little space');
  note('No hay otra fecha. Me toca respetar esa distancia.','We set no date. It’s my turn to give some space.');break;
 case 21:
  title('Se acaba la luz','The light goes out');
  note(n+' se va. No quedamos en volver a vernos.',n+' leaves. There’s no plan to meet again.');break;
 case 22:
  title('Hasta aquí','Enough for tonight');s.by=T('Yo','Me');
  note('Me despido de '+n+'. También puedo elegir no seguir. La vida continúa.','I say goodbye to '+n+'. I can choose to stop here, too. Life goes on.');break;
 }
 if(p>=18){
   s.scene='end';
   s.speak=false;
   s.by=T('Fin del capítulo I','End of chapter I')+'   /   '+n;
   s.at=T('La última foto','The last frame');
   if(q&&g)act('rewind','replay','Volver al sábado','Revisit Saturday');
   act('again','eye','Otra noche','Another night');
   act('reflect','book','Mi libreta','My notebook');
 }
 return s;
}

// Strings and subtitles only. The WASM module chooses who says which line.
const castText=[[],[
 [
  "Hola, soy Leo. Hay un refrigerador ahí adentro que canta en fa. Ahora no puedo dejar de oírlo.",
  "Hi, I’m Leo. There’s a fridge in there humming an F. Now I can’t unhear it."
 ],
 [
  "¿También te cuesta empezar? Soy Leo. Podemos hacer como que ya nos presentaron.",
  "Hard to get started? I’m Leo. We could pretend someone already introduced us."
 ],
 [
  "Gracias por no llenar el silencio. Escucha. Cuando pasa el metro, vibran los vasos. Soy Leo.",
  "Thanks for leaving that silence alone. Listen. When the train passes, the glasses sing. I’m Leo."
 ],
 [
  "Colecciono sonidos que están a punto de desaparecer. Hoy, esos vasos. ¿Cómo harías una foto de un sonido?",
  "I collect sounds just before they disappear. Today, those glasses. How would you photograph a sound?"
 ],
 [
  "¿El refri en su gira de despedida? Va, tú diseñas la portada. Pero deja mi cara fuera, ¿sí?",
  "The fridge on its farewell tour? Fine, you design the cover. Just keep my face out of it, okay?"
 ],
 [
  "Mira cómo tiemblan las flores con cada tren. Me gusta que te quedes a escuchar. ¿Lo intentamos? Sin caras, por favor.",
  "See the flowers shaking with each train? I like how you stay and listen. Shall we try it? No faces, please."
 ],
 [
  "Yo también me escondo. Detrás de un micrófono, en mi caso. Probemos una foto en la que no salga mi cara.",
  "I hide too. Behind a microphone, in my case. Let’s try a picture that doesn’t show my face."
 ],
 [
  "Sí, la del tripié. Casi puedo oírles los dientes castañetear. ¿Hacemos la nuestra? Sin caras.",
  "Yes, the one with the tripod. You can almost hear their teeth chatter. Shall we take ours? No faces."
 ],
 [
  "Espera. Te pedí que no saliera mi cara.",
  "Wait. I asked you to keep my face out of it."
 ],
 [
  "¿Me guardarías la copia? No me gustaría verla en la pared de la galería.",
  "Would you save the print for me? I don’t want to see it up on the gallery wall."
 ],
 [
  "Entonces no hay foto. Me gusta que esta noche no la tenga nadie más. ¿Seguimos el domingo en el café?",
  "So there’s no picture. I like that no one else gets to keep tonight. Continue at the café on Sunday?"
 ],
 [
  "Estoy frente a la foto. ¿Por qué decidiste por los dos?",
  "I’m standing in front of the photo. Why did you decide for both of us?"
 ],
 [
  "Puse tu copia en mi piano. Al fin tengo una portada para mis sonidos. ¿A dónde vamos la próxima vez?",
  "Your print lives on my piano. I finally have cover art for the sounds I collect. Where do we go next?"
 ],
 [
  "Gracias por preguntar y por escuchar mi no. Grabé el ruido del metro para ti. ¿Qué hacemos la próxima vez?",
  "Thanks for asking, and for hearing my no. I recorded that train sound for you. What should we do next time?"
 ],
 [
  "Gracias por quitarla. Vine a tomar este café porque sí quería hablarlo. Todavía me duele.",
  "Thanks for taking it down. I came for coffee because I wanted to talk it through. It still hurts."
 ],
 [
  "Gracias por dejar la copia en casa. Puedo cerrar los ojos y verla. ¿Me invitas a algún lado?",
  "Thanks for keeping it at home. I can still see it with my eyes closed. Where would you take me?"
 ],
 [
  "Traje los audífonos. Grabé el ruido del metro para ti. ¿Salimos otra vez?",
  "I brought my headphones. I recorded that train sound for you. Want to go out again?"
 ],
 [
  "Te entiendo, pero no. La pared no. ¿Puedes decírselo a Vera?",
  "I get it, but no. Not the wall. Will you tell Vera?"
 ],
 [
  "Me saturan los lugares llenos. ¿Y si mejor caminamos por la colonia al amanecer? Yo llevo café.",
  "Crowds are a lot for me. Could we walk around the neighborhood at sunrise instead? I’ll bring coffee."
 ],
 [
  "El jueves grabo hasta tarde. ¿Y si desayunamos juntos el viernes, antes de que despierte la ciudad?",
  "I’m recording late on Thursday. Friday breakfast before the city wakes up?"
 ],
 [
  "El jueves al amanecer. Dos cafés. Te voy a enseñar cómo suena la ciudad antes de que abra las ventanas.",
  "Thursday at sunrise. Two coffees. I’ll show you what the city sounds like before it opens its windows."
 ],
 [
  "Viernes, siete y media. Esta vez llevo yo la cámara.",
  "Friday at seven thirty. This time I’ll bring the camera."
 ],
 [
  "Me gustó este rato. Todavía pienso en la cámara apuntándome. Hoy prefiero dejarlo aquí.",
  "I liked spending time with you. I still think about that lens pointing at me. I’d like to stop here for today."
 ],
 [
  "Que la hayas quitado importa. También importa que la colgaras. Necesito tiempo. Si quiero vernos te busco yo.",
  "Taking it down matters. So does putting it up. I need time. I’ll reach out if I want to meet."
 ],
 [
  "Me importa que me escuches cuando digo que no. Voy a volver con mis amigos.",
  "It matters that you hear me when I say no. I’m going back to my friends."
 ],
 [
  "La foto sigue ahí y yo sigo sin haber dicho que sí. Voy a hablar con Vera.",
  "The picture is still up, and I still haven’t said yes. I’m going to talk to Vera."
 ],
 [
  "Leo. Siempre traigo una grabadora. Hoy me propuse dejarla en la mochila.",
  "Leo. I always carry a recorder. Tonight I’m trying to keep it in my bag."
 ],
 [
  "Grabo sonido para películas. A Vera la conocí persiguiendo el ruido de una puerta en su edificio.",
  "I record sound for films. I met Vera chasing the sound of a door in her building."
 ],
 [
  "Tendrías que preguntárselo en persona. No quiero hablar por nadie más.",
  "You’d have to ask them. I can’t speak for anyone else."
 ],
 [
  "No recuerdo que me hayas contado eso. ¿Me lo cuentas?",
  "I don’t remember you telling me. Will you?"
 ],
 [
  "Me acuerdo del clic, y de lo cerca que estábamos.",
  "I remember the click and how close we were."
 ],
 [
  "Te pedí que bajaras la cámara.",
  "I asked you to lower the camera."
 ],
 [
  "Íbamos a guardar la foto en privado.",
  "We agreed to keep the photo private."
 ],
 [
  "Sí. Lo que me confiaste se queda entre nosotros.",
  "Yes. What you told me in confidence stays between us."
 ],
 [
  "Ahora no. Prefiero seguir hablando.",
  "Not now. I’d rather keep talking."
 ],
 [
  "Hoy no quiero salir en fotos. Podemos buscar otra cosa.",
  "I don’t want my picture taken tonight. We could find something else."
 ],
 [
  "Gracias por confiar en mí. ¿Nos quedamos aquí un segundo? Sin apurarnos.",
  "Thanks for trusting me. Can we take a moment? No rush."
 ],
 [
  "Hay fotos que hacen ruido. Como esa de la montaña. Me dan ganas de escuchar lo que pasó justo antes.",
  "Some photographs make a noise. Like that mountain. I want to hear the moment before it happened."
 ],
 [
  "Gracias. Con esa luz hasta yo me sonrojo.",
  "Thank you. In this light, even I blush."
 ],
 [
  "Podemos quedarnos así un momento.",
  "We can take a moment."
 ],
 [
  "Está bien. Si prefieres, podemos dejarlo aquí.",
  "That’s fine. We can stop here if you prefer."
 ],
 [
  "Me hiciste reír. Ahora cuéntame en serio.",
  "You made me laugh. Now tell me for real."
 ],
 [
  "No estoy seguro de haberte entendido. ¿Cómo lo dirías de otra forma?",
  "I’m not sure I caught that. Could you say it differently?"
 ],
 [
  "Me gusta decidir qué se muestra de mí.",
  "I like to decide what people see of me."
 ],
 [
  "Estoy frente a la foto. Eso es lo que tengo en la cabeza.",
  "I’m standing in front of the photo. That’s what’s on my mind."
 ],
 [
  "Lo difícil es que teníamos un acuerdo.",
  "The hard part is that we had an agreement."
 ],
 [
  "Esta vez no me da risa.",
  "It’s not funny this time."
 ],
 [
  "Sí, te escucho. Soy Leo. ¿Oyes cómo suenan los vasos cuando pasa el metro?",
  "Yes, I hear you. I’m Leo. Hear the glasses sing as the subway goes by?"
 ],
 [
  "¿Me oyes tú? Si quieres nos alejamos un poco de la gente.",
  "Can you hear me? We could move away from the crowd."
 ],
 [
  "Bien. Estaba buscando un lugar tranquilo. ¿Y tú?",
  "Good. I was looking for somewhere quiet. How about you?"
 ],
 [
  "Hace un rato oí la risa de mi hermana entre tanta gente. Y eso que vive lejísimos.",
  "I heard my sister laugh in the crowd a moment ago. And she lives so far away."
 ],
 [
  "Ven, te quiero enseñar algo. ¿Ves las flores de la mesa?",
  "Come here, I want to show you something. See those flowers on the table?"
 ],
 [
  "Ya te ubico. Soy Leo, el del sonido. ¿Seguimos?",
  "I remember you. I’m Leo, the sound guy. Shall we carry on?"
 ],
 [
  "Yo también quería conocer a alguien. ¿Damos una vuelta por aquí?",
  "I wanted to meet someone too. Want to look around together?"
 ],
 [
  "¿En serio? Cuéntame un poco más.",
  "Really? Tell me a little more."
 ],
 [
  "¿Quieres saber de mí o de la exposición?",
  "Do you want to know about me or about the exhibition?"
 ]
]];
