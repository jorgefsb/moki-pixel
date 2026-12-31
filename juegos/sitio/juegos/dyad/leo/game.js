'use strict';
const by=id=>document.getElementById(id), W=by('world'), all=q=>[...document.querySelectorAll(q)];
const STORE='moki.dyad.04', PACK=/*VOICE*/{es:true,en:false};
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
let studio,visit=0,events=[],annotation='',atTable=false,keepsake='',roleplay=false;
let engine,state=0,log=[],night=0,turn=0,side='',pending=false,run=0,storage=true,sound=true,spoken=false,subject=0,lastFocus,prevScene='',savedChoice=null,lastMove=0;
const initial=()=>night*33554432;
function facts(){
 const who=(state>>6)&1,part=n=>(state>>n)&3;
 return {p:state%64,who,origin:part(7),opening:part(9),response:part(11),photo:part(13),boundary:part(15),pledge:part(17),follow:part(19),invite:part(21),seen:part(23),night,witness:engine.witness(state,who)};
}
function restore(){
 try{
  const data=JSON.parse(localStorage.getItem(STORE));
  if(!data||data.schema!==4||![0,1].includes(data.night)||!Array.isArray(data.moves)||data.moves.length>3000)return;
  let test=data.night*33554432;
  for(let m of data.moves){
   if(!Number.isInteger(m)||m<0||m>9||(test%64===0&&m===0))return;
   const n=engine.dyadic_turn(0,0,test,m);
   if(n===test)return;
   test=n;
  }
  if(!Array.isArray(data.visits)||data.visits.length>3000||typeof data.roleplay!=='boolean')return;
  let chapter=0;
  for(const a of data.visits){
   if(!Number.isInteger(a)||a<0||a>10)return;
   if(chapter%32===13&&a!==0&&engine.echo(test,chapter,0,0,4)>0)return;
   const next=engine.dyadic_turn(1,test,chapter,a);
   if(chapter===next)return;
   chapter=next;
  }
  night=data.night;log=data.moves;state=test;events=data.visits;visit=chapter;roleplay=data.roleplay;
  if(!new URLSearchParams(location.search).has('lang')&&['es','en'].includes(data.lang))lang=data.lang;
 }catch{storage=false}
}
function save(){
 if(!storage)return;
 try{localStorage.setItem(STORE,JSON.stringify({schema:4,night,moves:log,visits:events,lang,roleplay}))}catch{storage=false}
}
function restart(again=true){
 clearPulse();stopSpeech();visit=0;events=[];annotation='';atTable=false;keepsake=studio.proof(0,0);by('print').removeAttribute('src');side='';subject=0;savedChoice=null;night=again?1-night:night;log=[];state=initial();save();render();
}
function rewind(){
 clearPulse();stopSpeech();events=[];visit=0;annotation='';atTable=false;
 let s=initial(),i=0,last=-1;
 for(let a of log){s=engine.dyadic_turn(0,0,s,a);i++;if(s%64===12){last=i;break}}
 if(last===-1){restart(false);return}
 savedChoice=log[last];log=log.slice(0,last);state=s;side='';save();render()
}
let toastTimeout;
function toast(t){by('toast').textContent=t;by('toast').hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>by('toast').hidden=true,4300)}
const ctx=()=>window.AudioContext||window.webkitAudioContext;
let audio,wind,bus;

// Sound design only. Filtered noise, two loose pieces of glass and a distant train.
// All sources share the voice mute bus. Nothing reaches a mic recorder.
let objects=[];
function clearCues(){
 for(const n of objects){try{n.stop()}catch{}}
 objects=[];
}
function roomTone(kind){
 if(!audio||!sound||!wind||!bus||pending||document.hidden)return;
 const t=audio.currentTime+.032;
 function knock(delay,hz,q,gain,time,type='bandpass'){
   const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),a=t+delay;
   n.buffer=wind.buffer;
   f.type=type;f.frequency.setValueAtTime(hz,a);f.Q.value=q;
   g.gain.setValueAtTime(.00001,a);
   g.gain.linearRampToValueAtTime(gain,a+Math.min(.009,time*.12));
   g.gain.exponentialRampToValueAtTime(.000015,a+time);
   n.connect(f).connect(g).connect(bus);n.start(a,.4+delay*.22,time+.02);objects.push(n)
 }
 if(kind==='passing'){
   const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
   n.buffer=wind.buffer;f.type='lowpass';f.frequency.setValueAtTime(76,t);f.frequency.linearRampToValueAtTime(288,t+.74);f.frequency.exponentialRampToValueAtTime(91,t+3.15);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.37,t+.8);g.gain.exponentialRampToValueAtTime(.001,t+3.49);
   n.connect(f).connect(g).connect(bus);n.start(t,.14,3.7);objects.push(n);
   for(const [i,dt] of [.21,.54,.66,.706,.865,1.06,1.42,1.51,1.8].entries()){
      knock(dt,1730+(i%2)*249,74,.68,.185);
      knock(dt+.005,3735+(i%2)*409,44,.275,.13);
      knock(dt,315,4,.27,.133);
   }
 }else if(kind==='recall'){
   for(const dt of [0,echoCode(2)*.001,echoCode(3)*.001]){knock(dt,266,1.7,.77,.19);knock(dt+.004,935,2.45,.28,.087)}
 }else if(kind==='tap'){
   knock(0,390,1.94,.79,.16);knock(.009,1260,3.81,.42,.079);
 }else if(kind==='heartbeat'){
   knock(.1,142,2.7,.43,.155);knock(.235,176,2.3,.30,.113);
 }else if(kind==='place'){
   knock(0,367,2,.45,.32);knock(.06,920,2,.24,.09);
 }
}

function enableAudio(){
 if(!sound||!ctx())return;
 try{
  if(!audio){
    audio=new (ctx())();bus=audio.createGain();bus.connect(audio.destination);
    const b=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),array=b.getChannelData(0);
    for(let i=0;i<array.length;i++)array[i]=Math.random()*2-1;
    wind=audio.createBufferSource();wind.buffer=b;wind.loop=true;
    const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350;
    const g=audio.createGain();g.gain.value=.06;wind.connect(filter).connect(g).connect(bus);wind.start();
  }
  bus.gain.value=pending?0:1;audio.resume().catch(()=>{});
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
// A whole scene reel is fetched for a guest, never a URL derived from
// input, intent or response. WebAudio starts at a user gesture (also iOS).
let scoreVoice=null, voiceEpoch=0, currentPerformance=null, feedbackTimer, explicitlyMuted=false;
const reels=new Map();
function ensureReel(who){
 if(!audio||!sound)return;
 if(!reels.has(who)){
  const job=(async()=>{
   const url='media/leo.mp3';
   const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error('missing reel');
   const decoded=await audio.decodeAudioData(await res.arrayBuffer());
   const spans=actorSpans[who];
   if(!spans||decoded.duration<spans.at(-1)[1]-.12)throw Error('bad reel');
   return decoded;
  })();
  reels.set(who,job);
  job.catch(()=>{if(reels.get(who)===job)reels.delete(who)});
 }
 return reels.get(who)
}
function indicate(status){
 const e=by('hear');
 e.hidden=!currentPerformance;
 if(!currentPerformance)return;
 const playing=status==='playing',preparing=status==='loading';
 const label=playing?T('Detener voz','Stop voice'):preparing?T('Cargando voz…','Loading voice…'):status==='fail'?T('Reintentar audio','Retry audio'):sound?T('Escuchar','Listen · ES'):T('Activar voz','Hear voice · ES');
 e.innerHTML=icon(playing?'pause':'sound')+'<span>'+label+'</span>';
 e.setAttribute('aria-label',label);e.dataset.playing=playing?'1':'0';
 e.disabled=!!pending;e.title=T('Voz del personaje','Spanish voice · English subtitles');
}
function quietCast(){
 studio?.quiet();
 ++voiceEpoch;clearTimeout(feedbackTimer);
 if(scoreVoice){
  scoreVoice.onended=null;
  try{scoreVoice.stop()}catch{}
  scoreVoice.disconnect();scoreVoice=null;
 }
 window.speechSynthesis?.cancel();indicate('idle')
}
function gestureAudio(){
 if(!explicitlyMuted){sound=true;soundButton();enableAudio()}
}
async function speak(){
 quietCast();
 if(!currentPerformance||!sound||pending||document.hidden||by('sheet').open)return;
 const {who,id}=currentPerformance, epoch=voiceEpoch;
 const fresh=()=>voiceEpoch===epoch&&sound&&!pending&&!document.hidden&&!by('sheet').open;
 indicate('loading');
 try{
  if(!audio)throw Error('no audio');
  const pair=actorSpans[who][id];
  const decoded=await ensureReel(who);
  if(!fresh())return;
  if(audio.state!=='running'){
   const resume=audio.resume().catch(()=>{});
   await Promise.race([resume,new Promise(r=>setTimeout(r,450))]);
  }
  if(!fresh())return;
  if(audio.state!=='running'||!pair)throw Error('tap required');
  const src=audio.createBufferSource();src.buffer=decoded;src.connect(bus);
  scoreVoice=src;src.onended=()=>{src.disconnect();if(epoch===voiceEpoch){scoreVoice=null;studio?.quiet();indicate('idle')}};
  src.start(0,pair[0],pair[1]-pair[0]);studio.voice(audio,decoded,pair);indicate('playing')
 }catch{
   if(!fresh())return;
   indicate('fail');
   toast(T('Toca Reintentar audio. Puedes seguir con subtítulos.','Tap Retry audio. You can still use subtitles.'));
 }
}
function soundButton(){ico('sound',sound?'sound':'mute',sound?T('Silenciar','Mute'):T('Activar sonido','Enable sound'));by('sound').setAttribute('aria-pressed',String(sound))}
function toggleSound(){
 sound=!sound;explicitlyMuted=!sound;soundButton();
 if(!sound){clearCues();quietCast();if(audio)audio.suspend().catch(()=>{});return}
 enableAudio();if(currentPerformance)speak();else cue('paper')
}
by('hear').onclick=()=>{
 if(pending)return;
 if(scoreVoice){quietCast();return}
 explicitlyMuted=false;gestureAudio();speak()
};
function stopSpeech(){
 clearCues(); unschedule();clearTimeout(micTimer);run++;pending=false;spoken=false;pressed=talking=waitingPermission=false;downAt=0;preCapture='';quietCast();by('words').readOnly=false;native.cancel();voice.cancel();window.speechSynthesis?.cancel();by('words').value='';by('caption').textContent='';by('talk').classList.remove('listening');
 by('recover').hidden=true;by('send').disabled=true;by('talk').classList.remove('draft');micLabel();
 if(bus)bus.gain.value=1;
}
function go(action){
 if((state%64===0&&action===0)||!engine||visit||by('sheet').open||pending)return;
 gestureAudio();
 const prev=facts();
 const next=engine.dyadic_turn(0,0,state,action);
 if(next===state)return;
 atTable=false;
 if(prev.p===9&&action<2)keepsake=studio.proof(state,action+1);
 stopSpeech();state=next;log.push(action);side='';save();
 if(prev.p===9&&action<2){
  cue('shutter');W.classList.remove('flash');void W.offsetWidth;W.classList.add('flash')
 }else cue(prev.p===12||prev.p===4?'paper':'click');
 if(next%64===9)subject=prev.boundary||prev.p===10?0:prev.who;
 render();
}
function showDialog(html){
 studio?.suspend?.(true);
 const unsent=pending?preCapture:input.value;
 stopSpeech();input.value=unsent;if(!by('talk').hidden)draft(true);lastFocus=document.activeElement;by('inside').innerHTML=html;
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
 if(f.opening===3)records.push(T('Leo se quedó a escuchar el temblor de los vasos.','Leo stopped to listen to the glasses shake.'));
 // Gallery action 6 bypasses the no-faces request. Patio actions live in a separate log.
 if(typeof log!=='undefined'&&log.includes(6))records.push(T('Guardé la cámara y seguimos platicando.','I put the camera away and we kept talking.'));
 else if((p>=8&&p<22)||q||b)records.push(n+T(' pidió que no salieran caras.',' asked for no faces.'));
 if(b===1)records.push(T('Bajé la cámara al escuchar su límite.','I lowered the camera when asked.'));
 if(g===1)records.push(k?T('Prometí guardar la copia para Leo.','I promised to save the print for Leo.'):T('Inés elegiría el título antes de exponer.','Inés would name the photo before the show.'));
 if(g===2)records.push(T('Acordamos que yo guardaría la foto en privado.','We agreed I’d keep the print private.'));
 if(l===1)records.push(T('Cumplí lo acordado.','I kept our agreement.'));
 if(l===2&&!k&&g===2)records.push(T('Le volví a preguntar a Inés. El sobre se quedó en casa.','I checked with Inés again. The envelope stayed home.'));
 else if(l===2)records.push(k?T('Leo rechazó exponerla. Respeté su decisión.','Leo declined to show it. I respected his choice.'):T('Inés aceptó exponerla con su título.','Inés agreed to show it with her title.'));
 if(l===3)records.push(T('Colgué la foto sin permiso. '+n+' la vio.','I put up the photo without permission. '+n+' saw it.'));
 if(l===3&&[15,20].includes(p))records.push(T('Pedí que la quitaran.','I asked them to take it down.'));
 records.push(...memories());
 const advisor=f.opening?(k?T('«Siempre graba ruido. Quizá necesita un poco de silencio al salir del trabajo».','“He records noise all day. Maybe he likes a little quiet after work.”'):T('«Creo que Inés hace bromas cuando le da pena. Pero pregúntale a ella».','“I think Inés jokes when she’s shy. Ask her, though.”')):T('«Fíjate en lo que miran antes de decir algo».','“Notice what they’re looking at before you speak.”');
 return '<small>'+T('Cuaderno de campo','Field notes')+'</small><h2>'+T('Mi libreta','My notebook')+'</h2><p>'+T('Quiero construir un vínculo duradero. Hoy me basta descubrir si queremos volver a vernos.','I want to build a lasting bond. Tonight I want to find out whether we’d like to meet again.')+'</p><h3>'+T('Lo que observé','What I noticed')+'</h3><ul>'+records.map(t=>'<li>'+t+'</li>').join('')+'</ul>'+(!records.length?'<p>'+T('Todavía no he hablado con nadie.','I haven’t met anyone yet.')+'</p>':'')+'<h3>'+T('Lo que Vera imagina','Vera’s guess')+'</h3><p>'+advisor+'</p><p class="faint">'+(storage?T('Partida guardada aquí. Se conservan decisiones, nunca tu voz ni tus frases.','Saved here. Only choices are kept, never your audio or your words.'):T('Esta partida dura hasta que cierres la pestaña.','This session will last until the tab closes.'))+'</p>';
}
// The curve is a same-origin reader. Keep this WebGL instance, its Blood memory and any draft alive.
function openArc(e){
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 const dialog=by('sheet'), url=new URL(e.currentTarget.href);
 url.searchParams.set('sesion','1');
 dialog.dataset.reader='leo';
 const frame=document.createElement('iframe');
 frame.title=T('Curva emocional de Leo','Leo’s emotion curve');
 frame.allow="microphone 'none'; camera 'none'";
 frame.referrerPolicy='no-referrer';frame.id='curveReader';
 const close=by('close');close.setAttribute('aria-label',T('Volver a Leo','Back to Leo'));
 frame.src=url;by('inside').replaceChildren(frame);dialog.scrollTop=0;
 const fromReader=ev=>{
  if(ev.origin!==location.origin||ev.source!==frame.contentWindow||ev.data?.type!=='dyad.04.resume'||!dialog.open||!frame.isConnected)return;
  const next=ev.data.language;
  if((next==='es'||next==='en')&&lang!==next){
    const draftBefore=input.value;
    lang=next;if(!ASR().ready(voiceLang))voiceLang=lang;
    save();
    try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}
    render(false);input.value=draftBefore;if(!by('talk').hidden)draft(true)
  }
  closeDialog()
 };
 window.addEventListener('message',fromReader);
 dialog.addEventListener('close',()=>{
   window.removeEventListener('message',fromReader);
   frame.remove();delete dialog.dataset.reader;close.setAttribute('aria-label',T('Cerrar','Close'))
 },{once:true});
 close.focus({preventScroll:true})
}
function settings(){
 showDialog('<small>Dyad · Moki Studio</small><h2>'+T('Leo en la azotea','Leo on the roof')+'</h2><p>'+T('Arrastra para cambiar el ángulo o usa las flechas. En la galería habla, escribe o elige qué decir. La graduación se juega con decisiones escritas.','Drag or use the arrow keys to change your view. Speak, type or choose a line at the gallery. The graduation uses written choices.')+'</p><div class="opts"><button id="lang">'+T('Play in English','Jugar en español')+'</button><button id="notebook">'+T('Mi libreta','My notebook')+'</button><a id="openArc" href="/juegos/portal/recorrido/?juego=dyad-leo&amp;lang='+lang+'&amp;recuerdo=1#curva">'+T('Curva emocional de Leo','Leo’s emotion curve')+'</a><button id="configureVoice">'+T('Ajustes de voz','Voice settings')+'</button><button id="motion"></button><button id="again">'+T('Empezar otra noche','Start another night')+'</button><a href="../3d/?lang='+lang+'">'+T('Conocer a Inés · 3D 0.3','Meet Inés · 3D 0.3')+'</a><a href="../jugar/?lang='+lang+'">'+T('Versión clásica 0.2.1','Classic version 0.2.1')+'</a><a href="../?lang='+lang+'#diseno">'+T('El diseño de Dyad','The design of Dyad')+'</a><a href="/juegos/portal/'+(lang==='en'?'en/':'')+'#juegos">'+T('Salir a Moki Studio','Back to Moki Studio')+'</a></div><p class="faint">'+T('Experimento en desarrollo · 0.4. Leo tiene voz sintética en español de México. Hay 56 réplicas grabadas. El micrófono necesita tu permiso. Revisa lo que entendió y toca Enviar. La interpretación ocurre en tu dispositivo. Blood decide las respuestas del guion, los recuerdos y las consecuencias. La conversación es limitada.','Work in progress · 0.4. Leo speaks in a synthetic Mexican Spanish voice with US English subtitles. There are 56 recorded lines. The mic is optional. Check the transcript and tap Send. Your words are interpreted on this device. Blood selects scripted replies and resolves memories and choices. Conversation is limited.')+'</p><p class="faint">'+T('Basado en el GDD de Mihai Pohontu, en colaboración con Moki Studio.','Based on the game design document by Mihai Pohontu, in collaboration with Moki Studio.')+'</p>');
 const motionButton=by('motion');
 const motionInfo=()=>{
  motionButton.disabled=studio.systemStill;
  motionButton.textContent=studio.systemStill?T('Movimiento reducido en tu dispositivo','Reduced motion on your device'):studio.motionEnabled?T('Reducir movimiento','Reduce motion'):T('Activar animación','Turn on animation');
  motionButton.setAttribute('aria-pressed',String(studio.motionEnabled));
 };
 motionInfo();
 motionButton.onclick=()=>{
  const on=studio.motion(!studio.motionEnabled);
  motionInfo();closeDialog();
  toast(on?T('Animación activa. Puedes pausarla en el menú.','Animation on. Pause it in the menu.'):T('Movimiento reducido.','Motion reduced.'))
 };
 by('openArc').onclick=openArc;
 by('lang').onclick=()=>{closeDialog();lang=lang==='es'?'en':'es';if(!ASR().ready(voiceLang))voiceLang=lang;save();try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}render(false)};
 by('configureVoice').onclick=()=>{if(by('talk').hidden){toast(T('Elige a alguien antes de preparar el micrófono.','Choose a guest first.'));closeDialog();return}offerMic()};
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
  for(const l of lang==='es'?['es-MX']:['en-US']){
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
    r.start();time=setTimeout(()=>{if(rec===r){try{r.stop()}catch{cancel();events.error('timeout')}}},15000)
  }catch(e){cancel();events.error(e.name)}
 }
 return {start,cancel,ready:l=>loaded.startsWith(l),available:()=>!!api(),unload(){cancel();loaded=''},prepare,stop(){try{rec?.stop()}catch{cancel()}}};
})();
// The speech language is independent from the UI and from the cast.
let voiceLang=lang, quick=false, timerAuto, draftSeq=0, downAt=0, waitingPermission=false, heldKey=false;
const ASR=()=>PACK[voiceLang]?voice:native;
function unschedule(){
 ++draftSeq;clearTimeout(timerAuto);
 by('correct').hidden=true;
}
function caption(t){by('caption').textContent=t}
function sizeWords(){
 input.style.height='auto';
 input.style.height=Math.min(114,Math.max(42,input.scrollHeight))+'px';
}
function draft(edit=false){
 sizeWords();
 unschedule();
 const valid=!!input.value.trim();
 by('send').disabled=pending||!valid;
 by('talk').classList.toggle('draft',valid);
 by('recover').hidden=true;
 if(edit)spoken=false;
 if(valid)caption(T('Revisa tu frase y toca Enviar.','Check your words, then tap Send.'));
 else caption(ASR().ready(voiceLang)?T('Dictado en '+(voiceLang==='es'?'español':'inglés')+'. Toca para hablar y para terminar.',(voiceLang==='es'?'Spanish':'English')+' mic. Tap to speak, then tap to stop.'):T('Habla con el micrófono o escribe y toca Enviar.','Use the mic or type and tap Send.'));
}
function afterDictation(t,original){
 draft();
 if(!t){caption(T('No oí una frase. Toca el micrófono para repetir.','No words heard. Tap the mic to try again.'));return}
 if(!quick||original||!spoken)return;
 // A deliberate review gate for uncertain or high-consequence phrases.
 const category=conversation.classify(input.value,state%64);
 if(!['hearing','inaudible','how','greet','name','news','help','people','more'].includes(category)||facts().p!==3){
   caption(T('Confirma lo que entendí. Puedes corregirlo antes de enviar.','Check what I heard. You can edit before sending.'));
   return
 }
 const mark=draftSeq,rev=turn,phrase=input.value;
 by('correct').hidden=false;
 let left=3;
 const tick=()=>{
  if(mark!==draftSeq||turn!==rev||phrase!==input.value||pending||document.hidden||by('sheet').open)return;
  if(left===0){unschedule();talk(phrase);return}
  caption(T('Envío en '+left+' s.','Sending in '+left+' s.'));
  --left;timerAuto=setTimeout(tick,1000)
 };
 tick()
}
function micLabel(){
 const ready=ASR().ready(voiceLang),el=by('mic');
 const label=talking?T('Terminar','Finish'):pending?T('Espera','Wait'):T('Hablar','Speak');
 el.classList.toggle('ready',ready);el.innerHTML=icon(talking?'pause':'mic')+'<span>'+label+(ready?' · '+voiceLang.toUpperCase():'')+'</span>';
 el.title=label;el.setAttribute('aria-label',label+(ready?' · '+voiceLang.toUpperCase():''));el.setAttribute('aria-pressed',String(talking))
}
function voiceProblem(code){
 if(['NotAllowedError','SecurityError','not-allowed','service-not-allowed','denied'].includes(code))
   return T('Micrófono bloqueado. Revisa el permiso del sitio y el del sistema. Puedes escribir.','Mic blocked. Check both site and system permissions. You can still type.');
 if(['NotFoundError','DevicesNotFoundError','audio-capture'].includes(code))
   return T('No se detectó micrófono. Revisa la entrada de audio.','No microphone found. Check your audio input.');
 if(['NotReadableError','AbortError','TrackStartError'].includes(code))
   return T('No pude leer el micrófono. Revisa si otra app lo está usando.','Microphone unavailable. Check whether another app is using it.');
 if(code==='no-speech')return T('No oí ninguna frase. Toca para intentarlo otra vez.','No words heard. Tap to try again.');
 if(code==='timeout')return T('El reconocimiento tardó demasiado. Prueba una frase más corta.','Recognition timed out. Try a shorter phrase.');
 if(voiceLang==='en')return T('Falló el reconocimiento local en inglés. Puedes usar el micrófono en español.','On-device English recognition failed. Try Spanish voice or type in English.');
 return T('Falló el dictado local. Puedes reintentarlo o escribir.','On-device dictation failed. Try again or type.')
}
function showRecovery(code){
 caption(voiceProblem(code));by('recover').hidden=false;
 by('recover').textContent=T('Opciones de voz','Voice options');
}
function offerMic(){
 const canES=!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&window.WebAssembly&&window.Worker);
 const canEN=native.available();
 const fallback=canES?'':T('Este navegador no ofrece el micrófono local en español. ','This browser does not offer a local Spanish mic. ');
 const intro=T('Leo habla en español de México. Tu voz se procesa aquí, sin subirla ni guardarla. Revisa lo que se entendió y toca Enviar para que te responda.','Leo speaks Spanish with English subtitles. Your voice stays on your device and isn’t saved. Review your words and tap Send for a reply.');
 const detail=T('El dictado en español descarga unos 46 MB. Toca para empezar y para terminar, o mantén pulsado. Límite de 15 segundos.','Spanish dictation uses a 46 MB download. Tap to start and stop, or hold to talk. Limit of 15 seconds.');
 const en=canEN?T('El inglés de Estados Unidos usa el dictado local del navegador.','US English uses your browser’s on-device language pack.'):T('No se detectó dictado local en inglés.','On-device English dictation is unavailable here.');
 const choice='<div class="opts">'+(canES?'<button id="enable">'+T('Preparar español','Use Spanish mic')+'</button>':'')+(canEN?'<button id="english">'+T('Probar inglés local','Try on-device English')+'</button>':'')+'<button id="type">'+T('Escribir sin micrófono','Type instead')+'</button></div>';
 const prompt='<label class="fast"><input id="quick" type="checkbox" '+(quick?'checked':'')+'><span>'+T('Enviar saludos y preguntas sencillas del primer encuentro tras 3 s. Puedo corregirlos.','Send simple greetings and questions after 3 seconds during introductions. I can edit them.')+'</span></label>';
 showDialog('<small>'+T('Voz en este dispositivo','On-device voice')+'</small><h2>'+T('¿Hablamos?','Shall we talk?')+'</h2><p>'+intro+'</p><p id="progress" role="status">'+(canES?detail+' ':fallback)+en+'</p>'+((canES||canEN)?prompt:'')+choice);
 by('type').onclick=()=>{if(voice.busy())voice.cancel();quick=false;closeDialog();draft();input.focus()};
 const set=async selected=>{
  const job=++run,target=by('progress'),mode=selected==='es'?voice:native;
  const fast=by('quick').checked;
  const buttons=[by('english'),by('enable')].filter(Boolean);
  buttons.forEach(x=>x.disabled=true);by('quick').disabled=true;
  target.textContent=T('Preparando el dictado…','Preparing dictation…');
  try{
   await mode.prepare(selected,x=>{
    if(job!==run)return;
    target.textContent=x==='retry'?T('Hubo una interrupción. Volviendo a intentar…','Interrupted. Trying again…'):x==='decode'?T('Descarga verificada. Iniciando el dictado aquí…','Download verified. Starting on-device dictation…'):T('Preparando dictado · ','Preparing dictation · ')+x+'%';
   });
   if(job!==run||!by('sheet').open)return;
   if(!mode.ready(selected))throw Error('not ready');
   voiceLang=selected;quick=fast;
   closeDialog();micLabel();draft();by('mic').focus({preventScroll:true});
  }catch(error){
   if(job!==run)return;
   const msg=error?.message;
   if(selected!=='es')target.textContent=T('Tu navegador no pudo iniciar el inglés. Prueba el español o escribe.','Your browser could not start English dictation. Try the Spanish mic or type.');
   else {
    if(msg==='busy')target.textContent=T('El dictado se está cerrando. Espera un momento y reintenta.','Dictation is closing. Try again in a moment.');
    else if(['init failed','init error','load timeout'].includes(msg))target.textContent=T('El idioma está listo, pero falló el inicio del dictado. Reintenta o escribe.','The pack is ready but dictation could not start. Retry or type.');
    else if(msg==='model incomplete')target.textContent=T('La descarga no pasó la verificación. Vuelve a descargar o escribe.','Download verification failed. Try downloading again or type.');
    else target.textContent=T('No se pudo preparar el idioma. Revisa la conexión y reintenta o escribe.','The language pack did not load. Check your connection and retry, or type.');
    if(by('enable'))by('enable').textContent=T('Reintentar español','Retry Spanish mic');
   }
  }finally{
   buttons.forEach(x=>x.disabled=false);
   if(by('quick'))by('quick').disabled=false;
  }
 };
 if(canES)by('enable').onclick=()=>set('es');
 if(canEN)by('english').onclick=()=>set('en')
}
let talking=false,pressed=false,micTimer,preCapture='';
function cancelMic(){
 const original=preCapture;
 stopSpeech();input.value=original;draft(true);
 caption(T('Dictado cancelado. Toca para volver a hablar.','Dictation cancelled. Tap to speak again.'));
}
function press(){
 if(pending||pressed||!ASR().ready(voiceLang)||by('sheet').open)return;
 unschedule();quietCast();
 const token=++run,original=input.value.trim(),tag=turn;preCapture=original;
 const fresh=()=>token===run&&tag===turn;
 const release=()=>{
  preCapture='';clearTimeout(micTimer);pressed=talking=pending=waitingPermission=false;by('talk').classList.remove('listening');
  input.readOnly=false;if(bus)bus.gain.value=1;micLabel();indicate('idle');
 };
 pressed=true;pending=true;waitingPermission=true;input.readOnly=true;by('send').disabled=true;by('hear').disabled=true;
 by('recover').hidden=true;
 if(bus)bus.gain.value=0;
 micLabel();caption(T('Permite el micrófono para empezar.','Allow the microphone to start.'));
 micTimer=setTimeout(()=>{if(fresh()){ASR().cancel();release();input.value=original;draft();showRecovery('timeout');run++}},28000);
 ASR().start({
  start(){if(!fresh())return;waitingPermission=false;talking=true;micLabel();by('talk').classList.add('listening');caption(T('Escuchando… Suelta o toca Terminar.','Listening… Release or tap Finish.'))},
  partial(t){if(fresh()){input.value=(original+' '+t).trim().slice(0,260);sizeWords()}},
  wait(){if(fresh()){talking=false;micLabel();caption(T('Transcribiendo…','Transcribing…'))}},
  done(t){if(!fresh())return;release();input.value=(original+' '+t).trim().slice(0,260);spoken=!!t;afterDictation(t,original);run++},
  error(code){if(!fresh())return;release();input.value=original;draft();showRecovery(code);run++}
 });
}
function releaseMic(){
 if(!pressed||!talking)return;
 pressed=false;talking=false;micLabel();ASR().stop()
}
const input=by('words'),mic=by('mic');
function micDown(){
 if(talking){releaseMic();downAt=0;return}
 if(pending)return;
 downAt=performance.now();press()
}
function micUp(){
 if(!downAt)return;
 const held=performance.now()-downAt;
 downAt=0;
 if(held>390&&talking)releaseMic();
 else if(held>390&&waitingPermission){cancelMic();caption(T('Vuelve a tocar para hablar cuando tengas permiso.','Tap again to speak after granting access.'))}
}
mic.onpointerdown=e=>{if(e.button!==0||!ASR().ready(voiceLang))return;mic.setPointerCapture(e.pointerId);micDown()};
mic.onpointerup=micUp;
mic.onpointercancel=()=>{if(pressed)cancelMic()};
mic.oncontextmenu=e=>e.preventDefault();
mic.onkeydown=e=>{if(ASR().ready(voiceLang)&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){heldKey=true;micDown()}}};
mic.onkeyup=e=>{if([' ','Enter'].includes(e.key)&&heldKey){e.preventDefault();heldKey=false;micUp()}};
mic.onclick=e=>{
 if(!ASR().ready(voiceLang)){offerMic();return}
 if(!e.detail&&!heldKey&&!e.pointerType&&e.isTrusted){if(talking)releaseMic();else if(!pending)press()}
};
by('recover').onclick=offerMic;
by('correct').onclick=()=>{draft(true);input.focus();input.select()};
input.addEventListener('input',()=>{if(!pending)draft(true)});
input.addEventListener('focus',()=>{if(!pending&&input.value)draft(true)});
// Interpret free input once. A line can be edited or canceled up to the
// confirmation, including a recognized line. Only a confirmed action mutates Blood.
function confirmMeaning(act,raw){
 const f=facts(),id=f.p,who=f.who?'Leo':'Inés',proof=state,revision=turn;
 if(![5,8,10,11,13,14,15,17].includes(id)||act===4||act===5||act<0)return false;
 const actions={
  5:{6:T('Guardar la cámara y seguir platicando con Leo','Put the camera away and keep talking with Leo')},
  8:[T('Abrir el visor para buscar una foto sin caras','Look for a shot without faces'),T('Guardar la cámara y seguir platicando','Put the camera away and keep talking')],
  10:[T('Bajar la cámara y buscar otro encuadre','Lower the camera and find a different angle'),T('Restarle importancia a lo que pidió '+who,'Brush off what '+who+' asked'),T('Guardar la cámara','Put the camera away')],
  11:[f.who?T('Prometerle a Leo que la copia es para él','Promise Leo the print is his'):T('Prometer que Inés verá y nombrará la foto antes de mostrarla','Promise Inés she’ll see and name the picture before it goes up'),T('Acordar que la foto se quede conmigo en privado','Agree to keep the photo to myself'),T('Declinar el acuerdo y despedirme','Decline the agreement and say goodbye')],
  13:[T('Aceptar que nos volvamos a ver','Agree to meet again'),T('Despedirme sin hacer planes','Say goodbye without making plans')],
  14:[T('Retirar la foto de la pared ahora','Take the print off the wall now'),T('Dejar la foto en la pared a pesar de su petición','Keep the photo up despite the request')],
  15:[T('Proponer ir a la inauguración','Suggest going to the opening'),T('Invitar a '+who+' a caminar','Ask '+who+' to take a walk'),T('Despedirme sin hacer planes','Say goodbye without making plans')],
  17:[T('Aceptar la propuesta de '+who,'Accept the plan '+who+' suggested'),T('Declinar el plan y despedirme','Turn down the plan and say goodbye')]
 };
 const action=act===9?T('Despedirme de '+who,'Say goodbye to '+who):actions[id]?.[act];
 if(!action)return false;
 showDialog('<small>'+T('Antes de decidir','Before you decide')+'</small><h2>'+T('¿Eso quisiste decir?','Is this what you meant?')+'</h2><p class="said" dir="auto"></p><div class="opts"><button id="doAction"></button><button id="editAction">'+T('Corregir mi frase','Edit my words')+'</button></div><p class="faint">'+T('Si cierras esta ventana, nada cambia.','Closing this window leaves your choice open.')+'</p>');
 const modal=by('sheet'),apply=by('doAction'),draftText=input.value;
 by('inside').querySelector('.said').textContent=raw;
 apply.textContent=action;
 apply.onclick=()=>{
   if(!modal.open||!apply.isConnected||apply.disabled||state!==proof||turn!==revision||visit||pending||input.value!==draftText)return;
   apply.disabled=true;closeDialog();go(act)
 };
 by('editAction').onclick=()=>{closeDialog();input.focus();draft(true)};
 return true
}
function talk(message){
 if(pending||!message.trim()||by('talk').hidden||by('sheet').open)return;
 const intent=conversation.classify(message,state%64),act=engine.listen(state,conversation.id(intent));
 if(confirmMeaning(act,message))return;
 gestureAudio();
 input.blur();stopSpeech();
 if(intent==='inaudible'&&explicitlyMuted)toast(T('El altavoz está apagado. Toca Activar voz.','Sound is off. Tap Hear voice.'));
 if(act===4||act===5){
   const changed=engine.dyadic_turn(0,0,state,act);
   if(changed!==state){state=changed;log.push(act);save()}
 }else if(act>=0&&engine.dyadic_turn(0,0,state,act)!==state){go(act);return}
 side=intent;
 cue('click');render();
}
by('chat').onsubmit=e=>{e.preventDefault();talk(input.value)};
function buttons(s){
 const el=by('moves');el.replaceChildren();
 for(let [id,ico,label] of s.actions){
   const btn=document.createElement('button');btn.type='button';btn.dataset.action=id;
   btn.innerHTML=icon(ico)+'<span>'+label+'</span>';btn.onclick=()=>{
    if(typeof id==='string'&&/^v[0-9]+$/.test(id)){advancePatio(Number(id.slice(1)));return}
    if(id==='card'){takeCard();return}
    if(id==='againPatio'){resetPatio(true);return}
    if(id==='introductions'){directory();return}
    if(id==='table'){atTable=!atTable;if(atTable){gestureAudio();roomTone('passing')}studio.stage(state,0,atTable?3:-1,-1,true);btn.querySelector('span').textContent=atTable?T('Levantar la vista','Look up'):T('Ver la mesa','Look at the table');return}
    if(id==='work'||id==='me'){
      gestureAudio();stopSpeech();const a=id==='work'?5:4;
      const x=engine.dyadic_turn(0,0,state,a);if(x!==state){state=x;log.push(a);save()}
      side=id==='work'?'work':'personal';render();return
    }
    if(id==='again'){restart();return}
    if(id==='rewind'){rewind();return}
    if(id==='reflect'){showDialog(getNotebook());return}
    if(id==='return'){stopSpeech();side='';gestureAudio();render();return}
    if(id==='assist'){helpToSpeak();return}
    go(id)
   };el.append(btn)
 }
}
function helpToSpeak(){
 const {p,who}=facts();
 const cues={
  3:[['Hola, ¿cómo te llamas?','Hi, what’s your name?'],['¿A qué te dedicas?','What do you do?'],['A veces me cuesta empezar a hablar.','Sometimes I have trouble getting started.']],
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
 all('[data-draft]').forEach((b,i)=>b.onclick=()=>{closeDialog();input.value=T(...rows[i]);draft(true);input.focus()})
}
function destinations(){
 const targets=visit?[...guests().map(x=>x.name),'','',T('Tendedero','Clothesline'),T('Caja','Box'),'','Leo']:['','Leo',T('La mesa','The table'),T('Obra','Print')];
 return targets.map((name,i)=>({name,i})).filter(x=>x.name&&(!visit||allowedVisit(x.i)))
}
function spots(){
 const gap=by('spots');gap.replaceChildren();
 for(const {name,i} of destinations()){
   if(!visit&&i===3||visit&&i===9)continue;
  const el=document.createElement('button');
  const person=visit?i<6||i===9:i<2;
  el.type='button';el.className='spot '+(person?'human':'item');el.dataset.person=i;
  el.setAttribute('aria-label',name);
  el.innerHTML='<span>'+(person?'<i></i>':icon(i===2?'camera':i===7?'pocket':'art'))+'<b>'+name+'</b></span>';
  el.onclick=()=>visit?advancePatio(i):go(i);gap.append(el)
 }
 const nav=by('wander');nav.setAttribute('aria-label',T('Recorrer la sala','Explore the room'));
 const names=[T('Mirar a la izquierda','Look left'),T('Mirar a la derecha','Look right'),T('Centrar la vista','Center view')];
 all('#wander button').forEach((b,i)=>{b.title=names[i];b.setAttribute('aria-label',names[i])})
}
function directory(){
 const items=destinations();
 showDialog('<small>'+T('En la sala','In the room')+'</small><h2>'+T('¿Qué te llama la atención?','What catches your eye?')+'</h2><div class="opts">'+items.map(({name,i})=>'<button data-go="'+i+'">'+name+'</button>').join('')+'</div>');
 all('[data-go]').forEach((b,i)=>b.onclick=()=>{closeDialog();if(visit)advancePatio(items[i].i);else go(items[i].i)})
}
function choices(p,who){
 const options={
  3:[[0,'Hola, ¿también vienes por las fotos?','Hi, are you here for the photos too?'],['work','¿A qué te dedicas?','What do you do?'],['me','Me da pena romper el hielo.','I’m a little shy about saying hi.']],
  5:[[0,who?'Con dos cucharitas de café.':'Con un truco de magia.',who?'With two coffee spoons.':'With a magic trick.'],[2,'Yo siempre me escondo detrás de la cámara.','I always hide behind the camera.']],
  8:[],10:[[1,'Ay, era broma.','Oh, I was kidding.']],
  11:[[0,who?'Te guardo la copia.':'Tú le pones el título. Tú decides.',who?'I’ll save the print for you.':'You name it. It’s your call.'],[1,'Me la quedo. De aquí no sale.','I’ll keep it. Just between us.'],[2,'No te lo puedo prometer.','I can’t promise that.']],
  13:[],14:[[1,'Ya está ahí. ¿Qué más da?','It’s up already. What’s the big deal?']],
  15:[[0,'¿Nos vemos en la inauguración?','Want to meet at the opening?'],[1,'¿Vamos a caminar?','Want to go for a walk?'],[2,'Hasta aquí, gracias.','I think I’ll head home.']],17:[]
 };
 return (options[p]||[]).map(([a,es,en])=>[a,'dot',T(es,en)])
}
function finder(){
 const f=facts(),el=by('viewfinder'),total=f.boundary?2:3;
 if(subject>=total)subject=0;
 const label=[T('Dos sombras','Two shadows'),T('Flores en la mesa','Flowers on the table'),T('Retrato de ','Portrait of ')+(f.who?'Leo':'Inés')][subject];
 el.innerHTML='<div id="glass"><div class="cross"></div><div class="focus"></div><div class="cameraData">35 mm　 ·　 f/2.8　 ·　 1/125</div><span class="film">01 / 01</span></div><div class="lensbar"><div class="subject" aria-live="polite">'+label+'</div><div class="lensctrl"><button id="left"></button><button id="shutter"></button><button id="right"></button></div><small>'+T('Cambia el encuadre y pulsa el disparador','Choose your frame and press the shutter')+'</small><button id="pocket">'+T('Guardar la cámara','Put the camera away')+'</button></div>';
 ico('left','back',T('Encuadre anterior','Previous angle'));ico('right','skip',T('Siguiente encuadre','Next angle'));
 by('shutter').setAttribute('aria-label',T('Disparar','Release shutter'));by('shutter').title=by('shutter').getAttribute('aria-label');
 studio.stage(state,0,subject,-1,true,0);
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
 unschedule();quietCast();turn++;by('pencil')?.remove();clearPulse();by('pulse')?.remove();
 const f=facts(),s=visit?patioScript():scriptFor(f,T),p=visit?-1:f.p;
 const open=p===0||visit%32===1;
 const id=visit?-1:engine.line(state,side?conversation.id(side):-1);
 currentPerformance=id<0?null:{who:f.who,id};
 if(currentPerformance)s.say=T(...castText[f.who][id]);
 indicate('idle');
 const replay=prevScene===s.scene;prevScene=s.scene;
 const name=f.who?'Leo':'Inés',lens=p===9;
 document.documentElement.lang=lang==='es'?'es-MX':'en-US';document.title='Dyad · '+T('Leo en la azotea','Leo on the roof');
 W.dataset.scene=s.scene;W.dataset.phase=p;W.dataset.act=visit?visit%32:0;W.dataset.open=String(open);
 W.dataset.person=String(f.who);
 W.classList.toggle('noPrint',!f.photo);W.classList.toggle('aside',!!side);
 by('lab').textContent=T('Experimento en desarrollo','Work in progress')+'   ·   3D 0.4'+T(' · GDD de Mihai Pohontu',' · GDD by Mihai Pohontu');
 by('where').textContent=s.at;
 by('brand').title=T('Acerca de Dyad','About Dyad');
 ico('journal','book',T('Mi libreta','My notebook'));ico('menu','menu',T('Menú y ajustes','Menu and settings'));soundButton();
 by('close').setAttribute('aria-label',T('Cerrar','Close'));
 by('tools').hidden=lens;
 by('bottom').hidden=lens;by('viewfinder').hidden=!lens;
 by('gallery').hidden=!open;
 by('stage').setAttribute('aria-label',s.scene==='doorway'?T('La aldaba de latón en mi puerta','The brass knocker on my door'):visit?T('Graduación en el patio del taller','Graduation in the courtyard'):['cafe','end'].includes(s.scene)?T('Café y mesa de trabajo','Cafe and work table'):T('Galería en una azotea de la Ciudad de México','Rooftop gallery in Mexico City'));
 if(f.photo&&!keepsake)keepsake=studio.proof(state,f.photo,true);
 if(keepsake&&by('print').getAttribute('src')!==keepsake)by('print').src=keepsake;
 by('photopaper').hidden=!!visit||!(p===12&&keepsake&&f.photo&&engine.visible(state,0,0)&&s.scene==='lab');
 if(!by('photopaper').hidden){
   by('print').alt=f.photo===1?T('Dos sombras','Two shadows'):T('Las flores','The flowers');
   by('signature').textContent=(p===12?T('Sin título','Untitled'):p===14||p===21?T('Sala 01','Room 01'):f.who?T('Ecos','Echoes'):T('Los que faltaban','The Missing Ones'))+'   /   01'
 }
 if(open)spots();else by('spots').replaceChildren();
 if(lens){finder();return}
 studio.stage(state,visit?2:0,atTable?3:-1,id,false,visit);
 if(p===0){
  s.actions.push([1,'sound',T('Acercarme a Leo','Meet Leo')],[2,'camera',T('Ver la mesa','Look at the table')],[3,'art',T('Seguir las sombras','Follow the shadows')]);
  if(allowedVisit(0))s.actions.push(['v0','skip',T('Ir directo a la graduación','Skip to graduation')])
 }
 if(!visit&&joined())s.actions.unshift(['v0','skip',T('Ir a la graduación','Go to graduation')]);
 if(p===5&&engine.dyadic_turn(0,0,state,6)%64===13)s.actions.push([6,'pocket',T('Seguir sin foto','Keep talking without a photo')]);
 if(p===15)s.actions.push(['table','eye',atTable?T('Levantar la vista','Look up'):T('Ver la mesa','Look at the table')]);
 if(visit&&echoCode(0))knockPanel();
 if(visit%32===13)rememberTitle();
 if(side){
  s.by=name;s.title='';s.line='';
  if(p!==3)s.actions.unshift(['return','back',T('Retomar el hilo','Back to the question')]);
 }
 by('speaker').textContent=s.by;
 const quote=x=>lang==='es'?'«'+x+'»':'“'+x+'”';
 by('heading').textContent=s.title||(s.say?quote(s.say):s.line);
 by('heading').className=s.title?'title':'sentence';
 by('bodyline').textContent=s.title&&s.say?quote(s.say):(s.say||s.title?s.line:'');
 if(s.title&&s.say&&s.line){
  const br=document.createElement('span');br.className='note';br.textContent=s.line;by('bodyline').append(br)
 }
 by('modeBar').hidden=!s.speak;
 by('mode').textContent=roleplay?T('Hablar o escribir','Speak or type'):T('Elegir qué decir','Choose a line');
 by('mode').onclick=()=>{stopSpeech();roleplay=!roleplay;save();render(false)};
 if(s.speak&&roleplay){
   const options=choices(p,f.who);
   if(p===10||p===14)s.actions.push(...options);
   else s.actions.unshift(...options);
 }
 by('talk').hidden=!s.speak||roleplay;
 if(s.speak&&!roleplay){
  micLabel();
  input.placeholder=s.hint;input.setAttribute('aria-label',T('Escribir una respuesta libre','Type a free response'));by('send').textContent=T('Enviar','Send');by('send').setAttribute('aria-label',T('Enviar','Send'));by('correct').textContent=T('Corregir','Edit');draft();
  s.actions.push(['assist','book',T('Ayuda','Help')]);
 }
 if(s.speak&&p!==3&&p!==13)s.actions.push([9,'exit',T('Despedirme','Say goodbye')]);
 buttons(s);
 if(!replay&&studio.motionEnabled)by('line').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
 if(!by('sheet').open&&!document.activeElement?.matches('input,textarea'))by('heading').focus({preventScroll:true});
 if(narrate&&currentPerformance)speak();
 if(narrate&&!visit){
    if(p===1||p===4&&f.opening===3||p===8&&f.response===1||p===15&&!f.photo)roomTone('passing');
    if(p===6||p===7||p===10)roomTone('heartbeat');
 }
 if(p===12&&savedChoice!==null){toast(T('Es el mismo sábado. Prueba otra decisión.','Same Saturday. Try a different choice.'));savedChoice=null}
 by('bottom').scrollTop=0
}
by('sound').onclick=toggleSound;
by('journal').onclick=()=>showDialog(getNotebook());
by('menu').onclick=by('brand').onclick=settings;
by('close').onclick=closeDialog;
by('sheet').onclose=()=>{if(by('sheet').open)return;studio?.suspend?.(false);if(!pending){run++;if(voice.busy())voice.cancel()}micLabel()};
by('sheet').onclick=e=>{if(e.target===by('sheet')){
 const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()
}};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearCues();clearPulse();unschedule();if(pending)cancelMic();else if(input.value)draft(true);quietCast();audio?.suspend()}
 else if(sound&&audio)enableAudio()
});
window.addEventListener('blur',()=>{unschedule();if(pending)cancelMic();else if(input.value)draft(true)});
window.addEventListener('pagehide',()=>{stopSpeech();voice.unload();native.unload();audio?.suspend()});
window.addEventListener('resize',()=>{if(!by('talk').hidden)sizeWords()});
function keyboard(){
 const v=window.visualViewport;
 if(!v)return;
 const gap=document.activeElement===input?Math.max(0,innerHeight-v.height-v.offsetTop):0;
 W.style.setProperty('--keyboard',gap+'px');W.classList.toggle('typing',gap>74);
 if(gap>74)by('composer').scrollIntoView({block:'nearest'})
}
window.visualViewport?.addEventListener('resize',keyboard);input.addEventListener('blur',keyboard);input.addEventListener('focus',keyboard);

window.addEventListener('pageshow',e=>{if(e.persisted&&engine)render(false)});
document.addEventListener('keydown',e=>{
 if(!engine||by('sheet').open||e.repeat)return;
 if(e.key==='Escape'){e.preventDefault();if(pending){cancelMic();return}if(e.target===input){input.blur();return}settings();return}
 if(e.target===input && e.key==='Enter' && !e.isComposing && !e.shiftKey){
  e.preventDefault();if(!pending && !by('send').disabled)by('chat').requestSubmit();return
 }
 if(e.target.closest('input,textarea')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(state%64===9){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();by(e.key==='ArrowLeft'?'left':'right').click()}
  if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();by('shutter').click()}
 }
});
async function init(){
 try{
  const request=await fetch('./engine.wasm?v=040');
  if(!request.ok)throw Error('engine missing');
  engine=(await WebAssembly.instantiate(await request.arrayBuffer(),{})).instance.exports;
  engine.__wasm_call_ctors?.();
  if(engine.step(0,0)!==3||engine.dyadic_turn(0,0,0,0)!==3||engine.dyadic_turn(1,0,0,0)!==1||engine.witness(0,0)!==0||engine.line(3,26)!==47||engine.listen(3,1)!==0)throw Error('bad engine');
  restore();voiceLang=lang;studio=await openStudio(by('stage'),engine);render(false);by('brand').disabled=false;
  if(!storage)toast(T('El guardado no está disponible. Puedes jugar en esta pestaña.','Saving is unavailable. You can play in this tab.'));
 }catch(e){
  by('tools').hidden=true;by('brand').disabled=true;
  by('travel').hidden=true;by('heading').textContent='Dyad';
  by('bodyline').textContent=T('No se pudo abrir la sala 3D. Esta versión necesita WebGL 2. Puedes jugar la versión clásica.','The 3D room could not load. It needs WebGL 2. You can play the classic version.');
  by('moves').innerHTML='<button id="try">Volver a intentar · Retry</button>';
  const other=document.createElement('a');other.href='../jugar/?lang='+lang;other.textContent=T('Jugar versión clásica','Play classic version');by('moves').append(other);
  by('try').onclick=()=>location.reload();
  console.error(e)
 }
}
init();
