// El salto: la portada se juega. Cinco momentos del estudio, tres obstáculos cada uno.
(()=>{
const raiz=document.getElementById('salto');if(!raiz)return;
// En celular, el piso queda arriba del título para que las letras nunca tapen a Moki.
const letras=raiz.parentElement.querySelector('.tapa');
const cv=raiz.querySelector('canvas'),g=cv.getContext('2d');
const B='/juegos/portal/img/';
const EPOCAS=[['Oct 28, 7:19 am','The first box that jumps'],['Oct 28, 7:36 am','Moki arrives in cardboard'],['Nov 4','The world turns to paper'],['Dec 3','The night, repainted'],['Dec 24','The rooftop from Between Two']];
// Con data-solo es un fondo que se mueve solo (la portada de Moki Jump): sin botones ni sonido.
// Días en público, contando el 28 de octubre, con la fecha de Guadalajara.
const DIAS=Math.floor((Date.now()-Date.UTC(2026,9,28,6))/864e5)+1;
const SOLO=raiz.dataset.solo?+raiz.dataset.solo:null;
const mudoB=()=>{const b=document.createElement('button');b.append(document.createElement('span'));return b};
const $=s=>raiz.querySelector(s)||mudoB(),fecha=$('.fecha'),que=$('.que'),pun=[...raiz.querySelectorAll('.puntos button')],bot=$('#brinca'),son=$('#son'),fin=$('#fin');
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IMG={};let pedidas=false;
const trae=(k,f)=>{const i=new Image();i.decoding='async';i.src=B+f;IMG[k]=i};
trae('moki',SOLO!=null?'moki-grande.webp':'moki.webp');
function pide(){if(pedidas)return;pedidas=true;trae('cielo','s-cielo.webp');trae('lejos','s-lejos.webp');trae('medio','s-medio-2.webp');trae('suelo','s-suelo-2.webp');if(SOLO==null)(window.requestIdleCallback||(f=>setTimeout(f,600)))(()=>trae('azotea','azotea.webp'))}
const ok=i=>i&&i.complete&&i.naturalWidth;
// Q es el alto del cuadro de Moki y SY cuánto sube al brincar. En la página de Moki Jump va mucho más grande que en el salto de la portada.
let W=0,H=0,S=1,GY=0,PX=0,Q=168,SY=1,CUA=256;
function mide(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);S=Math.max(.74,Math.min(1.25,H/560));GY=Math.round(H*.82);PX=Math.max(74,Math.min(W*.24,360));if(SOLO!=null){const c=W<821;S=c?1.05:Math.min(1.5,H/520);GY=Math.round(H*(c?.58:.8));PX=W*(c?.36:.71);const l=c&&letras?H-letras.offsetHeight-40:GY;if(l<GY)GY=Math.max(150,Math.round(l));S=Math.min(S,GY/300);raiz.parentElement.style.setProperty('--suelo',GY+'px');Q=Math.min(GY*.86,W*.68);SY=Math.min(S,(GY-Q*.84-12)/152);CUA=640}else{Q=S*168;SY=S}}
// ---- estado
let ep=0,antes=-1,cambio=1,modo='demo',t=0,scroll=0,y=0,vy=0,suelo=true,mant=false,mantT=0,cuenta=0,saltos=0,tropiezos=0,obs=[],part=[],alto=0,temblor=0,golpe=0,aplasta=0,visto=true,corre=false,rid=0,ultimo=0,falta=0,puerta=0,toque=0,corte=SOLO!=null?9:.46;
const VEL=()=>Math.min((330+ep*22)*S,(W-PX)/.85),GR=2500,V0=860;
const azar=(a,b)=>a+Math.random()*(b-a);
function siembra(d){const x=Math.max(W+40,(obs.length?obs[obs.length-1].x:0)+(d||azar(SOLO!=null?380:430,SOLO!=null?470:600)*S));const torre=SOLO==null&&ep>=2&&falta%3===2;obs.push({x,w:44*S,h:(torre?80:44)*S,torre,ido:false,rot:0,vx:0,vy:0,yy:0});falta++}
function empieza(m){const de=ep,era=modo;modo=m;ep=m==='demo'?SOLO??0:0;antes=-1;cambio=1;if(m==='demo'&&era!=='demo'&&de&&!quieto){antes=de;cambio=0}if(m==='demo'&&SOLO==null&&era!=='demo')corte=quieto?META():1.3;if(m==='juego'&&quieto)corte=9;cuenta=0;saltos=0;tropiezos=0;obs=[];part=[];y=0;vy=0;suelo=true;falta=0;golpe=0;fin.hidden=true;raiz.dataset.modo=m;bot.querySelector('span').textContent=m==='juego'?'Jump':'Play';pinta();siembra(W*.72);if(m==='demo'&&SOLO==null&&!(cambio<1))obs[0].x=W*.44}
const META=()=>W<821?.5:.6;
function pinta(){raiz.dataset.ep=ep;const d=modo==='demo'&&SOLO==null;fecha.textContent=d?`${DIAS} days`:EPOCAS[ep][0];que.textContent=d?'From this box to today\'s game':modo==='juego'&&ep===0&&saltos<4?'The era changes every three jumps':EPOCAS[ep][1];pun.forEach((b,i)=>{b.style.setProperty('--n',i<ep?1:i>ep||d?0:cuenta/3);i===ep?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})}
function salta(){if(modo==='fin'){if(!fin.inert)$('#otravuelta').click();return}toque=performance.now();if(modo!=='juego'){pide();audio();empieza('juego');enc();puerta=performance.now()+120}
 else if(performance.now()<puerta)return;
 mant=true;mantT=0;if(suelo||y>-10*S&&vy>0){vy=-V0;suelo=false;saltos++;aplasta=.16;polvo(5);suena('salto')}}
const suelta=()=>{mant=false};
function polvo(n,col){if(quieto)return;for(let i=0;i<n;i++)part.push({x:PX+azar(-14,14)*S,y:GY-4,vx:azar(-150,40)*S,vy:azar(-170,-40)*S,v:azar(.3,.6),r:azar(2,5)*S,c:col})}
// ---- sonido: corto, bajito y sólo después de un toque
let ac=null,mudo=false;try{mudo=localStorage.getItem('moki.portal.mudo')==='1'}catch(e){}
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A()}if(ac&&ac.state==='suspended')ac.resume()}
function nota(f,f2,d,tipo,vol,cu=0){if(!ac||mudo||ac.state!=='running')return;const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime+cu;o.type=tipo;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f2,a+d);v.gain.setValueAtTime(vol,a);v.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(v).connect(ac.destination);o.start(a);o.stop(a+d+.02)}
function suena(q){if(modo!=='juego'&&modo!=='fin')return;const r=azar(.96,1.05);
 if(q==='salto')nota(230*r*(1+ep*.08),470*r*(1+ep*.08),.13,ep?'triangle':'square',ep?.09:.035);
 if(q==='cae')nota(120*r,60,.08,'sine',.12);
 if(q==='pasa')nota(520*(1+cuenta*.12),540*(1+cuenta*.12),.09,'triangle',.06);
 if(q==='choca'){nota(150*r,48,.16,'sawtooth',.06)}
 if(q==='epoca')[392,494,587,784].forEach((f,i)=>nota(f,f,.16,'triangle',.06,i*.07));
 if(q==='fin')[392,494,587,784,988].forEach((f,i)=>nota(f,f,.22,'triangle',.07,i*.1))}
function boton(){son.setAttribute('aria-pressed',String(!mudo))}
son.onclick=()=>{mudo=!mudo;try{localStorage.setItem('moki.portal.mudo',mudo?'1':'0')}catch(e){}audio();boton()};boton();
// ---- entradas
if(SOLO==null){
// Con el dedo, pasar por la portada no arranca nada: hace falta un toque. Ya jugando, brinca en cuanto tocas.
cv.addEventListener('pointerdown',e=>{if(e.button||(e.pointerType==='touch'&&modo!=='juego'))return;salta()});cv.addEventListener('mousedown',e=>{e.preventDefault();bot.focus({preventScroll:true})});
cv.addEventListener('click',()=>{if(modo==='demo'){salta();suelta()}});
addEventListener('pointerup',()=>{suelta();if(modo!=='demo')audio()});addEventListener('pointercancel',suelta);
bot.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();bot.focus({preventScroll:true});salta()});
bot.addEventListener('click',e=>{if(e.detail===0&&!tecla)salta()});
let tecla=false;
addEventListener('keydown',e=>{if(e.code!=='Space'&&e.code!=='ArrowUp')return;const a=document.activeElement,mio=a===bot,otro=a&&a!==document.body&&!mio&&a.matches('a,button,input,select,summary,video,[tabindex]:not(main)');const arr=raiz.getBoundingClientRect().top;if(modo!=='juego'&&!mio&&(arr<-H*.4||arr>innerHeight*.45))return;if(otro||!visto||modo==='fin')return;if(modo!=='juego'&&!mio&&e.code==='ArrowUp')return;e.preventDefault();if(e.repeat)return;tecla=true;salta()});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'){suelta();setTimeout(()=>tecla=false,0)}});
pun.forEach((b,i)=>b.onclick=()=>{toque=performance.now();pide();audio();if(modo!=='juego'){empieza('juego');puerta=0}if(i!==ep)aEpoca(i);enc();bot.focus({preventScroll:true})});
$('#otravuelta').onclick=()=>{toque=performance.now();empieza('juego');bot.focus({preventScroll:true});enc()};
}
function aEpoca(i){antes=ep;ep=i;cambio=quieto?1:0;cuenta=0;falta=0;obs=[];siembra(W*.9);suena('epoca');pinta()}
function termina(){modo='fin';raiz.dataset.modo='fin';suena('fin');bot.querySelector('span').textContent='Another run';fin.hidden=false;$('#fin h2').textContent=`${DIAS} days in ${saltos} jumps`;$('#fin p').textContent=tropiezos?`With ${tropiezos} ${tropiezos===1?'stumble':'stumbles'}. What comes next isn't a box. It's Salomé.`:'Without a stumble. What comes next isn\'t a box. It\'s Salomé.';const h=$('#fin h2');h.tabIndex=-1;fin.inert=true;setTimeout(()=>{fin.inert=false;if(modo==='fin')h.focus({preventScroll:true})},600)}
// ---- mundos
const Sc=n=>n*S;
function loma(off,base,amp,lar,col){g.fillStyle=col;g.beginPath();g.moveTo(0,GY+2);for(let x=0;x<=W+20;x+=20){const u=(x+off)/lar;g.lineTo(x,base-Math.sin(u)*amp-Math.sin(u*2.3+1)*amp*.35)}g.lineTo(W+20,GY+2);g.fill()}
function pino(x,b,h,col){g.fillStyle=col;for(let i=0;i<3;i++){const w=h*(.62-.16*i)/2*1.0,yb=b-h*(.12+.27*i),yt=yb-h*.42;g.beginPath();g.moveTo(x-w,yb);g.lineTo(x,yt);g.lineTo(x+w,yb);g.fill()}g.fillRect(x-h*.035,b-h*.14,h*.07,h*.14)}
function fila(off,paso,f){const p0=Math.floor(off/paso);for(let i=p0-1;i<p0+W/paso+2;i++){const n=Math.abs(Math.sin(i*127.1)*43758.5)%1;f(i*paso-off+n*paso*.4,n)}}
function nube(x,yy,w,col){g.fillStyle=col;const h=w*.16;g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.arc(x+w*.78,yy,w*.17,0,Math.PI,true);g.arc(x+w*.48,yy-h*.3,w*.22,0,Math.PI,true);g.arc(x+w*.2,yy,w*.15,0,Math.PI,true);g.fill()}
function capa(im,alto,yy,off){if(!ok(im))return false;const w=im.naturalWidth*alto/im.naturalHeight;let x=-(off%w);for(;x<W;x+=w)g.drawImage(im,x,yy,w+1,alto);return true}
// Un sol de papel: dos recortes encimados, cada uno con su sombra. La orilla clara sólo asoma por donde le pega la luz, para que no parezca un círculo con contorno.
function sol(x,yy,r){const f=(dx,dy,k,z,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<90;i++){const a=i/90*6.2832,q=r*k*(1+.011*Math.sin(i*12.9898+z)+.008*Math.sin(i*4.1+z*2));g.lineTo(x+dx+Math.cos(a)*q,yy+dy+Math.sin(a)*q)}g.closePath();g.fill()};
f(r*.035,r*.07,1.005,0,'rgba(150,70,10,.2)');f(-r*.01,-r*.012,1,0,'#FFE3A0');f(0,0,.988,0,'#FFCB62');f(r*.02,r*.035,.86,3,'rgba(176,92,14,.1)');f(0,0,.855,3,'#FFD87C');
g.fillStyle='rgba(176,92,14,.13)';for(let i=0;i<90;i++){const a=i*2.39996,q=r*.95*Math.sqrt(i/90);g.fillRect(x+Math.cos(a)*q,yy+Math.sin(a)*q,1.5+((i*37)%4),1)}}
const MUNDO=[
()=>{g.fillStyle='#E9DCC3';g.fillRect(0,0,W,H);if(modo==='juego'){g.fillStyle='#DBCAA9';g.textAlign='left';const f=Math.min(W*.27,GY*.44),x=W*.07-Math.min(W*.05,scroll*.02);g.font=`700 ${f}px Outfit,sans-serif`;g.fillText('Oct 28',x,GY*.22+f*.72);g.font=`700 ${f*.36}px Outfit,sans-serif`;g.fillText('7:19 am',x+f*.04,GY*.22+f*1.2)}g.fillStyle='#B98F5F';g.fillRect(0,GY,W,H-GY);g.fillStyle='#6d5236';g.fillRect(0,GY,W,2)},
()=>{g.fillStyle='#F1E6D3';g.fillRect(0,0,W,H);fila(scroll*.05,Sc(330),(x,n)=>{nube(x+3,GY*(.5+n*.16)+4,Sc(110+n*60),'rgba(120,96,66,.16)');nube(x,GY*(.5+n*.16),Sc(110+n*60),'#FBF7EF')});loma(scroll*.14,GY-Sc(46),Sc(44),Sc(210),'#E3D2B6');loma(scroll*.24+500,GY-Sc(18),Sc(26),Sc(160),'#D6C09D');fila(scroll*.4,Sc(230),(x,n)=>pino(x,GY,Sc(110+n*80),n>.5?'#A98C68':'#B79A74'));g.fillStyle='#B99168';g.fillRect(0,GY,W,H-GY);g.fillStyle='#CDB08A';g.fillRect(0,GY,W,Sc(9));g.fillStyle='rgba(80,58,36,.35)';g.fillRect(0,GY+Sc(9),W,2);fila(scroll,Sc(170),(x,n)=>{g.fillStyle='rgba(80,58,36,.28)';g.fillRect(x,GY+Sc(24+n*26),Sc(34+n*30),Sc(5))})},
()=>{const c=g.createLinearGradient(0,0,0,GY);c.addColorStop(0,'#E8813A');c.addColorStop(.55,'#FFB52B');c.addColorStop(1,'#FFD890');g.fillStyle=c;g.fillRect(0,0,W,H);const a=GY*1.06;capa(IMG.cielo,a,-a*.04,scroll*.03);sol(W*(SOLO!=null?(W<821?.86:.905):W>820?.8:.84),GY*(SOLO!=null?.27:W>820?.34:.5),Sc(SOLO==null&&W<821?44:58));if(!capa(IMG.lejos,GY*.72,GY*.34,scroll*.1))loma(scroll*.1,GY-Sc(80),Sc(60),Sc(260),'#D08758');if(!capa(IMG.medio,GY*.86,GY*.18,scroll*.32))fila(scroll*.32,Sc(230),(x,n)=>pino(x,GY,Sc(130+n*90),'#8E5A2C'));const hs=SOLO!=null?Math.max(Sc(300),(H-GY)*1.09):(H-GY)*2.35;if(SOLO!=null){g.fillStyle='#4a1d08';g.fillRect(0,GY,W,H-GY)}if(!capa(IMG.suelo,hs,GY-hs*.075,scroll)){g.fillStyle='#8A3E12';g.fillRect(0,GY,W,H-GY)}},
()=>{const c=g.createLinearGradient(0,0,0,GY);c.addColorStop(0,'#131A33');c.addColorStop(1,'#2A3766');g.fillStyle=c;g.fillRect(0,0,W,H);fila(scroll*.02,Sc(74),(x,n)=>{g.globalAlpha=.45+.5*Math.abs(Math.sin(t*1.3+n*20));g.fillStyle='#F4E8D5';const r=Sc(1+n*1.8);g.fillRect(x,GY*(.05+((n*7.3)%1)*.55),r,r)});g.globalAlpha=1;g.fillStyle='#F4E8D5';g.beginPath();g.arc(W*.72,GY*.34,Sc(46),0,7);g.fill();fila(scroll*.05,Sc(400),(x,n)=>nube(x,GY*(.5+n*.14),Sc(130+n*70),'#26315B'));loma(scroll*.12,GY-Sc(80),Sc(64),Sc(250),'#242E58');loma(scroll*.22+300,GY-Sc(26),Sc(34),Sc(180),'#1D2648');fila(scroll*.4,Sc(250),(x,n)=>pino(x,GY,Sc(120+n*90),'#161D39'));g.fillStyle='#4B4038';g.fillRect(0,GY,W,H-GY);g.fillStyle='#EADBC4';g.fillRect(0,GY,W,Sc(3));g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,GY+Sc(20),W,2);fila(scroll,Sc(210),(x,n)=>{g.fillStyle='#8b7358';g.fillRect(x,GY+Sc(30+n*18),Sc(30+n*20),Sc(7))})},
()=>{g.fillStyle='#07080c';g.fillRect(0,0,W,H);const im=IMG.azotea;if(ok(im)){const e=Math.max(W*1.16/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*e,h=im.naturalHeight*e,m=w-W;g.drawImage(im,-m*(.5+.5*Math.sin(t*.09-1.4)),(H-h)*.6,w,h)}const c=g.createLinearGradient(0,GY-Sc(40),0,H);c.addColorStop(0,'rgba(7,8,12,0)');c.addColorStop(.4,'rgba(7,8,12,.72)');c.addColorStop(1,'rgba(7,8,12,.94)');g.fillStyle=c;g.fillRect(0,GY-Sc(40),W,H);g.fillStyle='rgba(255,165,0,.5)';g.fillRect(0,GY,W,1.5);if(!quieto){g.strokeStyle='rgba(200,220,255,.26)';g.lineWidth=1;g.beginPath();for(let i=0;i<70;i++){const n=(i*.6180339)%1,x=((n*W*1.3-t*110-scroll*.5)%(W+40)+W+40)%(W+40),yy=((n*7+t*(1.1+n*.5))%1)*H;g.moveTo(x,yy);g.lineTo(x-5,yy+Sc(17))}g.stroke()}}];
// La caja del juego: marco de cartón rasgado, papel negro arrugado y un listón.
let cart=null;function carton(){if(cart)return cart;const n=160,c=document.createElement('canvas');c.width=c.height=n;const k=c.getContext('2d'),r=i=>Math.abs(Math.sin(i*127.1+3)*43758.5)%1;
 const marco=(m,z,col)=>{k.fillStyle=col;k.beginPath();let i=0;const P=(x,y)=>{k.lineTo(x+(r(++i+z)-.5)*z,y+(r(i*3+z)-.5)*z)};for(let a=m+8;a<n-m-8;a+=9)P(a,m);for(let a=m+8;a<n-m-8;a+=9)P(n-m,a);for(let a=n-m-8;a>m+8;a-=9)P(a,n-m);for(let a=n-m-8;a>m+8;a-=9)P(m,a);k.closePath();k.fill()};
 marco(3,4,'#A98B66');marco(5,4,'#EADBC0');marco(9,3,'#F4E8D5');marco(20,3,'#1C1815');
 k.save();k.beginPath();k.rect(22,22,116,116);k.clip();k.strokeStyle='rgba(244,232,213,.16)';k.lineWidth=1.2;for(let i=0;i<13;i++){let x=22+r(i)*116,y=22+r(i+40)*116;k.beginPath();k.moveTo(x,y);for(let j=0;j<4;j++){x+=(r(i*7+j)-.5)*62;y+=(r(i*11+j)-.5)*62;k.lineTo(x,y)}k.stroke()}k.restore();
 k.fillStyle='rgba(0,0,0,.4)';k.fillRect(41,22,34,80);k.fillStyle='#FF6B35';k.beginPath();k.moveTo(37,20);k.lineTo(70,20);k.lineTo(70,102);for(let i=0;i<=4;i++)k.lineTo(70-i*8.25,i%2?92:102);k.closePath();k.fill();k.fillStyle='rgba(255,255,255,.14)';k.fillRect(40,20,5,72);
 k.fillStyle='rgba(120,92,58,.3)';for(let i=0;i<60;i++){const l=i%4,a=8+r(i)*144,b=7+r(i+9)*11;k.fillRect(l===0?a:l===1?a:l===2?b:n-b,l===0?b:l===1?n-b:a,2,2)}
 return cart=c}
function caja(o,e){g.save();if(SOLO!=null&&W>760){const f=(o.x+o.w-PX+Sc(190))/Sc(120);if(f<=0){g.restore();return}if(f<1)g.globalAlpha*=f}g.translate(o.x+o.w/2,GY-o.h/2+o.yy);g.rotate(o.rot);const w=o.w,n=o.torre?2:1,h=o.h/n;for(let i=0;i<n;i++){const y0=-o.h/2+i*h;if(e===0){const z=cerca();g.fillStyle='#8B5A2B';g.fillRect(-w*.46*z,y0+h-h*z,w*.92*z,h*z)}else{const q=w*1.18;g.fillStyle='rgba(20,12,6,.28)';g.beginPath();g.ellipse(q*.06,y0+h,q*.55,h*.09,0,0,7);g.fill();g.drawImage(carton(),-q/2,y0+h-q*(o.torre?h/q:1),q,o.torre?h:q)}}g.restore()}
// Mientras nadie juega, la caja se ve de cerca; al empezar regresa a su tamaño.
const cerca=()=>SOLO==null&&ep===0?1+.55*Math.max(0,Math.min(1,(1.28-corte)/.68)):1;
function heroe(e){const k=1+aplasta*(suelo?1:.7),sx=1/Math.max(.7,k)*1,sy=k;const x=PX,yy=GY+y;if(suelo||y<0){g.fillStyle=`rgba(10,8,6,${e===4?.5:.24})`;const q=Math.max(.35,1+y/Sc(260)),u=Q/168;g.beginPath();g.ellipse(x,GY+Sc(3),u*(e?34:20)*q,Math.min(Sc(8),u*5)*q,0,0,7);g.fill()}g.save();g.translate(x,yy);g.scale(sx,sy);if(e===0||!ok(IMG.moki)){const z=e?1:cerca(),w=Sc(e?34:42)*z,h=Sc(e?48:58)*z;g.fillStyle='#F2AE00';g.fillRect(-w/2,-h,w,h)}else{const q=Q;let f;if(golpe>0&&SOLO==null)f=golpe>.2?12:13;else if(suelo)f=Math.floor(t*13)%7;else f=vy<-420?7:vy<-60?8:vy<240?9:vy<560?10:11;const pie=f===7?.985:.957;g.drawImage(IMG.moki,f*CUA,0,CUA,CUA,-q*.53,-q*pie,q,q)}g.restore()}
// Mientras nadie juega, la portada enseña las dos épocas: la caja y, tras la rasgadura, Moki en el mismo salto.
function doble(){const o=obs.filter(o=>!o.ido),x2=W*(W<821?.74:.8),v=VEL();let yy=0,vv=0;for(const q of o){const L=v*.36,dx=q.x+q.w/2-x2;if(Math.abs(dx)<L){const k=dx/L;yy=-Sc(W<821?92:158)*(1-k*k);vv=-k*760}}return{x:x2,y:yy,vy:vv,suelo:yy===0}}
function heroe2(){const h=doble(),q=[PX,y,vy,suelo,aplasta,golpe];PX=h.x;y=h.y;vy=h.vy;suelo=h.suelo;aplasta=0;golpe=0;heroe(2);[PX,y,vy,suelo,aplasta,golpe]=q}
function orilla(c){const p=[],m=W<821;for(let i=0;i<=22;i++){const f=i/22,yy=(H+40)*f-20;let x=c*W;if(m){const u=Math.max(0,Math.min(1,(f-.12)/.34)),s=u*u*(3-2*u);x+=W*(.56-.56*s)}else x+=W*.05*(1-f*2);p.push([x+Math.sin(i*1.7)*Sc(9)+((i*37)%5-2)*3.4*S,yy])}return p}
function rasga(c,f){const p=orilla(c),T=d=>{g.beginPath();g.moveTo(W+80,-20);p.forEach(([x,yy])=>g.lineTo(x+d,yy));g.lineTo(W+80,H+20);g.closePath()};g.fillStyle='rgba(60,36,14,.2)';T(-Sc(13));g.fill();g.fillStyle='#FBF5E8';T(-Sc(7));g.fill();g.save();T(0);g.clip();f();g.restore()}
function escena(e){MUNDO[e]();obs.forEach(o=>caja(o,e));heroe(e)}
function dibuja(){g.save();if(temblor>0&&!quieto)g.translate(azar(-1,1)*temblor*9,azar(-1,1)*temblor*6);
 if(cambio<1&&antes>=0){escena(antes);const x=W*1.25-(W*1.5)*(1-Math.pow(1-cambio,2.2));g.save();g.beginPath();g.moveTo(W+60,-20);g.lineTo(x+60,-20);for(let i=0;i<=16;i++){const yy=(H+40)*i/16-20;g.lineTo(x+Math.sin(i*.55)*Sc(26)+((i*37)%5-2)*3*S-i*Sc(7),yy)}g.lineTo(W+60,H+20);g.closePath();g.clip();escena(ep);g.restore()}else escena(ep);
 if(corte<1.28&&antes<0)rasga(corte,()=>{MUNDO[2]();obs.forEach(o=>caja(o,2));heroe2()});
 part.forEach(p=>{g.globalAlpha=Math.min(1,p.v*3);g.fillStyle=p.c||(ep===4?'#9fd8e0':'#F4E8D5');g.fillRect(p.x,p.y,p.r,p.r)});g.globalAlpha=1;g.restore()}
let hielo=0;
function paso(d){if(hielo>0){hielo-=d;return}t+=d;temblor=Math.max(0,temblor-d*3.5);golpe=Math.max(0,golpe-d);aplasta*=Math.pow(.0006,d);if(cambio<1)cambio=Math.min(1,cambio+d/.85);if(SOLO==null&&corte<8){if(modo==='demo'&&antes<0||modo==='demo'&&cambio>=1){antes=-1;corte+=(META()-corte)*Math.min(1,d*4)}else if(modo!=='demo')corte=Math.min(1.3,corte+d*2.1)}
 if(modo==='fin'){part.forEach(p=>{p.v-=d});part=part.filter(p=>p.v>0);return}
 const v=VEL()*(golpe>0?.45:1);scroll+=v*d;
 if(!suelo){if(mant&&vy<0&&mantT<.2){mantT+=d;vy-=1250*d}vy+=GR*d;y+=vy*d*SY;if(y>=0){y=0;suelo=true;vy=0;aplasta=-.2;polvo(6);suena('cae')}}
 if(modo==='juego'&&performance.now()-toque>30000){empieza('demo');return}
 if(modo==='demo'&&suelo){const o=obs.find(o=>!o.ido&&!o.pas);if(o&&o.x+o.w/2-PX<v*(o.torre?.36:.35)){vy=-V0;suelo=false;aplasta=.16;mant=o.torre;mantT=0;polvo(4)}}
 for(const o of obs){if(o.ido){o.vy+=1900*d;o.x+=o.vx*d;o.yy+=o.vy*d*S;o.rot+=6*d;continue}o.x-=v*d;const m=Sc(21);if(!o.pas&&PX+m>o.x+5*S&&PX-m<o.x+o.w-5*S&&-y<o.h-7*S){o.ido=true;o.vx=v*.5;o.vy=-430;golpe=.42;temblor=1;hielo=quieto?0:.07;if(modo==='juego'){tropiezos++;suena('choca');que.textContent='You stumbled. Keep going, you lose nothing.'}polvo(10,'#B99168');continue}
  if(!o.pas&&o.x+o.w<PX-m){o.pas=true;cuenta++;suena('pasa');pinta()}}
 obs=obs.filter(o=>o.x>-120&&o.yy<H);
 if(SOLO!=null||modo==='demo')cuenta=0;if(cuenta>=3&&suelo){if(ep<4)aEpoca(ep+1);else if(modo==='juego'){cuenta=0;termina()}else{aEpoca(0)}}
 while(obs.filter(o=>!o.ido).length<3&&(!obs.length||obs[obs.length-1].x<W+Sc(500)))siembra();
 part.forEach(p=>{p.v-=d;p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=700*d*S});part=part.filter(p=>p.v>0)}
function cuadro(n){if(!corre)return;const d=Math.min(.033,(n-ultimo)/1000||0);ultimo=n;paso(d);dibuja();rid=requestAnimationFrame(cuadro)}
function enc(){if(corre||!visto||document.hidden)return;if(quieto&&modo==='demo'){dibuja();return}corre=true;ultimo=performance.now();cancelAnimationFrame(rid);rid=requestAnimationFrame(cuadro)}
const para=()=>{corre=false;cancelAnimationFrame(rid)};
new IntersectionObserver(e=>{visto=e[0].isIntersecting;visto?enc():para()},{threshold:.15}).observe(raiz);
document.addEventListener('visibilitychange',()=>document.hidden?para():enc());
{const o=new ResizeObserver(()=>{mide();if(!corre)dibuja()});o.observe(cv);if(SOLO!=null&&letras)o.observe(letras)}
// La portada abre en el atardecer de papel; al jugar, regresa a la primera caja.
pide();mide();if(SOLO==null)corte=META();empieza('demo');dibuja();
for(const k of ['moki','cielo','lejos','medio','suelo'])IMG[k].onload=()=>{if(['moki','cielo','medio','suelo'].every(q=>ok(IMG[q])))raiz.classList.add('listo');if(!corre)dibuja()};
enc();
window.__salto={estado:()=>({ep,modo,cuenta,saltos,tropiezos}),salta,suelta};
})();
