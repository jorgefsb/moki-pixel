/* Moki HD: galería que se arma sola desde dist/catalog.json (lo escribe tools/site.mjs). */
(function () {
  'use strict';
  var KEY = 'moki-language';
  // Descripciones en inglés: el catálogo del kit sólo las trae en español.
  var NOTAS_EN = {"idle":"Subtle breathing, never floating.","idle_look":"He looks from side to side, with pauses: curiosity without a face.","walk":"A 1-second cycle. Low contact, high passing pose, arms opposite the legs.","run":"A 0.6-second cycle. Clear push and flight, torso leaning forward.","jump":"Anticipation, takeoff, peak, fall and landing.","jump_rise":"A held rising pose, for platform games.","jump_fall":"Falling: legs reach for the ground, arms open for balance.","land":"Landing: the knees absorb it, he bounces and gets back in control.","wave":"He waves with his right hand: winds up, raises it clear of the helmet, three swings, a hold, and down.","point":"He points where he is looking. Weight forward and a clear hold.","think":"Hand on the edge of the visor, helmet tilted up. Comes with the dots bubble.","idea":"Got it! A short hop with one arm up. Comes with the light bulb.","talk":"He gestures while he talks, for speech bubbles. The visor stays still: the body does the talking.","nod":"Yes, or a decision: weight forward and two nods.","shake_no":"No, or a mistake: he shakes the helmet with open hands.","curious":"Curiosity: helmet tilted 8 to 12°, he leans in and explores with one hand.","decision":"A decision: weight forward and a clear direction.","doubt":"Doubt: a pause, a small step back and open hands.","celebrate":"A win: open torso and arms up, then the weight comes back to the center.","frustrated":"Frustration: slow and low, with no painted tears. Then he gets back in control.","scared":"A scare: he hops back with arms up in defense, then pulls himself together.","ay":"The hidden Moki’s “Ouch!”: he hops, turns around, wiggles and comes back.","hit":"Taking a hit: a short, readable reaction and a quick recovery.","typing":"Sitting with a cardboard laptop, writing code.","building":"He builds with a hammer: slow wind-up, fast hit, held impact.","juggling":"A three-ball cascade: curved paths and hands that follow along.","play":"He plays with a generic controller, different from the emblem on his chest.","push":"He pushes a block: strong lean and short steps, with believable weight.","carry":"He carries a block over his head while he walks.","pickup":"Grab or use: he crouches, picks the object up and looks it over.","dance":"A party dance, for when you find all five Mokis: side steps and alternating arms.","ready":"On guard for a game challenge, never aggressive for no reason.","attack":"A game hit: wind-up, a two-frame strike and recovery.","sit":"Sitting, relaxed.","sleep":"He sleeps sitting up, breathing slow and deep. Comes with the Zz bubble.","wake":"He wakes up and stretches.","sit_down":"From standing to sitting.","stand_up":"From sitting to standing.","dragged":"When you grab him with the mouse: he hangs from his backpack and kicks.","falling":"Falling after you let go: arms and legs flapping.","hang":"He hangs from a string and swings like a pendulum.","peek":"He peeks over an edge, helmet tilted, curious.","turn":"A full 360° turn that shows his whole volume."};
  var T = {
    es: {
      skip: 'Saltar al contenido', kicker: 'Moki HD · paquete de animaciones', 'nav.play': 'Juega',
      h1: 'Moki, de cartón y\u00a0en\u00a0movimiento',
      lead: 'Para tus videos, páginas y juegos: 43 animaciones en alta resolución. Elige una y bájala con fondo transparente o lista para redes.',
      'cta.dl': 'Descargar animaciones', 'cta.uso': 'Cómo usarlas', fine: 'Gratis si das crédito y tu proyecto no es comercial. Si lo es, pide permiso.', pausa: 'Pausar la animación', sigue: 'Seguir la animación',
      'm.push': 'Empuja', 'm.typing': 'Programa', 'm.juggling': 'Malabares', 'm.jump': 'Salta', 'm.building': 'Construye',
      'm.dance': 'Baila', 'm.label': 'Ir a la descarga de cada animación', 'hero.tropa': 'Mokis de cartón, cada uno en lo suyo: empuja una caja, programa, baila, hace malabares y construye',
      'cta.ver': 'Ver las animaciones', 'cta.pixel': 'Ir a Moki Pixel', 'cta.code': 'Código en GitHub',
      'f.clips': 'animaciones', 'f.vistas': 'vistas', 'f.size': 'por cuadro', 'f.fps': 'cuadros por segundo',
      'g.h': 'Todas las animaciones', 'v.right': 'Derecha', 'v.front': 'Frente', 'v.left': 'Izquierda', 'v.back': 'Espalda',
      'g.note': 'Cada tarjeta trae video con transparencia (WebM), MP4 sobre crema para redes, GIF y hoja de cuadros con su JSON para juegos. Espalda sólo existe en caminar, correr y respirar.',
      'h.how': 'Cómo se hizo',
      'p.how1': 'Moki Pixel arma a Moki con piezas geométricas y un esqueleto de 16 huesos. Moki HD dibuja ese mismo modelo en alta resolución: luz suave sobre papel mate, fibra de cartón, sombra donde una pieza toca a otra y un borde de recorte.',
      'p.how2': 'Como cada vista sale de girar el modelo y no de voltear una imagen, el parche MOKI nunca cambia de oreja. Las letras del parche y el control del pecho se redibujan en vector para que se lean limpios a cualquier tamaño.',
      'h.use': 'Úsalo',
      u1: 'Páginas y apps: el WebM tiene transparencia; el MP4 va sobre crema para redes.',
      u2: 'Juegos: la hoja de cuadros (WebP) trae columnas y medidas en su JSON, más el salto de cada cuadro para aplicarlo en tu motor.',
      u3: 'Videos: combínalo con las escenas programáticas de Moki Pixel.',
      u4: 'Licencia: el código es MIT; el arte de Moki es CC BY-NC 4.0, igual que Moki Pixel. Da crédito a JorgeSuarez.com.mx.',
      status: 'Versión 0.1, todavía es propuesta. Si ves algo raro, avísanos.',
      foot: 'Hecho con amor ❤️🎮 por', foot2: 'Para explorar y jugar con IA y videojuegos.',
      empty: 'Ninguna animación tiene esa vista.', cargando: 'Cargando las animaciones…', fallo: 'No pudimos leer la lista de animaciones. Recarga la página en un momento.', titulo: 'Moki HD · Moki de cartón en movimiento', desc: 'Moki HD: las 43 animaciones de Moki en alta resolución, con acabado de cartón y papel. Video con transparencia, MP4, GIF y hojas de cuadros.', 'l.lang': 'Cambiar a inglés', 'l.trae': 'Lo que trae', 'l.vista': 'Vista', sheet: 'Hoja', btn: 'EN'
    },
    en: {
      skip: 'Skip to content', kicker: 'Moki HD · animation pack', 'nav.play': 'Play',
      h1: 'Moki, made of cardboard and on\u00a0the\u00a0move',
      lead: 'For your videos, websites and games: 43 animations in high resolution. Pick one and download it with a transparent background or ready for social.',
      'cta.dl': 'Download animations', 'cta.uso': 'How to use them', fine: 'Free if you give credit and your project isn’t commercial. If it is, ask for permission.', pausa: 'Pause the animation', sigue: 'Play the animation',
      'm.push': 'Push', 'm.typing': 'Code', 'm.juggling': 'Juggle', 'm.jump': 'Jump', 'm.building': 'Build',
      'm.dance': 'Dance', 'm.label': 'Go to each animation’s download', 'hero.tropa': 'Cardboard Mokis, each doing something: pushing a box, coding, dancing, juggling and building',
      'cta.ver': 'See the animations', 'cta.pixel': 'Go to Moki Pixel', 'cta.code': 'Code on GitHub',
      'f.clips': 'animations', 'f.vistas': 'views', 'f.size': 'per frame', 'f.fps': 'frames per second',
      'g.h': 'Every animation', 'v.right': 'Right', 'v.front': 'Front', 'v.left': 'Left', 'v.back': 'Back',
      'g.note': 'Each card has a video with transparency (WebM), an MP4 on cream for social, a GIF and a frame sheet with its JSON for games. Back view only exists for walk, run and idle.',
      'h.how': 'How it was made',
      'p.how1': 'Moki Pixel builds Moki from geometric pieces and a 16-bone skeleton. Moki HD draws that same model in high resolution: soft light on matte paper, cardboard fiber, shadow where one piece touches another and a cut-out edge.',
      'p.how2': 'Since every view comes from rotating the model, not flipping an image, the MOKI patch never switches ears. The patch letters and the chest gamepad are redrawn as vectors so they read clean at any size.',
      'h.use': 'Use it',
      u1: 'Pages and apps: the WebM has transparency; the MP4 sits on cream for social.',
      u2: 'Games: the frame sheet (WebP) lists columns and sizes in its JSON, plus each frame’s jump height to apply in your engine.',
      u3: 'Videos: combine it with Moki Pixel’s programmatic scenes.',
      u4: 'License: code is MIT; Moki’s art is CC BY-NC 4.0, same as Moki Pixel. Credit JorgeSuarez.com.mx.',
      status: 'Version 0.1, still a proposal. If something looks off, let us know.',
      foot: 'Made with love ❤️🎮 by', foot2: 'To explore and play with AI and video games.',
      empty: 'No animation has that view.', cargando: 'Loading the animations…', fallo: 'We couldn’t read the animation list. Reload the page in a moment.', titulo: 'Moki HD · Moki in cardboard, on the move', desc: 'Moki HD: Moki’s 43 animations in high resolution, with a cardboard and paper finish. Video with transparency, MP4, GIF and frame sheets.', 'l.lang': 'Switch to Spanish', 'l.trae': 'What you get', 'l.vista': 'View', sheet: 'Sheet', btn: 'ES'
    }
  };
  var lang = 'es';
  try { lang = localStorage.getItem(KEY) || localStorage.getItem('moki-lang') || 'es'; } catch (e) {}
  if (lang !== 'en') lang = 'es';
  var facing = 'right';
  var cat = null, fallo = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { var v = T[lang][el.getAttribute('data-i18n')]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-label]').forEach(function (el) { el.setAttribute('aria-label', T[lang][el.getAttribute('data-i18n-label')]); });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = T[lang][el.getAttribute('data-i18n-html')]; });
    document.getElementById('lang').textContent = T[lang].btn;
    pintaPausa();
    document.title = T[lang].titulo; document.querySelector('meta[name=description]').content = T[lang].desc;
    render();
  }
  document.getElementById('lang').addEventListener('click', function () {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    applyLang();
  });

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; } if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!reduce) v.play().catch(function () {}); }
      else v.pause();
    });
  }, { rootMargin: '200px' }) : null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render() {
    var grid = document.getElementById('grid');
    if (!cat) { grid.innerHTML = '<p class="empty">' + T[lang][fallo ? 'fallo' : 'cargando'] + '</p>'; return; }
    var html = '';
    cat.clips.forEach(function (c) {
      var f = c.files[facing];
      var name = lang === 'en' ? c.en : c.es;
      var grp = lang === 'en' ? c.groupEn : c.groupEs;
      var desc = lang === 'en' ? (c.noteEn || NOTAS_EN[c.id] || '') : String(c.note || '').replace(/\s*\([^)]*(canon|juice|escondido|C04|hit_react|combat|referencia|Clawd)[^)]*\)/gi, '');
      if (!f) return;
      var base = 'dist/' + c.id + '/' + c.id + '-' + facing;
      html += '<article class="card" id="anim-' + c.id + '" tabindex="-1"><div class="media">' +
        '<video muted loop playsinline preload="none" data-poster="' + base + '-poster.png" data-src="' + base + '.mp4" aria-label="' + esc(name) + '"></video></div>' +
        '<div class="body"><p class="grp">' + esc(grp) + '</p><h3>' + esc(name) + '</h3>' + (desc ? '<p class="desc">' + esc(desc) + '</p>' : '') +
        '<div class="dl"><a href="' + base + '.webm" download>WebM α</a><a href="' + base + '.mp4" download>MP4</a><a href="' + base + '.gif" download>GIF</a><a href="' + base + '-sheet.webp" download>' + T[lang].sheet + '</a><a href="' + base + '.json" download>JSON</a></div></div></article>';
    });
    grid.innerHTML = html || '<p class="empty">' + T[lang].empty + '</p>';
    if (io) grid.querySelectorAll('video').forEach(function (v) { io.observe(v); });
    else grid.querySelectorAll('video').forEach(function (v) { v.poster = v.dataset.poster; v.src = v.dataset.src; });
  }

  function ponVista(v) {
    facing = v;
    document.querySelectorAll('[data-facing]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-facing') === v ? 'true' : 'false'); });
    render();
  }
  document.querySelectorAll('[data-facing]').forEach(function (b) {
    b.addEventListener('click', function () { ponVista(b.getAttribute('data-facing')); });
  });

  /* Pausa: con «menos movimiento» empieza parada y la persona decide */
  var pausa = document.getElementById('pausa');
  function pintaPausa() { var p = document.getElementById('heroVid').paused; pausa.setAttribute('aria-pressed', String(p)); pausa.setAttribute('aria-label', T[lang][p ? 'sigue' : 'pausa']); }
  (function (v) { ['play', 'pause'].forEach(function (e) { v.addEventListener(e, pintaPausa); }); pausa.addEventListener('click', function () { if (v.paused) v.play().catch(function () {}); else v.pause(); }); })(document.getElementById('heroVid'));

  /* Primera pantalla: la tropa. En celular van tres, en computadora cinco. */
  var hero = document.getElementById('heroVid'), chico = window.matchMedia && matchMedia('(max-width: 860px)');
  function tropa() {
    var base = hero.getAttribute(chico && chico.matches ? 'data-chica' : 'data-ancha'), seguia = !hero.paused;
    hero.poster = base + '.webp';
    if (hero.currentSrc && hero.currentSrc.indexOf(base + '.mp4') < 0) { hero.src = base + '.mp4'; if (seguia) hero.play().catch(function () {}); }
  }
  tropa();
  hero.addEventListener('loadedmetadata', tropa); // por si el navegador no respeta el «media» de cada video
  if (chico && chico.addEventListener) chico.addEventListener('change', tropa);
  if (!reduce) hero.play().catch(function () {});
  /* Cada nombre lleva a su tarjeta, en la vista en que se ve arriba */
  document.querySelectorAll('.pose').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!cat) return; // sin catálogo, la liga lleva a la galería
      ponVista(a.getAttribute('data-vista'));
      var c = document.getElementById('anim-' + a.getAttribute('data-clip'));
      if (!c) return;
      e.preventDefault(); c.classList.add('elegida');
      c.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); c.focus({ preventScroll: true });
    });
  });

  fetch('dist/catalog.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }).then(function (d) { cat = d; render(); }).catch(function () { fallo = true; render(); });
  applyLang();
})();
