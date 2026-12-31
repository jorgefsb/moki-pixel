'use strict';
// The renderer belongs to the active chapter only. A download never advances story time.
async function openStudio(canvas,e){
 const m=await import('./stage.js');
 const g=await m.stage(canvas,e),gl=g.gl.getContext(),media=matchMedia('(prefers-reduced-motion: reduce)');
 const dbg=gl.getExtension('WEBGL_debug_renderer_info');
 const software=/swiftshader|llvmpipe|software|lavapipe/i.test(dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'');
 const root=canvas.parentElement,travel=by('travel');
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
 const born=performance.now();
 let print=null,motionOff=false,paused=false,hidden=false,version=0,ready=false,notice=0,request=0,sync=null,dirty=true,stopped=false;
 let s=0,mark=0,line=-1,lens=0,voice=null,pitch=0,touch=null,start=born,at=0,fixed=0,prev=0;
 let lag=0,scale=software?.63:1,stamp=0,pressure=0,intro=true,frames=0,lastKey='',photoURL='',exposed=0;
 const calm=()=>motionOff||media.matches;
 function size(still=false){
   const r=canvas.getBoundingClientRect(),x=Math.max(r.width,1),y=Math.max(r.height,1);
   const budget=software?(still?379000:222000):(still?2060000:1450000);
   const k=Math.min(Math.max(1,Math.min(devicePixelRatio||1,2))*((still||software)?1:scale),Math.sqrt(budget/(x*y))*(software||still?1:scale));
   const w=Math.max(4,Math.round(x*k)),h=Math.max(4,Math.round(y*k));
   if(canvas.width!==w||canvas.height!==h||Math.abs(pitch-x/y)>.0001||dirty){
     pitch=x/y;g.size(w,h,pitch,!still&&(software||scale<.76));dirty=false;
   }
 }
 function refresh(){if(ready&&!paused&&!request&&!stopped&&!document.hidden)request=requestAnimationFrame(tick)}
 function where(){
    if(root.dataset.open!=='true')return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    for(const b of root.querySelectorAll('.spot')){
      const i=Number(b.dataset.person),z=g.pin(i);
      if(!z||!z.every(Number.isFinite)||z[0]<-.04||z[0]>1.04||z[1]<-.06||z[1]>.93){b.hidden=true;continue}
      const card=mark?36:45;
      let x=z[0]*width,y=z[1]*height;
      if(mark&&i<4)y-=width<620?37:46;
      if(!mark&&i===1){x+=width/height<1?Math.min(75,width*.17):Math.min(width*.056,76);y=Math.max(104,y+height*.028)}
      if(!mark&&i===2){x-=width*.02;y-=height*.031}
      if(!mark&&i===2&&y>by('bottom').getBoundingClientRect().top-21){b.hidden=true;continue}
      b.hidden=false;
      b.style.left=Math.round(bound(x,card,width-card))+'px';
      b.style.top=Math.round(bound(y,78,height-66))+'px';
    }
 }
 function voiceLevel(){
   if(!voice||calm())return 0;
   const sec=voice.a.currentTime-voice.start;
   if(sec<0||sec>=voice.duration)return 0;
   const pos=Math.floor((voice.offset+sec)*voice.rate),n=Math.round(voice.rate*.037);
   let rms=0;
   for(let i=pos;i<pos+n;i+=4){let v=voice.data[i]||0;rms+=v*v}
   return Math.min(1,Math.max(0,(Math.sqrt(4*rms/n)-.002)*9))
 }
 function closeFence(){if(sync)gl.deleteSync(sync);sync=null}
 function fail(e){
    stopped=true;console.error(e);travel.hidden=false;travel.textContent=T('Se pausó la imagen 3D. Tu partida sigue guardada. ','3D view paused. Your choices are saved. ');
    const b=document.createElement('button');b.textContent=T('Reintentar','Retry');b.onclick=()=>location.reload();travel.append(b);
 }
 function tick(now){
    request=0;
    if(!ready||paused||stopped||document.hidden||gl.isContextLost())return;
    if(sync){
       const f=gl.clientWaitSync(sync,0,0);
       if(f===gl.TIMEOUT_EXPIRED)return refresh();
       closeFence();
       if(f===gl.WAIT_FAILED){if(!gl.isContextLost())fail(Error('Frame fence failed'));return}
       const delta=now-stamp;
       if(!software&&!calm()&&delta>0&&delta<300){
          lag=lag?lag*.87+delta*.13:delta;
          if(lag>36)pressure++;else pressure=Math.max(-60,pressure-1);
          if(pressure>12){scale=Math.max(.53,scale-.115);pressure=0}
          if(pressure<=-60&&lag<23){scale=Math.min(1,scale+.071);pressure=0}
       }
    }
    const still=calm();
    if(!still&&!dirty&&now-prev<1000/(document.hasFocus()?45:25)-1)return refresh();
    try{
      size(still);
      at=Math.max(0,(now-start)*.001);
      const t=still?0:(now-born)*.001;
      const key=software&&!still||scale<.67&&!still?'light':'finish';
      const out=g.draw({s,m:mark,sub:lens,line,t,at,pan:fixed,vol:voiceLevel(),calm:still,key,check:false,print});
      if(!out)return;
      intro=false;frames++;prev=now;where();
      if(!travel.hidden)travel.hidden=true;
      canvas.dataset.view=out.view;canvas.dataset.pose=out.cue??'';
      if(!still){
        stamp=now;sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();refresh()
      }
    }catch(err){fail(err)}
 }
 function proof(first,frame,reload=false){
    if(frame!==1&&frame!==2){print=null;exposed=0;photoURL='';return ''}
    if(reload&&frame===exposed&&photoURL)return photoURL;
    if(reload&&((first>>>13)&3)!==frame)return '';
    if(!reload&&(s!==first||s%64!==9||mark||lens!==frame-1||e.dyadic_turn(0,0,s,frame-1)%64!==11))return '';
    // Recreate a small, canonical shot of the work, without a performer or DOM.
    const d=512,z=document.createElement('canvas');z.width=z.height=d;
    g.size(d,d,1,false);
    const result=g.draw({s:first-first%64+9,sub:frame-1,calm:true,key:'finish',solo:true});
    if(result?.view!==(frame===1?2:1)){dirty=true;refresh();return ''}
    const c=z.getContext('2d');c.drawImage(canvas,0,0,d,d);
    print=z;exposed=frame;photoURL=z.toDataURL('image/jpeg',.92);dirty=true;refresh();return photoURL
 }
 function stage(first,scene,sub=-1,id=-1,snap=false,visit=0){
    const v=++version;
    if(visit!==mark||s!==first||lens!==sub)fixed=0;
    s=first;mark=visit;line=id;lens=Math.max(0,sub);ready=false;dirty=true;
    clearTimeout(notice);travel.hidden=true;touch=null;
    const show=()=>{if(v!==version)return;clearTimeout(notice);start=performance.now()-(snap||s%64===9?1150:0);ready=true;refresh()};
    if(mark){
      notice=setTimeout(()=>{if(v===version){travel.textContent=T('Se enciende el patio…','The courtyard lights up…');travel.hidden=false}},250);
      g.courtyard().then(show,err=>{if(v===version){clearTimeout(notice);fail(err)}})
    }else show()
 }
 function rotate(step){fixed=step===0?0:bound(fixed+step*.5,-1,1);dirty=true;refresh()}
 for(const b of root.querySelectorAll('#wander button'))b.onclick=()=>rotate(({left:-1,right:1,reset:0})[b.dataset.move]);
 canvas.addEventListener('pointerdown',ev=>{
   if(!ready||!ev.isPrimary||ev.button!==0||by('sheet').open)return;
   touch={x:ev.clientX,y:ev.clientY,pan:fixed,id:ev.pointerId,drag:false,v:version};
   canvas.setPointerCapture?.(ev.pointerId)
 });
 canvas.addEventListener('pointermove',ev=>{
   if(!touch||ev.pointerId!==touch.id)return;
   if(Math.hypot(ev.clientX-touch.x,ev.clientY-touch.y)>6)touch.drag=true;
   if(touch.drag){fixed=bound(touch.pan+(touch.x-ev.clientX)/Math.max(100,canvas.clientWidth*.39),-1,1);dirty=true;refresh()}
 });
 canvas.addEventListener('pointerup',ev=>{
   const grab=touch;touch=null;
   if(!grab||grab.drag||grab.id!==ev.pointerId||grab.v!==version||root.dataset.open!=='true'||dirty||!ready)return;
   const r=canvas.getBoundingClientRect(),n=g.hit((ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height);
   if(n>=0&&destinations().some(x=>x.i===n)){if(mark)advancePatio(n);else go(n)}
 });
 for(const what of ['pointercancel','lostpointercapture'])canvas.addEventListener(what,()=>{touch=null});
 const reset=()=>{dirty=true;refresh()};
 new ResizeObserver(reset).observe(canvas);media.addEventListener?.('change',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(request);request=0}else reset()});
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();paused=true;travel.hidden=false;travel.textContent=T('Recuperando la imagen…','Restoring the view…')});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 return {stage,proof,rotate,restartEcho(){start=performance.now();dirty=true;refresh()},suspend(on){paused=on;if(on){cancelAnimationFrame(request);request=0}else reset()},voice(a,buf,pair){voice={a,data:buf.getChannelData(0),rate:buf.sampleRate,start:a.currentTime,offset:pair[0],duration:pair[1]-pair[0]};if(!calm())refresh()},
   quiet(){voice=null},get systemStill(){return media.matches},get motionEnabled(){return !calm()},motion(on){motionOff=!on;reset();return !calm()},get software(){return software}}
}
