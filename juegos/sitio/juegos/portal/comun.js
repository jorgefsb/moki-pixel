// Las ligas viejas con # ahora tienen su propia página.
(()=>{const V={'#between-two':'between-two/','#between-two-historial':'between-two/historial/','#moki-jump':'moki-jump/','#moki-jump-historial':'moki-jump/historial/','#inicio':'portal/'};
const va=()=>{const d=V[location.hash];if(d&&location.pathname!=='/juegos/'+d)location.replace('/juegos/'+d)};va();addEventListener('hashchange',va);
// Si llegas a un mes del archivo, se abre solo.
const abre=()=>{const d=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}};abre();addEventListener('hashchange',abre);
// Los días en público se cuentan solos, con el 28 de octubre como el primero.
document.querySelectorAll('[data-dias]').forEach(e=>{e.textContent=Math.floor((Date.now()-Date.UTC(2026,9,28,6))/864e5)+1});
// Una sola toma suena a la vez y se para al salir de la pantalla.
document.querySelectorAll('video:not([data-vivo],[data-pasa])').forEach(v=>new IntersectionObserver(e=>{if(!e[0].isIntersecting)v.pause()}).observe(v));
// Salomé en vivo: se mueve sólo mientras se ve, y nunca con movimiento reducido o ahorro de datos.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)document.querySelectorAll('[data-vivo]').forEach(v=>new IntersectionObserver(e=>{e[0].isIntersecting&&!document.querySelector('[data-pausa][data-quieto="1"]')?v.play().catch(()=>{}):v.pause()}).observe(v));
// En la carta, Salomé se mueve cuando le pasas el cursor o llegas con el teclado.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)document.querySelectorAll('[data-pasa]').forEach(v=>{const c=v.closest('.carta'),va=()=>{v.play().then(()=>c.classList.add('viva')).catch(()=>{})},no=()=>{if(c.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'))return;c.classList.remove('viva');v.pause()};c.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&va());c.addEventListener('pointerleave',no);c.addEventListener('focusin',e=>e.target.matches(':focus-visible')&&va());c.addEventListener('focusout',()=>setTimeout(no,0))});
// El botón propio para oírla; ya sonando, aparecen los controles del navegador.
document.querySelectorAll('[data-oir]').forEach(b=>{const c=b.parentElement,v=c.querySelector('video');b.onclick=()=>{v.controls=true;v.play().catch(()=>{})};v.addEventListener('play',()=>c.classList.add('suena'));v.addEventListener('ended',()=>{c.classList.remove('suena');v.controls=false;v.load()})});
// Pausa para la portada con video.
document.querySelectorAll('[data-pausa]').forEach(b=>{const v=document.querySelector('[data-vivo]');b.onclick=()=>{b.dataset.quieto=v.paused?'':'1';v.paused?v.play().catch(()=>{}):v.pause()};const p=()=>{b.setAttribute('aria-pressed',String(v.paused))};v.addEventListener('play',p);v.addEventListener('pause',p);p()});
// En celular, el botón que flota sólo sale si no hay ningún otro de jugar a la vista. El de la cabecera también cuenta.
const pega=document.querySelector('.pega');if(pega){const ve=new Set(),o=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?ve.add(e.target):ve.delete(e.target));pega.classList.toggle('va',!ve.size)});document.querySelectorAll('main .bot.p,.top .bot.mini,footer').forEach(x=>x!==pega&&o.observe(x))}
})();
// El idioma que escoges se recuerda, y es el mismo de la portada.
document.querySelectorAll('[data-idioma]').forEach(a=>{const pon=()=>{try{localStorage.setItem('moki-language',a.dataset.idioma)}catch(e){}a.href=a.pathname+location.search+location.hash};a.addEventListener('click',pon);a.addEventListener('auxclick',pon)});
