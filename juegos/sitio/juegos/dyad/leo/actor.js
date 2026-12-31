import {MeshoptDecoder} from './vendor/meshopt_decoder.js';
/*
 * Leo. An articulated GLB from Blender in metres. The portrait supplies UV colour.
 * Eye rotations, blinking, jaw, cheeks, facial tension and palm use WASM signals.
 * A split at the lips exposes the oral cavity. The eyelids wrap separate corneas.
 */
import {comb} from './fibres.js';
import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
const MT=.064/303;
const partTypes=['Head','Crown','Ear','Neck','Shirt','Eye','Lid','Oral','Tooth','Collar','Opening','Seam','Button','Wisps','Palm','Finger','Thumb','Sleeve','Plinth'];
const shared=`
uniform float blink;
uniform float grin;
uniform float lips;
uniform float brow;
uniform float time;
uniform float kind;
uniform float side;
uniform vec2 gaze;
uniform mat4 toBody;
uniform mat4 toHead;
uniform vec3 warm;
uniform float pbr;
uniform vec3 keyPos;
uniform float ambient;
varying vec2 tex;
varying vec3 world;
varying vec3 normalW;
varying vec3 objectPoint;
const float M=.064/303.;
float bell(vec2 x){return exp(-dot(x,x));}
float ss(float x,float y,float v){return smoothstep(0.,1.,(v-x)/(y-x));}

`;
const vs=shared+`
void main(){
  tex=uv;
  vec3 p=position;
  vec3 q=p/M; 
  vec2 pix=vec2(q.x+635.,587.-q.y);
  if(kind<.5 && q.z>100.){
    float ax=abs(q.x);
    float near=ss(143.,262.,q.z);
    float ex=pix.x<635.?484.:787.;
    float dx=(pix.x-ex)/74.;
    float act=1.-smoothstep(.87,1.26,abs(dx));
    float aim=590.+dx*dx*4.+(ex<635.?5.:-5.)*dx+6.;
    float dy=pix.y-aim;
    float ey=ss(63.,25.,abs(dy))*act*near;
    float top=ss(-1.,-6.,dy);
    float close=ey*(blink+(1.-blink)*(.127+.069*max(0.,grin)+.102*max(0.,-brow)));
    float lean=bell(vec2((ax-148.)/109.,(pix.y-523.)/28.));
    float gather=bell(vec2((ax-82.)/40.,(pix.y-525.)/44.));
    float cheek=bell(vec2((ax-158.)/104.,(pix.y-732.)/83.));
    float sm=grin*(q.x<0.?.77:1.18);
    p.y+=M*(dy*close + lean*(brow*8.1+(q.x<0.?1.4:-1.1)) + 7.*gather*min(0.,brow)+6.*cheek*sm);
    p.y+=M*ss(32.,10.,abs(dy))*act*(1.-top)*sm*2.5;
    p.x+=M*sign(q.x)*gather*6.2*min(brow,0.);
    p.z+=M*(4.8*cheek*sm+close*(4.6+7.*top)+2.*lean*abs(brow));
    if(pix.y>773. && ax<272.){
      float mouth=bell(vec2(q.x/125.,(pix.y-928.)/89.));
      float corner=bell(vec2((ax-114.)/69.,(pix.y-919.)/63.));
      float sweep=bell(vec2((ax-119.)/79.,(pix.y-907.)/95.));
      float up=ss(922.,913.,pix.y);
      float down=ss(917.,922.,pix.y);
      float seal=918.+5.*pow(abs(q.x/130.),2.)-2.*bell(vec2((ax-40.)/19.,0.))+2.*bell(vec2(q.x/12.,0.));
      if(abs(pix.y-918.)<10.){down=step(seal-.5,pix.y);up=1.-down;}
      float weight=ss(130.,24.,ax);
      float moveJaw=ss(890.,946.,pix.y)*ss(262.,144.,ax);
      p.y+=M*near*(.96*(1.-lips)*mouth*(down-up)+corner*32.*sm + up*weight*mouth*4.3*lips -
         down*weight*mouth*23.5*lips-17.5*moveJaw*lips);
      p.x+=M*sign(q.x)*(24.*sweep*sm-5.3*lips*mouth);
      p.z+=M*(5.5*mouth*lips-10.*sm*corner-7.*lips*moveJaw);
    }
  }else if(abs(kind-3.)<.1){
    // The base of the neck follows the torso. The top tracks Leo's actual
    // skull instead of a constant offset, including when he pulls back.
    float join=ss(-.152,-.065,p.y);
    vec3 anchored=p;
    anchored.z+=.006*ss(-.060,-.114,p.y);
    anchored.x*=.965;
    p=mix(p,(toBody*vec4(anchored,1.)).xyz,join);
    float s=ss(-.071,-.126,p.y)*ss(-.213,-.148,p.y);
    p.x*=1.+.045*s;
    p.z+=s*ss(.006,.028,p.z)*(.008+.002*cos(p.x*116.));
  }else if(abs(kind-14.)<.1 && p.y<-.037){
    // Only the covered forearm bends toward the elbow. Blood's wrist,
    // fingertips, gesture timing and palm silhouette remain untouched.
    float t=ss(-.038,-.076,p.y);
    float cy=-.004-.47*max(0.,-p.y-.039);
    float cz=.34*p.y-.24*max(0.,-p.y-.065);
    p.x=mix(p.x,cy+(p.x-.04*p.y)*.73,t);
    p.z=mix(p.z,cz+(p.z-.32*p.y)*.73,t);
  }else if(abs(kind-4.)<.1){
    float chest=ss(.071,.183,abs(p.x));
    float arm=ss(.158,.225,abs(p.x));
    p.x*=1.+.07*chest;
    p.y+=.0072*chest*ss(-.305,-.179,p.y);
    p.z+=.0045*(sin(63.*p.x+29.*p.y+sin(p.y*75.))+.55*cos(95.*p.x-64.*p.y))*chest;
    p.z-=.013*ss(-.204,-.346,p.y);
    p.z+=.013*arm*ss(-.156,-.255,p.y);
    float ax=abs(p.x);
    float seam=ax+.287*p.y;
    float wedge=ss(.042,.096,ax)*ss(-.12,-.176,p.y)*ss(.001,.021,p.z);
    p.z+=wedge*(.010*ss(.076,.138,seam)-.012*bell(vec2((seam-.074)/.024,0.)));
    p.z+=wedge*.0065*sin(seam*106.+p.y*67.+sin(p.y*50.)+.88*sign(p.x));
  }else if(abs(kind-6.)<.1){
     float dx=(pix.x-(side<0.?484.:787.))/74.;
     float aim=596.+4.*dx*dx+(side<0.?5.:-5.)*dx;
     float press=blink+(1.-blink)*(.127+.069*max(0.,grin)+.102*max(0.,-brow));
     p.y+=M*press*(pix.y-aim);
     p.z+=M*press*11.6;
  }else if(abs(kind-7.)<.1){
     p.y-=lips*8.*M;
  }else if(abs(kind-8.)<.1){
     p.y+=M*(4.8+1.2*lips);p.z+=M*(-13.+10.*lips);;
  }
  objectPoint=p;
  world=(modelMatrix*vec4(p,1.)).xyz;
  normalW=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fs=shared+`
uniform sampler2D atlas;
uniform sampler2D surface;
uniform float studioLook;
uniform vec4 layer;
uniform float edgeBoost;
const float PI=3.14159265;
vec3 swatch(vec2 pt){return texture2D(atlas,clamp(pt,vec2(.001),vec2(.999))).rgb;}
float hash21(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec3 pbrTerm(vec3 N,vec3 V,vec3 L,vec3 albedo,float rough,float metal,vec3 radiance) {
 vec3 H=normalize(V+L);
 float NoV=max(.001,dot(N,V));
 float NoL=max(0.,dot(N,L)),LoH=max(0.,dot(L,H)),NoH=max(0.,dot(N,H));
 float a=rough*rough,a2=a*a;
 float den=NoH*NoH*(a2-1.)+1.;
 float D=a2/(PI*den*den+.0001);
 float k=(rough+1.)*(rough+1.)*.125;
 float vis=.25/((NoL*(1.-k)+k)*(NoV*(1.-k)+k)+.00001);
 vec3 F0=mix(vec3(.029),albedo,metal);
 vec3 F=F0+(1.-F0)*pow(1.-LoH,5.);
 vec3 diff=(1.-F)*(1.-metal)*albedo;
 return radiance*NoL*(diff+F*(D*vis)*1.33);
}
void main(){
 vec3 q=objectPoint/M;
 vec3 N=normalize(normalW);
 vec3 V=normalize(cameraPosition-world);
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(keyPos);
 vec2 pt=tex;
 vec2 uv=tex*1254.;
 vec3 base=vec3(.32,.117,.072);
 float r=.56,metal=0.,oc=1.,hair=0.,skin=0.,scatter=.0;
 vec3 emit=vec3(0.);
 float k=kind;
 vec3 ntex=texture2D(surface,q.xy*.0161+q.z*vec2(.00113,.0021)).rgb;
 float micro=(ntex.b-.5)*layer.x;
 if(k<.5 || abs(k-2.)<.5){
   // Wrap the colour chart on stable rest UVs. Keep the hidden hemisphere out of the atlas.
   vec3 col=swatch(pt);
   float cheek=ss(-138.,185.,q.z);
   if(k<.5){
    float ex=uv.x<635.?484.:787.;
    float s=ex<635.?1.:-1.;
    float dx=(uv.x-ex)/74.;
    float dy=uv.y-(590.2+4.*dx*dx+5.*dx*s);
    float extent=pow(max(0.,1.-dx*dx),.79);
    float lid=(1.-smoothstep(.85,1.06,abs(dx)))*ss(5.,0.,max(0.,abs(dy)-extent*(dy<0.?24.:19.)));
    if(abs(dy)<36. && abs(dx)>.68 && abs(dx)<1.07){float t=ss(.72,.9,abs(dx))*ss(1.07,.87,abs(dx))*ss(37.,6.,abs(dy));col=mix(col,swatch(vec2((ex+sign(dx)*82.)/1254.,(608.+dy*.23)/1254.)),t*.74);}
    if(lid>0.) {
      float boundary=590.2+4.*dx*dx+5.*dx*s+(dy<0.?-27.:24.)*extent;
      col=mix(col,swatch(vec2(pt.x,(boundary+(dy<0.?-1.5:1.5))/1254.)),lid);
    }
    // Blend with lit skin where the blink pulls a lid across the iris.
    float cover=ss(1.1,.83,abs(dx))*ss(39.,21.,abs(dy))*blink;
    col=mix(col,mix(swatch(vec2(pt.x,555./1254.)),swatch(vec2(pt.x,619./1254.)),.34),cover*.86);
    r-=.089*bell(vec2(q.x/65.,(uv.y-736.)/84.));
    r-=.045*bell(vec2(q.x/120.,(uv.y-931.)/32.));
    oc*=mix(.56,1.,ss(128.,382.,uv.y));
    oc*=1.-.12*ss(238.,340.,abs(q.x));
    oc*=1.-.31*ss(980.,1177.,uv.y);
    oc*=1.-.12*bell(vec2((abs(q.x)-163.)/113.,(uv.y-552.)/48.));
    // suppress residual lighting from the original frontal colour plate
    col*=vec3(1.,1.035,1.05)*(1.+.14*ss(116.,344.,abs(q.x)));
    float hairRoot=ss(0.,1.,ss(145.,380.,abs(q.x))*ss(570.,295.,uv.y)+ss(345.,235.,uv.y));
    float darkRoot=bell(vec2((abs(q.x)-275.)/92.,(uv.y-344.)/144.));
    base=mix(vec3(.054,.026,.019),col,cheek)*mix(1.,.65,hairRoot*.31+darkRoot*.32);
   }else{base=mix(vec3(.29,.086,.052),col,.82);oc=.73;scatter=.45;}
   skin=.93;
 }else if(abs(k-5.)<.5){
   // Each cornea is a separate sphere. Eye texture tracks WASM gaze in pixel space.
   float ex=side<0.?484.:787.;
    if(abs(uv.x-ex)>71.0 || abs(uv.y-590.)>27.5)discard;
   vec2 eye=uv-vec2(ex,side<0.?588.5:587.);
   vec2 rel=eye-gaze*vec2(.94,.89)-vec2(-3.1*side,-1.42);
   float a=length(rel/vec2(30.6,30.1));
   float iris=1.-smoothstep(.955,1.06,a);
   vec2 coord=vec2(ex,586.)+rel*.91;
   vec3 irisColor=swatch(coord/1254.);
   float red=ss(38.,80.,abs(eye.x));
   vec3 sclera=mix(vec3(.45,.355,.334),vec3(.32,.088,.067),red)*(.86-.26*red-.39*ss(-6.,23.,-eye.y));
   sclera*=.98-.27*ss(0.,16.,-eye.y);
   float radius=length(rel);
    float annulus=ss(8.,14.,radius)*ss(31.,24.,radius);
    irisColor=irisColor*.81+vec3(.039,.017,.004)*annulus*(.66+.34*sin(71.*atan(rel.y,rel.x)+.5*radius))*(.74+.26*ss(-5.,5.,rel.y));
    base=mix(sclera*.824,irisColor,iris);
   float lid=abs(eye.x)/75.;
   oc=.54+.34*ss(-16.,8.,eye.y)-.28*lid*lid;oc*=ss(1.,.85,blink);
   r=.25;
   float sparkle=bell((rel-vec2(10.,-6.5))/vec2(3.4,3.28));
   float second=bell((rel-vec2(-8.,-9.))/vec2(4.3,1.2));
   emit=vec3(1.,.87,.71)*(.88*sparkle+.21*second)*ss(1.,.72,a);
   if(blink>.89)base*=.085;
 }else if(abs(k-1.)<.5 || abs(k-13.)<.5){
   hair=1.;
   vec3 col=swatch(pt);
   float y=uv.y;
   if(k<2.){
    vec3 inner=swatch(vec2(.23+.53*pt.x,.064+.22*pt.y));
    float gray=ss(.04,.003,max(col.r,col.g)-min(col.r,col.g));
    float fade=max(gray*.81,ss(.087,.162,col.r));
    col=mix(col,inner,max(fade,1.-ss(-50.,140.,q.z)));
    base=col*.53;
    float clump=sin(q.x*.13+sin(q.y*.069+q.x*.04)*1.4+cos(q.z*.049+q.y*.027)*7.);
    base*=1.+.16*clump+.1*cos(.61*q.x+5.*sin(.037*q.y));
    float saturateHair=ss(.004,.082,base.r);
    base=mix(vec3(.0165,.008,.005),base,.53+.45*saturateHair);
    // Gentle chestnut fill on the shadow side. Break specular clumps into
    // brushed ribbons without clipping them to black along the temples.
    float flow=sin(q.y*.022+q.z*.016+sin(q.x*.023));
    float wave=sin(q.x*.156+flow*4.17+q.z*.073);
    float strand=sin(q.x*.89+q.y*.163+flow*6.24+wave*1.59);
    float soft=ss(-78.,-376.,q.x)*ss(550.,300.,uv.y);
    base=(base+.29*vec3(.030,.012,.009))*(1.+.20*wave+.073*strand+.35*soft);
    float curlBank=sin(uv.x*.023+uv.y*.009+sin(uv.y*.031)*.68);
    float curl=sin((uv.y+13.*curlBank+6.*wave)*.42+uv.x*.062);
    float relief=.56*curl+.22*strand+.22*wave;
    float mass=ss(-38.,270.,q.z);
    base*=1.+.25*relief*mass;
    base+=vec3(.0058,.0028,.0016)*(.72+.45*relief);
    oc=mix(.91,1.08,smoothstep(0.,375.,q.y+45.));
    emit=vec3(.0028,.0012,.00064)*(.86+.54*relief)*mass;

   } else {
     base=vec3(.022,.011,.007)*(.36+1.14*hash21(vec2(tex.y,.626)));
     oc=.83;
   }
   r=.575;
 }else if(abs(k-6.)<.5){
    float u=abs(uv.x-(side<0.?484.:787.))/74.;
    if(u>.63)discard;
    base=mix(vec3(.026,.011,.009),vec3(.105,.044,.031),ss(.5,.84,u));r=.67;oc=.55;
 }
 else if(abs(k-7.)<.5){base=vec3(.049,.007,.008);r=.69;oc=.23;}
 else if(abs(k-8.)<.5){base=vec3(.68,.59,.46);oc=.30;r=.47;}
 else if(k>13.5&&k<16.5){
   // A cupped palm under the same warm key as the face. All coordinates are
   // object-space millimetres, so the folds stay in place as the wrist turns.
   vec3 mm=objectPoint*1000.;
   vec2 uvp=mm.xy;
   vec3 grain=texture2D(surface,uvp*.00131+mm.z*vec2(.00016,.00041)).rgb-.5;
   vec3 tone=texture2D(surface,uvp*.000272+mm.z*vec2(.00037,.00015)).rgb-.5;
   float x=mm.x,y=mm.y;
   float baseSkin=ss(-16.,11.,y)*mix(.42,1.,ss(2.,13.,mm.z));
   float fold=0.,secondary=0.,rosy=0.,tangent=0.,pads=0.,gap=0.;
   float ocPalm=.94;
   if(y>48.&&y<165.) {
    for(int i=0;i<4;i++){
      float start=i==0?63.:(i==1?72.8:(i==2?74.5:70.8));
      float reach=i==0?64.:(i==1?79.2:(i==2?88.:80.6));
      float width=i==0?8.1:(i==1?9.55:(i==2?9.97:9.8));
      float rootX=i==0?-34.:(i==1?-14.9:(i==2?6.1:26.8));
      float splay=i==0?-15.:(i==1?-6.1:(i==2?3.5:14.4));
      float bend=i==0?1.8:(i==1?1.1:(i==2?-1.4:-1.35));
      float u=(y-start)/reach;
      float center=rootX+splay*(.84*u+.19*sin(2.3876*u))+bend*ss(.78,1.,u);
      float a=(x-center)/width;
      float mask=ss(1.05,.38,abs(a))*ss(-.12,.08,u);
      float joint=u+.021*a*a+.009*a;
      float p1=joint-.492,p2=joint-.755,p3=joint-.205;
      // Three interrupted transverse lines with a fine parallel crease.
      float contact=.93*bell(vec2(p1/.012,a*.51))+.67*bell(vec2(p2/.010,a*.48))+.84*bell(vec2(p3/.013,a));
      fold+=mask*contact;
      secondary+=mask*(.62*bell(vec2((p1-.033-.012*a)/.008,a*1.1))+.55*bell(vec2((p2+.027)/.009,a*.89))+.64*bell(vec2((p3+.032+.027*a)/.009,a*.77)));
      tangent+=mask*(.61*bell(vec2((p1+.014)/.011,a))+.44*bell(vec2((p2+.015)/.009,a))+.58*bell(vec2((p3+.018)/.012,a)));
      pads+=mask*(.94*bell(vec2((u-.87)/.119,a*.77))+.52*bell(vec2((u-.64)/.11,a))+.57*bell(vec2((u-.35)/.08,a)));
      rosy+=mask*(.32*bell(vec2((u-.79)/.23,a*.51))+.25*bell(vec2((u-.55)/.16,a*.44)));
      gap+=bell(vec2((abs(a)-1.02)/.32,(u-.145)/.073));
    }
   }
   float thenar=bell(vec2((x-21.-.28*(y-16.))/12.,(y-20.)/18.));
   float ulnar=bell(vec2((x+25.+.16*(y-16.))/13.,(y-22.)/21.));
   float pad=thenar+.72*ulnar+.66*ss(57.,69.,y)*ss(83.,71.,y);
   float radial=bell(vec2((x+4.)/17.,(y-34.)/17.));
   if(y<81.){
    float d1=x-(3.2+.024*(y-10.)*(y-10.)-.06*(y-18.));
    float d2=y-(45.-.34*x-.0037*x*x);
    float d3=y-(57.9+.13*x+.0039*x*x);
    float d4=y-(-1.-.056*x+.0034*x*x);
    float branch=.1*sin(x*1.29)+.2*sin(y*1.06)+.25*grain.x;
    float c1=.92*bell(vec2((d1*.74+branch)/.99,(y-23.)/21.));
    float c2=.88*bell(vec2((d2+branch)/1.08,(x+.5)/22.));
    float c3=.97*bell(vec2((d3+branch)/.92,(x+16.)/20.));
    float c4=.63*bell(vec2((d4+branch)/1.37,(x-4.)/22.));
    float c5=.48*bell(vec2((y+7.5-.0051*x*x+.072*x)/1.04,(x+3.)/19.));
    fold+=c1+c2+c3+c4+c5;
    tangent+=.63*bell(vec2((d1+1.98)/1.64,(y-27.)/18.))+.55*bell(vec2((d2-1.6)/1.55,(x-1.)/19.))+.76*bell(vec2((d3-1.5)/1.62,(x+19.)/18.));
    secondary+=.77*bell(vec2((d2-3.8+.12*x+branch)/.81,(x-3.)/17.));
    secondary+=.66*bell(vec2((d1*.63+2.8-.14*y+branch)/.87,(y-24.)/17.));
    secondary+=.87*bell(vec2((x+7.-.47*(y-34.)+.02*pow(abs(y-37.),2.)+branch)/.96,(y-37.)/15.));
    secondary+=.81*bell(vec2((y-28.2-.93*x+.003*x*x+branch)/.76,(x+2.)/21.));
    secondary+=.74*bell(vec2((y-68.3+.005*x*x+.31*x+branch)/.94,(x+26.)/16.));
    secondary+=.48*bell(vec2((y-35.3+.62*x+.13*sin(x*.63))/.77,(x-3.)/23.));
    float thumbfold=.615*(x-61.)+.786*(y-64.);
    float thumbbase=.64*(x-47.)+.76*(y-48.);
    fold+=.94*bell(vec2((thumbfold+.018*pow(abs(x-62.),2.))/1.05,(x-62.)/8.1))+.86*bell(vec2(thumbbase/1.25,(x-47.)/9.2));
    secondary+=.71*bell(vec2((thumbfold+3.3)/1.05,(x-61.)/6.7));
    pads+=.89*bell(vec2((x-68.)/9.5,(y-74.)/10.));
   }
   fold=clamp(fold,0.,1.)*ss(-1.,8.,mm.z);
   secondary=clamp(secondary,0.,1.)*ss(1.,8.,mm.z);
   ocPalm*=1.-.157*radial;
   ocPalm*=1.-.30*fold-.173*secondary;
   ocPalm*=1.-.18*min(1.,gap);
   ocPalm*=1.-.57*ss(-19.,-52.,y);
   ocPalm*=1.-.125*bell(vec2((x+2.)/19.,(y+4.)/5.));
   // Freckles and a dim capillary flush reflect the facial skin palette.
   float flush=clamp(.56*thenar+.51*ulnar+.64*rosy+.18*pad+.07+tone.x*.38+grain.x*.11,0.,1.);
   base=mix(vec3(.289,.118,.077),vec3(.394,.17,.114),baseSkin);
   base*=vec3(.962,1.02,1.01)+vec3(.11,-.146,-.186)*flush;
   base*=1.+.11*pad+.14*pads+.12*tangent;
   base*=1.+layer.x*(.165*grain.g+.084*tone.b+.41*micro+.15*ntex.r-.075);
   vec3 pore=texture2D(surface,mm.xy*.0069+mm.z*vec2(.0015,.0061)).rgb-.5;
   base*=1.+layer.x*(.18*pore.g+.079*pore.x);
   base+=layer.x*vec3(.013,.008,.005)*grain.x;
   oc=ocPalm;
   skin=.86;scatter=.21+.06*baseSkin+.12*ss(67.,126.,y);
   r=.56+.069*grain.y-.051*pads;
   N=normalize(N+layer.x*vec3(.031*grain.r+.063*pore.x,.058*grain.g+.064*pore.b-.059*fold,.016*tone.y));
 }else if(abs(k-3.)<.5){
   // Soft beard contact is evaluated in skull-local space rather than
   // painted on the torso. Warm falloff across the sternocleidomastoid.
   vec3 m=objectPoint*1000.;
   vec3 h=(toHead*vec4(objectPoint,1.)).xyz*1000.;
   float ax=abs(m.x),d=-m.y;
   float front=ss(-5.,22.,m.z);
   float mask=ss(80.,114.,d)*ss(222.,176.,d);
   float edgeJaw=-h.y-121.5+.010*h.x*h.x-2.75*lips;
   float contact=.164+.836*ss(4.,58.,edgeJaw);
   float scm=ax-31.+.53*(d-117.);
   float ridge=bell(vec2(scm/9.,(d-131.)/54.));
   float trough=bell(vec2((scm+12.)/7.,(d-129.)/45.));
   float notch=bell(vec2((ax-5.)/14.,(d-169.+ax*.32)/9.));
   float clav=bell(vec2((d-178.+ax*.34)/7.2,ax/64.));
   float larynx=bell(vec2(m.x/10.,(d-139.)/8.));
   vec3 tone=texture2D(surface,m.xy*.00037+m.z*.00051).rgb-.5;
   vec3 pores=texture2D(surface,m.xy*.0044+m.z*.00013).rgb-.5;
   float shadow=bell(vec2((h.x-9.)/51.,(edgeJaw-4.)/15.));
   float beard=ss(20.,-7.,edgeJaw)*front*ss(57.,37.,abs(h.x));
   float fuzz=ss(173.,217.,d)*ss(33.,2.,ax+pores.x*12.);
   base=vec3(.278,.109,.06)*(1.+.124*tone.r+.047*tone.b+.16*pores.y+.174*micro);
   base*=1.+.103*ridge+.093*clav-.295*notch+.081*larynx-.159*trough;
   base*=1.-.22*beard-.39*fuzz;
   base*=1.-(.68*fuzz+.43*beard)*ss(.18,.47,pores.b);
   base*=vec3(1.,.98,.965)+vec3(.044,-.068,-.10)*shadow;
   oc=contact*(1.-.195*shadow)*(.52+.48*front)*(.148+.586*ss(225.,158.,d));
   oc*=1.-.53*ss(20.,55.,ax)-.16*trough;
   N=normalize(N+front*vec3(clamp(m.x/7.,-1.,1.)*(.228*ridge*scm/8.-.166*trough-.048*mask),
                       .29*clav+.317*larynx-.228*notch+.122*ridge,.064*ridge)+.044*pores);
   skin=.83;scatter=.036;r=.66;
 } else if(abs(k-12.)<.5){base=vec3(.12,.073,.045);metal=.55;r=.32;}
 else {
   vec2 m=objectPoint.xy*1000.;
   float ax=abs(m.x),d=-m.y;
   float u=tex.x,v=tex.y;
   float weft=sin(3.7*m.y+.19*m.x+1.8*sin(m.x*.12));
   float warp=sin(4.43*m.x-.06*m.y);
   float rough=.047*weft+.032*warp+.026*weft*warp;
   float nap=texture2D(surface,m.xy*.00118).b-.5;
   base=vec3(.0072,.021,.028)*(1.+layer.x*(.27*nap+.23*micro+rough));
   r=.86;
   if(abs(k-4.)<.5){
     // Cloth tension lines lead from the collar and the armhole, not a
     // regular grid of procedural wrinkles. Broad shoulder and underarm.
     float front=ss(-47.,14.,objectPoint.z*1000.);
     float sideCut=ax-.307*d-75.+.023*(d-191.)*(d-191.)*.12;
     float slit=bell(vec2(sideCut/13.,(d-230.)/105.));
     float edgeIn=bell(vec2((sideCut-16.)/17.,(d-226.)/99.));
     float diagonal=ax-.68*d+51.+9.*sin(d*.028+m.x*.012)+6.*sign(m.x);
     float broad=bell(vec2(diagonal/11.,(d-228.)/100.));
     float compression=.117*d-.053*ax+1.2*sin(.056*ax+.008*d);
     float gather=ss(138.,210.,ax)*ss(173.,249.,d);
     float splay=sin(.087*ax-.04*d+.8*sin(.035*d)+.53*sin(.073*m.x+.031*d));
     float seam=bell(vec2((sideCut-40.)/2.2,(d-159.)/49.));
     float contact=bell(vec2((ax-61.)/34.,(d-151.)/36.));
     N=normalize(N+vec3(sign(m.x)*(.138*splay+.187*edgeIn-.14*slit+.03*seam)-.056*broad,
        .071*splay+.22*gather*cos(compression)+.119*broad,.07*edgeIn)*front);
     base*=.975+.126*splay-.136*broad+.12*edgeIn+.158*gather*sin(compression)+.105*seam;
     oc=.98-.58*slit-.235*broad-.36*contact-.23*ss(118.,42.,ax);
   }else if(abs(k-9.)<.5){
     float rim=ss(.21,.0,u)+ss(.88,1.,u);
     float edge=bell(vec2((u-.91)/.019,0.));
     float hem=bell(vec2((v-.968)/.013,0.));
     float roll=bell(vec2((u-.21)/.20,(v-.59)/.37));
     base*=1.08+.115*rim+.17*roll-.095*edge+.124*ss(.85,1.,v);
     base+=vec3(.0028,.0038,.0046)*(edge+hem)*ss(-.36,.21,sin(v*231.+u*66.));
     N=normalize(N+vec3(side*(.059*roll-.065*edge+.033*rim),.056*hem,.025*rim));
     oc=.65+.22*ss(.32,.9,v)+.12*rim;
     r=.825;
   }else if(abs(k-11.)<.5){
     oc=.39+.147*ss(.02,.87,u);
   }else if(abs(k-10.)<.5){
     float line=bell(vec2((u-.16)/.033,0.));
     float button=bell(vec2((m.x-7.)/7.,(d-243.)/7.));
     oc=(.65+.16*sin(3.14*u)-.32*button)*ss(.0,.22,v);
     base*=1.1-.14*line+.06*line*sin(v*390.);
   }else if(abs(k-17.)<.5){
     float hem=bell(vec2((v-.202)/.021,0.));
     float valley=bell(vec2((v-.447)/.054,0.));
     float worn=sin(49.*u+9.*v+sin(7.*v+13.*u));
     base*=1.04+.32*hem+.143*worn;
     oc=(.27+.73*ss(.012,.148,v))*(1.-.51*valley-.27*ss(.73,.88,v));
     N=normalize(N+vec3(.079*worn,-.177*hem,.01));
   }else{base*=.51;}
 }
 vec3 dither=normalize(N+.078*vec3(ntex.xy-.5,0.)*(.95-hair*.5));
 N=normalize(mix(N,dither,pbr*layer.x));
 oc=mix(1.,oc,layer.z);
 r=mix(.69,clamp(r+micro*.082,.14,.94),layer.y);
 vec3 key=warm*.99;
 vec3 sky=vec3(.30,.39,.57)*ambient;
 float nl=dot(N,L);
 vec3 hemi=mix(vec3(.32,.14,.085)*ambient,sky,N.y*.5+.5);
 vec3 lit=base*hemi*oc;
 lit+=pbrTerm(N,V,L,base,r,metal,key)*oc;
 vec3 back=normalize(vec3(-.94,.37,-.61));
 float edge=pow(1.-max(0.,dot(N,V)),2.9);
 vec3 rim=vec3(1.,.462,.173)*2.023*edgeBoost*(1.+.77*hair);
 lit+=pbrTerm(N,V,back,base,max(.34,r),metal,rim)*.30;
 lit+=(.023+.116*hair+.063*skin+.29*scatter)*edge*max(0.,dot(N,back))*rim;
 lit+=layer.w*skin*.164*base*vec3(1.,.38,.19)*ss(-.53,.47,nl)*oc;
 lit+=edgeBoost*hair*.105*max(0.,dot(N,back))*edge*vec3(.79,.42,.22);
 lit+=layer.w*scatter*vec3(.12,.025,.013)*max(0.,-nl)*edge;
 lit=mix(base*oc*(.42+max(0.,nl)*.92),lit,pbr);
 if(hair>.5&&k<2.)lit*=.58+.39*ntex.b;
  float crownGlow=ss(.038,.122,objectPoint.y)*ss(.049,-.062,objectPoint.x);
  float edgeHair=pow(max(.0,1.-dot(N,V)),1.92)*ss(-.02,.46,dot(N,back));
  lit+=edgeBoost*vec3(1.,.432,.128)*(.055+.082*crownGlow)*(.35+.64*ntex.y)*hair*edgeHair;
  lit+=edgeBoost*vec3(.11,.17,.245)*(.52+hair*.36)*edge*ss(.23,.73,dot(N,vec3(.84,.5,-.14)));
  lit+=emit;
 lit=mix(lit,base*.83+base*max(.0,nl)*.33,studioLook);
 gl_FragColor=vec4(max(vec3(0.),lit),1.);
}`;
// Small cloth patches in Leo's local millimetres. Use the same draw slots,
// attachment groups and UVs for both sides of the shirt and for the raised cuff.
function tailor(k,side){
 const pos=[],uv=[],idx=[],{sin,cos,PI}=Math;
 function strip(n,m,point){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m,p=point(u,v,j);
    pos.push(.001*p[0],.001*p[1],.001*p[2]);uv.push(u,v);
    if(j&&i){
      const d=j*(n+1)+i,a=d-n-2;
      idx.push(a,a+1,d,a,d,d-1);
    }
  }
 }
 // Four edges of a turned collar and stand. One tip falls lower.
 // Inner roll, lapel tip, stand root. Last point continues the front placket.
 const cuts=[
  [0,84,-48,0,102,-57,0,106,-34],
  [40,82,-37,54,110,-48,38,109,-27],
  [55,86,-16,73,120,-21,43,117,-11],
  [57,96,10,85,139,20,41,126,16],
  [53,113,32,84,153,49,41,136,24],
  [48,130,49,85,163,62,34,148,37],
  [43,151,60,81,165,66,32,164,43],
  [41,161,66,77,169,69,31,177,51]
 ];
 function fit(t,a=cuts){
   const j=Math.min(a.length-2,Math.floor(t)),h=t-j;
   return a[j].map((p,i)=>{
     const q=a[j+1][i],s=(q-a[Math.max(j-1,0)][i])*.5,b=(a[Math.min(j+2,a.length-1)][i]-p)*.5;
     return p+h*(s+h*(3*(q-p)-2*s-b+h*(2*(p-q)+s+b)));
   });
 }
 function shape(u,v,A,B){
   const row=fit(v*7),[x,y,z]=[0,1,2].map(i=>row[i+A]*(1-u)+row[i+B]*u);
   return [side*x+2*v,-y-side*4*v*v,z];
 }
 if(k===9){
   strip(9,15,(u,v)=>{
     const p=shape(u,v,0,3),curl=sin(u*PI),w=v*v;
     p[0]+=side*(3.1*curl+1.5*sin(10*v+side)*w);
     p[1]-=3*curl*sin(3*v+side);
     p[2]+=curl*(5.2+1.8*cos(13*v+side))-1.1*sin(2*PI*u)*w;
     return p;
   });
 }else if(k===11){
   strip(4,15,(u,v)=>{
     const p=shape(u,v,0,6);
     p[2]-=4.2*sin(u*PI);
     return p;
   });
 }else if(k===10){
   const front=[
     [48,130,45,26],[43,151,59,26],[41,161,65,25],[31,181,66,22],
     [20,200,65,21],[13,215,69,22],[3,233,71,23],[-3,248,70,22],
     [-5,277,66,21],[-6,314,54,21],[-5,350,46,19]
   ];
   strip(7,23,(u,v)=>{
     const [x,y,z,w]=fit(v*10,front),t=Math.min(1,v*2.7);
     return [side*(x+w*u)+2*(1-t),-y-side*4*(1-t)-3*u*(1-t),
             z+2.2*sin(PI*u)+side*1.48*t-u*(6.8-3*t)-u*u*6.6-1.5*cos(17*v+side*u)];
   });
 }else if(k===17){
   // Hollow turned cuff with inner facing, a compressed roll and loose lower folds.
   const rings=[[28,-67],[31,-49],[33,-44],[38,-41],[41,-42],[42,-46],
      [43,-49],[44,-54],[45,-61],[47,-67],[46,-70],[43,-72],
      [47,-74],[49,-78],[50,-84],[49,-89],[45,-94],[53,-100],
      [54,-107],[50,-113],[58,-128],[56,-139],[64,-155],[67,-187],[73,-220],[84,-310]];
   strip(27,rings.length-1,(u,v,j)=>{
     const a=2*PI*u,[radius,h]=rings[j];
     const amp=Math.min(1.8,.42+v);
     const ripple=amp*(sin(3*a+6*v)+1.6*cos(5*a-2.3*v)+.9*sin(8*a+10*v));
     const y=h+3*cos(a-5*v)+2.6*sin(2*a+4*v)+1.6*sin(4*a+8*v)+3*sin(a);
     const center=.34*y-.24*Math.max(0,-y-65);
     const bend=.47*Math.max(0,-y-39)+4;
     return [-bend+(.95*radius+ripple)*sin(a),y-3.8*cos(a),center+(.835*radius+ripple)*cos(a)];
   });
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();
 return g;
}
function surfaceTexture(){
 const n=192,data=new Uint8Array(n*n*4);let x=71;
 function roll(){x=(Math.imul(x,1664525)+1013904223)>>>0;return (x>>>4)/268435456}
 for(let i=0;i<n*n;i++){
  data[4*i]=Math.floor(255*roll());data[4*i+1]=Math.floor(255*roll());
  data[4*i+2]=Math.floor(255*roll());data[4*i+3]=255;
 }
 const out=new T.DataTexture(data,n,n,T.RGBAFormat);out.wrapS=out.wrapT=T.RepeatWrapping;out.generateMipmaps=true;out.magFilter=T.LinearFilter;out.minFilter=T.LinearMipMapLinearFilter;out.needsUpdate=true;return out
}
export async function makeLeo(e,scene){
 const [model,color]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('media/leo.glb'),new T.TextureLoader().loadAsync('media/leo.webp')]);
 color.colorSpace=T.SRGBColorSpace;color.flipY=false;color.anisotropy=4;
 const root=new T.Group,body=new T.Group,head=new T.Group,palm=new T.Group;
 root.add(body,head,palm);scene.add(root);
 const v={};for(const [k,value] of Object.entries({atlas:color,surface:surfaceTexture(),toBody:new T.Matrix4(),toHead:new T.Matrix4(),blink:0,grin:0,lips:0,brow:0,gaze:new T.Vector2(),time:0,pbr:1,warm:new T.Vector3(1.25,.89,.68),keyPos:new T.Vector3(.80,.46,.52),ambient:.91,studioLook:0,layer:new T.Vector4(1,1,1,1),edgeBoost:1}))v[k]={value};
 let coiffure;
 let tri=0,pts=0;
 const parts=[];model.scene.traverse(o=>{if(o.isMesh)parts.push(o)});
 for(const part of parts){
  const id=part.name.replace('CH_Leo_','');
  const k=partTypes.findIndex(n=>id.startsWith(n));if(k<0)throw Error('Part '+id);
  const group= [0,1,2,5,6,7,8,13].includes(k)?head:[14,15,16,17].includes(k)?palm:body;
  part.position.set(0,0,0);group.add(part);
  if(k===9||k===10||k===11||k===17){
    const old=part.geometry;
    part.geometry=tailor(k,id.endsWith("R")?-1:1);old.dispose();
  }
  if(k===3)part.onBeforeRender=()=>{
   v.toBody.value.copy(body.matrixWorld).invert().multiply(head.matrixWorld);
   v.toHead.value.copy(v.toBody.value).invert();
  };
  if(k===4)part.scale.x*=1.07;
  if(group===palm)part.scale.set(.94,.92,.91);
  const geo=part.geometry;tri+=(geo.index?.count||geo.attributes.position.count)/3;pts+=geo.attributes.position.count;
  if(k===13){coiffure=comb(part,v);continue}
  part.material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...v,kind:{value:k},side:{value:id.endsWith('R')?-1:1}},side:T.DoubleSide});
 }
 const ptr=e.blood_alloc(240*4,16)>>>0;
 const wrist=e.blood_alloc(99*4,16)>>>0;
 const signals={tri,pts,cue:0,now:0,blink:0,mouth:0,wrist:0};
 function pose(state,line,t,elapsed,loud,aspect,calm){
    const at=Math.min(119.9,Math.max(0,elapsed));const stop=state%64===10;
    if(e.shot(ptr,240,state,0,-1,line,t,at,loud,aspect,+calm)<0)throw Error('shot');
    const r=new Float32Array(e.memory.buffer,ptr+40*4,20);
    const cue=e.dyadic_cue(0,0,state,1);
    if(e.dyadic_pose(wrist,99,1,cue,calm?.83:at)!==33)throw Error('pose');
    const joints=new Float32Array(e.memory.buffer,wrist,99);
    const key=cue===3, dist=cue===4;
    const breathe=r[7]*.8,arm=Math.max(0,r[17]),hand=Math.max(0,r[18]);
    const smile=Math.max(-.75,Math.min(1,r[11]));
    const y=Math.max(-.26,Math.min(.26,r[4]*.553));
    const roll=r[6]+(key?.161:dist?-.091:.118+smile*.081);
    const pitch=r[5]+(dist?.067:key?.083:.011);
    head.rotation.set(pitch,y,roll,'YXZ');
    // Anchor at the cervicothoracic junction for a shared lean instead of detaching the head.
    const travel=dist?-.058:key?.012:.016+smile*.008,lean=key?-.029:dist?.014:-.015;
    const z=travel+Math.max(-.024,Math.min(.018,r[8]*.39)),x=lean-Math.min(.01,Math.max(-.01,r[8]*.15));
    head.position.set(x,breathe-.104*(1-Math.cos(roll))+(dist?.007:0.),z);
    body.rotation.set(key?-.085:dist?.04:-.079,key?.28:.165,key?-.059:-.037);
    body.position.set(.005+x*.59,breathe*.57-.006,-.016+z*.86);

    const closing=Math.max(0,Math.min(1,r[10]));
    v.blink.value=closing;v.grin.value=smile;v.time.value=t;
    v.lips.value=Math.min(1,Math.max(0,(r[9]-.0012)*96));
    v.brow.value=Math.max(-.88,Math.min(.92,r[12]*313+smile*.17));
    v.gaze.value.set(r[13]/MT*.96-y*57.-1.05,(r[14]/MT*.76-pitch*53.)+1.75+dist*12.);
    palm.visible=stop&&arm>.003;
    // Retarget the measured wrist path to the close lens. Rotation follows palm channel.
    const lift=(joints[49]-1.316);
    palm.position.set(joints[48]*.933+(.008-hand*.002),-.341+lift*1.63+.088*arm,.139+(.17-joints[50])*.18);
    // Thumb and little finger should fit the same portrait lens. Recenter
    // the existing track at narrow aspect ratios without changing timing.
    palm.position.x+=.041*Math.max(0,Math.min(1,(.622-aspect)*6.1));
    palm.rotation.set(-.49+.28*hand,.26-.83*hand,.18-.13*hand);
    // A bent arm comes back to the table instead of penetrating the wood.
    if(stop){palm.rotation.x-=.095*hand}
    if(stop&&elapsed>.08&&elapsed<2.89&&arm>.045){v.brow.value-=.17*arm}
    signals.cue=cue;signals.blink=closing;signals.mouth=v.lips.value;signals.grin=smile;signals.wrist=palm.position.y;signals.now=t;signals.visible=palm.visible;
    return signals
 }
 return {root,head,body,palm,signals,pose,v,coiffure}
}
