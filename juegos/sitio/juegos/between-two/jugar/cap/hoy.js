"use strict";
/* Today's line. One a day, about a minute, made from your own nights. First, the lines you misheard and never asked about:
   you say which of your photos bent it, and you finally hear what she said. Then, lines you did hear, as somebody with other
   photos would have heard them. At the end she asks when you'll be back, and remembers it. Everything stays in this browser.
   Nothing is lost by not coming back: no streak, no countdown, no blame. Loads after hilo.js. */
(()=>{
const X={
 btn:["Today's line","La frase de hoy"],new_:["One minute","Un minuto"],tmw:["Heard. There's another one tomorrow","Ya la oíste. Mañana hay otra"],all:["She wrote to you","Te escribió"],
 own:["You heard this on night #, and you never asked:","Esto oíste en la noche #, y nunca le preguntaste:"],oq:["Which of your photos bent it?","¿Cuál de tus fotos la torció?"],
 q1:["Salomé said something to you on night #. Someone with other photos would have heard this:","Salomé te dijo algo en la noche #. Alguien con otras fotos habría oído esto:"],q2:["Which photo is that person carrying?","¿Qué foto trae esa persona?"],
 ok:["That's the one.","Ésa es."],no:["It was this one.","Era ésta."],real:["What she really said","Lo que sí te dijo"],
 fine:["There's another one tomorrow.","Mañana hay otra."],more:["That's all of them so far. The next night brings more.","Son todas las que hay hasta aquí. La noche que sigue trae más."],end:["You've heard them all. She'll keep writing now and then.","Ya las oíste todas. Ella te va a seguir escribiendo."],
 kept:["The ones you've heard","Las que ya oíste"],back:["Go back","Volver"],at:["Salomé, today","Salomé, hoy"],
 when:["When are you coming back tomorrow?","¿Mañana a qué hora vuelves?"],h:[["In the morning","En la mañana"],["In the afternoon","En la tarde"],["At night","En la noche"],["I don't know","No sé"]],
 said:[["Morning, then. I'll be the one with bread.","En la mañana, entonces. Yo soy la que trae pan."],["In the afternoon, then. It's the hour with the worst noise. I like it.","En la tarde, entonces. Es la hora con el peor ruido. Me gusta."],["At night, then. That's when I hear best.","En la noche, entonces. Es cuando mejor oigo."],["Good answer. People always say an hour and then they invent a bus.","Buena respuesta. La gente siempre dice una hora y luego inventa un camión."]]};
const P=[["morning","en la mañana"],["afternoon","en la tarde"],["night","en la noche"]];
/* what she says when you're back, by what you told her and when you came. The person playing gave the hour; the clock of the device does the rest */
const BACK={
 on:[["You said morning, and it's morning. I'm writing that down.","Dijiste que en la mañana, y es la mañana. Lo voy a anotar."],["You said afternoon, and here you are. I'm writing that down.","Dijiste que en la tarde, y aquí estás. Lo voy a anotar."],["You said at night, and it's night. I'm writing that down.","Dijiste que en la noche, y es de noche. Lo voy a anotar."]],
 off:[["You said morning. This isn't morning. It counts anyway.","Dijiste que en la mañana. Esto no es la mañana. Cuenta de todos modos."],["You said afternoon. This isn't afternoon. It counts anyway.","Dijiste que en la tarde. Esto no es la tarde. Cuenta de todos modos."],["You said at night. This isn't night. It counts anyway.","Dijiste que en la noche. Esto no es de noche. Cuenta de todos modos."]],
 dunno:["You said you didn't know. Me neither. Good timing.","Dijiste que no sabías. Yo tampoco. Llegaste bien."],
 late:["You said tomorrow and it took you a little longer. So does the five o'clock bus.","Dijiste mañana y tardaste tantito más. El camión de las cinco también."]};
/* lines whose twist gives away the photo behind it and that she says the same way to everybody */
const ALL=[[1,"sit"],[1,"ride"],[1,"loss"],[1,"city"],[1,"rain"],[1,"end"],[2,"c2_eleven"],[2,"c2_mic"],[2,"c2_bus"],[3,"c3_glasses"],[4,"c4_nine"],[4,"c4_door"],[4,"c4_cut"],[4,"c4_chair"],[5,"c5_offer"],[5,"c5_father"],[5,"c5_you"],[5,"c5_read"]];
/* she writes when things are good between you: a sound from her day. [text, from night] */
const HER=[
 [["My neighbor learned a song on the trumpet. One. The same one.","Mi vecino aprendió una canción en la trompeta. Una. La misma."],1],
 [["Did you know elevators sigh? Listen to yours.","¿Sabías que los elevadores suspiran? Oye el tuyo."],1],
 [["It rained for four minutes and I didn't have my recorder. Story of my life.","Llovió cuatro minutos y yo sin grabadora. Así es mi vida."],1],
 [["A man just apologized to a dog on the street. I have it recorded.","Un señor le acaba de pedir perdón a un perro en la calle. Lo tengo grabado."],1],
 [["There's a cricket in my bathroom. I set up a mic and it went quiet. Very professional.","Hay un grillo en mi baño. Le puse micrófono y se calló. Muy profesional."],1],
 [["A bus just braked in tune. Nobody clapped.","Un camión acaba de frenar afinado. Nadie aplaudió."],2],
 [["Keys sound different when you're coming home than when you're leaving. Try it.","Las llaves suenan distinto cuando llegas que cuando te vas. Haz la prueba."],1],
 [["The traffic light on my corner clicks before it changes. I win every time now.","El semáforo de mi esquina truena antes de cambiar. Ya siempre le gano."],1],
 [["Nobody honked on my whole block today. It lasted eleven seconds.","Hoy nadie tocó el claxon en toda mi cuadra. Duró once segundos."],1],
 [["My aunt Cuca sent me a six-minute voice note. For the first four she's looking for her phone.","Mi tía Cuca me mandó un audio de seis minutos. Los primeros cuatro está buscando su teléfono."],3],
 [["I recorded someone laughing alone at the store. It was me.","Grabé a alguien riéndose a solas en el súper. Era yo."],1],
 [["I recorded my room with nobody in it. You can hear me pretending I'm not there.","Grabé mi cuarto vacío. Se oye cómo finjo que no estoy."],1],
 [["I left the recorder on in my bag. Forty minutes of fabric. Some of my best work.","Se me quedó prendida la grabadora en la bolsa. Cuarenta minutos de tela. De lo mejor que he hecho."],1],
 [["My mom's fridge complains more than my mom. I didn't think it was possible.","El refri de mi mamá se queja más que mi mamá. No creí que se pudiera."],3]];
const clock=()=>new Date(Date.now()+(window.__dia||0)*864e5+(window.__hora||0)*36e5),now=()=>{const t=clock();return Math.round(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5)},part=()=>{const h=clock().getHours();return h>=5&&h<12?0:h>=12&&h<19?1:2};
const st=()=>sv.hoy&&Array.isArray(sv.hoy.s)?sv.hoy:(sv.hoy={d:0,s:[]}),mix=(a,b)=>(((a+1)*2654435761^(b+7)*40503)>>>0);
const beatOf=(n,id)=>(capOf(n)&&capOf(n).BEATS||[]).find(b=>b.id===id);
/* the photos you kept on the first night */
const mine=()=>{const p=(((sv.cy||{})[1]||{}).past||{}).picks;return Array.isArray(p)&&p.length===3?p.map((j,i)=>({...BOOK[i].o[j],i:i*2+j+1})):null};
const PH=BOOK.flatMap((p,i)=>p.o.map((o,j)=>({w:o.w,t:o.t,i:i*2+j+1})));
/* everything there is to hear from the nights you have finished */
function pool(){const d=nightsDone(),m=mine(),a=[],b=[];d.forEach(n=>{const t=note(n);if(!t)return;t.log.forEach(o=>{if(!m||o.c||o.s||o.f||!o.h||!o.t||!m.some(p=>p.w===o.w))return;const id=o.id||((capOf(n).BEATS||[]).find(x=>x.h&&x.h[0]===o.h[0])||{}).id;if(id)a.push({n,id,k:1,h:o.h,t:o.t,w:o.w})})});
 ALL.forEach(([n,id])=>{const t=note(n),x=beatOf(n,id);if(!d.includes(n)||!x||t&&t.p&&!t.p.includes(id)||a.some(y=>y.id===id)||m&&m.some(p=>p.w===x.w))return;b.push({n,id,k:0,h:x.h,t:x.t,w:x.w})});
 return[a,b]}
const left=()=>{const s=st().s,g=l=>l.filter(o=>!s.some(x=>x.id===o.id&&x.k===o.k)),[a,b]=pool();return[g(a),g(b)]};
const fresh=()=>st().d!==now(),any=()=>{const[a,b]=left();return a.length+b.length>0};
/* yours and somebody else's take turns, so the photo is never the same trick twice in a row */
function pick(){const s=st(),h=now(),[a,b]=left(),turn=s.s.length?s.s[s.s.length-1].k:0,l=turn?(b.length?b:a):(a.length?a:b);return l.length?l[mix(h,3)%l.length]:null}
function photos(o){if(o.k)return mine();const h=now(),one=k=>{const a=PH.filter(p=>p.w===k);return a[mix(h,k.length)%a.length]},r=Object.keys(W).filter(k=>k!==o.w);r.splice(mix(h,11)%3,1);return[one(o.w),...r.map(one)].map((p,i)=>[mix(h,i*5+1),p]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
const good=()=>{const d=nightsDone(),n=d[d.length-1],k=nightEnd(n);return d.length===5?/^(stay|along|far)_ok$/.test(nightEnd(5)):!!(k&&capOf(n).ENDS[k].win)};
const letter=()=>{if(!good())return null;const d=nightsDone(),top=d[d.length-1],a=HER.filter(m=>m[1]<=top);return a[now()%a.length][0]};
/* you told her when you'd be back: this is what she says when you are */
const greet=()=>{const v=st().v,d=now();if(!v||d<=v.d||!good())return null;return d>v.d+1?BACK.late:v.h===3?BACK.dunno:BACK[v.h===part()?"on":"off"][v.h]};
SC.push("#hoy");const box=mk("section");box.id="hoy";box.hidden=true;G.append(box);let cur=null;
const page=(...a)=>{const d=mk("div","hy");d.append(...a.filter(Boolean));box.textContent="";box.append(d);box.scrollTop=0;return d},num=(t,n)=>t.map(x=>x.replace("#",n)),bubble=t=>{const b=mk("div","bub");b.append(mk("b","",T(X.at)),mk("span","",T(t)));return b};
function open(){run++;inter=null;S.start();cut();const r=run,s=st();if(s.v&&s.v.d<now()){s.v=null;save()}/* the menu already said hello */const o=fresh()?pick():s.d===now()&&s.s.length?s.s[s.s.length-1]:null;if(o)load(o.n);N=null;cur={o,r};only("#hoy");setPhase("hoy");const b=o&&beatOf(o.n,o.id)||{};
 cls("bent",!!o&&fresh());show(o?b.hf||b.f||"base":"base");if(o)warm([o.id]);!o?letterOnly():fresh()?ask():told(0)}
function letterOnly(){const m=letter(),q=mk("button","main",T(X.back)),g=mk("div","acts on"),n=nightsDone().length;q.onclick=menu;g.append(q);page(mk("h2","",T(X.btn)),m?bubble(m):null,mk("p","s fi",T(n<5?X.more:X.end)),g,list());cur.redo=letterOnly;q.focus({preventScroll:true})}
function ask(){const{o,r}=cur,ph=photos(o),g=mk("div","fo");S.tone(92,2,.07,"triangle",58);
 const d=page(mk("h2","",T(X.btn)),mk("p","s",T(num(o.k?X.own:X.q1,o.n))),mk("p","he",T(o.h)),mk("p","s q",T(o.k?X.oq:X.q2)),g);
 ph.forEach(p=>{const x=mk("button","fx"),im=mk("img");im.src=`img/m${p.i}.jpg`;im.alt="";x.append(im,mk("span","",T(p.t)));x.onclick=()=>{if(r!==run||cur.pk)return;const ok=p.w===o.w;cur.pk=p.i;const s=st();s.d=now();cur.o={...o,ok:ok?1:0,m:(ok?p:ph.find(z=>z.w===o.w)).i};s.s=[...s.s,cur.o].slice(-60);save();ok?S.good():S.tick();told(1)};g.append(x)});
 const q=mk("button","bk",T(X.back));q.onclick=menu;d.append(q);cur.redo=ask}
/* the answer: whose photo it was, and her own voice saying the line */
async function told(first){const{o,r}=cur,b=beatOf(o.n,o.id)||{},im=mk("img"),who=mk("div","wh"),x=mk("div");im.src=`img/m${o.m}.jpg`;im.alt="";x.append(mk("b","",T(o.ok?X.ok:X.no)),mk("p","",T(o.k?W[o.w]:THEY[o.w])));who.append(im,x);
 const l=mk("p","re",T(o.t)),g=mk("div","acts on"),q=mk("button","main",T(X.back)),m=letter();q.onclick=menu;g.append(q);
 page(mk("h2","",T(X.btn)),who,mk("p","s",T(X.real)),l,m?bubble(m):null,m?back():null,mk("p","s fi",T(any()?X.fine:nightsDone().length<5?X.more:X.end)),g,list());cur.redo=()=>told(0);cls("bent",0);show(b.f||"base");if(!first)return;
 await near4(o.id);if(r!==run)return;const same=b.t&&T(b.t)===T(o.t),t=same?play(o.id,{}):null;if(!t||!t.b)return;const z=box.querySelector(".re");kar(z,T(o.t),"re");S.duck(1);await wait(Math.max(100,(t.a-.25)*1000));if(r!==run)return;await follow(t,k=>r===run&&z.isConnected?(lit(z,k),true):false);lit(z,1);S.duck(0)}
const THEY={leave:["They hear goodbyes where there aren't any.","Oye despedidas donde no las hay."],judge:["They hear verdicts where there aren't any.","Oye sentencias donde no las hay."],hide:["They hear interrogations where there aren't any.","Oye interrogatorios donde no los hay."],fix:["They hear requests where there aren't any.","Oye encargos donde no los hay."]};
/* she asks, you answer, she keeps it */
function back(){const v=st().v,d=mk("div","vu"),done=v&&v.d===now(),g=mk("div","vb");d.append(mk("p","s",T(X.when)));const fin=i=>{g.textContent="";g.append(mk("p","di",T(X.h[i])));g.append(mk("p","s",T(X.said[i])))};if(done)fin(v.h);else X.h.forEach((t,i)=>{const b=mk("button","sec",T(t));b.onclick=()=>{st().v={d:now(),h:i};save();S.tick();fin(i)};g.append(b)});d.append(g);return d}
function list(){const s=st().s;if(s.length<2)return null;const z=mk("section","ls"),c=mk("div","cmp");z.append(mk("h3","",`${T(X.kept)}: ${s.length}`));[...s].reverse().slice(1).forEach(o=>{const x=mk("div","c");x.append(mk("p","h",T(o.h)),mk("p","",T(o.t)));c.append(x)});z.append(c);return z}
const wrap=(n,f)=>{const was=window[n];window[n]=function(...a){return f(was,...a)}};
wrap("lang",was=>{was();if(phase==="hoy"&&cur&&cur.redo)cur.redo()});
wrap("menu",was=>{cur=null;S.duck(0);const r=was(),d=nightsDone().length,f=fresh(),y=any(),hi=f&&d?greet():null;
 if(hi){let h=$("#hola");if(!h){h=mk("button","bub");h.id="hola";$("#mn").before(h)}h.textContent="";h.append(mk("b","",T(X.at)),mk("span","",T(hi)));h.onclick=open}
 if(d&&(y||st().s.length)&&(y||!f||letter())){const b=mk("button","",T(X.btn));b.id="mhoy";b.append(mk("span","new"+(f?"":" ya"),T(!f?(y?X.tmw:X.kept):y?X.new_:X.all)));b.onclick=open;const m=$("#mn"),nn=nextNight(),k=(sv.cur?1:0)+(nn&&!(sv.cur&&JSON.parse(sv.cur).cap===nn)?1:0)+(d===5?1:0);m.insertBefore(b,m.children[Math.min(k,m.children.length)]||null)}return r});
/* the title screen was drawn before this file arrived: draw it again with her on it */
if(phase==="menu")menu();
window.Hoy={open,pick,photos,pool,left,ALL,HER,now,letter,greet};
})();
