// Interior of the apartment. The two brass arcs are a working door knocker.
// All motion, including the timing of the impacts, is sampled from Blood.
import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const PI=Math.PI;
export function landing(){
 const scene=new T.Scene,device=new T.Group,parts=[[],[],[],[]];
 const soft={value:0},signal={value:0};
 function put(k,g,x,y,z,a=0,b=0){
   if(a)g.rotateX(a);if(b)g.rotateZ(b);g.translate(x,y,z);
   parts[k].push(g.index?g.toNonIndexed():g)
 }
 function box(k,x,y,z,w,h,d){put(k,new T.BoxGeometry(w,h,d),x,y,z)}
 function disc(k,x,y,z,r,h){put(k,new T.CylinderGeometry(r,r,h,48),x,y,z,PI/2)}
 function hoop(k,x,y,z,r,wire){put(k,new T.TorusGeometry(r,wire,14,72),x,y,z)}
 function bead(k,x,y,z,r){put(k,new T.SphereGeometry(r,22,14),x,y,z)}
 const base=1.476;
 box(0,0,base,-.046,.94,2.65,.092);
 for(const s of [-1,1]){
   box(0,s*.545,base,-.052,.13,2.6,.145);
   box(0,s*.559,base,.017,.034,2.6,.054);
   box(0,s*.49,base,.04,.022,2.6,.063);
   box(0,s*.452,base,.029,.017,2.6,.016);
   box(0,s*.39,base,.012,.075,2.6,.024);
   box(0,s*.327,base,.006,.019,2.6,.021);
   box(0,s*.306,base,.019,.017,2.6,.027);
   box(0,s*.282,base,.008,.006,2.6,.009);
   box(0,s*.783,base,-.102,.426,2.75,.207);
   box(3,s*.475,base,-.032,.018,2.6,.013);
 }
 for(let j=-1;j<=1;j++){
   for(const s of [-1,1]){
     const y=base+j*.93+s*.434;
     box(0,0,y,.003,.65,.041,.055);
     box(0,0,y+.023*s,.018,.67,.024,.05);
     box(0,0,y-.039*s,.014,.644,.014,.016)
   }
 }
 disc(1,0,base,.012,.065,.019);
 disc(1,0,base,.027,.053,.018);
 hoop(1,0,base,.037,.0465,.003);
 disc(1,0,base-.188,.008,.029,.015);
 disc(1,0,base-.188,.022,.0215,.019);
 for(const side of [-1,1]){
   disc(1,.033*side,base,.042,.011,.018);
   disc(1,.033*side,base,.055,.006,.013);
   for(let k=0;k<7;k++){
     let a=(k-3)*.338;
     bead(1,side*.056*Math.sin(a),base+.056*Math.cos(a)*side,.021,.0021)
   }
 }
 // The real moving ring pivots around the two fixed staples.
 device.position.set(0,base,.061);
 put(2,new T.CylinderGeometry(.009,.009,.072,29),0,0,0,0,PI/2);
 hoop(2,0,-.094,0,.093,.007);
 hoop(2,0,-.094,.002,.064,.0044);
 for(let s of [-1,1])bead(2,s*.028,0,0,.013);
 for(const s of [-1,1]){
   const a=s*.58;
   put(2,new T.CylinderGeometry(.004,.004,.034,21),Math.sin(a)*.079,-.094-Math.cos(a)*.079,0,0,a);
 }
 bead(2,0,-.187,-.005,.022);
 bead(2,0,-.158,0,.009);
 // Key plate and the keyhole glint below the latch.
 disc(1,.404,1.122,.041,.053,.04);
 disc(1,.404,1.122,.064,.043,.011);
 put(1,new T.CylinderGeometry(.022,.022,.052,26),.404,1.122,.088,PI/2);
 bead(1,.404,1.122,.13,.042);
 disc(1,-.245,base+.245,.004,.019,.007);
 hoop(1,-.245,base+.245,.007,.015,.004);
 const v=`varying vec3 p,n;
   void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*v;}`;
 const f=`varying vec3 p,n;uniform float kind,kid,ring;
 float g(vec2 q){return fract(65.94*fract(dot(q,vec2(.1394,.9677)))*fract(dot(q,vec2(.3511,.0291))));}
 float noise(vec2 p){vec2 q=floor(p),k=fract(p);k=k*k*(3.-2.*k);
 return mix(mix(g(q),g(q+vec2(1.,0.)),k.x),mix(g(q+vec2(0.,1.)),g(q+1.),k.x),k.y);}
 float blot(vec2 p,vec2 w){return exp(-dot(p/w,p/w));}
 float vign(float x,float w){return exp(-x*x/(w*w));}
 void main(){
   vec2 xy=p.xy-vec2(0.,1.476);
   float x=xy.x,y=xy.y;
   vec3 R=normalize(cameraPosition-p);
   float o=noise(26.*p.xy),z=noise(380.*p.xy);
   vec3 key=normalize(vec3(.58,.55,.35));
   vec3 N=normalize(n);
   vec3 amber=vec3(1.,.49,.173);
   vec3 shade=vec3(.122,.252,.283);
   vec3 col;
   float sunset=smoothstep(-.16,-.147,y+x*.34)*(1.-smoothstep(.076,.088,y+x*.34));
   float blue=blot(xy-vec2(-.441,-.1),vec2(.3,.56));
   float w=smoothstep(.41,.441,x)+smoothstep(.45,.487,-x);
   float porch=1.-.79*blot(xy-vec2(.485+(.5-kid)*.13,.012),vec2(.062,.308));
   if(kind<.5){
     vec2 a=p.xy;
     bool crossbar=abs(mod(abs(y)+.465,.93)-.465)>.374&&abs(x)<.325;
     if(crossbar)a=a.yx;
     a.x+=.012*noise(a*vec2(7.,12.))+.006*sin(6.*a.y);
     float d=noise(a*vec2(406.,4.7))+.46*noise(a*vec2(863.,53.))+.027*sin(a.x*3440.);
     float grain=.54+d*.42+.087*z+.1*o;
     float gap=.74*vign(abs(x)-.321,.01)+.56*vign(abs(x)-.393,.011)+.6*vign(abs(x)-.285,.004);
     vec3 wood=mix(vec3(.043,.035,.026),vec3(.017,.049,.061),.6+.36*noise(a*vec2(31.,4.)));
     wood*=.67+.34*grain;
     wood+=vec3(.135,.060,.014)*smoothstep(.98,1.13,d+.13*o)*smoothstep(.22,.36,abs(x));
     if(abs(x)>.607)wood=vec3(.20,.113,.062)*(.45+.56*o);
     float glow=blot(xy-vec2(.24,.104),vec2(.32,.54));
     float ray=dot(key,N);
     col=wood*(.57+ray)*(.63+shade*(3.+blue*3.1)+amber*(.81+7.5*glow+2.5*sunset+16.*w*porch));
     float l=length(xy+vec2(.044,.131));
     float shadow=.64*blot(xy+vec2(.016,.019),vec2(.079,.07))+.46*vign(l-.091,.013)+.38*vign(l-.066,.009)+.3*blot(xy+vec2(.008,.191),vec2(.045,.047));
     col*=max(.045,1.-gap-shadow);
     col+=amber*.095*w*porch+.009*blue;
   }else if(kind>2.9)col=mix(vec3(.63,.21,.041),amber*9.,porch);
   else{
     N=normalize(N+(vec3(z,noise(p.xy*237.),o)-.5)*.041);
     vec3 spec=reflect(-R,N);
     float d=dot(N,key);
     vec3 metal=mix(vec3(.313,.115,.037),vec3(.143,.109,.048),.383+.33*o);
     col=metal*(.277+.752*max(0.,d)+.2*spec.y+.35*z);
     col+=vec3(.34,.49,.694)*(.13+.69*vign(spec.x+.82,.14))*smoothstep(.18,.82,-spec.x);
     col+=amber*(1.35*vign(spec.x-.814,.116)+.31*vign(spec.y+.344,.071)+.52*vign(spec.z-.906,.06));
     col+=vec3(3.,1.94,.78)*pow(max(0.,dot(spec,key)),28.);
     col*=.66+z*.43+o*.14;
     if(kind<1.5)col*=.68;
     if(length(xy+vec2(.245,-.245))<.01)col=vec3(.008,.019,.021);
     col+=amber*abs(ring)*.067;
   }
   gl_FragColor=vec4(max(col,vec3(.0)),1.);
 }`;
 for(const [i,p] of parts.entries()){
   const geom=mergeGeometries(p,false);for(const g of p)g.dispose();
   const m=new T.ShaderMaterial({uniforms:{kid:soft,ring:signal,kind:{value:i}},vertexShader:v,fragmentShader:f});
   const obj=new T.Mesh(geom,m);(i===2?device:scene).add(obj)
 }
 scene.add(device);
 return {scene,frame(hit,time){soft.value=time;signal.value=hit;device.rotation.x=-.041-.145*hit}}
}
