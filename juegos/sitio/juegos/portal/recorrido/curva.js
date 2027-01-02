/* Curva emocional de Moki. Datos públicos del juego desde recorrido/<nombre>.js.
   Cada visualización se aísla de los estilos y eventos del juego. Sin telemetría ni guardado. */
(() => {
  'use strict';
  const data = window.MokiArc;
  if(!data) return;
  const appRoot='/juegos/portal/recorrido/';
  const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;};
  const action=(label,listener,cls='ctrl')=>{const x=el('button',cls,label);x.type='button';x.addEventListener('click',listener);return x};
  const a=(href,label,cls='')=>{const x=el('a',cls,label);x.href=href;return x};
  const url=new URL(location.href), params=url.searchParams;
  const safeInt=(s,min,max)=>/^\d+$/.test(s||'')?Math.max(min,Math.min(Number(s),max)):min;
  const SVG='http://www.w3.org/2000/svg';
  function line(values,cls=''){
    const svg=document.createElementNS(SVG,'svg');svg.setAttribute('viewBox','0 0 1000 100');svg.setAttribute('class','trace '+cls);
    svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(SVG,'path');const n=values.length,dx=1000/n;let d='';
    values.forEach((v,i)=>{const x=(i+.5)*dx,y=100-10*v;
      if(i===0)d='M'+x+' '+y;
      else{const m=x-dx/2;d+=' C'+m+' '+(100-10*values[i-1])+' '+m+' '+y+' '+x+' '+y;}
    });
    path.setAttribute('d',d);path.setAttribute('vector-effect','non-scaling-stroke');svg.append(path);return svg;
  }
  function boot(host,carry){
    if(host.shadowRoot)return;
    const full=host.dataset.size==='full';
    const english=host.dataset.lang?host.dataset.lang==='en':document.documentElement.lang.startsWith('en');
    const L=english?1:0,t=(es,en)=>english?en:es,o=p=>p[L];
    const m=data,points=m.points,n=points.length,id=m.id;
    const scope=new AbortController();
    const study=id==='dyad'&&m.edition==='dyad-s1', current=id==='dyad'&&m.edition==='dyad-leo-050', leo=current||study||(id==='dyad'&&m.edition==='dyad-leo'), embedded=leo&&params.get('sesion')==='1'&&parent!==window;
    const hasCoda=!leo,total=n+Number(hasCoda);
    const back=study?t('Volver al ensayo','Back to S1'):t('Volver a Leo','Back to Leo');
    let blindNow=carry?.blind??(leo||params.get('recuerdo')==='1');
    const book=host.attachShadow({mode:'open'}), css=el('link');css.rel='stylesheet';css.href=appRoot+'curva.css?v=3';
    if(leo)css.href=appRoot+'leo.css?v=04a';
    const root=el('div','arc '+id+(leo?' leo':'')+(embedded?' embedded':'')+(full?' full':''));root.lang=t('es-MX','en-US');root.setAttribute('role','region');root.setAttribute('aria-label',t('Curva emocional del jugador','Player emotion curve')+' · '+m.game);
    const status=el('span','sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    let active=carry?.active??(safeInt(params.get('momento'),1,total)-1), hasAgency=points.every(x=>Number.isFinite(x.o));
    const head=el('div','arc-head');
    const goFull=(language=L,i=active,mode='')=>appRoot+'?juego='+(leo||m.edition==='dyad-encuentros'?m.edition:id)+'&lang='+(language?'en':'es')+'&momento='+(i+1)+mode+'#curva';
    const about=(lang)=>m.edition==='dyad-encuentros'?'/juegos/dyad/?lang='+(lang?'en':'es')+'#encuentros':leo?m.url[lang]:'/juegos/'+id+'/'+(lang&&id!=='dyad'?'en/':'')+'?lang='+(lang?'en':'es')+'&momento='+(active+1)+'#curva';
    const game=a(about(L),m.game,'name');if(leo)game.title=back;head.append(game);
    const sub=el('div','descriptor');sub.append(el('b','',t('Curva emocional del jugador','Player emotion curve')),el('span','',t('Toca el hilo para recorrer la historia.','Tap the thread to follow the story.')));head.append(sub);
    const kit=el('div','tools');
    const extraLink=a(full?about(L):goFull(),leo?'← '+back:full?t('← Conocerlo','← Discover'):t('Ampliar ↗','Expand ↗'),'expand');
    const lang=a(goFull(1-L),t('English','Español'),'switch');lang.hreflang=t('en-US','es-MX');lang.lang=lang.hreflang;
    kit.append(extraLink,lang);head.append(kit);
    const display=el('div','intent'), hero=el('div','arc-hero'), visual=el('div','arc-art'), image=el('img','scene');
    image.decoding='async';image.loading=full||url.hash==='#curva'?'eager':'lazy';image.alt='';
    const err=el('div','image-error',t('Ilustración no disponible','Illustration unavailable'));err.hidden=true;
    image.onerror=()=>{err.hidden=false;image.style.visibility='hidden'};image.onload=()=>{err.hidden=true;image.style.visibility='visible'};
    const art=el('span','art-type'), caption=el('div','captions'), left=el('div','flags'), label=el('span','place'), test=el('span','test');
    const num=el('span','count'), title=el('h3','feeling');
    left.append(num,label,test);caption.append(left,title);visual.append(image,err,art,caption);
    const info=el('div','arc-info');const facts=el('dl'), lines=[];
    const terms=[[t('Qué haces','You do'),'a'],[t('Qué ves','You see'),'v'],[t('Qué oyes','You hear'),'h'],[t('Cámara','Camera'),'c']];
    for(const [txt,field] of terms){let item=el('div','pair'), value=el('dd');item.append(el('dt','',txt),value);facts.append(item);lines.push([field,value])}
    const other=el('div','outside');if(hasCoda)other.append(el('h4','',o(m.extra[0])),el('p','',o(m.extra[1])));other.hidden=true;
    const controls=el('div','seeking'), prev=action(t('← Atrás','← Back'),()=>choose(active-1,true)), next=action(t('Siguiente →','Next →'),()=>choose(active+1,true),'ctrl hot');
    const index=el('span','pos');controls.append(prev,next,index);info.append(facts,other,controls);hero.append(visual,info);
    const panel=el('div','arc-panel'), viewport=el('div','viewport'), rail=el('div','rail'), track=el('div','track');const dots=[],groups=[];
    viewport.setAttribute('aria-label',t('Momentos. Usa las flechas para explorar.','Moments. Use the arrow keys to explore.'));viewport.setAttribute('role','group');
    rail.style.setProperty('--n',total);
    const tag=t('Fuera','Outside');
    const phases=leo?m.places:[...m.places,{k:'?',b:'#151415',n:[tag,tag]}];
    const all=leo?points:[...points,{e:['Sorpresa','Surprise'],i:5,k:'?',s:m.extraLive?1:0}];
    for(const phase of phases){
      let count=all.filter(p=>p.k===phase.k).length;
      const box=el('div','band'+(phase.k==='?'?' unknown':''));box.style.flex=count+' 0 0';box.style.backgroundColor=phase.b;
      const b=el('b','',o(phase.n));box.append(b);groups.push(box);rail.append(box)
    }
    const path=line(points.map(p=>p.i));path.style.width=(100*n/total)+'%';track.append(path);
    let freedom=null,freedomButton=null;
    if(hasAgency){freedom=line(points.map(p=>p.o),'choice');freedom.style.width=path.style.width;freedom.style.display='none';track.append(freedom)}
    all.forEach((p,i)=>{
      const dot=action('',()=>choose(i,true),'dot'+(p.s?'':' planned')+(p.i>=8?' high':'')+(p.i<=1?' low':''));
      dot.style.left=((i+.5)*100/total)+'%';dot.style.top=100-p.i*10+'%';
      dot.append(el('i'),el('span','',o(p.e)));
      const area=phases.find(z=>z.k===p.k);
      dot.setAttribute('aria-label',(i+1)+' · '+o(area.n)+' · '+o(p.e)+(i===n?'':' · '+t('Intensidad ','Intensity ')+p.i+'/10')+(p.s?'':t(' · Idea',' · Proposal')));
      if(p.route)dot.setAttribute('aria-label',dot.getAttribute('aria-label')+' · '+o(p.route));dot.setAttribute('aria-pressed','false');dot.tabIndex=-1;dots.push(dot);track.append(dot);
      dot.onkeydown=e=>{const v={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:total-1}[e.key];if(v==null)return;e.preventDefault();choose(v,true);dots[active].focus({preventScroll:true})};
    });
    rail.append(track);viewport.append(rail);const flow=el('div','flow');flow.append(el('span','',o(m.end)),el('span','',o(m.to)));const hint=el('div','scroll-tip',t('Desliza la curva y toca un punto','Slide along the curve and tap a dot'));hint.append(el('b','','↔'));hint.hidden=true;panel.append(hint,viewport,flow);
    const meta=el('div','under'),legend=el('div','legend'),sublabel=el('span','desired',t('Intensidad buscada','Intended intensity'));
    legend.append(sublabel);
    if(all.some(a=>!a.s))legend.append(el('span','idea',t('Escena en diseño','Scene in design')));
    const detail=el('span','choice-desc');detail.hidden=true;
    if(hasAgency){
      freedomButton=action(t('Espacio para decidir','Room to choose'),()=>{
        const on=freedomButton.getAttribute('aria-pressed')!=='true';freedomButton.setAttribute('aria-pressed',String(on));freedom.style.display=on?'':'none';detail.hidden=!on;
      },'agency');freedomButton.setAttribute('aria-pressed','false');legend.append(freedomButton);
    }
    const draw=action(t('Dibuja tu recorrido','Draw your journey'),()=>mode(true,true),'draw');
    const numVia=el('span','strength');
    legend.append(numVia,draw);meta.append(legend,detail);
    const para=el('p','method-note');para.textContent=o(m.note)+' '+t('Las alturas son intenciones de diseño. Faltan las pruebas con jugadores.','Heights show design intentions. Playtests with people are still ahead.');
    const prompt=el('div','prompt');const question=el('div','question');const qTitle=el('h4','',o(m.lead)),explain=el('p','',o(m.intro));question.append(qTitle,explain);
    const dev=el('details','method'), summary=el('summary','',t('Cómo diseñamos esta curva','How we designed this curve'));
    const emphasis=el('b','',o(m.method));const acting=el('p','',o(m.why));
    const neutral=el('p','',t('La pregunta para después de jugar','What we ask after a run'));neutral.append(el('strong','',o(m.question)));
    dev.append(summary,emphasis,acting,neutral);
    const methodLine=el('div','note-box'),why=el('p','why');if(hasAgency)methodLine.append(why);methodLine.append(dev,para);prompt.append(question,methodLine);
    const credits=el('div','endlinks');
    let hello=a(o(m.url),leo?back:t('Jugar ','Play ')+m.game+' ↗','ctrl hot');credits.append(hello);
    if(id==='dyad')credits.append(el('span','by',t('Basado en el GDD de Mihai Pohontu, en colaboración con Moki Studio.','Based on the game design document by Mihai Pohontu, in collaboration with Moki Studio.')));
    const send=action(embedded&&current?t('Copiar curva general','Copy sample curve'):t('Copiar este momento','Copy this moment'),async()=>{
      const target=new URL(embedded&&current?goFull(L,0):goFull(),location.origin);
      try{await navigator.clipboard.writeText(target.href);send.textContent=t('Enlace copiado','Link copied');setTimeout(()=>send.textContent=embedded&&current?t('Copiar curva general','Copy sample curve'):t('Copiar este momento','Copy this moment'),2400)}
      catch{const link=el('input','copylink');link.readOnly=true;link.value=target.href;link.setAttribute('aria-label',t('Liga al momento','Link to moment'));send.replaceWith(link);link.select();}
    },'draw');credits.append(send);
    display.append(hero,panel,meta,prompt,credits);
    const debrief=el('div','reflect');debrief.hidden=true;
    if(m.edition==='dyad-encuentros') {
      const message=el('p','by','The other person is not a puzzle to solve. They are a system to encounter. And so are you.');
      message.lang='en';
      credits.append(message);
      if(!english)credits.append(el('p','by','La otra persona no es un acertijo por resolver. Es un sistema con el que te encuentras. Y tú también.'));
    }
    const intro=el('div','reflection-intro'), dh=el('h3','',study?t('¿Qué sentiste en la azotea?','How did it feel on the rooftop?'):leo?t('¿Qué sentiste con Leo?','How did it feel to be with Leo?'):t('¿Dónde cambió algo para ti?','Where did something shift for you?'));dh.tabIndex=-1;
    intro.append(dh,el('p','',leo?t('Toca el dibujo para marcar qué tan intenso fue cada momento, de 0 a 10. Si quieres, escribe una palabra. Puedes dejar espacios en blanco. Todo se borra al salir o recargar.','Tap the graph to mark how intense each moment felt, from 0 to 10. Add a word if you like. Leave any blank. Your sketch disappears when you leave or reload.'):t('Dibuja tu propia intensidad de 0 a 10. Ponles nombre a tres momentos. Si no pasaste por uno, déjalo en blanco. Este dibujo vive sólo en esta pestaña y se borra al recargar.','Plot your own intensity from 0 to 10. Name three moments. Leave any you missed blank. This sketch stays in this tab and disappears when you reload.')));
    const sketch=el('div','sketch'), strokes=el('div','strokes'), fields=el('div','recall');const mem=[];
    const redraw=()=>{
      strokes.replaceChildren();const list=mem.map(r=>r.touched?Number(r.range.value):null);
      const diagram=document.createElementNS(SVG,'svg');diagram.setAttribute('viewBox','0 0 1000 100');diagram.setAttribute('class','trace sketch-trace');diagram.setAttribute('preserveAspectRatio','none');
      diagram.setAttribute('aria-hidden','true');let path='',last=null;const step=1000/list.length;
      list.forEach((y,i)=>{if(y==null){last=null;return}const x=step*(i+.5);path+=last==null?'M'+x+' '+(100-10*y):' C'+(x-step/2)+' '+(100-10*last)+' '+(x-step/2)+' '+(100-10*y)+' '+x+' '+(100-10*y);last=y;
        const p=el('span','ink',String(y));p.style.left=x/10+'%';p.style.top=(100-10*y)+'%';strokes.append(p)});
      const ln=document.createElementNS(SVG,'path');ln.setAttribute('d',path);ln.setAttribute('vector-effect','non-scaling-stroke');diagram.append(ln);strokes.prepend(diagram);
    };
    function overlay(){
      track.querySelectorAll('.mine,.minePin').forEach(x=>x.remove());
      if(!mem.some(r=>r.touched))return;
      const trace=strokes.querySelector('svg').cloneNode(true);
      trace.setAttribute('class','trace mine');track.insertBefore(trace,dots[0]);
      mem.forEach((row,i)=>{
        if(!row.touched)return;
        const pin=el('span','minePin');
        pin.setAttribute('aria-hidden','true');pin.style.left=(i+.5)*100/n+'%';
        pin.style.top=(100-10*Number(row.range.value))+'%';track.insertBefore(pin,dots[0])
      })
    }
    function mark(i,value){const r=mem[i];r.touched=true;r.range.value=Math.round(Math.max(0,Math.min(10,value)));r.out.textContent=r.range.value;redraw()}
    m.recall.forEach((place,i)=>{
      const group=el('div','recall-row');const cap=el('label','range-label',o(place)),r=el('input');r.type='range';r.min='0';r.max='10';r.step='1';r.value='5';r.setAttribute('aria-label',o(place)+' · '+t('intensidad','intensity'));
      const out=el('output','value','·'),words=el('input','feeling-input');words.type='text';words.autocomplete='off';words.spellcheck=false;words.maxLength=38;words.placeholder=t('Una palabra','One word');words.setAttribute('aria-label',o(place)+' · '+t('¿Qué sentiste?','What did you feel?'));
      cap.append(out,r);const row={range:r,out,touched:false,words};mem.push(row);r.oninput=()=>mark(i,r.value);r.onclick=()=>mark(i,r.value);r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mark(i,r.value)}};
      const skip=action(leo?t('Borrar','Clear'):t('Omitir','Skip'),()=>{row.touched=false;r.value='5';out.textContent='·';words.value='';redraw()},'skip');
      if(leo)skip.setAttribute('aria-label',t('Borrar ','Clear ')+o(place));
      group.append(cap,words,skip);fields.append(group);
    });
    if(leo&&carry)carry.notes.forEach(([used,value,note],i)=>{if(used)mark(i,value);mem[i].words.value=note});
    fields.style.setProperty('--sections',mem.length);sketch.append(strokes);
    const marks=el('div','marks');m.recall.forEach(p=>marks.append(el('span','',o(p))));sketch.append(marks);
    let held=false;
    const onpointer=e=>{const r=strokes.getBoundingClientRect();mark(Math.max(0,Math.min(mem.length-1,Math.floor((e.clientX-r.left)/r.width*mem.length))),10-(e.clientY-r.top)/r.height*10)};
    strokes.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;held=true;strokes.setPointerCapture(e.pointerId);onpointer(e)};
    strokes.onpointermove=e=>{if(held&&e.isPrimary)onpointer(e)};
    strokes.onlostpointercapture=strokes.onpointercancel=()=>{held=false};
    const result=el('div','your-notes'); result.hidden=true;
    const reset=action(t('Borrar dibujo','Clear drawing'),()=>{mem.forEach(r=>{r.touched=false;r.out.textContent='·';r.range.value='5';r.words.value=''});redraw()},'draw');
    const compare=action(leo?t('Ver la intención','See the design'):t('Ver la intención','View design intent'),()=>mode(false,true),'ctrl hot');
    const sketchnav=el('div','endlinks');sketchnav.append(compare,reset,a(o(m.url),leo?back:t('Volver al juego','Back to the game'),'draw'));
    if(leo){
      sketchnav.append(credits.querySelector('.by').cloneNode(true));
      intro.append(el('p','by',t('Después puedes compararlo con lo que imaginamos. Hay detalles de otras rutas.','Then compare it with what we imagined. You’ll see details from other paths.')));
      // A reflection never leaves the document. Only language and the moment are part of the public link.
      lang.onclick=e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        const next=host.cloneNode(true);next.dataset.lang=english?'es':'en';
        const dest=new URL(lang.href);
        if(embedded)dest.searchParams.set('sesion','1');
        try{history.replaceState(null,'',dest)}catch{}
        document.documentElement.lang=english?'es-MX':'en-US';
        document.title=m.game+' · '+t('Player emotion curve','Curva emocional del jugador')+' · Moki Studio';
        document.querySelector('#title').textContent=document.title;
        const nav=document.querySelector('nav');
        if(nav)for(const a of nav.querySelectorAll('a')){
          if(a.href.includes('?juego=')){
            const u=new URL(a.href);u.searchParams.set('lang',next.dataset.lang);a.href=u;
            if(u.searchParams.get('juego')==='dyad')a.textContent=english?'Dyad · Clásica':'Dyad · Classic';
          }else{a.textContent=english?'MOKI / Juegos':'MOKI / Games';a.href='/juegos/portal/'+(english?'':'en/')+'#juegos'}
        }
        scope.abort();observer?.disconnect();host.replaceWith(next);
        boot(next,{active,blind:blindNow,notes:mem.map(r=>[r.touched,r.range.value,r.words.value])})
      };
      const shortcut=action(t('Ver la intención','See the design'),()=>mode(false,true),'draw early');
      intro.append(shortcut);
      if(embedded){
        const resume=e=>{e.preventDefault();parent.postMessage({type:current?'dyad.05.resume':study?'dyad.s1.resume':'dyad.04.resume',language:english?'en':'es'},location.origin)};
        [game,extraLink,hello,sketchnav.querySelector('a')].forEach(a=>a.onclick=resume);
        window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&host.isConnected)resume(e)}, {signal:scope.signal});
      }
    }
    debrief.append(intro,sketch,fields,sketchnav);
    function mode(blind,move){
      blindNow=blind;
      if(leo){status.hidden=blind;status.textContent='';if(!blind)overlay()}
      result.replaceChildren();
      const marked=mem.map((r,i)=>r.touched||r.words.value.trim()?o(m.recall[i])+' '+(r.touched?r.range.value+'/10':'')+(r.words.value.trim()?' · '+r.words.value.trim():''):null).filter(Boolean);
      if(!blind&&marked.length){
        result.append(el('b','',leo&&mem.some(r=>r.touched)?t('Tu recorrido en verde','Your journey in green'):t('Así lo viviste tú','Your own experience')));
        marked.forEach(s=>result.append(el('span','',s)));
        meta.append(result);result.hidden=false;
      }else result.hidden=true;
      if(full&&move){const q=new URL(location.href);if(blind)q.searchParams.set('recuerdo','1');else q.searchParams.delete('recuerdo');try{history.replaceState(null,'',q.pathname+q.search+'#curva')}catch{}}
      display.hidden=blind;debrief.hidden=!blind;head.querySelector('.descriptor span').textContent=blind?t('Tu recorrido','Your journey'):t('Toca el hilo para recorrer la historia.','Tap the thread to follow the story.');
      game.href=about(L);extraLink.href=full?about(L):goFull(L,active,blind?'&recuerdo=1':'');lang.href=goFull(1-L,active,blind?'&recuerdo=1':'');
      if(move){host.scrollIntoView({block:'start',behavior:'instant'});(blind?dh:dots[active]).focus({preventScroll:true})}
      if(!blind)requestAnimationFrame(()=>center(false));
    }
    function center(animate){const dot=dots[active];if(!dot)return;
      const x=dot.offsetLeft-viewport.clientWidth/2;hint.hidden=viewport.scrollWidth<=viewport.clientWidth+3;
      viewport.scrollTo({left:Math.max(0,x),behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'})
    }
    function choose(j,move){
      active=(j+total)%total;
      const p=all[active], proposal=active===n, phase=phases.find(z=>z.k===p.k);
      dots.forEach((x,i)=>{x.tabIndex=active===i?0:-1;x.setAttribute('aria-pressed',String(i===active))});
      groups.forEach((x,i)=>x.classList.toggle('is-active',phase.k===phases[i].k));
      const picture=proposal?points[0]:p;
      const url=picture.p.startsWith('/')?picture.p:appRoot+picture.p;
      if(image.getAttribute('src')!==url)image.src=url;
      image.alt=proposal?o(m.extra[0]):o(p.v);art.textContent=leo||m.edition==='dyad-encuentros'?o(picture.art||m.art):id==='dyad'?(p.s? t('Fondo del juego · imagen fija','In-game still background'):t('Referencia visual · escena propuesta','Visual reference · proposed scene')):o(picture.art||m.art);
      num.textContent=proposal?'✳':String(active+1).padStart(2,'0');label.textContent=o(phase.n);
      test.textContent=p.s?o(p.route||m.playLabel):t('En diseño','In design');test.classList.toggle('draft',!p.s);
      title.textContent=o(p.e);index.textContent=proposal?'✳':(active+1)+' / '+n;
      facts.hidden=proposal;other.hidden=!proposal;
      if(!proposal)for(const [key,value] of lines)value.textContent=o(p[key]);
      if(hasAgency){why.textContent=p.m?o(p.m):'';why.hidden=!p.m;detail.textContent=proposal?'':t('Línea punteada · libertad de decisión prevista ','Dotted line · intended room to choose ')+p.o+'/10.'}
      numVia.textContent=proposal?'':p.i+'/10';
      status.textContent=(active+1)+' · '+o(phase.n)+' · '+o(p.e)+' · '+test.textContent+(proposal?'':' · '+o(p.a));
      if(move&&full){const q=new URL(location.href);q.searchParams.set('momento',String(active+1));q.searchParams.delete('recuerdo');try{history.replaceState(null,'',q.pathname+q.search+'#curva')}catch{}}
      game.href=about(L);extraLink.href=full?about(L):goFull();lang.href=goFull(1-L);
      if(move)center(true);
    }
    root.append(head,display,debrief,status);root.style.visibility='hidden';css.onload=()=>{root.style.visibility='';center(false);if(leo&&carry)lang.focus({preventScroll:true})};css.onerror=()=>{book.replaceChildren(el('slot'))};book.append(css,root);choose(active,false);mode(blindNow,false);
    const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>center(false));
    observer?.observe(viewport);
  }
  document.querySelectorAll('[data-moki-arc]').forEach(boot);
})();
