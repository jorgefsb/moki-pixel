// Las ligas viejas con # ahora tienen su propia página.
(()=>{const V={'#between-two':'between-two/','#between-two-historial':'between-two/historial/','#moki-jump':'moki-jump/','#moki-jump-historial':'moki-jump/historial/','#inicio':'portal/'};
const va=()=>{const d=V[location.hash];if(d&&location.pathname!=='/juegos/'+d)location.replace('/juegos/'+d)};va();addEventListener('hashchange',va);
// Una sola toma suena a la vez y se para al salir de la pantalla.
document.querySelectorAll('video:not([data-vivo])').forEach(v=>new IntersectionObserver(e=>{if(!e[0].isIntersecting)v.pause()}).observe(v));
// Salomé en vivo: se mueve sólo mientras se ve, y nunca con movimiento reducido o ahorro de datos.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)document.querySelectorAll('[data-vivo]').forEach(v=>new IntersectionObserver(e=>{e[0].isIntersecting?v.play().catch(()=>{}):v.pause()}).observe(v));
// Jugar aquí: el juego se abre en su mismo lugar.
document.querySelectorAll('[data-abre]').forEach(b=>b.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||matchMedia('(max-width:820px)').matches)return;e.preventDefault();const c=document.getElementById(b.dataset.abre),f=document.createElement('iframe');f.src=b.href;f.title=b.dataset.titulo;f.allow='autoplay; fullscreen; gamepad';c.classList.add('jugando');c.append(f);f.addEventListener('load',()=>f.focus());c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}))})();
