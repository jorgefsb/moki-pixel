"use strict";
/* Between Two: the page. Story is in story.js, rules in rules.js, filmed takes in takes.js. */
const $=s=>document.querySelector(s),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(t==="button")e.type="button";return e};
const store={get(){try{return JSON.parse(localStorage.getItem(GAME.key))||{}}catch(e){return{}}},set(v){try{localStorage.setItem(GAME.key,JSON.stringify(v))}catch(e){}}};
const sv=Object.assign({k:[],y:[],e:[],n:0,tut:{},cur:null},store.get());
/* a first night saved before there were chapters (versions 1 to 4) */["k","y","e"].forEach(k=>{if(!Array.isArray(sv[k]))sv[k]=[]});if(sv.e.length&&!(sv.cy&&sv.cy[1])){const k=sv.e[sv.e.length-1],c=!sv.cy&&sv.carry;sv.cy={...sv.cy,1:c&&c.ends&&c.ends[1]?c:{...neutral(),ends:{1:k},know:[...sv.k],past:{picks:null,c1:{e:k}}}}}
let L=sv.lang!=null?sv.lang:!/[?&]lang=en/.test(location.search)?1:0;const T=a=>nick(Array.isArray(a)?a[L]:a||"");/* {joke}: the nickname she gave you, or nothing */const C=k=>sv.calm&&UI[k+"C"]||UI[k];/* one tap or press and hold: the words follow the setting */
const nick=s=>s.includes("{joke}")?(j=>j?s.replace("{joke}",j[L]):s.replace(/,? ?\{joke\}/,""))(N&&JOKE[N.joke]):s;const hears=b=>N.fun===b.id?FUN[b.id].h:b.h;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,G=$("#g"),cls=(c,on)=>G.classList.toggle(c,!!on);
const save=()=>{sv.lang=L;store.set(sv)};

/* ---------- picture and camera ---------- */
const FIRST=["azotea","calle","base","pierde0"],PICS=["base","risa","seria","manos","tel","ciudad","gana","pierde","pierde0","azotea","calle","album"],pic={};PICS.forEach(f=>{const i=mk("img");if(FIRST.includes(f))i.src="img/"+f+".jpg";i.alt="";i.decoding="async";pic[f]=i;$("#pics").append(i)});
/* a chapter may bring its own pictures */
const need=f=>{if(pic[f])return;const i=mk("img");i.alt="";i.decoding="async";i.src="img/"+f+".jpg";i.onerror=()=>{i.onerror=null;i.src="img/base.jpg"};pic[f]=i;PICS.push(f);$("#pics").insertBefore(i,vids[0])};
/* the rest of the pictures come down while the friend is texting */
const morePics=()=>PICS.forEach(f=>{if(!pic[f].src)pic[f].src="img/"+f+".jpg"});
let shown="";function show(f){need(f);shown=f;if(!pic[f].src)pic[f].src="img/"+f+".jpg";PICS.forEach(k=>pic[k].classList.toggle("on",k===f))}
const AR=1600/906;let M={};
function fit(){const W=innerWidth,H=innerHeight,up=W<=H,side=!up&&H<=500&&!$("#hud").hidden,w=W,h=up&&!$("#hud").hidden?H*.62:H,s=Math.max(w/AR,h),Sw=s*AR,Sh=s;let x0=(side?.72:.5)*w-.51*Sw;if(!side)x0=Math.min(0,Math.max(w-Sw,x0));const y0=up?0:(h-Sh)*.3;M={W,H,w,h,Sw,Sh,x0,y0,up,side};$("#view").style.height=h+"px";Object.assign($("#st").style,{left:x0+"px",top:y0+"px",width:Sw+"px",height:Sh+"px"});const d=Sw*.3;Object.assign($("#face").style,{left:x0+.51*Sw-d/2+"px",top:y0+.37*Sh-d/2+"px",width:d+"px",height:d+"px"});if(phase==="look")spots()}
/* every moment has its own framing; cam(0) is the whole picture */
function cam(x,y,z){const m=M,st=$("#st");if(!z){const f=x!==0&&N&&FRAME[B().id];if(!f){st.style.transform="";return}x=f[0];y=f[1];z=1+(f[2]-1)*(m.up?.45:1)}const px=(m.side?.72:.5)*m.w,py=m.h*(m.up?.42:.36);let tx=px-m.x0-x*m.Sw*z,ty=py-m.y0-y*m.Sh*z;if(!m.side)tx=Math.min(-m.x0,Math.max(m.w-m.x0-m.Sw*z,tx));ty=Math.min(-m.y0,Math.max(m.h-m.y0-m.Sh*z,ty));st.style.transform=`translate(${tx}px,${ty}px) scale(${z})`}

/* ---------- filmed takes: two players, so one is always on screen while the next loads ---------- */
const vids=[0,1].map(()=>{const v=mk("video");v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";$("#pics").append(v);return v});let vi=0,film=null,onend=null;
const OWN=/^(i|r)_/;/* listening and reacting takes were filmed on the roof: only chapters set there may use them */
/* her voice follows the language: t.es is the Spanish twin, and a spoken take without one keeps the picture */
const loc=t=>!t?t:L===1&&t.es?t.es:L===1&&t.b||!t.f?undefined:t;
/* the take of this moment; if tonight her line is another one, the take of that line or none */
const takeOf=b=>{const t=TAKES_[b.id];return t&&t.l&&t.l!==b.t[0]?said(b.t)||"":b.id};
/* the take where she says this answer out loud, if it was filmed */
const said=a=>a?Object.keys(TAKES_).find(k=>k.startsWith(CH.key+"_")&&TAKES_[k]&&TAKES_[k].l===a[0]&&has(k)):null;
const mine=id=>!OWN.test(id)||(N&&B()&&B().who)?null:TAKES[CH.key+"_"+id]||(id[0]==="i"?TAKES[CH.key+"_i_listen"]:null);/* a chapter with its own quiet takes; never over somebody else's portrait */
const has=id=>id&&!still&&!window.__fast&&typeof TAKES!=="undefined"&&loc(mine(id)||(CH.n===1||id.startsWith(CH.key+"_")||(CH.roof&&OWN.test(id)))&&TAKES[id]);
function cut(){vids.forEach(v=>{v.classList.remove("on");v.pause()});film=null;onend=null}
function play(id,o){o=o||{};const t=has(id);if(!t)return null;const old=vids[vi],v=vids[vi^=1];onend=o.end||null;v.onended=()=>{if(film===v&&onend){const f=onend;onend=null;f()}};film=v;v.onplaying=()=>{if(film!==v)return;v.classList.add("on");setTimeout(()=>{if(film===v){old.classList.remove("on");old.pause()}},240)};v.onerror=()=>{if(film!==v)return;if(t.u){t.u=null;blobs=0;v.src=t.f;v.play().catch(()=>cut());return}cut()};
 v.src=t.u||t.f;v.currentTime=o.from||0;S.voice(v,o.muf);if(fz)return Object.assign({v},t);v.play().catch(()=>{if(fz||film!==v)return;v.muted=true;v.play().catch(()=>{if(film===v&&!fz)cut()})});return Object.assign({v},t)}
let idles=0;function idle(){const m=N&&N.h>0&&N.o<3?"i_closed":N&&N.o>=3&&idles%3===1?"i_ease":"i_listen";idles++;if(!play(m,{end:idle})&&!has(m)&&film)cut();show(m==="i_closed"?"seria":"base")}
/* give the take a moment to arrive, so neither picture nor voice cuts out */
async function near4(id){warm([id]);const t=has(id);if(t&&t.q&&!t.u)await Promise.race([t.q,new Promise(r=>setTimeout(r,5000))])}
/* takes are fetched whole and played from memory, so a phone never waits mid-sentence */
let blobs=1;function warm(list){list.forEach(id=>{const t=has(id);if(t&&!t.w){t.w=1;t.q=fetch(t.f).then(r=>r.ok?r.blob():0).then(b=>{if(b&&blobs)t.u=URL.createObjectURL(b)}).catch(()=>{t.w=0})}})}

/* ---------- sound, made here except her voice ---------- */
const S={c:null,get on(){return sv.snd!==0},start(){if(!this.on)return;try{if(!this.c){const c=this.c=new(window.AudioContext||window.webkitAudioContext)(),g=v=>{const x=c.createGain();x.gain.value=v;return x};this.m=g(.9);const cp=c.createDynamicsCompressor();this.m.connect(cp);cp.connect(c.destination);this.bed=g(1);this.lp=c.createBiquadFilter();this.lp.type="lowpass";this.lp.frequency.value=9000;this.bed.connect(this.lp).connect(this.m);this.mu=g(.5);this.mu.connect(this.lp);
  const n=c.sampleRate*3,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=.95*l+.05*w;d[i]=l*1.7+w*.04}for(let i=0;i<4000;i++){const q=i/4000;d[i]=d[i]*q+d[n-4000+i]*(1-q)}const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/c.sampleRate;const f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=1400;f.Q.value=.3;const rg=g(.09);s.connect(f).connect(rg).connect(this.bed);s.start();this.drip();this.music()}this.c.resume();vids.forEach(v=>v.muted=false)}catch(e){}},
 voice(v,muf){v.muted=!this.on;if(!this.c||!this.on)return;try{if(!v.g){const c=this.c,s=c.createMediaElementSource(v);v.f=c.createBiquadFilter();v.f.type="lowpass";v.g=c.createGain();v.g.gain.value=2.2;s.connect(v.f).connect(v.g).connect(this.m)}v.f.frequency.value=muf?430:16000}catch(e){}},
 duck(on){if(this.c)this.bed.gain.setTargetAtTime(on?.35:1,this.c.currentTime,.12)},
 tone(f,t,v,ty,to,bus){if(!this.on||!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),n=c.currentTime;f*=1+(Math.random()-.5)*.02;o.type=ty||"sine";o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(bus||this.m);o.start();o.stop(n+t+.03)},
 drip(){setTimeout(()=>{if(!document.hidden)this.tone(900+Math.random()*900,.09,.02,"sine",2400,this.bed);this.drip()},700+Math.random()*2600)},
 music(){const sc=[110,130.8,146.8,164.8,196,220,261.6];const go=()=>{if(!document.hidden&&this.c){const low=G.classList.contains("bent"),i=Math.random()*sc.length|0;this.tone(low?sc[i%3]*.97:sc[i],5,.07,"triangle",0,this.mu);if(!low&&Math.random()<.5)setTimeout(()=>this.tone(sc[(i+2)%7]*2,4,.03,"sine",0,this.mu),380)}setTimeout(go,2600+Math.random()*3000)};go()},
 beat(){this.tone(60,.17,.5,"sine",40);setTimeout(()=>this.tone(54,.2,.35,"sine",36),200);if(navigator.vibrate&&!still)try{navigator.vibrate(14)}catch(e){}},
 muff(on){if(this.c)this.lp.frequency.setTargetAtTime(on?380:9000,this.c.currentTime,.25)},
 car(){if(!this.on||!this.c)return;const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime;s.buffer=this.nb;s.loop=true;b.type="lowpass";b.frequency.setValueAtTime(120,n);b.frequency.linearRampToValueAtTime(420,n+2.5);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.5,n+2);g.gain.linearRampToValueAtTime(0,n+4.5);s.connect(b).connect(g).connect(this.m);s.start();s.stop(n+4.6)},
 good(){this.tone(392,1.2,.08,"triangle");setTimeout(()=>this.tone(587,1.5,.06,"triangle"),150)},bad(){this.tone(165,1.2,.16,"sine",80)},tick(){this.tone(260,.12,.05,"triangle")},
 win(){[196,247,294,392,494].forEach((f,i)=>setTimeout(()=>this.tone(f,3,.075,"triangle"),i*170))},lose(){[196,175,147].forEach((f,i)=>setTimeout(()=>this.tone(f,2.6,.08,"triangle"),i*420))}};

/* drizzle */
{const cv=$("#rain"),x=cv.getContext("2d");let D=[],w,h;const size=()=>{const q=Math.min(devicePixelRatio||1,1.5);w=cv.width=innerWidth*q;h=cv.height=innerHeight*q;D=Array.from({length:Math.min(90,w/14)},()=>({x:Math.random()*w,y:Math.random()*h,v:.5+Math.random()*.6,l:8+Math.random()*16}))};size();addEventListener("resize",size);
 if(!still)(function f(){requestAnimationFrame(f);if(document.hidden)return;x.clearRect(0,0,w,h);x.strokeStyle="rgba(210,225,255,.2)";x.lineWidth=1;x.beginPath();for(const d of D){d.y+=d.v*h/75;d.x-=d.v*1.2;if(d.y>h){d.y=-20;d.x=Math.random()*w*1.05}x.moveTo(d.x,d.y);x.lineTo(d.x-1.5,d.y+d.l)}x.stroke()})()}

/* ---------- state ---------- */
let inter=null;/* the album in the middle of the first night */
let N=null,run=0,phase="menu",clear=false,rushed=false,held=false,cur=[],skip=null,fuseT=null,E=null,picks=[],pg=0,over=0;
/* the game's own clock: it stands still while a panel is open, so a pause is really a pause */
let fz=0,lost=0;const clk=()=>(fz||performance.now())-lost,freeze=on=>{const n=performance.now();if(on&&!fz)fz=n||1;else if(!on&&fz){lost+=n-fz;fz=0}};
const wait=ms=>new Promise(r=>{let id,done=0;const end=()=>{if(done)return;done=1;clearTimeout(id);r()},to=clk()+(window.__fast?Math.min(ms,20):ms),go=()=>{const l=to-clk();if(!fz&&l<=1)end();else id=setTimeout(go,fz?80:l)};skip=end;go()});
const B=()=>BEATS[N.i],off=()=>bent(N,B())&&!clear,setPhase=p=>{phase=p;["ask","look","hold"].forEach(c=>cls(c,c===p));cls("can",p==="ask"&&off()&&!held)};
const SC=["#tick","#menu","#book","#arrive","#card","#talk","#end","#msg","#hud","#door"];const only=(...a)=>{SC.forEach(s=>$(s).hidden=!a.includes(s));$("#toast").className="";G.classList.toggle("play",a.includes("#hud"));fit();if(!a.includes("#hud"))cam(0)};
let toT;function toast(t,bad){const e=$("#toast");e.textContent=T(t);e.className="on"+(bad?" bad":"");clearTimeout(toT);toT=setTimeout(()=>e.className=bad?"bad":"",3400)}
function hud(){const q=Math.min(1,(N.min-START)/(RIDE-START)),p=`calc(18px + (100% - 36px)*${q})`;$("#clk").textContent=hhmm(N.min);$("#endT").textContent=hhmm(RIDE);$("#rd").style.width=p;$("#car").style.left=p;$("#hud").classList.toggle("hot",N.min>=RIDE-2);$("#goalT").textContent=HOOK?(M.up?"":T(HOOK.goal||HOOK.clock.label)):M.up&&N.i?"":T(M.up?UI.goalS:UI.goal);if(prop())prop().hud&&prop().hud(N);chips(N);$("#nY").textContent=T(UI.you);const c=near(N);$("#near").style.setProperty("--c",c);$("#near").classList.toggle("in",c>.9);$("#near").setAttribute("aria-label",T(c>.75?UI.near3:c>.35?UI.near2:UI.near1))}
const near=n=>Math.max(0,Math.min(1,(n.o-n.h*1.2-n.p*.6+1)/7));
function hit(atEnd){const m=mk("b","minus",T(atEnd?UI.waits:UI.minus));$("#car").append(m);setTimeout(()=>m.remove(),2200);const c=$("#clk");c.classList.remove("hit");void c.offsetWidth;c.classList.add("hit");hud()}

/* ---------- title, album, arrival ---------- */
function menu(){run++;inter=null;if(prop()&&prop().off)prop().off();load(1);N=null;cut();S.muff(false);phase="menu";setPhase("menu");cls("bent",0);cls("back",0);only("#menu");show("azotea");$("#n1").textContent=GAME.name[0];$("#n2").textContent=GAME.name[1];$("#tag").textContent=T(UI.tag);$("#by").textContent=T(UI.by);$("#fic").textContent=T(UI.fic);const m=$("#mn");m.textContent="";const add=(t,f)=>{const b=mk("button","",T(t));b.onclick=f;m.append(b)};const dn=nightsDone().length,nn=nextNight();if(sv.cur)add(UI.cont,resume);if(nn&&!(sv.cur&&JSON.parse(sv.cur).cap===nn))add(NT.next.map((t,i)=>t.replace("#",capOf(nn).title[i])),()=>{want=nn;sv.cur?panel("fresh"):begin(nn)});if(dn===5)add(NT.five,()=>{S.start();panel("nights")});add(sv.tut.done?UI.neu:UI.play1,()=>{want=1;sv.cur?panel("fresh"):anew()});add(UI.chap,()=>panel("chap"));if(dn&&dn<5)add(NT.some,()=>panel("nights"));if(doorNights().length)add(DT.door,wholeDoor);add(UI.know,()=>panel("know"));add(UI.how,()=>panel("how"));add(UI.set,()=>panel("set"));const l=mk("button","",T(UI.lang));l.lang=L?"en":"es";l.onclick=flip;m.append(l)}
/* ways back to the site the game lives in. On the site itself the link leaves the page; anywhere else it opens beside the game */
function way(a,to){a.href=GAME.site+to;if("https://"+location.hostname===GAME.site)a.target="_top";else{a.target="_blank";a.rel="noopener"}return a}
function go(to,t,c){const a=way(mk("a",c,T(t)),to);return a}
$("#top").querySelectorAll("a").forEach(a=>way(a,a.dataset.go));
document.querySelectorAll(".bk").forEach(b=>b.onclick=()=>{S.muff(false);menu()});
function flip(){L=L?0:1;save();lang()}
function lang(){document.documentElement.lang=L?"es":"en";document.documentElement.classList.toggle("big",!!sv.big);$("#pz").setAttribute("aria-label",T(UI.pause));$("#top .mk").setAttribute("aria-label","Moki Studio, "+T(UI.gamesAll));$("#top nav a").textContent=T(UI.home);document.querySelectorAll(".bk").forEach(b=>b.textContent=T(UI.quit));$("#top nav a+a").textContent=T(UI.games);$("#vL span").textContent=T(UI.look);$("#vH span").textContent=T(UI.hold);$("#vQ span").textContent=T(UI.quiet);if(prop()&&prop().lang)prop().lang();if(phase==="menu")menu();if(phase==="book")page();if(phase==="end")finale();if(phase==="door"&&dr)doorPage();if(N&&!$("#hud").hidden)hud();if(phase==="ask"||phase==="look")paint(1)}
const anew=()=>{load(1);sv.tut.done?book():first()};
/* start any chapter; it reads the night you left in the one before */
function begin(n){if(n===1)return anew();load(n);run++;S.start();cut();N=null;arrive()}
function first(){run++;S.start();picks=[];warm(["rain","sit","i_listen","r_laugh","r_street"]);arrive()}
function book(){run++;inter=null;S.start();cut();picks=[];pg=0;only("#book");show("album");setPhase("book");cls("bent",0);warm(["rain","i_listen","r_laugh","i_closed"]);page()}
function page(){const p=BOOK[pg],b=$("#bo");b.textContent="";$("#bq").textContent=T(inter?(pg?UI.album2:UI.why):UI.album);p.o.forEach((o,i)=>{const x=mk("button","ph"),im=mk("img");im.src=`img/m${pg*2+i+1}.jpg`;im.alt="";x.append(im,mk("span","",T(o.t)));x.onclick=e=>{if(picks.length>pg||!pg&&e.detail>1)return;picks[pg]=i;[...b.children].forEach(c=>c.classList.add(c===x?"y":"n"));S.tone(330-pg*30,.6,.07,"triangle");const r=run;setTimeout(()=>{if(r!==run)return;pg++;pg<3?page():inter?inter():arrive()},window.__fast?20:1000)};b.append(x)})}
function arrive(){const r=++run;setTimeout(morePics,400);only("#arrive");show("calle");setPhase("arrive");$("#arrive b").textContent=TEO.who;const I=HOOK&&HOOK.intro,pc=past(CH.n);$("#arrive b").textContent=I?I.who:TEO.who;$("#arrive p").textContent=I?T(Array.isArray(I.t)?I.t:wonBefore(pc)?I.t.win:I.t.lose):T(sv.tut.done?TEO.go2:TEO.go);$("#up").textContent=T(!HOOK||CH.roof&&CH.n!==3?UI.up:HOOK.enter||["Go in","Entrar"]);S.car();$("#up").onclick=async()=>{if(r!==run)return;S.start();night()}}
/* did the last chapter go well? */
const wonBefore=c=>{if(!c)return true;const k=Object.keys(c.ends||{}).map(Number).sort((a,b)=>b-a)[0],e=k&&capOf(k)&&capOf(k).ENDS[c.ends[k]];return e?!!e.win:true};
async function night(){const r=++run;const pc=HOOK?past(CH.n)||neutral():null;N=newNight(HOOK?[]:picks,BOOK);N.snaps=[];N.cap=CH.n;if(HOOK){N.w=[...new Set(pc.w)];N.picks=pc.picks||[0,0,0];N.joke=pc.joke;N.first=0;N.teo=0;if(HOOK.start)HOOK.start(N,JSON.parse(JSON.stringify(pc)));AT=Object.fromEntries(BEATS.map(b=>[b.id,b.w]))}else if(!picks.length){N.w=["hide"];N.first=1;N.teo=0}sv.n++;N.nid=sv.n;save();pickFun(N,FUN,AT);only("#card");const c=$("#card");c.querySelector("small").textContent=(L?"Capítulo ":"Chapter ")+CH.n;c.querySelector("h2").textContent=T(CH.title);c.querySelector("p").textContent=HOOK?T(HOOK.clock.label):"";c.className="";void c.offsetWidth;c.className=N.first?"go quick":"go";show(CH.cover||"pierde0");if(prop())prop().mount(N);await wait(N.first?1100:1900);if(r!==run)return;beat()}
function resume(){S.start();N=JSON.parse(sv.cur);load(N.cap||1);if(HOOK&&HOOK.load)HOOK.load(N);if(prop())prop().mount(N);run++;$("#card").hidden=true;if(N.first&&!N.picks.length&&N.i>=2)why();else beat()}

/* ---------- a moment ---------- */
const kar=(el,txt,cl)=>{el.className="out";el.textContent="";txt.split(" ").forEach((w,i)=>{if(i)el.append(" ");el.append(mk("span","",w))});void el.offsetWidth;el.className=cl||""};
const lit=(el,p)=>{const s=el.children,n=Math.ceil(Math.min(1,Math.max(0,p))*s.length);for(let i=0;i<s.length;i++)s[i].classList.toggle("w",i<n)};
/* follow a take (or a plain clock) from the first word to the last */
function voiced(t){const c=t.v.currentTime;if(c>=t.b||t.v.ended)return 1;let a=0,n=0;for(const[x,y]of t.s){n+=y-x;a+=Math.max(0,Math.min(y,c)-x)}return Math.min(.999,a/n)}
function follow(t,fn){return new Promise(res=>{const t0=clk(),D=t?t.b-t.a:0;let stop=false,c0=-1,ct=t0,dry=null;const f=()=>{if(stop)return;if(fz){requestAnimationFrame(f);return}const w=clk();if(t&&!dry){const c=t.v.currentTime;if(c!==c0||P){c0=c;ct=w}else if(w-ct>2500)dry=[voiced(t),w]}/* the film stopped: carry on with a clock */const tm=dry?dry[0]+(w-dry[1])/(D*1000+900):t&&t.v.readyState>1?voiced(t):(clk()-t0)/(t?D*1000+900:window.__fast?20:3300);if(fn(tm)===false||tm>=1){stop=true;return res(tm>=1)}requestAnimationFrame(f)};f()})}
async function beat(){const r=run;if(!N.snaps[N.i]){N.snaps[N.i]=1;const c=JSON.stringify({...N,snaps:0});N.snaps[N.i]=c}sv.cur=JSON.stringify(N);save();if(document.hidden&&!P)setTimeout(()=>{if(r===run&&document.hidden&&!P)pause()});
 clear=rushed=held=false;over=0;only("#hud","#talk");hud();setPhase("say");coach();cls("lesson",0);cls("bent",0);cam();$("#talk").className="wait";$("#you").textContent="";$("#line").className="out";$("#det").className="out";$("#hint").textContent="";$("#opts").textContent="";S.muff(false);
 warm([BEATS[N.i+1]&&BEATS[N.i+1].id,"r_moved","r_hurt","r_street",...[].concat(BEATS[N.i].s||[],...["o","to","ho"].map(k=>BEATS[N.i][k]||[])).map(c=>said(c&&c.a)).filter(Boolean)]);
 if(B().id==="loss"&&N.teo==null){idle();await buzz(r);if(r!==run)return;setPhase("say")}
 const b=B(),o=off();if(b.id==="end"){S.car();const l=mk("div","lights");G.append(l);setTimeout(()=>l.remove(),2700);warm(["e_phones","e_leaves","e_returns"])}if(prop()&&prop().beat)prop().beat(N);
 await near4(b.id);await wait(1);if(r!==run)return;cls("bent",o);let t=play(takeOf(b),{muf:o,end:()=>{if(r===run)idle()}});const seen=t;if(t&&!t.b)t=null;/* a take with no voice: the line keeps its own clock */if(!seen&&HOOK)cut();show(o&&b.hf||b.f);{const st=$("#st");st.style.transition="none";cam();void st.offsetWidth;st.style.transition=""}S.duck(1);tagline(b,o);$("#det").className="";
 await wait(t?Math.max(200,(t.a-.25)*1000):700);if(r!==run)return;
 const l=$("#line");if(o){l.className="out h";l.textContent=T(hears(b));void l.offsetWidth;l.className="h";S.tone(92,2,.07,"triangle",58);await wait(t?(t.b-t.a)*1000+300:1500)}else{kar(l,T(b.t));let fast=false;skip=()=>fast=true;if(await follow(t,p=>{if(r!==run||fast)return false;lit(l,p)})===false&&r!==run)return;lit(l,1);await wait(350)}
 if(r!==run)return;S.duck(0);N.talk.push({a:o?hears(b):b.t,h:o?1:0,id:b.id});if(!seen&&has("i_listen"))idle();setPhase("ask");paint();$("#talk").className="";teach();fuse()}
const can=v=>v==="vL"&&!LOOK[B().id]?false:!N.first||N.i>={vH:1,vL:4,vQ:3}[v];
/* a line says whose version it is */
function tagline(b,o,was){const d=$("#det");d.textContent="";if(o||!was)d.append(mk("span","",T(b.d)));else d.append(mk("s","",T(hears(b))));if(o||was)d.append(mk("b",o?"mine":"hers",T(o?UI.heard:UI.said)))}
function coach(t,where){const c=$("#coach");c.hidden=!t;c.textContent=t?T(t):"";c.className=where||""}
function teach(){const n=sv.tut;let t=null,w="";cls("lesson",0);["vL","vH","vQ"].forEach(v=>{const e=$("#"+v);e.classList.remove("hey");e.hidden=!can(v)||(v==="vH"&&!off())||(v==="vL"&&N.first&&!n.look&&off())});
 if(off()&&!n.hold){t=M.up||matchMedia("(pointer:coarse)").matches?C("tHold"):C("tHoldK");w="eyes";if(N.first)cls("lesson",1);$("#vH").classList.add("hey")}
 else if(N.first&&N.i===0&&!n.say)t=UI.tSay;
 else if(N.first&&N.i===1&&clear)t=UI.tNow;
 else if(!n.look&&can("vL")&&!off()&&!clear){t=UI.tLook;$("#vL").classList.add("hey")}
 else if(!n.quiet&&N.first&&N.i===3&&!N.looks){t=UI.tQuiet;$("#vQ").classList.add("hey")}
 if(!t&&prop()&&prop().tip)t=prop().tip(N,n,cur);coach(t,w)}
function paint(all){const b=B(),o=off(),l=$("#line"),op=$("#opts");if(all||clear){l.className=o?"h":"";l.textContent=T(o?hears(b):b.t)}tagline(b,o,clear&&bent(N,b));op.textContent="";op.className="";
 if(phase==="look"){cur=[];if(M.up||M.side)LOOK[b.id].forEach(id=>{const x=mk("button","spot",T(SPOTS[id].n));x.onclick=()=>peek(id);op.append(x)})}
 else{cur=opts(N,b,clear);if(cur.length>3)op.className="four";cur.forEach((c,i)=>{const x=mk("button",c.lock?"lock":c.pen||c.verb?"pen":c.s||(clear&&bent(N,b))?"seen":""),s=mk("span","",T(c.lock?UI.lock:c.t));x.append(mk("kbd","",i+1));if(c.lock){const k=mk("i","lk");x.append(k)}x.append(s);x.onclick=()=>choose(c);if(c.lock)x.setAttribute("aria-label",T(C("lockT")));op.append(x)})}
 $("#vL span").textContent=T(phase==="look"?UI.back:UI.look);$("#vL").classList.toggle("on",phase==="look");$("#vH span").textContent=T(N.min>=RIDE?UI.hold0:UI.hold);$("#vH").style.visibility=held||phase==="look"?"hidden":"";$("#vQ").style.visibility=phase==="look"?"hidden":""}
function dark(){clearTimeout(fuseT);const f=$("#fuse");f.style.transition="none";f.style.transform="scaleX(0)"}
function fuse(){dark();if(fz||sv.calm||window.__fast||N.first)return;const n=($("#line").textContent+" "+cur.map(c=>T(c.t)).join(" ")).split(" ").length,ms=Math.max(16000,8000+n*330)*(sv.n<2?1.5:1),f=$("#fuse"),r=run;f.style.transform="scaleX(1)";void f.offsetWidth;f.style.transition=`transform ${ms}ms linear`;f.style.transform="scaleX(0)";fuseT=setTimeout(()=>{if(r===run&&phase==="ask"){toast(UI.slow,1);choose(B().s,1)}},ms)}

/* look around */
function look2(){if(phase==="look"){setPhase("ask");paint();cam();fuse();teach();return}if(phase!=="ask"||!can("vL"))return;dark();coach();setPhase("look");cam(0);$("#hint").textContent=M.up||M.side?"":T(UI.lookAt);paint();spots();S.tick()}
function spots(){const s=$("#spots");s.textContent="";LOOK[B().id].forEach(id=>{const p=SPOTS[id],b=mk("button",(N.seen.includes(id)?"done":"")+(p.x>60?" l":"")),x=Math.min(M.w-38,Math.max(38,M.x0+p.x/100*M.Sw)),y=Math.min(M.h-(M.up?20:M.h*.36),Math.max(110,M.y0+p.y/100*M.Sh));b.style.left=x+"px";b.style.top=y+"px";b.append(mk("i"));if(!M.up&&!M.side)b.append(mk("span","",T(p.n)));b.setAttribute("aria-label",T(p.n));b.onclick=()=>peek(id);s.append(b)})}
async function peek(id){if(phase!=="look")return;const r=run,p=SPOTS[id],b=B();sv.tut.look=1;setPhase("peek");$("#talk").className="wait";const q=look(N,id,p);S.tone(520,.4,.05,"sine");if(p.img){cut();show(p.img)}cam(p.x/100,p.y/100,p.img==="azotea"||p.img==="calle"?1.5:p.img?1.9:2.3);const l=$("#line");l.className="";l.textContent=T(p.t);$("#det").textContent="";N.talk.push({n:p.t});await wait(1400+T(p.t).length*46);if(r!==run)return;
 cam();idle();const s=SEEN[b.id];if(q.noticed){toast(UI.away,1);S.bad()}else if(q.fresh&&s&&s.s===id&&!off()){toast([UI.found[0].replace("#",SPOTS[id].n[0].toLowerCase()),UI.found[1].replace("#",SPOTS[id].n[1].toLowerCase())]);S.good()}save();setPhase("ask");paint(1);$("#talk").className="";fuse();teach()}

/* hold her gaze: press, and stay until she has finished */
let H=null;
async function grab(){if(phase!=="ask"||held||!can("vH")||!off())return;const r=run,b=B(),h=H={paid:false,down:true,done:false,t0:performance.now()};dark();setPhase("hold");coach();cls("lesson",0);$("#hint").textContent=T(C("keep"));$("#talk").className="wait hol";$("#det").textContent="";cam(.51,.37,M.up?1.25:1.45);S.muff(true);S.beat();h.hb=setInterval(()=>{if(!fz)S.beat()},950);
 await wait(420);if(!h.down||r!==run||H!==h)return drop(h,r);h.paid=true;rushed=true;const atEnd=N.min>=RIDE,late=breathe(N);h.late=late;hit(atEnd);const was=bent(N,b);cls("bent",0);const l=$("#line");kar(l,T(b.t));const t=play(takeOf(b),{from:Math.max(0,(loc(TAKES_[takeOf(b)])||{a:0}).a-.3)});if(!t)show(b.f);const rg=$("#rg");
 const ok=await follow(t,p=>{if(!h.down||r!==run)return false;lit(l,p);rg.style.strokeDasharray=Math.max(0,Math.min(1,p))*289+" 289"});if(r!==run)return stopH(h);if(!ok)return drop(h,r);
 h.done=true;lit(l,1);sv.tut.hold=1;$("#hint").textContent=T(was?C("rel"):UI.same);tagline(b,false,was);S.good();if(sv.calm)h.down=false;const t1=performance.now();
 while(h.down&&r===run){if(performance.now()-t1>(window.__fast?60:N.first?6000:2600)){h.over=true;overhold(N);cls("over",1);S.bad();break}await new Promise(q=>setTimeout(q,30))}
 if(r!==run)return stopH(h);stopH(h);held=clear=true;for(let i=N.talk.length-1;i>=0;i--)if(N.talk[i].id===b.id){N.talk[i]={a:b.t,h:0,id:b.id,was:was?1:0};break}
 setPhase("ask");idle();paint();$("#talk").className="";if(h.over)toast(UI.over,1);else if(h.late)toast(UI.where,1);else if(!was)toast(UI.same);save();fuse();if(h.over)await wait(3000);if(r===run&&phase==="ask")teach()}
function stopH(h){clearInterval(h.hb);h.down=false;H=null;S.muff(false);cam();cls("over",0);$("#rg").style.strokeDasharray="0 289";$("#hint").textContent=""}
function drop(h,r){if(H!==h)return;stopH(h);if(r!==run)return;setPhase("ask");cls("bent",off());if(h.paid)idle();paint(1);$("#talk").className="";teach();if(h.paid)toast(UI.early,1);fuse()}
const TAKES_=typeof TAKES==="undefined"?{}:TAKES;
const down=e=>{if(e.button)return;if(sv.calm){if(H)H.down=false;else{grab()}return}e.preventDefault();grab()},up=()=>{if(H&&!sv.calm)H.down=false};
["#face","#vH"].forEach(s=>{$(s).addEventListener("pointerdown",down);$(s).addEventListener("contextmenu",e=>e.preventDefault())});addEventListener("pointerup",up);addEventListener("pointercancel",up);addEventListener("blur",up);

/* answer */
function effect(c,b,quiet){if(c.x)return[UI.tx,1];if(c.h)return[UI.th,1];if(quiet&&c.o>0)return[UI.tq];if(c.p)return[UI.tp,1];if(c.r)return[UI.tr];if(c.k)return[UI.tk];if(c.l||c.o>1)return[UI.to2];if(c.o>0)return[UI.to];if(c.o<0)return[UI.tc,1];return[UI.tn,1]}
async function choose(c,quiet){if(phase!=="ask")return;if(c.lock){toast(C("lockT"),1);S.bad();$("#vH").classList.add("hey");return}
 const r=run,b=B();dark();coach();cls("lesson",0);setPhase("answer");sv.tut.say=1;if(c===b.s)sv.tut.quiet=1;S.tick();const c0=near(N);if(prop()&&prop().before)prop().before(N,c);const lg=N.log.length;apply(N,c,b,clear,rushed);if(HOOK&&HOOK.apply)HOOK.apply(N,c,b,clear);const q=quiet||c===b.s;$("#talk").className="wait";$("#hint").textContent="";$("#det").className="out";$("#line").className="out";const y=$("#you");y.textContent="";y.append(mk("small","",T(UI.you)+": "),q?"…":T(c.t));N.talk.push({b:q?["…","…"]:c.t});
 await wait(700);if(r!==run)return;$("#opts").textContent="";cls("bent",0);if(prop()&&prop().chosen){await prop().chosen(N,c);if(r!==run)return}if(c.e){await wait(600);if(r===run)finish(HOOK?(HOOK.ending||ending)(N,c.e):ending(N,c.e));return}
 const base=c.a0&&!N.away?c.a0:c.a,sayit=rushed&&b.slow&&(c.o||0)>0?[b.slow[0]+" "+base[0],b.slow[1]+" "+base[1]]:base;N.talk.push({a:sayit,h:0});
 const rk=said(sayit);const cl=rk||(c.h||c.x?"r_hurt":c.f==="risa"?"r_laugh":c.r||c.o>1?"r_moved":c.f==="tel"||c.f==="ciudad"?"r_street":"");let rv=null;if(rk){await near4(rk);if(r!==run)return}if(cl&&has(cl)){rv=play(cl,{end:()=>{if(r===run)idle()}});show(cl==="r_hurt"?"seria":"base")}else{if(has("i_listen"))idle();else{cut();show(c.f||"base")}}
 const e=effect(c,b,q);e[1]?S.bad():S.good();{const c1=near(N),m=c1>c0+.01?UI.closer:c1<c0-.01?UI.farther:null;toast(m?[m[0]+" "+e[0][0],m[1]+" "+e[0][1]]:e[0],e[1])}hud();const l=$("#line");let f=false;skip=()=>f=true;if(rk&&rv){S.duck(1);await wait(Math.max(100,(rv.a-.25)*1000));if(r!==run)return}kar(l,T(rk&&rv&&rv.p||sayit));if(rk&&rv){await follow(rv,p=>{if(r!==run||f)return false;lit(l,p)});S.duck(0);if(r!==run)return;if(rv.p)kar(l,T(sayit));f=true}const t0=clk(),d=window.__fast?10:300+T(sayit).split(" ").length*170;await follow(null,()=>{if(r!==run||f)return false;const p=(clk()-t0)/d;lit(l,p);return p<1});if(r!==run)return;lit(l,1);
 await wait(1500+T(sayit).split(" ").length*200);if(r!==run)return;next(N,BEATS);$("#line").className="out";$("#you").textContent="";await wait(380);if(r!==run)return;if(N.first&&!N.picks.length&&N.i>=2){sv.cur=JSON.stringify(N);save();why();return}await away(r);if(r===run)beat()}
/* a minute goes by: cut to the roof, the street or the city, with the clock in front */
async function away(r){const p=AWAY[B().id];if(!p||still)return;setPhase("cut");cut();show(p[0]);const st=$("#st");st.style.transition="none";cam(p[1],p[2],p[3]);void st.offsetWidth;st.style.transition="transform 3.2s linear";cam(p[1]+.05,p[2],p[3]*1.08);
 const k=$("#tick");k.hidden=false;k.className="";void k.offsetWidth;k.className="go";const m=RIDE-N.min;k.querySelector("b").textContent=hhmm(N.min);k.querySelector("span").textContent=m<1?T(UI.here):m===1?T(UI.left1):T(UI.left).replace("#",m);hud();if(m<2)S.car();else S.tick();await wait(1700);st.style.transition="";k.hidden=true}

function why(){const r=run;picks=[];pg=0;cut();only("#book");show("album");setPhase("book");S.muff(true);inter=()=>{if(r!==run)return;inter=null;S.muff(false);N.picks=picks;N.w=picks.map((c,i)=>BOOK[i].o[c].w);pickFun(N,FUN,AT);only("#hud","#talk");beat()};page()}

/* the friend who writes at the wrong time */
function buzz(r){return new Promise(done=>{setPhase("buzz");$("#toast").className="";$("#talk").className="wait";const m=$("#msg");m.hidden=false;m.textContent="";const d=mk("div"),h=mk("b","",TEO.who),p=mk("span","","•••");d.append(h,p);const n=mk("nav"),end=async(t,bad)=>{toast(t,bad);await wait(bad?3600:700);if(r===run)m.hidden=true;done()};S.tone(74,.25,.25,"square",70);setTimeout(()=>S.tone(74,.25,.25,"square",70),330);
 const a=mk("button","",T(TEO.read)),b=mk("button","",T(TEO.leave));a.onclick=()=>{N.teo=1;N.away++;const t=TEO.tip[N.nid%2];p.textContent=T(t);n.remove();N.talk.push({n:["Teo: "+t[0],"Teo: "+t[1]]});end(TEO.r1,1)};b.onclick=()=>{N.teo=0;n.remove();end(TEO.r0)};n.append(a,b);m.append(d,n)})}

/* ---------- how it ended ---------- */
/* what the next chapter gets to know about this night */
function carry(k){return{v:1,w:[...N.w],picks:[...N.picks],ends:{1:k},near:Math.max(-3,Math.min(6,N.o-N.h)),know:[...sv.k],joke:N.joke||"misterio",heard:(N.heard||[]).slice(-3),prom:[],teo:N.teo===1?-1:N.teo===0?1:0,past:{picks:[...N.picks],c1:{e:k}}}}
async function finish(k){const r=run;setPhase("out");E={...ENDS[k],key:k};sv.k=[...new Set([...sv.k,...N.k])];sv.y=[...new Set([...sv.y,...N.learned])];if(HOOK){sv.ce=sv.ce||{};sv.ce[CH.n]=[...new Set([...(sv.ce[CH.n]||[]),k])]}else sv.e=[...new Set([...sv.e,k])];sv.cur=null;sv.tut.done=1;sv.carry=HOOK&&HOOK.finish?HOOK.finish(N,past(CH.n)||neutral(),k):carry(k);sv.cy=sv.cy||{};sv.cy[CH.n]=sv.carry;sv.last=JSON.stringify(N);save();try{nightNote(k);save()}catch(e){}
 const c=HOOK?CH.key+"_e_"+k:E.win?(k==="turn"?"e_returns":"e_phones"):"e_leaves",l=$("#line");E.win?S.win():S.lose();let first=E.pre||E.a;
 if(E.pre&&E.by&&E.by[0]!=="her"&&has(c)){cut();show(E.f);await wait(900);if(r!==run)return;kar(l,T(E.pre));lit(l,1);await wait(3600);if(r!==run)return;l.className="out";await wait(300);if(r!==run)return;first=E.a}/* someone else speaks before her film */
 const t=play(c,{});if(!t){cut();show(E.f||(E.win?"gana":"pierde"))}else show(k==="turn"?"risa":E.win?"gana":"pierde");
 if(first){if(t&&t.b){S.duck(1);await wait((t.a-.2)*1000)}else await wait(t?5200:900);if(r!==run)return;kar(l,T(first));lit(l,1);await wait(Math.max(3300,t&&t.b?(t.b-t.a)*1000+600:0));S.duck(0);if(E.pre&&first!==E.a){if(r!==run)return;l.className="out";await wait(400);kar(l,T(E.a));lit(l,1);await wait(4600)}}else await wait(t?5600:2600);
 if(r!==run)return;setPhase("end");only("#end");$("#end").scrollTop=0;finale();$("#a1").focus({preventScroll:true})}
function bub(m){const d=mk("div","bub");d.append(mk("b","",m.who+", "+T(m.at).replace(/^(One|Un|Dos|Two|El|La|Al) /,x=>x.toLowerCase())),mk("span","",T(m.t)));return d}
function finale(){const e=$("#end"),add=(...a)=>{e.append(...a);return a[0]};e.textContent="";add(mk("h2","",T(E.t)),mk("p","why",T(E.w)));if(HOOK&&HOOK.why){const y=HOOK.why(N,E.key);HOOK.whyShown=1;if(y)add(mk("p","why",T(y)))}add(bub(LATER[E.key]));const ac=mk("div","acts"),a1=mk("button","main",T(HOOK?UI.retryC:UI.retry)),a2=mk("button","sec",T(UI.again));a1.id="a1";a1.onclick=()=>{picks=N.picks;night()};a2.onclick=book;if(nextCap()){const nx0=nextCap(),nx=mk("button","main",T(UI.nextC).replace("#",T(capOf(nextCap()).title)));nx.onclick=()=>toDoor(CH.n,()=>begin(nx0),UI.nextC.map((t,i)=>t.replace("#",capOf(nx0).title[i])));a1.className="sec";ac.append(nx,a1)}else ac.append(a1);if(!HOOK)ac.append(a2);{const d=nightsDone().length;if(d>1){const x=mk("button",d===5&&CH.n===5?"main":"sec",d===5?T(NT.see):T(NT.some)+": "+d+" "+T(UI.of)+" 5");x.onclick=()=>panel("nights");if(x.className==="main"){a1.className="sec";ac.prepend(x)}else ac.append(x)}}add(ac);const wy=mk("p","ways");wy.append(go(GAME.page,UI.seen),go("/juegos/",UI.others));add(wy);if(DOOR[CH.n]){const n=CH.n;add(doorCard(n,DT.back,()=>{dr=null;only("#end");setPhase("end");$("#end").scrollTop=0;finale();$("#a1").focus({preventScroll:true})}))}
 const s=mk("section");s.append(mk("h3","",T(UI.map)+`. ${ended(CH.n)} ${T(UI.of)} ${Object.keys(ENDS).length} ${T(UI.ends)}`),mk("p","s",T(UI.mapD)),map());add(s);
 if(HOOK&&HOOK.before){const w=HOOK.before(N,E.key);if(w.length){const z=mk("section");w.forEach(o=>z.append(mk("p","why",T(o))));s.before(z)}}if(prop()&&prop().end)prop().end(s,N,E.key);
 const q=mk("section");q.append(mk("h3","",T(UI.cmp)));if(N.log.length){const c=mk("div","cmp");N.log.forEach(o=>{const b=BEATS.find(x=>x.id===o.id),d=mk("div",o.cleared?"c":"");d.append(mk("p","h",T(o.fun?FUN[b.id].h:b.h)));d.append(o.cleared?mk("p","",T(b.t)):mk("p","z",T(UI.never)));c.append(d)});q.append(c)}else q.append(mk("p","s",T(UI.clean)));add(q);
 const hz=(N.heard||[]).slice(-2);if(hz.length){const z=mk("section"),c=mk("div","cmp hers2");hz.forEach(o=>{const x=mk("div","c");x.append(mk("p","h",T(o.y)),mk("p","",T(o.s)));c.append(x)});z.append(mk("h3","",T(UI.cmp2)),mk("p","s",T(UI.cmp2D)),c);add(z)}
 const t=mk("section");t.append(mk("h3","",T(UI.know)),trees());add(t);const m=mk("section"),q2=mk("div","acts"),b=mk("button","main",T(UI.again)),b2=mk("button","sec",T(UI.quit));b.onclick=()=>{load(1);book()};b2.onclick=menu;q2.append(b,b2,go(GAME.page,UI.seen,"sec"),go("/juegos/",UI.others,"sec"));m.append(mk("h3","",T(UI.then)),q2);add(m)}
const ended=n=>n===1?sv.e.length:((sv.ce||{})[n]||[]).length;
function map(){const m=mk("div");m.id="map";BEATS.forEach((b,i)=>{const p=N.path.find(x=>x.id===b.id),x=mk("button",p?p.g>0?"g":p.g<0?"b":"":"no");x.append(mk("i"),mk("u"),mk("u"));x.setAttribute("aria-label",`${i+1}. ${T(b.d)}`);x.title=T(b.d);if(p&&N.snaps[i])x.onclick=()=>rewind(i);else x.disabled=true;m.append(x)});return m}
function rewind(i){const s=N.snaps.slice(0,i+1);const n=JSON.parse(s[i]);n.snaps=s;N=n;if(HOOK&&HOOK.load)HOOK.load(N);if(prop())prop().mount(N);closeP();run++;S.start();beat()}

/* ---------- pause, settings, tree ---------- */
let P="",back2="",want=1,was=null;const lock=on=>{for(const x of $("#g").children)if(x.id!=="pan"&&x.id!=="top")x.inert=!!on};
function closeP(){if(P==="nights"){S.duck(0);nightsOff()}lock(0);freeze(0);cls("pan",0);$("#pan").hidden=true;$("#pan").textContent="";P="";if(was&&was.isConnected&&was!==document.body)was.focus({preventScroll:true});was=null}
function pause(k){if(P){closeP();if(phase==="ask")fuse();if(film&&film.paused&&!film.ended&&!$("#hud").hidden)film.play().catch(()=>{});return}if($("#hud").hidden)return;if(H)H.down=false;dark();if(film)film.pause();panel(k==="leave"?k:"pause")}
function panel(k,from){back2=from||"";if(!P)was=document.activeElement;P=k;const p=$("#pan");lock(1);p.classList.toggle("solid",k==="nights");freeze(1);cls("pan",1);p.hidden=false;p.textContent="";p.scrollTop=0;const h=mk("header"),x=mk("button","sec",k==="pause"||k==="leave"?T(UI.res):from?T(UI.bk):L?"Cerrar":"Close");h.append(mk("h2","",T({pause:UI.pause,set:UI.set,log:UI.log,know:UI.know,chap:UI.chap,replay:UI.replay,how:UI.how,leave:UI.exitQ,fresh:UI.freshQ,nights:nightsDone().length===5?NT.five:NT.some}[k])),x);x.onclick=()=>k==="pause"||k==="leave"?pause():from?panel(from):closeP();p.append(h);
 const lst=mk("div","lst"),it=(t,f,sm,v)=>{const b=mk("button"),r=mk("span","row"),a=mk("span","",T(t));if(sm)a.append(mk("small","",T(sm)));r.append(a);if(v!=null)r.append(mk("em","",T(v)));b.append(r);b.onclick=f;lst.append(b)};
 if(k==="nights")nightsPage(p);
 if(k==="leave"){p.append(mk("p","s",T(UI.exitD)));const x=mk("div","exit");x.append(go("/juegos/",UI.gamesAll,"main"),go("/",UI.homeAll,"sec"));p.append(x)}
 if(k==="fresh"){p.append(mk("p","s",T(UI.freshD)));const x=mk("div","acts"),a=mk("button","main",T(UI.cont)),b=mk("button","sec",T(UI.freshY));a.onclick=()=>{closeP();resume()};b.onclick=()=>{closeP();begin(want)};x.append(a,b);p.append(x)}
 if(k==="pause"){it(UI.how,()=>panel("how","pause"));it(UI.log,()=>panel("log","pause"));it(UI.know,()=>panel("know","pause"));it(UI.replay,()=>panel("replay","pause"));it(UI.set,()=>panel("set","pause"));it(UI.quit,()=>{closeP();menu()},UI.saved);p.append(lst);const x=mk("div","exit");x.append(mk("h3","",T(UI.exit)),mk("p","s",T(UI.exitD)),go("/juegos/",UI.gamesAll,"sec"),go("/",UI.homeAll,"sec"));p.append(x)}
 if(k==="how"){const d=mk("div","how");UI.howL.concat(HOOK&&HOOK.verb?[{t:HOOK.verb.t,d:HOOK.verb.how}]:[]).forEach(h=>{const x=mk("div");x.append(mk("b","",T(h.t)),mk("span","",T(sv.calm&&h===UI.howL[2]?UI.howHC:h.d)));d.append(x)});p.append(d)}
 if(k==="set"){const tg=(t,key,def,sm)=>it(t,()=>{sv[key]=(sv[key]==null?def:sv[key])?0:1;if(key==="snd"){if(S.on)S.start();else{if(S.c)S.c.suspend();vids.forEach(v=>v.muted=true)}}save();lang();panel("set",from)},sm,(sv[key]==null?def:sv[key])?UI.on:UI.off);tg(UI.snd,"snd",1,L?UI.voice:0);tg(UI.calm,"calm",0,UI.calmD);tg(UI.big,"big",0);it(UI.lang,()=>{flip();panel("set",from)});p.append(lst)}
 if(k==="log"){const d=mk("div","say");N.talk.forEach(t=>d.append(t.b?mk("p","b",T(t.b)):t.n?mk("p","s",T(t.n)):mk("p","a"+(t.h?" h":""),T(t.a))));p.append(d);setTimeout(()=>p.scrollTop=p.scrollHeight)}
 if(k==="know")p.append(mk("p","s",T(UI.treeD)),trees());
 if(k==="replay"){N.snaps.forEach((s,i)=>{if(s)it([hhmm(JSON.parse(s).min)+"  "+T(BEATS[i].d),hhmm(JSON.parse(s).min)+"  "+T(BEATS[i].d)],()=>rewind(i))});p.append(lst)}
 if(k==="chap"){const c=mk("div","cards");CHAPTERS.forEach((q,i)=>{const on=!!capOf(i+1),b=mk("button",on?"":"soon"),im=mk("img");im.src=`img/${q.i}.jpg`;im.alt="";b.append(im,mk("b","",`${i+1}. ${T(q.t)}`),mk("small","",T(q.d)),mk("em","",!on?T(UI.soon):`${T(UI.best)}: ${ended(i+1)} ${T(UI.of)} ${Object.keys(capOf(i+1).ENDS).length}`));if(!on)b.setAttribute("aria-disabled","true");else b.onclick=()=>{closeP();want=i+1;sv.cur?panel("fresh"):begin(want)};c.append(b)});p.append(c)}
 const f=p.querySelector(".lst button,.cards button,header button");if(f)f.focus({preventScroll:true})}
function trees(){const d=mk("div","trees"),K=new Set([...sv.k,...(N?N.k:[])]),Y=new Set([...sv.y,...(N?N.learned:[])]),one=(root,ids,has,col)=>{const R=Math.ceil(ids.length/2),h=26+R*21,g=ids.map((id,i)=>{const x=i%2?74:26,y=30+(i>>1)*21,on=has.has(id),py=i>1?y-21:10,px=i>1?x:50;return[`<path d="M${px} ${py}C${px} ${(py+y)/2} ${x} ${(py+y)/2} ${x} ${y}" fill="none" stroke="${on?"#ffb24d":"#8f8379"}" stroke-width=".5" ${on?"":'stroke-dasharray="1.4 1.4"'}/>`,`<circle cx="${x}" cy="${y}" r="2.6" fill="${on?col:"#0b0a0c"}" stroke="${on?col:"#8f8379"}" stroke-width=".5" ${on?"":'stroke-dasharray="1 1"'}/><text x="${x}" y="${y+7.6}" text-anchor="middle" class="${on?"":"f"}" stroke="#0b0a0c" stroke-width="1.6" paint-order="stroke">${T(on?SHORT[id]:UI.fog)}</text>`]});return`<svg viewBox="0 0 100 ${h}" role="img" aria-label="${T(root)}">${g.map(q=>q[0]).join("")}<circle cx="50" cy="10" r="3.2" fill="#fff1d6"/><text x="50" y="4" text-anchor="middle" class="t">${T(root)}</text>${g.map(q=>q[1]).join("")}</svg>`};d.innerHTML=one(UI.you,Object.keys(W),Y,"#ff2d9b")+one(UI.her,Object.keys(FACTS),K,"#ffb24d");return d}

/* ---------- controls ---------- */
$("#vL").onclick=look2;$("#vQ").onclick=()=>choose(B().s);$("#pz").onclick=pause;
/* in the middle of the night the studio name asks first: it sits next to the clock and a finger can slip */
$("#top .mk").addEventListener("click",e=>{if(G.classList.contains("play")&&!P&&!e.metaKey&&!e.ctrlKey){e.preventDefault();pause("leave")}});
$("#g").addEventListener("click",e=>{if(!e.target.closest("button")&&!P&&["say","answer","out","peek"].includes(phase)&&skip)skip()});
addEventListener("keydown",e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==="Escape"){if(P&&P!=="pause"&&P!=="leave"){back2?panel(back2):closeP()}else if(phase==="look")look2();else pause();return}if(P)return;if(e.code==="Space"){if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#opts,#menu,#end,#bo,#msg,#arrive,#door"))return;e.preventDefault();if(!e.repeat&&phase==="ask"){sv.calm&&H?H.down=false:grab()}else if(!e.repeat&&["say","answer","out","peek"].includes(phase)&&skip)skip();return}if(phase==="ask"){const i="1234".indexOf(e.key);if(i>=0&&cur[i])return choose(cur[i]);if(/^e$/i.test(e.key)&&can("vQ"))return choose(B().s)}if((phase==="ask"||phase==="look")&&/^q$/i.test(e.key))look2()});
addEventListener("keyup",e=>{if(e.code==="Space")up()});
document.addEventListener("visibilitychange",()=>{if(S.c&&S.on)document.hidden?S.c.suspend():S.c.resume();if(document.hidden&&!P)pause()});
addEventListener("resize",()=>{fit();if(N&&!$("#hud").hidden)hud()});
fit();lang();menu();
/* a link ending in ?play goes straight to the friend's message: one tap and you are on the roof */
if(/[?&]play\b/.test(location.search)&&!sv.cur){$("#arrive").dataset.d=1;sv.tut.done?book():first()}
