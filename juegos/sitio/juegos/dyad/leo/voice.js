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
    transfer?.abort();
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
  let retained=[], readyHash='', transfer=null;
  async function download(path,size,reload,signal,measured){
    const ctl=new AbortController(),abort=()=>ctl.abort();
    if(signal.aborted)throw Error('cancelled');
    signal.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(abort,65000);
    try{
      const r=await fetch('../jugar/voice/'+path,{signal:ctl.signal,cache:reload?'reload':'default'});
      if(!r.ok)throw Error('download');
      if(!size)return await r.json();
      if(!r.body?.getReader){
        const blob=await r.blob();
        if(blob.size!==size)throw Error('download');
        measured(size);return blob
      }
      const reader=r.body.getReader(),chunks=[];
      let count=0;
      try{
        while(true){
          const item=await reader.read();
          if(item.done)break;
          count+=item.value.byteLength;
          if(count>size){abort();throw Error('download')}
          chunks.push(item.value);
          measured(count)
        }
      }finally{reader.releaseLock()}
      if(count!==size)throw Error('download');
      return new Blob(chunks)
    }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
  }
  async function prepare(lang, progress) {
    if (locale === lang && model?.ready) return;
    if (loading) throw Error('busy');
    if(lang!=='es')throw Error('language');
    unload();loading = true;
    const ticket=armed, ctl=transfer=new AbortController(), signal=ctl.signal;
    const check=()=>{if(ticket!==armed||signal.aborted)throw Error('cancelled')};
    let url,next;
    // Keep cancellation responsive while waiting on a script, a retry or the model.
    const pending=(ms,error,install)=>new Promise((resolve,reject)=>{
      check();
      let done=false,cleanup;
      const finish=e=>{
        if(done)return;
        done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);
        cleanup?.();if(e)reject(e);else resolve()
      };
      const abort=()=>finish(Error('cancelled'));
      const timer=setTimeout(()=>finish(error?Error(error):null),ms);
      signal.addEventListener('abort',abort,{once:true});
      try{cleanup=install?.(finish)}catch(e){finish(e)}
    });
    const twice=async operation=>{
      check();
      try{return await operation(false)}catch(e){
        check();
        if(document.hidden)throw e;
        progress('retry');await pending(600);
        check();return await operation(true)
      }
    };
    try {
      if (!window.isSecureContext || !window.WebAssembly || !window.Worker) throw Error('unavailable');
      if (!window.Vosk) await twice(async()=>{
        if(window.Vosk)return;
        await pending(30000,'library',finish=>{
          const script=document.createElement('script');
          script.src='../jugar/voice/vosk.js';
          script.onload=()=>finish();
          script.onerror=()=>finish(Error('library'));
          document.head.appendChild(script);
          return ()=>{script.onload=script.onerror=null;script.remove()}
        })
      });
      const meta=await twice(reload=>download('es.json',0,reload,signal));
      check();
      if(meta.parts!==4||meta.size!==39937760||meta.hash!=='1d323d010f37b83c131ec368d0f44e7a6384ca4a17e6b846ce7d49d8465712f3')throw Error('model incomplete');
      if(readyHash!==meta.hash){retained=[];readyHash=meta.hash}
      // Two independent requests at most. Store by part index, not arrival order.
      const bytes=Array.from({length:meta.parts},(_,i)=>retained[i]?.size||0);
      let cursor=0,last=-1;
      function publish(){
        check();
        const value=Math.floor(90*bytes.reduce((s,n)=>s+n,0)/meta.size);
        if(value>last){last=value;progress(value)}
      }
      publish();
      async function lane(){
        while(cursor<meta.parts){
          check();
          const i=cursor++;
          if(retained[i])continue;
          const size=Math.min(10485760,meta.size-i*10485760);
          const part=await twice(reload=>download('es-'+i+'.bin',size,reload,signal,n=>{
            bytes[i]=Math.max(bytes[i],n);publish()
          }));
          check();retained[i]=part
        }
      }
      await Promise.all([lane(),lane()]);
      check();
      const archive=new Blob(retained,{type:'application/gzip'});
      const checksum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await archive.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
      check();
      if(archive.size!==meta.size||checksum!==meta.hash){retained=[];throw Error('model incomplete')}
      url=URL.createObjectURL(archive);
      await twice(async()=>{
        progress('decode');check();
        next?.worker?.terminate();
        next=new Vosk.Model(url+'#'+meta.hash,-1);
        await pending(75000,'load timeout',finish=>{
          const fail=()=>finish(Error('init error'));
          next.worker?.addEventListener('error',fail,{once:true});
          next.on('load',m=>m.result?finish():finish(Error('init failed')));
          next.on('error',fail);
          return ()=>next?.worker?.removeEventListener('error',fail)
        })
      });
      check();retained=[];model=next;locale=lang;progress(100)
    }catch(e){
      next?.worker?.terminate();
      if(signal.aborted)throw Error('cancelled');
      throw e
    }finally{
      ctl.abort();transfer=null;loading=false;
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
