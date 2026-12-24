// Las ligas viejas con # ahora tienen su propia página.
(()=>{const V={'#between-two':'between-two/','#between-two-historial':'between-two/historial/','#moki-jump':'moki-jump/','#moki-jump-historial':'moki-jump/historial/','#inicio':'portal/'};
const va=()=>{const d=V[location.hash];if(d&&location.pathname!=='/juegos/'+d)location.replace('/juegos/'+d)};va();addEventListener('hashchange',va);
// Una sola toma suena a la vez y se para al salir de la pantalla.
document.querySelectorAll('video:not([data-vivo])').forEach(v=>new IntersectionObserver(e=>{if(!e[0].isIntersecting)v.pause()}).observe(v));
// Salomé en vivo: se mueve sólo mientras se ve, y nunca con movimiento reducido o ahorro de datos.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)document.querySelectorAll('[data-vivo]').forEach(v=>new IntersectionObserver(e=>{e[0].isIntersecting&&!document.querySelector('[data-pausa][data-quieto="1"]')?v.play().catch(()=>{}):v.pause()}).observe(v));
// Jugar aquí: el juego se abre en su mismo lugar.
document.querySelectorAll('[data-abre]').forEach(b=>b.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||matchMedia('(max-width:820px)').matches)return;e.preventDefault();const c=document.getElementById(b.dataset.abre);if(c.classList.contains('jugando'))return;const f=document.createElement('iframe'),x=document.createElement('button');x.type='button';x.className='cierra';x.textContent='Salir del juego';x.onclick=()=>{f.remove();x.remove();c.classList.remove('jugando');b.focus()};f.src=b.href;f.title=b.dataset.titulo;f.allow='autoplay; fullscreen; gamepad';c.classList.add('jugando');c.append(f,x);f.addEventListener('load',()=>f.focus());c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}))
// El botón propio para oírla; ya sonando, aparecen los controles del navegador.
document.querySelectorAll('[data-oir]').forEach(b=>{const c=b.parentElement,v=c.querySelector('video');b.onclick=()=>{v.controls=true;v.play().catch(()=>{})};v.addEventListener('play',()=>c.classList.add('suena'));v.addEventListener('ended',()=>{c.classList.remove('suena');v.controls=false;v.load()})});
// Pausa para la portada con video.
document.querySelectorAll('[data-pausa]').forEach(b=>{const v=document.querySelector('[data-vivo]');b.onclick=()=>{b.dataset.quieto=v.paused?'':'1';v.paused?v.play().catch(()=>{}):v.pause()};const p=()=>{b.setAttribute('aria-pressed',String(v.paused))};v.addEventListener('play',p);v.addEventListener('pause',p);p()});
// En celular, el botón de jugar sigue a la mano cuando el de arriba ya no se ve.
const pega=document.querySelector('.pega');if(pega){const ve=new Set(),o=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?ve.add(e.target):ve.delete(e.target));pega.classList.toggle('va',!ve.size)});document.querySelectorAll('main .bot.p,footer').forEach(x=>x!==pega&&o.observe(x))}
})();