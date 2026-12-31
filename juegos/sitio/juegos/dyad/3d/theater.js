'use strict';
// Dyad. WebGL2 displays the surfaces and poses from the Blood module.
// The host owns input and GPU resources. No conversation text reaches this layer.
window.openStudio=async function openStudio(canvas,e) {
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL2 not available');
 const shader=async (file,type,actor=false)=>{
  const x=await fetch(file+'?v=030');if(!x.ok)throw Error('Missing '+file);
  const s=gl.createShader(type);const source=await x.text();
  gl.shaderSource(s,actor?source.replace('#version 300 es','#version 300 es\n#define ACTOR'):source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(file+' '+gl.getShaderInfoLog(s));return s;
 };
 const program=async (vs,fs,actor=false)=>{
  const group=gl.createProgram();
  const sh=await Promise.all([shader(vs,gl.VERTEX_SHADER),shader(fs,gl.FRAGMENT_SHADER,actor)]);
  sh.forEach(x=>gl.attachShader(group,x));gl.linkProgram(group);
  if(!gl.getProgramParameter(group,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(group));
  sh.forEach(x=>gl.deleteShader(x));
  const u={};
  for(let i=0;i<gl.getProgramParameter(group,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(group,i);u[a.name]=gl.getUniformLocation(group,a.name)}
  return {program:group,u}
 };
 async function material(file) {
  const im=new Image;im.src='materials/'+file+'.webp?v=030';await im.decode();
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  return t
 }
 const [actor,room,sky,post,...materials]=await Promise.all([program('world.vert','world.frag',true),program('world.vert','world.frag'),program('sky.vert','sky.frag'),program('sky.vert','finish.frag'),...['ines','leo','print','ensemble'].map(material)]);
 const {sin,cos,PI,min,max,abs,hypot}=Math;
 const vN=4e6,iN=1.5e6,arena=e.blood_alloc(vN*4,16)>>>0,faces=e.blood_alloc(iN*4,16)>>>0,rig=e.blood_alloc(240*4,16)>>>0;
 if(!(arena&&faces&&rig))throw Error('Could not reserve space for the stage');
 const standing=new Float32Array(28);
 const working=new Float32Array(240),meshes=new Map(),keys=new Set();
 const inspect=canvas.classList.contains("inspect"),dev=gl.getExtension("WEBGL_debug_renderer_info");
 const software=!!(dev&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dev.UNMASKED_RENDERER_WEBGL)));
 let details=Number((!inspect&&software)||canvas.clientWidth<700),moving=false,anim=0,last=0,quality=1;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),memory=navigator.deviceMemory||6;
 let favorMotion=null;
 const limited=()=>reduced.matches||(favorMotion==null?software&&!inspect:!favorMotion);
 function toggleMotion(active){
    if(active&&reduced.matches)return false;
    favorMotion=!!active;calm=limited();energy=0;target=null;last=0;start=time();request();return !calm
 }
 let manual=false,deltaYaw=0,deltaPitch=0,drift=null,ts0=performance.now(),fovScale=1,target=null;
 let mark=0,save=0,section=0,lens=-1,line=-1,start=performance.now(),drawn=0,active=[0,0,0],vp=null;
 let voice=null,energy=0,calm=false,paused=false,boot=true,suppressed=false;
 let width=0,height=0,x=0,z=0;
 const originalSpots=[[-.67,1.31,-.6],[.68,1.39,-.86],[.04,1.04,.081],[-2.02,1.48,-.7]];
 let projected=originalSpots;
 const floorOpen=()=>mark?mark%32===1:save%64===0;
 const director={loadMs:0,triangles:0,frames:0,parts:{},error:'',stopped:false};
 const merge=(a,b,k)=>a+(b-a)*k;
 const clamp=(v,a,b)=>max(a,min(v,b));
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const norm=a=>{let s=1/max(.0001,hypot(...a));return a.map(x=>s*x)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const time=()=>performance.now();
 function mesh(part,level){
  const name=part+'-'+level;if(meshes.has(name))return meshes.get(name);
  const t=time();
  const size=e.mesh(arena,vN,faces,iN,part,level);
  if(size<=0||size>iN||size%3!==0)throw Error('Invalid Blood mesh '+name);
  const n=new Float32Array(e.memory.buffer,arena,vN)[vN-1];
  if(!(n>2&&n*16<vN))throw Error('Invalid vertex count '+name);
  const vao=gl.createVertexArray(),verts=gl.createBuffer(),indices=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,verts);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(e.memory.buffer,arena,n*16),gl.STATIC_DRAW);
  const refs=new Uint32Array(e.memory.buffer,faces,size), compact=n<=65535, indexType=compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,compact?new Uint16Array(refs):refs,gl.STATIC_DRAW);
  [3,3,2,3,1,4].forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,64,[0,12,24,32,44,48][i])});
  const item={vao,size,verts,indices,part,level,indexType};meshes.set(name,item);
  director.parts[name]={verts:n,triangles:size/3,bytes:size*(compact?2:4)+n*64,ms:+(time()-t).toFixed(2)};
  return item
 }
 const souvenir=gl.createTexture();
 let exposed=0,printURL='';
 function readyPrint(base,source){
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,souvenir);
   for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([245,236,209,255]));
   gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);exposed=base;
 }
 readyPrint(0);
 function proof(first,frame,fromLog=false){
   // The only legal frame values are unidentifiable shadows or flowers.
   if(frame!==1&&frame!==2){printURL='';readyPrint(0);return ''}
   if(fromLog&&frame===exposed&&printURL)return printURL;
   if(!fromLog&&(save%64!==9||lens!==frame-1||mark||e.step(save,frame-1)%64!==11))return '';
   const hold=calm;calm=true;
   const f=first-first%64+9;
   stage(f,0,frame-1,-1,true,0);
   const z=document.createElement('canvas');
   const d=z.width=z.height=640;
   const size=Math.max(2,Math.floor(Math.min(canvas.width*.91,canvas.height*.664)));
   const y=Math.min(canvas.height-size,Math.max(0,canvas.height*.435-size*.5));
   const c=z.getContext('2d');
   c.drawImage(canvas,Math.floor((canvas.width-size)/2),y,size,size,0,0,d,d);
   readyPrint(frame,z);printURL=z.toDataURL('image/jpeg',.89);
   calm=hold;return printURL
 }

 const output=gl.createFramebuffer();
 const surface=gl.createTexture(),depth=gl.createTexture();
 function resizePhoto(){
   gl.bindFramebuffer(gl.FRAMEBUFFER,output);
   gl.activeTexture(gl.TEXTURE0);
   for(const [d,tex] of [surface,depth].entries()){
     gl.bindTexture(gl.TEXTURE_2D,tex);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,d?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,d?gl.NEAREST:gl.LINEAR);
     for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
     gl.texImage2D(gl.TEXTURE_2D,0,d?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,d?gl.DEPTH_COMPONENT:gl.RGBA,d?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
     gl.framebufferTexture2D(gl.FRAMEBUFFER,d?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Lens buffer incomplete");
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 // Rotate the measured cornea position by the very same transformation
 // as world.vert. Pull focus to the nearer eye along the optical axis.
 function eyeDistance(id){
   const o=16+24*id, g=working;
   function depthAt(side){
      let x=side*(id%2?.0317:.0316)+g[o+13], y=.07069+g[o+14], z=.08882;
      let a=g[o+5]; [y,z]=[y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)];
      a=g[o+6]; [x,y]=[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a)];
      a=g[o+4]; [z,x]=[z*cos(a)-x*sin(a),x*cos(a)+z*sin(a)];
      const point=[x+g[o],y-.071+g[o+7]+g[o+1],z+g[o+2]+g[o+8]+g[o+7]*.67];
      return dot(vp.fwd,sub(point,vp.src));
   }
   return max(.06,min(depthAt(-1),depthAt(1)))
 }
 function grade(p,bg,vis){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(post.program);
    const u=post.u;
    gl.uniform1i(u.viewFrame,0);gl.uniform1i(u.depthFrame,1);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,surface);gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.uniform2f(u.pixels,width,height);
    const z=hypot(target[0]-target[3],target[1]-target[4],target[2]-target[5]);
    const welcome=mark&&mark%32===1&&(working[12]&192)&&!drift&&abs(deltaYaw)<.46;
    const opening=welcome?.628:vis&&vis!==3&&lens!==3?1.22:p===0?.325:p===9?.88:.69;
    const person=welcome?6+(save>>6&1):mark?working[11]|0:vis===1?0:vis===2?1:-1;
    director.focus=person>=0&&lens!==3?eyeDistance(person):z;
    gl.uniform1f(u.subject,director.focus);
    gl.uniform1f(u.iris,opening);
    gl.uniform1i(u.stepCount,(software&&!inspect)?4:width<680?5:7);
    gl.uniform1i(u.locationID,bg);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
 }
 function size() {
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return false;
   const scale=min(devicePixelRatio||1,1.8,Math.sqrt((software&&!inspect?296000:w<665?950000:1930000)*quality/(w*h)));
   let nw=Math.floor(w*scale),nh=Math.floor(h*scale);
   if(width!==nw||height!==nh){
     canvas.width=width=nw;canvas.height=height=nh;gl.viewport(0,0,width,height);resizePhoto();
   }
   return true;
 }
 function updatePose(t,dt){
   let pcm=0;
   if(voice){
    const a=voice.audio, elapsed=a.currentTime-voice.start;
    if(a.state==='running'&&elapsed>=0&&elapsed<voice.duration){
     const n=voice.sampleRate, at=((voice.offset+elapsed)*n)|0, data=voice.pcm;
     let sum=0,count=0;
     for(let i=max(0,at-Math.floor(n*.012));i<min(data.length,at+n*.018);i+=5){sum+=data[i]*data[i];count++}
     pcm=min(1,Math.sqrt(sum/max(1,count))*5.3)
    }else if(elapsed>=voice.duration)voice=null;
   }
   energy=merge(energy,calm?0:pcm,1-Math.exp(-(energy<pcm?47:23)*dt));
   const asp=width/height;
   let r=mark?e.people(rig,240,save,mark,(t-start)*.001,(t-ts0)*.001,+calm,asp):e.shot(rig,240,save,section,lens,line,(t-ts0)*.001,(t-start)*.001,energy,asp,+calm);
   if(r<0)throw Error('Bad camera input');
   working.set(new Float32Array(e.memory.buffer,rig,240));const g=working;
   if(mark){projected=[];for(let i=0;i<6;i++){let a=16+i*24;projected.push([g[a],g[a+1]-.235,g[a+2]])}const a=16+24*(6+(save>>6&1));projected.push([-2.61867,1.765,-2.0],[1.94,1.057,-.676],[0,1.63,-3.08],[g[a],g[a+1]-.31,g[a+2]])}else projected=originalSpots;
   let now=Array.from(g.subarray(0,9));
   // Smooth the rig in metres; visibility follows the next shot immediately.
   if(!target||calm||boot||t-start>1100)target=now;
   else {let k=1-Math.exp(-dt*13.2);target=target.map((v,i)=>merge(v,now[i],k))}
   const src=target.slice(0,3),focus=target.slice(3,6);
   let fwd=norm(sub(focus,src));
   if(drift){src[0]=drift[0];src[2]=drift[1]}
   let ax=Math.atan2(fwd[0],-fwd[2])+deltaYaw,ay=Math.asin(clamp(fwd[1],-.96,.96))+deltaPitch;
   fwd=[cos(ay)*sin(ax),sin(ay),-cos(ay)*cos(ax)];
   if(!calm)src[1]+=g[9];
   const right=norm(cross(fwd,[0,1,0])),up=norm(cross(right,fwd));
   let focal=1/Math.tan(clamp(target[6]*fovScale,22,108)*PI/360);
   let lensX=target[7],lensY=target[8];
   if(asp<1.04&&save%64===0&&!mark&&section===0){focal=min(focal,asp*3.34);lensY=.242}
   if(mark&&mark%32===1&&asp<1.04){focal=working[12]&192?max(1.146,asp*2.20):max(.79,asp*2.15)}
   if(canvas.classList.contains('inspect')){lensX=0;lensY=0}
   vp={src,right,up,fwd,aspect:asp,focal,raw:[focal/asp,focal,lensX,lensY],ax,ay};
   if(keys.size&&floorOpen()){
     let left=(keys.has('a')?1:0)-(keys.has('d')?1:0);
     let front=(keys.has('w')?1:0)-(keys.has('s')?1:0);
     if(left||front)walking(front,left,dt*1.16);
     if(keys.has('arrowleft'))deltaYaw-=dt*1.15;
     if(keys.has('arrowright'))deltaYaw+=dt*1.15;
     if(keys.has('arrowup'))deltaPitch=min(.62,deltaPitch+dt);
     if(keys.has('arrowdown'))deltaPitch=max(-.67,deltaPitch-dt)
   }
 }
 function walking(front,left,d){
   if(!vp)return;
   const {src,ax}=vp;
   const dx=(sin(ax)*front-cos(ax)*left)*d,dz=(-cos(ax)*front-sin(ax)*left)*d;
   e.walk(rig,72,section,src[0],src[2],dx,dz);
   drift=Array.from(new Float32Array(e.memory.buffer,rig,2));manual=true;request();
 }
 function project(a){
   if(!vp)return null;
   const dir=sub(a,vp.src),q=dot(vp.fwd,dir);
   if(q<.08)return null;
   const x=(1+vp.raw[2]+vp.raw[0]*dot(vp.right,dir)/q)*.5;
   const y=(1-vp.raw[3]-vp.raw[1]*dot(vp.up,dir)/q)*.5;
   return {x,y,z:q}
 }
 function align(){
    const overlay=document.getElementById('spots');
    if(!overlay)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const children=overlay.querySelectorAll('button[data-person]');
    const poslist=[];
    for(let box of children){
       let i=Number(box.dataset.person),basis=project(projected[i]);
       if(!basis) {box.style.visibility='hidden';continue}
       let xx=basis.x*w,yy=basis.y*h;
       if(!mark&&i===3&&abs(deltaYaw)<.1&&!drift&&w>650&&xx>=-65)xx=max(xx,43);
       if(!mark&&i===2&&w<620)yy+=14;
       if(mark&&w<720&&h>w){
        if(i===7)yy+=89;
        else if(i===6)yy-=69;
        else if(i===3||i===2)yy+=59;
        else if(i===9)yy+=59;
        else if(i<6)yy+=8
       }
       box.style.visibility=xx< -9||xx>w+12||yy<43||yy>h-30?'hidden':'visible';
       box.style.left=clamp(xx,39,w-39).toFixed(1)+'px';
       box.style.top=clamp(yy,60,h-52).toFixed(1)+'px';
       poslist.push(basis)
    }
    director.projections=poslist
 }
 function bind(shader) {
   const {u}=shader;gl.useProgram(shader.program);
   for(const [key,vec] of [['eye',vp.src],['rt',vp.right],['up',vp.up],['fw',vp.fwd]])if(u[key])gl.uniform3fv(u[key],vec);
   gl.uniform4fv(u.projection,vp.raw);if(u.place)gl.uniform1i(u.place,working[10])
 }
 function render(t=performance.now()) {
   if(paused||gl.isContextLost()||!size())return;
   let dt=clamp((t-last)*.001,.001,.125);
   if(!calm&&!manual&&!voice&&!(keys.size)&&t-last<31&&t-start>1080&&!boot)return;
   last=t;
   updatePose(t,dt);
   let g=working,bg=g[10]|0,vis=g[12]|0;
   const scenery=bg===2?[11,12]:bg===1?[9,10]:[7,6,8];
   const solo=mark?g[13]>0:vis!==3;
   const batch=[];
   if(mark){
     for(let i=0;i<8;i++)if(vis&(1<<i)){ if(i<6)batch.push(25+i,19+i,13+i);else batch.push(4+i-6,2+i-6,i-6) }
   }else for(let i=0;i<2;i++)if(vis&(1<<i))batch.push(4+i,2+i,i);
   const portrait=mark&&mark%32===1&&(vis&192)&&!drift;
   const actorLOD=i=>{if(i>=13)return solo?0:1;
     if(i<6){
        if(!solo&&!portrait)return 1;
        if(i===4||i===5)return 1; // keep enough topology for animated fingers
        return 0;
     }
     return (portrait||solo&&vis&&lens!==3&&bg!==2)?1:details;
   };
   if(!mark){
     batch.sort((a,b)=>a-b);
   }else if(portrait){
     batch.sort((a,b)=>(a<6?0:1)-(b<6?0:1)||a-b);
   }
   batch.push(...scenery);
   const blocks=batch.map(i=>mesh(i,actorLOD(i)));
   director.draws=blocks.length+2;
   director.gpuMeshBytes=Object.values(director.parts).reduce((sum,m)=>sum+m.bytes,0);
   // gl.bindVertexArray must be cleared before a full-screen triangle.
   gl.bindFramebuffer(gl.FRAMEBUFFER,output);gl.bindVertexArray(null);gl.clearColor(.108,.093,.121,1.);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.CULL_FACE);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);bind(room);let u=room.u;
   gl.uniform1f(u.seconds,(t-ts0)/1000);gl.uniform1i(u.plate,0);gl.uniform1i(u.positive,2);gl.uniform1i(u.proof,exposed===e.visible(save,mark,bg)?exposed:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,souvenir);gl.activeTexture(gl.TEXTURE0);
   if(bg===2){
     for(let j=0;j<7;j++){
       const a=j===6?6+(save>>6&1):j,i=16+24*a,k=4*j;
       standing[k]=g[i];standing[k+1]=g[i+2];standing[k+2]=g[i+3];standing[k+3]=mark&&(vis&(1<<a))?1:0;
     }
     gl.uniform4fv(u['gathering[0]'],standing)
   }
   let n=0;
   if(batch.length>scenery.length){bind(actor);u=actor.u;gl.uniform1i(u.plate,0)}
   for(const b of blocks){
    if(u===actor.u&&b.part>=6&&b.part<13){bind(room);u=room.u}
    gl.bindVertexArray(b.vao);
    const guest=b.part>=13?(b.part-13)%6:-1;
    const k=b.part%2,off=16+(guest>=0?guest:mark?k+6:k)*24;
    gl.uniform1i(u.piece,guest>=0?Math.floor((b.part-13)/6)*2+(guest%2):b.part);if(u.guest)gl.uniform1i(u.guest,guest);
    gl.bindTexture(gl.TEXTURE_2D,materials[guest>=0?3:b.part<2?b.part:2]);
    if(b.part<6||guest>=0){
     gl.uniform4fv(u.seat,g.subarray(off,off+4));gl.uniform4fv(u.pose,g.subarray(off+4,off+8));
     gl.uniform4fv(u.expr,g.subarray(off+8,off+12));gl.uniform4fv(u.gaze,g.subarray(off+12,off+16));
     gl.uniform1f(u.tempo,g[off+16]);gl.uniform3fv(u.action,g.subarray(off+17,off+20));
    } else gl.uniform1f(u.tempo,calm?0:.54*sin(t*.00215)+.27*sin(t*.00372));
    gl.drawElements(gl.TRIANGLES,b.size,b.indexType,0);
    n+=b.size/3
   }
   gl.bindVertexArray(null);bind(sky);gl.drawArrays(gl.TRIANGLES,0,3);
   grade(mark?mark%32===1?0:8:save%64,bg,mark?(solo?1:3):vis);
   director.triangles=n;director.pose=Array.from(g.slice(16,16+8*24));
   director.frames=++drawn;
   if(drawn===1){director.loadMs=+(performance.now()-ts0).toFixed(1);director.error=gl.getError();canvas.dataset.ready='1'}
   if(floorOpen())align();
   boot=false;
 }
 function tick(t){
   anim=0;
   try{render(t)}catch(err){director.error=err.message;console.error(err);canvas.dataset.error='1';return}
   if(!suppressed&&!paused&&!document.hidden&&(!calm||keys.size))anim=requestAnimationFrame(tick)
 }
 function request(){if(!anim&&!suppressed&&!paused&&!document.hidden)anim=requestAnimationFrame(tick)}
 function reset(inc=true){
    manual=false;keys.clear();drift=null;deltaYaw=deltaPitch=0;fovScale=1;
    if(inc){target=null;last=0;request()}
 }
 function stage(state,scene,subject,id,cut=false,next=0){
   if(mark!==next){reset(false);target=null}
   mark=next;
   const p=state%64;
   const previous=section;
   const before=save%64;
   storageClean();
   section=scene;save=state;lens=subject;line=id;start=time();
   if(p!==before||previous!==section||p===9)reset(false);
   if(previous!==scene||p===0||p===9||cut||p===1||p===2||p===12||p===14||before===9||before===2||before===1)target=null;
   energy=0;calm=limited();
   render(start);
   if(!calm)request()
 }
 function storageClean(){voice=null}
 let held=null;
 canvas.addEventListener('pointerdown',e=>{
   if(!floorOpen()||e.button!==0)return;
   held={x:e.clientX,y:e.clientY,yaw:deltaYaw,pitch:deltaPitch,id:e.pointerId};canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{
   if(held?.id!==e.pointerId)return;
   let d=e.clientX-held.x,dy=e.clientY-held.y;
   if(hypot(d,dy)<3)return;
   manual=true;deltaYaw=held.yaw-d/min(680,canvas.clientWidth)*1.44;deltaPitch=clamp(held.pitch+dy/min(720,canvas.clientHeight)*1.19,-.72,.69);
   request()
 });
 canvas.addEventListener('pointerup',e=>{
   if(!held||e.pointerId!==held.id)return;
   const d=hypot(e.clientX-held.x,e.clientY-held.y);
   held=null;
   if(d<7&&floorOpen()) {
      const point=canvas.getBoundingClientRect(),px=e.clientX-point.left,py=e.clientY-point.top;
      let good=Infinity,which=-1;
      projected.forEach((a,i)=>{
        if(!document.querySelector('#spots [data-person="'+i+'"]'))return;
        const actor=mark?(i<6||i===9):i<2;
        const hit=project(actor?[a[0],a[1]+.11,a[2]]:a);if(!hit)return;
        const factor=vp.focal*point.height/(2*hit.z);
        const dx=(px-hit.x*point.width)/max(32,(actor?.26:i===3?.26:.175)*factor);
        const dy=(py-hit.y*point.height)/max(29,(actor?.41:i===3?.53:.139)*factor);
        const dist=dx*dx+dy*dy;
        if(dist<1&&dist<good){good=dist;which=i}
      });
      if(which>=0)document.querySelector('#spots [data-person="'+which+'"]')?.click();
   }
   request()
 });
 canvas.addEventListener('pointercancel',()=>{held=null;request()});
 const strip=document.getElementById('wander');
 const gestureKeys=new Set(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown']);
 window.addEventListener('keydown',ev=>{
    if(!floorOpen()||ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.closest('input,textarea,dialog,select')||document.querySelector('dialog[open]'))return;
    const k=ev.key.toLowerCase();if(!gestureKeys.has(k))return;ev.preventDefault();manual=true;keys.add(k);request()
 });
 window.addEventListener('keyup',ev=>{keys.delete(ev.key.toLowerCase());request()});
 window.addEventListener('blur',()=>{keys.clear();held=null});
 strip?.querySelectorAll('[data-move]').forEach(b=>{
    b.onclick=ev=>{let v=b.dataset.move;if(v==='reset')reset();else if(v==='left'||v==='right')deltaYaw+=v==='left'?-.38:.38;else walking(v==='up'?1:-1,0,.17);manual=true;request()}
 });
 document.addEventListener('visibilitychange',()=>{keys.clear();if(!document.hidden){last=0;request()}});
 window.addEventListener('resize',()=>{target=null;last=0;request()});
 reduced.addEventListener('change',()=>{calm=limited();energy=0;target=null;last=0;request()});
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();suppressed=true;director.stopped=true});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 return {stage,proof,project,director,reset,motion:toggleMotion,get motionEnabled(){return !calm},get systemStill(){return reduced.matches},get software(){return software},redraw:()=>render(),voice(a,pcm,range){voice={audio:a,pcm:pcm.getChannelData(0),sampleRate:pcm.sampleRate,start:a.currentTime,offset:range[0],duration:range[1]-range[0]};if(!calm)request()},quiet(){const active=!!voice;voice=null;energy=0;if(active&&!calm)request()},clear(){keys.clear();paused=true;if(anim)cancelAnimationFrame(anim);anim=0},resume(){paused=false;last=0;request()},quality(v){quality=clamp(v,.27,1.25);request()}};
};
