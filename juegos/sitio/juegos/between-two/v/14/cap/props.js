"use strict";
/* the few things a chapter shows its own way. chapters.js explains the shape */
window.PROPS={
 /* 5: the paper with three lines */
 5:{on:0,ids:[],
  /* no car tonight: the clock is midnight. The strings are hers only while chapter 5 is on */
  words(){const W={here:["It's almost midnight","Ya casi es medianoche"],waits:["The island waits","La isla espera"]};for(const k in W){let v=UI[k];const d=Object.getOwnPropertyDescriptor(UI,k);if(d&&d.get&&d.get.c5)continue;const g=()=>CH.n===5?W[k]:d&&d.get?d.get():v;g.c5=1;if(d&&d.get)Object.keys(d.get).forEach(x=>g[x]=1);Object.defineProperty(UI,k,{configurable:true,enumerable:true,get:g,set(x){d&&d.set?d.set(x):v=x}})}},
  mount(N){this.words();if(!this.on){this.on=1;Papel.mount($("#g"),{lang:L});Object.assign(Papel.sfx,{pen:()=>S.tone(1500,.5,.012,"sawtooth",900),cross:()=>S.tone(700,.25,.02,"sawtooth",300),fold:()=>S.tone(240,.3,.05,"triangle",120),row:g=>g?S.good():S.bad()})}Papel.lang(L);Papel.set(HOOK.tray(N));Papel.show(true)},
  beat(){Papel.show(true)},
  before(N,c){this.ids=N.paper.slice();if(c&&c.line)sv.tut.pen=1},
  tip(N,n,cur){if(!n.pen&&N.i<3&&cur.some(c=>c.pen))return["New: the pen. That line goes on the paper instead of an answer. Only three fit, and they decide how this ends.","Nuevo: la pluma. Ese renglón va al papel, en lugar de contestar. Nada más caben tres, y de ellos depende el final."];if(n.pen&&!n.ink&&N.paper.length){n.ink=1;return["Brown ink is for her. Blue is for you. The paper needs both. Black counts for both.","La tinta café es de ella. La azul, tuya. El papel necesita las dos. La negra vale por ambas."]}return null},
  async chosen(N,c){const P=N.paper,i=c.line?P.findIndex((l,k)=>l===c.line&&this.ids[k]!==l):-1,go=i>=0?Promise.resolve(Papel.write(HOOK.tray(N),i,N.gone?CAPS[5].LINES[N.gone].t:null)):null;if(go)await go;if(c.e&&P.length&&N.dir&&!/^(no|alone)$/.test(CAPS[5].ending(JSON.parse(JSON.stringify(N)),c.e)))await Papel.sign(["Signed, 23:59","Firmado, 23:59"])},
  off(){if(this.on)Papel.show(false)},
  lang(){if(this.on)Papel.lang(L)},
  end(at,N,k){Papel.show(false);const y=HOOK.epilogue(N,k);if(y.length){const s=mk("section"),d=mk("div","anio");s.append(mk("h3","",T(["One year later","Un año después"])),d);at.before(s);Papel.year(d,y.map(o=>({t:CAPS[5].LINES[o.line].t,y:o.t,g:o.g})))}
   const p=HOOK.spoon;if(p&&N.from&&N.from.spoon){const s=mk("section"),b=mk("button","sec",T(p.b)),l=mk("p","why");s.append(mk("h3","",T(p.t)),mk("p","s",T(p.d)),b,l);b.onclick=()=>{b.disabled=true;let i=0;const f=()=>{S.tone(620,.12,.09,"triangle",420);if(++i<9)setTimeout(f,i%4?320:640);else l.textContent=T(p.a)};S.start();f()};at.before(s)}}}
};
