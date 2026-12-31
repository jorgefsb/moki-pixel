/* El sábado de Vera · same wasm module as the 0.4 game. No game storage or input capture. */
(()=>{
'use strict'
const enUS=document.documentElement.lang.startsWith('en'), at=enUS?1:0, t=(a,b)=>at?b:a
const panel=document.querySelector('#laboratorio'), all=(el,q)=>Array.from(el.querySelectorAll(q))
const atlas=panel.querySelector('[data-design][lang^='+t('es','en')+']'), sandbox=panel.querySelector('[data-try][lang^='+t('es','en')+']')
const beats=all(atlas,'[data-beat]'), slides=all(atlas,'[data-scene04]'), readout=atlas.querySelector('[data-number]')
let current=0
function show(i,changed=false){
  current=(i+beats.length)%beats.length
  for(let j=0;j<beats.length;j++){
    beats[j].setAttribute('aria-pressed',String(j===current))
    slides[j].hidden=j!==current
  }
  readout.textContent=String(current+1).padStart(2,'0')+' / 06'
  atlas.querySelector('[data-current]').textContent=String(current+1).padStart(2,'0')+'. '+beats[current].querySelector('span').textContent
  if(!changed)return
  const url=new URL(location.href)
  url.hash='diseno'
  url.searchParams.set('paso',String(1+current))
  try{history.replaceState(history.state,'',url)}catch{}
}
beats.forEach((el,i)=>{
  el.addEventListener('click',()=>show(i,true))
  el.addEventListener('keydown',ev=>{
    const to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:beats.length-1}[ev.key]
    if(to==null)return
    ev.preventDefault();show(to,true);beats[current].focus({preventScroll:true})
  })
})
atlas.querySelector('[data-prev]').addEventListener('click',()=>show(current-1,true))
atlas.querySelector('[data-next]').addEventListener('click',()=>show(current+1,true))
const restore=()=>{const requested=Number(new URLSearchParams(location.search).get('paso'));show(Number.isInteger(requested)&&requested>0&&requested<=6?requested-1:0)}
restore()
window.addEventListener('popstate',restore)

const fields=name=>sandbox.querySelector('[data-'+name+']')
const choices=fields('answers'), answer=fields('answer'), when=fields('day'), help=fields('help'), shot=fields('shot')
const reset={text:answer.textContent,when:when.textContent,help:help.textContent,alt:shot.alt,url:shot.getAttribute('src')}
const phrases={"11":["Estoy frente a la foto. ¿Por qué decidiste por los dos?","I’m standing in front of the photo. Why did you decide for both of us?"],"12":["Puse tu copia en mi piano. Al fin tengo una portada para mis sonidos. ¿A dónde vamos la próxima vez?","Your print lives on my piano. I finally have cover art for the sounds I collect. Where do we go next?"],"13":["Gracias por preguntar y por escuchar mi no. Grabé el ruido del metro para ti. ¿Qué hacemos la próxima vez?","Thanks for asking, and for hearing my no. I recorded that train sound for you. What should we do next time?"],"17":["Te entiendo, pero no. La pared no. ¿Puedes decírselo a Vera?","I get it, but no. Not the wall. Will you tell Vera?"],"23":["Que la hayas quitado importa. También importa que la colgaras. Necesito tiempo. Si quiero vernos te busco yo.","Taking it down matters. So does putting it up. I need time. I’ll reach out if I want to meet."]}
const names={
 12:[t('Entregarle el sobre a Leo','Give Leo the envelope'),t('Llamar a Leo primero','Call Leo first'),t('Colgar la foto','Put the photo up')],
 16:[t('Decirle que no a Vera','Tell Vera no'),t('Colgarla de todos modos','Put it up anyway')],
 14:[t('Quitar la foto','Take it down')]
}
const replies={
 11:[14,t('Sábado   /   En la exposición','Saturday   /   At the show'),t('Leo ve la foto en la pared.','Leo sees the photo on the wall.')],
 12:[15,t('Domingo   /   El café','Sunday   /   The café'),t('La copia sigue en manos de Leo.','Leo still has the print.')],
 13:[15,t('Domingo   /   El café','Sunday   /   The café'),t('Vera eligió otra pieza.','Vera chose another piece.')],
 17:[16,t('Sábado   /   Al teléfono','Saturday   /   On the phone'),t('Leo contesta antes de que abra la sala.','Leo answers before the doors open.')],
 23:[20,t('Después de la exposición','After the show'),t('Leo te pide tiempo.','Leo asks for time.')]
}
let sim,state
function button(label,act,minor=false){
 const b=document.createElement('button'); b.type='button'
 b.textContent=label; if(minor)b.className='again04'
 b.onclick=act; choices.append(b)
}
function restart(focus=false){
 state=[1,2,1,1,0,2,0,0,0].reduce((s,a)=>sim.dyadic_turn(0,0,s,a),0)
 if(state!==175948)throw Error('changed scene')
 present(focus)
}
function present(focus=true){
 const p=state%64,id=sim.line(state,-1)
 if(p===12){
   shot.src=reset.url;shot.alt=reset.alt;answer.textContent=reset.text;when.textContent=reset.when;help.textContent=reset.help
 }else{
   if(!replies[id]||replies[id][0]!==p)throw Error('scene mismatch')
   const [_,time,caption]=replies[id];when.textContent=time;help.textContent=caption
   shot.src='estudio/leo04-'+(id===13?13:p)+'.jpg'
   shot.alt=p===15?t('Leo en el café','Leo at the café'):p===20?t('Leo aparta la mirada','Leo looks away'):t('El rostro de Leo','Leo’s face')
   answer.textContent=(enUS?'Leo   “':'Leo   «')+phrases[id][at]+(enUS?'”':'»')
 }
 choices.replaceChildren()
 for(const [a,name] of (names[p]||[]).entries())button(name,()=>{
    try{state=sim.dyadic_turn(0,0,state,a);present()}catch{failed()}
 })
 if(p!==12)button(t('Probar otra decisión  ↺','Try a different choice  ↺'),()=>restart(true),true)
 if(focus){
   const rect=sandbox.getBoundingClientRect()
   if(rect.bottom>innerHeight||rect.top<0){
      const where=innerWidth<871?shot.parentElement:sandbox
      where.scrollIntoView({block:'nearest',behavior:'instant'})
   }
   choices.firstElementChild.focus({preventScroll:true})
 }
}
function failed(){
 choices.replaceChildren()
 help.textContent=t('El ensayo no pudo abrirse. Puedes volver a intentarlo o leer la historia.','The scene couldn’t load. You can retry or read the story.')
 button(t('Intentar otra vez','Try again'),()=>start(true))
}
let busy=false
async function start(focus){
 if(busy||sim&&choices.children.length===3)return
 busy=true;choices.textContent=t('Abriendo la escena…','Opening the scene…')
 try{
   const r=await fetch('leo/engine.wasm?v=040')
   if(!r.ok)throw Error('response')
   const {instance}=await WebAssembly.instantiate(await r.arrayBuffer(),{})
   sim=instance.exports; sim.__wasm_call_ctors?.();restart(focus)
 }catch{failed()}finally{busy=false}
}
button(t('Probar la decisión','Try the choice'),()=>start(true))
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){io.disconnect();if(!sim&&!busy)start(false)}
 },{rootMargin:'420px 0px'})
 io.observe(sandbox)
}
})()
