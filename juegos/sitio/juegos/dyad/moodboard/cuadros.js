/* A private reflection. Do not persist, aggregate or include answers in links. */
(()=>{
 const doc=document.querySelector('#diario'),read=doc.querySelector('.reveal');
 const es=document.documentElement.lang.startsWith('es');
 const alternatives={
 hello:es?'Eso explica por qué volvimos a ensayar. Queríamos que Inés pidiera espacio. Activa el sonido y mira si ahora la mano se lee distinto.':'That’s why we took another pass. We wanted Inés to ask for space. Turn on the sound and see if the hand reads differently.',
 stop:es?'Inés ya te había pedido que su cara quedara fuera de la foto. ¿Qué te hizo bajar la cámara, la mirada o la palma?':'Inés had already asked you to keep her face out of the picture. Was it her eyes or her palm that made you lower the camera?',
 maybe:es?'La duda nos importa. Inés quiere que bajes la cámara. Vuelve a verla con sonido y fíjate si algo cambia.':'The ambiguity matters. Inés wants you to lower the camera. Watch again with sound and see what changes.'
 };
 const answers=Array.from(doc.querySelectorAll('[data-read]'));
 for(const b of answers){b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{
   const off=b.getAttribute('aria-pressed')==='true';
   answers.forEach(x=>x.setAttribute('aria-pressed',String(!off&&x===b)));
   read.textContent=off?'':alternatives[b.dataset.read]
 })}
 for(const b of doc.querySelectorAll('[data-clip]')) b.addEventListener('click',async()=>{
    const tip=b.nextElementSibling, lang=es?'es':'en';
    const link=new URL('/juegos/dyad/?lang='+lang+'#'+b.dataset.clip,location.origin).href;
    const title=b.dataset.clip==='fiesta'?(es?'¿Quién te vio llegar?':'Who noticed you first?'):(es?'¿En qué momento bajarías la cámara?':'When would you lower the camera?');
    tip.textContent='';
    if(navigator.share)try{await navigator.share({url:link,title:'Dyad · Moki Studio',text:title});return}catch(e){if(e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(link);tip.textContent=es?'Se copió la liga.':'Link copied.'}catch{tip.textContent=link}
 });
 // Moving between clips should never mix the two dialogue tracks.
 const vids=[...doc.querySelectorAll('video')];
 for(const v of vids)v.addEventListener('play',()=>vids.forEach(u=>{if(u!==v)u.pause()}));
})();
