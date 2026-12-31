import {MeshoptDecoder} from './vendor/meshopt_decoder.js';
/* Four provisional adult guests. Microsoft Rocketbox MIT, see guests/LICENSE.txt.
   Skeletal gestures retargeted and sampled in Blender. Eyelids, attention and
   expression are layered after that track, under the same Blood encounter cue. */
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
const files=['mara','daniel','nerea','julian'];
const c=x=>Math.min(1,Math.max(0,x));
const tx=new T.TextureLoader(),gb=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function texture(path,rgb){
 const v=await tx.loadAsync(path);
 v.flipY=false;v.colorSpace=rgb?T.SRGBColorSpace:T.NoColorSpace;
 v.anisotropy=4;return v;
}
export async function guest(i){
 const path='guests/'+files[i];
 const {scene,animations}=await gb.loadAsync(path+'.glb');
 const actor=new T.Group();actor.name=files[i];actor.add(scene);
 const mixer=new T.AnimationMixer(scene);
 const action=mixer.clipAction(animations[0]);action.setLoop(T.LoopPingPong,Infinity);action.play();
 const duration=animations[0].duration,skin=[];
 let head;
 const materials=[];
 scene.traverse(o=>{
   if(o.isBone&&/Bip01_?Head$/.test(o.name))head=o;
   if(!o.isMesh)return;
   o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;skin.push(o);
   const id=o.material.name.replace('FBX_','');
   materials.push((async()=>{
    const alpha=id==='opacity',face=id==='head';
    const file=path+'-'+id+'-';
    const [map,normalMap,specularIntensityMap]=await Promise.all([texture(file+'color.webp',true),
      alpha?null:texture(file+'normal.webp',false),alpha?null:texture(file+'specular.webp',false)]);
    o.material.dispose();
    const opt={map,roughness:face?.61:alpha?.88:.72,metalness:0,normalMap,normalScale:new T.Vector2(.55,-.55),
      side:alpha?T.DoubleSide:T.FrontSide,alphaTest:alpha?.37:0};
    if(alpha)o.material=new T.MeshStandardMaterial(opt);
    else {
      // Rocketbox specular textures encode intensity in RGB, not alpha.
      o.material=new T.MeshPhysicalMaterial({...opt,specularColorMap:specularIntensityMap,specularIntensity:.96,ior:1.4});
    }
    o.material.name=id;
   })());
 });
 await Promise.all(materials);
 const leap=[.23,1.52,.63,1.1][i];
 function update(t,cue=0,calm=false,response=0){
   const time=calm?leap:leap+t*(cue===4?.49:cue===3?.27:.87);
   mixer.setTime(time);
   const eye=(t+.92*i+1)%(3.9+.3*i),shut=calm?0:Math.pow(Math.max(0,1-Math.abs(eye-1.24)/.115),1.43);
   const lip=cue===3||cue===4?0:cue===5?.065:cue===2?.49:cue===1?.21:.085;
   const smile=(i===2&&cue===0?.4:lip)+(calm?0:.027*Math.sin(t*2.61+i));
   const jaw=calm?0:(cue===3||cue===4?0:cue===1||cue===2?.21:i===1?.09:.01)*(.52+.47*Math.sin(t*13+i));
   for(const o of skin){
    const w=o.morphTargetInfluences;
    if(!w)continue;
    w[0]=cue===5?.32:cue===3?.18:0;w[1]=w[2]=shut;w[3]=jaw;w[4]=c(smile*.85);w[5]=c(smile);
   }
   if(head){head.rotateX((cue===4?-.41:cue===3?.09:cue===5?-.13:0)*c(response*2));}
 }
 update(0);
 actor.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(actor,true);const height=bounds.max.y-bounds.min.y;
 const toes=bounds.min.y;scene.position.y-=toes;
 const counts=skin.map(x=>x.geometry.index.count/3);
 return {actor,update,head,skin,duration,height,bounds,triangles:counts.reduce((a,b)=>a+b,0)};
}

// The Rocketbox adult charts use one shared UV layout. Paint the eye on the
// moving cornea, retaining the original skin and iris samples in linear light.
// Shader changes are local to guests. They add no render pass or atlas.
function portrait(material){
 material.customProgramCacheKey=()=> 'taller-skin-v3';
 material.onBeforeCompile=shader=>{
   shader.fragmentShader=`
    float grad24(vec2 d){return exp(-dot(d,d));}
    float grain24(vec2 p){
      vec3 f=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);
    }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 mark=vMapUv*1024., skinUV=mark-vec2(512.,310.);
    vec2 halfFace=vec2(abs(skinUV.x),skinUV.y);
    vec2 irisUV=(mark-vec2(269.7,954.7))/20.1;
    float cornea=1.-smoothstep(55.,73.,length(irisUV*20.1));
    float cheek=grad24((halfFace-vec2(108.,34.))/vec2(54.,49.));
    float lip=grad24((halfFace-vec2(0.,104.))/vec2(46.,19.));
    float ridge=grad24((halfFace-vec2(0.,25.))/vec2(29.,44.));
    float shadow=grad24((halfFace-vec2(73.,-20.))/vec2(45.,22.));
    float glabella=grad24((halfFace-vec2(9.,-30.))/vec2(118.,158.));
    float epidermis=smoothstep(.012,.095,diffuseColor.r)*(1.-cornea);
    float highlight=smoothstep(0.,.1,diffuseColor.r)*(.8*cheek+.95*ridge+.45*lip);
    float hair=1.-smoothstep(.003,.035,diffuseColor.r);
    hair*=1.-smoothstep(315.,403.,mark.y);
    // Skin grain follows the rest UV rather than drifting with screen space.
    float pores=grain24(floor(mark*.88))-.5;
    float blot=grain24(floor(mark*.22))-.5;
    float mottling=(.075*pores+.046*blot)*smoothstep(.15,.76,glabella);
    float warm=.41*cheek+.23*ridge+.21*lip;
    diffuseColor.rgb*=vec3(1.+warm*.18,1.-warm*.08,1.-warm*.06);
    diffuseColor.rgb*=1.+mottling-.105*shadow;
    if(cornea>.5){
      float a=length(irisUV);
      float f=1.-smoothstep(.90,1.07,a);
      vec3 iris=diffuseColor.rgb*.28;
      iris+=vec3(.044,.022,.009)*smoothstep(.28,.52,a)*(1.-smoothstep(.64,.94,a));
      iris=mix(iris,vec3(.004,.0028,.0026),1.-smoothstep(.30,.47,a));
      iris*=1.-.55*grad24(vec2((a-.91)/.096,0.));
      vec3 sclera=mix(vec3(.189,.145,.131),vec3(.148,.062,.036),smoothstep(1.,2.45,a));
      diffuseColor.rgb=mix(sclera,iris,f)*(.49+.41*smoothstep(-.49,.75,irisUV.y));
    }
   `).replace('#include <opaque_fragment>',`
    vec3 n24=normal, v24=normalize(vViewPosition);
    float rim24=pow(clamp(1.-dot(n24,v24),0.,1.),2.17);
    vec3 warm24=normalize(vec3(-.94,.35,-.41));
    float lit24=max(0.,dot(n24,warm24));
    float key24=max(0.,dot(n24,normalize(vec3(.57,.49,.83))));
    float shine24=pow(max(0.,dot(n24,normalize(v24+vec3(.61,.61,.73)))),21.);
    float top24=smoothstep(.35,1.,n24.y);
    if(cornea>.5){
      vec2 spec=vec2(-.29,-.228);
      float glint=grad24((irisUV-spec)/vec2(.13,.104))+.31*grad24((irisUV-vec2(.4,-.17))/vec2(.09,.149));
      outgoingLight=.84*diffuseColor.rgb+vec3(1.,.856,.69)*glint*.824;
    }else{
      // Soft diffuse cheek return, cool sky fill and the practicals behind the guest.
      vec3 tone=diffuseColor.rgb;
      float front=smoothstep(.038,.265,diffuseColor.r);
      outgoingLight*=.99;
      float bodyOcclusion=1.-.54*smoothstep(455.,652.,mark.y);
      if(mark.x<203.&&mark.y>=611.)outgoingLight*=.36;
      outgoingLight+=tone*(.037+key24*.168)*vec3(1.,.95,1.06);
      outgoingLight+=tone*(1.-front)*(.089+.33*key24);
      outgoingLight+=epidermis*vec3(.076,.044,.039)*shine24*(.24+highlight+.084*pores);
      outgoingLight+=rim24*lit24*vec3(.344,.151,.061)*(.51+.71*hair+.29*epidermis);
      outgoingLight+=vec3(.034,.051,.078)*rim24*key24;
      outgoingLight+=vec3(.004,.005,.009)*top24*hair;
      outgoingLight*=mix(.64,1.,bodyOcclusion)*(1.-.094*shadow);
      outgoingLight*=1.+(.32*blot+.53*pores)*hair;
      outgoingLight+=.006*max(0.,.21-tone.r)*vec3(1.,.61,.47);
    }
    #include <opaque_fragment>
   `)
 }
}
// Preserve the moving shoulders. Turn the skull toward the conversation using
// its measured axes (+X up, +Y forward, +Z to the guest's left). A small second
// movement in the eyeballs lets them reach the listener before the head settles.
function attention(head,i){
 const identity=new T.Quaternion,axes=new T.Matrix4,up=new T.Vector3,front=new T.Vector3,side=new T.Vector3;
 const aim=new T.Vector3,inv=new T.Quaternion,q=new T.Quaternion;
 const eyes=['R','L'].map((s,j)=>{
   const eye=head.getObjectByName('Bip01_'+s+'Eye');
   // Rest-space direction to the centre of each iris, from the skinned UV pole.
   const dir=new T.Vector3(i%2?.16:.195,1,(j*2-1)*.111).normalize();
   return {eye,dir,rest:eye.quaternion.clone()}
 });
 const osc=(t)=>Math.sin(t)*.66+.34*Math.sin(2.17*t+.4);
 return (t,cue,calm,at)=>{
   const idle=calm?0:osc(t*1.61+i);
   const f=c(at*2.5),mix=f*f*(3-2*f);
   const glance=calm?0:Math.pow(Math.max(0,Math.cos(t*1.34+2.98+i*.81)),12);
   const ease=calm?0:Math.sin(5.7*at)*Math.exp(-1.94*at);
   const aimX=[.209,.078,-.092,-.22][i],aimY=i%2?-.024:.046;
   // The object-specific cue only comes from Blood after seeing the line or box.
   const toward=[.37,.48,-.41,.22][i],notice=calm?1:Math.sin(Math.PI*c((at-.047)/1.79));
   const turn=cue===4?.781:cue===3?-.047:cue===5?-.099:cue===6?toward*notice:[-.137,.132,-.129,.12][i];
   const pitch=cue===4?-.047:cue===3?-.246:cue===5?-.028:cue===2?.041:.011;
   const bank=cue===4?.042:cue===3?.048:cue===5?-.081:[.077,-.088,.087,.089][i];
   const yaw=aimX+turn+idle*.03-.07*ease;
   const lift=aimY-.165+pitch+.031*idle+.081*ease-(cue===6&&i%2?.142*notice:0);
   front.set(Math.sin(yaw)*Math.cos(lift),Math.sin(lift),Math.cos(yaw)*Math.cos(lift));
   side.set(Math.cos(yaw),0,-Math.sin(yaw)).applyAxisAngle(front,bank+.026*idle);
   up.crossVectors(front,side);axes.makeBasis(up,front,side);
   head.parent.getWorldQuaternion(inv).invert();
   q.setFromRotationMatrix(axes).premultiply(inv);
   head.quaternion.slerp(q,.45+.505*mix);
   head.getWorldQuaternion(inv).invert();
   const lookX=aimX+(cue===4?.825:cue===3?.018:cue===6?toward*notice*1.31:0)+idle*.013+glance*(i===2?-.09:.11);
   const lookY=aimY-.037+(cue===4?-.053:cue===3?-.398:cue===5?-.07:cue===6&&i%2?-.206*notice:0)-glance*.179+.008*idle;
   for(const [n,{eye,dir,rest}] of eyes.entries()){
      const h=lookX+(n?.015:-.015);
      aim.set(Math.sin(h),lookY,Math.cos(h)).normalize().applyQuaternion(inv);
      q.setFromUnitVectors(dir,aim);
      const angle=q.angleTo(identity);
      if(angle>.42)q.slerp(identity,1.-.42/angle);
      eye.quaternion.copy(rest).premultiply(q);
   }
 }
}
// One light brass hoop per ear on Mara. Both move with the skull, use a
// single draw call and stay out of the pointer targets. Head units are cm.
function accents(head){
 const xyz=[],rgb=[],idx=[],base=new T.Color(0xc58347);
 for(const s of [-1,1]){
   for(let j=0;j<=20;j++){
     const a=Math.PI*.1*j, glint=.67+.38*Math.cos(2*a)+1.07*Math.pow(Math.max(0,Math.sin(a+.69)),16);
     const start=xyz.length/3;
     for(const d of [-.095,.095]){
        const lateral=(.64+d)*Math.sin(a);
        xyz.push(3.9+(1.29+d)*Math.cos(a),1.37+lateral,s*(7.47+lateral));
        rgb.push(base.r*glint,base.g*glint,base.b*glint);
     }
     if(j)idx.push(start-2,start,start-1,start-1,start,start+1);
   }
 }
 const geo=new T.BufferGeometry;
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.name='brass-hoops';mesh.raycast=()=>{};head.add(mesh);mesh.visible=false;
 return mesh
}
// Mouth corners and cheeks travel together. Limited under three millimeters
// at neutral, and asymmetric even when two speakers share the same Blood cue.
function articulation(head,i){
 const ctrl=['L','R'].map(s=>['MouthCorner','Cheek','InnerEyebrow','OuterEyebrow'].map(n=>{
    const bone=head.getObjectByName('Bip01_'+s+n);return [bone,bone.position.clone()]
 }));
 return (cue,smile,p)=>{
   const intent=cue===1?.46:cue===2?.79:cue===3?-.14:cue===4?-.06:cue===5?.32:cue===6?.46:.09;
   for(let k=0;k<2;k++){
      const [[lip,l],[cheek,j],[inner,f],[outer,o]]=ctrl[k];
      const q=(i%2===k?.91:1.08)*intent;
      lip.position.copy(l);lip.position.x+=q*(i%2?.842:.527);
      lip.position.z+=(k?-1:1)*q*.145;lip.position.y-=q*.106;
      cheek.position.copy(j);cheek.position.x+=q*.287;cheek.position.y+=q*.15;
      inner.position.copy(f);outer.position.copy(o);
      inner.position.x+=.044*p+(cue===3?.12:cue===4?-.14:(i%2===k?.094:0));
      outer.position.x+=.12*smile+(i%2===k?0:.247)*(cue===1||cue===2?1:.14);
   }
 }
}

// Install only on courtyard instances. The terrace uses the background actors unchanged.
export function perform(q,i){
 const {head,skin}=q;
 const faceListener=attention(head,i),moveMouth=articulation(head,i),hoops=i===0?accents(head):null;
 const surface=skin.find(o=>o.material.name==='head');
 portrait(surface.material);
 const hair=skin.find(o=>o.material.name==='opacity');
 if(hair){
    hair.material.alphaTest=i===0?.341:.243;
    hair.material.roughness=.82;
    hair.material.color.setRGB(1.18,1.13,1.14);
    hair.material.emissive.setRGB(.0034,.0019,.0017);
    if(i>0){
       hair.material.customProgramCacheKey=()=> 'taller-curls-v1';
       hair.material.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
             float loft=smoothstep(.07,.83,dot(normal,normalize(vec3(-.71,.47,.14))));
             float catchLight=smoothstep(.17,.77,1.-dot(normal,normalize(vViewPosition)));
             float fibre=smoothstep(.006,.055,diffuseColor.r);
             outgoingLight+=(.36+.64*fibre)*loft*vec3(.043,.019,.008)*(.23+.78*catchLight);
             outgoingLight+=vec3(.005,.007,.011)*max(0.,normal.y)*fibre;
             #include <opaque_fragment>
          `)
       }
    }
 }
 const track=q.update;
 q.faceListener=faceListener;
 q.update=(t,cue,calm)=>{
   track(t,cue,calm,0);
   const p=calm?0:Math.sin(2.49*t+.693*i),blink=(t+.92*i+1)%(3.9+.3*i);
   const shut=calm?0:Math.pow(Math.max(0,1-Math.abs(blink-1.24)/.139),1.21);
   const look=cue===3?.226:cue===4?.109:cue===2?.176:cue===5?.094:(i===2?.231:.147);
   const squint=c(look+.018*p+(1-look)*shut);
   const smile=(cue===4?0:cue===3?0:cue===6?.34:cue===5?.21:cue===2?.83:cue===1?.49:i===2?.39:.17)+(calm?0:.045*p);
   const voice=calm||!cue||(cue>2&&cue!==6)?0:Math.max(0,Math.sin(t*8.5+i)*.079+Math.sin(t*16+i*.73)*.04+.035);
   const brow=cue===3?.51:cue===4?.035:cue===5?.315:cue===2?.34:.321;
   for(const o of skin){
    const w=o.morphTargetInfluences;
    if(!w)continue;
    w[0]=c(brow+.036*p);w[1]=squint;w[2]=c(squint+.019*(1.-shut));
    w[3]=voice;w[4]=c(smile*(i%2?1:.84));w[5]=c(smile*(i%2?.81:1));
   }
   moveMouth(cue,smile,p);if(hoops)hoops.visible=!!cue;
 }
 return q
}
