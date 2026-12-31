/* Un sábado prestado. La misma función de transición que la partida.
 * Aislado de guardado, micrófono y telemetría. */
(() => {
  const root=document.querySelector('#diario'), box=root.querySelector('#prueba');
  const T=(a,b)=>en?b:a, $=s=>box.querySelector(s), scene=$('#instante'), photo=$('#impresion'), title=$('#titular'), copy=$('#problema'), replies=$('#replica'), choices=$('#decisiones'), restart=$('#volver'), listen=$('#oirmas'), hint=$('#avisoj'), note=root.querySelector('#mecanismo');
  const localSpan=el=>el.querySelector(en?'[lang^=en]':'[lang^=es]').textContent;
  const savedLabel=localSpan(title), savedCopy=localSpan(copy);
  for(const a of document.querySelectorAll('[data-switch]')){
    function link(){
      const to=new URL(location.href);to.searchParams.set('lang',a.dataset.switch);
      const selected=document.querySelector('#curva')?.shadowRoot?.querySelector('.dot[aria-pressed=true]');
      if(selected&&to.hash==='#curva')to.searchParams.set('momento',String([...selected.parentElement.querySelectorAll('.dot')].indexOf(selected)+1));
      a.href=to.href;
    }
    link();a.addEventListener('click',link);a.addEventListener('auxclick',link);
  }
  const openLeaf=()=>{if(/^#entrada-[1-8]$/.test(location.hash)){const leaf=document.getElementById(location.hash.slice(1));if(leaf)leaf.open=true}};
  openLeaf();addEventListener('hashchange',openLeaf);
  const chapters = {
   14:['Sábado · 18:10','Saturday · 6:10 pm','Inés ha llegado.','Inés is here.','Ha visto la foto nada más entrar. Tu teléfono vibra.','She saw the photo as soon as she walked in. Your phone buzzes.','ines'],
   15:['Domingo · 10:42','Sunday · 10:42 am','Dos tazas de café.','Two cups of coffee.','Hay un sobre abierto junto a su taza.','An open envelope rests beside her cup.','ines-cafe'],
   17:['Domingo · 10:44','Sunday · 10:44 am','Ahora propone ella.','Her turn to ask.','Tu plan no era el suyo.','She had another plan in mind.','ines-cafe'],
   18:['Domingo · 10:45','Sunday · 10:45 am','Quedaron el jueves.','See you Thursday.','Anotas la hora en el reverso del boleto.','You write the time on the back of the ticket.','ines-cafe'],
   19:['Domingo · 10:45','Sunday · 10:45 am','Cambio de plan.','A change of plans.','Esta vez la invitación vino de ella.','This time she asked you.','ines-cafe'],
   20:['Domingo · 10:45','Sunday · 10:45 am','Esta vez no hay fecha.','No date this time.','La foto ya no está en la pared. Inés recuerda que un día estuvo ahí.','The print is off the wall. Inés remembers that it was there.','sombras'],
   21:['Sábado · 18:11','Saturday · 6:11 pm','Una pared llena.','A full wall.','Te quedas sin saber cómo la habría titulado.','You never get to find out what she would have called it.','pared'],
   22:['Domingo · 10:45','Sunday · 10:45 am','Hasta aquí.','Leave it here.','Se acaba el café. El resto de la mañana es tuyo.','Coffee is over. The rest of the morning is yours.','flores']
  };
  const options={
    12:[[1,'Llamar a Inés','Call Inés'],[2,'Colgarla sin avisar','Hang it without asking'],[0,'Llevarle el sobre','Take her the envelope']],
    14:[[0,'Retirar la foto','Take it down'],[1,'Dejarla en la pared','Leave it up']],
    15:[[0,'Invitarla a la inauguración','Ask her to an opening'],[1,'Proponer un paseo','Suggest a walk'],[2,'Despedirme','Say goodbye']],
    17:[[0,'Aceptar su idea','Accept her idea'],[1,'Despedirme','Say goodbye']]
  };
  let wasm, state, origin, beat, id=-1, epoch=0, ctx, audio, source;
  function quiet() { ++epoch; if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null} listen.textContent=T('Oír a Inés','Hear Inés');listen.disabled=false; }
  function draw(focus){
    quiet();
    const phase=state%64, row=chapters[phase], first=phase===12, broken=(state>>19&3)===3;
    id=first?9:wasm.line(state,-1);
    beat=state;
    scene.textContent=first?T('Sábado · 17:54','Saturday · 5:54 pm'):T(row[0],row[1]);
    title.textContent=first?savedLabel:T(row[2],row[3]);
    copy.textContent=first?savedCopy:phase===15&&broken?T('Retiraste la foto. Inés aceptó tomar un café contigo.','You took the print down. Inés agreed to meet for coffee.'):phase===15&&(state>>19&3)===2?T('Inés ya eligió el título. La foto cuelga en la sala.','Inés chose the title. The print is on the wall.'):T(row[4],row[5]);
    const picture=first?'sombras':row[6];
    photo.src='jugar/img/'+picture+'.webp';
    photo.parentElement.toggleAttribute('data-portrait',picture.includes('ines'));
    photo.alt=picture==='sombras'?T('Dos sombras sobre un muro anaranjado','Two shadows on a sunlit wall'):picture==='ines-cafe'?T('Inés en el café','Inés at the café'):picture==='ines'?'Inés':'';
    $('#pieJ').textContent=first?T('La foto de anoche, sin título.','Last night’s photograph, untitled.'):T('Fragmento del capítulo I','A moment from chapter I');
    replies.hidden=id<0||first;
    replies.textContent=id>=0?'«'+castText[0][id][en?1:0]+'»':'';
    listen.hidden=id<0;
    hint.textContent=first?T('Prueba breve con el motor del capítulo. Tu partida queda intacta.','A short experiment with the chapter’s engine. Your save stays intact.'):options[phase]?'':T('¿Qué habría pasado con otra decisión?','What if you had chosen differently?');
    choices.replaceChildren();
    for(const [a,es,eng] of options[phase]||[]){
      const button=document.createElement('button');
      button.type='button'; button.textContent=T(es,eng);
      const snap=beat;
      button.addEventListener('click',()=>{
       if(snap!==state)return;
       const next=wasm.step(state,a);
       if(next===state||!chapters[next%64])return;
       state=next;draw(true);
      });
      choices.append(button);
    }
    choices.hidden=!choices.childElementCount;restart.hidden=first;
    note.textContent=T('Blood ha resuelto ','Blood resolved ')+phase+' · '+(id<0?T('sin réplica','no reply'):T('réplica de Inés ','Inés line ')+id)+'. '+T('Aquí usamos el mismo motor que en el capítulo 0.2.1, sin abrir tu guardado.','This scene runs the same engine as chapter 0.2.1 without opening your save.');
    if(focus){
     title.focus({preventScroll:true});
     const rect=box.getBoundingClientRect();
     if(rect.top< -18 || choices.getBoundingClientRect().bottom>innerHeight || (choices.hidden && restart.getBoundingClientRect().bottom>innerHeight))box.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  restart.onclick=()=>{state=origin;draw(true)};
  listen.onclick=async()=>{
   if(source||listen.disabled){quiet();return}
   const key=++epoch, n=id;
   try{
    listen.disabled=true;listen.textContent=T('Preparando voz…','Preparing voice…');
    ctx??=new (window.AudioContext||window.webkitAudioContext)();
    await ctx.resume();
    if(!audio){
     const file=await fetch('jugar/cast/ines.mp3',{credentials:'omit'});
     if(!file.ok)throw Error();
     audio=await ctx.decodeAudioData(await file.arrayBuffer());
    }
    if(key!==epoch||id!==n||document.hidden)return;
    const [from,to]=actorSpans[0][n];
    const sound=ctx.createBufferSource();sound.buffer=audio;sound.connect(ctx.destination);
    listen.disabled=false;listen.textContent=T('Detener voz','Stop voice');
    source=sound;sound.onended=()=>{if(key===epoch)quiet()};sound.start(0,from,to-from);
   }catch{if(key===epoch){quiet();listen.textContent=T('Volver a intentar audio','Retry audio')}}
  };
  addEventListener('pagehide',quiet);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
  // Consent is a deliberate user action. No auto-posts or details of a save.
  const share=root.querySelector('#compartir'),answer=root.querySelector('#enlace');
  share.onclick=async()=>{
   const u=new URL(location.href);u.search=en?'?lang=en':'?lang=es';u.hash='diario';
   const headline=T('Me ofrecieron el último espacio en la pared de una galería. ¿Tú qué habrías hecho con la foto?','They offered me the last open spot on the gallery wall. What would you do with the photo?');
   try {
    if(navigator.share){await navigator.share({title:'Dyad · Mihai Pohontu × Moki Studio',text:headline,url:u.href});return;}
    await navigator.clipboard.writeText(headline+' '+u.href);answer.textContent=T('Invitación copiada.','Invitation copied.');
   }catch(e){if(e.name!=='AbortError'){answer.hidden=false;answer.textContent=u.href}}
  };
  root.querySelectorAll('.notebook details').forEach(d=>d.addEventListener('toggle',()=>{
    if(!d.open)d.querySelectorAll('video').forEach(v=>v.pause());
  }));
  (async()=>{
   try{
    const res=await fetch('jugar/engine.wasm?v=021',{credentials:'omit'});
    if(!res.ok)throw Error();
    const m=await WebAssembly.instantiate(await res.arrayBuffer(),{});wasm=m.instance.exports;
    wasm.__wasm_call_ctors?.();
    state=origin=[0,0,1,1,0,0,0].reduce((s,a)=>wasm.step(s,a),0);
    if(state%64!==12||wasm.line(wasm.step(state,2),-1)!==11||typeof castText==='undefined')throw Error();
    draw(false);
   }catch{hint.textContent=T('La escena no pudo cargar. Intenta recargar la página o entra al capítulo.','This scene did not load. Reload the page or open the chapter.');choices.replaceChildren();listen.hidden=true;restart.hidden=true}
  })();
})();
