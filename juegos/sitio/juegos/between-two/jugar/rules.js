"use strict";
/* Between Two: the rules, with no page attached. The game and the test players share this file. */
let START=50,RIDE=58;
function newNight(picks,book){return{w:picks.map((c,i)=>book[i].o[c].w),picks,i:0,min:START,o:0,h:0,r:0,l:0,x:0,p:0,breaths:0,away:0,stare:0,looks:0,seen:[],k:[],log:[],learned:[],talk:[],path:[],teo:null,joke:null,heard:[],fun:null}}
function bent(n,b){if(n.kp&&b.keep)return false;/* out of time, she says it straight */return n.w.includes(b.w)||n.fun===b.id}
/* the nonsense mishearing: one a night, on a moment your own past leaves alone */
function pickFun(n,fun,at){const ord=Object.keys(at),left=Object.keys(fun).filter(id=>ord.indexOf(id)>=n.i),free=left.filter(id=>!n.w.includes(at[id])),b=free.length?free:left;/* only moments still to come */n.fun=b.length?b[(n.nid||0)%b.length]:null}
function options(n,b,clear,book,seen,fun){
 const rep=n.x&&b.rep;/* you answered her loss with a repair: one chance, a little later, to ask what she lost */
 if(bent(n,b)&&!clear){const h=n.fun===b.id&&fun?fun[b.id].ho:b.ho;return(rep?h.slice(1).concat(rep):h).concat({lock:1})}
 let a=b.to==="book"?n.picks.map((c,i)=>{const m=book[i].o[c];return{t:m.say2||m.say,a:m.re,f:"manos",o:n.kp?1:2,r:1,mem:i}}):rep?b.to.slice(0,-1).concat(rep):b.to;
 const s=seen&&seen[b.id];if(!n.k.includes("rain")&&!n.seen.includes("speaker"))a=a.map(c=>c.q?{...c,t:c.q}:c);/* she never told you it was rain */return s&&n.seen.includes(s.s)?a.concat(s):a}
/* looking: the first look of each moment is free, wherever it goes; after that she notices */
function look(n,id,spot){const first=!n.looks,noticed=!first;n.looks++;const fresh=!n.seen.includes(id);if(fresh)n.seen.push(id);if(noticed)n.away++;return{noticed,fresh}}
/* hearing her right costs a minute and never costs you with her. Letting go right as she finishes gives the minute back, the first two times each night */
function breathe(n){n.min=Math.min(RIDE,n.min+1);n.breaths++}
function ontime(n){n.fr=(n.fr||0)+1;return n.fr<=2}
/* what she does mind: letting go before she finishes, or staring on after. The third time she stops waiting */
function badly(n,id){n.bad=(n.bad||0)+1;n.o--;if(id)n.badAt=id;return n.bad}
function overhold(n,id){n.stare++;return badly(n,id)}
function drifted(n,looks){return(n.bad||0)>=3||n.away>=(looks||5)}
function apply(n,c,b,cleared,rushed){let o=c.o||0;if(rushed&&b.slow&&o>0)o=0;n.o+=o;n.h+=c.h||0;n.r+=c.r||0;n.l+=c.l||0;n.x+=c.x||0;n.p+=c.p||0;if(c.un){n.x=0;n.h=Math.max(0,n.h-1)}if(c.mem!=null)n.mem=c.mem*2+n.picks[c.mem];if(c.k&&!n.k.includes(c.k))n.k.push(c.k);if(c.j&&!n.joke)n.joke=c.j;if(c.z)(n.heard=n.heard||[]).push({b:b.id,y:c.t,s:c.z});if(bent(n,b)){n.log.push({id:b.id,cleared:cleared||!!c.y,paid:cleared?1:0,fun:n.fun===b.id?1:0});if(n.fun!==b.id&&!n.learned.includes(b.w))n.learned.push(b.w)}
 n.path.push({id:b.id,g:c.h||c.x||c.p||o<0?-1:o>0||c.l?1:0,s:c===b.s?1:0,e:c.s?1:0,t:c===b.s?0:c.t||0,h:c.h||0,x:c.x||0,p:c.p||0,q:c.q||0,pr:c.pr||0,m:c.go||0})}
/* listening costs scenes, but never the two where she tells you hers and asks for yours: if time runs out before them, they come last */
function next(n,beats){n.min++;n.i++;n.looks=0;if(n.min>=RIDE){const k=beats.findIndex((b,i)=>i>=n.i&&b.keep);if(k>=0){n.i=k;n.kp=1}else n.i=beats.length-1}return n.i}
function ending(n,e){const lost=drifted(n),warm=n.o>=(n.h&&!n.cd?5:4)&&n.h<=1&&/* a hurt nobody spoke about costs one more step */n.r>0&&n.l>0&&n.p<2&&!lost;
 /* five more minutes is the wrong thing to ask for, unless she told you she wanted twenty */
 if(warm&&e==="stay"&&n.p===1&&n.k.includes("twenty"))return"phones";
 if(warm&&e==="bye")return"turn";if(warm&&e!=="stay")return n.k.includes("kitchen")?"bus":"phones";
 if(lost)return"gone";if(n.x)return"fixer";if(n.h>=2)return"hurt";if(n.p>=2||e==="stay")return"held";if(!n.r)return"closed";return"nice"}
if(typeof module!=="undefined")module.exports={newNight,pickFun,bent,options,look,breathe,ontime,badly,overhold,drifted,apply,next,ending,START,RIDE};
