import { MokiPet } from './dist/runtime/moki.mjs';

const $ = (s, r = document) => r.querySelector(s);
// Lo que no depende del catálogo (idioma y pestañas) se prepara primero. El catálogo llega aparte.
let manifest = null, falla = false;
const PRINCIPLES = {
  squash: ['Aplastar y estirar', 'Squash & stretch', 'El cuerpo cede hasta 3 %; el casco nunca se deforma.', 'The body gives up to 3%; the helmet never bends.'],
  anticipacion: ['Anticipación', 'Anticipation', 'Se agacha antes de saltar, echa el brazo atrás antes de saludar.', 'He crouches before a jump and pulls his arm back before a wave.'],
  staging: ['Puesta en escena', 'Staging', 'Una acción clara por pose; silueta legible a 64 px.', 'One clear action per pose; a silhouette that reads at 64 px.'],
  'pose-a-pose': ['Directo y pose a pose', 'Straight ahead & pose to pose', 'Poses clave para los gestos; ciclos y física calculados.', 'Key poses for gestures; cycles and physics are computed.'],
  'follow-through': ['Acción continuada', 'Follow-through', 'La mochila llega 2 o 3 cuadros tarde y se asienta.', 'The backpack lands 2 or 3 frames late and settles.'],
  'slow-in-out': ['Entradas y salidas lentas', 'Slow in & slow out', 'Cada pose arranca y frena con su propia curva.', 'Every pose starts and stops on its own curve.'],
  arcos: ['Arcos', 'Arcs', 'Manos, saltos y malabares viajan en arcos.', 'Hands, jumps and juggling travel in arcs.'],
  secundaria: ['Acción secundaria', 'Secondary action', 'Respiración, mochila, cabeza que acompaña.', 'Breathing, backpack, a head that follows along.'],
  timing: ['Ritmo', 'Timing', '12 cuadros por segundo, con pausas donde hacen falta.', '12 frames per second, with holds where they matter.'],
  exageracion: ['Exageración', 'Exaggeration', 'Se pasa tantito y regresa, sin perder su forma.', 'He overshoots a little and comes back, without losing his shape.'],
  'dibujo-solido': ['Dibujo sólido', 'Solid drawing', 'Un solo modelo 3D para todas las vistas.', 'A single 3D model behind every view.'],
  appeal: ['Atractivo', 'Appeal', 'Casco grande, cuerpo corto, silueta clara.', 'Big helmet, short body, clear silhouette.'],
};
// Nombre para personas; el nombre del clip (el que se escribe en el código) va abajo, chiquito.
const NAMES = {
  idle: ['Respira', 'Idle'], idle_look: ['Mira alrededor', 'Look around'], walk: ['Camina', 'Walk'], run: ['Corre', 'Run'],
  jump: ['Salta', 'Jump'], jump_rise: ['Sube', 'Jump rise'], jump_fall: ['Cae', 'Jump fall'], land: ['Aterriza', 'Land'],
  wave: ['Saluda', 'Wave'], point: ['Señala', 'Point'], think: ['Piensa', 'Think'], idea: ['¡Idea!', 'Idea!'], talk: ['Platica', 'Talk'],
  nod: ['Dice que sí', 'Nod'], shake_no: ['Dice que no', 'Shake no'], curious: ['Curioso', 'Curious'], decision: ['Decide', 'Decide'],
  doubt: ['Duda', 'Doubt'], celebrate: ['Celebra', 'Celebrate'], frustrated: ['Frustrado', 'Frustrated'], scared: ['Se asusta', 'Scared'],
  ay: ['¡Ay!', 'Ouch!'], hit: ['Recibe golpe', 'Hit'], typing: ['Programa', 'Typing'], building: ['Construye', 'Build'],
  juggling: ['Malabares', 'Juggle'], play: ['Juega', 'Play'], push: ['Empuja', 'Push'], carry: ['Carga', 'Carry'], pickup: ['Recoge', 'Pick up'],
  dance: ['Baila', 'Dance'], ready: ['En guardia', 'Ready'], attack: ['Ataca', 'Attack'], sit: ['Sentado', 'Sit'], sleep: ['Duerme', 'Sleep'],
  wake: ['Despierta', 'Wake up'], sit_down: ['Se sienta', 'Sit down'], stand_up: ['Se levanta', 'Stand up'], dragged: ['Lo cargan', 'Dragged'],
  falling: ['Cae del cielo', 'Falling'], hang: ['Cuelga', 'Hang'], peek: ['Se asoma', 'Peek'], turn: ['Da la vuelta', 'Turn'],
};
// Descripciones en inglés: el catálogo del kit sólo las trae en español.
const NOTAS_EN = {"idle":"Subtle breathing, never floating.","idle_look":"He looks from side to side, with pauses: curiosity without a face.","walk":"A 1-second cycle. Low contact, high passing pose, arms opposite the legs.","run":"A 0.6-second cycle. Clear push and flight, torso leaning forward.","jump":"Anticipation, takeoff, peak, fall and landing.","jump_rise":"A held rising pose, for platform games.","jump_fall":"Falling: legs reach for the ground, arms open for balance.","land":"Landing: the knees absorb it, he bounces and gets back in control.","wave":"He waves with his right hand: winds up, raises it clear of the helmet, three swings, a hold, and down.","point":"He points where he is looking. Weight forward and a clear hold.","think":"Hand on the edge of the visor, helmet tilted up. Comes with the dots bubble.","idea":"Got it! A short hop with one arm up. Comes with the light bulb.","talk":"He gestures while he talks, for speech bubbles. The visor stays still: the body does the talking.","nod":"Yes, or a decision: weight forward and two nods.","shake_no":"No, or a mistake: he shakes the helmet with open hands.","curious":"Curiosity: helmet tilted 8 to 12°, he leans in and explores with one hand.","decision":"A decision: weight forward and a clear direction.","doubt":"Doubt: a pause, a small step back and open hands.","celebrate":"A win: open torso and arms up, then the weight comes back to the center.","frustrated":"Frustration: slow and low, with no painted tears. Then he gets back in control.","scared":"A scare: he hops back with arms up in defense, then pulls himself together.","ay":"The hidden Moki’s “Ouch!”: he hops, turns around, wiggles and comes back.","hit":"Taking a hit: a short, readable reaction and a quick recovery.","typing":"Sitting with a cardboard laptop, writing code.","building":"He builds with a hammer: slow wind-up, fast hit, held impact.","juggling":"A three-ball cascade: curved paths and hands that follow along.","play":"He plays with a generic controller, different from the emblem on his chest.","push":"He pushes a block: strong lean and short steps, with believable weight.","carry":"He carries a block over his head while he walks.","pickup":"Grab or use: he crouches, picks the object up and looks it over.","dance":"A party dance, for when you find all five Mokis: side steps and alternating arms.","ready":"On guard for a game challenge, never aggressive for no reason.","attack":"A game hit: wind-up, a two-frame strike and recovery.","sit":"Sitting, relaxed.","sleep":"He sleeps sitting up, breathing slow and deep. Comes with the Zz bubble.","wake":"He wakes up and stretches.","sit_down":"From standing to sitting.","stand_up":"From sitting to standing.","dragged":"When you grab him with the mouse: he hangs from his backpack and kicks.","falling":"Falling after you let go: arms and legs flapping.","hang":"He hangs from a string and swings like a pendulum.","peek":"He peeks over an edge, helmet tilted, curious.","turn":"A full 360° turn that shows his whole volume."};
const EMOTES_EN = { bang: 'surprise or alert', question: 'doubt or curiosity', dots: 'thinking', idea: 'light bulb, an idea', star: 'star, a win', heart: 'heart, thank you', zz: 'asleep', scribble: 'scribble, frustration', music: 'music note', check: 'check mark, ready', gear: 'gear, building', ay: '“Ouch!” (hidden Moki)' };
const limpia = (t) => String(t || '').replace(/\s*\([^)]*(canon|juice|escondido|C04|hit_react|combat|referencia|Clawd)[^)]*\)/gi, '');
const GROUP_EN = { locomocion: 'Locomotion', salto: 'Jump', gestos: 'Gestures', emociones: 'Emotions', actividades: 'Activities', descanso: 'Rest', mascota: 'Pet' };

// ---------- Galería ----------
function renderGrid() {
  if (!manifest) { if (falla) $('#grid').innerHTML = `<p class="hint">${document.documentElement.lang === 'en' ? 'We couldn’t read the animation list. Reload the page in a moment.' : 'No pudimos leer la lista de animaciones. Recarga la página en un momento.'}</p>`; return; }
  const facing = $('#facing').value, size = +$('#size').value;
  const scale = size === 32 ? 3 : size === 64 ? 2 : 1;
  const grid = $('#grid');
  grid.innerHTML = '';
  const en = document.documentElement.lang === 'en';
  for (const [name, c] of Object.entries(manifest.clips)) {
    if (!c.facings.includes(facing)) continue;
    const card = document.createElement('article');
    card.className = 'clip';
    card.innerHTML = `<moki-sprite clip="${name}" facing="${facing}" size="${size}" scale="${scale}" label="Moki: ${name}"></moki-sprite>
      <h3>${(NAMES[name] || [name, name])[en ? 1 : 0]}</h3><p class="grp">${en ? GROUP_EN[c.group] : manifest.groups[c.group]} · ${c.duration} s${c.loop ? (en ? ' · loops' : ' · se repite') : ''}</p>
      <p class="note">${en ? NOTAS_EN[name] || '' : limpia(c.note)}</p><p class="code"><code>${name}</code></p>
      <p class="chips">${(c.principles || []).map((p) => `<span>${(PRINCIPLES[p] || [p])[en ? 1 : 0]}</span>`).join('')}</p>`;
    card.addEventListener('click', () => { const el = card.querySelector('moki-sprite'); el.player?.play(name, { restart: true }); });
    grid.appendChild(card);
  }
}
$('#facing').addEventListener('change', renderGrid);
$('#size').addEventListener('change', renderGrid);

// ---------- Emotes ----------
function renderEmotes() {
  if (!manifest) return;
  const g = $('#emoteGrid'), en = document.documentElement.lang === 'en';
  g.innerHTML = '';
  for (const [k, label] of Object.entries(manifest.emotes)) {
    const d = document.createElement('div');
    d.className = 'emote';
    d.innerHTML = `<moki-sprite clip="idle" facing="front" size="64" scale="2" emote="${k}"></moki-sprite><p><b>${k}</b><br>${en ? EMOTES_EN[k] || label : label}</p>`;
    g.appendChild(d);
  }
}

// ---------- Principios ----------
function renderPrinciples() {
  if (!manifest) return;
  const g = $('#prGrid');
  g.innerHTML = '';
  const en = document.documentElement.lang === 'en';
  const count = {};
  for (const c of Object.values(manifest.clips)) for (const p of c.principles || []) count[p] = (count[p] || 0) + 1;
  for (const [k, [es, enName, how, howEn]] of Object.entries(PRINCIPLES)) {
    const d = document.createElement('div');
    d.className = 'pr';
    d.innerHTML = `<b>${en ? enName : es}</b><i>${en ? es : enName}</i><p>${en ? howEn : how}</p><small>${count[k] || 0} ${en ? 'animations' : 'animaciones'}</small>`;
    g.appendChild(d);
  }
}

// ---------- Wallpapers ----------
{
  const scenes = ['cosmos', 'taller', 'juega', 'hola'];
  const targets = [['escritorio-1080p', '1920x1080'], ['escritorio-1440p', '2560x1440'], ['escritorio-4k', '3840x2160'], ['ultrawide-3440', '3440x1440'], ['celular-iphone', '1170x2532'], ['celular-android', '1080x2400']];
  const g = $('#wpGrid');
  for (const s of scenes) {
    const d = document.createElement('div');
    d.className = 'wp';
    d.innerHTML = `<img loading="lazy" src="dist/wallpapers/moki-${s}-escritorio-1080p-1920x1080.png" alt="${document.documentElement.lang === 'en' ? 'Wallpaper' : 'Fondo de pantalla'} ${s}">
      <p><b>${s}</b> ${targets.map(([t, r]) => `<a href="dist/wallpapers/moki-${s}-${t}-${r}.png" download>${r}</a>`).join(' ')}</p>`;
    g.appendChild(d);
  }
}

// ---------- Pestañas: clic, flechas, Inicio y Fin ----------
const tabs = [...document.querySelectorAll('[role=tab]')];
function pestana(b, foco) {
  tabs.forEach((x) => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
  document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
  if (foco) b.focus();
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => pestana(b));
  b.addEventListener('keydown', (e) => {
    const a = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (a === undefined) return;
    e.preventDefault(); pestana(tabs[(a + tabs.length) % tabs.length], true);
  });
});

// ---------- Primera pantalla: la imagen quieta cobra vida ----------
// Nace como imagen (se ve sin esperar nada) y sólo se cambia cuando la animación ya cargó.
// Con «menos movimiento» o nivel «Nada» se queda la imagen: Moki a medio baile, nunca parado.
const heroCalm = matchMedia('(prefers-reduced-motion: reduce)');
const hero = (() => {
  const stage = $('#heroStage'), still = $('#heroStill');
  const seq = ['dance', 'jump', 'push', 'juggling', 'typing'];
  let el = null, i = 0, timer = 0;
  // La ficha marcada siempre es la pose que se ve en grande.
  const NOMBRE = { dance: ['Moki baila', 'Moki dances'], jump: ['Moki salta', 'Moki jumps'], push: ['Moki empuja una caja', 'Moki pushes a box'], juggling: ['Moki hace malabares', 'Moki juggles'], typing: ['Moki programa', 'Moki codes'], sleep: ['Moki duerme', 'Moki sleeps'] };
  let pose = 'dance';
  const rotula = () => { still.alt = NOMBRE[pose][document.documentElement.lang === 'en' ? 1 : 0]; };
  const mark = (clip) => { pose = clip; rotula(); document.querySelectorAll('.mini').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.clip === clip))); };
  function play(clip, picked) {
    clearTimeout(timer);
    mark(clip);
    if (!el) return;
    el.setAttribute('clip', clip);
    if (manifest?.clips[clip]?.loop !== false) timer = setTimeout(next, picked ? 9000 : 4200);
  }
  function next() { i = (i + 1) % seq.length; play(seq[i], false); }
  function stop() { clearTimeout(timer); if (el) { el.remove(); el = null; } still.style.visibility = ''; still.src = `img/pose-${pose}.png`; }
  function start(first = seq[i], picked = false) {
    if (el) return play(first, picked);
    const s = document.createElement('moki-sprite');
    for (const [k, v] of Object.entries({ clip: first, facing: 'left', size: 128, scale: Math.max(1, Math.round(stage.clientWidth / 128)), pad: 34 })) s.setAttribute(k, v);
    s.setAttribute('aria-hidden', 'true');
    s.style.visibility = 'hidden';
    stage.appendChild(s);
    el = s;
    s.player.on('end', () => { if (el === s) { clearTimeout(timer); timer = setTimeout(next, 250); } });
    s.player.ready.then(() => { if (el !== s) return; s.style.visibility = ''; still.style.visibility = 'hidden'; play(first, picked); });
  }
  const alive = () => !heroCalm.matches && document.documentElement.dataset.juice !== 'nada';
  const sync = () => (alive() ? start() : stop());
  // Si piden una pose con el movimiento apagado, se muestra quieta.
  document.querySelectorAll('.mini').forEach((b) => b.addEventListener('click', () => {
    if (alive()) return start(b.dataset.clip, true);
    mark(b.dataset.clip); still.src = `img/pose-${pose}.png`;
  }));
  matchMedia('(max-width: 900px)').addEventListener('change', () => { stop(); sync(); });
  heroCalm.addEventListener('change', sync);
  return { sync, rotula };
})();

// ---------- Mascota: vive en su tira y sólo sale a la página si la sueltas ----------
const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const nivel = lee('moki-juice') || 'poquito';
document.documentElement.dataset.juice = nivel;
const strip = $('#paseo');
const enTira = () => ({ w: strip.clientWidth, h: strip.clientHeight });
const pet = new MokiPet({ juice: nivel, scale: 2, greet: false, bounds: enTira, x: Math.round(strip.clientWidth / 2) });
window.MokiPixel = { pet };
const puntero = pet._pt;
let libre = false;
function ubica() {
  const m = pet.canvas.width / 2;
  pet.x = Math.max(m, Math.min(pet.x, pet._W() - m)); // entero: nunca cortado por la orilla
  pet._place();
}
function acomoda() {
  pet.opts.bounds = libre ? null : enTira;
  pet._pt = libre ? puntero : (e) => { const r = strip.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pet.root.style.position = libre ? 'fixed' : 'absolute';
  pet.root.style.bottom = libre ? '0' : '14px';
  (libre ? document.body : strip).appendChild(pet.root);
  document.body.classList.toggle('moki-libre', libre);
  pet.target = null; pet.y = 0;
  ubica();
}
acomoda();
addEventListener('resize', ubica);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || pet.level === 'nada') return;
    io.disconnect();
    pet.player.ready.then(() => { pet.act('wave'); pet.say(document.documentElement.lang === 'en' ? 'Hi!' : '¡Hola!', 1800); });
  }, { threshold: .6 });
  io.observe(strip);
}
const soltar = $('#soltar');
function rotula() { soltar.setAttribute('aria-pressed', String(libre)); soltar.textContent = (document.documentElement.lang === 'en' ? ['Let him loose on the page', 'Bring him back'] : ['Soltarlo en la página', 'Regresarlo a su lugar'])[+libre]; }
soltar.addEventListener('click', () => { libre = !libre; acomoda(); rotula(); });

const sel = $('#juice');
sel.value = pet.level;
sel.addEventListener('change', () => { document.documentElement.dataset.juice = sel.value; guarda('moki-juice', sel.value); pet.setJuice(sel.value); hero.sync(); });
hero.sync();

// ---------- Idioma ES/EN ----------
const EN = {
  skip: 'Skip to content', espera: 'Loading the animations…', 't.video': 'Video with Claude', 't.desk': 'Desktop', 'm.dance': 'Dance', 'm.jump': 'Jump', 'nav.gallery': 'Animations', 'nav.use': 'Use it', 'nav.dl': 'Downloads', juice: 'Movement', 'nav.play': 'Play',
  'j.nada': 'None', 'j.poco': 'A little', 'j.mucho': 'A lot', kicker: 'Moki Pixel · free kit',
  h1: 'Put Moki in&nbsp;your&nbsp;game',
  lead: 'If you make games, websites or videos, here is a character ready to go: he runs, jumps, celebrates and even codes. That is 43 animations in pixel art.',
  nota: 'Free art with credit. Commercial project? Ask for permission.',
  fine: 'The code is free to use, even in projects you sell. The art is free if you give credit and your project isn’t commercial; if it is, ask for permission.', 'dl.wp': 'Wallpapers',
  'm.push': 'Push', 'm.typing': 'Code', 'm.juggling': 'Juggle', 'm.play': 'Play', 'm.sleep': 'Sleep',
  'trae.h': 'Moki, in pixel art, ready to play.',
  'trae.p': '43 animations built on the 12 principles of animation, 4 views, 3 sizes, emotes, wallpapers, programmatic videos with Claude and a pet that lives on your desktop or your website.',
  'cta.dl': 'Download the kit', 'cta.gh': 'See the repo', 'cta.use': 'Put it on your site', 'cta.anim': 'See animations', 'cta.all': 'All downloads',
  'pet.p': 'This is Moki on a page: he walks, waves and answers when you tap him.', 'pet.free': 'Let him loose on the page',
  'why.h': 'Why it exists',
  'why.p1': 'Moki is Jorge Suárez’s explorer alter ego: he discovers, makes mistakes and builds worlds while learning. This kit turns him into a character anyone can use to explore and play with AI and video games: in a game, a website, an app, a wallpaper or a video.',
  'why.p2': 'We made it open because that is how you learn best: test small, share, try again. Code is MIT; Moki’s art is CC BY-NC 4.0 (give credit, no commercial use).',
  sig: 'Made with love ❤️🎮 by JorgeSuarez.com.mx', 'gal.h': 'Animations', 'gal.view': 'View', 'gal.size': 'Size',
  'f.r': 'Right', 'f.l': 'Left', 'f.f': 'Front', 'f.b': 'Back',
  'gal.hint': 'Every view comes from Moki’s geometry: never mirrored, so the MOKI patch always stays on his right ear. You can read it at 128 px, with Moki facing right.',
  'em.h': 'Faceless expressions', 'em.p': 'Moki’s visor has no eyes or mouth. He expresses with posture, gesture and timing, plus paper bubbles above the helmet.',
  'pr.h': 'The 12 principles of animation, applied', 'use.h': 'Use it', 'dl.h': 'Downloads', 'dl.kit': 'Full kit (ZIP)',
  'dl.kit.s': 'Atlases, strips, Godot, FX, GIFs, guides', 'dl.sheet': 'Character sheet', 'dl.wp.s': 'Desktop, 4K, ultrawide and phone', 'dl.desk': 'Desktop pet',
  'foot.amor': 'Made with love ❤️🎮 by', 'foot.sig': 'To explore and play with AI and video games.', 'foot.studio': '← Moki Studio', 'foot.lic': 'Code MIT · Art CC BY-NC 4.0',
  'foot.status': 'Version 0.1, still a proposal. Built on Moki’s design from October 12, 2026.',
};
const ES = {}, TITULO = document.title, DESCRIPCION = $('meta[name=description]').content;
// Los comentarios del código también cambian de idioma; el código no.
const COMENTA = [['Moki camina por tu página. Nivel: nada · poquito · mucho · hardcore', 'Moki walks on your page. Level: nada (none) · poquito (a little) · mucho (a lot) · hardcore'], ["MokiPixel.pet.say('Texto')", "MokiPixel.pet.say('Text')"], ['data-hello="¡Hola!"', 'data-hello="Hi!"'], ['// Vista izquierda = carga moki-64-left (nunca setFlipX: el parche cambiaría de oreja)', '// Left view = load moki-64-left (never setFlipX: the patch would switch ears)'], ['# Copia dist/sprites/64/*.png a res://moki/ y dist/engines/godot/*.tres a tu proyecto', '# Copy dist/sprites/64/*.png to res://moki/ and dist/engines/godot/*.tres to your project'], ['# Filtro:', '# Filter:'], ['1) Importa moki-64-right.png:', '1) Import moki-64-right.png:'], ['3) Copia dist/engines/unity/MokiAtlasImporter.cs a Assets/Editor/', '3) Copy dist/engines/unity/MokiAtlasImporter.cs to Assets/Editor/'], ['Menú Moki → Crear clips desde JSON (usa duraciones y loops del atlas)', 'Moki menu → Crear clips desde JSON (uses the atlas durations and loops)'], ['// Arrastra dist/strips/64/right/moki_walk_right_strip12.png al IDE:', '// Drag dist/strips/64/right/moki_walk_right_strip12.png into the IDE:'], ['// GameMaker detecta «_strip12» y lo corta en 12 subimágenes.', '// GameMaker detects “_strip12” and cuts it into 12 subimages.'], ['12 fps en la configuración del sprite', '12 fps in the sprite settings'], ['"say": "¡Hola!"', '"say": "Hi!"'], ['Prueba pequeño. Aprende rápido.', 'Test small. Learn fast.'], ['node tools/scene.mjs mi-escena.json', 'node tools/scene.mjs my-scene.json'], ['# Claude puede escribir el guion: carga la skill claude/skills/moki-pixel', '# Claude can write the script: load the skill claude/skills/moki-pixel'], ['# macOS · Windows · Linux (incluye Omarchy / Hyprland)', '# macOS · Windows · Linux (Omarchy / Hyprland included)'], ['# Descarga el instalador en GitHub Releases o corre desde el código:', '# Download the installer from GitHub Releases or run it from the code:'], ['# Conéctalo a Claude Code: los hooks mandan eventos a http://127.0.0.1:47820', '# Connect it to Claude Code: the hooks send events to http://127.0.0.1:47820'], ['# (ver desktop/README.md)', '# (see desktop/README.md)']];
const CODIGO = [...document.querySelectorAll('.panels code')].map((e) => [e, e.textContent]);
function comentarios(l) { CODIGO.forEach(([e, t]) => { e.textContent = l === 'en' ? COMENTA.reduce((x, [a, b]) => x.replace(a, b), t) : t; }); }
document.querySelectorAll('[data-i18n]').forEach((el) => { ES[el.dataset.i18n] = el.innerHTML; });
const ATTR = { 'm.label': ['aria-label', 'Elige qué hace Moki', 'Pick what Moki does'], 'l.vista': ['aria-label', 'Opciones de vista', 'View options'], 'l.nivel': ['aria-label', 'Cuánto se mueve', 'How much he moves'] };
function setLang(l) {
  document.documentElement.lang = l;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    el.innerHTML = l === 'en' && EN[k] ? EN[k] : ES[k];
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => { const [a, es, en] = ATTR[el.dataset.i18nLabel]; el.setAttribute(a, l === 'en' ? en : es); });
  $('#lang').textContent = l === 'en' ? 'ES' : 'EN';
  $('#lang').setAttribute('aria-label', l === 'en' ? 'ES: Cambiar a español' : 'EN: Switch to English');
  rotula();
  try { localStorage.setItem('moki-language', l); } catch {}
  hero.rotula();
  document.title = l === 'en' ? 'Moki Pixel · Moki’s pixel art animation kit' : TITULO; $('meta[name=description]').content = l === 'en' ? 'Moki in pixel art: 43 animations, 4 views, 3 sizes, emotes, wallpapers, programmatic videos and a desktop pet. Free code; the art is free with credit, not for commercial use.' : DESCRIPCION;
  renderGrid(); renderEmotes(); renderPrinciples(); comentarios(l);
}
$('#lang').addEventListener('click', () => setLang(document.documentElement.lang === 'en' ? 'es' : 'en'));
{ let saved = null; try { saved = localStorage.getItem('moki-language') || localStorage.getItem('moki-lang'); } catch {} if (saved === 'en') setLang('en'); }
// El catálogo: si no llega, la página sigue sirviendo y lo dice.
fetch('dist/manifest.json').then((r) => { if (!r.ok) throw Error(r.status); return r.json(); }).then((m) => {
  manifest = m; $('#ver').textContent = `v${m.version}`;
  renderGrid(); renderEmotes(); renderPrinciples();
}).catch(() => { falla = true; renderGrid(); });
