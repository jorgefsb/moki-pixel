"use strict";
/* What costs most: the stuck phrase, the joke that bounces, the sorry that has to wait, and the other corner of the paper.
   Loads after game.js and wraps a few of its functions. Nothing here adds a scene: it changes what your own words do. */
(()=>{
const X={
 /* the stuck phrase */
 out:["What comes out","Lo que te sale"],yours:["What you mean","Lo que quieres decir"],
 tip:["That's not what you meant. Keep your finger on it to say it straight.","Eso no era. Deja el dedo puesto para decirlo derecho."],tipK:["That's not what you meant. Press and hold it to say it straight.","Eso no era. Mantén presionado para decirlo derecho."],tipC:["That's not what you meant. Tap it to say it straight.","Eso no era. Toca para decirlo derecho."],
 keep:["Don't let go.","No sueltes."],go:["It got stuck. Keep going.","Se te atoró. Síguele."],last:["Say it.","Dilo."],
 face:["That's not what your face says. Tell me, or don't.","Eso no dice tu cara. Dímelo o no me lo digas."],
 /* closed */
 away:["She answers, but only to be polite.","Te contesta nada más por contestar."],not:["Don't make me laugh yet.","No me hagas reír todavía."],stay:["You can stay. Just don't talk for a second.","Quédate. Nada más no hables tantito."],
 tSay:["You hurt her, and she closed up. A joke won't open her. Neither will a sorry that comes too fast.","Algo le dolió y se cerró. Un chiste no la abre. Un perdón muy rápido, tampoco."],soon:["Too soon. First stay with her a moment without saying anything.","Muy pronto. Primero quédate un momento sin decir nada."],open:["Her shoulders come down.","Ya bajó los hombros."],
 /* the corner */
 wind:["She has a finger on one corner. The other one is getting away.","Ella tiene un dedo en una esquina. La otra se está volando."],hold:["Hold the other corner","Detén la otra esquina"],holdC:["Tap the other corner to hold it","Toca la otra esquina para detenerla"],her:["her","ella"],you:["you","tú"],
 line:["There. Don't let go.","Ahí. No la sueltes."],line2:["She doesn't move hers.","Ella no quita el suyo."],can:["I've got it.","Yo puedo."],can2:["She moves your finger and holds it down by herself.","Te quita el dedo y lo detiene ella sola."],fly:["There goes our year. …Got it.","Ahí va nuestro año. …Ya lo agarré."],fly2:["She catches it against the wall, laughing a little.","Lo alcanza contra la barda, medio riéndose."]};
const SORRY={t:["That came out wrong, back there.","Lo de hace rato me salió mal."],sorry:1};
/* what comes out instead, by the fear behind it. [English, Spanish] */
const OUT={
 give:{leave:["Nothing. What time does your ride get here?","Nada. ¿A qué hora llega tu carro?"],fix:["Nothing. Want me to check that cable?","Nada. ¿Te reviso ese cable?"],judge:["Nothing. Something stupid.","Nada. Una tontería."],hide:["Nothing. Nice view, though.","Nada. Qué bonita vista."]},
 c4_turn:{leave:["It's fine. Everybody leaves early.","No pasa nada. Todo mundo se va antes."],fix:["It's fine. Did they pick up the chairs?","No pasa nada. ¿Sí recogieron las sillas?"],judge:["It's fine. I'm overreacting.","No pasa nada. Ya estoy exagerando."],hide:["It's fine. I'm just tired.","No pasa nada. Traigo sueño."]},
 c5_read:{leave:["Go, if you want.","Si quieres, vete."],fix:["I'll figure something out.","Yo veo cómo le hago."],judge:["Do whatever you want.","Haz lo que quieras."],hide:["Whatever you decide is fine.","Lo que decidas está bien."]}};
const LET={give:{a:["Mm.","Mm."],f:"tel"},c4_turn:{a:["…Fine.","…Bueno."],f:"tel",o:-1}};
const ms=x=>window.__fast?Math.min(x,15):x,touch=()=>M.up||matchMedia("(pointer:coarse)").matches;
const wrap=(n,f)=>{const was=window[n];window[n]=function(...a){return f(was,...a)}};
let relabel=null;/* what to write again if the language changes with one of these on screen */

/* press and hold. Letting go is part of the story, so it is told apart from a tap and from a finger the phone took away */
function hold(el,len,o){let t0=0,at=0,on=false,auto=false,fin=false,hb;
 const quiet=()=>{on=auto=false;clearInterval(hb);S.muff(false);o.step(0)};
 const tick=()=>{if(fin||!(on||auto))return;const p=Math.min(1,(clk()-t0)/ms(len));o.step(p);if(p>=1){end();o.done();return}requestAnimationFrame(tick)};
 const go=a=>{if(fin||on||auto||P)return;t0=clk();at=performance.now();on=!a;auto=!!a;S.start();S.muff(true);S.beat();clearInterval(hb);hb=setInterval(()=>{if(!fz)S.beat()},640);o.on&&o.on();tick()};
 const d=e=>{if(e.button)return;if(el.setPointerCapture)try{el.setPointerCapture(e.pointerId)}catch(x){}go()},u=e=>{if(!on||fin)return;if(sv.calm){on=false;auto=true;return tick()}const quick=performance.now()-at<260;quiet();if(e.type!=="pointerup"||quick)o.tap&&o.tap();else o.loose()},no=e=>e.preventDefault(),k=e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat){e.preventDefault();e.stopPropagation();go(1)}},EV=["pointerup","pointercancel","blur"];
 function end(){if(fin)return;fin=true;quiet();EV.forEach(n=>removeEventListener(n,u));el.removeEventListener("pointerdown",d);el.removeEventListener("keydown",k)}
 el.addEventListener("pointerdown",d);el.addEventListener("contextmenu",no);el.addEventListener("keydown",k);EV.forEach(n=>addEventListener(n,u));return{end}}
/* the words you meant push out, one by one, the words that came out */
function morph(el,a,b,p){const A=T(a).split(" "),Z=T(b).split(" "),k=Math.round(p*Z.length),r=Math.round(p*A.length),id=k+"/"+r+L;if(el._k===id)return;el._k=id;el.textContent="";Z.slice(0,k).concat(A.slice(r)).forEach((w,i)=>{if(i)el.append(" ");el.append(mk("span",i<k?"d":"m",w))})}

/* ---------- the stuck phrase: three times in five nights, always the one that matters most ---------- */
const stuck=c=>N&&(CH.n===1&&c.mem!=null&&!N.kn1||CH.n===4&&c.k==="c4_name"||CH.n===5&&B().id==="c5_read"&&c.dir==="stay");
const fear=c=>c.mem!=null?BOOK[c.mem].o[N.picks[c.mem]].w:N.w[0]||"judge";
function knot(c){return new Promise(res=>{const r=run,b=B(),out=OUT[b.id][fear(c)],sure=CH.n===5&&N.kn5,op=$("#opts");dark();coach();setPhase("knot");G.classList.add("nudo");$("#toast").className="";S.tick();
 op.textContent="";op.className="atora";const x=mk("button","nd"),s=mk("small"),p=mk("span");x.append(s,p);op.append(x);let loose=0,note=null;
 relabel=()=>{s.textContent=T(X.out);p._k="";morph(p,out,c.t,0);$("#hint").textContent=T(note||(sv.calm?X.tipC:touch()?X.tip:X.tipK));lift()};relabel();S.tone(92,1.2,.07,"triangle",58);
 const quit=v=>{h.end();relabel=null;G.classList.remove("nudo");x.classList.add(v?"derecho":"chueco");setTimeout(()=>res(r===run?v:null),window.__fast?5:v?500:350)};
 const h=hold(x,2300,{on(){x.classList.add("on");$("#hint").textContent=T(X.keep)},step(q){x.style.setProperty("--p",q);morph(p,out,c.t,q);s.textContent=T(q>.5?X.yours:X.out);if(!q)x.classList.remove("on")},
  tap(){note=null;relabel();x.classList.remove("no");void x.offsetWidth;x.classList.add("no")},
  loose(){loose++;if(loose<2||sure){note=loose>1?X.last:X.go;relabel();S.tone(120,.5,.06,"triangle",80);return}quit(0)},
  done(){morph(p,out,c.t,1);S.good();if(navigator.vibrate&&!still)try{navigator.vibrate(22)}catch(e){}quit(1)}});
 if(!matchMedia("(pointer:coarse)").matches)x.focus({preventScroll:true})})}
/* on the last night she doesn't take the bent one for an answer: she asks again, once */
async function again(c){const r=run,b=B();setPhase("answer");N.kn5=1;$("#talk").className="wait";$("#hint").textContent="";$("#det").className="out";$("#line").className="out";const y=$("#you");y.textContent="";const o=OUT[b.id][fear(c)];y.append(mk("small","",T(UI.you)+": "),T(o));N.talk.push({b:o},{a:X.face,h:0});await wait(700);if(r!==run)return;
 $("#opts").textContent="";if(!await tell(X.face,r))return;await wait(1500);if(r!==run)return;y.textContent="";sv.cur=JSON.stringify(N);save();setPhase("ask");paint(1);$("#talk").className="";fuse()}
/* she says a line that has no film */
async function tell(t,r){idle();const l=$("#line");kar(l,T(t));lift();const t0=clk(),d=window.__fast?10:300+T(t).split(" ").length*170;let f=false;skip=()=>f=true;await follow(null,()=>{if(r!==run||f)return false;const p=(clk()-t0)/d;lit(l,p);return p<1});if(r!==run)return false;lit(l,1);return true}

/* ---------- closed: she got hurt tonight and nobody has mended it ---------- */
const keepB=b=>b.keep||b.s&&b.s.e||b.who||b.id==="c5_read";
const closed=()=>!!N&&CH.n!==4&&N.h>0&&(N.o<3||N.cq||((N.path[N.path.length-1]||{}).h||0)>0)&&!N.cd&&!(N.first&&N.i<3)&&!keepB(B());
/* the first night already has its own way back from the worst mistake, so the sorry steps aside for it */
const canSorry=a=>closed()&&!off()&&a.length<4&&!(N.cs&&!N.cq)&&N.co!==N.i&&!(CH.n===1&&N.x&&(B().rep||B().id==="loss"));
wrap("mix",(was,a,b)=>{const r=was(a,b);return b===B()&&canSorry(r)?r.concat(SORRY):r});
wrap("tagline",(was,b,o,w)=>{if(closed()&&!o&&N.rz&&N.rz.i===N.i){const z=N.rz;N.rz=null;was(b,o,w);N.rz=z}else was(b,o,w);if(closed()&&!o){const s=$("#det").querySelector("span:not(.rp)");if(s)s.append(" ",mk("em","cer",T(X.away)))}});
wrap("teach",was=>{was();if(closed()&&!off()&&!sv.tut.cl&&phase==="ask"){sv.tut.cl=1;coach(X.tSay)}});
/* the sorry does not use up the moment: her question is still there when you are done */
async function sorry(){const r=run,late=!!N.cq,a=late?["It did. …Okay. Go on.","Sí. …Bueno. Síguele."]:["That was fast.","Qué rápido."];dark();coach();setPhase("answer");$("#toast").className="";S.tick();const c0=near(N);$("#talk").className="wait";$("#hint").textContent="";$("#det").className="out";$("#line").className="out";const y=$("#you");y.textContent="";y.append(mk("small","",T(UI.you)+": "),T(SORRY.t));N.talk.push({b:SORRY.t},{a,h:0});
 N.cs=(N.cs||0)+1;N.co=N.i;if(late){N.h=Math.max(0,N.h-1);N.o++;N.cd=1}N.cq=0;await wait(700);if(r!==run)return;$("#opts").textContent="";cls("bent",0);if(late)await wait(500);if(!await tell(a,r))return;late?S.good():S.tone(165,.7,.08,"sine",110);hud();if(near(N)>c0){const q=$("#near");q.classList.remove("bump","bumpx");void q.offsetWidth;q.classList.add("bump")}toast(late?X.open:X.soon,late?0:2);await wait(late?2300:2500);if(r!==run)return;
 y.textContent="";sv.cur=JSON.stringify(N);save();setPhase("ask");idle();paint(1);$("#talk").className="";fuse();teach()}
/* staying quiet about something you know you misheard is not listening: she can tell */
const PINK=["(She waits. You didn't catch it, and it shows.)","(Espera. No la oíste, y se te nota.)"];
const missed=(c,quiet)=>(quiet||c===B().s)&&off()&&!c.e&&CH.n!==4&&!(N.first&&N.i<3);
/* while she is closed, a joke doesn't count and the quiet does */
function through(c,quiet){if(missed(c,quiet)){const s=B().s;return{...s,a:PINK,o:0,l:0,r:0,k:null,v:0,f:"base",was:s}}if(!closed()||off()||c.lock||c.e||c.line||c.dir||c.verb||c.pen)return c;const b=B();
 if(quiet||c===b.s){const first=!N.cq&&!N.cs1;N.cq=1;N.cs1=1;sv.tut.quiet=1;const s=b.s;return s.l||s.r||s.k||s.o>0||!first?s:{...s,a:X.stay,o:0,f:"base",was:s}}
 if(c.f!=="risa"||!(c.o>0))return c;const t=c.a;return{...c,o:0,f:"seria",a:c.l||c.r||c.k?[X.not[0]+" "+t[0],X.not[1]+" "+t[1]]:X.not}}

/* ---------- every reply goes through here ---------- */
wrap("choose",async(was,c,quiet)=>{if(phase!=="ask")return;if(c.sorry)return sorry();
 if(stuck(c)&&!c.lock){const r=run,v=await knot(c);if(v==null||r!==run)return;if(!v){if(CH.n===5)return again(c);const b=B(),l=LET[b.id];phase="ask";if(CH.n===1)N.kn1=1;return was({t:OUT[b.id][fear(c)],...l},false)}phase="ask";return was(c,quiet)}
 const d=through(c,quiet);return was(d,quiet||d.was===B().s&&!!d.was)});
window.Atora={closed,through,canSorry,SORRY};/* the test players read the same rules */
wrap("lang",was=>{was();if(relabel)relabel()});
wrap("menu",was=>{relabel=null;G.classList.remove("nudo");esq&&(esq.hidden=true);return was()});

/* ---------- the other corner of the paper, before you read it to her ---------- */
let esq=null;
function corner(){return new Promise(async res=>{const r=run;N.corner=1;only("#hud","#talk");$("#talk").className="wait";$("#line").textContent="";$("#you").textContent="";$("#det").textContent="";setPhase("esq");coach();cut();show("manos");cam(0);hud();
 if(!esq){esq=mk("section");esq.id="esq";G.append(esq)}esq.textContent="";esq.hidden=false;esq.className="";const w=mk("p","w"),me=mk("button","yo"),he=mk("i","ella"),hi=mk("p","h");esq.append(w,he,me,hi);const pap=$("#pap");Papel.show(true);Papel.grow(true);pap.classList.add("viento");
 let say=X.wind,tip=sv.calm?X.holdC:X.hold;relabel=()=>{w.textContent=T(say);hi.textContent=tip?T(tip):"";he.textContent=T(X.her);me.textContent=T(X.you);me.setAttribute("aria-label",T(X.hold))};relabel();
 const put=()=>{const q=$("#pap .pp-in").getBoundingClientRect(),g=G.getBoundingClientRect();he.style.left=q.left-g.left+q.width*.07+"px";he.style.top=me.style.top=q.bottom-g.top-q.height*.05+"px";me.style.left=q.left-g.left+q.width*.93+"px";w.style.bottom=g.bottom-q.top+14+"px";hi.style.top=q.bottom-g.top+34+"px"};await wait(480);if(r!==run)return res(false);put();esq.classList.add("in");const on=()=>put();addEventListener("resize",on);
 const rows=()=>[...document.querySelectorAll("#pap .pp-row")].slice(0,N.paper.length),rust=setInterval(()=>{if(S.on&&S.c&&!fz&&!pap.classList.contains("quieto"))S.tone(2600,.06,.012,"sawtooth",1500)},420);
 const out=async(t,t2,o)=>{h.end();clearInterval(rust);tip=null;say=t;relabel();esq.classList.add("ya");if(o){N.o++;hud();S.good()}N.talk.push({a:t,h:0},{n:t2});await wait(1900);if(r!==run)return fin(false);say=t2;relabel();esq.classList.add("det2");await wait(2100);fin(r===run)};
 const fin=v=>{clearInterval(rust);removeEventListener("resize",on);relabel=null;esq.hidden=true;pap.classList.remove("viento","quieto");rows().forEach(x=>x.classList.remove("lz"));Papel.grow(false);sv.cur=JSON.stringify(N);save();setTimeout(()=>res(v),ms(380))};
 const h=hold(me,4600,{on(){pap.classList.add("quieto");me.classList.add("on")},step(p){me.style.setProperty("--p",p);const q=rows();q.forEach((x,i)=>x.classList.toggle("lz",p>(i+.35)/(q.length+.35)));if(!p){pap.classList.remove("quieto");me.classList.remove("on")}},
  tap(){me.classList.remove("no");void me.offsetWidth;me.classList.add("no");tip=sv.calm?X.holdC:X.hold;relabel()},
  loose(){S.tone(900,.4,.05,"sawtooth",300);pap.classList.add("sevuela");setTimeout(()=>pap.classList.remove("sevuela"),900);out(X.fly,X.fly2,0)},
  done(){pap.classList.add("quieto");N.o>=3&&N.h<=1?out(X.line,X.line2,1):out(X.can,X.can2,0)}});
 if(!matchMedia("(pointer:coarse)").matches)me.focus({preventScroll:true})})}
wrap("beat",async was=>{const r=run;if(N&&CH.n===5&&B().id==="c5_read"&&N.paper.length&&!N.corner&&!N.gone){sv.cur=JSON.stringify(N);save();if(!await corner()||r!==run)return}return was()});
})();
