"use strict";
/* Chapter 4, the silence: "Hear yourself" on screen. Loads after cap/4.js and cap/props.js; what it changes is only on while CH.n is 4.
   Your side (the fight) -> her side (your lines, the way they reached her) -> nine days and one message -> both of you, now able to hear yourself -> four minutes of silence. */
(()=>{
const C=()=>window.CAPS[4],on=()=>CH.n===4&&!!N,here=()=>BEATS[N.i],act2=()=>on()&&!!here().act;
const X={
 yours:["Your side","Tu lado"],yoursT:["You close the door and hold it shut with your foot. For four minutes nobody on the roof hears a thing, and you're proud of that. When you open it, they're already clapping.","Cierras la puerta y la detienes con el pie. En cuatro minutos, en la azotea no se oye nada, y eso te da hasta gusto. Cuando la abres, ya están aplaudiendo."],yoursB:["An hour later","Una hora después"],
 last:["The last one","La última"],lastT:["“Don't get up during this one,” she tells you, and presses play. It's her grandmother Lala's kitchen, empty. She recorded it last month, before the family gave up the house. Thirty people hold still.","«En ésta no te levantes», te dice, y pone la grabación. Es la cocina de Lala, su abuela, ya sin nadie. La grabó el mes pasado, antes de que entregaran la casa. Treinta personas no se mueven."],ice:["Teo, on the stairs: “Who's got the ice?”","Teo, en la escalera: «¿Quién trae el hielo?»"],
 stay:["Stay in your chair","Quedarte en tu silla"],go:["Go shut him up","Ir a callarlo"],
 again:["A few seconds later","Unos segundos después"],againT:["Teo, louder: “The ice guy's here! Who's letting him in?” Everyone turns to the door. So does Salomé. Then she looks at you.","Teo, más fuerte: «¡Ya llegó el del hielo! ¿Quién le abre?» Todos voltean a la puerta. Salomé también. Luego te voltea a ver a ti."],mis:["“Go.”","«Ve.»"],misK:["What you think she said","Lo que creíste oír"],up:["Go, because you think she asked","Ir, porque crees que te lo pidió"],
 folds:["She leaves. She doesn't slam the door. You almost wish she had.","Se va. No azota la puerta. Casi hubieras preferido que la azotara."],folds2:["She almost stays. Then she looks at your chair again.","Casi se queda. Luego vuelve a ver tu silla."],
 hers:["Her side","Su lado"],hersT:["This is what she was looking at: your chair, empty, for all four minutes.","Esto fue lo que ella estuvo viendo: tu silla vacía, los cuatro minutos."],hersW:["At the second shout she looked at you. It wasn't “go.” It was “stay,” with no sound. After that, this is what she looked at.","Con el segundo grito te volteó a ver. No dijo «ve». Dijo «quédate», sin voz. Después, esto fue lo que estuvo viendo."],hersB:["Put on her headphones","Ponerte sus audífonos"],
 said:["What you said","Lo que dijiste"],heard:["What she heard","Lo que ella oyó"],whole:["She heard you right","Le llegó tal cual"],wholeD:["She took that one the way you meant it.","Ésa sí la oyó como la dijiste."],
 hold:["Press and hold to hear it the way she did","Deja el dedo puesto para oírla como ella"],keep:["Keep holding","No sueltes"],near:["Press and hold to hear her up close","Deja el dedo puesto para oírla de cerca"],nearC:["Tap to hear her up close","Toca para oírla de cerca"],next:["Next","Seguir"],
 tape:["Minute thirty-one, away from the mic","Minuto treinta y uno, lejos del micrófono"],tapeQ:["Thank you, Teo. Thank you to the ice guy. And…","Gracias, Teo. Gracias al señor del hielo. Y…"],tapeA:["Somebody's missing. Where'd you go?","Me falta alguien. ¿Dónde se metió?"],tapeD:["Nobody heard that part. Only the recorder.","Eso nadie lo oyó. Nada más la grabadora."],
 day:["Day #","Día #"],eleven:["Eleven messages. You deleted them all.","Once mensajes. Los borraste todos."],dias:{1:["You write “sorry.” You delete it.","Escribes «perdón». Lo borras."],3:["The five o'clock bus goes by. You don't know if she went to record it.","Pasa el camión de las cinco. No sabes si ella fue a grabarlo."],5:["Teo: “She says she's fine.” Neither of you believes it.","Teo: «Dice que está bien». Ni tú ni él le creen."],7:["Eleven messages. You deleted them all.","Once mensajes. Los borraste todos."]},send:["Day nine. This one you send.","Día nueve. Éste sí lo mandas."],
 tMsg:["New: Hear yourself. Press and hold a message to hear how it reaches her. You can check one before you lose your nerve. Then tap the one you want to send.","Nuevo: Oírte. Deja el dedo puesto en un mensaje para oír cómo le llega. Te da para oír uno antes de que te arrepientas. Luego toca el que quieras mandar."],first:["First, press and hold one to hear how it reaches her.","Antes, deja el dedo puesto en uno para oír cómo le llega."],firstC:["First, tap the headphones on one to hear how it reaches her.","Antes, toca los audífonos de uno para oír cómo le llega."],now:["Now tap the one you want to send.","Ahora toca el que quieras mandar."],one:["Just one. Tap the one you want to send before you back out.","Nada más uno. Manda el que quieras antes de que te arrepientas."],
 both:["That same night","Esa misma noche"],bothT:["Same roof. She brought the recording from nine nights ago. A radio station wants it whole. At midnight it gets to the part you missed: her grandmother Lala's kitchen, with nobody in it.","La misma azotea. Trajo la grabación de hace nueve noches. Una radio la quiere completa. A las doce sigue la parte que te perdiste: la cocina de Lala, su abuela, ya sin nadie."],bothB:["Go up","Subir"],
 tEcho:["Press and hold one of your lines to hear how it reaches her. Here it costs 1 minute.","Deja el dedo puesto en una de tus frases para oír cómo le llega. Aquí cuesta 1 minuto."],keys:["Shift + number: hear yourself, 1 min","Shift + número: oírte, 1 min"],touch:["Press and hold a line: hear yourself, 1 min","Deja el dedo puesto en una frase: oírte, 1 min"],
 to:["She'd hear: “#”","Oiría: «#»"],toW:["She'd hear you right","Le llegaría tal cual"],toG:["She'd hear what you mean: “#”","Oiría lo que quieres decir: «#»"],gotG:["She heard what you meant: “#”","Oyó lo que querías decir: «#»"],tapC:["Tap to close","Toca para cerrar"],she:["She heard: “#”","Oyó: «#»"],got:["She heard you right.","Le llegó tal cual."],meh:["She heard the words. Not what you meant.","Oyó las palabras. Lo que querías decir, no."],wait:["She waited for you to say something.","Esperó a que dijeras algo."],
 tMsgC:["New: Hear yourself. Tap the headphones on a message to hear how it reaches her. You can check one before you lose your nerve. Then tap the one you want to send.","Nuevo: Oírte. Toca los audífonos de un mensaje para oír cómo le llega. Te da para oír uno antes de que te arrepientas. Luego toca el que quieras mandar."],holdC:["Tap to hear it the way she did","Toca para oírla como ella"],tEchoC:["Tap the headphones on one of your lines to hear how it reaches her. Here it costs 1 minute.","Toca los audífonos de una de tus frases para oír cómo le llega. Aquí cuesta 1 minuto."],touchC:["Tap the headphones: hear yourself, 1 min","Toca los audífonos: oírte, 1 min"],
 none:["No time left to check. Just say it.","Ya no hay tiempo de oírla. Dila y ya."],
 mid:["It's midnight","Ya son las doce"],off:["It didn't land the way you said it.","No le llegó como lo dijiste."],in1:["That one got through.","Ésa sí llegó."],late:["You keep starting to talk. She's noticing.","Llevas rato a punto de hablar. Ya se dio cuenta."],
 photo:["Now you know why","Ya sabes por qué"],
 sit:["Your chair","Tu silla"],sitT:["For four minutes nobody up here says a word.","En los cuatro minutos nadie dice nada."],sitB:["Sit down","Sentarte"],four:["Shh. Don't move.","Shh. No te muevas."],
 m:[["A fridge.","Un refri."],["A clock. It runs a little slow.","Un reloj. Va un poquito atrasado."],["Somebody coughs. The ice guy.","Alguien tose. El señor del hielo."],["She looks at you. She doesn't say anything.","Te voltea a ver. No dice nada."]],door:["A door. That's you, leaving.","Una puerta. Eres tú, saliéndote."],door2:["A door. That's you, holding it shut.","Una puerta. Eres tú, deteniéndola."],cut:["There used to be a door here.","Aquí antes sonaba una puerta."],broke:["You moved.","Te moviste."],
 hour:["6:10 PM. Delivered.","6:10 PM. Entregado."],hour2:["7:40 PM. Still nothing.","7:40 PM. Todavía nada."],hour3:["9:55 PM","9:55 PM"],
 cree:["What you think she's telling you","Lo que crees que te está diciendo"],dijo:["What she said","Lo que sí dijo"],nada:["Nothing. Yet.","Nada. Todavía."],
 miedo:{leave:[["If I answer, you'll come.","Si te contesto, vienes."],["I already left.","Ya me fui."]],judge:[["I'm showing this to Teo. We're both laughing.","Se lo estoy enseñando a Teo. Nos estamos riendo."],["We printed it out.","Ya lo imprimimos."]],hide:[["First tell me where you were. All of it.","Primero dime dónde andabas. Todo."],["Still waiting for your list.","Sigo esperando tu lista."]],fix:[["Something happened. Why aren't you here yet?","Me pasó algo. ¿Por qué no has llegado?"],["I fixed it myself. Thanks.","Ya lo arreglé yo. Gracias."]]},
 mas:[["Did you get it?","¿Sí te llegó?"],["Never mind. It's not important.","Olvídalo. No es importante."]],masB:["Write: “#”","Escribirle: «#»"],
 abajo:["Put the phone face down","Poner el teléfono boca abajo"],abajo2:["Put it face down, like she does","Ponerlo boca abajo, como ella"],
 tEsp:["Or press and hold the pink message, to hear what she really said.","O deja el dedo puesto en el mensaje rosa, para oír qué dijo de veras."],tEspC:["Or tap the pink message, to hear what she really said.","O toca el mensaje rosa, para oír qué dijo de veras."],
 rec:["I was recording. I had my arm up.","Estaba grabando. Traía el brazo arriba."],dos:["You sent two. I liked the first one.","Me mandaste dos. Me gustó el primero."],tres:["Got all three. In the last one you can hear yourself falling down the stairs.","Me llegaron los tres. En el último ya se oye que te caíste por la escalera."],
 why:["How she hears you","Cómo te oye"],whyD:["Three memories bend what you say. You found # of 3.","Tres recuerdos tuercen lo que dices. Encontraste # de 3."],not:["Not yet","Todavía no"],fight:["The fight, from both sides","El pleito, desde los dos lados"]};
const last=()=>on()&&here().id==="c4_end",FOLD=["She keeps folding chairs.","Sigue doblando sillas."];
const MINE={closer:["",""],farther:["",""],left:["# minutes to the silence","Faltan # minutos para el silencio"],left1:["1 minute to the silence","Falta 1 minuto para el silencio"],here:["The silence","El silencio"],waits:["The tape waits","La cinta espera"],up:["Go up to the roof","Subir a la azotea"],
 cmp2:["What you said last, and what she heard","Lo último que dijiste, y lo que ella oyó"]};
const TAPE='<svg viewBox="0 0 34 20" aria-hidden="true"><path fill-rule="evenodd" d="M4 1h26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3zm6.500 5.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zm13 0a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM14.500 8.500h5v3h-5z"/></svg>';
const EARS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2.500" y="13" width="5" height="8" rx="2" fill="currentColor"/><rect x="16.500" y="13" width="5" height="8" rx="2" fill="currentColor"/></svg>';
let box,tray,pop,CAR,set=0,live=[],busy=null,drafting=null;
const q1=(t,z)=>[t[0].replace("#",z[0].replace(/\.$/,"")),t[1].replace("#",z[1].replace(/\.$/,""))];
const say=(el,t)=>{const f=()=>{el.textContent=T(t)};f();live=live.filter(x=>x.el!==el);live.push({el,f});return el};
const ms=x=>window.__fast?Math.min(x,15):x;

/* ---------- press and hold, the same gesture as hearing her right ---------- */
function holder(el,len,step,done,o){o=o||{};let t0=0,down=false,auto=false,fin=false,start=0,hb;
 const stop=()=>{down=auto=false;clearInterval(hb);S.muff(false);cls("c4h",0);step(0);o.off&&o.off()};
 const tick=()=>{if(fin||!(down||auto))return;const p=Math.min(1,(clk()-t0)/ms(len));step(p);if(p>=1){fin=true;clearInterval(hb);S.muff(false);cls("c4h",0);done();return}requestAnimationFrame(tick)};
 const go=()=>{if(fin||down||auto)return false;t0=clk();S.start();S.muff(true);S.beat();clearInterval(hb);hb=setInterval(()=>{if(!fz)S.beat()},640);cls("c4h",1);o.on&&o.on();return true};
 const d=e=>{if(e.button)return;start=performance.now();if(go()){down=true;tick()}},u=()=>{if(!down||fin)return;if(sv.calm){down=false;auto=true;return tick()}const quick=performance.now()-start<260;stop();quick&&o.tap&&o.tap()};
 const run1=()=>{if(go()){auto=true;tick()}};
 [el].concat(o.also||[]).forEach(x=>{x.addEventListener("pointerdown",d);x.addEventListener("contextmenu",e=>e.preventDefault())});el.addEventListener("contextmenu",e=>e.preventDefault());addEventListener("pointerup",u);addEventListener("pointercancel",u);addEventListener("blur",u);
 el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat){e.preventDefault();e.stopPropagation();run1()}});
 return{run:run1,off(){if(down||auto)stop();fin=true;clearInterval(hb);removeEventListener("pointerup",u);removeEventListener("pointercancel",u);removeEventListener("blur",u)}}}
/* one of your lines on a button. Tap: say it. Press and hold, or tap the headphones: hear it. A press that was a hearing never says the line, however long it lasts */
function line(b,o){let t0=0,at=0,np=false,pd=false,auto=false,sw=false,loud=false,hb;
 const end=()=>{pd=auto=false;clearInterval(hb);if(loud){loud=false;S.muff(false);cls("c4h",0)}if(busy===b)busy=null;b.style.setProperty("--p",0);o.prog(0)};
 const tick=()=>{if(!(pd||auto))return;const x=Math.min(1,(clk()-t0)/ms(1000));if(x>.24&&!loud){loud=true;S.muff(true);S.beat();clearInterval(hb);hb=setInterval(()=>{if(!fz)S.beat()},640);cls("c4h",1)}if(x>=1){sw=pd;end();o.done();return}if(x>.24){b.style.setProperty("--p",x);o.prog((x-.2)/.8)}requestAnimationFrame(tick)};
 const go=a=>{t0=clk();at=performance.now();pd=!a;auto=a;busy=b;S.start();o.start&&o.start();tick()};
 const hear=()=>{if(busy||P)return;if(o.known())return o.again&&o.again();if(!o.can())return o.no&&o.no();go(true)};
 const d=e=>{if(e.button||busy)return;sw=false;if(b.getBoundingClientRect().right-e.clientX<50){sw=true;hear()}else if(!sv.calm&&!o.known()){if(o.can())go(false);else{np=true;at=performance.now()}}};
 /* Safari drops the click when the words under the finger were redrawn, so a short press answers by itself */
 const u=e=>{if(np){if(performance.now()-at>=450){sw=true;o.no&&o.no()}np=false}if(pd){const long=performance.now()-at>=450;end();o.cancel&&o.cancel();if(long)sw=true;else if(e&&e.type==="pointerup"){const q=b.getBoundingClientRect();if(e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom){sw=true;setTimeout(()=>sw=false,400);if(!busy)o.tap({detail:1});return}}}if(sw)setTimeout(()=>sw=false,90)};
 b.addEventListener("pointerdown",d);b.addEventListener("contextmenu",e=>e.preventDefault());["pointerup","pointercancel","blur"].forEach(n=>addEventListener(n,u));
 b.onclick=e=>{if(sw){sw=false;return}if(!busy)o.tap(e)};
 return{run:hear,off(){if(pd||auto)end();["pointerup","pointercancel","blur"].forEach(n=>removeEventListener(n,u))}}}
/* the words you said turn, one by one, into the words she heard */
function morph(el,a,b,p){const A=T(a).split(" "),Z=T(b).split(" "),k=Math.round(p*Z.length),r=Math.round(p*A.length);if(el._k===k+"/"+r+L)return;el._k=k+"/"+r+L;el.textContent="";
 Z.slice(0,k).concat(A.slice(r)).forEach((w,i)=>{if(i)el.append(" ");el.append(mk("span",i<k?"z":"y",w))})}

/* ---------- the pages between scenes ---------- */
let full=0;const clean=()=>{live=[];box.style.setProperty("--p",0);box.className="";box.textContent=""};
function stage(img,x,y,z){full=1;if(N.c4&&!N.c4.side)cls("c4a",1);/* no clock until the ninth night */only("#hud");setPhase("c4");coach();cls("bent",0);cut();show(img);const st=$("#st");st.style.transition="none";cam(x,y,z);void st.offsetWidth;if(!still){st.style.transition="transform 14s linear";cam(x+.03,y,z*1.09)}clean();box.hidden=false;$("#nY").textContent=T(UI.you)}
const press=(b,early)=>new Promise(res=>{b.onclick=()=>{if(early&&early())return;S.tick();res()};if(!M.up)b.focus({preventScroll:true})});
async function page(r,img,cam0,k,t,b,c,o){stage(img,...cam0);box.className="c4page "+(c||"");const w=mk("div","in"),B1=mk("button","main"),H=mk("h2"),p1=mk("p"),cry=o&&o.cry?mk("p","cry"):null,t0=performance.now(),early=()=>!window.__fast&&performance.now()-t0<(cry?1000:450);/* a double tap never skips a page, and nobody answers Teo before he yells */p1.id="c4t";w.append(say(H,k),say(p1,t));if(cry){cry.id="c4y";w.append(say(cry,o.cry))}if(o&&o.mis){const m=mk("p","mis");m.append(say(mk("b"),X.misK),say(mk("i"),X.mis));w.append(m);S.tone(92,1.6,.07,"triangle",58)}[B1].forEach(x=>x.setAttribute("aria-describedby",cry?"c4t c4y":"c4t"));if(cry)B1.classList.add("lt");w.append(say(B1,b));let B2=null;if(o&&o.b2){w.append(say(B2=mk("button","sec"+(cry?" lt":"")),o.b2));B2.setAttribute("aria-describedby",cry?"c4t c4y":"c4t")}box.append(w);if(M.up&&o){H.tabIndex=-1;H.focus({preventScroll:true})}
 const hum=o&&o.hum?setInterval(()=>{if(r!==run)return clearInterval(hum);if(S.on&&S.c&&!P&&!document.hidden){S.tone(58,1.3,.05,"sine");S.tone(2100,.03,.02,"square")}},1100):0,yell=o&&o.cry?setTimeout(()=>{if(r===run&&S.on&&S.c&&!P){S.tone(190,.16,.09,"sawtooth",150);setTimeout(()=>S.on&&S.tone(230,.3,.09,"sawtooth",140),210)}},ms(1000)):0;
 const a=await Promise.race([press(B1,early).then(()=>1),B2?new Promise(f=>B2.onclick=()=>{if(early())return;S.tick();f(2)}):new Promise(()=>{})]);clearInterval(hum);clearTimeout(yell);return r===run&&a}
/* what you did that night, played: her last recording, Teo on the stairs, and the door. If you stay, you get up because you misread her lips, which is how this game works */
async function rose(r){const v=N.c4;let a=await page(r,"c4_cocina",[.44,.5,1.05],X.last,X.lastT,X.stay,"you",{cry:X.ice,b2:X.go,hum:1});if(!a)return false;
 if(a===1){v.sat=1;if(!await page(r,"c4_escalera",[.5,.3,1.02],X.again,X.againT,X.up,"you",{mis:1,hum:1}))return false}
 S.muff(true);if(S.on&&S.c)S.tone(88,.35,.2,"sine",46);a=await page(r,"c4_escalera",[.5,.3,1.5],X.yours,X.yoursT,X.yoursB,"you");S.muff(false);return a}
/* one of your lines, held until it turns into hers */
async function turn(r,i,n,o){const w=mk("div","in"),kk=mk("small","k"),ln=mk("p","ln"),ring=mk("button","ring"),tip=mk("p","tip"),dots=mk("div","dots"),nx=mk("button","main");
 clean();box.className="c4turn";for(let j=0;j<n;j++)dots.append(mk("i",j<=i?"on":""));say(kk,o.k||X.said);ln.classList.add("mine");say(ln,o.t);
 ring.innerHTML='<svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="f" cx="50" cy="50" r="46"/></svg>'+EARS;const th=o.near?(sv.calm?X.nearC:X.near):sv.calm?X.holdC:X.hold;live.push({el:ring,f:()=>ring.setAttribute("aria-label",T(th))});ring.setAttribute("aria-label",T(th));say(tip,th);w.append(dots,kk,ln,ring,tip);box.append(w);if(!M.up)ring.focus({preventScroll:true});
 const f=ring.querySelector(".f"),z=o.z||o.t;await new Promise(res=>holder(ring,1500,p=>{f.style.strokeDasharray=p*289+" 289";if(o.z)p?morph(ln,o.t,z,p):say(ln,o.t);box.style.setProperty("--p",p)},res,{tap:()=>{ring.classList.remove("no");void ring.offsetWidth;ring.classList.add("no");say(tip,X.keep)},on:()=>{if(!sv.calm)say(tip,X.keep)},also:[ln]}));
 if(r!==run)return false;ln.classList.remove("mine");box.classList.add("done",o.z?"bentz":"wholez");say(kk,o.z?(o.kz||X.heard):X.whole);say(ln,z);if(o.z){S.tone(92,1.6,.09,"triangle",58)}else S.good();
 ring.remove();tip.remove();const E1=o.q&&C().EAR[o.q];
 if(E1){C().meet(N,o.q);const ph=mk("figure","c4ph"),im=mk("img");im.src="img/"+E1.img+".jpg";im.alt="";ph.append(im,say(mk("figcaption"),E1.t));w.append(ph);S.tone(330,.6,.06,"triangle")/* the photo is enough; the rule waits in What you know, and one tap on the photo away */}else w.append(say(mk("p","rule"),o.d||(o.z?["…","…"]:X.wholeD)));if(!E1&&o.z&&!o.d)w.lastChild.remove();
 say(nx,X.next);w.append(nx);await wait(ms(E1?900:400));if(r!==run)return false;nx.classList.add("in2");await press(nx);return r===run}

async function side(r){const v=N.c4,keep=n=>{v.step=n;sv.cur=JSON.stringify(N);save()};keep(v.step||0);if(!v.step){
 full=0;only("#hud");setPhase("c4");clean();box.hidden=true;show("pierde");cam(0);const t=play("c4_leaves",{});if(!t)cut();setTimeout(()=>{if(r===run&&phase==="c4"&&shown==="pierde")aim(STAIRS)},t?950:0);box.hidden=false;box.className="c4low";const lw=say(mk("p"),v.said.filter(s=>!s.z).length>1?X.folds2:X.folds);box.append(lw);S.tone(120,1.6,.08,"triangle",70);await wait(t?5200:ms(2600));if(r!==run)return false;
 if(!await page(r,"c4_silla",[.51,.76,M.up?1.5:1.25],X.hers,N.c4.sat?X.hersW:X.hersT,X.hersB,"her"))return false;
 cls("c4her",1);const z0=v.said.filter(s=>s.z),z2=z0.filter(s=>!/silenc/.test(s.t[0])),z1=z2.length?z2:z0,L1=z1.length?z1:v.said.slice(0,1),n=L1.length+1;for(let i=0;i<L1.length;i++){stage(i%2?"audifonos":"c4_silla",i%2?.5:.51,i%2?.62:.8,i%2?1.2:1.6);const s=L1[i];if(!await turn(r,i,n,s))return false}
 stage("audifonos",.62,.62,1.35);if(!await turn(r,n-1,n,{near:1,k:X.tape,kz:X.tape,t:X.tapeQ,z:X.tapeA,d:X.tapeD}))return false;cls("c4her",0);keep(1)}
 if(v.step<2){
 /* nine days */
 stage("c4_ventana",.5,.5,1.05);box.className="c4days";const dn=mk("b"),dt=mk("p");box.append(dn,dt);for(let i=1;i<=9;i++){say(dn,[X.day[0].replace("#",i),X.day[1].replace("#",i)]);dn.classList.remove("b");void dn.offsetWidth;dn.classList.add("b");S.tone(i===9?300:220,.1,.05,"triangle");if(X.dias[i]){say(dt,X.dias[i]);dt.classList.remove("b");void dt.offsetWidth;dt.classList.add("b")}await wait(ms(X.dias[i]?2300:500));if(r!==run)return false}
 if(!await drafts(r))return false;keep(2)}
 if(!await page(r,"azotea",[.45,.55,1.1],X.both,X.bothT,X.bothB))return false;
 v.side=1;box.hidden=true;clean();$("#st").style.transition="";return true}

/* the ninth day: three drafts. Hearing them is free here, so the first try costs nothing */
async function drafts(r){clean();box.className="c4msg";const w=mk("div","in"),hd=say(mk("p","hd"),X.send),tip=say(mk("p","tip"),sv.calm?X.tMsgC:X.tMsg),ls=mk("div","ls");w.append(hd,ls,tip);box.append(w);let heard=0,nag=0;const L=[];
 const shake=t=>{say(tip,t);tip.classList.remove("no");void tip.offsetWidth;tip.classList.add("no")};
 C().nine(N);hud();const pick=await new Promise(res=>{C().MSG.forEach((m,i)=>{const b=mk("button","dr"),p=mk("span"),rc=mk("small");say(p,m.t);b.append(p,rc);b.insertAdjacentHTML("beforeend",EARS);ls.append(b);let mine=0;
  const h=line(b,{known:()=>mine,can:()=>!heard,no:()=>shake(X.one),again:()=>m.q&&polaroid(m.q,1),prog:x=>{if(m.z&&x>0)morph(p,m.t,m.z,x);else{p.textContent=T(m.t);p._k=""}},
   done(){heard=mine=1;ls.classList.add("used");b.classList.add("ok",m.z?"bentz":"wholez");say(rc,m.z?q1(X.to,m.z):m.g?q1(X.toG,m.g):X.toW);say(tip,X.now);m.z?S.tone(92,1,.07,"triangle",58):S.good();if(m.q&&C().meet(N,m.q)){trayUp();polaroid(m.q)}},
   tap(e){if(!heard&&!nag){nag=1;if(!e.detail)return h.run();return shake(sv.calm?X.firstC:X.first)}L.forEach(h=>h.off());drafting=null;res(i)}});L.push(h)});drafting=L});
 if(r!==run)return false;const m=C().message(N,pick);closePop();w.textContent="";const me=mk("div","bub me"),ps=say(mk("span"),m.t);me.append(ps);w.append(me);S.tone(520,.12,.05,"sine",760);await wait(ms(900));if(r!==run)return false;
 const xs=await espera(r,w);if(xs===false||r!==run)return false;
 const re=mk("div","bub"),rs=mk("span","","•••");re.append(mk("b","","Salomé"),rs);w.append(re);await wait(ms(1500));if(r!==run)return false;say(rs,X.rec);S.tone(392,.3,.06,"triangle");await wait(ms(2300));if(r!==run)return false;
 const more=async(t,ms1)=>{const b=mk("div","bub");b.append(say(mk("span"),t));w.append(b);S.tone(392,.3,.06,"triangle");await wait(ms(ms1));return r===run};
 if(xs&&!await more(xs>1?X.tres:X.dos,3000))return false;return more(m.a,4200)}
/* she takes hours. The game never makes you wait them: it shows you what you do with them. Writing again costs, and the one who answers for her meanwhile is your own fear */
async function espera(r,w){box.classList.add("esp");const v=N.c4,F=X.miedo[N.w[0]]||X.miedo.judge;let sent=0;const hr=say(mk("p","hr"),X.hour);w.append(hr);
 for(let k=0;k<2;k++){if(k){say(hr,X.hour2);S.tone(300,.1,.05,"triangle");await wait(ms(900));if(r!==run)return false}
  const re=mk("div","bub");re.append(mk("b","","Salomé"),mk("span","","•••"));await wait(ms(700));if(r!==run)return false;w.append(re);S.tone(520,.08,.03,"sine");await wait(ms(k?1500:2100));if(r!==run)return false;re.remove();await wait(ms(700));if(r!==run)return false;/* the dots came, and went */
  const c=mk("div","cree"),cs=say(mk("small"),X.cree),ct=mk("span"),op=mk("div","op"),tip=say(mk("p","tip"),sv.calm?X.tEspC:X.tEsp);say(ct,F[k]);c.tabIndex=0;c.setAttribute("role","button");c.append(cs,ct);w.append(c,op,tip);S.tone(92,1.4,.08,"triangle",58);box.scrollTop=box.scrollHeight;
  const pick=await new Promise(res=>{const h=holder(c,1500,p=>{c.style.setProperty("--p",p);if(p)morph(ct,F[k],X.nada,p);else say(ct,F[k])},()=>{say(ct,X.nada);say(cs,X.dijo);c.classList.add("si");S.good();res(3)},{tap(){c.classList.remove("no");void c.offsetWidth;c.classList.add("no")}});
   const add=(t,n)=>{const b=say(mk("button","q"),t);b.onclick=()=>{S.tick();h.off();res(n)};op.append(b)};add([X.masB[0].replace("#",X.mas[sent][0]),X.masB[1].replace("#",X.mas[sent][1])],1);add(N.mem===4?X.abajo2:X.abajo,2)});
  if(r!==run)return false;op.remove();tip.remove();if(pick===3)await wait(ms(1900));if(r!==run)return false;c.remove();
  if(pick===1){const t=X.mas[sent++],me=mk("div","bub me");me.append(say(mk("span"),t));w.insertBefore(me,hr);S.tone(520,.12,.05,"sine",760);N.o--;if(sent===2)v.hits.calm++;await wait(ms(1000))}
  else if(pick===2){S.tone(150,.09,.14,"square",80);box.classList.add("volteado");await wait(ms(1300));box.classList.remove("volteado")}
  if(r!==run)return false}
 if(!sent)N.o++;v.wait=sent;say(hr,X.hour3);hud();return sent}

/* ---------- her photos, in a corner once you find them ---------- */
function trayUp(){const v=N.c4;tray.textContent="";Object.entries(C().EAR).forEach(([q,e])=>{if(!v||!v.ph.includes(q))return;const b=mk("button","on"),i=mk("img");i.src="img/"+e.img+".jpg";i.alt="";b.append(i);b.setAttribute("aria-label",T(e.rule));b.onclick=()=>polaroid(q,1);tray.append(b)});tray.hidden=!tray.children.length||!(act2()||phase==="c4")}
let popT;function polaroid(q,stay){const e=C().EAR[q];pop.textContent="";const f=mk("figure","c4ph"),i=mk("img");i.src="img/"+e.img+".jpg";i.alt="";f.append(i,say(mk("figcaption"),e.t));pop.append(f);if(stay)pop.append(say(mk("p","rule"),e.rule));pop.append(say(mk("small","shut"),X.tapC));pop.hidden=false;S.tone(330,.6,.06,"triangle");clearInterval(popT);if(window.__fast)return closePop();if(phase==="ask")dark();const to=clk()+(stay?11000:9000);popT=setInterval(()=>{if(!fz&&clk()>=to)closePop()},200)}
const closePop=()=>{clearInterval(popT);if(pop&&!pop.hidden){pop.hidden=true;if(on()&&phase==="ask"&&!busy)fuse()}};

/* ---------- hear yourself, in the conversation ---------- */
const key=c=>here().id+"|"+c.t[0];
function mark(b,c){const rc=b.querySelector(".rc")||mk("small","rc"),w=C().lands(c);b.classList.add("ok",w==="whole"?"wholez":"bentz");rc.textContent=T(c.g?q1(X.toG,c.g):w==="whole"?X.toW:q1(X.to,c.z));if(!rc.parentNode)b.querySelector("span").append(rc)}
let hs=[];
function dress(){hs.forEach(h=>h.off());hs=[];if(!act2()||phase!=="ask")return;const v=N.c4;v.ec=v.ec||[];const bs=[...$("#opts").children];$("#opts").classList.add("c4o");$("#opts").classList.toggle("dry",N.min>=RIDE);
 cur.forEach((c,i)=>{const b=bs[i];if(!b||c.lock||c.e)return;const p=b.querySelector("span"),r=run,known=()=>v.ec.includes(key(c)),tap=b.onclick;b.insertAdjacentHTML("beforeend",EARS);b.setAttribute("aria-keyshortcuts",`${i+1} Shift+${i+1}`);if(known())mark(b,c);
  const h=line(b,{known,can:()=>phase==="ask"&&N.min<RIDE,no:()=>toast(X.none,1),again:()=>c.q&&polaroid(c.q,1),tap,start:dark,cancel(){if(phase==="ask"&&r===run)fuse()},prog:x=>{if(c.z&&x>0)morph(p,c.t,c.z,x);else if(p._k||x===0){const rc=p.querySelector(".rc");p.textContent=T(c.t);p._k="";if(rc)p.append(rc)}},
   done(){if(r!==run)return;v.ec.push(key(c));const late=C().echo(N);sv.tut.echo=(sv.tut.echo||0)+1;hit();mark(b,c);bs.forEach(x=>x.classList.toggle("last",x===b));C().lands(c)==="whole"?S.good():S.tone(92,1.2,.08,"triangle",58);coach();sv.cur=JSON.stringify(N);save();hintUp();$("#opts").classList.toggle("dry",N.min>=RIDE);if(c.q&&C().meet(N,c.q)){trayUp();polaroid(c.q)}else{if(late)toast(X.late,1);fuse()}}});h.i=i;hs.push(h)})}
function hintUp(){if(act2()&&phase==="ask"&&here().id!=="c4_end"&&N.min<RIDE)$("#hint").textContent=(sv.tut.echo||0)<1?T(M.up||M.side||matchMedia("(pointer:coarse)").matches?sv.calm?X.touchC:X.touch:X.keys):""}

/* ---------- four minutes. The last move is not making one ---------- */
async function four(r){const v=N.c4;tray.hidden=true;hs.forEach(h=>h.off());if(!await page(r,"c4_silla",[.51,.76,1.35],X.sit,X.sitT,X.sitB,"you"))return;S.tone(190,.09,.12,"square",90);setTimeout(()=>S.tone(120,.14,.1,"square",60),170);
 full=1;only();setPhase("c4");cls("c4q",1);/* the screen must not dim while you hold still */let wl=null,over=0;if(navigator.wakeLock)navigator.wakeLock.request("screen").then(w=>{over?w.release():wl=w}).catch(()=>{});clean();box.hidden=false;box.className="c4four";const st=$("#st"),see=(img,x,y,z)=>{show(img);st.style.transition="none";cam(x,y,z);void st.offsetWidth;if(!still){st.style.transition="transform 9s linear";cam(x,y,z*1.12)}};see("c4_silla",.51,.76,1.35);
 const p=say(mk("p"),X.four),d=mk("div","dots");for(let i=0;i<4;i++)d.append(mk("i"));box.append(p,d);let broke=false;const br=e=>{if(e.type==="keydown"&&(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!(e.key.length===1||/^(Enter|Arrow|Back|Del)/.test(e.key))))return;broke=true;skip&&skip()},vis=()=>freeze(document.hidden),tx=t=>{p.classList.remove("on");void p.offsetWidth;say(p,t);p.classList.add("on")};
 if(S.c&&S.on){S.bed.gain.setTargetAtTime(0,S.c.currentTime,.5);S.mu.gain.setTargetAtTime(0,S.c.currentTime,.3)}
 document.activeElement&&document.activeElement.blur();document.addEventListener("visibilitychange",vis);await wait(ms(2200));if(r===run){addEventListener("pointerdown",br);addEventListener("keydown",br)}
 const eye=[["c4_cocina",.5,.62,1.1],["c4_cocina",.51,.2,1.7],["audifonos",.6,.6,1.3],["base",.51,.42,1.1]];
 for(let i=0;i<4&&!broke&&r===run;i++){d.children[i].classList.add("on");see(...eye[i]);tx(X.m[i]);for(let k=0;k<5&&!broke&&r===run;k++){if(i===0&&k===2){tx(v.cut==="cut"?X.cut:N.k.includes("c4_side")?X.door2:X.door);if(v.cut!=="cut")see("c4_escalera",.49,.34,1.7);if(S.on&&v.cut!=="cut")S.tone(88,.35,.2,"sine",46)}if(i===2&&k===0&&S.on){S.tone(210,.09,.05,"sawtooth",120);setTimeout(()=>S.on&&S.tone(190,.11,.05,"sawtooth",105),260)}if(S.on&&S.c){S.tone(58,1.3,.05,"sine");if(i>0)S.tone(k%2?1900:2300,.03,.025,"square")}await wait(ms(1100))}}
 over=1;if(wl)wl.release().catch(()=>{});document.removeEventListener("visibilitychange",vis);freeze(0);removeEventListener("pointerdown",br);removeEventListener("keydown",br);if(S.c){S.bed.gain.setTargetAtTime(1,S.c.currentTime,1);S.mu.gain.setTargetAtTime(.5,S.c.currentTime,1)}cls("c4q",0);if(r!==run)return;
 if(broke){v.broke=1;tx(X.broke);S.tone(300,.18,.12,"triangle",160);await wait(ms(900));if(r!==run)return}box.hidden=true;clean();st.style.transition="";full=0;only("#hud","#talk");$("#talk").className="wait"}

function words(){
 for(const k in MINE){const d=Object.getOwnPropertyDescriptor(UI,k)||{value:""};if(d.get&&d.get.c4)continue;Object.defineProperty(UI,k,{configurable:true,enumerable:true,set(x){d.get=null;d.value=x},get:Object.assign(()=>CH.n!==4?(d.get?d.get():d.value):/^(left1?|here)$/.test(k)&&on()?!act2()?FOLD:last()?MINE.here:k==="here"?X.mid:MINE[k]:MINE[k],{c4:1})})}
}
function once(){words();if(set)return;set=1;
 [["polite","e_leaves"],["saved","e_leaves"],["small","e_leaves"],["later","e_leaves"],["laugh","r_laugh"],["chair","i_ease"],["rehearsed","i_closed"]].forEach(([k,c])=>{const t=typeof TAKES!=="undefined"&&TAKES[c];if(t&&!TAKES["c4_e_"+k])TAKES["c4_e_"+k]={f:t.f,d:t.d}});
 const wrap=(n,f)=>{const was=window[n];window[n]=function(...a){return CH.n===4&&N?f(was,...a):was(...a)}};
 wrap("bent",(was,n,b)=>was(n,b)&&!b.nb);
 wrap("beat",async was=>{const r=run,v=N.c4;if(!v)return was();if(N.i===0&&!v.open){sv.cur=JSON.stringify(N);save();hud();if(!await rose(r))return;v.open=1;box.hidden=true;clean();$("#st").style.transition=""}
  if(N.i>=3&&!v.side){if(!await side(r))return}{const d=C().scene(N);if(d){here().d=d;if(last())N.min=RIDE}}box.hidden=true;full=0;return was()});
 /* the minutes you spend take away your chances to hear, never a scene */
 wrap("next",(was,n,b)=>{n.min=Math.min(RIDE,n.min+1);n.i=Math.min(b.length-1,n.i+1);n.looks=0;return n.i});
 wrap("peek",(was,id)=>{const p=was(id),s=SPOTS[id];if(s&&s.c&&phase==="peek")cam(...s.c);return p});
 wrap("fit",was=>{const h=$("#hud");if(!full||h.hidden)return was();h.hidden=true;was();h.hidden=false});
 wrap("paint",(was,all)=>{was(all);dress();hintUp()});
 wrap("teach",was=>{was();if(N.i===3&&phase==="ask"&&!off()&&(sv.tut.echo||0)<1&&!N.c4.ec?.length&&!(M.up&&M.H<700))coach(sv.calm?X.tEchoC:X.tEcho)});
 wrap("effect",(was,c,b,q)=>{const quiet=c===b.s;if(!b.act)return quiet||c.z?[X.off,1]:[X.in1];if(quiet)return c.o>0?[X.got]:[X.wait,1];if(c.fun)return[q1(X.she,c.z)];if(c.z)return[q1(X.she,c.z),1];if(c.g)return[UI.to];/* she got it whole: her answer says so, no caption */return c.o>0?[X.got]:[X.meh,2]});
 wrap("finish",(was,k)=>{closePop();cls("c4a",0);cls("c4b",0);tray.hidden=true;return was(k)});
 addEventListener("keydown",e=>{if(!on()||P||e.metaKey||e.ctrlKey||e.altKey)return;const no=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(!pop.hidden){if(!/^(Shift|Tab)$/.test(e.key)){no();closePop()}return}
  if(busy&&(e.code==="Space"||e.key==="Enter"||/^[1-4qe]$/i.test(e.key)||e.shiftKey&&/^Digit/.test(e.code)))return no();
  if(drafting&&!box.hidden){const m=/^Digit([1-3])$/.exec(e.code);if(m){no();const b=box.querySelectorAll(".dr")[m[1]-1];e.shiftKey?drafting[m[1]-1].run():b.click()}return}
  if(!act2()||phase!=="ask"||!e.shiftKey)return;const m=/^Digit([1-4])$/.exec(e.code);if(!m)return;const h=hs.find(x=>x.i===m[1]-1);if(h){e.preventDefault();e.stopImmediatePropagation();h.run()}},true)}

(window.PROPS=window.PROPS||{})[4]={
 mount(n){once();if(!box){box=mk("section");box.id="c4";box.hidden=true;tray=mk("div");tray.id="c4tray";tray.hidden=true;pop=mk("div");pop.id="c4pop";pop.hidden=true;pop.onclick=closePop;box.addEventListener("keydown",e=>{if(e.code==="Space"&&e.target.closest("button"))e.stopPropagation()});G.append(box,tray,pop);CAR=$("#car").innerHTML}
  Object.values(C().EAR).forEach(e=>need(e.img));["c4_silla","c4_escalera","c4_ventana","c4_cocina","audifonos"].forEach(need);$("#car").innerHTML=TAPE;hs.forEach(h=>h.off());hs=[];(drafting||[]).forEach(h=>h.off());drafting=null;busy=null;closePop();clean();box.hidden=true;full=0;["c4h","c4q","c4her"].forEach(c=>cls(c,0));cls("c4a",n.i<3);cls("c4b",n.i>=3);warm(["c4_leaves","r_laugh","i_closed"])},
 beat(n){const a=!!here().act;cls("c4a",!a);cls("c4b",a);busy=null;closePop();trayUp()},
 before(){closePop();hs.forEach(h=>h.off());hs=[]},
 async chosen(n,c){const r=run,b=here();if(!b.act)return;const quiet=c===b.s;
  if(!c.e&&c.z&&!quiet){const y=$("#you"),z=mk("em","c4z",T(q1(X.she,c.z)));y.append(z);await wait(ms(650));if(r!==run)return;if(c.q&&C().meet(n,c.q)){trayUp();polaroid(c.q);while(!pop.hidden&&r===run)await wait(ms(250));if(r!==run)return}}
  if(b.id==="c4_end"&&c.e==="quiet")await four(r)},
 hud(){},
 lang(){live=live.filter(x=>x.el.isConnected);live.forEach(x=>x.f());if(N&&tray&&!tray.hidden)trayUp()},
 off(){if(!box)return;(drafting||[]).forEach(h=>h.off());drafting=null;freeze(0);full=0;box.hidden=true;clean();tray.hidden=true;closePop();["c4a","c4b","c4h","c4q","c4her"].forEach(c=>cls(c,0));hs.forEach(h=>h.off());hs=[];if(CAR)$("#car").innerHTML=CAR;$("#st").style.transition=""},
 end(at,n,k){this.off();const v=n.c4,s=mk("section"),g=mk("div","c4found"),f=mk("section"),c=mk("div","cmp hers2");
  f.append(mk("h3","",T(X.fight)));v.said.forEach(o=>{const d=mk("div",o.z?"":"c");d.append(mk("p","y",T(o.t)),mk("p",o.z?"zz":"z",o.z?T(o.z):T(X.got)));c.append(d)});f.append(c);at.before(f);
  s.append(mk("h3","",T(X.why)),mk("p","s",T([X.whyD[0].replace("#",v.ph.length),X.whyD[1].replace("#",v.ph.length)])));Object.entries(C().EAR).forEach(([q,e])=>{const got=v.ph.includes(q),d=mk("figure","c4ph"+(got?"":" no"));if(got){const i=mk("img");i.src="img/"+e.img+".jpg";i.alt="";d.append(i,mk("figcaption","",T(e.rule)))}else d.append(mk("i"),mk("figcaption","",T(X.not)));g.append(d)});s.append(g);at.before(s)}};
})();
