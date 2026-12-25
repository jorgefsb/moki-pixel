"use strict";
/* Chapter 3, the kitchen: "Ask others" on screen. Loads after cap/3.js and cap/props.js; everything it changes is only on while CH.n is 3.
   Your line -> the kitchen, three people -> one of them says two things -> you keep one, the other falls -> back to the conversation, with a new reply. */
(()=>{
const C=()=>window.CAPS[3],on=()=>CH.n===3&&!!N,here=()=>BEATS[N.i],inside=()=>on()&&!!here().who;
const X={ask:["Ask others, 1 min","Preguntar a otros, 1 min"],askS:["Ask, 1 min","Preguntar, 1 min"],warn:["Salomé is going to hear this one.","Ésta la va a oír Salomé."],goal:["Find out what Salomé needs","Averigua qué necesita Salomé"],who:["Who do you ask?","¿A quién le preguntas?"],back:["Never mind","Mejor no"],
 keep:["Keep one. One was seen, the other is a guess.","Quédate con una. Una la vio, la otra se la imagina."],saw:["Saw it","Lo vio"],think:["Just a guess","Se lo imagina"],
 tAsk:["New: “Ask others”. Ask at least one person tonight: they saw something you didn't. It costs 1 minute.","Nuevo: «Preguntar a otros». Hoy pregúntale por lo menos a una persona: vio algo que tú no. Cuesta 1 minuto."],
 tKeep:["What they saw helps you ask her something. What they imagine makes you tell her who she is.","Lo que vieron te sirve para preguntarle algo. Lo que se imaginan te hace decirle quién es."],
 got:["You have a new question for Salomé. You'll see tonight if it was true.","Tienes algo nuevo que decirle a Salomé. Al final de la noche ves si era cierto."],
 late:["Salomé can hear you asking about her.","Salomé te oye preguntar por ella."],heard:["Salomé heard you. She closed the patio door.","Salomé te oyó. Cerró la puerta del patio."],
 told:["What they told you","Lo que te contaron"],left:["said something else, too. You didn't keep it.","te dijo otra cosa. Ésa no te la quedaste."],
 listen:["Listen again","Volver a oír"],listenD:["Under the rain, very low: a spoon against a pot.","Debajo de la lluvia, muy quedito: una cuchara contra una olla."]};
/* the words that change because tonight not everyone who talks is Salomé */
const MINE={here:["Dinner's on the table","Ya está servida la cena"],look:()=>M.w<361?["Look","Mirar"]:["Look around","Ver alrededor"],hold:["Hold to hear, 1 min","Sostén para oír, 1 min"],hold0:["Hold to hear","Sostén para oír"],bad1:["That showed. Let go when they finish.","Se notó. Suelta cuando acaben."],bad2:["One more like that and they'll stop waiting for you.","Otra así y dejan de esperarte."],bad3:["That's three. They stop waiting for you.","Van tres. Dejan de esperarte."],short:["Don't let go. Hear the whole sentence.","No sueltes. Oye la frase completa."],goneW:["Three times you let go before they finished, or stared too long. After the third they stopped waiting for you.","Tres veces soltaste antes de que acabaran o te quedaste viendo de más. A la tercera dejaron de esperarte."],tCost:["Hearing it right takes 1 minute. Let go right at the end and you get it back.","Oír bien cuesta 1 minuto. Si sueltas justo al final, te lo regresa."],heard:["What you think you heard","Lo que creíste oír"],said:["What was said","Lo que sí dijo"],
 lock:["Hear it right to unlock this","Se abre si oyes bien"],lockT:["You heard it wrong. Press and hold on the face first.","Oíste mal. Primero deja el dedo en la cara."],
 same:["You heard it right the first time.","Habías oído bien."],lockTC:["You heard it wrong. Tap the face first.","Oíste mal. Primero toca la cara."],relC:["That's what was said.","Eso fue lo que dijo."],keepC:["Wait for the end of the sentence","Espera a que acabe la frase"],back:["Back","Volver"],goalS:["Before dinner","Antes de la cena"],
 tHold:["You may have misheard. Keep your finger on the face to hear what was really said. Let go as soon as they finish.","Quizá oíste mal. Deja el dedo en la cara para oír lo que sí se dijo. Suelta en cuanto termine."],
 tHoldK:["You may have misheard. Press and hold the face or the space bar to hear what was really said. Let go as soon as they finish.","Quizá oíste mal. Mantén presionada la cara, o la barra espaciadora, para oír lo que sí se dijo. Suelta en cuanto termine."],
 tHoldC:["You may have misheard. Tap the face to hear what was really said. The first one each night is free. After that, each one costs 1 minute.","Quizá oíste mal. Toca la cara para oír lo que sí se dijo. La primera de cada noche no cuenta. Después, cada una cuesta 1 minuto."],
 tHoldKC:["You may have misheard. Click the face or press the space bar to hear what was really said. The first one each night is free. After that, each one costs 1 minute.","Quizá oíste mal. Haz clic en la cara o presiona la barra espaciadora para oír lo que sí se dijo. La primera de cada noche no cuenta. Después, cada una cuesta 1 minuto."],
 tLook:["New: “Look around”. What you notice gives you another reply. One look is free. Look again and people notice.","Nuevo: «Ver alrededor». Lo que notes te da otra respuesta. Una vez es gratis. Si miras más, se dan cuenta."],
 early1:["Too soon. They were still talking. Mistake # of 3.","Muy pronto. Seguían hablando. Llevas # de 3."],late1:["Too long. That got awkward. Mistake # of 3.","De más. Ya fue incómodo. Llevas # de 3."],over:["You stared. That got awkward.","Te quedaste viendo de más. Ya fue incómodo."],away:["They noticed you looking somewhere else.","Se dieron cuenta de que mirabas a otro lado."],waits:["Dinner waits","La cena espera"],
 cmp2:["What you said and what was heard","Lo que dijiste y lo que se oyó"],cmp2D:["Other people mishear too. You just couldn't see it.","Los demás también oyen mal. Lo que pasa es que tú no lo veías."],
 cmp:["What you heard and what was said","Lo que oíste y lo que te dijeron"],never:["You never found out what was really said.","Nunca supiste qué te dijeron."],clean:["Tonight you heard everything.","Esta noche oíste todo bien."],treeD:["It fills in with what her family says and what you ask her.","Se destapa con lo que cuenta su familia y con lo que le preguntas a ella."]};
const POT='<svg viewBox="0 0 34 18" aria-hidden="true"><path d="M5 7h24v6.2a3.6 3.6 0 0 1-3.6 3.6H8.6A3.6 3.6 0 0 1 5 13.200zM1.500 8.200h3v2.400h-3zM29.500 8.200h3v2.400h-3zM4 4.600h26v1.700H4zM15.300 2.400h3.400v1.700h-3.400z"/></svg>';
let btn,CAR,set=0,st="",sel="",cards=[],amb=null,lastHeard=0,saying="";

/* ---------- filmed takes: her photos and her silent takes, moved from the roof to the patio ---------- */
const PIC={base:"c3_base",seria:"c3_seria",risa:"c3_risa",manos:"c3_manos",tel:"c3_tel",ciudad:"c3_ciudad",gana:"c3_oye",pierde:"c3_ciudad"};
const has3=id=>typeof TAKES!=="undefined"&&TAKES[id];
/* which take goes with this moment. Another chapter may have put its own rule on the same names, so this is checked on every visit */
const RULE={i_listen:()=>has3("c3_i_listen"),i_ease:()=>has3("c3_i_listen"),i_closed:()=>has3("c3_i_closed"),r_laugh:()=>has3("c3_r_laugh"),r_moved:()=>has3(saying)||has3("c3_r_moved"),r_hurt:()=>has3("c3_r_hurt"),r_street:()=>undefined,
 c3_told:own=>N&&N.told?has3("c3_out"):own,c3_later:own=>N&&N.told?has3("c3_plan"):own};
function takes(){if(typeof TAKES==="undefined")return;for(const k in RULE){const d=Object.getOwnPropertyDescriptor(TAKES,k);if(d&&d.get&&d.get.c3)continue;const was=d&&d.get?d.get:()=>d&&d.value,get=()=>CH.n===3?RULE[k](was()):was();get.c3=1;Object.defineProperty(TAKES,k,{configurable:true,enumerable:true,get})}}
/* one filmed sentence, from the first word to the last frame. When a film can't play, the photo stays and the words run on a clock */
async function filmed(id,pic,txt,r,when){show(pic);const t=play(id,{});if(!t)return;S.duck(1);await wait(Math.max(200,(t.a-.25)*1000));if(r!==run)return;const l=$("#line");kar(l,T(txt));await follow(t,p=>{if(r!==run)return false;lit(l,p)});if(r!==run)return;lit(l,1);S.duck(0);if(when)when();
 const t0=clk();while(r===run&&film===t.v&&!t.v.ended&&clk()-t0<9000)await wait(80)}
/* the three good endings are acted, so they get the time they need. Afterwards the usual ending runs at once and saves the night */
async function acted(k,e,name,was){const r=run,id={under:"c3_e_under",nine:"c3_e_nine",herself:"c3_e_herself"}[k];await near4(id);if(r!==run)return;if(!has(id))return was(k);
 setPhase("out");cut();cam();$("#talk").className="wait";const say=name;name=i=>{say(i);G.classList.add("c3in")};const l=$("#line");
 if(k==="under"){show("c3_cuca");name(0);kar(l,T(e.pre));let fast=0;skip=()=>fast=1;await follow(null,p=>{if(r!==run||fast)return false;lit(l,p)});if(r!==run)return;lit(l,1);await wait(1700);if(r!==run)return;l.className="out";name(1);await filmed(id,"c3_oye",e.a,r,()=>{S.muff(false);[150,1900].forEach((t,i)=>setTimeout(()=>on()&&r===run&&taps(.3+i*.14,.92),t))});await wait(1700)}
 else if(k==="nine"){name(0);await filmed(id,"c3_sentada",e.pre,r);if(r!==run)return;await wait(500);if(r!==run)return;cut();show("c3_nico");name(1);l.className="out";await wait(500);if(r!==run)return;kar(l,T(e.a));await follow(null,p=>{if(r!==run)return false;lit(l,p)});if(r!==run)return;lit(l,1);await wait(2600)}
 else{name(0);await filmed(id,"c3_sentada",e.a,r);await wait(1100)}
 if(r!==run)return;$("#talk").className="wait";const f=window.__fast;window.__fast=true;try{await was(k)}finally{window.__fast=f}}

/* ---------- sound: Lala's three taps ---------- */
const knock=(v,f)=>{const k=f||1;S.tone(410*k,.11,.3*v,"triangle",330*k);S.tone(1180*k,.05,.09*v,"sine",900*k)};
const taps=(v,f)=>[0,250,680].forEach((t,i)=>setTimeout(()=>knock(v*(i===2?1.25:1),f),t));

window.Taps=taps;
function once(){if(set)return;set=1;
 for(const k in MINE){const was=UI[k];Object.defineProperty(UI,k,{configurable:true,enumerable:true,get:()=>CH.n!==3?was:typeof MINE[k]==="function"?MINE[k]():MINE[k]})}
 Object.defineProperty(C(),"roof",{configurable:true,get:()=>!inside()});
 const wrap=(n,f)=>{const was=window[n];window[n]=function(...a){return on()?f(was,...a):was(...a)}};
 wrap("idle",was=>{if(!inside())return was();cut();show(here().f)});
 wrap("effect",(was,c,b,q)=>N.sec&&b.id==="c3_asked"&&!c.trip&&!c.half&&!c.lie?c.told?[["You promised. And you told. "+(c.m?c.m[0]:""),"Lo prometiste. Y lo dijiste. "+(c.m?c.m[1]:"")],1]:[["You kept it: not a word.","Cumpliste: ni una palabra."],0]:c.m?[c.m,c.x||c.h||c.o<0?1:0]:was(c,b,q));
 wrap("teach",was=>{was();const can=st===""&&phase==="ask"&&!!here().ask&&!N.ask[here().id]&&!off();btn.hidden=!can;btn.classList.remove("hey");btn.classList.toggle("warn",C().asked(N)>=2);if(can&&!sv.tut.ask&&(N.taught=(N.taught||0)+1)<3){coach(X.tAsk);btn.classList.add("hey");$("#vL").classList.remove("hey")}});
 {const was=window.show;window.show=f=>was(on()&&PIC[f]||f)}
 wrap("spots",was=>{if(inside()&&here().f!=="c3_mesa")show("c3_cocina");was()});
 wrap("look2",was=>{was();if(phase==="ask"&&inside())show(here().f)});
 wrap("away",async(was,r)=>{if(lastHeard){lastHeard=0;if(!still){setPhase("cut");G.classList.remove("c3in");cut();show("seria");cam(.51,.37,1.25);toast(X.heard,1);S.tone(95,.35,.5,"sine",48);setTimeout(()=>S.tone(210,.08,.2,"triangle",120),60);await wait(2100);if(r!==run)return}}return was(r)});
 wrap("finish",(was,k)=>{const e=ENDS[k],r=run,W=C().WHO,name=i=>{const d=$("#det");d.textContent=T(W[e.by[i]].n);d.className="";G.classList.toggle("c3in",e.by[i]!=="her")};G.classList.remove("c3in");if(!window.__fast&&["under","nine","herself"].includes(k)&&has3("c3_e_"+k))return acted(k,e,name,was);
  /* two people speak at the end: each one is on screen for their own line */
  if(e.by){let s=0;const go=()=>{if(r!==run||phase!=="out")return;const t=$("#line").textContent;if(e.pre&&s===0&&t===T(e.pre)){s=1;name(0)}else if(t===T(e.a)){if(e.f2){cut();show(e.f2)}name(1);return}setTimeout(go,50)};setTimeout(go,60)}
  if(k==="under"){S.muff(false);[5200,7300,9400].forEach((t,i)=>setTimeout(()=>on()&&taps(.16+i*.1,.92),window.__fast?20:t))}return was(k)});
 const car=S.car.bind(S);S.car=()=>CH.n===3?taps(.6):car();
 const muff=S.muff.bind(S);S.muff=x=>{muff(x);if(!x&&S.c&&inside())S.lp.frequency.setTargetAtTime(1500,S.c.currentTime,.25)};
 addEventListener("resize",()=>{if(st==="who")dots()});
 addEventListener("keydown",e=>{if(!on()||P||e.metaKey||e.ctrlKey||e.altKey)return;if(phase==="ask"&&!btn.hidden&&/^r$/i.test(e.key))return open();
  if(st!=="who"&&st!=="two")return;const b=$("#opts").querySelectorAll("button"),i="1234".indexOf(e.key);if(i>=0&&b[i]){e.stopImmediatePropagation();b[i].click()}},true)}

/* ---------- the kitchen ---------- */
const ph=()=>{setPhase("asking");$("#talk").className=""};
function open(){if(phase!=="ask"||btn.hidden)return;dark();coach();cut();st="who";ph();G.classList.add("c3ask","c3in");show("c3_cocina");cam(0);S.tick();S.muff(false);who()}
function who(){const b=here(),o=$("#opts");$("#spots").textContent="";$("#det").textContent="";$("#you").textContent="";$("#hint").textContent=C().asked(N)>=2?T(X.warn):"";const l=$("#line");l.className="";l.textContent=T(X.who);o.textContent="";o.className="c3who";
 Object.keys(b.ask).forEach((id,i)=>{const x=mk("button");x.append(mk("kbd","",i+1),mk("span","",T(C().WHO[id].n)));x.onclick=()=>hear(id);o.append(x)});
 const z=mk("button","c3back",T(X.back));z.onclick=()=>home();o.append(z);dots()}
function dots(){const s=$("#spots");s.textContent="";if(M.side)return;Object.keys(here().ask).forEach(id=>{const p=C().WHO[id],x=M.x0+p.x/100*M.Sw,y=M.y0+p.y/100*M.Sh;if(x<30||x>M.w-30)return;const b=mk("button","c3dot"+(p.x>60?" l":""));b.style.left=x+"px";b.style.top=Math.max(M.up?96:104,y)+"px";b.append(mk("i"));if(!M.up)b.append(mk("span","",T(p.s)));b.setAttribute("aria-label",T(p.n));b.onclick=()=>hear(id);s.append(b)})}
/* one person, two sentences. They are said one after the other, and nobody tells you which is which */
async function hear(id){if(st!=="who")return;const r=run,b=here(),q=b.ask[id];st="talk";sel=id;$("#spots").textContent="";S.tick();
 const m0=N.min;N.min=Math.min(RIDE,m0+1);hit(m0>=RIDE);knock(.8);show("c3_"+id);cam(.51,.38,M.up?1.12:1.18);cards=q.flip?["think","saw"]:["saw","think"];const first=!sv.tut.ask;two(true);/* what you are choosing for is said before the cards, so they never move */$("#hint").textContent=T(X.keep);if(first)coach(X.tKeep);
 const o=[...$("#opts").children];for(const x of o){const p=x.querySelector("p");let fast=0;skip=()=>fast=1;x.classList.add("on");const t0=clk(),d=window.__fast?10:260+p.children.length*150;await follow(null,()=>{if(r!==run||fast)return false;const k=(clk()-t0)/d;lit(p,k);return k<1});if(r!==run)return;lit(p,1);await wait(window.__fast?5:240)}
 if(r!==run)return;st="two";o[0].focus({preventScroll:true})}
function two(quiet){const q=here().ask[sel],o=$("#opts");$("#det").textContent=T(C().WHO[sel].n);const l=$("#line");l.className="";l.textContent="";o.textContent="";o.className="c3two";
 cards.forEach((h,i)=>{const x=mk("button","c3card"+(quiet?"":" on")),p=mk("p");T(h==="saw"?q.saw:q.think).split(" ").forEach((w,k)=>{if(k)p.append(" ");p.append(mk("span",quiet?"":"w",w))});x.append(p);x.onclick=()=>take(h,x);o.append(x)});if(!quiet)$("#hint").textContent=T(X.keep)}
/* the core move: keep one. The other falls off the screen. Which one was true, you find out when the night is over */
async function take(h,el){if(st!=="two")return;const r=run,b=here(),q=b.ask[sel];st="took";coach();$("#hint").textContent="";sv.tut.ask=1;const m0=N.min;const res=C().ask(N,b,sel,h);N.min=m0;
 [...$("#opts").children].forEach(x=>x.classList.add(x===el?"kept":"fell"));knock(1);if(navigator.vibrate&&!still)try{navigator.vibrate(18)}catch(e){}setTimeout(()=>S.tone(230,.35,.07,"triangle",90),130);
 const W=C().WHO[sel].s;N.talk.push({n:[W[0]+": “"+q[h==="saw"?"saw":"think"][0]+"”",W[1]+": «"+q[h==="saw"?"saw":"think"][1].replace(/\.$/,"")+"»."]});
 await wait(420);if(r!==run)return;S.tone(294,.6,.06,"triangle");await wait(1300);if(r!==run)return;
 home(1);if(res.late){toast(X.late,1);S.bad()}else toast(X.got)}
function home(asked){st="";sel="";G.classList.remove("c3ask");place();$("#spots").textContent="";const b=here();setPhase("ask");cam();if(inside())show(b.f);else idle();save();hud();paint(1);$("#talk").className="";$("#hint").textContent="";fuse();teach();
 if(asked){const n=[...$("#opts").children].find(x=>x.classList.contains("pen"));if(n)n.classList.add("c3new")}}
const place=()=>{G.classList.toggle("c3in",inside());S.muff(false)};

/* she stirs while everyone talks: the same three taps Lala used */
function ambient(){clearTimeout(amb);amb=setTimeout(()=>{if(!on()||$("#hud").hidden)return;if(inside()&&!fz&&!document.hidden&&phase!=="hold")taps(.09,.96);ambient()},7000+Math.random()*6000)}

(window.PROPS=window.PROPS||{})[3]={
 mount(n){once();takes();saying="";n.ui=1;st="";G.classList.add("c3");["c3_cocina","c3_amparo","c3_amparo2","c3_nico","c3_cuca","c3_mesa","c3_base","c3_seria"].forEach(f=>{need(f);if(pic[f].decode)pic[f].decode().catch(()=>{})});G.classList.remove("c3ask");lastHeard=0;if(!btn){btn=mk("button");btn.id="vA";btn.append(mk("kbd","","R"),mk("span"));btn.onclick=open;$("#verbs").insertBefore(btn,$("#vH"))}if(!CAR)CAR=$("#car").innerHTML;$("#car").innerHTML=POT;btn.hidden=true;this.lang()},
 beat(){saying="";if(here().id==="c3_told")warm(["c3_dir"]);if(here().id==="c3_table")warm(["c3_e_under","c3_e_nine","c3_e_herself"]);st="";G.classList.remove("c3ask");btn.hidden=true;place();ambient()},
 before(n,c){btn.hidden=true},
 async chosen(n,c){saying=c.dir?"c3_dir":"";if(c.told&&!c.e)lastHeard=1},
 hud(n){if(M.up)$("#goalT").textContent=n.i<2?T(X.goal):""},
 lang(){if(!btn||!N)return;btn.lastChild.textContent=T(M.up?X.askS:X.ask);$("#vH span").textContent=T(UI.hold);$("#vL span").textContent=T(UI.look);if(st==="who")who();else if(st==="two"||st==="talk"){two();st="two"}else if(st==="took")return},
 off(){G.classList.remove("c3","c3ask","c3in");clearTimeout(amb);st="";if(btn)btn.hidden=true;if(CAR)$("#car").innerHTML=CAR},
 end(at,n,k){G.classList.remove("c3","c3ask","c3in");btn.hidden=true;$("#car").innerHTML=CAR;
  if(k==="under"){const s=mk("section"),b=mk("button","sec",T(X.listen));s.append(mk("p","s",T(X.listenD)),b);b.onclick=()=>{S.start();S.muff(false);taps(.45,.92);setTimeout(()=>taps(.55,.92),1700)};at.before(s)}
  const ids=Object.keys(n.ask);if(!ids.length)return;const s=mk("section"),c=mk("div","c3log");s.append(mk("h3","",T(X.told)));
  ids.forEach(id=>{const a=n.ask[id],q=(BEATS.find(b=>b.id===id&&b.ask)||C().KEPT.find(b=>b.id===id&&b.ask)).ask[a.who],w=a.half,d=mk("div",w),t=h=>T(h==="saw"?q.saw:q.think);d.append(mk("small","",T(C().WHO[a.who].s)),mk("p","",t(w)),mk("b","tag "+w,T(X[w])),mk("p","z",T(C().WHO[a.who].s)+" "+T(X.left)));c.append(d)});s.append(c);at.before(s)}};
})();
