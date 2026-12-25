"use strict";
/* Vuelta: a reason to come back to a game's questions. No design in here, like voz.js.
   const vu = Vuelta({game:"between-two", voz, ids:{n1a:3,n1b:3}})      // after voz.load()
   vu.nuevas()        -> marks left by others since you last looked. null: first visit, or the totals can't be read
   vu.nuevas("n1a")   -> the same, for one question
   vu.visto()         -> remembers what you have just seen. Call it when the totals are on screen
   vu.alDia()         -> you have finished looking: what you saw stops being new
   vu.apuesta("n1a",2)-> your bet: which answer has the most marks from everybody else
   vu.resuelve("n1a") -> null without a bet, or {r:"falta"|"empate"|"gana"|"pierde", i, top, n, de}
   vu.avisos()        -> bets that can be settled now and that you haven't seen settled
   vu.marcador()      -> {bien, de}
   Everything stays on the player's device. It only counts real marks; with nothing new, it says nothing. */
function Vuelta(o){
 const K="vuelta:"+o.game,MIN=o.min||5,ids=Object.keys(o.ids);let antes,s={v:{},a:{}};
 try{const j=JSON.parse(localStorage.getItem(K));if(j&&typeof j==="object")s={v:j.v&&typeof j.v==="object"?j.v:{},a:j.a&&typeof j.a==="object"?j.a:{}}}catch(e){}
 const keep=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}},c=id=>o.voz.count(id,o.ids[id]),
  una=id=>{const x=c(id);return!x.live||!Number.isInteger(antes[id])?null:Math.max(0,x.others-antes[id])},
  cuenta=id=>{const a=s.a[id];if(!a)return null;if(a.r)return{...a};const x=c(id),mi=o.voz.mine(id),n=x.n.map((v,i)=>v-(i===mi?1:0)),de=x.others;if(!x.live||de<MIN)return{r:"falta",i:a.i,de:x.live?de:null};
   const m=Math.max(...n),top=n.indexOf(m);if(n.lastIndexOf(m)!==top)return{r:"empate",i:a.i,de};return{r:top===a.i?"gana":"pierde",i:a.i,top,n:m,de}};
 antes={...s.v};/* what you had seen before this visit: it doesn't move while you look around */
 return{MIN,
  alDia(){antes={...s.v}},
  nuevas(id){if(id)return una(id);const l=ids.map(una).filter(x=>x!=null);return l.length?l.reduce((a,b)=>a+b,0):null},
  visto(){let y=0;ids.forEach(id=>{const x=c(id);if(x.live){s.v[id]=x.others;y=1}});if(y)keep()},
  apuesta(id,i){if(!s.a[id]){s.a[id]={i};keep()}},
  apuestaDe:id=>s.a[id]?s.a[id].i:null,
  /* a settled bet stays settled, with the numbers it was settled with */
  resuelve(id){const x=cuenta(id);if(x&&s.a[id]&&!s.a[id].r&&(x.r==="gana"||x.r==="pierde")){s.a[id]=x;keep()}return x},
  avisos:()=>ids.filter(id=>{const x=s.a[id]&&!s.a[id].r&&cuenta(id);return x&&(x.r==="gana"||x.r==="pierde")}),
  marcador(){const l=Object.values(s.a).filter(x=>x.r);return{bien:l.filter(x=>x.r==="gana").length,de:l.length}}};
}
if(typeof module!=="undefined")module.exports=Vuelta;
