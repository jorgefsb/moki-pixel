"use strict";
/* Between Two: your nights, side by side. Each finished night leaves a note in sv.nt[n]; this page adds them up,
   says what you tend to hear, and turns one misheard line into a picture you can keep. Loaded before game.js, used by it. */
const NT={oi:["Tonight you also heard","Hoy también oíste"],send:["I heard: “#”. She said: “@”. Your turn:","Yo oí: «#». Ella dijo: «@». Te toca:"],sendB:["Send this one to someone","Mandársela a alguien"],copied:["Copied. Paste it anywhere.","Copiado. Pégalo donde quieras."],
 five:["Your five nights","Tus cinco noches"],some:["Your nights","Tus noches"],of:["# of 5 played","Llevas # de 5"],
 see:["See your five nights","Ver tus cinco noches"],
 fin:["Five nights. You still mishear me. But now you ask.","Cinco noches. Todavía me oyes mal. Pero ya preguntas."],
 fin1:["Five nights. You still mishear me. Sometimes you ask.","Cinco noches. Todavía me oyes mal. A veces preguntas."],
 fin0:["Five nights. You never asked me what I really said.","Cinco noches. Nunca me preguntaste qué dije de verdad."],
 finX:["Five nights. And you're still here.","Cinco noches. Y aquí sigues."],
 play:["Hear her say it again","Oírla otra vez"],
 how:["How you hear her","Cómo la oyes"],
 sum:["You misheard her # times. You found out what she really said in @ of them.","La oíste mal # veces. En @ supiste qué dijo de verdad."],
 sum1:["You misheard her once, and found out what she really said.","La oíste mal una vez y supiste qué dijo de verdad."],
 sum0:["You misheard her # times. You never found out what she really said.","La oíste mal # veces. Nunca supiste qué dijo de verdad."],
 sum10:["You misheard her once, and never found out what she really said.","La oíste mal una vez y nunca supiste qué dijo de verdad."],
 all0:["You heard Salomé right every time.","A Salomé siempre la oíste bien."],
 top:{leave:["# times you heard a goodbye. She never said one.","# veces la oíste despedirse. Ninguna era despedida."],
  judge:["# times you heard a verdict. She never gave you one.","# veces oíste una sentencia. Ella nunca la dictó."],
  hide:["# times you heard an interrogation. She just wanted to talk.","# veces oíste un interrogatorio. Nada más quería platicar."],
  fix:["# times you heard her asking you to fix it. She wasn't.","# veces la oíste pedirte que lo arreglaras. No te estaba pidiendo eso."]},
 list:["Night by night","Noche por noche"],back:["Go back to this night","Volver a esta noche"],go:["Play this night","Jugar esta noche"],
 never:["You never found out what she really said.","Nunca supiste qué dijo de verdad."],never2:["You never found out what was really said.","Nunca supiste qué te dijeron de verdad."],none:["You heard all of it.","La oíste completa."],
 keep:["Keep one line","Quédate con una frase"],keepD:["Pick the one that made you laugh, or the one that stung.","Escoge la que te dio risa o la que te dolió."],
 other:["Another line","Otra frase"],save:["Save picture","Guardar imagen"],share:["Share","Compartir"],
 iH:["I heard","Yo oí"],sS:["She said","Ella dijo"],alt:["Picture with the line: ","Imagen con la frase: "],
 next:["Next: #","Sigue: #"],tap:["On a phone, you can also press and hold the picture to save it.","En el celular también puedes dejar el dedo sobre la imagen para guardarla."]};
/* misheard into plain nonsense: they count as a laugh, not as a habit */
const SILLY=/^(c5_why|c5_nights|c2_bread|c2_buzz)$/;
/* what one finished night leaves behind. Both languages are kept, so the page can switch */
function nightNote(k){const j=N.joke&&JOKE[N.joke],both=a=>[0,1].map(i=>{const s=(a&&a[i])||"";return j?s.replace(/\{joke\}/g,j[i]):s.replace(/,? ?\{joke\}/g,"")});
 if(!sv.nt||typeof sv.nt!=="object")sv.nt={};sv.nt[CH.n]={k,p:(N.path||[]).map(x=>x.id),log:N.log.map(o=>{const b=BEATS.find(x=>x.id===o.id);return b?{id:b.id,w:b.w,c:o.cleared?1:0,a:o.paid==null?null:o.paid,f:o.fun||SILLY.test(o.id)?1:0,s:b.who?1:0,h:both(o.fun&&FUN[b.id]?FUN[b.id].h:b.h),t:both(b.t)}:null}).filter(Boolean)};
 /* lines already cleared up stay, even if that night is played again and goes differently */
 const seen={};sv.fr=[...sv.nt[CH.n].log.filter(o=>o.c&&!o.s),...(Array.isArray(sv.fr)?sv.fr:[])].filter(o=>!seen[o.t[0]]&&(seen[o.t[0]]=1)).slice(0,60)}
/* nights played: with a note, or only an ending if they come from an older version */
const note=n=>{const t=sv.nt&&sv.nt[n];return t&&t.k&&Array.isArray(t.log)?t:null};
const nightEnd=n=>{const t=note(n),c=(sv.cy||{})[n];return t?t.k:c&&c.ends&&c.ends[n]||null};
const nightsDone=()=>[1,2,3,4,5].filter(n=>nightEnd(n)&&capOf(n)&&capOf(n).ENDS[nightEnd(n)]);
const nextNight=()=>{const d=nightsDone();return d.length?[2,3,4,5].find(n=>capOf(n)&&!d.includes(n)&&d.includes(n-1)):0};
const fill=(t,a,b)=>T(t).replace(/#/g,a).replace("@",b);
const nightTitle=n=>T(CHAPTERS[n-1].t);
/* the line that closes the five nights, by how often you asked */
function finSay(){const done=nightsDone(),hers=done.flatMap(n=>(note(n)||{log:[]}).log).filter(o=>!o.s),ok=hers.filter(o=>o.a==null?o.c:o.a).length;return!done.every(note)||!hers.length?"finX":!ok?"fin0":ok*2<hers.length?"fin1":"fin"}
/* and the count behind it, so the line is earned */
function finCount(){const done=nightsDone(),hers=done.flatMap(n=>(note(n)||{log:[]}).log).filter(o=>!o.s),ok=hers.filter(o=>o.a==null?o.c:o.a).length;return done.every(note)&&hers.length>1?fill(NT[ok?"sum":"sum0"],hers.length,ok):""}
let nUrl="";const nightsOff=()=>{if(nUrl)URL.revokeObjectURL(nUrl);nUrl=""};
function nightsPage(p){const done=nightsDone(),five=done.length===5,logs=done.flatMap(n=>(note(n)||{log:[]}).log),all=done.every(note),hers=logs.filter(o=>!o.s),/* asking is something you did, so a joke she cleared up by herself is not in here */ok=hers.filter(o=>o.a==null?o.c:o.a).length;
 if(!five)p.append(mk("p","s",fill(NT.of,done.length)));
 if(five){const say=!all||!hers.length?"finX":!ok?"fin0":ok*2<hers.length?"fin1":"fin",mute=say==="fin0",t=say!=="fin"||!TAKES.fin5?null:loc(TAKES.fin5),fg=mk("div","fin5"),im=mk("img"),q=mk("p","fq",T(NT[say]));im.src="img/"+(mute?"seria":"base")+".jpg";im.alt="";fg.append(im);
  if(t){const v=mk("video"),b=mk("button","sec",T(NT.play));v.playsInline=true;v.setAttribute("playsinline","");v.src=t.f;v.muted=!S.on;q.classList.add("wait");
   const off=()=>{q.classList.remove("wait");S.duck(0)},go=()=>{if(film)film.pause();S.duck(1);S.voice(v);v.currentTime=0;v.play().catch(off)};v.ontimeupdate=()=>{if(v.currentTime>t.a-.1)q.classList.remove("wait")};v.onplaying=()=>v.classList.add("on");v.onended=()=>S.duck(0);v.onerror=off;b.onclick=go;
   fg.append(v);const w=mk("div","fw");w.append(q,b);fg.append(w);go();setTimeout(()=>q.classList.remove("wait"),4500)}else fg.append(q);p.append(fg)}
 if(logs.length||done.some(note)){const s=mk("section"),c={};hers.filter(o=>!o.f).forEach(o=>c[o.w]=(c[o.w]||0)+1);const top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];s.append(mk("h3","",T(NT.how)));
  if(top&&c[top]>1)s.append(mk("p","big5",fill(NT.top[top],c[top])));s.append(mk("p","s",hers.length?fill(NT[hers.length===1?ok?"sum1":"sum10":ok?"sum":"sum0"],hers.length,ok):T(NT.all0)));p.append(s)}
 const ls=mk("section"),g=mk("div","nts");ls.append(mk("h3","",T(NT.list)),g);[1,2,3,4,5].forEach(n=>{if(!capOf(n))return;const k=done.includes(n)?nightEnd(n):null,d=mk("div","nt"+(k?"":" no")),im=mk("img"),x=mk("div"),e=k&&capOf(n).ENDS[k],lg=(note(n)||{}).log;im.src="img/"+CHAPTERS[n-1].i+".jpg";im.alt="";
  x.append(mk("b","",n+". "+nightTitle(n)));if(e)x.append(mk("em",e.win?"w":"",T(e.t)));
  if(lg){const o=lg.find(o=>o.f&&o.c&&!o.s)||lg.find(o=>o.c&&!o.s)||lg.find(o=>!o.s)||lg.find(o=>o.c)||lg[0];if(o)x.append(mk("p","h",T(o.h)),mk("p",o.c?"t":"z",T(o.c?o.t:o.s?NT.never2:NT.never)));else x.append(mk("p","z",T(NT.none)))}
  const b=mk("button","nbk",T(k?NT.back:NT.go));b.setAttribute("aria-label",b.textContent+": "+nightTitle(n));b.onclick=e=>{if(e.detail>1)return;closeP();want=n;sv.cur?panel("fresh"):begin(n)};x.append(b);d.append(im,x);g.append(d)});
 const pairs=(Array.isArray(sv.fr)?[...sv.fr]:[]).filter(o=>o&&o.h&&o.t).sort((a,b)=>b.f-a.f);
 if(pairs.length){const s=mk("section"),im=mk("img","card5"),a=mk("div","acts"),b1=mk("button","main"),b2=mk("button","sec",T(NT.other));let i=0,file=null,seq=0;b1.disabled=true;s.append(mk("h3","",T(NT.keep)),mk("p","s",T(NT.keepD)),im,a);
  const draw=async()=>{const q=++seq,o=pairs[i];im.alt=T(NT.alt)+T(o.h)+" "+T(o.t);const bl=await lineCard(o);if(q!==seq||!bl||!im.isConnected)return;nightsOff();nUrl=URL.createObjectURL(bl);im.src=nUrl;b1.disabled=false;file=new File([bl],"between-two.png",{type:"image/png"});
   const can=!!(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]}));b1.textContent=T(can?NT.share:NT.save);b1.onclick=()=>{if(can)navigator.share({files:[file],text:lineText(o)+" "+lineLink()}).catch(()=>{});else{const l=mk("a");l.href=nUrl;l.download="between-two.png";document.body.append(l);l.click();l.remove()}}};
  b2.onclick=()=>{i=(i+1)%pairs.length;draw()};b1.textContent=T(NT.save);a.append(b1);if(pairs.length>1)a.append(b2);if(matchMedia("(pointer:coarse)").matches)s.append(mk("p","s",T(NT.tap)));p.append(s);setTimeout(draw)}
 p.append(ls)}
/* what goes with a line when you send it: the two versions and a link that opens on the roof */
const lineLink=()=>GAME.site+GAME.page+"jugar/?play",lineText=o=>{const c=t=>T(t).replace(/\.$/,"");return T(NT.send).replace("#",()=>c(o.h)).replace("@",()=>c(o.t))};
/* a button that sends one line. The picture is made before the tap, because a phone only shares right after one */
function sender(b,o){let file=null;const can=()=>{try{return!!(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){return false}},txt=()=>lineText(o)+" "+lineLink();b.textContent=T(NT.sendB);
 setTimeout(()=>lineCard(o).then(x=>{if(x)file=new File([x],"between-two.png",{type:"image/png"})}).catch(()=>{}),300);
 b.onclick=async()=>{if(navigator.share)try{return await navigator.share(can()?{files:[file],text:txt()}:{text:txt()})}catch(e){if(e.name==="AbortError")return}/* refused: copy it instead */try{await navigator.clipboard.writeText(txt());b.textContent=T(NT.copied)}catch(e){const x=mk("p","s",txt());b.replaceWith(x)}}}
/* one line, as a 4:5 picture */
async function lineCard(o){const W=1080,H=1350,c=mk("canvas"),x=c.getContext("2d"),im=new Image(),hd=T(o.h),tx=T(o.t);c.width=W;c.height=H;im.src="img/"+(o.f?"risa":"base")+".jpg";
 await Promise.all([im.decode().catch(()=>{}),...["italic 400 60px Newsreader","400 60px Newsreader","600 30px 'Hanken Grotesk'","800 40px Outfit"].map(f=>document.fonts.load(f).catch(()=>{}))]);
 x.fillStyle="#0b0a0c";x.fillRect(0,0,W,H);if(im.naturalWidth){const h=800,s=h/im.naturalHeight,w=im.naturalWidth*s;x.drawImage(im,W/2-w*.51,0,w,h)}
 let g=x.createLinearGradient(0,330,0,800);g.addColorStop(0,"rgba(11,10,12,0)");g.addColorStop(1,"#0b0a0c");x.fillStyle=g;x.fillRect(0,330,W,480);g=x.createLinearGradient(0,0,0,190);g.addColorStop(0,"rgba(11,10,12,.72)");g.addColorStop(1,"rgba(11,10,12,0)");x.fillStyle=g;x.fillRect(0,0,W,190);
 const wrap=(t,f,w)=>{x.font=f;const r=[];let l="";t.split(" ").forEach(q=>{const n=l?l+" "+q:q;if(x.measureText(n).width>w&&l){r.push(l);l=q}else l=n});r.push(l);return r};
 let z=64,a,b;for(;z>34;z-=3){a=wrap("“"+hd+"”",`italic 400 ${z}px Newsreader`,W-190);b=wrap("“"+tx+"”",`400 ${z}px Newsreader`,W-190);if((a.length+b.length)*z*1.2<430)break}
 if(L){a[0]=a[0].replace("“","«");b[0]=b[0].replace("“","«");a[a.length-1]=a[a.length-1].replace(/”$/,"»");b[b.length-1]=b[b.length-1].replace(/”$/,"»")}
 const lh=z*1.2,all=(a.length+b.length)*lh+190;let y=H-150-all;const block=(lab,col,ls,font,ink)=>{const y0=y;x.fillStyle=col;x.font="600 32px 'Hanken Grotesk'";x.fillText(lab,120,y+30);y+=52;x.font=font;x.fillStyle=ink;ls.forEach(l=>{y+=lh;x.fillText(l,120,y-lh*.22)});x.fillStyle=col;x.fillRect(80,y0+4,6,y-y0-4);y+=43};
 block(T(NT.iH),"#ff5fb4",a,`italic 400 ${z}px Newsreader`,"#f6d7ea");block(T(NT.sS),"#ffb24d",b,`400 ${z}px Newsreader`,"#f7efe3");
 x.font="400 54px Newsreader";x.fillStyle="#f7efe3";x.fillText("Between Two",80,88);x.font="800 34px Outfit";let mx=80;[["MOK","#f4e8d5"],["I","#ff6b35"],[" Studio","#d0c4b3"]].forEach(([t,k])=>{x.fillStyle=k;x.fillText(t,mx,H-62);mx+=x.measureText(t).width});
 x.font="500 28px 'Hanken Grotesk'";x.fillStyle="#cbbdac";x.textAlign="right";x.fillText(GAME.site.replace("https://","")+"/juegos",W-80,H-64);
 x.font="400 24px 'Hanken Grotesk'";x.fillText(T(["Character and pictures made with AI","Personaje e imágenes hechos con IA"]),W-80,H-28);
 return new Promise(r=>{try{c.toBlob(r,"image/png")}catch(e){r(null)}})}
