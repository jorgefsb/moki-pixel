'use strict';
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),en=params.get('lang')==='en';
const t=(es,us)=>en?us:es,L=en?'en':'es',s=value=>value.split('|')[+en]||value.split('|')[0];
const credit=t('Basado en el GDD de Mihai Pohontu, en colaboración con Moki Studio.','Based on the game design document by Mihai Pohontu, in collaboration with Moki Studio.');
const selfURL='https://moki.jorgesuarez.com.mx/juegos/dyad/moodboard/?lang='+L;
const prefix='../jugar/img/',logo='../jugar/eco.svg';
const source={grad:['concept-cafe',38,453,617,266],taza:['concept-cafe',38,131,617,267],sala:['concept-museo',37,184,409,534],voz:['concept-museo',899,184,407,534],rostro:['concept-museo',467,184,409,534]};
const groups=[[0,4,t('Los lugares','The places')],[4,12,t('Ocho miradas','Eight glances')],[12,15,t('Los objetos','The objects')],[15,17,t('En pantalla','On screen')],[17,19,t('Dos tomas','Two takes')]];
const scores=[['Arte|Art',6],['Actuación visible|Visible acting',5],['Agrado|Appeal',7],['Composición|Composition',8],['Claridad|Clarity',7],['Lectura en escritorio|Desktop legibility',8],['Emoción|Emotion',6],['Usabilidad visual|Visual usability',6],['Identidad|Identity',7],['Parecido con la referencia|Reference fidelity',5]];
const n=i=>String(i+1).padStart(2,'0');
const label=t('Referencia','Reference'),tag=t('Prototipo 3D','3D prototype'),expect=t('Fíjate en esto','Look for this');
const variants=i=>(RETAKES[PLATES[i][0]]||[]).map((x,j)=>({rev:x[3]||j+2,take:x}));
const available=i=>[1,...variants(i).map(x=>x.rev)];
const current=i=>available(i).at(-1);
const loc=(i,r=current(i))=>'?lang='+L+'&toma='+PLATES[i][0]+'&v='+r;
const clips=(i,r=1)=>['../jugar/img/encuentro.mp4','toma-'+(i===17?'ines':'leo')+'-0'+r+'.mp4'];
const full=[[prefix+'concept-museo.webp','Buzzy · Museo y voz|Buzzy · Museum and voice'],[prefix+'concept-cafe.webp','Buzzy · Café y graduación|Buzzy · Café and graduation'],[prefix+'galeria.webp','Moki Studio · Azotea / 0.2.1|Moki Studio · Rooftop / 0.2.1'],['reparto.webp','Moki Studio · Reparto / Codex + GPT Image|Moki Studio · Cast / Codex + GPT Image']];
const live=t('Toma de prueba · Blood + WebGL 2','Test shot · Blood + WebGL 2'), shot=t('Partida · navegador','Browser playthrough');
const isUI=i=>[13,14,15,16].includes(i);
function artwork(key){
 if(key.startsWith('actor')){
  const a=+key.at(-1);
  return ['reparto.webp',[a%3*512+4,Math.floor(a/3)*512+4,504,504,1536],t('Reparto · Codex + GPT Image','Cast · Codex + GPT Image')];
 }
 if(key==='magi')return [prefix+'encuentro.webp',null,t('Buzzy · MAGI-2 · Concepto, 4 s','Buzzy · MAGI-2 · Concept, 4 s')];
 if(source[key]){
  const [id,x,y,w,h]=source[key];
  return [prefix+id+'.webp',[x,y,w,h,1344],t('Buzzy · Estudio de ambiente','Buzzy · Concept study')];
 }
 return [prefix+key+'.webp',null,t('Imagen fija · Dyad 0.2.1','Still artwork · Dyad 0.2.1')];
}
function practical(i,r=1){
 const p=PLATES[i],x=variants(i).find(v=>v.rev===r)?.take;
 return [x?x[0].replace('@',L):p[3]+'-01.jpg',null,(isUI(i)?shot:live)+' · R'+r,s(x?x[1]:p[6])];
}
function picture(a,alt,lazy=false){
 const [f,c]=a;
 const im='<img '+(lazy?'loading="lazy" ':'')+'src="'+f+'" alt="'+alt+'">';
 if(!c)return im;
 const [x,y,w,h,W]=c;
 return '<span class="crop" style="width:min(100cqw,'+(100*w/h)+'cqh);aspect-ratio:'+w+'/'+h+'"><img '+(lazy?'loading="lazy" ':'')+'src="'+f+'" alt="'+alt+'" style="width:'+100*W/w+'%;left:-'+100*x/w+'%;top:-'+100*y/h+'%"></span>';
}
function pair(i,r,print=false){
 const p=PLATES[i],name=s(p[1]),film=p[2]==='magi',wide=i<4||i>=12&&i!==16;
 const ref=artwork(p[2]),fact=practical(i,r);
 let text='<div class="duo '+(film?'moving':wide?'wide':'')+'">';
 for(let k=0;k<2;k++){
  const a=k?fact:ref,cap=k?tag:label,alt=cap+' · '+name;
  let media='<span class="matte">'+picture(a,alt)+(print?'':'<span class="zoom" aria-hidden="true">⤢</span>')+'</span>';
  if(!print&&film){
    media='<div class="matte"><video controls playsinline preload="none" '+(!k?'muted ':'')+'poster="'+a[0]+'" aria-label="'+alt+'" src="'+clips(i,r)[k]+'">'+(k?'<track default label="'+L+'" kind="captions" srclang="'+L+'" src="linea-'+L+'.vtt">':'')+'</video></div>';
  }else if(!print)media='<button class="open" data-side="'+k+'" aria-label="'+t('Ampliar ','Expand ')+alt+'">'+media+'</button>';
  text+='<figure class="side"><div class="tag">'+cap+'</div>'+media+'<figcaption>'+a[2]+(i===2&&k?t(' · Azotea actual',' · Current rooftop'):'')+'</figcaption><p>'+(k?fact[3]:s(p[5]))+'</p></figure>';
 }
 text+='</div>';
 if(!print&&film)text+='<div class="how"><button class="twin" id="both">'+t('Ver las dos tomas','Play both')+'</button><span>'+t('El concepto es mudo. La voz del juego está en español de México.','The concept clip is silent. The game voice is in Mexican Spanish.')+'</span><a href="'+clips(i,r)[1]+'" download>'+t('Descargar toma','Download take')+'</a></div>';
 text+='<div class="gate"><strong>'+expect+'</strong><p>'+s(p[7])+'</p>'+(print?'':'<a id="ahead" href="'+loc((i+1)%PLATES.length)+'">'+t('Siguiente →','Next →')+'</a>')+'</div>';
 return text;
}
function setClips(){
 const vs=Array.from(el('screen').querySelectorAll('video'));if(!vs.length)return;
 const b=el('both'),play=t('Ver las dos tomas','Play both'),stop=t('Pausar ambas','Pause both');
 const sync=()=>{b.textContent=vs.some(v=>!v.paused)?stop:play};
 for(let v of vs){for(let evt of ['playing','pause','ended','error'])v.addEventListener(evt,sync)}
 b.onclick=async()=>{
 if(vs.some(v=>!v.paused)){vs.forEach(v=>v.pause());return}
 try{await Promise.all(vs.map(v=>{v.currentTime=0;return v.play()}))}
 catch{vs.forEach(v=>v.pause());b.nextElementSibling.textContent=t('Usa los controles de cada video.','Use the controls on each clip.')}
 };
}
const decision=t('Aún no alcanza la referencia.','We’re still short of the reference.');
const notes=t('La tabla conserva las calificaciones de la primera vuelta. En la tercera se distingue la mano de Leo. Su mirada todavía se va de largo. La revisión interna quedó debajo de 8/10. Falta probarlo con jugadores y teléfonos reales.','The table preserves our first-pass scores. By the third pass, Leo’s hand reads clearly, but his eyes still look past us. Internal review fell short of 8/10. We still need players and tests on real phones.');
const metrics=t('En las tomas de 3.25 s usamos un reloj de prueba a 24 cuadros por segundo. Bloodshot señaló tramos con muy poco cambio visual. Esa señal ayuda a ubicar una pausa larga, pero no mide emoción ni la velocidad del juego en tu celular.','We used a test clock at 24 frames per second for the 3.25-second takes. Bloodshot flagged stretches with little visual change. That helps us spot a long hold. It can’t tell how someone feels or measure performance on your phone.');
const origin=t('Los estudios de Buzzy acreditan a Google Generative AI en los archivos de imagen. El reparto es original de Moki Studio y se trabajó con Codex y GPT Image. Las imágenes de la versión 0.2.1 sirven aquí como referencia de luz y expresión.','The Buzzy image studies credit Google Generative AI in their source files. Moki Studio developed the original cast with Codex and GPT Image. We kept stills from 0.2.1 as references for light and expression.');
const tech=t('Blood decide qué recuerda cada persona y calcula geometría y poses. El navegador dibuja las mallas con WebGL 2. Las tomas limpias y las partidas con interfaz se identifican por separado.','Blood determines what each character remembers and computes geometry and poses. WebGL 2 draws the meshes in the browser. Clean test shots and in-game screenshots are labeled separately.');
const table='<table><caption>Gauntlet de Buen Gusto　 /　 '+t('Revisión visual 01','Visual review 01')+'</caption><tbody>'+scores.map(([k,m])=>'<tr><th scope="row">'+s(k)+'</th><td class="'+(m>=8?'high':'')+'">'+m+'/10</td></tr>').join('')+'</tbody></table>';
const version=t('Laboratorio 0.3.0 · Experimento en desarrollo','Lab 0.3.0 · Work in progress');
const date=t('31 dic 2026','Dec 31, 2026');
const brief=t('Vine a una fiesta donde casi no conozco a nadie. Quiero descubrir quién me hizo un lugar.','I barely know anyone at this party. I want to see who made room for me.');
let id=Math.max(0,PLATES.findIndex(e=>e[0]===params.get('toma'))),rev=1;
function addr(){
 el('lang').href=loc(id,rev).replace('lang='+L,'lang='+t('en','es'));
 el('lang').textContent=t('EN','ES');el('lang').hreflang=t('en-US','es-MX');
 el('lang').ariaLabel=t('English','Español');
}
function show(i,r=0,move=false,push=false){
 document.querySelectorAll('#screen video').forEach(v=>v.pause());
 id=(i+PLATES.length)%PLATES.length;
 const item=PLATES[id],changes=variants(id),modes=available(id);
 rev=modes.includes(r)?r:current(id);
 el('scenes').value=String(id);el('count').textContent=n(id)+' / '+PLATES.length;
 el('trial').innerHTML=modes.map(k=>'<option value="'+k+'">'+t('Vuelta ','Pass ')+n(k-1)+'</option>').join('');
 el('trial').disabled=!changes.length;el('trial').value=String(rev);
 el('intro').textContent=s(changes.find(c=>c.rev===rev)?.take[2]||item[4]);el('subtitle').textContent=id===0?brief:credit;
 el('screen').innerHTML=pair(id,rev);
 if(changes.length){let a=document.createElement('button');a.className='twin';a.id='switch-take';a.textContent=rev===1?t('Ver ajuste más reciente','View latest pass'):t('Volver al inicio','Show first pass');a.onclick=()=>show(id,rev===1?current(id):1,false,true);const host=el('screen').querySelector('.gate'),row=document.createElement('div');row.className='retake-row';host.before(row);row.append(a);let link=document.createElement('a');link.href='../?lang='+L+'#'+(id===0?'fiesta':id===4?(rev===3?'toma03':'mirada'):id===16?'dosnoches':id===18?'mano':rev===3?'dosnoches':'silencio');link.textContent=id===4?t('Ver el saludo lado a lado ↗','Watch the greeting side by side ↗'):id===17&&rev!==3?t('Probar sin subtítulos ↗','Try without captions ↗'):id===16||id===17?t('Ver una partida ↗','Watch a playthrough ↗'):id===18?t('Ver el antes y después ↗','See before and after ↗'):t('Ver el cambio en el diario ↗','See the change in the diary ↗');row.append(link)}
 setClips();
 document.querySelectorAll('.open').forEach(b=>b.onclick=()=>{
 const val=Number(b.dataset.side)?practical(id,rev):artwork(item[2]);
 el('big').innerHTML='<div class="matte">'+picture(val,s(item[1]))+'</div>';
 el('zoom').setAttribute('aria-label',b.getAttribute('aria-label'));el('zoom').showModal();
 });
 el('ahead').onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();show(id+1,0,true,true);el('next').focus({preventScroll:true})};
 document.querySelectorAll('.film a').forEach((a,j)=>{a.classList.toggle('used',id===j);if(id===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(push){const p=loc(id,rev);if(location.search!==p)history.pushState(null,'',p)}
 addr();if(move)window.scrollTo({top:0});document.title='Dyad · '+s(item[1])+' — '+t('Dirección de arte','Art direction');
}
function index(){
 el('scenes').innerHTML=PLATES.map((p,i)=>'<option value="'+i+'">'+n(i)+'　'+s(p[1])+'</option>').join('');
 el('moments').innerHTML='<div class="eyebrow">'+t('Moodboard de Dyad','Dyad moodboard')+'</div><h2>'+t('Diecinueve maneras de mirar.','Nineteen ways to look.')+'</h2><p>'+credit+'</p>'+groups.map(([start,end,title])=>'<div class="batch"><span class="label">'+title+'</span><div class="film">'+PLATES.slice(start,end).map((p,k)=>'<a href="'+loc(k+start)+'" data-fit="'+(k+start)+'"><img loading="lazy" src="'+practical(k+start,current(k+start))[0]+'" alt=""><span><small>'+n(start+k)+'</small>'+s(p[1])+'</span></a>').join('')+'</div></div>').join('');
 document.querySelectorAll('.film a').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();show(+a.dataset.fit,0,true,true);el('scenes').focus({preventScroll:true})});
 el('balance').innerHTML='<div><div class="eyebrow">'+version+'</div><h2>'+decision+'</h2><p>'+notes+'</p><p>'+metrics+'</p><div class="links"><a href="../3d/?lang='+L+'">'+t('Jugar en 3D','Play in 3D')+'</a><a href="../?lang='+L+'#dosnoches">'+t('Ver una partida','Watch gameplay')+'</a><a href="../?lang='+L+'#curva">'+t('Recorrer las emociones','Explore the emotion curve')+'</a><a href="../jugar/?lang='+L+'">'+t('Clásica · 0.2.1','Classic · 0.2.1')+'</a></div></div><div>'+table+'<small>'+t('Revisión de capturas por un segundo agente. Sin dictamen externo ni prueba humana.','A second agent reviewed the stills. External review and human playtesting remain open.')+'</small></div>';
 el('archivo').innerHTML='<div class="eyebrow">'+t('Fuentes y proceso','Sources and process')+'</div><h2>'+t('El material de partida.','Where we started.')+'</h2><p>'+origin+'</p><p>'+tech+'</p><div class="originals">'+full.map(([f,title])=>'<figure><a href="'+f+'"><img loading="lazy" src="'+f+'" alt="'+s(title)+'"></a><figcaption>'+s(title)+'　<a href="'+f+'" download>'+t('Descargar','Download')+'</a></figcaption></figure>').join('')+'</div><div class="links"><a href="'+clips(17)[0]+'" download>'+t('Clip conceptual de museo · MAGI-2','Museum concept clip · MAGI-2')+'</a><a href="patio-ui-01.jpg">'+t('El patio con controles','Courtyard with controls')+'</a><a href="tendedero-01.jpg">'+t('El tendedero en la partida','The prints in the game')+'</a></div>';
 el('colophon').innerHTML='<a href="../?lang='+L+'#diario">'+t('← Diario de desarrollo','← Back to the diary')+'</a><p>'+credit+'</p><p>'+version+'　 ·　 Blood 0.0.28　 /　 WASM R1 dcb49d9ebd33　 /　 R2 45b62d1d61cc</p>';
}
document.documentElement.lang=t('es-MX','en-US');
el('home').href='../?lang='+L+'#diario';el('date').textContent=t('Dyad　/　Moodboard　·　31 dic 2026','Dyad　/　Moodboard　·　Dec 31, 2026');
if(en){
 Object.entries({salta:'Skip to comparison',back:'Back to diary',index:'Sources',print:'Save PDF','scene-label':'Scene',which:'Review',close:'Close ×'}).forEach(([id,v])=>el(id).textContent=v);
 el('prev').setAttribute('aria-label','Previous');el('next').setAttribute('aria-label','Next');el('moments').setAttribute('aria-label','Visual index');
}
el('prev').onclick=()=>show(id-1,0,scrollY>155,true);el('next').onclick=()=>show(id+1,0,scrollY>155,true);
el('scenes').onchange=()=>show(+el('scenes').value,0,scrollY>155,true);
el('trial').onchange=()=>show(id,+el('trial').value,false,true);
el('zoom').onclick=e=>{if(e.target.closest('.matte'))el('zoom').close()};
window.addEventListener('popstate',()=>{const u=new URLSearchParams(location.search);show(Math.max(0,PLATES.findIndex(v=>v[0]===u.get('toma'))),+u.get('v'))});
window.addEventListener('keydown',e=>{if(el('zoom').open||e.altKey||e.metaKey||e.ctrlKey||/SELECT|VIDEO|INPUT/.test(e.target.tagName)||scrollY>window.innerHeight)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(id+(e.key==='ArrowLeft'?-1:1),0,false,true)}});
index();show(id,+params.get('v'));

function sheets(extra=[]){
 const deck=[],titles=PLATES.map(p=>s(p[1])),links=PLATES.map((p,i)=>selfURL+'&toma='+p[0]+'&v=1');
 const add=(title,body,link=selfURL,section='',headline='',key='')=>deck.push({title,body,link,section,headline,key});
 add(t('El instante en que me ves.','The moment you see me.'),'<p class="summary">'+brief+'</p><div class="cover-still"><figure><img src="'+prefix+'galeria.webp" alt=""><figcaption>'+t('Referencia de luz y actuación · Imagen de Dyad 0.2.1','Lighting and performance reference · Dyad 0.2.1 still')+'</figcaption></figure><figure><img src="galeria-01.jpg" alt=""><figcaption>'+t('Ensayo del motor · Blood + WebGL 2 · Primera vuelta','Engine study · Blood + WebGL 2 · First pass')+'</figcaption></figure></div><p class="summary">'+t('El moodboard de Dyad. Ocho personas, tres encuentros y una pregunta para cada imagen.','The Dyad moodboard. Eight people, three encounters and a question for each image.')+' '+decision+'</p>',selfURL,'cover',t('Moodboard　 /　 Diario de desarrollo','Moodboard　 /　 Development diary'));
 add(t('Busca una mirada.','Find a gaze.'),'<div class="contents">'+titles.map((v,i)=>'<a href="#p-'+i+'"><b>'+n(i)+'</b>'+v+'</a>').join('')+'</div><p class="summary">'+t('Elige un tema para ir a su página. En cada comparación, el enlace de abajo abre la toma en el sitio. Los dos últimos pares tienen video. Solo aparecen las vueltas que grabamos para cada escena.','Select any topic to open its page. Follow each comparison’s footer link to see the shot online. The last two pairs include clips. Each scene lists only the takes we recorded.')+'</p>');
 PLATES.forEach((p,i)=>{
  add(s(p[4]),pair(i,1,true),links[i],'',n(i)+'　/　'+s(p[1])+'　·　R1','p-'+i);
  variants(i).forEach(({take:ret,rev:r})=>add(s(ret[2]||p[4]),pair(i,r,true),links[i].replace('&v=1','&v='+r),'',n(i)+'　/　'+s(p[1])+'　·　R'+r))
 });
 add(decision,'<div class="review"><div>'+[notes,tech,metrics,t('Revisión de capturas por un segundo agente. Falta una revisión externa. No hemos medido lo que siente el público.','A second agent reviewed the stills. An external review is pending. Audience response is unmeasured.')].map(v=>'<p>'+v+'</p>').join('')+'</div><div>'+table+'</div></div>',selfURL+'#balance','',version);
 full.forEach(([f,txt],i)=>add(s(txt),'<div class="plate"><img src="'+f+'" alt=""></div><p class="caption">'+[t('Estudio de distancia, materiales y superficie para hablar. El museo interior y la conversación con IA siguen pendientes.','A study in distance, materials and voice controls. The indoor gallery and continuous conversation remain goals.'),t('La columna izquierda marca la dirección de realismo que perseguimos para los dos lugares. La ilustración de la derecha fue una alternativa.','The left column sets the realism target for both locations. The drawings on the right were an alternative.'),t('La luz entre las plantas y la postura de los dos personajes nos sirven para revisar la geometría. Es una imagen fija.','The light through the plants and the characters’ posture help us evaluate the geometry. This is a still image.'),t('Arriba, Mara, Daniel y Nerea. Abajo, Julián, Lidia y Simón. Seis adultos ficticios.','Top row, Mara, Daniel and Nerea. Bottom row, Julián, Lidia and Simón. Six fictional adults.')][i]+'</p>',selfURL+'#archivo','',t('Arte conceptual y fuentes','Concept art and sources')));
 for(let a of extra)add(a[0],'<div class="plate"><img src="'+a[1]+'" alt=""></div><p class="caption">'+a[2]+'</p>',selfURL,'',t('Archivo privado　/　Proceso de diseño','Private archive　/　Design process'));
 el('sheets').innerHTML=deck.map(({title,body,link,section,headline,key},i)=>'<section class="page '+section+'" id="'+(key||'sheet-'+i)+'"><div class="strip"><img src="'+logo+'" alt="Dyad"><span>'+(headline||date)+'</span><span>'+n(i)+'　/　'+deck.length+'</span></div><h2>'+title+'</h2>'+body+'<div class="end"><span>'+credit+'</span><a href="'+link+'">'+(link.includes('toma=')?t('Ver comparación en línea ↗','Open comparison online ↗'):t('Moodboard de Dyad ↗','Dyad moodboard ↗'))+'</a></div></section>').join('');
 return deck.length;
}
async function prepare(extra=[]){
 const pages=sheets(extra);
 await Promise.all([...el('sheets').querySelectorAll('img')].map(img=>img.decode()));
 await document.fonts.ready;return pages;
}
el('print').onclick=async function(){this.disabled=true;const title=this.textContent;this.textContent=t('Preparando…','Preparing…');try{await prepare();window.print()}catch{this.textContent=t('Volver a intentar','Try again');return}finally{this.disabled=false}this.textContent=title};
window.addEventListener('beforeprint',()=>{if(!el('sheets').children.length)sheets()});
