/* Dev diaries, 2027-01-01. Two intervals recorded in automated play.
 * Same short wood impact as Dyad 0.7. No network, microphone, recording or autoplay. */
(() => {
  'use strict';
  const lang = document.documentElement.lang.slice(0, 2);
  const en = lang === 'en';
  const sw = document.querySelector('[data-idioma]');
  function sync(){
    const hash = location.hash;
    const leaf = document.getElementById(hash.slice(1));
    if (leaf && leaf.tagName === 'DETAILS') leaf.open = true;
    if (hash === '#t-echo' || hash === '#t-lower') {
      document.querySelector('#partidas').open = true;
      document.getElementById(hash === '#t-echo' ? 'cafe' : 'fiesta').checked = true;
      document.querySelector('#partidas').scrollIntoView();
    }
    sw.hash = hash;
  }
  sync();
  window.addEventListener('hashchange', sync);
  sw.addEventListener('click', () => {
    try { localStorage.setItem('moki-language',sw.dataset.idioma); } catch {}
    if(document.querySelector('#partidas').open && ['#prueba','#partidas','#t-lower','#t-echo'].includes(location.hash)) {
      sw.hash = document.querySelector('#cafe').checked ? 't-echo' : 't-lower';
    }
  });
  const play = document.getElementById('oir');
  const dots = [...document.querySelectorAll('.partitura i')];
  const msg = document.getElementById('nota-ritmo');
  const Audio = window.AudioContext || window.webkitAudioContext;
  const fallback = en ? 'Three taps. A short gap, then a long one.' : 'Tres golpes. Una pausa corta y otra larga.';
  if (!Audio) { msg.textContent = fallback; return; }
  let ctx, pending = false, nodes = [], run = 0, jobs = [];
  const clear = () => {
    run++;
    jobs.forEach(clearTimeout);
    jobs = [];
    nodes.forEach(n => { try { n.stop(); n.disconnect(); } catch {} });
    nodes = [];
    dots.forEach(d => d.classList.remove('ya'));
    pending = false;
    play.removeAttribute('aria-busy');
  };
  play.hidden = false;
  play.addEventListener('click', async () => {
    if (pending) return;
    clear();
    const id = run;
    const later = (f,ms) => jobs.push(setTimeout(() => { if (id === run) f(); }, ms));
    pending = true;
    play.setAttribute('aria-busy','true');
    try {
      if (!ctx || ctx.state === 'closed') ctx = new Audio();
      later(() => { clear(); msg.textContent = fallback; },4000);
      await ctx.resume();
      if (id !== run || document.hidden) return;
      const n = Math.round(ctx.sampleRate * .105);
      const impact = ctx.createBuffer(1, n, ctx.sampleRate);
      const data = impact.getChannelData(0);
      for (let i=0; i<n; i++){
        const t = i / ctx.sampleRate, a = 2*Math.PI*186*t;
        data[i] = Math.min(1,t/.0012) * Math.exp(-t/.02) *
          (.19*Math.sin(a)+.062*Math.sin(a*2.17)+.035*Math.sin(a*4.91)+Math.exp(-t*270)*(Math.random()-.5)*.16);
      }
      const start = ctx.currentTime+.045;
      [0,290,1070].forEach((ms,i) => {
        const node = ctx.createBufferSource();
        node.buffer = impact;
        node.connect(ctx.destination);
        nodes.push(node);
        node.start(start+ms/1000);
        later(() => dots[i].classList.add('ya'),ms+45);
      });
      later(clear,1570);
    } catch { clear(); msg.textContent = fallback; }
  });
  document.addEventListener('visibilitychange',() => { if(document.hidden)clear(); });
  window.addEventListener('pagehide',() => { clear(); if(ctx)ctx.close().catch(()=>{}); ctx=null; });
})();
