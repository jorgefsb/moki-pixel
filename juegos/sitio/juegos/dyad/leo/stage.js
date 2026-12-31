import * as T from './vendor/three.module.js';
import {makeLeo} from './actor.js';
import {terrace} from './terrace.js';
import {optics,mirror} from './optics.js';
import {landing} from './landing.js';
import {screen} from './fabric.js';
const p3=(...a)=>new T.Vector3(...a);
export const effects=['fibre','texture','rough','occlusion','shadow','skin','mirror','water','edge','volume','bloom','aces','focus','haze','grade','pbr'];
export async function stage(canvas,e){
 const gl=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 let webError='';
 gl.debug.onShaderError=(context,pr,vs,fs)=>{webError=context.getProgramInfoLog(pr)+' '+context.getShaderInfoLog(vs)+' '+context.getShaderInfoLog(fs);console.error(webError)};
 gl.outputColorSpace=T.SRGBColorSpace;
 gl.info.autoReset=false;
 gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;gl.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene,cloth=new T.Scene,cam=new T.PerspectiveCamera(31,1,.021,112);
 const manager=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve});
 const room=terrace(scene),pp=optics(gl),plane=mirror(gl,scene,room);
 let [actor,sheet,hall]=await Promise.all([makeLeo(e,scene),screen(cloth),import('./evening.js').then(m=>m.evening(scene)).catch(()=>null)]);
 await manager;
 const ptr=e.blood_alloc(32*4,16)>>>0;
 let garden,waiting,door;
 let pitch=1,w=0,h=0,slow=false,shadowed=false,oldView=-1;
 const point=new T.Vector3;
 let cameraFocus;
 async function courtyard() {
   if(garden)return garden;
   if(!waiting)waiting=import('./workshop.js').then(m=>m.workshop()).then(x=>garden=x).catch(err=>{waiting=null;throw err});
   return waiting;
 }
 function size(x,y,aspect=x/y,cheap=false){
    if(!x||!y)return;
    const changed=w!==x||h!==y;w=x;h=y;slow=cheap;pitch=Math.min(10,Math.max(.16,aspect));
    cam.aspect=pitch;if(changed)pp.size(w,h);
 }
 const memory={view:-1,calls:0,triangles:0,hdr:pp.hdr,hand:false,blink:0,phase:0,fibres:0,cloth:0};
 let on=id=>true,group='',cacheMode;
 function settings(key='finish'){
   if(key===cacheMode)return;cacheMode=key;
   const neg=key.startsWith('-');
   const fill=key==='finish'||key==='light';
   on=id=>fill?key==='finish'||!['volume','bloom','mirror','shadow'].includes(id):neg?id!==key.slice(1):id===key;
   const v=actor.v;
   v.pbr.value=+on('pbr');
   v.layer.value.set(+on('texture'),+on('rough'),+on('occlusion'),+on('skin'));v.edgeBoost.value=+on('edge');
   sheet.v.weave.value=+on('texture');
   shadowed=false;
 }
 function draw({s=0,m=0,sub=0,line=-1,t=0,at=0,vol=0,pan=0,calm=false,key='finish',check=true,solo=false,print=null}={}){
   const view=e.frame(ptr,32,s,m,sub,t,at,pan,pitch,+calm);
   if(view<0)throw Error('frame rejected');
   const f=new Float32Array(e.memory.buffer,ptr,32);
   settings(key);memory.view=view;memory.cue=f[14];memory.rhythm=null;memory.strike=0;memory.phase=s%64;memory.cloth=0;memory.fibres=0;memory.hand=false;memory.blink=0;
   cam.position.set(f[0],f[1],f[2]);point.set(f[3],f[4],f[5]);cam.lookAt(point);
   cam.fov=f[6];cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=-f[7];cam.projectionMatrix.elements[9]=-f[8];
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
   const late=f[10],table=view===1,waitingRoom=view===3||view===4||view===5||view===6;
   if(!waitingRoom&&garden?.scene.getObjectByName('shared-print'))garden.draw(-1,-1,0,0,0,true,false,0,0,null);
   let current;
   gl.info.reset();
   const doShadows=on('shadow')&&(table||waitingRoom);
   if(doShadows&&(!shadowed||oldView!==view||waitingRoom)){gl.shadowMap.needsUpdate=true;shadowed=true}
   if(!doShadows){gl.shadowMap.needsUpdate=false;shadowed=false}
   if(waitingRoom){
      if(!garden)return null;
      current=garden.scene;
      garden.draw(view,f[16],f[9],f[14],at,calm,doShadows,m,f[15],f[15]?print:null);
   }else if(view===9){
      if(!door)door=landing();current=door.scene;door.frame(f[28],f[29]);memory.strike=f[28];memory.rhythm=[f[26],f[27]];
   }else if(view===2){
      current=cloth;
      memory.cloth=sheet.sample(f[11],f[9],calm,s%64===12);
   }else{
      current=scene;
      actor.root.visible=view!==7&&!solo&&!(table&&(s%64===9||s%64===12||f[22]>0));
      room.lightRig(late,on('pbr'),f[9],f[12]);room.light.castShadow=doShadows;room.story(f[22],f[17],f[25],s%64);
      hall?.(f[9],room.bins.show.visible&&![9,12].includes(s%64),calm);
      room.bins.petal.position.x=f[12]*3;room.bins.leaf.position.x=f[12]*1.39;room.bins.water.position.z=f[12];
      room.bins.inlay.position.x=f[12]*.61;room.bins.glass.position.x=f[12]*.54;
      room.bins.trim.position.x=f[12]*.68;
      const cafe=view===8||f[17]===1;
      const v=actor.v;
      v.ambient.value=cafe?1.05:.941-late*.14;
      v.warm.value.set(cafe?1.1:1.086,cafe?.99:.889,cafe?.86:.737);
      v.keyPos.value.set(cafe?-.58:.843,.446,cafe?.88:.663);
      const r=actor.pose(s,line,calm?.88:t,calm?1.1:at,vol,pitch,calm);
      memory.hand=r.visible;memory.wrist=r.wrist;memory.cue=f[14];memory.blink=r.blink;memory.mouth=r.mouth;
      if(m&&[3,4,5].includes(f[14])){v.grin.value=-.18;actor.head.rotation.z=.014}
      if(m&&[7,12,14].includes(m%32)){v.grin.value=.95;actor.head.rotation.z-=.057}
      if(m&&m%32===11){v.grin.value=.13;actor.head.rotation.x=.088;v.gaze.value.y+=2.4}
      let tier=(table||view===7||!on('fibre'))?0:slow||h<470?1:h<800||f[2]>.82?2:3;
      memory.fibres=actor.coiffure(tier,2*Math.tan(cam.fov*Math.PI/360)/h,f[13],calm?0:.5*Math.sin(t*3.7)*Math.exp(-Math.max(at-.14,0)*1.75),+on('edge'));
      plane.draw(cam,table&&on('mirror'),f[9],on('water'));
   }
   // Depth of the subject on the optical axis, independent of the framing shift.
   const depth=point.clone().setZ(f[20]).applyMatrix4(cam.matrixWorldInverse);
   let focus=-depth.z;
   if(view===0||view===8)focus=-actor.head.localToWorld(p3(0,0,.07)).applyMatrix4(cam.matrixWorldInverse).z;
   pp.draw(current,cam,focus,view,late,on);
   if(webError)throw Error(webError);
   memory.calls=gl.info.render.calls;memory.triangles=gl.info.render.triangles;memory.lens=focus;
   memory.h=h;memory.w=w;memory.t=t;memory.pan=pan;memory.at=at;memory.key=key;
   memory.gl=check?gl.getContext().getError():0;oldView=view;
   return memory;
 }
 function hit(x,y){
   const ndc=new T.Vector2(2*x-1,1-2*y);
   const ray=new T.Raycaster();ray.setFromCamera(ndc,cam);
   if(memory.view===3&&garden){
     let answer=ray.intersectObjects(garden.targets,true)[0]?.object;
     while(answer){if(Number.isInteger(answer.userData.event))return answer.userData.event;answer=answer.parent}
     return -1;
   }
   if([0,1,8].includes(memory.view)){
     const r=ray.intersectObjects([actor.body,actor.head,room.bins.petal,room.bins.pot,room.bins.glass,room.bins.trim],true)[0]?.object;
     if(!r)return -1;
     return r.parent===actor.head||r.parent===actor.body?1:2;
   }
   return -1;
 }
 function pin(n){
   let p;
   if(memory.view===3&&garden)p=garden.pin(n);
   else if(n===1)p=actor.head.localToWorld(p3(.059,.074,.057));
   else if(n===2)p=p3(-.308,-.095,.154);
   if(!p)return null;
   p.project(cam);return [(p.x+1)*.5,(1-p.y)*.5];
 }
 return {draw,size,courtyard,pin,hit,memory,gl};
}
