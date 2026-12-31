// Local-only press to talk. No network transcription fallback or ambient listening.
const voice = (() => {
  let model = null, locale = '', loading = false, active, stream, recognizer, input, processor, ctx;
  let current, transcript, timer, stopTimer, armed = 0;
  const off = () => {
    const old = stream;
    stream = null;
    old?.getTracks().forEach(t => t.stop());
    input?.disconnect(); input = null;
    if (processor) {processor.disconnect(); processor.onaudioprocess = null; processor = null;}
    if (ctx) ctx.close().catch(()=>{});
    ctx = null;
    clearTimeout(stopTimer);
  };
  function cancel() {
    armed++;
    off();
    clearTimeout(timer);
    recognizer?.remove(); recognizer = null;
    active = false;
    current = null; transcript = '';
  }
  function unload() {
    cancel();
    model?.terminate(); model = null; locale = '';
  }
  async function prepare(lang, progress) {
    if (locale === lang && model?.ready) return;
    if (loading) return;
    unload(); loading = true;
    let url, waiter, next;
    try {
      if (!window.isSecureContext || !window.WebAssembly || !window.Worker) throw Error('unavailable');
      if (!window.Vosk) await new Promise((resolve,reject)=>{
        const script = document.createElement('script');
        script.src='./voice/vosk.js';
        script.onload=resolve; script.onerror=reject;
        document.head.appendChild(script);
      });
      const meta=await (await fetch('./voice/'+lang+'.json')).json();
      const parts=[];
      for(let i=0; i<meta.parts; i++) {
        const part=await fetch('./voice/'+lang+'-'+i+'.bin');
        if(!part.ok) throw Error('model unavailable');
        parts.push(await part.blob());
        progress(Math.round(90*(i+1)/meta.parts));
      }
      const archive = new Blob(parts,{type:'application/gzip'});
      const checksum = [...new Uint8Array(await crypto.subtle.digest('SHA-256',await archive.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
      if(archive.size!==meta.size || checksum!==meta.hash) throw Error('model incomplete');
      url = URL.createObjectURL(archive);
      next = new Vosk.Model(url+'#'+meta.hash,-1);
      await new Promise((resolve,reject)=>{
        waiter = setTimeout(()=>reject(Error('load timeout')),45000);
        next.on('load',m=>m.result ? resolve() : reject(Error('init failed')));
        next.on('error',()=>reject(Error('init error')));
      });
      model = next; locale = lang; progress(100);
    } catch(e) {
      next?.worker?.terminate(); throw e;
    } finally {
      loading = false; clearTimeout(waiter);
      if(url) URL.revokeObjectURL(url);
    }
  }
  function begin(sampleRate, events) {
    current=events; transcript=''; active=true;
    const own = recognizer = new model.KaldiRecognizer(sampleRate);
    own.on('partialresult',m=>{
      if(own===recognizer) current.partial((transcript+' '+(m.result.partial||'')).trim());
    });
    own.on('result',m=>{
      if(own!==recognizer) return;
      transcript = (transcript+' '+m.result.text).trim();
      if(m.dyadFinal) {
        const end=current.done, t=transcript;
        cancel(); end(t);
      } else current.partial(transcript);
    });
    own.on('error',()=>{if (own===recognizer) {const fail=current.error;cancel();fail('speech');}});
  }
  function stop() {
    armed++;
    off();
    if(!active || !recognizer) return;
    active=false;
    current.wait();
    timer=setTimeout(()=>{const fail=current?.error;cancel();fail?.('timeout')},12000);
    recognizer.retrieveFinalResult();
  }
  async function start(events) {
    if(!model?.ready || recognizer || ctx) return;
    const ticket=++armed;
    try {
      ctx = new (window.AudioContext||window.webkitAudioContext)();
      await ctx.resume();
      if(ticket!==armed) return;
      const got = await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});
      if(ticket!==armed) {got.getTracks().forEach(t=>t.stop());return;}
      stream=got; input=ctx.createMediaStreamSource(stream);
      processor=ctx.createScriptProcessor(2048,1,1);
      begin(ctx.sampleRate,events);
      processor.onaudioprocess=event=>{if(active && recognizer)recognizer.acceptWaveform(event.inputBuffer);};
      input.connect(processor); processor.connect(ctx.destination);
      stopTimer=setTimeout(stop,15000);
      events.start();
    } catch(e) {if(ticket===armed){cancel();events.error(e.name);}}
  }
  return {start,stop,cancel,unload,prepare,ready:lang=>locale===lang&&model?.ready,busy:()=>!!(recognizer||ctx||loading)};
})();
