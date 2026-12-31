/* Leo · Synchronized captures. Local playback only. */
(() => {
  const diary = document.getElementById('pruebas-leo')
  if (!diary) return
  const language = document.documentElement.lang.slice(0, 2)
  const pair = diary.querySelector(':scope > [lang^="' + language + '"] .pair41')
  if (!pair) return
  const tab = pair.querySelector('input[value="motion"]')
  const video = pair.querySelector('[data-pair-film]')
  if (!tab || !video) return
  const update = () => {
    if (!tab.checked) {video.pause(); return}
    if (!video.hasAttribute('poster')) video.poster = video.dataset.cover
  }
  // An initial fragment should land on the controls, including in the narrower translation.
  const marker = document.getElementById('leo-en-movimiento')
  if (marker) {
    marker.removeAttribute('id')
    pair.id = 'leo-en-movimiento'
  }
  pair.addEventListener('change', () => {
    update()
    // Keep the language switch and reload from reopening a film the visitor closed.
    if (!tab.checked && location.hash === '#leo-en-movimiento') {
      history.replaceState(history.state, '', '#pruebas-leo')
    }
  })
  const linked = () => {
    if (location.hash !== '#leo-en-movimiento') return
    tab.checked = true
    update()
    pair.scrollIntoView({block:'start',behavior:'instant'})
  }
  linked()
  update()
  window.addEventListener('hashchange', linked)
  for (const a of document.querySelectorAll('a[href="#leo-en-movimiento"]')) a.addEventListener('click', linkedFromMenu)
  function linkedFromMenu() { tab.checked = true; update() }
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause() })
  window.addEventListener('pagehide', () => video.pause())
  window.addEventListener('pageshow', update)
  // A second film should never play under the first one.
  diary.addEventListener('play', e => {
    if (e.target instanceof HTMLVideoElement) {
      for (const other of diary.querySelectorAll('video')) if (other !== e.target) other.pause()
    }
  }, true)
})()
