/* Stop hidden playback. No game state, profile, recording or persistent storage. */
(() => {
 const diary = document.getElementById('pruebas-leo')
 if (!diary) return
 for (const fold of diary.querySelectorAll('details[data-clip41]')) {
   const film = fold.querySelector('video')
   fold.addEventListener('toggle', () => { if (!fold.open) film.pause() })
   document.addEventListener('visibilitychange', () => { if (document.hidden) film.pause() })
 }
})()
