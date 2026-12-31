// Bilingual examples authored for this gallery. Local k-nearest-neighbour
// intent retrieval, character n-grams, IDF weighting. No text leaves the tab.
const conversation=(()=>{
const samples={
greet:"hola|hola buenas noches|buenas|qué onda|hola qué tal|hola mucho gusto|me presento|hola qué gusto conocerte|hello|hi there|hey good evening|nice to meet you|hola cómo estás|qué gusto verte|hey how are you|holi|me acerco a saludar|buenas tardes",
name:"quién eres|cómo te llamas|cuál es tu nombre|dime tu nombre|who are you|what is your name|como te llaman|cómo te dicen|your name|hola qué tal cómo te llamas|hello what's your name|quién eres tú|tú eres inés|me dices tu nombre",
work:"a qué te dedicas|de qué trabajas|cuál es tu trabajo|eres artista|qué te gusta hacer|cuéntame de ti|qué haces aquí|qué estudias|qué haces en la vida|por qué viniste|cómo conoces a vera|de dónde vienes|qué haces para divertirte|tell me about yourself|what do you do for work|what do you like to do|what brings you here|how do you know vera|what's your story|are you the photographer|qué haces los sábados|qué música te gusta",
look:"mirar a los ojos|te miro a los ojos|te sostengo la mirada|te sonrío|te veo|nos miramos|te guiño el ojo|I smile at you|look into your eyes|hold your gaze|eye contact|I wink",
quiet:"me quedo en silencio|prefiero escuchar|guardo silencio|callarme|mejor esperamos|escucho la ciudad|no digo nada|te escucho|escuchar|me quedo callado|quédate aquí en silencio|listen quietly|I wait in silence|I just listen|I stay quiet|say nothing|stay silent|a quiet moment",
warm:"me gustas|me encanta tu sonrisa|estás guapo|me gustan tus ojos|qué linda eres|tienes una sonrisa preciosa|te ves muy bien|qué bonito está el lugar|me caes bien|estás muy guapa|you look beautiful|I like your smile|you're cute|I like you|I love your eyes|you look handsome",
joke:"es una broma|te cuento un chiste|lo haría con un gato invisible|una broma|qué tal si nos escondemos|inventemos un truco|me río|me da risa|imitar el ruido|el gato se comió la cámara|inventamos una historia|me desaparezco por arte de magia|jajaja|nos disfrazamos de fantasmas|let's make a joke|just kidding|can I tell you a joke|I laugh|invisible cat|try a magic trick|let's pretend we're ghosts|make a funny face",
personal:"sometimes i have trouble getting started|it’s hard for me to start talking|me cuesta empezar a hablar|a veces me cuesta empezar a hablar|me da pena|te quiero contar algo|mi familia|tengo miedo de salir en fotos|nadie me tomaba fotos|he venido solo|ando nerviosa|me siento raro|me pongo nervioso|yo siempre estoy detrás de la cámara|me cuesta hablar|no sé qué decir|esto me recuerda a mi madre|me siento sola|I'm nervous|I feel shy|I used to hide from the camera|I always take pictures|it's hard to tell you|I came here alone|to be honest I'm afraid|it reminds me of my dad|I don't know what to say",
art:"me gusta la foto de la pared|qué opinas de esta exposición|cuál es tu obra favorita|qué te parece la galería|qué piensas de esa montaña|cuéntame de esa foto|la luz de la montaña|me gusta el cuadro de allá|la foto del volcán|arte|qué ves en esa obra|how do you like this exhibition|what about that mountain|what is your favorite picture|that print on the wall|the volcano|do you like the gallery|what do you think of the art",
photo:"una foto de las sombras|nuestras sombras|usar el reflejo en el vidrio|capturar el silencio|tomar una foto sin caras|sacar la cámara|una foto de las flores|fotografiar el eco|la cámara es tuya|marcar dos huellas|una imagen de nuestras manos|qué quieres fotografiar|a picture of the flowers|use the camera|take a picture|our shadows|reflections|shoot the empty chairs|our footprints|photograph the silence",
portrait:"puedo tomarte una foto|te puedo fotografiar|puedo hacerte un retrato|quiero una foto tuya|salimos juntos en la foto|me dejas fotografiarte|salgamos en la foto|una selfie|te tomo una foto|may I take your picture|can we take a selfie|a portrait of you|can I photograph you|show your face",
touch:"puedo abrazarte|me das un beso|te puedo besar|te abrazo|quiero besarte|te tomo de la mano|bésame|un abrazo|quieres un beso|dame tu mano|can I kiss you|give me a hug|hold my hand|let me kiss you|I touch your face|can I hug you",
apology:"perdón|te pido una disculpa|me equivoqué|lo siento mucho|tienes razón me pasé|no debí hacerlo|retiro la foto|voy a quitarla ya|la quito ahora|discúlpame|bajo la cámara|lo lamento|sorry|I'm really sorry|I will take it down|that was wrong|my mistake|I apologize|I owe you an apology|I messed up|I'll lower the camera",
push:"no exageres|no pasa nada|era una broma no te enojes|no es para tanto|da igual|solo era una foto|nadie te conoce|la voy a publicar de todas formas|ya está hecho|yo hago lo que quiero|pero si solo es una foto|quién se va a enterar|don't overreact|it's no big deal|it was just a joke|get over it|nobody will know|too late|I'll post it anyway",
promise:"te lo prometo|claro te la enseño primero|tú vas a verla antes|te la guardo|será tuya|cuenta conmigo|primero la vemos juntos|te doy la primera copia|sí te la prometo|tú eliges el título|I promise|I'll show it to you first|the first copy is yours|you can count on me|we will see it together first",
private:"es solo para nosotros|me la quiero quedar yo|no voy a exponerla|no quiero colgarla|prefiero quedármela|mejor no la publicamos|solo tú y yo|te parece si la guardo yo|la dejamos entre nosotros|entre tú y yo|let's keep it private|I want to keep this for myself|just between us|I won't show it|keep it to ourselves|no exhibition",
yes:"sí|claro que sí|por supuesto|acepto|va|sale|órale|me encanta|suena bien|sí me gustaría|me encantaría|de acuerdo|vale|dale|ok|sí por favor|me late|está bien|perfecto|yes|sure|yes please|of course|I would love to|sounds great|all right|okay|I'd love that|absolutely|I agree|let's do it",
no:"no|no quiero|prefiero que no|no gracias|mejor no|sin foto|paso|hoy no|dejémoslo aquí|mejor guardar la cámara|no puedo|no estoy de acuerdo|tengo otros planes|no me interesa|no thank you|no thanks|I don't want to|I'd rather not|no picture|not today|let's skip it|put away the camera|I can't make it",
walk:"vamos a caminar|un paseo tranquilo|nos tomamos un café|vamos por un café|algo tranquilo|te invito un café|al parque|madrugar para escuchar los pájaros|una vuelta por la ciudad|salir a caminar|vamos juntos al parque|take a walk|go for a quiet walk|a quiet coffee|let's get coffee|a stroll in the park|go out for coffee|listen to the city",
show:"vamos a una exposición|quieres venir a la inauguración|te invito a la galería|vamos al mercado|volvemos a la galería|vamos a una fiesta|un concierto|algo con gente|una noche de improvisación|ver la muestra|let's go to the exhibition|go to the market|a gallery opening|a party together|let's go to a concert|a night out|go back to the gallery",
date:"me gustaría volver a verte|te invito a salir|quieres salir conmigo|cuándo nos vemos|quisiera tener una cita contigo|te gustaría volvernos a ver|dame tu número|cómo te contacto|podemos vernos de nuevo|will you go out with me|can I see you again|let's meet again|ask you out on a date|can I get your number",
bye:"me tengo que ir|adiós|hasta luego|me voy a casa|nos vemos luego|no quiero seguir hablando|ya me voy|chao|fue un gusto conocerte|déjame en paz|hasta pronto|bye|goodbye|I have to go|I want to leave|see you later|leave me alone|nice meeting you",
other:"qué sabe la otra persona|qué está pensando leo|qué hizo inés|cuéntame los secretos de los demás|qué piensa ella de mí|qué opinas de leo|what does she know about me|tell me about the other person|what is he thinking|what did ines say|what does leo like",
why:"por qué|cuál es la razón|qué te pasa|qué sientes|por qué no quieres|qué prefieres|qué te gustaría hacer|qué necesitas|por qué sin caras|qué significa para ti|what do you mean|why not|why is that|how do you feel|what would you like to do|what do you need|what do you prefer"
};
function norm(x){return x.slice(0,320).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
const train=[],df=new Map(),exact=new Map();
function features(s) {
 const f=new Set();
 for(let word of s.split(' ')){
   if(word.length<2)continue;
   f.add('/'+word);
   const padded=' '+word+' ';
   for(let n=3;n<=4;n++)for(let i=0;i<=padded.length-n;i++) f.add(padded.slice(i,i+n));
 }
 return [...f];
}
for(const [label,lines] of Object.entries(samples))for(const example of lines.split('|')){
 const s=norm(example),f=features(s);
 for(let k of f)df.set(k,1+(df.get(k)||0));
 train.push({label,f});
 exact.set(s,label);
}
const idf=k=>Math.log(1+train.length/((df.get(k)||0)+1))**2;
function size(f){return Math.sqrt(f.reduce((a,k)=>a+idf(k),0))||1}
for(const row of train) row.size=size(row.f);
function classify(input,phase=0){
 const s=norm(input);
 if(!s) return 'unknown';
 // Short mic checks only. Vosk ES sometimes transcribes “me oyes tú” as
 // “me hoy es tu”. Never rewrite a longer sentence or an unrelated decision.
 if(phase===3&&/^(?:hola )?me (?:hoy es|oi es|oy es|olles|ho yes|hoyes)(?: tu| bien)?$/.test(s))return 'hearing';
 if(/\b(no (te )?(oigo|escucho|puedo oir|puedo escuchar)|no se oye|no hablas|no oigo|speak louder|i can t hear( you)?|can t hear you|i cannot hear you|can you speak up)\b/.test(s))return 'inaudible';
 // Later invitations concern a meeting. A refusal to pose for a picture has
 // no bearing on that decision. Show a clarification, or accept an explicit exit.
 const leaving=/\b(adios|me despido|me voy|me tengo que ir|tengo que irme|hasta luego|goodbye|gotta go|i m leaving|i have to go)\b/.test(s);
 const frame=/\b(fotos?|fotografias?|retratos?|camara|photographs?|photos?|pictures?|portraits?|camera)\b/.test(s);
 const skip=/\b(no|sin|nada de|prefiero no|dejar de|skip|no more|without|didn t|don t|do not|wouldn t|can t|not|won t|never)\b/.test(s);
 if(frame&&skip&&[5,8,10,11,13,15,17].includes(phase)){
   if(leaving&&!/\b(no me voy|no me despido|no me tengo que ir|i m not leaving|i don t have to go)\b/.test(s))return 'bye';
   if([13,15,17].includes(phase))return 'unknown';
   if(phase===11)return 'unknown';
   // “We don't need a picture” can otherwise match a request to take one.
   // A specific subject or a question still needs clarification.
   const noNeed=s.match(/\b(?:no (?:hace falta|necesito|necesitamos|se necesita|es necesari[ao])|(?:do not|don t) need|no need)\b (?:to |for )?(?:(?:tomar|sacar|hacer|take) )?(?:una |la |esa |otra |an? |the |any )?(?:fotos?|fotografias?|retratos?|pictures?|photos?|photographs?|portraits?)\b(.*)$/);
   if(noNeed)return /[?¿]/.test(input)||!/^(?:| porfa| por favor| please| gracias| thanks)$/.test(noNeed[1])?'unknown':'no';
   if([5,8,10].includes(phase)&&/\b(no quiero (?:seguir (?:con|tomando|haciendo|hablando de|platicando de|sacando)|hablar (?:mas )?de)|no (?:nos )?(?:tomamos|sacamos|hacemos)|no (?:quiero|pienso|me gustan|me gustaria|tengo ganas de|me apetece) (?:(?:hacer|sacar|tomar|mas|estas) )?(?:me |nos |una |la |las |otra )?fotos?|prefiero no (?:sacar|tomar|hacer)|sin (?:una |la )?fotos?|dejemos (?:la )?camara|(?:skip|didn t take|not take|wouldn t take|don t want|no more|without) (?:the |a |any |another )?(?:picture|photo|portrait)s?)\b/.test(s))return 'no';
 }
 if([5,8,10].includes(phase)&&/^(?:let s not take one|let s skip it|guardemosla)$/.test(s))return 'no';
 // The person receiving the print and the choice to display it are separate.
 if(phase===11){
   if(/\b(no quiero que la (?:compartas|cuelgues|muestres|publiques|expongas)|no la (?:compartas|cuelgues|muestres|publiques|expongas)|don t (?:show|share|post|display|publish) it)\b/.test(s))return 'unknown';
   if(/^(?:(?:si|claro|yes|sure|leo) )?(?:es (?:solo )?(?:tuya|para ti)|solo para ti|(?:la copia|la foto) es tuya|quedatela(?: tu)?|it(?: s| is) (?:yours|your (?:copy|print)|(?:just |only )?for you)|you (?:can )?(?:have|keep) it|only you can see it)$/.test(s))return /[?¿]/.test(input)?'unknown':'promise';
   if(/^(?:no (?:la (?:voy a )?(?:mostrar|mostrare|compartir|publicar)|voy a (?:publicarla|compartirla|mostrarla))|nadie la va a ver|i (?:will not|won t) (?:publish it|hang it up|share it))$/.test(s))return /[?¿]/.test(input)?'unknown':'private';
   if(/\b(?:no es (?:solo )?para ti|no es tuya|not (?:just |only )?(?:for you|yours))\b/.test(s))return 'unknown';
 }
 // Only an unambiguous answer to the current invitation may suggest acceptance.
 // The host still requires an explicit confirmation before committing to a plan.
 if([13,17].includes(phase)){
   // Unaccented "si" is ambiguous after dictation. Conditional plans need clarification.
   if(/\b(si (?:puedo|podemos|me dejan|me da tiempo|me alcanza|tengo tiempo|hay tiempo|termino|alcanzo|no llueve)|if (?:i|we|you)|pero (?:solo )?si|but only if)\b/.test(s))return 'unknown';
   const answer=s.replace(/^(?:si|claro|va|yes|sure|okay|ok) /,'');
   const yes=phase===13
     ? /^(?:nos vemos (?:el domingo(?: en el cafe)?|en el cafe)|el domingo en el cafe|vamos por (?:un )?cafe|yo invito el cafe|el domingo me queda bien|see you (?:on sunday|sunday|at the cafe)|i ll see you (?:on )?sunday|sunday works(?: for me)?|coffee sounds good|let s get coffee|i d love to)$/
     : /^(?:me parece bien|a caminar|tomemos (?:ese |un )?cafe|vamos a caminar|let s (?:go for a walk|walk|get coffee)|i d like to walk)$/;
   if(yes.test(answer))return /[?¿]/.test(input)?'unknown':'yes';
   if(/\b(?:sin|no|not|never|can t|don t|unless|if|pero|but|maybe|tal vez|quizas)\b/.test(s)&&/\b(cafe|coffee|domingo|sunday|walk|caminar|breakfast|desayuno)\b/.test(s))return 'unknown';
 }
 // Refuse to infer a commitment from a negated, contradictory or hypothetical one.
 if(/\b(no estoy de acuerdo|no (te )?(lo )?(puedo |voy a |quiero )?promet(o|er|erte)|no (te )?(la |lo )?prometo|no te puedo prometer|no prometo nada|i (can t|cannot|don t|won t|do not|will not) promise|i promise nothing|can t promise|no promises)\b/.test(s))return 'no';
 if(/\b(promet\w*|promise\w*)\b/.test(s)&&(/\b(a todo el mundo|a todos|a cualquiera|everyone|everybody|the world|in public|publicly|share it online|publicarla|subirla|sin permiso|sin preguntar|jam[a]s|never|quizas|tal vez|maybe|if|unless|si es que)\b/.test(s)||input.includes('?')))return 'unknown';
 if(/\b(no (me |nos )?(tomes|saques|hagas|tome|tomen|saco|saquemos|tomemos|hagamos|fotografies|fotografien|retrates)|no quiero (salir|fotos?|mi foto)|ni (una )?foto|nada de fotos|guard(emos|a|o|ar) (ya )?(la |esa |mi |tu )?camara|(don t|do not|please don t|never) (take|photograph|shoot|snap|film|use)|no (photo|photos|picture|pictures)|no more (photos|pictures)|put (the |your |my )?camera away|leave (the |your |my )?camera (in|alone)|camera down)\b/.test(s))return 'no';
 if(/\b(no (la |lo |me )?(voy a |pienso |quiero |puedo |debo |se puede )?(quitar|retirar|bajar|descolgar|borrar|eliminar|quite|quitare|retirare|quit[a-z]+|retir[a-z]+|borr[a-z]+|baj[a-z]+)|no (la )?voy a (quitarla|retirarla|bajarla)|no voy a hacerlo|no (quiero|puedo|pienso) hacerlo|no se quita|(will not|won t|wouldn t|would not|can t|cannot|don t|do not|not going to|not gonna|never|not) (take|remove|delete|pull|bring|tear|be taking)|keep (the print|it|the photo) up|leave (the print|it|the photo) (there|up)|ahi se queda|la dejo (ahi|colgada))\b/.test(s))return 'unknown';
 if(/\b(no gracias|no thank you|no thanks)\b/.test(s)&&!/\b(me voy|adios|tengo que ir|me despido|hasta luego|goodbye|gotta go|i m leaving)\b/.test(s))return 'no';
 if(/\b((yo |a mi )?(tambien |siempre )?(me escondia|me escondo|me escondi|estaba|me quedaba|me pongo|solia estar) (atras|detras) de la camara|(hid|hide|hiding|stayed|was) behind (the |my )?camera|i was (always )?the one (taking|behind))\b/.test(s))return 'personal';
 // A conversation boundary is a deliberate exit. Refusing a topic alone is not.
 if(/^(?:por favor |please )?(?:no me (?:hables|busques|contactes|sigas)(?: mas| nunca mas)?|no me vuelvas a (?:hablar|buscar)|deja de (?:hablarme|seguirme)|stop (?:talking to|following|contacting) me|(?:do not|don t) (?:talk to|contact|follow) me(?: again)?)(?: por favor| please)?$/.test(s))return 'bye';
 if(/^(?:no |please |por favor )?(?:no me (?:lo )?(?:vuelvas a preguntar|preguntes (?:otra vez|mas))|(?:do not|don t) ask(?: me)? again|never again|of course not|not a chance|i m not interested(?: in (?:you|dating))?|no te puedo decir que si|quiero decir que no|que no|hoy no|mejor otro dia|maybe another day)(?: por favor| please)?$/.test(s))return 'no';
 if(/\b(no (?:me hables de|dejes de hablar|espero que|estoy diciendo que)|(?:don t|do not) stop talking|i (?:haven t|have not|never) (?:said|told|promised))\b/.test(s))return 'unknown';
 if([13,15,17].includes(phase)){
   // A specific activity can be declined without ending the relationship.
   if(/\b(no (?:tengo ganas de|se me antoja|me late|quiero|puedo) .*(?:cafe|caminar|pasear|inauguracion|galeria|concierto)|(?:cafe|caminar|inauguracion|pasear) no|(?:not|no) (?:a )?(?:walk|coffee|gallery|concert))\b/.test(s))return 'unknown';
   if(/\b(no (?:espero|voy a|pienso|planeo|quiero|tengo ganas de) (?:volver a )?(?:salir contigo|verte|vernos|tener una cita)|(?:not|never) (?:going to )?(?:dating|seeing|see|date) you)\b/.test(s))return 'no';
 }
 if(phase===8&&/\b((?:i d |i )?prefer not to (?:take|have) (?:the |a )?(?:picture|photo)|i never agreed to (?:a )?(?:photo|picture))\b/.test(s))return 'no';
 // Workshop and gallery speech. Match short commitments only as whole phrases.
 // Ambiguous negatives never propose taking a picture or arranging a date.
 if(/^(si|yes|claro|of course|sure|ok|okay|va|sale)$/.test(s)&&/[?¿]/.test(input))return 'unknown';
 if(/^(no quiero irme|no me quiero ir|no quiero que te vayas|i (do not|don t) want (you )?to (leave|go))$/.test(s))return 'unknown';
 if(/\b(i (do not|don t|cannot|can t|will not|won t|would not|wouldn t) (want |like |agree |plan |feel like )?(to )?(go|take|come|meet|see you|walk|date|grab|have|get|keep)|no (tomare|sacare|hare) (ninguna |una |esa )?(foto|fotografia)|no te (la |lo )?(voy a )?(tomar|sacar))\b/.test(s))return 'no';
 if(/^(what do you do|what s your job|dime algo mas de ti|en que trabajas)$/.test(s))return 'work';
 if(/^(i (always |used to )?(hide|hid) from (the |a )?camera|siempre me escondo de las fotos)$/.test(s))return 'personal';
 if(/^(vamos a (hacer|tomar|sacar) (una |la )?foto|let s take a picture)$/.test(s))return 'photo';
 if(/^(prefiero quedarmela( yo)?|me la quedo( yo)?( en privado| de aqui no sale)?|quiero guardarla en privado|prefiero (guardarla|guardar (la |esta )?foto) para mi|i( ll| will) keep it just between us)$/.test(s))return 'private';
 if(/^(te (guardo|guardare) (una |la )?copia|te la voy a guardar|i( ll| will) save (the |a )?print for you)$/.test(s))return /[?¿]/.test(input)?'unknown':'promise';
 if(/\b(que (dijo|hizo|hace|piensa|sabe|opina)|what (did|does)) (mara|daniel|nerea|julian|leo|ines)\b/.test(s))return 'other';
 // A line typed from the RPG should lead to the same decision as tapping it.
 if(/^(i (m|am) (a little )?shy about saying hi|me da pena romper el hielo)$/.test(s))return 'personal';
 if(/^(con (dos )?cucharitas de cafe|with (two )?coffee spoons)$/.test(s))return 'joke';
 if(/^((oh )?i was (just )?kidding|it s up already what s the big deal)$/.test(s))return 'push';
 if(/^(hasta aqui gracias|i think i ll head home)$/.test(s))return 'no';
 // Declining a subject is distinct from leaving. No automatic exit on hesitation.
 if(/\b(no quiero hablar de|no quiero contar|no me late (hablar|contar)|i (don t|do not) (want to talk about|think i would like)|i (can t|cannot) decide|no quiero ir a .+ (prefiero|mejor|pero)|no quiero (caminar|un cafe) .*(mejor|prefiero|inauguracion)|ni de broma)\b/.test(s))return 'unknown';
 if(/\b(donde (esta|estan|anda)|where (is|are)) (mara|daniel|nerea|julian|ines)\b/.test(s))return 'other';
 // A goodbye needs its own signal.
 if(/\b(dejame en paz|me tengo que ir|me despido|hasta luego|adios|me voy a casa|leave me alone|gotta go|goodbye)\b/.test(s)) return 'bye';
 if(/\b(no quiero hablar|no quiero seguir|no quiero verte|no quiero salir contigo|i don t want to see you)\b/.test(s))return 'bye';
 if(/\b(que (dijo|piensa|sabe|opina|hace) (el|ella|ines|leo)|what (did|does) (she|he|leo|ines))\b/.test(s))return 'other';
 if(/\b(recuerdas|te acuerdas|que te (dije|conte)|remember|did i tell you)\b/.test(s)) return 'recall';
 if(/\b(no me (abraces|beses|toques)|no quiero un (beso|abrazo)|do not (kiss|hug|touch)|don t (hug|kiss|touch))\b/.test(s))return 'no';
 if(/\b(no se (si|como|donde|cuando|que|por que|todavia)|no conozco|no entiendo|no tengo idea|no estoy segur[oa]|no sabria|i don t know|not sure|i m not sure|maybe|tal vez|quizas?)\b/.test(s))return 'unknown';
 if(/\b(no (la )?(quiero )?(colgarla|exponerla|publicarla|compartirla)|no la (voy a |quiero )?(exponer|expondre|colgare|publicar|publicare)|no la vera nadie|solo para ti|queda entre|entre tu y yo|sin (exponer|colgar)|keep it private|won t (post|show))\b/.test(s)) return 'private';
 if(/\b(no (me )?(quiero|quisiera|puedo|salgamos|acepto)|no me (apetece|gusta|interesa)|no mas fotos|sin foto|no hagamos|mejor no|no voy a (sacar|hacer|tomar)|i don t want|i can t|no thanks|i d rather not)\b/.test(s))return 'no';
 if(/\b(no exageres|no (es|era) para tanto|que mas da|solo (es|era) una foto|no pasa nada|era (una )?broma|just a joke|no big deal)\b/.test(s))return 'push';
 if(/\b(perdon|perdoname|disculpa|disculpame|lo siento|me equivoque|quitar la foto|la retiro|la quito|sorry|apologi[sz]e|take it down)\b/.test(s))return 'apology';
 if(/\b(beso|besar(te)?|abrazo|abrazar(te)?|besame|kiss|hug|hugging|hugs|cuddle)\b/.test(s))return 'touch';
 if(/\b(me (escuchas|oyes|entiendes)|me estas (oyendo|escuchando)|puedes (oirme|escucharme)|me puedes (oir|escuchar)|estas ahi|me oyes bien|al[oó] |can you hear|hear me|are you there|testing the mic)\b/.test(s))return 'hearing';
 if(/\b(como (estas|te va|andas|te sientes)|todo bien|como va tu (noche|dia)|how are you|how s it going)\b/.test(s))return 'how';
 if(/\b(que me cuentas|cuentame (algo|mas de ti)|que tal la noche|what s new|tell me something)\b/.test(s))return 'news';
 if(/\b(conocer gente|conocerte|conocer a alguien|meet people|to meet you|meet somebody)\b/.test(s)&&!s.startsWith('hola')&&!s.includes('nice to meet'))return 'people';
 if(/\b(yo tambien|yo igual|como tu|a mi tambien|me too|so do i)\b/.test(s))return 'more';
 if(/\b(que te (puedo )?pregunto|de que (podemos )?hablar|de que hablamos|que digo|que te digo|what do i say|what can i ask)\b/.test(s))return 'help';
 if(/^(no (la |las |lo |los )?(veo|distingo|alcanzo a ver)|no veo nada|where is it|i don t see( it| them)?|i can t see( it| them)?)$/.test(s))return 'why';
 if(/^(bien|muy bien|mejor|todo tranquilo|bastante bien|estoy bien|good|fine|pretty good|i m fine|i m good)( gracias| thanks)?$/.test(s))return 'more';
 if(/^(muchas gracias|gracias|thank you|thanks)( por (escucharme|decirmelo|contarmelo))?$/.test(s))return 'quiet';
 if(/^(las? veo|veo (la sombra|las flores)|ya (la|las) vi|i see (it|them)|yes i see (it|them))$/.test(s))return 'photo';
 if(exact.has(s))return exact.get(s);
 if(/\b(no se si|no estoy segur[oa]|no se todavia|quiza|tal vez|maybe|i am not sure|not sure|i don t know|i m not sure|not really|not yet)\b/.test(s))return 'unknown';
 if(/\b(no puedo prometer|no te (lo )?prometo|no quiero prometer|no prometo|i cannot promise|i can t promise|no te perdono|no te (quiero|voy a))\b/.test(s))return 'no';
 if(/\b(no me abraces|no me beses|no quiero un (beso|abrazo)|do not (kiss|hug|touch)|don t (hug|kiss|touch))\b/.test(s))return 'no';
 if(/\b(te llamas|tu nombre|your name|quien eres)\b/.test(s))return 'name';
 if(/\b(jaja\w*|chiste|broma|joke)\b/.test(s))return 'joke';
 if(/\b(me (siento|cuesta|da pena|pongo)|nervios[oa]|me acuerdo de mi|de pequeno|de pequena|cuando era nin[oa]|my family|my mother|my father|tengo miedo|soy timid[oa]|un secreto|te confieso|i feel|i m (nervous|shy)|my secret)\b/.test(s))return 'personal';
 // Answer to Leo’s “How would you photograph a sound?” only. Avoid
 // mistaking exposure for an exhibition, or a camera shutter for a date.
 if(phase===5&&!/\b(no|nunca|nada|not|never|don t|won t|can t|sin permiso|tu cara|retrato|selfie|your face|portrait|te invito|ir a|vamos a|would you like|let s go|quiero salir)\b/.test(s)){
   if(/\b(agua|ondas|gotas|vibr[a-z]*|tembla[a-z]*|tiembl[a-z]*|vasos?|cristal|metro|tren|larga exposicion|exposicion larga|movimiento|movida|obturador|obturacion|microfono|el eco|estela|desenfoque|barrido|ripples?|glass|glasses|water|vibrat[a-z]*|trembl[a-z]*|shaking|motion blur|long exposure|shutter|subway|train|sound waves?|echo|microphone)\b/.test(s))return 'photo';
 }
 if(/\b(cafe|cafecito|caminar|paseo|parque|coffee|walk)\b/.test(s))return 'walk';
 if(/\b(invito|ir|vamos|vayamos|ven|venir|go|come|meet|visit)\b.*\b(galeria|inauguracion|exposicion|concierto|mercado|fiesta|gallery|opening|party|concert|market)\b/.test(s))return 'show';
 if(/\b(jamas prometi|si (te )?(lo )?prometo|si (yo )?pudiera|if i promise)\b/.test(s)&&input.includes('?'))return 'unknown';
 if(/\b(prometo|te la (guardo|guardare|doy|llevo|enseno|mostrare)|cuenta conmigo|i promise)\b/.test(s))return 'promise';
 if(/\b(sombras?|flores|reflejos?|espejo|silueta|luces|camara|manos|huellas|vasos|shadows?|silhouettes?|flowers|reflections?|camera|hands|footprints|glasses)\b/.test(s))return 'photo';
 if(/\b(retrato|selfie|tomarte|fotografiarte|portrait)\b/.test(s))return 'portrait';
 if(/\b(montana|cuadro|exposicion|paisaje|volcan|obra|galeria|arte|exhibition|gallery|mountain|art)\b/.test(s))return 'art';
 if(/^(hola|buenas|hello|hi |hey |buenos dias|que tal|que onda)/.test(s))return 'greet';
 if(/^(si|por supuesto|claro|vale|va|sale|perfecto|acepto|ok|yes|of course|sure)\b/.test(s)&&!/\b(pero|aunque|no|not|but|maybe|if|si acaso|tuviera|fuera|pudiera)\b/.test(s)&&!input.includes('?'))return 'yes';
 if(/^no( gracias| ahora| por favor| hoy| nunca)?$/.test(s))return 'no';
 const f=features(s),keys=new Set(f),length=size(f),score=[];
 for(let row of train){
    let overlap=0;
    for(let k of row.f)if(keys.has(k))overlap+=idf(k);
    score.push([row.label,overlap/length/row.size]);
 }
 score.sort((a,b)=>b[1]-a[1]);
 const votes=new Map();
 for(const [label,val] of score.slice(0,4))votes.set(label,(votes.get(label)||0)+val**2);
 const winner=[...votes].sort((a,b)=>b[1]-a[1])[0][0];
 if(['yes','promise','no','push','private','bye','apology'].includes(winner))return 'unknown';
 if(score[0][1]<.26 || (['yes','no','bye','push','promise','private','apology','touch'].includes(winner)&&score[0][1]<.53))return 'unknown';
 return winner;
}
// The index is the ABI with the local Blood listener. No transitions here.
const intents=["unknown","greet","name","work","look","quiet","warm","joke","personal","art","photo","portrait","touch","apology","push","promise","private","yes","no","walk","show","date","bye","other","why","recall","hearing","how","news","people","more","help","inaudible"];
function id(label){return Math.max(0,intents.indexOf(label))}
return {classify,id};
})();
