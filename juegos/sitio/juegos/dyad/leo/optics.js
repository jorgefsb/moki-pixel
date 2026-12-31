// All passes operate in scene linear light. Tone mapping and sRGB happen once.
import * as T from './vendor/three.module.js';
const vert=`
 varying vec2 tc;
 void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const blur=`
 varying vec2 tc;
 uniform sampler2D beauty;
 uniform vec2 pitch;
 void main(){
   vec3 col=vec3(0.);
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     vec2 p=vec2(float(i),float(j));
     vec3 at=texture2D(beauty,tc+pitch*p).rgb;
     float b=max(at.r,max(at.g,at.b));
     col+=max(vec3(0.),at-.76)*smoothstep(.81,1.67,b)*exp(-.26*dot(p,p));
   }
   gl_FragColor=vec4(col*.094,1.);
 }
`;
const frag=`
 varying vec2 tc;
 uniform sampler2D beauty;
 uniform sampler2D depthTex;
 uniform sampler2D bright;
 uniform vec4 fx;
 uniform vec4 lens;
 uniform vec4 room;
 uniform vec2 pitch;
 uniform mat4 toWorld;
 uniform mat4 inv;
 float distanceAt(vec2 u) {
   float z=texture2D(depthTex,u).x;
   return (lens.x*lens.y)/max(.0001,lens.y+z*(lens.x-lens.y));
 }
 vec2 disk(float n) {
   float phi=2.39996323*n;
   return vec2(cos(phi),sin(phi));
 }
 vec3 focus(vec2 u,vec3 c,float z) {
    // Circle of confusion in pixels, shallow response for eyes in the same plane.
    float df=abs(1.-lens.z/z);
    float fac=smoothstep(lens.w,lens.w+.77,df);
    if(fac<.018)return c;
    vec2 radius=fac*vec2(pitch.x/pitch.y,1.)*room.x;
    float w=.64;
    vec3 v=c*w;
    for(int j=0;j<22;j++){
      float n=float(j)+.43;
      vec2 xy=clamp(u+radius*disk(n)*sqrt(n/22.),vec2(.0001),vec2(.9999));
      float near=distanceAt(xy);
      float a=z<lens.z?1.:smoothstep(.83,1.27,near/lens.z);
      vec3 r=texture2D(beauty,xy).rgb;
      float k=a*(1.+.53*min(3.5,r.r));
      w+=k;v+=k*r;
    }
    return v/w;
 }
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float cone(vec3 eye,vec3 dir,float depth){
   // Integrate air in the warm shaft above the booth. Stop at the opaque surface.
   float lengthRay=min(depth,5.1);
   float stepRay=lengthRay/14.;
   vec3 p=eye+dir*stepRay*(.25+.50*hash(gl_FragCoord.xy));float sum=0.;
   vec3 top=vec3(-.648,1.61,-.921),axis=normalize(vec3(.26,-1.,.078));
   for(int i=0;i<14;i++){
     vec3 d=p-top;float t=dot(d,axis);
     float r=.061+.232*t;
     float inside=1.-smoothstep(.18,1.34,length(d-axis*t)/max(r,.001));
     sum+=stepRay*inside*step(.0,t)/(1.+.44*t*t);
     p+=dir*stepRay;
   }
   return sum;
 }
 void main(){
   float z=distanceAt(tc);
   vec3 v=texture2D(beauty,tc).rgb;
   if(fx.x>.5)v=focus(tc,v,z);
   if(fx.y>.5) {
      vec3 dye=mix(vec3(.353,.271,.331),vec3(.089,.124,.221),room.y);
      float a=1.-exp(-min(42.,max(0.,z-1.48))*.030);
      float w=dot(v,vec3(.298,.582,.12));
      v=mix(mix(v,vec3(w),a*.45),dye,a*mix(.49,.12,step(93.,z)));
   }
   if(fx.z>.5) {
     vec4 c=inv*vec4(tc*2.-1.,1.,1.);
     vec3 dir=normalize(mat3(toWorld)*c.xyz);
     v+=vec3(.29,.113,.035)*cone(toWorld[3].xyz,dir,z*length(c.xyz)/max(-c.z,.0001));
   }
   if(fx.w>.5){
    vec3 bloom=texture2D(bright,tc).rgb*.31;
    for(int k=0;k<7;k++){
      vec2 r=disk(float(k))*pitch*vec2(4.+float(k)*.87);
      bloom+=texture2D(bright,tc+r).rgb*.068+texture2D(bright,tc-r*2.9).rgb*.029;
    }
    v+=bloom*.27;
   }
   vec2 rad=(tc-.5)*vec2(1.,.93);
   v*=1.-room.z*.32*smoothstep(.062,.53,dot(rad,rad));
   vec2 shortAxis=pitch*vec2(1.,0.);
   vec2 tallAxis=pitch*vec2(0.,1.);
   if(room.z>.5&&abs(1.-lens.z/z)<.36){
     vec3 w=texture2D(beauty,tc-shortAxis).rgb,e=texture2D(beauty,tc+shortAxis).rgb;
     vec3 a=texture2D(beauty,tc-tallAxis).rgb,b=texture2D(beauty,tc+tallAxis).rgb;
     float contrast=max(length(w-e),length(a-b));
     v=mix(v,(w+e+a+b)*.25,.24*smoothstep(.08,.51,contrast));
   }
   v=max(vec3(0),v)*room.w;
   gl_FragColor=vec4(v,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
export function optics(gl){
 const hdr=gl.extensions.has('EXT_color_buffer_float'), type=hdr?T.HalfFloatType:T.UnsignedByteType;
 const z=new T.DepthTexture(4,4,T.UnsignedIntType);
 const rt=new T.WebGLRenderTarget(4,4,{type,depthTexture:z});
 const bloom=new T.WebGLRenderTarget(2,2,{type,depthBuffer:false});
 const post=new T.Scene,shine=new T.Scene,ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const v={};
 for(let [k,value] of Object.entries({beauty:rt.texture,depthTex:rt.depthTexture,bright:bloom.texture,pitch:new T.Vector2(),lens:new T.Vector4(),room:new T.Vector4(),fx:new T.Vector4(),toWorld:new T.Matrix4(),inv:new T.Matrix4()}))v[k]={value};
 const rect=new T.PlaneGeometry(2,2);
 const quad=new T.Mesh(rect,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:v,depthTest:false,depthWrite:false}));
 post.add(quad);
 const glow=new T.Mesh(rect,new T.ShaderMaterial({vertexShader:vert,fragmentShader:blur,uniforms:{beauty:v.beauty,pitch:{value:new T.Vector2()}},depthTest:false,depthWrite:false}));
 shine.add(glow);
 function size(w,h){
  gl.setSize(w,h,false);rt.setSize(w,h);bloom.setSize(Math.max(2,w>>2),Math.max(2,h>>2));v.pitch.value.set(1/w,1/h);
  glow.material.uniforms.pitch.value.set(1.65/w,1.65/h)
 }
 let mode;
 function draw(scene,cam,depth,view,late,on){
  const table=view===1,cloth=view===2;
  const multi=view===3||view===7||view===9;
  const focus=on('focus'),haze=on('haze')&&!cloth&&!multi,volume=on('volume')&&!cloth&&!multi,shineOn=hdr&&on('bloom'),aces=on('aces');
  if(mode!==aces){gl.toneMapping=aces?T.ACESFilmicToneMapping:T.NoToneMapping;mode=aces}
  gl.toneMappingExposure=1.;
  v.inv.value.copy(cam.projectionMatrixInverse);
  v.toWorld.value.copy(cam.matrixWorld);
  v.lens.value.set(cam.near,cam.far,depth,table?.112:multi?.123:cloth?.171:.09);
  v.fx.value.set(+focus,+haze,+volume,+shineOn);
  v.room.value.set(multi?.012:table?.013:cloth?.008:.0107,late,+on('grade'),cloth?1.03:multi?1.08:table?1.22:1.04);
  gl.setRenderTarget(rt);gl.render(scene,cam);
  if(shineOn){gl.setRenderTarget(bloom);gl.render(shine,ortho)}
  gl.setRenderTarget(null);gl.render(post,ortho);
 }
 return {size,draw,hdr};
}
// A reflected camera recomputes the tabletop as the player turns. No cubemap.
export function mirror(gl,scene,room){
 const rt=new T.WebGLRenderTarget(400,260,{depthBuffer:true});
 const cam=new T.PerspectiveCamera,up=new T.Vector3(0,-1,0),target=new T.Vector3;
 const p=room.baseTable;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
 uniforms:{image:{value:rt.texture},project:{value:new T.Matrix4()},clock:{value:0},droplets:{value:1}},
 vertexShader:`varying vec4 st;
 varying vec3 wp;
 uniform mat4 project;
 void main(){
  vec4 point=modelMatrix*vec4(position,1.);
  st=project*point;
  wp=point.xyz;gl_Position=projectionMatrix*viewMatrix*point;
 }`,
 fragmentShader:`
 uniform sampler2D image;
 uniform float clock,droplets;
 varying vec4 st;
 varying vec3 wp;
 float glow(vec2 pt,vec2 center){
   vec2 p=pt-center;
   float r=length(p);
   return exp(-pow((r-.044-.002*sin(clock*21.))/.012,2.))*(.65+.35*cos(13.*atan(p.y,p.x)+clock*2.6));
 }
 void main(){
  vec2 u=(st.xy/st.w)*.5+.5;
  vec2 n=vec2(sin(wp.x*156.+12.*sin(wp.z*11.)),cos(wp.z*350.+cos(wp.x*27.)*4.));
  float edge=pow(1.-max(dot(normalize(cameraPosition-wp),vec3(0,1,0)),0.),4.);
  vec3 c=texture2D(image,u+n*.0018).rgb;
  float glass=glow(wp.xz,vec2(-.147,.252))+.48*glow(wp.xz,vec2(-.014,.174));
  float a=smoothstep(0.,.15,min(u.x,u.y))*(1.-smoothstep(.85,1.,max(u.x,u.y)));
  gl_FragColor=vec4(c*vec3(.83,.67,.59)+droplets*vec3(1.2,.67,.31)*glass,a*min(.47,.112+.43*edge));
 }`});
 const top=new T.Mesh(new T.PlaneGeometry(1.493,.542),m);top.rotation.x=-Math.PI/2;top.position.set(-.216,p,.317);top.renderOrder=1;top.visible=false;scene.add(top);
 function draw(main,on,t,water){
  top.visible=false;
  if(!on)return;
  if(rt.width!==Math.max(156,gl.domElement.width>>1)||rt.height!==Math.max(156,gl.domElement.height>>1))rt.setSize(Math.max(156,gl.domElement.width>>1),Math.max(156,gl.domElement.height>>1));
  main.getWorldDirection(target);
  target.add(main.position);
  cam.position.copy(main.position);cam.position.y=2*p-main.position.y;
  target.y=2*p-target.y;cam.up.copy(up);cam.lookAt(target);
  cam.updateMatrixWorld(true);
  cam.projectionMatrix.copy(main.projectionMatrix);cam.projectionMatrixInverse.copy(main.projectionMatrixInverse);
  m.uniforms.project.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  m.uniforms.clock.value=t;m.uniforms.droplets.value=+water;
  room.bins.wood.visible=false;
  gl.setRenderTarget(rt);gl.render(scene,cam);gl.setRenderTarget(null);
  room.bins.wood.visible=true;top.visible=true;
 }
 return {draw};
}
