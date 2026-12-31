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
  // Loading is explicit. No permission is requested while fetching the local files.
  // Keep verified parts in this tab if a transfer fails. Never cache microphone data.
  let retained=[], readyHash='';
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function twice(operation,progress){
    try{return await operation(false)}catch(e){
      if(e?.message==='cancelled'||document.hidden)throw e;
      progress('retry');await delay(600);
      return await operation(true)
    }
  }
  async function download(path,size,reload){
    const ctl=new AbortController();
    const timer=setTimeout(()=>ctl.abort(),65000);
    try{
      const r=await fetch('../jugar/voice/'+path,{signal:ctl.signal,cache:reload?'reload':'default'});
      if(!r.ok)throw Error('download');
      if(!size)return await r.json();
      const blob=await r.blob();
      if(blob.size!==size)throw Error('download');
      return blob
    }finally{clearTimeout(timer)}
  }
  async function prepare(lang, progress) {
    if (locale === lang && model?.ready) return;
    if (loading) throw Error('busy');
    if(lang!=='es')throw Error('language');
    unload();loading = true;
    const ticket=armed;
    const check=()=>{if(ticket!==armed)throw Error('cancelled')};
    let url,next,waiter;
    try {
      if (!window.isSecureContext || !window.WebAssembly || !window.Worker) throw Error('unavailable');
      if (!window.Vosk) await twice(async()=>{
        check();if(window.Vosk)return;
        await new Promise((resolve,reject)=>{
          const script=document.createElement('script');
          const deadline=setTimeout(()=>{script.remove();reject(Error('library'))},30000);
          script.src='../jugar/voice/vosk.js';
          script.onload=()=>{clearTimeout(deadline);resolve()};
          script.onerror=()=>{clearTimeout(deadline);script.remove();reject(Error('library'))};
          document.head.appendChild(script)
        })
      },progress);
      check();
      const meta=await twice(reload=>download('es.json',0,reload),progress);
      if(meta.parts!==4||meta.size!==39937760||meta.hash!=='1d323d010f37b83c131ec368d0f44e7a6384ca4a17e6b846ce7d49d8465712f3')throw Error('model incomplete');
      if(readyHash!==meta.hash){retained=[];readyHash=meta.hash}
      for(let i=0;i<meta.parts;i++){
        check();
        const size=Math.min(10485760,meta.size-i*10485760);
        if(!retained[i])retained[i]=await twice(reload=>{
         check();return download('es-'+i+'.bin',size,reload)
        },progress);
        progress(Math.round(90*(i+1)/meta.parts))
      }
      check();
      const archive=new Blob(retained,{type:'application/gzip'});
      const checksum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await archive.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
      if(archive.size!==meta.size||checksum!==meta.hash){retained=[];throw Error('model incomplete')}
      check();url=URL.createObjectURL(archive);
      await twice(async()=>{
        check();progress('decode');clearTimeout(waiter);
        next?.worker?.terminate();
        next=new Vosk.Model(url+'#'+meta.hash,-1);
        await new Promise((resolve,reject)=>{
          waiter=setTimeout(()=>reject(Error('load timeout')),75000);
          next.worker?.addEventListener('error',()=>reject(Error('init error')),{once:true});
          next.on('load',m=>m.result?resolve():reject(Error('init failed')));
          next.on('error',()=>reject(Error('init error')))
        });
      },progress);
      check();retained=[];model=next;locale=lang;progress(100)
    }catch(e){
      next?.worker?.terminate();throw e
    }finally{
      loading=false;clearTimeout(waiter);
      if(url)URL.revokeObjectURL(url)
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
