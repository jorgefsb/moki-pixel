"use strict";
/* Chapter 2, Thursday: the tickets and the recording. Loads after cap/2.js and cap/props.js; everything it changes is only on while CH.n is 2.
   A promise leaves a ticket. Tap it to read it whole and give it back. It gets punched, torn or handed back when it comes due. */
(()=>{
const C=()=>window.CAPS[2],here=()=>CH.n===2,on=()=>here()&&!!N&&!!N.pm;
const X={due:["Comes due ","Se cobra "],give:["Give it back","Devolverla"],keep:["Hold on to it","Quedármela"],late:["It's due now.","Se cobra ahorita."],turn:["If you give it back, that's your reply for this turn.","Si la devuelves, ésa es tu respuesta por esta vez."],shut:["Close","Cerrar"],goalS:["Promise something. Keep it.","Promete algo. Y cúmplelo."],
 tNew:["New: answers with a ticket are promises. Each one says when it comes due.","Nuevo: las respuestas con boleto son promesas. Cada una dice cuándo se cobra."],
 tTap:["That's your ticket. If you won't be able to keep it, tap it and give it back before it comes due.","Ése es tu boleto. Si no vas a poder cumplir, tócalo y devuélvelo antes de que se cobre."],
 made:["You promised.","Lo prometiste."],kept:["You kept your word.","Cumpliste."],back:["You told her in time.","Le avisaste a tiempo."],broken:["You'd promised.","Lo habías prometido."],
 st:{held:["still open","pendiente"],kept:["kept","cumplida"],back:["given back in time","devuelta a tiempo"],broken:["broken","rota"]},
 end:["What you promised","Lo que prometiste"],rec:["Recording","Grabando"],hush:["Don't breathe","No respires"],you:["You","Tú"],crunch:["Crunch","Crac"],hi:["“Good morning”","«Buenos días»"],knees:["Knees","Rodillas"],tk:["Your tickets","Tus boletos"]};
/* words that change because tonight there is a bus and not a car */
const MINE={here:["The bus is here","Ya llegó el camión"],waits:["The bus waits","El camión espera"],goalS:["Before the bus is gone","Antes de que se vaya el camión"],next:["It fills in a little more every night you play.","Se destapa un poco más cada noche que juegas."],again:["Start from the first night","Empezar desde la primera noche"],cost:["Holding her gaze takes a minute. The bus is closer.","Sostener la mirada toma un minuto. El camión está más cerca."]};
const PIC={base:"c2_base",risa:"c2_risa",seria:"c2_seria",manos:"c2_manos",tel:"c2_tel",ciudad:"c2_lado",calle:"c2_esquina"};
const ICON='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 1h20v3.6a2.400 2.400 0 0 0 0 4.800V13H1V9.400a2.400 2.400 0 0 0 0-4.800z"/><path d="M7.500 2v10" class="d"/></svg>';
let box,pop,tape,set=0,open=null,seen={};

/* ---------- sound: a bus, a ticket ---------- */
const punch=()=>{S.tone(1900,.03,.22,"square",700);setTimeout(()=>S.tone(240,.07,.25,"triangle",120),28)},tear=()=>{for(let i=0;i<7;i++)setTimeout(()=>S.tone(900+Math.random()*1500,.03,.09,"sawtooth",400),i*26)},slip=()=>[620,760,930].forEach((f,i)=>setTimeout(()=>S.tone(f,.06,.07,"triangle"),i*60));
function noise(v,t,f0,f1,at){if(!S.on||!S.c)return;const c=S.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime+(at||0);s.buffer=S.nb;s.loop=true;b.type="lowpass";b.frequency.setValueAtTime(f0,n);b.frequency.linearRampToValueAtTime(f1,n+t*.55);b.frequency.linearRampToValueAtTime(f0,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+t*.5);g.gain.linearRampToValueAtTime(0,n+t);s.connect(b).connect(g).connect(S.m);s.start(n);s.stop(n+t+.05)}
const bus=()=>noise(.6,5,90,380);
const brakes=()=>{S.tone(2350,1.1,.035,"sawtooth",1900);setTimeout(()=>{noise(.5,.7,900,6000)},1000)};

function once(){
 for(const k in MINE){const d=Object.getOwnPropertyDescriptor(UI,k);if(d.get&&d.get.c2)continue;const prev=d.get||(()=>d.value),g=()=>CH.n===2?MINE[k]:prev();g.c2=1;Object.defineProperty(UI,k,{configurable:true,enumerable:true,get:g})}
 if(set)return;set=1;
 const wrap=(n,f)=>{const was=window[n];window[n]=function(...a){return on()?f(was,...a):was(...a)}};
 wrap("paint",(was,all)=>{was(all);dress()});
 wrap("teach",was=>{const n=sv.tut,k=[n.lk,n.fuse,n.cost,n.c2b];was();if(phase==="ask"&&!n.c2a&&!off()&&cur.some(c=>c.pr)){/* only the lesson you can see counts as given */[n.lk,n.fuse,n.cost,n.c2b]=k;coach(X.tNew);$("#vL").classList.remove("hey");$("#vQ").classList.remove("hey")}});
 wrap("idle",was=>{const b=B();if(b&&b.id==="c2_bus"){cut();return show("c2_faros")}return was()});
 wrap("effect",(was,c,b,q)=>{const j=N.just,s=j&&N.pm[j];if(s==="broken")return[X.broken,1];if(c.back)return[X.back];if(c.pr&&!c.she&&!c.go)return c.o<0||c.x?was(c,b,q):[X.made];if(s==="kept"&&!c.h)return[X.kept];return was(c,b,q)});
 wrap("finish",async(was,k)=>{const r=run;close();box.hidden=true;if(N.last&&N.last!=="alone")await roll(k,r);if(r!==run)return;return was(k)});
 const sc=S.car.bind(S);S.car=()=>here()?bus():sc();
 addEventListener("keydown",e=>{if(!open)return;if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();return close(1)}if(!["Tab","Enter"," ","Shift"].includes(e.key)||([" ","Enter"].includes(e.key)&&!e.target.closest("#c2pop,#c2t")))e.stopImmediatePropagation()},true);
 addEventListener("pointerdown",e=>{if(open&&!e.target.closest("#c2pop,#c2t"))close(1)},true)}

/* ---------- the tickets ---------- */
function ticket(o,big){const x=mk(big?"div":"button","tk "+o.s);x.innerHTML=ICON;const s=mk("span"),b=mk("b","",T(o.sh)),i=mk("i","",o.s==="held"?T(o.at):T(X.st[o.s]));s.append(b,i);x.append(s);if(!big&&o.s==="held")x.insertAdjacentHTML("beforeend",'<svg class="u" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 2 1.500 5.500 5 9M1.500 5.500H9a3.300 3.300 0 0 1 0 6.600H6"/></svg>');if(!big){x.setAttribute("aria-label",T(o.t)+" "+T(o.s==="held"?[X.due[0]+o.at[0],X.due[1]+o.at[1]]:X.st[o.s]));x.disabled=o.s!=="held"}return x}
function draw(){if(!on()||!box)return;const l=C().tray(N);box.hidden=!l.length;box.textContent="";box.setAttribute("aria-label",T(X.tk));
 l.filter(o=>o.s==="held").concat(l.filter(o=>o.s!=="held")).forEach(o=>{const x=ticket(o);if(seen[o.id]!==o.s){x.classList.add("new");seen[o.id]=o.s}x.onclick=()=>read(o,x);box.append(x)})}
/* the whole promise, and the way out of it */
function read(o,x){if(phase!=="ask"||o.s!=="held")return;if(open===o.id)return close(1);close();open=o.id;dark();coach();S.tick();const c=hidden.concat(cur).find(c=>c.back===o.id);pop.textContent="";pop.hidden=false;pop.append(mk("p","q",T(o.t)),mk("p","s",T(X.due)+T(o.at)+"."));const a=mk("div");
 if(c){pop.append(mk("p","s",T(X.turn)));const g=mk("button","main",T(X.give));g.onclick=()=>{close();choose(c)};a.append(g)}else if(o.id!=="sec")pop.append(mk("p","s",T(X.late)));const k=mk("button","sec",T(c?X.keep:X.shut));k.onclick=()=>close(1);a.append(k);pop.append(a);sv.tut.c2b=1;["#opts","#verbs"].forEach(q=>$(q).inert=true);(a.firstChild).focus({preventScroll:true})}
function close(again){if(!open)return;open=null;pop.hidden=true;["#opts","#verbs"].forEach(q=>$(q).inert=false);if(again&&phase==="ask")fuse()}
/* the answers: a promise shows when it comes due; giving back from the list stays on the tickets */
let hidden=[];
function dress(){draw();hidden=[];if(phase!=="ask")return;const bt=[...$("#opts").children],keep=[];cur.forEach((c,i)=>{const b=bt[i];if(!b)return;if(c.hid){hidden.push(c);b.remove();return}keep.push(c);const k=b.querySelector("kbd");if(k)k.textContent=keep.length;if(c.pr||c.back){b.classList.add(c.pr?"pr":"bk2");b.insertAdjacentHTML("afterbegin",ICON);if(c.pr&&!c.she&&!c.go){b.querySelector("span").append(mk("small","",T(X.due)+T(C().PROM[c.pr].at)))}}});cur=keep;$("#opts").className=keep.length>3?"four":""}

/* ---------- forty seconds of tape ---------- */
const MAIN={c2_late:["LATE","win"],c2_count:["COUNT","one"],c2_door:["DOOR","free"]};
const P2=()=>!$("#pan").hidden;
async function roll(k,r){setPhase("out");cut();$("#talk").className="wait";only("#hud");coach();$("#toast").className="";tape.hidden=false;tape.textContent="";const top=mk("p","rec"),t=mk("b","","0:00"),w=mk("div","wv"),n=40,mic=N.pm.mic==="kept"||N.she;top.append(mk("i"),mk("span","",T(X.rec)),t);tape.append(top,w);const hu=mk("p","hush",mic&&k!=="talk"?T(X.hush):"");tape.append(hu);
 /* loud when it brakes at 14 and when it pulls away at 24; nothing at the end */
 const lv=i=>Math.max(.04,.75*Math.exp(-Math.pow((i-14)/5,2))+.9*Math.exp(-Math.pow((i-24)/4.500,2))),bars=[];for(let i=0;i<n;i++){const b=mk("u");w.append(b);bars.push(b)}
 const say=(i,txt,c)=>{const e=mk("em",c||"",txt);e.style.left=Math.min(82,Math.max(14,(i+.5)/n*100))+"%";w.append(e);bars[i].className="on x";bars[i].style.setProperty("--h",1.08)};
 show("c2_camion_lejos");/* the filmed bus: brakes at second 14 of the tape, pulls away at 24. Without it, the three pictures */const film2=has("c2_tape");if(film2){cam(.55,.5,M.up?1.12:1.06);play("c2_tape",{end:()=>{}})}else cam(.56,.52,1.25);bus();const step=window.__fast?1:film2?230:165;
 for(let i=0;i<n;i++){if(r!==run)break;t.textContent="0:"+String(i+1).padStart(2,"0");const h=lv(i)*(.82+Math.random()*.36);bars[i].style.setProperty("--h",Math.min(1,h).toFixed(2));bars[i].className="on";
  if(i===9&&!film2){show("c2_camion");cam(.5,.45,1.05)}if(film2&&k==="ride"&&i===22){cut();show("c2_camion");cam(.5,.45,1.05)}if(film2&&k!=="ride"&&i===30)show("c2_amanece");if(i===12&&!window.__fast)brakes();if(i===22&&!window.__fast)bus();if(i===(film2?36:29)){if(film2)cut();show(k==="ride"?"c2_camion":"c2_amanece");cam(.6,.5,1.12)}
  if(k==="talk"&&i===11){say(i,T(X.you),"bad");S.bad()}if(k==="ride"&&i===15){say(i,T(X.hi));S.tone(330,.25,.12,"triangle",280)}if(k==="crumbs"&&i===30){say(i,T(X.crunch));tear()}if(!mic&&k!=="talk"&&i===18){say(i,T(X.knees),"bad")}
  const hold=film2&&k==="talk"&&i===11&&film;if(hold)hold.pause();await wait(step+(k==="talk"&&i===11?900:0));if(hold&&film===hold&&!P2())hold.play().catch(()=>{})}
 if(r===run)await wait(k==="pass"?900:500);tape.hidden=true;cam(0);if(r===run)$("#hud").hidden=false,$("#talk").hidden=false}

const P=window.PROPS[2]={
 mount(){once();cls("c2",1);const o=$("#opts");if(!box){box=mk("div");box.id="c2t";box.setAttribute("role","group");pop=mk("div");pop.id="c2pop";pop.setAttribute("role","dialog");tape=mk("div");tape.id="c2tape";$("#g").append(tape)}if(!box.isConnected)$("#talk").insertBefore(box,o);if(!pop.isConnected)$("#talk").insertBefore(pop,box);pop.hidden=tape.hidden=true;open=null;seen={};C().tray(N).forEach(x=>seen[x.id]=x.s);draw()},
 beat(){tape.hidden=true;close();draw();if(["c2_count","c2_door","c2_bus"].includes(B().id))warm(["c2_tape"])},
 before(N,c){close();N.last=c.e||N.last;if(c.pr)sv.tut.c2a=1},
 tip(N,n){if(phase==="ask"&&!n.c2b&&!off()&&Object.values(N.pm).includes("held")){if(M.up&&innerHeight<620)return null;n.c2b=1;return X.tTap}return null},
 hud(){if(M.up)$("#goalT").textContent=T(X.goalS)},
 async chosen(N,c){if(c.e&&c.a){const l=$("#line");N.talk.push({a:c.a,h:0});kar(l,T(c.a));lit(l,1);await wait(2300);l.className="out";await wait(300);return}
  const j=N.just,s=j&&N.pm[j];draw();if(c.pr&&N.pm[c.pr]==="held")slip();else if(s==="kept"||s==="broken"||s==="back"){(s==="kept"?punch:s==="broken"?tear:slip)();await wait(s==="broken"?1100:650)}
  if(c.look){const m=$("#msg"),d=mk("div"),t=T(C().TEO);m.textContent="";d.append(mk("b","","Teo"),mk("span","",t.replace(/^Teo: /,"")));m.append(d);m.hidden=false;N.talk.push({n:C().TEO});S.tone(74,.25,.25,"square",70);await wait(3600);m.hidden=true}},
 off(){cls("c2",0);if(!box)return;box.hidden=pop.hidden=tape.hidden=true;open=null;["#opts","#verbs"].forEach(q=>$(q).inert=false)},
 lang(){close();draw()},
 end(at,N){const l=C().tray(N);if(!l.length)return;const s=mk("section"),d=mk("div","tks");s.append(mk("h3","",T(X.end)),d);l.forEach(o=>{const r=mk("div","row"),i=o.s==="held"?[X.due[0]+o.at[0],X.due[1]+o.at[1]]:X.st[o.s];r.append(ticket({...o,at:i},1),mk("p","",T(o.t)));d.append(r)});at.before(s)}};
/* the way in and out of the chapter */
["arrive","menu"].forEach(n=>{const go=()=>{const was=window[n];window[n]=function(...a){P.off();return was(...a)}};document.readyState==="loading"?addEventListener("DOMContentLoaded",go):go()});
addEventListener("DOMContentLoaded",()=>{
 /* her photos and silent takes, moved from the roof to this corner */
 const sh=window.show;window.show=f=>sh(here()&&PIC[f]||f);
 Object.defineProperty(C(),"roof",{configurable:true,get:()=>on()});
 if(typeof TAKES!=="undefined")[["c2_late",{"LATE.lose":"c2_late_lose"}],["c2_count",{"COUNT.clash":"c2_clash"}],["c2_door",{"DOOR.mic":"c2_door_mic","DOOR.pan":"c2_door_pan"}]].forEach(([id,v])=>{const own=TAKES[id];Object.defineProperty(TAKES,id,{configurable:true,enumerable:true,get:()=>{const b=CH.n===2&&N&&B();if(!b||b.id!==id)return own;const hit=Object.keys(v).find(k=>{const[a,c]=k.split(".");return C()[a]&&C()[a][c]&&C()[a][c].t===b.t});return hit?TAKES[v[hit]]:MAIN[id]===undefined||C()[MAIN[id][0]][MAIN[id][1]].t===b.t?own:undefined}})});
 if(typeof TAKES!=="undefined")TAKES.c2_tape={f:"clips/c2_bus_corto.mp4",d:9.2};if(typeof TAKES!=="undefined")["i_listen","i_ease","i_closed","r_laugh","r_moved","r_hurt","r_street"].forEach(k=>{const was=TAKES[k];if(!was)return;const mine={...was,f:"clips/c2_"+k+".mp4"};delete mine.u;delete mine.w;delete mine.q;Object.defineProperty(TAKES,k,{configurable:true,enumerable:true,get:()=>CH.n===2?mine:was})})});
})();
