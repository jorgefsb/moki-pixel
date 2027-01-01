/* Only play the clip the reader chose. No storage or analytics. */
(() => {
 const media = [...document.querySelectorAll('[data-moki50] video')];
 const pause = except => { for (const m of media) if (m !== except && !m.paused) m.pause() };
 for (const m of media) {
   const box = m.closest('details');
   box?.addEventListener('toggle', () => { if (!box.open) m.pause() });
   m.addEventListener('play', () => pause(m));
 }
 document.addEventListener('visibilitychange', () => { if (document.hidden) pause() });
 window.addEventListener('pagehide', () => pause());
})();
