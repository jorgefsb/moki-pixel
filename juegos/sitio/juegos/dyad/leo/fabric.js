/* The two silhouettes are projected in world coordinates across a real,
   quantized Physika take. Pull the camera to see their contours cross the folds. */
import * as T from './vendor/three.module.js';
export async function screen(scene) {
 const data=await (await fetch('media/loneta.dat')).arrayBuffer(),[w,h,n,fps]=new Uint16Array(data,0,4);
 if(w!==23||h!==16||n!==144||data.byteLength!==317960)throw Error('cloth');
 const samples=new Int16Array(data,8),stride=w*h*3,pts=new Float32Array(stride),g=new T.BufferGeometry;
 const idx=[],uv=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let j=x+y*w;
  if(y<h-1&&x<w-1)idx.push(j,j+w,j+w+1,j,j+w+1,j+1);
  uv.push(x/(w-1),1-y/(h-1));
 }
 const pos=new T.BufferAttribute(pts,3);pos.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pos);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const v={tick:{value:0},remember:{value:0},weave:{value:1}};
 const m=new T.ShaderMaterial({uniforms:v,side:T.DoubleSide,
 vertexShader:`varying vec3 wp,nw;
 varying vec2 tex;
 void main(){
  tex=uv;nw=normalize(mat3(modelMatrix)*normal);
  vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 varying vec3 wp,nw;
 varying vec2 tex;
 uniform float tick,remember,weave;
 float oval(vec2 p,vec2 center,vec2 r){return (length((p-center)/r)-1.)*min(r.x,r.y);}
 float capsule(vec2 p, vec2 a, vec2 b,float r) {
    vec2 q=p-a,h=b-a;
    return length(q-h*clamp(dot(q,h)/dot(h,h),0.,1.))-r;
 }
 float silhouette(vec2 p,float wave){
   float tilt=.071+wave*.027;
   vec2 x=p+vec2(.0035*wave,.003*wave);
   vec2 a=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*x;
   float d=oval(a,vec2(-.016,.049),vec2(.126,.135));
   d=min(d,oval(a,vec2(.020,-.011),vec2(.098,.14)));
   d=min(d,oval(a,vec2(.049,-.108),vec2(.069,.054)));
   d=min(d,capsule(a,vec2(.102,.046),vec2(.14,-.019),.017));
   d=min(d,oval(a,vec2(.112,-.071),vec2(.022,.012)));
   d=min(d,capsule(p,vec2(-.044,-.096),vec2(-.076,-.282),.081));
   d=min(d,oval(p,vec2(-.174,-.383),vec2(.225,.173)));
   d=min(d,capsule(p,vec2(-.296,-.309),vec2(-.48,-.63),.113));
   d=min(d,capsule(p,vec2(-.061,-.299),vec2(.141,-.661),.107));
   d+=.0031*sin(111.*a.x+13.*sin(a.y*15.))*smoothstep(.07,.18,a.y);
   return d;
 }
 void main(){
   vec2 p=wp.xy*(1.+.38*wp.z)+vec2(.09,-.04)*wp.z;
   vec3 nn=normalize(nw);
   vec3 l=normalize(vec3(-.21,.44,1.));
   float a=sin(tick*1.33);
   float d1=silhouette(p-vec2(-.214,.05),a);
   vec2 q=(p-vec2(.188,.125))*vec2(-.928,1.03);
   float d2=silhouette(q,cos(tick*1.54+.8));
   float curl=nw.x*.0021+.009*cos(93.*q.x+2.*sin(q.y*21.));
   d2=min(d2,oval(q,vec2(-.006,.119),vec2(.153,.103))+curl);
   d1=min(d1,oval(p,vec2(-.325,.051),vec2(.093,.129)));
   d1=min(d1,oval(p,vec2(-.404,.058),vec2(.068,.056)));
   float sh=(1.-.83*(1.-smoothstep(-.014,.015,d1)))*(1.-.88*(1.-smoothstep(-.021,.022,d2)));
   float light=(.74+.41*max(0.,dot(nn,l)))*exp(-dot(p,p)*1.54);
   float thread=sin(tex.x*2387.)*sin(tex.y*1280.)*.039+sin(405.*tex.x)*.017;
   float edge=smoothstep(.00,.007,abs(.5-abs(tex.y-.5)-.021));
   vec3 dye=mix(vec3(1.,.547,.204),vec3(1.03,.726,.39),smoothstep(-.47,.41,p.y));
   vec3 col=(vec3(.022,.028,.042)+dye*light*sh)*mix(1.,(.87+.13*edge)*(1.+thread),weave);
   col=mix(col,vec3(dot(col,vec3(.262,.67,.068)))*vec3(1.,.88,.69),.37*remember);
   gl_FragColor=vec4(col,1.);
 }`});
 const fabric=new T.Mesh(g,m);fabric.frustumCulled=false;scene.add(fabric);
 const add=(color,x,y,z,w,h,d)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.67}));
  o.position.set(x,y,z);scene.add(o)
 };
 add(0x48272a,0,0,-.082,6,4,.034);
 add(0x171113,0,.504,.017,2.83,.006,.007);
 for(let j=0;j<17;j++)add(j%2?0x45292a:0x522e31,-1.61+j*.201,-.012,-.05,.199,2.4,.018);
 for(const j of [0,1,5,11,17,21,22]){
   add(0xbd7441,(j/(w-1)-.5)*1.52,.482,.041,.018,.059,.027)
 }
 let mx=0;
 function sample(seconds,t,still,baked){
    v.tick.value=still?0:t;v.remember.value=+baked;
    let p=Math.min(n-1,Math.max(0,seconds*fps)),a=Math.floor(p),f=p-a,b=Math.min(n-1,a+1);mx=0;
    for(let j=0;j<stride;j+=3){
      const x=(samples[a*stride+j]*(1-f)+samples[b*stride+j]*f)*.0001,
            z=(samples[a*stride+j+1]*(1-f)+samples[b*stride+j+1]*f)*.0001,
            y=(samples[a*stride+j+2]*(1-f)+samples[b*stride+j+2]*f)*.0001;
      pts[j]=x;pts[j+1]=y-.48;pts[j+2]=z+.013;
      mx=Math.max(mx,z);
    }
    pos.needsUpdate=true;g.computeVertexNormals();return mx;
 }
 scene.add(new T.HemisphereLight(0xfadfd2,0x444452,1.27));
 return {sample,v};
}
