"use strict";
/* Between Two: the rooftop door. On the way down everyone leaves a mark on the inside of it. After each night it asks two
   things; you scratch one mark and then you see everybody else's. The orange mark is Salomé's, she's a character and she is not in the count.
   Totals come from voz.js. If they can't be read, the door says so: no number here is ever made up. Loaded before game.js, used by it. */
const voz=Voz({game:"between-two"});
/* q: the question. o: what you can mark. sal: which one Salomé marked. s: what she wrote next to it. me: what your own night says */
const DOOR={
1:[{id:"n1a",q:["Someone says something and you don't catch it. What do you do?","Alguien te dice algo y no lo oíste bien. ¿Qué haces?"],
  o:[["Ask again","Pregunto otra vez"],["Answer what I think I heard","Contesto a lo que creí oír"],["Say yes and smile","Digo que sí y sonrío"]],
  sal:2,s:["Last time I ended up looking after a parrot.","La última vez acabé cuidando un perico."],
  me(){const t=note(1);if(!t)return null;const l=t.log.filter(o=>!o.s),a=l.length,b=l.filter(o=>o.c).length;return!a?["Your night: you heard her right every time.","Tu noche: siempre la oíste bien."]:a===1?b?["Your night: you misheard her once, and found out what she said.","Tu noche: la oíste mal una vez y supiste qué dijo."]:["Your night: you misheard her once, and never found out what she said.","Tu noche: la oíste mal una vez y no supiste qué dijo."]:b?[`Your night: you misheard her ${a} times and found out what she said ${b===1?"once":b===a?"every time":b+" of those times"}.`,`Tu noche: la oíste mal ${a} veces y ${b===1?"una vez":b===a?"siempre":"en "+b} supiste qué dijo.`]:[`Your night: you misheard her ${a} times and never found out what she said.`,`Tu noche: la oíste mal ${a} veces y nunca supiste qué dijo.`]}},
 {id:"n1b",q:["Would you come back up to this roof?","¿Volverías a subir a esta azotea?"],
  o:[["Right now","Ahorita mismo"],["Some other night","Otra noche"],["No, once was enough","No, con una tuve"]],
  sal:1,s:["Depends who's up there.","Depende de quién esté arriba."]}],
2:[{id:"n2a",q:["“I'll call you tomorrow.” What does it mean?","«Te llamo mañana.» ¿Qué quiere decir?"],
  o:[["That I'll call tomorrow","Que te llamo mañana"],["That I'll call someday","Que te llamo algún día"],["That I want to leave","Que ya me quiero ir"]],
  sal:0,s:["I'm one of those. Don't laugh.","Soy de ésas. No se rían."],
  me(){const c=(sv.cy||{})[2],p=c&&Array.isArray(c.prom)?c.prom.filter(x=>x.due===2):[],a=p.length,b=p.filter(x=>x.kept===true).length;return!a?null:a===1?b?["Your night: one promise came due, and you kept it.","Tu noche: te cobraron una promesa y la cumpliste."]:["Your night: one promise came due, and you broke it.","Tu noche: te cobraron una promesa y no la cumpliste."]:[`Your night: ${a} promises came due and you kept ${b===a?"them all":b||"none"}.`,`Tu noche: te cobraron ${a} promesas y ${b===a?"las cumpliste todas":b?"cumpliste "+b:"no cumpliste ninguna"}.`]}},
 {id:"n2b",q:["How did it go with the promises?","¿Cómo te fue con las promesas?"],
  o:[["Easy","Fácil"],["I barely made it","Apenas la libré"],["I never knew what I'd promised","Ni supe qué había prometido"]],
  sal:1,s:["I promise too much as well.","Yo también prometo de más."]}],
3:[{id:"n3a",q:["You have to pass on an awkward message. How do you do it?","Te toca dar un recado incómodo. ¿Cómo lo das?"],
  o:[["Word for word","Tal cual"],["I tone it down","Le bajo dos rayitas"],["I forget it on purpose","Se me olvida a propósito"]],
  sal:2,s:["My mom still doesn't know about the couch.","Mi mamá todavía no sabe lo del sillón."]},
 {id:"n3b",q:["After that kitchen, what did you feel like doing?","Después de esa cocina, ¿qué te dieron ganas de hacer?"],
  o:[["Staying for dinner","Quedarme a cenar"],["Running","Salir corriendo"],["No idea, I got lost in the messages","Ni idea, me perdí con los recados"]],
  sal:1,s:["And they're my family.","Y eso que es mi familia."]}],
4:[{id:"n4a",q:["A long silence with someone you like is…","Un silencio largo con alguien que te gusta es…"],
  o:[["The best part","Lo mejor"],["Torture","Una tortura"],["When I take out my phone","Cuando saco el celular"]],
  sal:0,s:["If it's a good one, don't fix it.","Si es de los buenos, no lo arregles."]},
 {id:"n4b",q:["Tonight's silence felt…","El silencio de esta noche se te hizo…"],
  o:[["Short","Corto"],["Just right","Justo"],["Endless","Eterno"]],
  sal:0,s:["I'd have let it run another minute.","Yo lo habría dejado otro minuto."]}],
5:[{id:"n5a",q:["What deserves to be written in pen?","¿Qué merece escribirse con pluma?"],
  o:[["An apology","Un perdón"],["A date","Una fecha"],["Nothing, all in pencil","Nada, todo con lápiz"]],
  sal:2,s:["And I still bought a pen.","Y aun así compré pluma."]},
 {id:"n5b",q:["If there were five more nights, would you come?","Si hubiera otras cinco noches, ¿vendrías?"],
  o:[["I'm coming","Vengo"],["Only if things change","Sólo si algo cambia"],["This is my stop","Hasta aquí llego"]],
  sal:0,s:["I'll bring the pen.","Yo pongo la pluma."]}]};
const DT={door:["The rooftop door","La puerta de la azotea"],
 rule:["Everyone who goes down leaves a mark. Nobody keeps track of whose it is.","Cada quien que baja deja su raya. No se guarda de quién es."],
 how:["Drag across your answer to mark it. A tap works too.","Arrastra sobre tu respuesta para rayarla. También sirve un toque."],
 see:["Leave your mark on the door","Dejar tu raya en la puerta"],seen:["Look at the door","Ver la puerta"],
 skip:["Go down without marking","Bajar sin rayar"],more:["One more","Hay otra"],down:["Go down","Bajar"],back:["Back","Regresar"],prev:["Previous","Anterior"],nextQ:["Next","Siguiente"],
 you:["you","tú"],wait:["Looking at the other marks…","Viendo las otras rayas…"],
 first:["Nobody had marked this one. Yours is the first.","Nadie había rayado aquí. La tuya es la primera."],
 one:["1 other person has been here.","Ya pasó 1 persona más."],many:["# other people have been here.","Ya pasaron # personas más."],
 dark:["Your mark is on the door. You can't make out the others right now.","Tu raya ya está en la puerta. Ahorita no se alcanzan a ver las demás."],
 each:["Each mark stands for #.","Cada raya vale por #."],mark:["1 mark","1 raya"],marks:["# marks","# rayas"],
 most:["Most people marked the same one as you.","La mayoría rayó la misma que tú."],alone:["You're the only one who marked that.","Nadie más ha rayado ésa."],
 with1:["1 of them marked the same one as you.","1 de ellas rayó la misma que tú."],withN:["# of them marked the same one as you.","# de ellas rayaron la misma que tú."],of:["# of @","# de @"]};
const doorNights=()=>nightsDone().filter(n=>DOOR[n]);
const doorLeft=n=>(DOOR[n]||[]).filter(q=>voz.mine(q.id)==null);
let dr=null;/* {l: questions, i, go: what comes after, out: what the way out says} */
/* on the way to the next night. Only what you haven't marked yet; with nothing left, you just go down */
function toDoor(n,go,out){const l=doorLeft(n);if(!l.length)return go();openDoor(l,0,go,out)}
function openDoor(l,i,go,out,all){run++;S.start();cut();S.muff(false);dr={l,i,go,out,all};only("#door");setPhase("door");cls("bent",0);cls("back",0);{const my=dr;voz.load().then(y=>{if(y&&dr&&dr.l===my.l&&phase==="door"&&$("#door .show")&&!$("#door .dc1")){const p=$("#door").scrollTop,f=document.activeElement&&document.activeElement.className;doorPage();$("#door").scrollTop=p;const g=f&&$("#door button."+f.split(" ")[0]);if(g)g.focus({preventScroll:true})}})}S.tone(92,.5,.18,"square",58);setTimeout(()=>S.tone(61,.7,.16,"sine",44),120);
 const e=$("#door");e.textContent="";const g=mk("div","dbg");g.setAttribute("aria-hidden","true");g.append(mk("i"));e.append(g,mk("div","dq"));doorPage()}
/* hand-made tally marks in groups of five: no two alike, and the same line always gets the same ones. Your mark is the one you drew */
const DLINE="M8 2Q10 14 7 27",DSAL="M5 2Q8 13 6 27";
function tally(n,seed){let r=seed*9301+49297,out="";const j=a=>{r=(r*9301+49297)%233280;return(r/233280-.5)*a};
 for(let k=0;k<n;k+=5){const m=Math.min(5,n-k),w=m<5?3+m*5.6:30;let s="";for(let q=0;q<m;q++){const x=4+q*5.6,l=q<4?[x+j(1.8),2+j(3),x+j(2.6),26+j(3)]:[1+j(2),22+j(4),27+j(2),6+j(4)];s+=`<path pathLength="1" style="--k:${k+q}" d="M${l[0].toFixed(1)} ${l[1].toFixed(1)}Q${((l[0]+l[2])/2+j(2.6)).toFixed(1)} ${((l[1]+l[3])/2+j(2)).toFixed(1)} ${l[2].toFixed(1)} ${l[3].toFixed(1)}"/>`}
  out+=dsvg(s,w)}return out}
const dsvg=(s,w,c)=>`<svg class="${c||""}" viewBox="0 0 ${w.toFixed(1)} 28" style="--w:${(w/28).toFixed(3)}" aria-hidden="true">${s}</svg>`;
function myMark(id){const m=(sv.mk||{})[id];return m?dsvg(`<path pathLength="1" d="${m.d}"/>`,m.w,"m"):dsvg(`<path pathLength="1" d="${DLINE}"/>`,15,"m")}
/* what you drew, made small enough to stand next to the others */
function keepMark(id,pts){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,k=Math.min(24/Math.max(h,1),46/Math.max(w,1),1),st=Math.max(1,Math.ceil(pts.length/40)),f=v=>+v.toFixed(1),q=pts.filter((p,i)=>i%st===0||i===pts.length-1).map(p=>[f((p[0]-x0)*k+3),f((p[1]-y0)*k+(28-h*k)/2)]);sv.mk=sv.mk||{};sv.mk[id]={d:"M"+q.map(p=>p.join(" ")).join("L"),w:f(w*k+6)};save()}
function doorPage(){const b=$("#door .dq"),q=dr.l[dr.i],h=mk("h2","",T(q.q)),op=mk("div","dos"),ft=mk("div","df"),done=voz.mine(q.id)!=null;b.textContent="";h.tabIndex=-1;
 b.append(mk("p","dk",T(DT.door)+(dr.l.length>1?"  ·  "+T(DT.of).replace("#",dr.i+1).replace("@",dr.l.length):"")),h,op,ft);$("#door").scrollTop=0;
 if(done)doorShow(q,op,ft,1);
 else{q.o.forEach((o,i)=>op.append(doorOpt(q,o,i,op,ft)));ft.append(mk("p","dn",T(DT.how)),mk("p","dn",T(DT.rule)));if(dr.all)ft.append(doorNav());else ft.append(doorExit(T(DT.skip),"bk",()=>dr.go()));
  doorFree()}
 h.focus({preventScroll:true})}
/* with nothing to scroll you can draw in any direction; otherwise up and down moves the page and sideways draws */
const doorFree=()=>{const e=$("#door"),o=$("#door .dos");if(o)o.classList.toggle("free",e.scrollHeight<=e.clientHeight+4)};addEventListener("resize",doorFree);
/* one answer: tap it, press it with the keyboard, or draw your mark on it */
function doorOpt(q,o,i,op,ft){const x=mk("button","do"),my=dr;let pts=null,len=0,since=0,path=null;x.append(mk("span","dt",T(o)));
 const at=e=>{const r=x.getBoundingClientRect();return[Math.round(e.clientX-r.left),Math.round(e.clientY-r.top)]},drop=()=>{if(path)path.parentNode.remove();pts=path=null},
  go=async()=>{if(my!==dr||voz.mine(q.id)!=null)return;op.querySelectorAll("button").forEach(y=>{y.disabled=true;y.classList.toggle("no",y!==x)});
   const drawn=!!path;if(!drawn){scratch();x.insertAdjacentHTML("beforeend",`<span class="tl">${myMark(q.id)}</span>`)}thud();
   const nt=mk("p","dn",T(DT.wait));nt.setAttribute("role","status");ft.textContent="";ft.append(nt);const t0=performance.now();await voz.pick(q.id,i);
   await new Promise(r=>setTimeout(r,window.__fast?0:Math.max(0,900-(performance.now()-t0))));if(dr===my&&my.l[my.i]===q){doorShow(q,op,ft)}};
 x.onpointerdown=e=>{if(e.button||x.disabled)return;pts=[at(e)];len=since=0};
 x.onpointermove=e=>{if(!pts||x.disabled)return;const p=at(e),z=pts[pts.length-1],d=Math.hypot(p[0]-z[0],p[1]-z[1]);if(d<3)return;pts.push(p);len+=d;since+=d;
  if(len>10&&!path){try{x.setPointerCapture(e.pointerId)}catch(_){}x.insertAdjacentHTML("beforeend",'<svg class="live" aria-hidden="true"><path/></svg>');path=x.lastChild.firstChild;scratch()}if(since>70){since=0;scratch()}if(path)path.setAttribute("d","M"+pts.map(p=>p.join(" ")).join("L"))};
 x.onpointerup=()=>{if(!pts)return;if(len>24&&path){keepMark(q.id,pts);x.dataset.d=1;pts=null;go()}else drop()};
 x.onpointercancel=()=>{if(pts)drop()};x.onlostpointercapture=e=>{if(e.target===x&&pts)drop()};
 x.onclick=()=>{if(!x.dataset.d)go()};return x}
const doorPct=(n,t)=>{const v=n/t*100;return(n&&v<1?"<1":n<t&&v>99?">99":Math.round(v))+"%"};
const doorExit=(t,c,f)=>{const x=mk("button",c,t);x.onclick=f;return x};
const thud=()=>{const g=$("#door .dbg");if(still||!g)return;g.classList.remove("hit");void g.offsetWidth;g.classList.add("hit");if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}};
function scratch(){if(!S.on||!S.c)return;try{const c=S.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime;s.buffer=S.nb;b.type="bandpass";b.Q.value=2.2;b.frequency.setValueAtTime(5200,n);b.frequency.exponentialRampToValueAtTime(1900,n+.2);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(3.2,n+.03);g.gain.linearRampToValueAtTime(0,n+.24);s.connect(b).connect(g).connect(S.m);s.start(n,Math.random()*2);s.stop(n+.26)}catch(e){}}
function doorShow(q,op,ft,seen){const c=voz.count(q.id,q.o.length),me=voz.mine(q.id),k=voz.marks(Math.max(...c.n),innerWidth<700?30:55),pct=c.live&&c.total>=20,num=n=>n.toLocaleString(L?"es-MX":"en-US");op.textContent="";op.className="dos show"+(seen||still?" now":"");
 q.o.forEach((o,i)=>{const n=c.n[i],x=mk("div","do"+(i===me?" me":"")),t=mk("div","dt",T(o)),z=mk("div","tl"),rest=k.each>1?Math.round(n/k.each):n-(i===me?1:0);if(i===me)t.append(mk("small","",T(DT.you)));
  z.innerHTML=(i===me?myMark(q.id):"")+tally(Math.max(0,rest),i+3+q.id.charCodeAt(1)*7)+(i===q.sal?dsvg(`<path pathLength="1" d="${DSAL}"/>`,12,"s"):"");x.append(t,z);
  if(c.live)x.append(mk("b","dc1",pct?doorPct(n,c.total):n===1?T(DT.mark):T(DT.marks).replace("#",num(n))));if(i===q.sal)x.append(mk("p","sl",T(q.s)));op.append(x)});
 if(!seen&&c.live&&c.others)for(let i=0;i<Math.min(7,c.others);i++)setTimeout(()=>{if(phase==="door")scratch()},260+i*110);
 ft.textContent="";const mm=q.me&&q.me();if(mm)ft.append(mk("p","mm",T(mm)));
 const same=c.n[me]-1,say=[T(!c.live?DT.dark:!c.others?DT.first:c.others===1?DT.one:DT.many).replace("#",num(c.others))];
 if(c.live&&c.others>1)say.push(T(!same?DT.alone:same*2>c.others?DT.most:same===1?DT.with1:DT.withN).replace("#",num(same)));if(c.live&&k.each>1)say.push(T(DT.each).replace("#",num(k.each)));
 const nt=mk("p","dn",say.join(" "));nt.setAttribute("role","status");ft.append(nt);
 const a=doorNav();ft.append(a);if(!seen)a.firstChild.focus({preventScroll:true})}
function doorNav(){const last=dr.i===dr.l.length-1,a=mk("div","acts"),to=d=>()=>{dr={...dr,i:dr.i+d};doorPage()};a.append(doorExit(last?T(dr.out||DT.down):T(dr.all?DT.nextQ:DT.more),"main",last?()=>dr.go():to(1)));if(dr.all&&dr.i)a.append(doorExit(T(DT.prev),"sec",to(-1)));if(dr.all&&!last)a.append(doorExit(T(DT.back),"sec",()=>dr.go()));return a}
/* the whole door, from the menu: every question from the nights you've finished */
function wholeDoor(){const l=doorNights().flatMap(n=>DOOR[n]),i=l.findIndex(q=>voz.mine(q.id)==null);openDoor(l,Math.max(0,i),()=>{dr=null;menu()},DT.back,true)}
/* what the end of a night shows: the first question you haven't marked, already on the door */
function doorCard(n,out,go){const l=doorLeft(n),s=mk("section","dc"),b=mk("button","sec",T(l.length?DT.see:DT.seen));s.append(mk("h3","",T(DT.door)),mk("p","dcq",T((l[0]||DOOR[n][0]).q)),b);b.onclick=()=>l.length?openDoor(l,0,go,out):openDoor(DOOR[n],0,go,out,true);return s}
