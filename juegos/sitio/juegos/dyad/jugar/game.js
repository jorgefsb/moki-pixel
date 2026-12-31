'use strict';
const by=id=>document.getElementById(id), W=by('world'), all=q=>[...document.querySelectorAll(q)];
const STORE='moki.dyad.02', PACK=/*VOICE*/{es:true,en:false};
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'es';
const T=(es,en)=>lang==='en'?en:es;
const paths={
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',
 pause:'M7 5v14M17 5v14', sun:'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 camera:'M2 8H6L8 5h8l2 3h4v12H2ZM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 check:'M4 12l5 5 11-11', mail:'M2 5h20v14H2ZM2 6l10 8L22 6', call:'M4 3h4l2 5-3 3q2 4 6 6l3-3 5 2v4c-2 4-18-4-18-15Z',
 skip:'M3 12h17m-6-6 6 6-6 6',back:'M21 12H4m6-6-6 6 6 6',down:'M12 3v17m-6-6 6 6 6-6',
 art:'M3 3H21V21H3ZM3 17l6-7 4 4 3-4 5 7M15 7h.2',pocket:'M4 4h16v13l-8 4-8-4ZM4 9h16',
 replay:'M5 8a8 8 0 1 1-1 7M4 3v6h6',book:'M3 4Q8 2 12 5Q16 2 21 4v16q-5-2-9 1-4-3-9-1ZM12 5V21',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
 menu:'M3 8h18M3 16h18',mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 exit:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',dot:'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',heart:'M12 20Q1 13 3 7Q6 1 12 7Q18 1 21 7Q23 13 12 20Z'
};
const icon=x=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[x]+'"/></svg>';
function ico(id,pic,label){const el=by(id);el.innerHTML=icon(pic);el.setAttribute('aria-label',label);el.title=label}
let engine,state=0,log=[],night=0,turn=0,side='',pending=false,run=0,storage=true,sound=false,firstGesture=false,spoken=false,subject=0,lastFocus,prevScene='',savedChoice=null,lastMove=0;
const initial=()=>night*33554432;
function facts(){
 const who=(state>>6)&1,part=n=>(state>>n)&3;
 return {p:state%64,who,origin:part(7),opening:part(9),response:part(11),photo:part(13),boundary:part(15),pledge:part(17),follow:part(19),invite:part(21),seen:part(23),night,witness:engine.witness(state,who)};
}
function restore(){
 try{
  const data=JSON.parse(localStorage.getItem(STORE));
  if(!data||data.schema!==2||![0,1].includes(data.night)||!Array.isArray(data.moves)||data.moves.length>3000)return;
  let test=data.night*33554432;
  for(let m of data.moves){
   if(!Number.isInteger(m)||m<0||m>9)return;
   const n=engine.step(test,m);
   if(n===test)return;
   test=n;
  }
  night=data.night;log=data.moves;state=test;
  if(!new URLSearchParams(location.search).has('lang')&&['es','en'].includes(data.lang))lang=data.lang;
 }catch{storage=false}
}
function save(){
 if(!storage)return;
 try{localStorage.setItem(STORE,JSON.stringify({schema:2,night,moves:log,lang}))}catch{storage=false}
}
function restart(again=true){
 stopSpeech();side='';subject=0;savedChoice=null;night=again?1-night:night;log=[];state=initial();save();render();
}
function rewind(){
 let s=initial(),i=0,last=-1;
 for(let a of log){s=engine.step(s,a);i++;if(s%64===12){last=i;break}}
 if(last===-1){restart(false);return}
 savedChoice=log[last];log=log.slice(0,last);state=s;side='';save();render()
}
let toastTimeout;
function toast(t){by('toast').textContent=t;by('toast').hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>by('toast').hidden=true,4300)}
const ctx=()=>window.AudioContext||window.webkitAudioContext;
let audio,wind,bus;
function enableAudio(){
 if(!sound||!ctx())return;
 try{
  if(!audio){
    audio=new (ctx())();bus=audio.createGain();bus.connect(audio.destination);
    const b=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),array=b.getChannelData(0);
    for(let i=0;i<array.length;i++)array[i]=Math.random()*2-1;
    wind=audio.createBufferSource();wind.buffer=b;wind.loop=true;
    const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350;
    const g=audio.createGain();g.gain.value=.16;wind.connect(filter).connect(g).connect(bus);wind.start();
  }
  bus.gain.value=1;audio.resume().catch(()=>{});
 }catch{audio=null}
}
function cue(kind){
 if(!sound||!audio||audio.state!=='running')return;
 const now=audio.currentTime;
 for(const [dt,duration,hz,volume] of kind==='shutter'?[[0,.026,3500,.38],[.066,.048,1650,.47],[.22,.18,650,.12]]:kind==='paper'?[[0,.19,2400,.09]]:[[0,.038,950,.14]]){
   const n=audio.createBufferSource();n.buffer=wind.buffer;
   const f=audio.createBiquadFilter(),g=audio.createGain();f.type='bandpass';f.frequency.value=hz;f.Q.value=.65;
   g.gain.setValueAtTime(volume,now+dt);g.gain.exponentialRampToValueAtTime(.0001,now+dt+duration);
   n.connect(f).connect(g).connect(bus);n.start(now+dt,.2,duration);
 }
}
function speak(line){
 if(!sound||!line||!window.speechSynthesis||!document.hasFocus()||document.hidden||by('sheet').open||voice.busy())return;
 const available=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(lang));
 if(!available.length)return;
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(line),k=facts().who;
 u.voice=available[k%available.length];u.lang=u.voice.lang;u.pitch=k?.9:1;u.rate=.99;
 speechSynthesis.speak(u)
}
function soundButton(){ico('sound',sound?'sound':'mute',sound?T('Silenciar','Mute'):T('Activar sonido','Enable sound'));by('sound').setAttribute('aria-pressed',String(sound))}
function toggleSound(){
 sound=!sound;soundButton();
 if(!sound){window.speechSynthesis?.cancel();if(audio)audio.suspend();return}
 enableAudio();cue('paper');
 if(!window.speechSynthesis?.getVoices().some(v=>v.localService&&v.lang.toLowerCase().startsWith(lang)))toast(T('Ambiente activo. No hay voz local para este idioma.','Ambience on. No local voice for this language.'));
 else speak(by('heading').textContent);
}
function stopSpeech(){
 run++;pending=false;spoken=false;pressed=talking=false;by('words').readOnly=false;native.cancel();voice.cancel();window.speechSynthesis?.cancel();by('words').value='';by('caption').textContent='';by('talk').classList.remove('listening');by('send').disabled=false;
 if(bus)bus.gain.value=1;
}
function go(action){
 if(!engine||by('sheet').open||pending)return;
 const prev=facts();
 const next=engine.step(state,action);
 if(next===state)return;
 const old=state;
 stopSpeech();state=next;log.push(action);side='';save();
 if(prev.p===9&&action<2){
  cue('shutter');W.classList.remove('flash');void W.offsetWidth;W.classList.add('flash')
 }else cue(prev.p===12||prev.p===4?'paper':'click');
 if(next%64===9)subject=prev.boundary||prev.p===10?0:prev.who;
 render();
}
function showDialog(html){
 stopSpeech();lastFocus=document.activeElement;by('inside').innerHTML=html;
 const d=by('sheet');if(!d.open)d.showModal();d.scrollTop=0;by('close').focus({preventScroll:true})
}
function closeDialog(){by('sheet').close();lastFocus?.focus?.({preventScroll:true})}
function getNotebook(){
 const f=facts(),{p,who:k,seen,photo:q,boundary:b,pledge:g,origin:o,follow:l}=f,n=k?'Leo':'Inés';
 const records=[];
 if(seen&2)records.push(T('Una hermana sostuvo el tripié en la tormenta.','One sister held the tripod during the storm.'));
 if(seen&1)records.push(T('Vera recibe fotos hasta las seis del sábado.','Vera accepts photographs until six on Saturday.'));
 if(o===1)records.push(T('En las fotos familiares hacía reír a todos.','I used to make people laugh for family photos.'));
 if(o===2)records.push(T('En casa era yo quien tomaba las fotos.','I used to be the family photographer.'));
 if(o===3)records.push(T('Dejé pasar un recuerdo.','I let a memory pass.'));
 for(let j=0;j<2;j++){
   const v=engine.witness(state,j);
   if(v&2)records.push(j?T('Leo graba sonidos para películas.','Leo records sound for films.'):T('Inés imprime libros pequeños.','Inés prints tiny books.'));
   if(v&1)records.push(T('Compartí algo personal con ','I shared something personal with ')+(j?'Leo.':'Inés.'));
 }
 if(f.opening)records.push(k?T('Leo marcó un ritmo en el vaso al verme llegar.','Leo tapped the glass as I arrived.'):T('Inés se hizo a un lado para darme sitio.','Inés made room for me.'));
 if((p>=8&&p<22)||q||b)records.push(n+T(' pidió que no salieran caras.',' asked for no faces.'));
 if(b===1)records.push(T('Bajé la cámara al escuchar su límite.','I lowered the camera when asked.'));
 if(g===1)records.push(k?T('Prometí guardar la copia para Leo.','I promised to save the print for Leo.'):T('Inés elegiría el título antes de exponer.','Inés would name the photo before the show.'));
 if(g===2)records.push(T('Acordamos que yo guardaría la foto en privado.','We agreed I’d keep the print private.'));
 if(l===1)records.push(T('Cumplí lo acordado.','I kept our agreement.'));
 if(l===2)records.push(k?T('Leo rechazó exponerla. Respeté su decisión.','Leo declined to show it. I respected his choice.'):T('Inés aceptó exponerla con su título.','Inés agreed to show it with her title.'));
 if(l===3)records.push(T('Colgué la foto sin permiso. '+n+' la vio.','I put up the photo without permission. '+n+' saw it.'));
 if(l===3&&[15,20].includes(p))records.push(T('Pedí que la quitaran.','I asked them to take it down.'));
 const advisor=f.opening?(k?T('«Siempre graba ruido. Quizá necesita un poco de silencio al salir del trabajo».','“He records noise all day. Maybe he likes a little quiet after work.”'):T('«Creo que Inés hace bromas cuando le da pena. Pero pregúntale a ella».','“I think Inés jokes when she’s shy. Ask her, though.”')):T('«Fíjate en lo que miran antes de decir algo».','“Notice what they’re looking at before you speak.”');
 return '<small>'+T('Cuaderno de campo','Field notes')+'</small><h2>'+T('Mi libreta','My notebook')+'</h2><p>'+T('Quiero construir un vínculo duradero. Hoy me basta descubrir si queremos volver a vernos.','I want to build a lasting bond. Tonight I want to find out whether we’d like to meet again.')+'</p><h3>'+T('Lo que observé','What I noticed')+'</h3><ul>'+records.map(t=>'<li>'+t+'</li>').join('')+'</ul>'+(!records.length?'<p>'+T('Todavía no he hablado con nadie.','I haven’t met anyone yet.')+'</p>':'')+'<h3>'+T('Lo que Vera imagina','Vera’s guess')+'</h3><p>'+advisor+'</p><p class="faint">'+(storage?T('Partida guardada aquí. Se conservan decisiones, nunca tu voz ni tus frases.','Saved here. Only choices are kept, never your audio or your words.'):T('Esta partida dura hasta que cierres la pestaña.','This session will last until the tab closes.'))+'</p>';
}
function settings(){
 showDialog('<small>Dyad · Moki Studio</small><h2>'+T('La última foto','The last frame')+'</h2><p>'+T('Galería en primera persona. Toca una persona o una obra. Habla o escribe con tus palabras. Tus acciones también hablan.','A first-person gallery. Tap a person or an artwork. Speak or type in your own words. Your actions count too.')+'</p><div class="opts"><button id="lang">'+T('Play in English','Jugar en español')+'</button><button id="notebook">'+T('Mi libreta','My notebook')+'</button><button id="again">'+T('Empezar otra noche','Start another night')+'</button><a href="../?lang='+lang+'">'+T('Conocer Dyad','Discover Dyad')+'</a><a href="/juegos/portal/'+(lang==='en'?'en/':'')+'#juegos">'+T('Salir a Moki Studio','Back to Moki Studio')+'</a></div><p class="faint">'+T('Experimento en desarrollo · 0.2. Personajes ficticios. Un clasificador local interpreta intenciones y activa diálogos escritos. Blood resuelve los recuerdos y las decisiones. La lectura en voz alta depende de las voces locales.','Work in progress · 0.2. Fictional characters. An on-device classifier selects authored responses. Blood resolves memories and decisions. Read-aloud requires device voices.')+'</p><p class="faint">Basado en una idea y diseño de Mihai Pohonțu, en colaboración con Moki Studio.</p>');
 by('lang').onclick=()=>{closeDialog();lang=lang==='es'?'en':'es';side='';voice.unload();native.unload();save();try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}render(false)};
 by('notebook').onclick=()=>showDialog(getNotebook());
 by('again').onclick=()=>{
  showDialog('<h2>'+T('¿Otra noche?','Another night?')+'</h2><p>'+T('Se sustituirá la partida guardada en este dispositivo.','The saved game on this device will be replaced.')+'</p><button id="confirm">'+T('Empezar de nuevo','Start again')+'</button>');
  by('confirm').onclick=()=>{closeDialog();restart()}
 }
}
const native=(()=>{
 let loaded='',rec=null,time=0;
 function api(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;return R&&'processLocally' in R.prototype&&typeof R.available==='function'?R:null}
 function cancel(){const r=rec;rec=null;clearTimeout(time);try{r?.abort()}catch{}}
 async function prepare(lang){
  const R=api();if(!R)throw Error('local only');
  for(const l of lang==='es'?['es-MX','es-ES']:['en-US','en-GB']){
    const opts={langs:[l],processLocally:true};
    const check=await R.available(opts);
    if(check==='available'||(check==='downloadable'&&R.install&&await R.install(opts))){loaded=l;return}
  }throw Error('unsupported');
 }
 function start(events){
  try{
    const R=api(),r=rec=new R();r.processLocally=true;
    if(r.processLocally!==true)throw Error('remote prohibited');
    r.lang=loaded;r.interimResults=true;r.continuous=false;
    let out='';
    r.onstart=()=>{if(rec===r)events.start()};
    r.onresult=e=>{if(rec!==r)return;out=Array.from(e.results).map(t=>t[0].transcript).join(' ');events.partial(out)};
    r.onerror=e=>{if(rec===r){cancel();events.error(e.error)}};
    r.onend=()=>{if(rec===r){rec=null;clearTimeout(time);events.done(out)}};
    r.start();time=setTimeout(()=>{if(rec===r)r.stop()},15000)
  }catch(e){cancel();events.error(e.name)}
 }
 return {start,cancel,ready:l=>loaded.startsWith(l),available:()=>!!api(),unload(){cancel();loaded=''},prepare,stop(){try{rec?.stop()}catch{cancel()}}};
})();
const ASR=()=>PACK[lang]?voice:native;
function micLabel(){
 const ready=ASR().ready(lang),el=by('mic');
 const label=ready?T('Mantén para hablar','Hold to speak'):T('Hablar','Speak');
 el.classList.toggle('ready',ready);el.innerHTML=icon('mic')+'<span>'+label+'</span>';el.title=label;el.setAttribute('aria-label',label);
}
function offerMic(){
 const pack=PACK[lang];
 const can=pack?window.isSecureContext&&navigator.mediaDevices?.getUserMedia:native.available();
 const why=can?(pack?T('Descarga opcional de unos 46 MB para este idioma. Se procesa aquí. Solo se enciende el micrófono mientras pulsas. Puedes editar la transcripción antes de enviarla.','Optional download of about 46 MB for this language. Speech stays on this device. Hold to speak, then edit your transcript before sending.'):T('Se usará el reconocimiento local del navegador. Puede pedir descargar el idioma. Tu audio no se envía a un servidor.','Use on-device browser recognition. Your browser may offer a language download. Audio is not sent to a server.')):T('Este navegador no admite reconocimiento local. Escribe lo que dirías o usa un gesto.','This browser lacks on-device recognition. Type what you would say or use a gesture.');
 showDialog('<small>'+T('Voz en este dispositivo','On-device speech')+'</small><h2>'+T('¿Hablamos?','Shall we talk?')+'</h2><p id="progress" role="status">'+why+'</p><div class="opts">'+(can?'<button id="enable">'+T('Preparar voz local','Prepare local speech')+'</button>':'')+'<button id="type">'+T('Prefiero escribir','I’ll type')+'</button></div>');
 by('type').onclick=()=>{closeDialog();by('words').focus()};
 if(!can)return;
 by('enable').onclick=async()=>{
  const job=++run,target=by('progress'),mode=ASR(),chosen=lang;by('enable').disabled=true;
  target.textContent=T('Preparando…','Preparing…');
  try{
   await mode.prepare(lang,x=>{if(job===run)target.textContent=T('Preparando voz local · ','Preparing local speech · ')+x+'%'});
   if(job!==run||lang!==chosen||!by('sheet').open){if(lang===chosen)micLabel();return}
   closeDialog();micLabel();by('mic').focus({preventScroll:true});toast(T('Mantén pulsado el micrófono para hablar.','Hold the microphone to speak.'));
  }catch{
   if(job===run)target.textContent=T('No se pudo preparar la voz local. Continúa por escrito, sin enviar tu audio.','Local recognition unavailable. Type instead. No audio was sent.');
  }
 }
}
let talking=false,pressed=false,micTimer;
function press(){
 if(pending||pressed||!ASR().ready(lang)||by('sheet').open)return;
 const token=++run,el=by('words'),original=el.value.trim(),tag=turn;
 const fresh=()=>token===run&&tag===turn;
 const status=t=>by('caption').textContent=t;
 const release=()=>{
  clearTimeout(micTimer);pressed=talking=pending=false;by('talk').classList.remove('listening');
  by('send').disabled=false;el.readOnly=false;if(bus)bus.gain.value=1;
 };
 pressed=true;pending=true;el.readOnly=true;by('send').disabled=true;
 if(bus)bus.gain.value=0;
 window.speechSynthesis?.cancel();
 status(T('Esperando permiso del micrófono…','Waiting for microphone permission…'));
 ASR().start({
  start(){if(!fresh())return;talking=true;by('talk').classList.add('listening');status(T('Escuchando · Suelta para revisar','Listening · Release to review'))},
  partial(t){if(fresh())el.value=(original+' '+t).trim().slice(0,260)},
  wait(){if(fresh())status(T('Transcribiendo…','Transcribing…'))},
  done(t){if(!fresh())return;release();el.value=(original+' '+t).trim().slice(0,260);spoken=true;status(t?T('Revisa o corrige, luego envía.','Review or edit, then send.'):T('No oí una frase. Inténtalo de nuevo o escribe.','No phrase detected. Try again or type.'));},
  error(){if(!fresh())return;release();el.value=original;status(T('No se abrió el micrófono. Puedes escribir.','Could not use the microphone. You can type.'))}
 });
}
function releaseMic(){
 if(!pressed)return;
 pressed=false;
 if(!talking){const prior=by('words').value;stopSpeech();by('words').value=prior;by('caption').textContent=T('Cuando tengas permiso, mantén pulsado para hablar.','After granting permission, hold to speak.');return}
 ASR().stop()
}
const input=by('words'),mic=by('mic');
mic.onpointerdown=e=>{if(e.button!==0||!ASR().ready(lang))return;mic.setPointerCapture(e.pointerId);press()};
mic.onpointerup=releaseMic;
mic.onpointercancel=()=>{if(pressed)stopSpeech()};
mic.oncontextmenu=e=>e.preventDefault();
mic.onkeydown=e=>{if(ASR().ready(lang)&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)press()}};
mic.onkeyup=e=>{if([' ','Enter'].includes(e.key))releaseMic()};
mic.onclick=e=>{if(!ASR().ready(lang))offerMic();else if(!e.detail&&!pending&&!spoken)toast(T('Mantén pulsado mientras hablas.','Keep holding while you speak.'))};
function talk(message){
 if(pending||!message.trim()||by('talk').hidden||by('sheet').open)return;
 const f=facts(),intent=conversation.classify(message),act=conversation.action(f.p,intent,f.who,f.seen);
 input.blur();stopSpeech();
 if(act===4||act===5){
   const changed=engine.step(state,act);
   if(changed!==state){state=changed;log.push(act);save()}
 }else if(Number.isInteger(act)&&engine.step(state,act)!==state){go(act);return}
 side=intent;
 cue('click');render();
}
by('chat').onsubmit=e=>{e.preventDefault();talk(input.value)};
function buttons(s){
 const el=by('moves');el.replaceChildren();
 for(let [id,ico,label] of s.actions){
   const btn=document.createElement('button');btn.type='button';btn.dataset.action=id;
   btn.innerHTML=icon(ico)+'<span>'+label+'</span>';btn.onclick=()=>{
    if(id==='again'){restart();return}
    if(id==='rewind'){rewind();return}
    if(id==='reflect'){showDialog(getNotebook());return}
    if(id==='return'){side='';render();return}
    if(id==='assist'){helpToSpeak();return}
    go(id)
   };el.append(btn)
 }
}
function helpToSpeak(){
 const {p,who}=facts();
 const cues={
  3:[['Hola, ¿cómo te llamas?','Hi, what’s your name?'],['¿A qué te dedicas?','What do you do?'],['Te confieso que me pongo nervioso.','I get nervous sometimes.']],
  5:[['Con un truco de magia.','With a magic trick.'],['Siempre me escondo de las fotos.','I always hide from the camera.']],
  8:[['Vamos a hacer una foto.','Let’s take a picture.'],['Mejor sin foto.','No picture, thanks.']],
  10:[['Perdón, me equivoqué.','I’m sorry, I was wrong.'],['Era una broma.','It was just a joke.']],
  11:[['Te lo prometo.','I promise.'],['Prefiero quedármela yo.','I want to keep this for myself.'],['No, gracias.','No thanks.']],
  13:[['Sí, me encantaría.','I would love to.'],['No, gracias.','No thanks.']],
  14:[['Lo siento. Voy a quitar la foto.','I’m sorry. I will take it down.'],['No es para tanto.','It’s no big deal.']],
  15:[['¿Vamos por un café?','Let’s get coffee.'],['¿Vamos a la inauguración?','Let’s go to the opening.'],['Mejor no.','I’d rather not.']],
  17:[['Sí, me late.','Sounds great.'],['No puedo.','I can’t make it.']]
 };
 const rows=cues[p]||[];
 showDialog('<small>'+T('Ayuda para expresarte','Expression assistance')+'</small><h2>'+T('A tu manera','In your own words')+'</h2><p>'+T('Elige un borrador y cámbialo antes de enviarlo. También puedes preguntar por su trabajo o despedirte.','Pick a draft, then edit before sending. You can also ask about their work or say goodbye.')+'</p><div class="opts">'+rows.map(([es,en],j)=>'<button data-draft="'+j+'">'+T(es,en)+'</button>').join('')+'</div>');
 all('[data-draft]').forEach((b,i)=>b.onclick=()=>{closeDialog();input.value=T(...rows[i]);input.focus()})
}
function frame(){
 const width=W.clientWidth,height=W.clientHeight;
 const compact=width<=1120&&height>width*.99;
 const w=compact?Math.min(width*1.44,height*1.36):Math.max(width,Math.min(height*1.5,width*1.42));
 const h=w/1.5,x=(width-w)*(compact?.36:.5),y=compact?Math.max(36,(height-h)*.31):Math.min(0,(height-h)*.32);
 Object.assign(by('plate').style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
 const edge=Math.max(0,(-x+16)/w*100);
 W.style.setProperty('--edge',edge+'%');
}
function spots(){
 const gap=by('spots');gap.replaceChildren();
 const people=['Inés','Leo',T('Cámara','Camera'),T('Obra','Print')];
 for(let i=0;i<4;i++){
  const el=document.createElement('button');
  el.type='button';el.className='spot target'+i;el.dataset.person=i;
  el.setAttribute('aria-label',people[i]);el.innerHTML='<span>'+(i<2?'<i></i>':icon(i===2?'camera':'art'))+'<b>'+people[i]+'</b></span>';
  el.onclick=()=>go(i);gap.append(el)
 }
}
function finder(){
 const f=facts(),el=by('viewfinder'),total=f.boundary?2:3;
 if(subject>=total)subject=0;
 const label=[T('Dos sombras','Two shadows'),T('Flores en la mesa','Flowers on the table'),T('Retrato de ','Portrait of ')+(f.who?'Leo':'Inés')][subject];
 el.innerHTML='<div id="glass"><div class="cross"></div><div class="focus"></div><div class="cameraData">35 mm　 ·　 f/2.8　 ·　 1/125</div><span class="film">01 / 01</span></div><div class="lensbar"><div class="subject" aria-live="polite">'+label+'</div><div class="lensctrl"><button id="left"></button><button id="shutter"></button><button id="right"></button></div><small>'+T('Cambia el encuadre y pulsa el disparador','Choose your frame and press the shutter')+'</small><button id="pocket">'+T('Guardar la cámara','Put the camera away')+'</button></div>';
 ico('left','back',T('Encuadre anterior','Previous angle'));ico('right','skip',T('Siguiente encuadre','Next angle'));
 by('shutter').setAttribute('aria-label',T('Disparar','Release shutter'));by('shutter').title=by('shutter').getAttribute('aria-label');
 by('subject').style.backgroundImage='url("img/'+['sombras','flores',f.who?'leo':'ines'][subject]+'.webp")';
 by('glass').style.setProperty('--exposure',by('subject').style.backgroundImage);
 const turn=by('viewfinder');
 function roll(d,id){subject=(subject+d+total)%total;cue('click');finder();if(id)by(id).focus({preventScroll:true})}
 for(const [id,d] of [['left',-1],['right',1]])by(id).onclick=e=>roll(d,e.detail?null:id);
 let x=null;
 turn.onpointerdown=e=>{x=e.clientX};
 turn.onpointerup=e=>{if(x!=null&&Math.abs(e.clientX-x)>50&&!e.target.closest('button'))roll(e.clientX<x?1:-1);x=null};
 by('shutter').onclick=()=>go(subject);
 by('pocket').onclick=()=>go(3)
}
function render(narrate=true){
 turn++;const f=facts(),s=scriptFor(f,T),p=f.p;
 const replay=prevScene===s.scene;prevScene=s.scene;
 const name=f.who?'Leo':'Inés',lens=p===9;
 document.documentElement.lang=lang==='es'?'es-MX':'en';document.title='Dyad · '+T('La última foto','The last frame');
 W.dataset.scene=s.scene;W.dataset.phase=p;
 W.dataset.person=String(f.who);
 W.classList.toggle('noPrint',!f.photo);W.classList.toggle('aside',!!side);
 by('lab').textContent=T('Experimento en desarrollo','Work in progress')+'   ·   v0.2';
 by('where').textContent=s.at;
 by('brand').title=T('Acerca de Dyad','About Dyad');
 ico('journal','book',T('Mi libreta','My notebook'));ico('menu','menu',T('Menú y ajustes','Menu and settings'));soundButton();
 by('close').setAttribute('aria-label',T('Cerrar','Close'));
 by('tools').hidden=lens;
 by('bottom').hidden=lens;by('viewfinder').hidden=!lens;
 by('gallery').hidden=p!==0;
 by('photopaper').hidden=!(f.photo&&['lab','end'].includes(s.scene));
 if(!by('photopaper').hidden){
   by('print').src='img/'+(f.photo===1?'sombras':'flores')+'.webp';
   by('print').alt=f.photo===1?T('Dos sombras','Two shadows'):T('Las flores','The flowers');
   by('signature').textContent=(p===12?T('Sin título','Untitled'):p===14||p===21?T('Sala 01','Room 01'):f.who?T('Ecos','Echoes'):T('Los que faltaban','The Missing Ones'))+'   /   01'
 }
 const actor=f.who?'leo':'ines';
 const file=({camera:'camara',art:'montana',near:actor,cafe:actor+'-cafe',lab:'pared',end:f.photo?'pared':(f.invite?actor+'-cafe':'camara')})[s.scene];
 by('subject').style.backgroundImage=file?'url("img/'+file+'.webp")':'none';
 if(p===0){frame();spots()}else by('spots').replaceChildren();
 if(lens){finder();return}
 if(side){
  s.by=name;s.title='';s.say=replyFor(f,side,T);s.line='';
  if(p!==3)s.actions.unshift(['return','back',T('Retomar el hilo','Back to the question')]);
 }
 by('kicker').textContent=s.by;
 by('heading').textContent=s.title||(s.say?'«'+s.say+'»':s.line);
 by('heading').className=s.title?'title':'sentence';
 by('bodyline').textContent=s.title&&s.say?'«'+s.say+'»':(s.say||s.title?s.line:'');
 if(s.title&&s.say&&s.line){
  const br=document.createElement('span');br.className='note';br.textContent=s.line;by('bodyline').append(br)
 }
 by('talk').hidden=!s.speak;
 if(s.speak){
  micLabel();
  input.placeholder=s.hint;input.setAttribute('aria-label',T('Escribir una respuesta libre','Type a free response'));ico('send','skip',T('Enviar','Send'));
  s.actions.push(['assist','book',T('Ayuda','Help')]);
  if(p!==3&&p!==13)s.actions.push([9,'exit',T('Despedirme','Say goodbye')]);
 }
 buttons(s);
 if(!replay&&!matchMedia('(prefers-reduced-motion:reduce)').matches)by('line').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
 if(!by('sheet').open&&!document.activeElement?.matches('input'))by('heading').focus({preventScroll:true});
 if(narrate&&s.say&&p!==12)speak(s.say);
 if(p===12&&savedChoice!==null){toast(T('Es el mismo sábado. Prueba otra decisión.','Same Saturday. Try a different choice.'));savedChoice=null}
 by('bottom').scrollTop=0
}
by('sound').onclick=toggleSound;
by('journal').onclick=()=>showDialog(getNotebook());
by('menu').onclick=by('brand').onclick=settings;
by('close').onclick=closeDialog;
by('sheet').onclose=()=>{run++;micLabel()};
by('sheet').onclick=e=>{if(e.target===by('sheet')){
 const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()
}};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(pending)stopSpeech();window.speechSynthesis?.cancel();audio?.suspend()}
 else if(sound)enableAudio()
});
window.addEventListener('blur',()=>{if(pending)stopSpeech()});
window.addEventListener('pagehide',()=>{stopSpeech();voice.unload();native.unload();audio?.suspend()});
window.addEventListener('resize',frame);
window.addEventListener('pageshow',e=>{if(e.persisted&&engine)render(false)});
document.addEventListener('keydown',e=>{
 if(!engine||by('sheet').open||e.repeat)return;
 if(e.key==='Escape'){if(pending){stopSpeech();return}if(e.target===input){input.blur();return}settings();return}
 if(e.target===input||e.ctrlKey||e.altKey||e.metaKey)return;
 if(state%64===9){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();by(e.key==='ArrowLeft'?'left':'right').click()}
  if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();by('shutter').click()}
 }
});
async function init(){
 frame();
 try{
  const request=await fetch('./engine.wasm');
  if(!request.ok)throw Error('engine missing');
  engine=(await WebAssembly.instantiate(await request.arrayBuffer(),{})).instance.exports;
  if(engine.step(0,0)!==3||engine.witness(0,0)!==0)throw Error('bad engine');
  restore();render(false);by('brand').disabled=false;
  if(!storage)toast(T('El guardado no está disponible. Puedes jugar en esta pestaña.','Saving is unavailable. You can play in this tab.'));
 }catch(e){
  by('tools').hidden=true;by('brand').disabled=true;
  by('heading').textContent='Dyad';
  by('bodyline').textContent='No se pudo abrir el motor de juego. / Could not load the game engine.';
  by('moves').innerHTML='<button id="try">Volver a intentar · Retry</button>';
  by('try').onclick=()=>location.reload();
  console.error(e)
 }
}
init();
