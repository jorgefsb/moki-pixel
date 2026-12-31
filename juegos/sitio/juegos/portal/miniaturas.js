/* Las portadas del catálogo comparten una sola reproducción.
 * Una portada sin clip también responde al foco, al cursor y al tacto. */
(() => {
  const root = document.querySelector('.cat');
  if (!root) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  const connection = navigator.connection;
  const cards = new Map();
  let active, cursor, keyboard, preferKeys = false, near, timer, raf, turn = 0;

  function stop() {
    clearTimeout(timer);
    turn++;
    if (!active) return;
    active.card.classList.remove('en-marcha', 'viva');
    active.video?.pause();
    active = null;
  }

  function refresh() {
    const next = (preferKeys && keyboard) || cursor || keyboard || (touch.matches && near);
    if (!next || document.hidden || motion.matches || connection?.saveData) return stop();
    if (next === active) return;
    stop();
    active = next;
    const {card,video} = active;
    const mine = turn;
    card.classList.add('en-marcha');
    // A touch preview runs once while scrolling. No new control or first-tap delay.
    if (!cursor && !keyboard) timer = setTimeout(stop, 4800);
    if (!video) return;
    video.muted = true;
    if (video.readyState >= 1) video.currentTime = 0;
    video.play().then(() => {
      if (turn === mine && active === next) card.classList.add('viva');
      else if (active !== next) video.pause();
    }).catch(() => { /* La portada animada queda visible si el navegador bloquea el vídeo. */ });
  }

  function register(card) {
    const photo = card.querySelector('.foto');
    if (!photo || cards.has(card)) return;
    const video = photo.querySelector('video[data-clip]');
    const item = {card,photo,video};
    cards.set(card,item);
    video?.addEventListener('error', () => card.classList.remove('viva'));
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      cursor = item;
      preferKeys = false;
      refresh();
    });
    const leave = () => { if (cursor === item) { cursor = null; refresh(); } };
    card.addEventListener('pointerleave', leave);
    card.addEventListener('pointercancel', leave);
    card.addEventListener('focusin', e => {
      if (e.target.matches(':focus-visible')) { keyboard = item; preferKeys = true; refresh(); }
    });
    card.addEventListener('focusout', e => {
      if (keyboard === item && !card.contains(e.relatedTarget)) { keyboard = null; refresh(); }
    });
  }
  function closestVisible() {
    raf = null;
    let candidate, best = Infinity;
    if (touch.matches && !motion.matches && !connection?.saveData) {
      for (const item of cards.values()) {
        const r = item.photo.getBoundingClientRect();
        const height = Math.min(r.bottom,innerHeight) - Math.max(r.top,0);
        if (r.width < 1 || height < Math.min(innerHeight,r.height) * .58) continue;
        const distance = Math.abs((r.top + r.bottom - innerHeight) / 2);
        if (distance < best) { best = distance; candidate = item; }
      }
    }
    if (near !== candidate) { near = candidate; refresh(); }
  }
  function queue() { if (touch.matches && !raf) raf = requestAnimationFrame(closestVisible); }
  function reset() { near = null; stop(); refresh(); queue(); }
  function scan() {
    for (const [card,item] of cards) {
      if (root.contains(card)) continue;
      if (cursor === item) cursor = null;
      if (keyboard === item) keyboard = null;
      if (near === item) near = null;
      if (active === item) stop();
      cards.delete(card);
    }
    root.querySelectorAll('.carta').forEach(register);
    queue();
  }
  scan();
  new MutationObserver(scan).observe(root,{childList:true,subtree:true});
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  addEventListener('pagehide',stop);
  addEventListener('pageshow',reset);
  document.addEventListener('visibilitychange',reset);
  motion.addEventListener('change',reset);
  touch.addEventListener('change',reset);
  connection?.addEventListener('change',reset);
})();
