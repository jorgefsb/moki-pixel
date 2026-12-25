/* The paper: a creased sheet, three ruled lines, ink that writes itself. Global `Papel`. No libraries.
   mount(parent,{lang,onTap}) set(lines) write(lines,i,crossed) sign(text) year(el,rows) lang(l) show(b) skip() sfx */
const Papel=(()=>{
const NS="http://www.w3.org/2000/svg",UI={paper:["The paper","El papel"],heard:["as you heard it","como lo oíste"],tap:["Tap to read it","Tócalo para leerlo"],key:[[["Brown","Café"],["what she needs","lo que ella necesita"],"her"],[["Blue","Azul"],["what you need","lo que tú necesitas"],"you"],[["Black","Negro"],["for both of you","para ella y para ti"],"both"]]};
let L=0,root,at,dim,sheet,fly,inn,rows,foot,num,btn,live,keyEl,tapEl,penEl,opt={},lines=[],open=false,run=null,folded=false,signed=null,R=1.3;
const was={},years=new Set(),sfx={};
const T=t=>Array.isArray(t)?(t[L]!=null?t[L]:t[0]):t==null?"":String(t);
const mk=(n,c,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t!=null)e.textContent=t;return e};
const sv=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
const calm=()=>!!window.__fast||matchMedia("(prefers-reduced-motion:reduce)").matches;
const snd=(k,...a)=>{try{(Papel.sfx||{})[k]&&Papel.sfx[k](...a)}catch(e){console.error(e)}};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return h};

/* ---------- the paper itself: real folds, lit from the upper left like the bulb on the roof ---------- */
function outline(x,w,h,r,torn){ // the silhouette: cut sides, a top torn out of a notebook
 const j=(n,a)=>{let v=0;return()=>v=v*.6+(r()-.5)*a};let q=j(0,w*.0035);x.beginPath();x.moveTo(w*.006,h*.03);
 if(torn){const n=23,s=w*.985/n,b=h*.028,R=s*.23;let X=w*.0075;
  for(let i=0;i<n;i++){const c=X+s*(i+.5),rip=r();x.lineTo(c-s*.5,b*(.2+r()*.35));for(let k=1;k<4;k++)x.lineTo(c-s*.5+k*(s*.5-R)/4,b*(.12+r()*.42));
   if(rip<.3){x.lineTo(c-R,b*(.3+r()*.4));x.lineTo(c-R*.7,b*1.05);x.arc(c,b*1.05,R,Math.PI*.95,0,true)}else{x.lineTo(c-R*.42,b*(.2+r()*.3));x.arc(c,b*1.05,R,Math.PI*1.38,-Math.PI*.38,true);x.lineTo(c+R*.42,b*(.2+r()*.3))}
   for(let k=3;k>0;k--)x.lineTo(c+s*.5-k*(s*.5-R)/4,b*(.12+r()*.42))}}
 x.lineTo(w*.994,h*.02);
 for(let i=1;i<=30;i++)x.lineTo(w*.994+q(),h*(.02+.935*i/30));
 x.lineTo(w*.962,h*.993);for(let i=29;i>=0;i--)x.lineTo(w*(.006+.95*i/30),h*.993+q());
 for(let i=29;i>0;i--)x.lineTo(w*.006+q(),h*(.02+.97*i/30));x.closePath()}
function bake(cv,sh,ratio,o){
 const r=rng(o.seed),W=900,H=Math.round(Math.min(2.6,Math.max(.4,ratio))*W),gw=300,gh=Math.round(H/3),old=!!o.old;
 cv.width=W;cv.height=H;const x=cv.getContext("2d"),Y=H/W,C=[];
 const add=(px,py,an,a,l,g,m)=>{const nx=-Math.sin(an),ny=Math.cos(an);C.push({nx,ny,c:nx*px+ny*py,a,l,g,m,px,py,an})};
 add(.5,Y*.525,.006,old?1.2:1.05,.2,null,1);add(.507,Y*.5,Math.PI/2+.008,old?.95:-.72,.16,null,1);
 if(old){add(.5,Y*.25,-.01,-.8,.14,null,1);add(.5,Y*.752,.012,-.9,.14,null,1)}
 for(let i=0;i<(old?46:38);i++){const p=C[Math.floor(r()*C.length)],q=C[Math.floor(r()*C.length)];
  add(.04+r()*.92,Y*(.04+r()*.92),r()*Math.PI,(r()<.5?-1:1)*(.25+r()*.6)*(old?1:.92)*(i<9?1.1:.85),i<9?.08+r()*.12:.025+r()*.055,[[p,r()<.5?-1:1],[q,r()<.5?-1:1]],0)}
 const inside=(c,X,Z)=>{if(!c.g)return 1;let k=1;for(const[p,s]of c.g){const d=(p.nx*X+p.ny*Z-p.c)*s;k*=d>.02?1:d<-.004?0:(d+.004)/.024}return k};
 const im=x.createImageData(gw,gh),D=im.data,bl=[];for(let i=0;i<9;i++)bl.push([r(),r()*Y,.1+r()*.22,(r()-.5)*(old?.16:.07)]);
 for(let j=0,p=0;j<gh;j++)for(let i=0;i<gw;i++,p+=4){const X=(i+.5)/gw,Z=(j+.5)/gh*Y;let gx=0,gy=0;
  for(const c of C){const d=c.nx*X+c.ny*Z-c.c,ad=d<0?-d:d;if(ad>c.l*3.2)continue;const k=c.a*(d/(ad+.0028))*Math.exp(-ad/c.l)*inside(c,X,Z);gx+=k*c.nx;gy+=k*c.ny}
  let e=(gx*-.62+gy*-.8);e=e/(1+Math.abs(e)*.35);
  const zz=Z/Math.max(1,Y*(old?1.5:1.1));let v=(old?1.14:1.1)-(old?.4:.5)*Math.hypot((X-.2)*.95,(zz+.06)*.95)+e*(old?.15:.135);for(const b of bl){const d=((X-b[0])**2+(Z-b[1])**2)/(b[2]*b[2]);if(d<4)v+=b[3]*Math.exp(-d)}
  const ed=Math.min(X,1-X,Z,Y-Z);v-=old?.2*Math.exp(-ed/.045):.09*Math.exp(-ed/.02);
  const m=Math.max(0,Math.min(1,(v-.42)/.72)),s=m*m*(3-2*m)*.35+m*.65;
  const lo=old?[138,92,50]:[152,112,82],mi=old?[211,166,102]:[214,180,132],hi=old?[245,211,146]:[255,238,204];
  for(let k=0;k<3;k++)D[p+k]=s<.5?lo[k]+(mi[k]-lo[k])*s*2:mi[k]+(hi[k]-mi[k])*(s-.5)*2;
  if(!old){const n=Math.max(0,X-.7)**2*Math.max(0,.6+e);D[p]+=n*110;D[p+1]-=n*150;D[p+2]+=n*140} // the neon next door, on the far edge
  D[p+3]=255}
 const s=document.createElement("canvas");s.width=gw;s.height=gh;s.getContext("2d").putImageData(im,0,0);x.imageSmoothingQuality="high";x.drawImage(s,0,0,W,H);
 // grain and fibres
 const g=document.createElement("canvas");g.width=g.height=180;const gx=g.getContext("2d"),gi=gx.createImageData(180,180);for(let i=0;i<gi.data.length;i+=4){const v=r()<.5?0:255;gi.data[i]=gi.data[i+1]=gi.data[i+2]=v;gi.data[i+3]=r()*(old?30:21)}gx.putImageData(gi,0,0);x.fillStyle=x.createPattern(g,"repeat");x.fillRect(0,0,W,H);
 for(let i=0;i<(old?520:380);i++){const a=r()*6.3,l=5+r()*20,X=r()*W,Z=r()*H;x.strokeStyle=r()<.55?`rgba(90,54,24,${.05+r()*.13})`:`rgba(255,250,230,${.08+r()*.18})`;x.lineWidth=.5+r()*.7;x.beginPath();x.moveTo(X,Z);x.quadraticCurveTo(X+Math.cos(a)*l*.5+(r()-.5)*7,Z+Math.sin(a)*l*.5+(r()-.5)*7,X+Math.cos(a)*l,Z+Math.sin(a)*l);x.stroke()}
 // the worn ridge of each crease: broken fibres on the lit side, a thread of shadow on the other
 for(const c of C){const dx=Math.cos(c.an),dy=Math.sin(c.an);let j=0;const lit=(c.a*(c.nx*-.62+c.ny*-.8))<0?1:-1;for(let t=-1.6;t<1.6;t+=.0075){j=j*.82+(r()-.5)*.0014;const X=c.px+dx*t+c.nx*j,Z=c.py+dy*t+c.ny*j;if(X<0||X>1||Z<0||Z>Y)continue;const k=inside(c,X,Z)*(c.m?1:Math.exp(-Math.abs(t)/.34));if(k<.05)continue;
   const seg=(o,st,w)=>{x.strokeStyle=st;x.lineWidth=w;x.beginPath();x.moveTo(X*W+c.nx*o,Z*W+c.ny*o);x.lineTo((X+dx*.0082)*W+c.nx*o,(Z+dy*.0082)*W+c.ny*o);x.stroke()};
   seg(1.3*lit,`rgba(70,36,14,${k*(c.m?.3:.17)*(.5+r()*.7)})`,c.m?1.8:1.2);seg(-.5*lit,`rgba(255,247,224,${k*(c.m?.6:.34)*(.25+r()*.9)})`,c.m?1.7:1.1);
   if(c.m&&r()<(old?.2:.09)){x.fillStyle=`rgba(255,248,228,${.25+r()*.4})`;x.fillRect(X*W+(r()-.5)*7,Z*W+(r()-.5)*7,1+r()*2.6,1+r()*1.6)}}}
 if(old){ // the coffee, and the years
  const cx=W*.8,cy=Math.min(H*.33,W*.3),R=W*.135;x.save();x.globalCompositeOperation="multiply";
  for(let k=0;k<5;k++){x.beginPath();for(let a=0;a<=6.3;a+=.045){const q=R+Math.sin(a*3+k)*2.4+Math.sin(a*7+k*2)*1.3+(k-2)*2.1;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.985)}x.strokeStyle=`rgba(122,66,22,${k==4?.2:.075})`;x.lineWidth=k==4?2.4:8-k;x.stroke()}
  for(let a=0;a<6.3;a+=.02){const w=Math.max(0,Math.sin(a*1.0+2.2)+.35+Math.sin(a*5)*.25);x.fillStyle=`rgba(104,50,14,${.085*w})`;x.beginPath();x.arc(cx+Math.cos(a)*(R+2),cy+Math.sin(a)*(R+2),3+w*5.5,0,7);x.fill()}
  const f=x.createRadialGradient(cx,cy,R*.2,cx,cy,R);f.addColorStop(0,"rgba(150,92,38,.05)");f.addColorStop(1,"rgba(150,92,38,.13)");x.fillStyle=f;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  for(let i=0;i<9;i++){const X=cx-R*(1.1+r()*1.4),Z=cy+R*(.3+r()*1.5),q=1.5+r()*r()*10;x.fillStyle="rgba(122,66,22,.13)";x.beginPath();x.arc(X,Z,q,0,7);x.fill();x.strokeStyle="rgba(96,46,14,.26)";x.lineWidth=1.2;x.stroke()}
  for(let i=0;i<46;i++){x.fillStyle=`rgba(112,62,24,${.08+r()*.16})`;x.beginPath();x.arc(r()*W,r()*H,.8+r()*r()*5,0,7);x.fill()}x.restore()}
 const cut=()=>outline(x,W,H,rng(o.seed+9),!o.back);
 x.globalCompositeOperation="destination-in";cut();x.fillStyle="#000";x.fill();x.globalCompositeOperation="source-atop";
 cut();x.strokeStyle="rgba(255,244,214,.42)";x.lineWidth=5;x.stroke();cut();x.strokeStyle="rgba(92,50,20,.34)";x.lineWidth=1.6;x.stroke();
 // the corner somebody kept folding
 {const a=W*.905,b=H-W*.082;let q=x.createLinearGradient(W*.915,H-W*.07,W*.95,H-W*.03);q.addColorStop(0,"rgba(60,28,10,0)");q.addColorStop(.42,"rgba(60,28,10,.26)");q.addColorStop(.5,"rgba(255,236,198,.5)");q.addColorStop(.62,"rgba(255,226,180,.2)");q.addColorStop(1,"rgba(70,34,14,.5)");x.fillStyle=q;x.beginPath();x.moveTo(a-W*.03,H);x.lineTo(W,b-W*.03);x.lineTo(W,H);x.fill()}
 x.globalCompositeOperation="source-over";
 if(sh){const P=.12,w=360,k=w/(1+2*P),h=k*Y;sh.width=w;sh.height=Math.round(h*(1+2*P));const z=sh.getContext("2d");z.fillStyle="#000";for(const[b,ox,oy,a]of[[30,9,15,.62],[8,3,5,.6]]){z.shadowColor=`rgba(0,0,0,${a})`;z.shadowBlur=b;z.shadowOffsetX=1000+ox;z.shadowOffsetY=oy;z.fillRect(k*P-1000+4,h*P+4,k-8,h-8)}}
 return cv}

/* ---------- ink ---------- */
/* a stroke made of many short pieces: the pen can press and lift, and only opacity moves */
function ink(svg,d,w,step){const p=sv("path",{d}),N=[];svg.append(p);const len=p.getTotalLength(),n=Math.max(8,Math.min(130,Math.round(len/(step||4))));p.remove();let a=p.getPointAtLength(0),A=null;const pts=[a];
 for(let i=1;i<=n;i++){const b=p.getPointAtLength(len*i/n),an=Math.atan2(b.y-a.y,b.x-a.x),t=i/n;let q=w*(.55+.75*Math.abs(Math.sin(an-.62)))*(t<.06?.5+t*8:t>.9?1-(t-.9)*6:1);A=A==null?q:A*.6+q*.4;
  const s=sv("path",{d:`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`,"stroke-width":A.toFixed(2)});svg.append(s);N.push(s);pts.push(b);a=b}
 return{seg:N,pts}}
const inkIn=(k,ms,delay)=>k.seg.forEach((s,i)=>play(s,[{opacity:0},{opacity:1}],{duration:18,delay:(delay||0)+ms*i/k.seg.length}));
function words(el,txt){const r=rng(hash(txt));txt.split(" ").forEach((w,i)=>{if(i)el.append(" ");const s=mk("span","pp-w",w);s.style.setProperty("--wy",((r()-.5)*.075).toFixed(3)+"em");s.style.setProperty("--wr",((r()-.55)*1.7).toFixed(2)+"deg");el.append(s)})}
const boxes=el=>[...el.querySelectorAll(".pp-w")].map(e=>({e,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}));
function strike(el){ // one hand-drawn stroke per written line, drawn inside the text itself
 el.querySelectorAll(".pp-ink").forEach(e=>e.remove());const b=boxes(el);if(!b.length)return[];const s=sv("svg",{class:"pp-ink","aria-hidden":"true"}),r=rng(hash(el.textContent)+3),ls=[];el.append(s);
 for(const q of b){const l=ls[ls.length-1];if(l&&Math.abs(l.y-q.y)<q.h*.5){l.b=q.x+q.w}else ls.push({y:q.y,h:q.h,a:q.x,b:q.x+q.w})}
 return ls.map(l=>{const a=l.a-5,z=l.b+7,m=l.y+l.h*.57,w=z-a,o=()=>(r()-.5)*l.h*.13;return ink(s,`M${a} ${m+l.h*.07}C${a+w*.2} ${m+o()-2} ${a+w*.32} ${m+o()} ${a+w*.5} ${m+o()}S${a+w*.85} ${m+o()} ${z} ${m-l.h*.1+o()}`,l.h*.085,7)})}
const rule=()=>{const s=sv("svg",{class:"pp-rule",viewBox:"0 0 100 5",preserveAspectRatio:"none","aria-hidden":"true"});s.append(sv("path",{d:"M0 2.2C14 1.8 27 2.7 49.6 2.9 50.4 3.4 52 2.5 66 2.4 80 2.2 90 2.7 100 2.3"}));return s};

/* ---------- time: everything can be finished at once ---------- */
function play(el,kf,o){if(!run||run.cut||!el.animate)return;const a=el.animate(kf,Object.assign({fill:"both",easing:"linear"},o));run.an.push(a);return a}
const wait=ms=>new Promise(ok=>{const k=run;if(!k||k.cut)return ok();const id=setTimeout(end,ms);function end(){clearTimeout(id);k.w.delete(end);ok()}k.w.add(end)});
function skip(){const k=run;if(!k||k.cut)return;k.cut=true;k.an.forEach(a=>a.cancel());root.classList.add("pp-now");[...k.w].forEach(f=>f())}
async function act(fn){while(run){skip();await run.done}const k=run={cut:calm(),an:[],w:new Set()};k.done=new Promise(r=>k.end=r);root.classList.add("pp-busy");if(k.cut)root.classList.add("pp-now");
 try{await fn(k)}finally{k.an.forEach(a=>a.cancel());root.classList.remove("pp-busy");run=null;void root.offsetWidth;if(!calm())root.classList.remove("pp-now");k.end()}}

/* ---------- the prop ---------- */
function place(){if(!root||!sheet)return;const p=root.clientWidth,q=root.clientHeight,w=sheet.offsetWidth,h=sheet.offsetHeight;if(!w||!p)return;const s=at.offsetWidth/w,H=h*s;
 sheet.style.setProperty("--ss",s.toFixed(4));sheet.style.setProperty("--sx",(at.offsetLeft+at.offsetWidth/2-p/2).toFixed(1)+"px");sheet.style.setProperty("--sy",(at.offsetTop+H/2-q/2).toFixed(1)+"px");
 tapEl.style.left=Math.min(at.offsetLeft+at.offsetWidth/2,p-tapEl.offsetWidth/2-6)+"px";tapEl.style.top=at.offsetTop+H+8+"px";sheet.style.setProperty("--bs",Math.min(1,(q-24)/h,(p-20)/w).toFixed(4));
 const k=h/w;if(Math.abs(k/R-1)>.04||!inn.tex.width){R=k;bake(inn.tex,inn.sha,k,{seed:41});if(folded)dressFold()}}
function legend(){tapEl.textContent=T(UI.tap);root.classList.toggle("pp-none",!lines.length);keyEl.textContent="";UI.key.forEach(k=>{const s=mk("span");s.append(mk("b","pp-"+k[2],T(k[0])),": "+T(k[1]));keyEl.append(s)})}
function count(){const n=lines.length;num.textContent=n+"/3"}
function label(){btn.setAttribute("aria-label",T(UI.paper));btn.setAttribute("aria-expanded",String(open));rows.setAttribute("aria-label",T(UI.paper))}
function row(l){const li=mk("li","pp-row");li.append(rule());if(!l){li.setAttribute("aria-hidden","true");return li}
 const c="pp-"+(l.heard?"heard":l.own==="her"||l.own==="you"?l.own:"both");
 if(was[l.id]){li.classList.add("pp-has");const d=mk("del","pp-scar");words(d,T(was[l.id]));li.append(d)}
 const p=mk("p","pp-t pp-now-t "+c);words(p,T(l.t));li.append(p);if(l.heard)li.append(mk("small","pp-tag",T(UI.heard)));return li}
function draw(){rows.textContent="";for(let i=0;i<3;i++)rows.append(row(lines[i]));rows.querySelectorAll(".pp-scar").forEach(strike);count();label();legend();place()}
function big(b){open=b;root.classList.toggle("pp-open",b);btn.setAttribute("aria-expanded",String(b))}
function unfold(){folded=false;root.classList.remove("pp-folded");const f=fly.querySelector(".pp-fold");if(f)f.remove()}
function tap(){root.classList.add("pp-read");if(run){skip();return}if(folded)unfold();if(calm())root.classList.add("pp-now");else root.classList.remove("pp-now");big(!open);if(opt.onTap)opt.onTap(open)}
const PEN='<defs><linearGradient id="pp-pb" x1="0" x2="1"><stop offset="0" stop-color="#6b4a2c"/><stop offset=".22" stop-color="#2a1a14"/><stop offset=".7" stop-color="#120b0c"/><stop offset="1" stop-color="#4a1838"/></linearGradient><linearGradient id="pp-pg" x1="0" x2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".35" stop-color="#e0a24a"/><stop offset="1" stop-color="#6e3f14"/></linearGradient><filter id="pp-ps" x="-60%" y="-20%" width="260%" height="150%"><feGaussianBlur stdDeviation="4"/></filter></defs><g transform="rotate(-58)" opacity=".42"><path d="M0 0L7-20 9-150H-7L-5-20z" fill="#1c0d05" filter="url(#pp-ps)" transform="rotate(118)"/></g><g transform="rotate(38)"><path d="M0 0C-1.5-7-6-14-5.4-25H5.4C6-14 1.5-7 0 0z" fill="url(#pp-pg)"/><path d="M0-1V-13" stroke="#4a2a0c" stroke-width=".9"/><circle cy="-14" r="1.3" fill="#3a200a"/><path d="M-5.4-25L-6.6-34H6.6L5.4-25z" fill="#1a1012"/><path d="M-6.6-34C-7.6-60-8.6-84-8.6-104H8.6C8.6-84 7.6-60 6.6-34z" fill="url(#pp-pb)"/><path d="M-8.8-104h17.6v6H-8.8z" fill="url(#pp-pg)"/><path d="M-8.6-104C-8.6-140-8-160-6-172-4-178 4-178 6-172 8-160 8.6-140 8.6-104z" fill="url(#pp-pb)"/><path d="M-5.2-40C-6-70-6.4-120-5-165" fill="none" stroke="#ffd9a0" stroke-width="1.3" opacity=".55" stroke-linecap="round"/></g><circle r="2" fill="#fff3cf"/>';

function mount(parent,o){opt=o||{};if(opt.lang!=null)L=opt.lang?1:0;if(root)root.remove();
 root=mk("div");root.id="pap";at=mk("div","pp-at");dim=mk("div","pp-dim");sheet=mk("div","pp-sheet");fly=mk("div","pp-fly");inn=mk("div","pp-in");
 inn.sha=mk("canvas","pp-sha");inn.tex=mk("canvas","pp-tex");inn.sha.width=inn.tex.width=0;rows=mk("ol","pp-rows");foot=mk("div","pp-foot");num=mk("span","pp-n");btn=mk("button","pp-btn");btn.type="button";live=mk("p","pp-sr");live.setAttribute("aria-live","polite");
 penEl=sv("svg",{class:"pp-pen","aria-hidden":"true"});penEl.innerHTML=PEN;rows.id="pp-rows";btn.setAttribute("aria-controls","pp-rows");
 const f=sv("svg",{width:0,height:0,"aria-hidden":"true",style:"position:absolute"});f.innerHTML='<filter id="pp-bleed" x="-3%" y="-10%" width="106%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter>';
 foot.append(num);inn.append(inn.tex,rows,foot,penEl);fly.append(inn.sha,inn);sheet.append(fly,btn);keyEl=mk("p","pp-key");keyEl.setAttribute("aria-hidden","true");tapEl=mk("p","pp-tap");tapEl.setAttribute("aria-hidden","true");root.append(f,at,dim,sheet,keyEl,tapEl,live);parent.append(root);
 btn.onclick=e=>{e.stopPropagation();tap()};dim.onclick=e=>{e.stopPropagation();if(open||run)tap()};
 btn.onkeydown=e=>{if(e.key==="Enter"||e.key===" "||e.key==="Escape")e.stopPropagation();if(e.key==="Escape"&&open)tap()};btn.onkeyup=e=>{if(e.key===" ")e.stopPropagation()};
 folded=false;signed=null;open=false;run=null;R=1e-3;root.classList.add("pp-now");draw();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!run&&!calm())root.classList.remove("pp-now")}));
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{place();if(!run)rows.querySelectorAll(".pp-scar").forEach(strike)});ro.observe(root);ro.observe(sheet)}else addEventListener("resize",place);
 if(!window.__fast){const i=()=>{if(root&&!run)backTex();else setTimeout(i,1500)};setTimeout(()=>window.requestIdleCallback?requestIdleCallback(i):i(),1200)}
 return root}
function clean(){signed=null;root.classList.remove("pp-signed");foot.querySelectorAll(".pp-sig,.pp-date").forEach(e=>e.remove());if(folded)unfold()}
function set(ls){if(run)skip();lines=(ls||[]).slice(0,3);const ids=lines.map(l=>l.id);for(const k in was)if(!ids.some(i=>String(i)===k))delete was[k];clean();draw()}
function penAt(kf,ms,delay){if(kf.length<2)return;play(penEl,kf,{duration:ms,delay:delay||0})}

/* the words arrive left to right under the nib; it lifts between them */
function writeText(p,ms){const b=boxes(p),row=p.offsetParent===inn?p:p.closest(".pp-row"),ox=p.offsetLeft+(row===p?0:row.offsetLeft+rows.offsetLeft),oy=p.offsetTop+(row===p?0:row.offsetTop+rows.offsetTop);
 let tot=0,ly=null;b.forEach(q=>{q.gap=ly==null?0:Math.abs(q.y-ly)>4?46:9;ly=q.y;tot+=q.gap+q.w});let t=0;const kf=[],r=rng(5);
 b.forEach(q=>{t+=q.gap;const a=t/tot,z=(t+q.w)/tot;t+=q.w;play(q.e,[{clipPath:"inset(-30% 108% -30% -12%)"},{clipPath:"inset(-30% -14% -30% -12%)"}],{duration:ms*(z-a),delay:ms*a});
  const n=Math.max(2,Math.round(q.w/9));for(let i=0;i<=n;i++){const u=i/n,X=ox+q.x+q.w*u,Y=oy+q.y+q.h*(.76-(i%2?.26+r()*.16:0));kf.push({offset:Math.min(1,a+(z-a)*u),transform:`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`,opacity:1})}});
 kf[0].offset=0;kf[kf.length-1].offset=1;penAt(kf,ms)}
function penOff(){const m=getComputedStyle(penEl).transform;play(penEl,[{transform:m,opacity:1},{transform:(m==="none"?"":m)+" translate(46px,34px)",opacity:0}],{duration:200,easing:"ease-in"})}
const say=l=>{live.textContent=T(l.t)+(l.heard?", "+T(UI.heard):"")};

function write(ls,i,crossed){return act(async k=>{
 root.classList.remove("pp-off");clean();const l=ls[i],prev=lines.length;lines=ls.slice(0,3);if(!l){draw();return}
 if(crossed)was[l.id]=crossed;else delete was[l.id];draw();num.textContent=prev+"/3";
 const li=rows.children[i],p=li.querySelector(".pp-now-t");let old;
 if(!k.cut){li.classList.add("pp-wait");if(crossed){old=mk("p","pp-t pp-both pp-old");words(old,T(crossed));li.append(old)}}
 const stay=open;big(true);await wait(430);
 if(crossed){snd("cross");if(!k.cut){const s=strike(old),n=s.length;s.forEach((q,j)=>{inkIn(q,250/n,j*260/n)});
   const rx=li.offsetLeft+rows.offsetLeft+old.offsetLeft,ry=li.offsetTop+rows.offsetTop+old.offsetTop,kf=[];s.forEach((q,j)=>q.pts.forEach((v,m)=>{if(m%4===0||m===q.pts.length-1)kf.push({offset:Math.min(1,(j+m/q.pts.length)/n),transform:`translate(${(rx+v.x).toFixed(1)}px,${(ry+v.y).toFixed(1)}px)`,opacity:1})}));penAt(kf,260)}
  await wait(330);
  if(!k.cut){play(old,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-62%) scale(.66)"}],{duration:210,easing:"ease-in"});const sc=li.querySelector(".pp-scar");play(sc,[{opacity:0},{opacity:1}],{duration:200,delay:70})}
  await wait(170)}
 snd("pen");const n=T(l.t).length,ms=Math.min(crossed?1000:1380,Math.max(920,n*25));
 li.classList.remove("pp-wait");const tag=li.querySelector(".pp-tag");if(!k.cut){if(tag)play(tag,[{opacity:0,clipPath:"inset(-20% 105% -20% 0)"},{opacity:1,clipPath:"inset(-20% -5% -20% 0)"}],{duration:200,delay:ms*.94});writeText(p,ms)}
 await wait(ms);if(!k.cut)penOff();count();say(l);await wait(tag?200:150);if(old)old.remove();
 if(!stay)big(false);await wait(crossed?380:410);
})}

/* two names that are nobody's letters */
const SIG=[()=>{let d="";for(let i=0;i<=150;i++){const t=i/150,a=t*Math.PI*2*4.6+.4,e=1.05-t*.62,x=22+t*136-Math.sin(a)*(17-t*9),y=36-(Math.cos(a*.5+.5)*22+Math.cos(a)*11)*e-t*4;d+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)}return[d,"M168 27C120 60 60 58 22 62 70 55 130 52 182 46"]},
 ()=>["M34 58C30 40 58 -2 70 7 80 16 40 62 52 60 66 54 78 22 88 25 96 30 74 58 86 54 96 48 100 34 108 36 114 40 104 54 114 50 124 44 128 38 136 41 144 46 160 38 192 14","M24 47C70 34 128 60 176 44"].flatMap(s=>s.split("M").filter(Boolean).map(v=>"M"+v))];
function signature(n){const s=sv("svg",{class:"pp-sig "+(n?"pp-b":"pp-a"),viewBox:"0 0 200 70",preserveAspectRatio:n?"xMaxYMax meet":"xMinYMax meet","aria-hidden":"true"});foot.append(s);s.k=SIG[n]().map(d=>ink(s,d,n?1.9:1.6,window.__fast?14:3));return s}
function penSig(s,ms){const w=s.clientWidth||s.getBoundingClientRect().width,h=s.clientHeight,z=Math.min(w/200,h/70),ox=foot.offsetLeft+(s.classList.contains("pp-b")?foot.offsetWidth*1.01-200*z:-foot.offsetWidth*.01),oy=foot.offsetTop+foot.offsetHeight-8*(parseFloat(getComputedStyle(root).getPropertyValue("--k"))||1)-70*z;
 const tot=s.k.reduce((a,b)=>a+b.seg.length,0);let t=0;const kf=[];s.k.forEach(k=>{inkIn(k,ms*k.seg.length/tot,ms*t/tot);k.pts.forEach((v,i)=>kf.push({offset:Math.min(1,(t+Math.min(i,k.seg.length))/tot),transform:`translate(${(ox+v.x*z).toFixed(1)}px,${(oy+v.y*z).toFixed(1)}px)`,opacity:1}));t+=k.seg.length});penAt(kf,ms)}
let backCv=null;const backTex=()=>backCv||(backCv=bake(mk("canvas"),null,R,{seed:77,back:1})); // made while nobody is looking, so the fold never stutters
function dressFold(){const f=fly.querySelector(".pp-fold");if(!f)return;f.querySelectorAll("canvas.pp-tex").forEach(c=>{const s=c.dataset.b?backTex():inn.tex;c.width=s.width;c.height=s.height;c.getContext("2d").drawImage(s,0,0)});const s=f.querySelector(".pp-sha2");s.width=inn.sha.width;s.height=inn.sha.height;s.getContext("2d").drawImage(inn.sha,0,0)}
function fold(){const f=mk("div","pp-fold"),half=mk("div","pp-half"),flap=mk("div","pp-flap"),front=mk("div","pp-face"),back=mk("div","pp-face pp-back"),copy=()=>{const c=inn.cloneNode(true);c.querySelector(".pp-pen").remove();c.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));return c},shade=()=>mk("div","pp-shade");
 f.setAttribute("aria-hidden","true");const t=mk("canvas","pp-tex");t.dataset.b=1;half.append(copy(),shade());front.append(copy(),shade());back.append(t,shade());flap.append(front,back);f.append(mk("canvas","pp-sha pp-sha2"),half,flap);fly.append(f);dressFold();folded=true;root.classList.add("pp-folded");return{f,flap,hs:half.lastChild,fs:front.lastChild,bs:back.lastChild,sh:f.firstChild}}
function sign(text){return act(async k=>{
 root.classList.remove("pp-off");clean();draw();big(true);await wait(460);
 for(let i=0;i<lines.length;i++){if(!k.cut){const g=mk("i","pp-glow"),li=rows.children[i];li.prepend(g);play(g,[{opacity:0,transform:"scaleX(.5)"},{opacity:1,transform:"none",offset:.4},{opacity:0,transform:"scaleX(1.08)"}],{duration:720,easing:"ease-out"}).finished.catch(()=>{}).then(()=>g.remove())}await wait(430)}
 root.classList.add("pp-signed");signed=text;
 for(let n=0;n<2;n++){snd("pen");const s=signature(n);if(!k.cut)penSig(s,n?620:820);await wait(n?640:860)}
 if(!k.cut)penOff();const t=T(text);if(t){const d=mk("p","pp-date",t);foot.append(d);play(d,[{clipPath:"inset(-20% 100% -20% 0)"},{clipPath:"inset(-20% -2% -20% 0)"}],{duration:480})}
 live.textContent=t;await wait(950);
 rows.querySelectorAll(".pp-glow").forEach(e=>e.remove());if(window.__fast){big(false);snd("fold");return}const o=fold();snd("fold");
 play(o.flap,[{transform:"rotateX(0deg)"},{transform:"rotateX(176deg)",offset:.86},{transform:"rotateX(180deg)"}],{duration:760,easing:"cubic-bezier(.5,.05,.3,1)"});
 play(o.fs,[{opacity:0},{opacity:.55}],{duration:380});play(o.bs,[{opacity:.6},{opacity:.6,offset:.45},{opacity:0}],{duration:760});play(o.hs,[{opacity:0},{opacity:.5,offset:.6},{opacity:.15}],{duration:760});
 play(o.sh,[{transform:"translateY(14%) scaleY(1.5)",opacity:.9},{transform:"none",opacity:1}],{duration:760,easing:"cubic-bezier(.5,.05,.3,1)"});
 await wait(1180);big(false);await wait(430)})}

/* ---------- a year later ---------- */
function yearDraw(y){const{el,rows:rs}=y;el.textContent="";el.classList.add("pp-year");const sha=mk("canvas","pp-sha"),tex=mk("canvas","pp-tex"),i=mk("div","pp-in"),ol=mk("ol","pp-rows");y.R=0;
 y.li=rs.map(r=>{const li=mk("li","pp-row"+(r.g?"":" pp-bad")),l=mk("div","pp-l"),p=mk(r.g?"p":"del","pp-t");if(!r.g)p.style.cssText="display:block;text-decoration:none";words(p,T(r.t));l.append(rule(),p);li.append(l,mk("p","pp-y",T(r.y)));ol.append(li);return li});
 i.append(ol);el.append(sha,tex,i);y.fit=()=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;if(Math.abs(h/w/(y.R||9e9)-1)>.04){y.R=h/w;bake(tex,sha,y.R,{seed:23,old:1})}if(w!==y.w||h!==y.h){y.w=w;y.h=h;el.querySelectorAll(".pp-bad .pp-t").forEach(strike)}};y.w=0;if(window.__fast)setTimeout(y.fit);else y.fit()}
async function year(el,rs){for(const y of years)if(y.el===el||!y.el.isConnected){years.delete(y);if(y.ro)y.ro.disconnect()}const y={el,rows:rs||[]};years.add(y);yearDraw(y);if(window.ResizeObserver){y.ro=new ResizeObserver(()=>y.fit());y.ro.observe(el)}
 const still=calm(),lis=y.li;if(!still)lis.forEach(l=>l.style.opacity=0);
 for(let i=0;i<lis.length;i++){if(!still)await new Promise(r=>setTimeout(r,i?350:200));if(!years.has(y))return;lis[i].style.opacity="";if(!still&&lis[i].animate){lis[i].animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.7,.2,1)"});lis[i].querySelectorAll(".pp-ink path").forEach((s,j,a)=>s.animate([{opacity:0},{opacity:1}],{duration:20,delay:240+260*j/a.length,fill:"backwards"}))}snd("row",!!rs[i].g)}}

function lang(l){L=l?1:0;if(root){if(run)skip();const s=signed,f=folded;draw();if(s!=null){const d=foot.querySelector(".pp-date");if(d)d.textContent=T(s)}if(f){unfold();fold()}}for(const y of years)if(y.el.isConnected)yearDraw(y);else years.delete(y)}
function show(b){if(!root)return;if(!b){if(run)skip();if(open)big(false)}root.classList.toggle("pp-off",!b)}
return{mount,set,write,sign,year,lang,show,skip,sfx,grow:big,get open(){return open}}})();
if(typeof window!=="undefined")window.Papel=Papel;
