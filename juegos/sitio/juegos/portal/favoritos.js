// Cada portada es jugable incluso si el conteo está fuera de línea.
(() => {
  const en = document.documentElement.lang.startsWith('en');
  const t = (a,b) => en ? b : a;
  const $ = q => document.querySelector(q);
  const board = $('#favoritos'), modal = $('#votar'), refresh = $('#actualiza');
  if (!board || !modal?.showModal || !window.fetch) return;
  const dest = '/juegos/portal/favoritos';
  const status = $('#favoritos .aviso');
  const buttons = [...document.querySelectorAll('[data-favorite]')];
  const rows = [...board.querySelectorAll('[data-count]')];
  const names = Object.fromEntries(rows.map(r => [r.dataset.count, r.querySelector('a').textContent]));
  const locale = t('es-MX','en-US');
  const format = new Intl.NumberFormat(locale);
  const dateFmt = new Intl.DateTimeFormat(locale, {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  let pending = false, picked = '', day = '', mine = null, lastRead = 0, ready = false;
  const set = (text, error = false) => {
    status.textContent = text;
    status.classList.toggle('alerta', error);
  };
  function controls() {
    refresh.setAttribute('aria-disabled', String(pending));
    for (const btn of buttons) {
      const selected = btn.dataset.favorite === mine;
      btn.querySelector('span').textContent = selected ? t('Tu voto','Your vote') : t('Votar','Vote');
      btn.setAttribute('aria-pressed', String(selected));
      btn.setAttribute('aria-disabled', String(!ready || pending || !!mine));
      btn.title = mine ? t('Ya votaste hoy por ','You voted today for ') + names[mine] : '';
    }
  }
  function show(v) {
    if (!v.totals || !/^\d{4}-\d\d-\d\d$/.test(v.date) || (v.mine!==null && !Object.hasOwn(names,v.mine))) throw Error();
    const info = rows.map(r=>v.totals[r.dataset.count]);
    if (!info.every(x=>Number.isSafeInteger(x?.total) && Number.isSafeInteger(x?.today) && x.total >= x.today && x.today >= 0)) throw Error();
    const highest = Math.max(...info.map(x=>x.today));
    day = v.date;
    mine = v.mine;
    ready = true;
    lastRead = Date.now();
    rows.forEach((r, i)=>{
      const {today,total} = info[i];
      r.cells[1].textContent = format.format(today);
      r.cells[2].textContent = format.format(total);
      r.style.setProperty('--barra',(highest ? 100*today/highest:0)+'%');
      r.classList.toggle('primero',highest>0 && today===highest);
    });
    $('#favoritos time').dateTime = day;
    $('#favoritos time').textContent = dateFmt.format(new Date(day+'T12:00:00Z'))+' · CDMX';
    set(mine ? t('Hoy votaste por ','Today you voted for ')+names[mine]+'.' :
      !highest ? t('Todavía no hay votos hoy.','No votes yet today.') : t('Votos al día.','Votes up to date.'));
  }
  async function api(init = {}) {
    const controller = new AbortController();
    const end = setTimeout(()=>controller.abort(),11000);
    try {
      const res = await fetch(dest,{credentials:'same-origin',cache:'no-store',signal:controller.signal,...init});
      if (!(res.ok || (res.status===409 && init.method==='POST'))) throw Error();
      return await res.json();
    } finally { clearTimeout(end); }
  }
  async function read() {
    if (pending) return;
    pending = true;
    controls();
    try { show(await api()); }
    catch { ready = false;set(t('No se actualizaron los votos. Sigue jugando y vuelve a intentarlo.','Votes could not be updated. Keep playing and try again later.'),true); }
    finally { pending = false;controls(); }
  }
  const channel = (()=>{ try { return new BroadcastChannel('moki-favoritos'); } catch { return null; } })();
  if (channel) channel.onmessage=()=>read();
  async function vote(id) {
    if (pending || !ready || mine) return;
    pending = true;
    controls();
    set(t('Enviando tu voto…','Sending your vote…'));
    let saved = false, attempting = false, changed = false;
    async function confirm() {
      // Volver a leer dentro del bloqueo. Otra pestaña pudo votar o cambió el día.
      const before = await api();
      changed = day !== before.date;
      show(before);
      if (mine || changed) return;
      attempting = true;
      const result = await api({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:id})});
      if (!Object.hasOwn(names,result.mine)) throw Error();
      saved = true;
      mine = result.mine;
      channel?.postMessage('saved');
      show(await api());
      if (!mine && result.date===day) {
        // Las cookies pueden estar bloqueadas.
        mine = result.mine;
        set(t('Voto registrado. El navegador no pudo guardar tu elección.','Vote recorded. Your choice could not be saved in this browser.'));
      }
    }
    try {
      if (!navigator.cookieEnabled) {
        set(t('Para recordar tu voto activa las cookies. Puedes seguir jugando.','Enable cookies to remember your vote. You can keep playing.'),true);
        return;
      }
      if (navigator.locks) await navigator.locks.request('moki-voto', confirm);
      else await confirm();
      if (changed) set(t('Ya cambió el día. Vuelve a elegir tu favorito.','It’s a new day. Pick your favorite again.'));
    } catch {
      ready = false;
      set(saved ? t('Voto registrado. Actualiza para ver los totales.','Vote recorded. Refresh to see totals.') :
        attempting ? t('Se perdió la conexión. Actualiza para comprobar tu voto.','Connection lost. Refresh to check your vote.') :
        t('No se pudo enviar el voto. Actualiza e inténtalo de nuevo.','Your vote could not be sent. Refresh to try again.'),true);
    } finally { pending = false;controls(); }
  }
  function reveal() {
    board.scrollIntoView({block:'center'});
    refresh.focus({preventScroll:true});
  }
  modal.addEventListener('close',()=>{
    if (modal.returnValue !== 'ok' || !picked) return;
    const chosen = picked;
    picked = '';
    reveal();
    vote(chosen);
  });
  buttons.forEach(btn=>{
    btn.hidden = false;
    btn.addEventListener('click',()=>{
      if (pending || !ready || mine) { reveal();return; }
      picked = btn.dataset.favorite;
      $('#por-quien').textContent = t('¿Votar por ','Vote for ')+names[picked]+'?';
      modal.returnValue = 'cancel';
      modal.showModal();
    });
  });
  board.hidden = $('.abrir-votos').hidden = false;
  refresh.onclick = read;
  read();
  if (location.hash==='#favoritos') requestAnimationFrame(()=>board.scrollIntoView());
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && Date.now()-lastRead>45000 && !modal.open) read();
  });
  addEventListener('pageshow',e=>{ if(e.persisted) read(); });
  // Al volver tras la medianoche desbloquear las portadas, sin sondear la red.
  const clock = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
  setInterval(()=>{
    if (document.hidden || pending || !ready || modal.open || Date.now()-lastRead<55000) return;
    const f = Object.fromEntries(clock.formatToParts(new Date()).map(p=>[p.type,p.value]));
    if (day !== f.year+'-'+f.month+'-'+f.day) read();
  },60000);
})();
