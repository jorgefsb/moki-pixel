'use strict';
// At the graduation the browser renders the permitted actions from Blood.
// Local annotations never enter the action log, the clipboard or a request.
function guests(){return window.patioPeople[lang].slice(0,4)}
function joined(){return [18,19].includes(facts().p)}
function allowedVisit(a){return engine.dyadic_turn(1,state,visit,a)!==visit}
function namesOfGuests(){
 const visits=[];
 if(!visit)return visits;
 for(let i of [visit>>8&7,visit>>14&7])if(i)visits.push(i-1);
 return visits
}
function traceOf(i){
 const who=guests()[i],heard=engine.heard(visit,i);
 if(heard===3)return T(who.name+' se dio la vuelta. No insistí.',who.name+' turned away. I let it go.');
 return heard===6?who.privateEcho:who.echo
}
function memories(){
 const result=namesOfGuests().map(traceOf);
 if(visit&1048576)result.push(T('Hay dos pinzas sin foto en el tendedero.','Two empty clips on the clothesline.'));
 if(visit&2097152)result.push(T('Una división chueca en la caja de fotos.','A crooked divider in the box of prints.'));
 if(visit&4194304)result.push(T('Enderezamos un ramo. Duró tres segundos.','We straightened the bouquet. It lasted three seconds.'));
 if(visit>>27===2)result.push(T('La colgamos de común acuerdo en el patio del taller.','We both agreed to hang our print in the courtyard.'));
 if(visit>>27===1)result.push(T('Lo que pasó en la azotea se queda entre nosotros.','What happened on the roof stays between us.'));
 if(visit>>27===3)result.push(echoCode(4)?T('Inventamos una manera de tocar. Tres golpecitos, nada más.','We came up with a knock. Just three little taps.'):T('Nos llevamos el ritmo de los aplausos.','We took the rhythm of the applause with us.'));
 return result
}
function advancePatio(action){
 if(!engine||by('sheet').open||pending)return;
 const next=engine.dyadic_turn(1,state,visit,action);if(next===visit)return;
 gestureAudio();stopSpeech();
 const old=visit%32;
 events.push(action);visit=next;side='';atTable=false;
 if(old===8&&action===1)cue('paper');
 else if(old===10&&action===0)cue('shutter');
 else if((old===11&&action===2)||(old===7&&action===0))applause();
 else cue(old===1?'click':'paper');
 save();render(false);
 if(visit%32===14&&echoCode(0))showKnock();
 if(visit%32===13&&visit>>27===1)roomTone('place')
}
function applause(){
 if(!sound||!audio||audio.state!=='running')return;
 const t=audio.currentTime;
 for(let i=0;i<27;i++){
  const node=audio.createBufferSource();
  node.buffer=wind.buffer;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=930+(i%9)*245;filter.Q.value=.8;
  const g=audio.createGain(),at=t+.03+i*.047+(i%5)*.036;
  g.gain.setValueAtTime(.075+(i%4)*.026,at);
  g.gain.exponentialRampToValueAtTime(.0001,at+.122);
  node.connect(filter).connect(g).connect(bus);node.start(at,.1+(i%15)*.148,.127);objects.push(node)
 }
}
function resetPatio(replay=false){
 clearPulse();
 stopSpeech();events=[];visit=0;side='';annotation='';atTable=false;if(replay){advancePatio(0);return}save();render(false)
}
function lockTitle(){
 const name=by('keep-title');
 if(!name)return;
 annotation=name.value.trim().replace(/[\r\n]+/g,' ').slice(0,52);
}
function rememberTitle(){
 const node=document.createElement('label');
 node.id='pencil';node.textContent=T('Título para tu libreta, opcional','A title for your notes, optional');
 const box=document.createElement('input');box.id='keep-title';box.placeholder=T('¿Cómo le pondrías?','What would you call it?');box.maxLength=52;box.autocomplete='off';box.value=annotation;
 box.oninput=lockTitle;box.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();box.blur()}};
 node.append(box);by('line').append(node)
}
function takeCard(){
 // Exclusively a local download. No speech, transcript, face or private image.
 const pair=joined(),released=engine.visible(state,visit,2);
 const note=annotation.trim()||(echoCode(4)?T('Me sé tu forma de tocar.','I know your knock.'):T('Lo que nos llevamos','What we took home'));
 const c=document.createElement('canvas');c.width=1350;c.height=1080;
 const x=c.getContext('2d');x.fillStyle='#20191C';x.fillRect(0,0,c.width,c.height);
 if(released&&keepsake&&by('print').complete&&by('print').naturalWidth){
    x.save();x.translate(425,536);x.rotate(-.048);x.fillStyle='#f7efe2';x.fillRect(-335,-377,670,742);x.drawImage(by('print'),-305,-345,610,610);x.restore()
 }else{
   const g=x.createLinearGradient(120,50,643,924);g.addColorStop(0,'#36554f');g.addColorStop(.65,'#17424d');g.addColorStop(1,'#de6743');
   x.fillStyle=g;x.fillRect(85,92,646,877);
   x.globalAlpha=.65;
   for(let i=0;i<13;i++){
    x.strokeStyle=i%2?'#ffc88a':'#fee7c5';
    x.beginPath();x.ellipse(407,513,61+19*i,108+12*i,Math.PI*.289+i*.15,0,Math.PI*2);x.stroke()
   }
   x.globalAlpha=1;
   const times=echoCode(0)?[0,echoCode(2)/echoCode(3),1]:[.22,.78];
   for(const u of times){x.fillStyle=u>.5?'#f6c199':'#fff3d8';x.beginPath();x.arc(234+u*352,523,26,0,Math.PI*2);x.fill()}
 }
 x.fillStyle='#f4cb9a';x.font='25px sans-serif';
 x.fillText('DYAD    /    MOKI STUDIO',790,185);
 x.font='italic 51px Georgia, serif';x.fillStyle='#fff5e7';
 const lines=[];let line='';
 for(const char of note){if(x.measureText(line+char).width>455){lines.push(line);line=''}line+=char}
 lines.push(line);lines.slice(0,6).forEach((s,i)=>x.fillText(s,790,386+i*63));
 x.font='27px Georgia, serif';x.fillStyle='#fadab4';
 x.fillText(pair?T('Un mes después.','One month later.'):T('La graduación.','Graduation.'),790,860);
 x.font='18px sans-serif';x.fillText(T('Basado en el GDD de Mihai Pohontu','Based on the GDD by Mihai Pohontu'),790,951);
 c.toBlob(b=>{if(!b)return;const link=document.createElement('a');link.download='Dyad-Echo.png';link.href=URL.createObjectURL(b);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)},'image/png')
}
function revisit(i){
 const heard=engine.heard(visit,i);
 const nm=guests()[i].name;
 if(heard===3)return T('Me topo con '+nm+' en la entrada. Esta vez le dejo pasar sin ponerme enfrente. Del otro lado alguien me guarda un lugar.','I run into '+nm+' at the door. This time I step aside. Inside, somebody has saved me a seat.');
 const lines=[
    T('Mara me reconoce por la chamarra. «Ahora sí tiene nombre». En la ficha de la foto caben dos firmas.','Mara recognizes my jacket. “It finally has a name.” There’s room for two signatures on the label.'),
    T('Daniel me apartó una silla junto a Pau. En el respaldo cuelga el cuaderno de tela, ya sin una sola hoja en blanco.','Daniel saved me a seat next to Pau. The cloth notebook hangs off the chair, every page full.'),
    T('Alguien me pasa una postal con un toldo a rayas. En una esquina reconozco el trazo de Nerea.','Someone hands me a postcard of a striped awning. In the corner I recognize Nerea’s sketch.'),
    T('En la salida, Julián levanta la cámara, luego las cejas. Espera que yo asienta antes de acercarse.','On the way out, Julián raises his camera, then his eyebrows. He waits for my nod before coming closer.')
 ];
 if(heard===6)return [
    T('Ahora la ficha está en blanco. Mara me ofrece una pluma y espera a que yo le diga qué quiero firmar.','The label is blank. Mara offers me a pen and waits for me to say what I want to sign.'),
    T('Daniel cierra el cuaderno. «¿Nos damos una vuelta?» Esta vez salimos del taller sin apurarnos.','Daniel closes the notebook. “Want to walk?” This time we leave the workshop in no rush.'),
    T('Sobre mi mesa hay una servilleta doblada. Nerea dibujó otro toldo. Abajo dice «para el próximo rollo».','A folded napkin sits on my table. Nerea drew another awning. Underneath it says “for the next roll.”'),
    T('Julián me enseña la foto que tomó después de preguntar. Los ojos de todos están puestos en él.','Julián shows me the picture he took after asking. Every pair of eyes is on him.')
 ][i];
 return lines[i]
}
function patioScript(){
 const p=visit%32,who=(visit>>5&7)-1,cast=guests(),g=cast[who],order=namesOfGuests(),n=order.length;
 const f=facts(),partner=f.who?'Leo':'Inés',pair=joined();
 const s={scene:p===1?'lobby':'courtyard',by:T('II   /   Graduación del taller','II   /   Workshop graduation'),title:'',say:'',line:'',actions:[],speak:false,at:T('Tres semanas después · 19:24','Three weeks later · 7:24 pm')};
 const act=(a,ic,es,en)=>{if(typeof a!=='number'||allowedVisit(a))s.actions.push([typeof a==='number'?'v'+a:a,ic,T(es,en)])};
 const hearing=()=>(visit>>23)&3;
 const back=()=>act(0,'back','Regresar al patio','Back to the courtyard');
 const name=()=>{s.by=g.name+'  ·  '+g.age};
 switch(p){
 case 1:
   s.title=n===0?T('Antes de la foto','Before the photo'):n===1?T('Todavía hay tiempo','A little time left'):T('Ya los llaman','They’re calling names');
   s.line=n===0?T('En un rato entregan los diplomas. ¿A quién te acercas?', 'They’ll hand out diplomas soon. Who will you walk up to?'):traceOf(order[n-1]);
   act('introductions','eye',n===2?'Ver objetos':'Quién está aquí',n===2?'Look around':'Who’s here?');
   act(8,'skip','Ir a la entrega','Go to the ceremony');
   act(9,'sun','Buscar a '+partner,'Find '+partner);
   if(!n)act(10,'exit','Salir temprano','Head out early');
   break;
 case 2:
   name();s.say=g.opening;s.line=g.gesture;
   g.choices.forEach((x,i)=>act(i,['call','pause','eye'][i],x,x));act(3,'back','Volver','Step back');break;
 case 3:
   name();s.say=g.answers[2];
   act(0,'down',g.repair,g.repair);act(1,'exit','Darle espacio y retirarme','Give them space and step away');break;
 case 4:{
   const kind=engine.heard(visit,who);name();
   if(kind===3){s.line=traceOf(who)}else{s.say=kind===6?g.aftercare:kind===5?g.late:kind===4?g.observed:g.answers[kind-1]}
   back();break
 }
 case 5:
   s.title=T('Dos pinzas vacías','Two empty clips');
   s.line=T('Un toldo a rayas, unas tazas de peltre. En medio, un hueco. «Para colgar una foto en pareja necesitamos dos síes».','A striped awning, a row of enamel cups. A gap in the middle. “A print made together needs two yeses.”');
   back();break;
 case 6:
   s.title=T('La caja de las copias','A box of prints');
   s.line=T('La división de cartón quedó chueca. De un lado, la generación pasada. Del otro, dos calcetines que no hacen par.','A cardboard divider leans sideways. Last year’s class on one side, mismatched socks on the other.');
   back();break;
 case 7:
   s.by=partner;
   s.say=f.who?T('¡Ahí está mi hermana! Lleva un año diciendo que no iba a acabar el taller. Mira nada más.','There’s my sister! She spent a year saying she’d never finish this workshop. Look at her now.'):T('Te estaba buscando. Si me tropiezo cuando digan mi nombre, aplaude durísimo, ¿va?','I was looking for you. If I trip when they call my name, clap really loud, okay?');
   act(0,'sun','Aplaudir con ganas','Cheer them on');
   act(1,'pause','Tomar aire junto a las flores','Catch my breath by the flowers');break;
 case 12:
   s.by=partner;
   s.say=f.who?T('No lo sueltes… ¿Oíste? El papel cruje igualito que el vestido de mi hermana.','Don’t let go… Hear that? The paper rustles just like my sister’s dress.'):T('Sostén de ese lado. A la de tres. Una, dos… Se volvió a caer.','Hold that side. On three. One, two… There it goes again.');
   s.line=T('El ramo se vence hacia los dos. Nos gana la risa.','The bouquet tips toward us. We both crack up.');back();break;
 case 8:
   s.by=T('Al fondo del patio','Across the courtyard');
   s.say=T('¡Una de todos! ¡Ya nos tenemos que ir!','Everybody in! We’ve got to go!');
   s.line=T('Alguien se hace a un lado. Te pasan la cámara.','Someone steps out of the group. They hand you the camera.');
   act(0,'eye','Preguntar quién quiere salir','Ask who wants in');act(1,'camera','Pedir que se junten de una vez','Hurry everyone into the frame');act(2,'down','Bajar la cámara','Lower the camera');break;
 case 9:{
   const r=hearing();s.by=pair?partner:T('La última fila','The back row');
   s.say=r===1?T('Yo salgo. Dale chance a quien quiera pasar atrás de la cámara.','I’m in. Give people a second to step behind the camera.'):r===2?T('Ey, tantito. ¿Quién dijo que sí?','Hey, hang on. Who said yes?'):T('¿Viste cómo corrieron en cuanto bajaste la cámara?','Did you see everyone take off as soon as you lowered the camera?');
   s.line=r===2?T('Suelto el disparador. No hay foto de grupo.','I let go of the shutter. There’s no group picture.'):T('El grupo se dispersa. La cámara sigue en mis manos.','The group breaks up. I’m still holding the camera.');
   if(pair)act(0,'camera','Pasarle la cámara a '+partner,'Hand '+partner+' the camera');
   act(1,'pocket','Guardar la cámara','Put it away');break;
 }
 case 10:
   s.by=partner;
   s.say=f.who?T('¿Y si te tomo una de espaldas, con las luces en el pelo? Tú dime.','Could I take one from behind, with the lights in your hair? Your call.'):T('Desde acá parece que traes la luna en el hombro. ¿Te puedo tomar una foto?','From here it looks like the moon’s sitting on your shoulder. Can I take your picture?');
   s.line=T('Es tu turno de decidir. La cámara es parte de la historia.','Your turn to decide. It’s an in-game camera.');
   act(0,'check','Sí, así me gusta','Yes, just like that');act(1,'down','Hoy no quiero salir','I’d rather not be in it');act(2,'eye','Sólo mi sombra','Just my shadow');break;
 case 11:{
   const offer=engine.offer(state,visit),answer=visit>>25&3;s.by=partner;
   s.say=offer===1?T('Traje una copia de la azotea. A mí sí me gustaría colgarla aquí. ¿Y a ti?','I brought a print from the roof. I’d love to put it up here. Would you?'):offer===2?(f.who?T('Lo del patio está padre. Pero la foto de la azotea la sigo queriendo en casa.','I like this courtyard. I still want our rooftop picture to stay home.'):T('Hoy prefiero que esa foto se quede entre nosotros. ¿Me acompañas a guardarla?','Today I’d like that picture to stay between us. Will you put it away with me?')):T('Me acuerdo perfecto de aquella noche sin foto. ¿Le ponemos nombre al ruido del patio?','I remember that night without a picture. Should we name the sound of this courtyard?');
   s.line=answer===2?T('Baja la cámara en cuanto digo que no.','The camera comes down as soon as I say no.'):answer===3?T('Se mueve hasta dejar mi cara fuera del encuadre.','A step to the side keeps my face out of the frame.'):answer===1?T('Clic. Esta vez alguien más sostuvo la cámara.','Click. This time someone else held the camera.'):T('El patio se va vaciando.','The courtyard is emptying out.');
   act(1,'art','Sí, colguémosla juntos','Yes, let’s put it up together');
   act(0,'pocket',offer===3?'Guardar el momento para mí':'Dejarla en privado',offer===3?'Keep the moment to myself':'Keep it private');
   act(2,'sound','Llevarnos los aplausos','Take the applause home');break;
 }
 case 13:{
    const decision=visit>>27;
    s.by=f.photo?T('Al reverso','On the back'):T('Queda el sonido','What’s left is sound');
    s.title=decision===2?T('Ahora sí, los dos','Both of us, this time'):decision===3?T('Veintisiete aplausos','Twenty-seven claps'):T('Nada más tú y yo','Just you and me');
    s.line=decision===2?T('Las dos pinzas sostienen nuestra foto. En la ficha hay lugar para dos nombres.','The two clips hold our print. The label has room for both names.'):decision===3?T('Se calla la última fila. Leo acerca la oreja a la mesa. «A ver, tú».','The back row quiets down. Leo leans an ear toward the table. “Your turn.”'):T('El tendedero se queda con un hueco. Nos vamos juntos.','The gap in the line stays empty. We leave together.');
    act(0,'skip','Un mes después','One month later');break
 }
 case 14:case 15:{
   s.scene='arrival';s.by=T('Fin del capítulo II','End of chapter II');s.at=T('Un mes después','One month later');
   const d=visit>>27;
   s.title=p===15?T('Afuera ya llueve','It’s raining outside'):!pair?T('Una cara conocida','A familiar face'):d===2?T('La foto que regresa','The photo comes back'):d===3?T('Ese ritmo otra vez','That rhythm again'):f.photo?T('La copia que falta','The missing print'):T('Una noche sin foto','A night without a photo');
   s.line=p===15?T('Me fui antes de la ceremonia. La próxima vez quiero llegar temprano.','I left before the ceremony. Next time I want to get there early.'):!pair?revisit(order[n-1]):d===2?T('Llega un sobre de '+partner+'. Al reverso de la foto, en letra chiquita, dice «La próxima me toca a mí sostener la cámara».','An envelope from '+partner+' arrives. On the back, in tiny letters, “I get to hold the camera next time.”'):d===3?echoCode(4)?T('Ni siquiera tengo que asomarme. '+partner+' se aprendió mi manera de tocar.','I don’t even have to look. '+partner+' remembered my knock.'):T('Dos golpes, una pausa y otro más. '+partner+' se trajo el ritmo de la última fila.','Two knocks, a pause, one more. '+partner+' brought the back row’s rhythm home.'):T(partner+' me hace un espacio en el sillón. «De lo de la azotea, lo que más me gusta es que sólo tú y yo lo sabemos».',partner+' makes room on the couch. “My favorite thing about that night is that it’s just ours.”');
   if(p===14&&d===3) {
     s.by=T('En la puerta  /  Un mes después','At the door  /  One month later');
     s.scene='doorway'
   }
   if(p===14)act('card','book','Mi postal','My postcard');
   act('againPatio','replay','Otra vuelta por el patio','Visit the courtyard again');
   act('again','eye','Otra noche en la galería','A new night in the gallery');
   act('reflect','book','Mi libreta','My notebook');break
 }
 }
 return s
}


// An optional gesture. The two clock intervals are transient and are never
// saved or sent anywhere. Blood returns one of six familiar patterns.
// All players can wait and let the audience supply the pattern.
const echoCode=(query,a=0,b=0)=>engine.echo(state,visit,a,b,query);
let knockTimes=[],lights=[];
function clearPulse(){
 knockTimes.length=0;
 lights.forEach(k=>clearTimeout(k));lights=[];
 const panel=by('pulse');
 if(panel){panel.removeAttribute('data-count');panel.querySelectorAll('i').forEach(el=>el.classList.remove('hit'))}
}
function showKnock(){
 if(!echoCode(0)||document.hidden||pending||by('sheet').open)return;
 clearPulse();clearCues();
 const panel=by('pulse');if(!panel)return;
 const q=turn;
 roomTone('recall');
 const beats=[0,echoCode(2),echoCode(3)];
 const lamps=panel.querySelectorAll('i');
 for(const [i,x] of beats.entries())lights.push(setTimeout(()=>{
   if(q!==turn||document.hidden||!panel.isConnected)return;
   lamps[i]?.classList.add('hit');
   panel.dataset.count=i+1;
 },x+32))
}
function knockPanel(){
 const writing=visit%32===13;
 const btn=document.createElement('button');btn.id='pulse';btn.type='button';
 const copy=document.createElement('span'),row=document.createElement('span');
 row.className='rhythm';row.setAttribute('aria-hidden','true');
 for(let i=0;i<3;i++)row.append(document.createElement('i'));
 btn.append(row,copy);
 const paint=()=>{
   const n=knockTimes.length;
   const tapped=echoCode(4);
   row.children[1].style.left=(tapped||!writing)?100*echoCode(2)/echoCode(3)+'%':'50%';
   copy.textContent=!writing?T('Volver a tocar','Play the knock again'):
     n===1?T('Una vez más…','One more tap…'):n===2?T('Ahora el último','Now the last one'):tapped?T('Ya quedó. ¿Otro ritmo?','Got it. Try another rhythm?'):T('Toca aquí tres veces','Tap here three times');
   btn.setAttribute('aria-label',copy.textContent);
 };
 const tap=()=>{
    if(pending||by('sheet').open||document.hidden||!echoCode(0))return;
    gestureAudio();
    if(!writing){showKnock();studio.restartEcho?.();return}
    const now=performance.now();
    if(knockTimes.length&&now-knockTimes.at(-1)>120000)clearPulse();
    if(!knockTimes.length)clearPulse();
    roomTone('tap');
    knockTimes.push(now);
    row.children[knockTimes.length-1].classList.add('hit');btn.dataset.count=knockTimes.length;
    if(knockTimes.length===3){
      const [x,y,z]=knockTimes,round=n=>Math.max(1,Math.round(n));
      const pattern=echoCode(1,round(y-x),round(z-y));
      knockTimes.length=0;
      if(pattern>0&&pattern<=6){
        // One move replaces an earlier rehearsal. Never grow a list of timings.
        const current=echoCode(4),next=engine.dyadic_turn(1,state,visit,pattern);
        if(next!==visit){
           if(current>0)events.pop();
           events.push(pattern);visit=next;save()
        }
      }
    }
    paint();
 };
 btn.onclick=tap;btn.onkeydown=e=>{if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault()};
 paint();by('line').append(btn);
 if(writing&&echoCode(4))row.querySelectorAll('i').forEach(el=>el.classList.add('hit'))
}
