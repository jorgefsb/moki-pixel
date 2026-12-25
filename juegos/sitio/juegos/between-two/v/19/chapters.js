"use strict";
/* Between Two: how the chapters share one engine. Chapter 1 lives in story.js; the others arrive as data in cap/N.js.
   load(n) swaps the story under the game. HOOK holds the few things a chapter does its own way. */
const C1={n:1,key:"c1",title:GAME.chapter,start:START,ride:RIDE,hour:23,BEATS,FUN,FACTS,ENDS,SPOTS,FRAME,AWAY,LOOK,SEEN,LATER,SHORT};
const CAPS=window.CAPS||{};let CH=C1,HOOK=null;
const capOf=n=>n===1?C1:CAPS[n];
const nextCap=()=>[2,3,4,5].find(n=>n>CH.n&&CAPS[n]);
function load(n){const c=capOf(n)||C1,k=c.clock||{};CH=c;HOOK=c.n===1?null:c;
 BEATS=c.BEATS;FUN=c.FUN||{};FACTS=c.FACTS||{};ENDS=c.ENDS;SPOTS=c.SPOTS||{};FRAME=c.FRAME||{};AWAY=c.AWAY||{};LOOK=c.LOOK||{};SEEN=c.SEEN||{};LATER=c.LATER;SHORT=c.SHORT||{};
 START=c.n===1?C1.start:k.start;RIDE=c.n===1?C1.ride:k.ride;AT=Object.fromEntries(BEATS.map(b=>[b.id,b.w]))}
let AT={};load(1);
/* 23:58 and on past midnight */
const hhmm=m=>{const t=((CH.clock&&CH.clock.hour!=null?CH.clock.hour:23)*60+m)%1440;return String(t/60|0).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
/* what came before this chapter: the night you left in the closest earlier one, or a neutral past */
const past=n=>{for(let i=n-1;i>0;i--)if(sv.cy&&sv.cy[i])return sv.cy[i];return null};
const neutral=()=>({v:1,w:["leave","judge"],picks:[0,0,0],ends:{},near:0,know:[],joke:"misterio",heard:[],prom:[],teo:0,past:{picks:null,c1:{e:null}}});
function opts(n,b,clear){let a=HOOK&&HOOK.options?HOOK.options(n,b,clear,SEEN):null;if(!a)return options(n,b,clear,BOOK,SEEN,FUN);
 if(bent(n,b)&&!clear&&b.t&&b.ho&&b.ho.length&&!a.some(c=>c.lock))a=a.concat({lock:1});return a}
/* a chapter's own prop: {mount(),paint(N),before(N,c),chosen(N,c),end(el,N,key),lang()}. Without one, its tray shows as chips */
CAPS[5]&&(CAPS[5].roof=1);
const PROP=window.PROPS||{};const prop=()=>PROP[CH.n]||null;
function chips(n){const t=$("#tray");t.textContent="";const l=HOOK&&!prop()&&HOOK.tray?HOOK.tray(n):[];t.hidden=!l.length;l.forEach(c=>t.append(mk("span",c.on===false?"off":c.kept===false?"off":"",T(c.t))))}
