/* Leo · combed curls, in the existing Blender head's local millimetres.
 * Each path starts inside CH_Leo_Crown. Order runs from nape to fringe.
 * These control points live in object space and rotate with the face.
 */
import * as T from './vendor/three.module.js';
const flow=[
 // Rear silhouette, around the ears.
 [10,-58,43,-44,-92,54,-27,-109,36,-22,-111,22,-18,-104,14,-11,-104,3,-9,-117,-3,-5,-124,2,-10],
 [9,-58,39,-57,-94,42,-31,-108,19,-14,-97,4,-6,-99,-12,1,-110,-18,5,-118,-14,3],
 [8,-68,13,-41,-98,8,-18,-94,-14,-19,-103,-22,-2,-99,-35,-4,-88,-37,-6,-87,-49,-8,-81,-53,-16],
 [7,-54,-18,-27,-87,-19,-15,-88,-32,-7,-78,-36,11,-80,-45,13,-71,-50,8,-67,-47,10],
 [8,65,21,-19,92,15,-8,94,-2,6,101,-9,8,96,-19,13,81,-22,19,83,-32,14],
 [6,61,-3,-26,85,-12,-14,88,-25,-11,81,-33,6,85,-41,5,76,-50,4,71,-45,6],
 [11,66,78,-28,83,77,-5,99,63,4,102,43,1,111,32,-9,121,34,-22,125,45,-23],
 [8,79,29,-44,103,36,-13,109,25,-4,103,10,-2,109,2,-1,117,5,-1,121,14,1],
 // Crown, loose lift with open gaps.
 [9,-8,94,-20,-34,120,-8,-57,122,1,-75,109,8,-96,103,4,-103,115,7],
 [10,-46,72,-17,-74,99,9,-85,97,20,-93,87,23,-107,85,15,-114,92,15,-111,102,10],
 [8,-18,109,4,0,127,5,14,133,10,30,127,16,45,128,7,49,133,1,48,138,-4],
 [9,4,106,-8,32,115,8,56,123,18,76,111,18,89,110,28,92,117,27],
 [9,-18,96,1,-30,118,26,-43,130,27,-59,129,30,-73,121,29,-83,117,29,-92,124,21],
 [10,6,100,12,-5,123,28,-27,131,36,-40,126,52,-61,115,59,-72,117,54,-74,127,51],
 [10,-4,108,13,16,125,31,34,120,44,48,107,50,61,103,54,72,108,49,78,119,39],
 // Full left temple, breaking up the fitted shell.
 [10,-59,55,-8,-83,76,26,-97,77,41,-109,64,37,-124,66,24,-127,77,18,-121,83,12],
 [10,-57,72,21,-89,71,52,-94,56,57,-109,43,39,-124,45,17,-129,57,13,-124,67,13],
 [9,-67,48,9,-96,54,29,-106,40,45,-103,29,42,-112,19,32,-122,23,20,-127,35,14],
 [8,-71,26,6,-89,36,39,-100,26,43,-100,9,38,-107,1,28,-113,1,13,-120,10,7],
 [11,-41,81,25,-62,111,52,-86,106,56,-94,97,54,-108,92,38,-117,98,22,-115,107,21],
 [11,-27,82,37,-57,103,71,-81,92,74,-88,78,64,-101,74,54,-114,80,44,-115,90,33],
 [10,-50,61,51,-70,79,79,-79,65,78,-88,55,67,-104,54,46,-113,65,45],
 // Right temple and the small forward hook by the ear.
 [8,61,49,9,89,61,41,96,47,31,106,41,18,113,44,18,118,56,13],
 [8,70,74,9,88,88,28,91,77,48,102,66,42,112,72,36,115,80,34],
 [10,57,48,13,83,42,57,86,26,51,98,14,32,107,20,19,107,31,17],
 [8,73,55,19,76,42,63,75,25,56,87,12,44,93,3,38,89,-9,36],
 [11,36,82,24,62,102,57,79,100,54,88,84,48,103,80,38,111,90,31,105,96,21],
 [12,24,82,59,44,95,83,61,85,86,74,68,73,92,62,60,103,72,43],
 [11,18,79,62,40,84,93,55,75,94,63,59,89,74,48,80,89,49,71,94,58,60],
 [8,22,80,70,42,74,94,57,63,92,62,46,81,72,34,70,84,37,62],
 // A deep asymmetric wave at the part and a spring over the left brow.
 [10,4,106,30,31,111,56,46,104,81,60,90,87,77,86,75,89,92,63,89,103,54],
 [11,14,83,45,7,112,72,-16,120,72,-42,111,80,-61,105,92,-79,116,74,-80,128,53],
 [10,19,77,53,13,99,88,-8,105,99,-32,95,103,-46,91,96,-71,89,86,-82,108,80],
 [9,21,74,53,9,92,93,-7,88,106,-26,75,112,-47,74,106,-67,86,101,-69,99,97],
 [11,-2,73,54,-22,78,91,-48,77,104,-63,64,99,-69,45,89,-84,30,72,-96,38,56,-100,48,49],
 [10,-46,50,63,-64,58,90,-72,44,80,-74,25,71,-84,15,62,-96,21,49],
 [9,22,78,51,13,88,95,1,80,106,-13,65,103,-39,61,106,-54,68,104,-61,78,96],
 [7,5,77,79,-21,63,101,-39,54,108,-46,40,99,-47,34,91,-54,27,87,-68,29,77],
 [6,4,74,74,-42,59,99,-53,52,99,-56,34,93,-66,21,81,-76,23,66]
];
export function comb(part,v){
 const prev=part.geometry,guides=prev.getAttribute('position').count/32;
 if(guides!==164)throw Error('groom length');
 // Hand-shaped guides sampled once. One draw at every detail tier.
 const samples=22;
 const pos=[],axis=[],profile=[],faces=[];
 const batches=flow.map(([w,...controls])=>{
   const pts=[];
   for(let i=0;i<controls.length;i+=3)pts.push(new T.Vector3(...controls.slice(i,i+3)));
   // Seat the crown just below the portrait crop, preserving the front wave.
   for(const p of pts){
     if(p.y>102)p.y=102+.725*(p.y-102);
     const z=Math.abs(p.x);
     if(z>72)p.x=Math.sign(p.x)*(72+(z-72)*(p.x>0?.645:.763));
   }
   const curve=new T.CatmullRomCurve3(pts);
   return {w,path:curve.getPoints(samples-1)};
 });
 for(let layer=0;layer<5;layer++)for(let i=0;i<batches.length;i++){
   const {w,path}=batches[i],c=.751+i*14.853,phase=4.71*Math.sin(c*1.04+layer*4.314);
   const phase2=Math.sin(c*.22+layer*5.7),side=layer%2?-1:1;
   const curve=path.map((p,j)=>{
    const t=j/(samples-1);
    const d=path[Math.min(j+1,samples-1)].clone().sub(path[Math.max(j-1,0)]);
    const n=new T.Vector3(-d.y,d.x,.05).normalize();
    const drift=layer===0?.85*Math.sin(9*t+c):side*w*(
     (layer===2?1.19:layer===4?.93:.58)+.35*Math.sin(t*5.7+phase)+.18*Math.cos(10.2*t+phase2*5.11)
     +(layer===2||layer===4?.22*Math.sin(9.45*t+phase*3.2):.1*Math.sin(11*t+phase)));
    const q=p.clone().addScaledVector(n,drift*(.23+.77*Math.sin(.1+2.59*t)));
    q.z+=(layer===0?0:layer%2===0?5.6:3.2)+Math.sin(t*5.6+phase)*2.2;
    if(layer===2||layer===4){
      q.y+=t*(3.8*Math.cos(c+phase+t*5.4)+1.6*Math.cos(c*.7+t*12.3));
      q.x+=t*5.2*Math.sin(c*.9+phase*.57+t*4.8);
    }
    return q;
   });
   for(let j=0;j<samples;j++){
    const t=j/(samples-1);
    const d=curve[Math.min(j+1,samples-1)].clone().sub(curve[Math.max(j-1,0)]).normalize();
    const swell=Math.pow(Math.sin(.052+3.055*t),.48);
    const width=layer===0?w*(.43+.41*swell)*Math.min(1,(1-t)*4+.04):
      layer%2?w*(.18+.069*phase2)*swell:w*(.037+.013*phase2)*swell;
    for(const side of [-1,1]){
      pos.push(...curve[j].clone().multiplyScalar(.001).toArray());
      axis.push(d.x,d.y,d.z);
      profile.push(side*width*.001,t,phase,layer);
    }
    const n=pos.length/3-4;
    if(j)faces.push(n,n+1,n+2,n+2,n+1,n+3);
   }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,count]of [['position',pos,3],['along',axis,3],['lock',profile,4]])g.setAttribute(name,new T.Float32BufferAttribute(data,count));
 g.setIndex(faces);
 part.geometry=g;prev.dispose();
 const params={sway:{value:0},motion:{value:0},pix:{value:.0007},edge:{value:1}};
 part.material=new T.ShaderMaterial({
  uniforms:{...v,...params},transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
    attribute vec3 along;
    attribute vec4 lock;
    uniform float sway,motion,pix;
    varying vec3 tangentW,at,loc;
    varying vec4 shape;
    varying float coverage;
    void main(){
      float u=lock.y,phase=lock.z,tips=u*u;
      vec3 p=position;
      p.x+=tips*(.0027*sway*(.84+.04*phase)+.0021*motion);
      p.y+=tips*(.00075*sway+.00019*phase*motion);
      p.z+=tips*(.00024*phase*sway-.00031*motion);
      vec3 wp=(modelMatrix*vec4(p,1.)).xyz;
      vec3 eye=normalize(cameraPosition-wp);
      vec3 tangent=normalize(mat3(modelMatrix)*along);
      vec3 span=normalize(cross(tangent,eye)+.00001);
      float footprint=pix*length(cameraPosition-wp)*1.01;
      float width=length(vec2(footprint,lock.x));
      wp+=span*sign(lock.x)*width;
      shape=vec4(sign(lock.x),u,phase,lock.w);
      coverage=abs(lock.x)/width;
      tangentW=tangent;loc=p;at=wp;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }
  `,
  fragmentShader:`
    uniform vec3 keyPos,warm;
    uniform sampler2D surface;
    uniform float ambient,pbr,edge;
    varying vec3 tangentW,at,loc;
    varying vec4 shape;
    varying float coverage;
    float gaussian(float t){return exp(-t*t);}
    float combWave(float u){
      float s=fwidth(u);
      return sin(u)*(1.-smoothstep(.74,3.6,s));
    }
    void main(){
      float x=shape.x,u=shape.y,ph=shape.z,m=shape.w;
      float fine=step(.5,m)*(1.-mod(floor(m+.5),2.));
      float fil=x+.11*sin(4.9*u+.91*ph)+.071*sin(10.7*u+ph*.44+x*1.3);
      float freq=mix(1.,.34,step(.5,m));
      vec3 noise=texture2D(surface,vec2(fil*.059*freq+ph*.41,u*.029+.742*ph)).rgb-.5;
      vec3 grain=texture2D(surface,vec2(fil*.109*freq+ph*.6,u*.184+ph)).rgb-.5;
      float waves=.22*combWave(fil*19.*freq+ph)+.25*combWave(fil*35.*freq)+.33*combWave(fil*50.*freq+u)+.99*noise.g+.56*grain.x;
      float tilt=.113*waves+.078*sin(ph+fil*6.9)+.084*noise.x;
      float alpha=(1.-smoothstep(mix(.34,.01,fine),1.,abs(x)+.19*waves+.092*noise.z))*coverage;
      alpha*=mix(.945,1.14,fine)*smoothstep(0.,.135,1.-u)*smoothstep(.04,.195,u)*(1.+.16*noise.r);
      if(alpha<.04)discard;
      vec3 E=normalize(cameraPosition-at),L=normalize(keyPos);
      vec3 T=normalize(tangentW);
      vec3 B=normalize(cross(T,E)+.00001);
      vec3 N=normalize(cross(B,T)*sqrt(max(.02,1.-x*x))+B*x*.83);
      vec3 K=normalize(vec3(-.87,.56,-.62));
      float ka=dot(T,normalize(K+E));
      float along=dot(T,normalize(L+E));
      float occlusion=.52+.44*sqrt(max(.0,1.-x*x));
      float sheen=.33*gaussian((along+.12+tilt)*6.)+.26*gaussian((along-.19+tilt)*3.2);
      float edgeBand=smoothstep(.034,.123,-loc.x+.21*loc.y);
      float crown=smoothstep(.099,.149,loc.y);
      float rim=smoothstep(-.28,.68,dot(N,K));
      float fibre=.48*gaussian((ka+.07+tilt)*9.6)+.18*gaussian((ka-.12-tilt)*3.4);
      float tip=mix(1.,1.42,smoothstep(.66,.99,u));
      vec3 pigment=vec3(.0125,.0073,.0057)*(1.+.33*cos(ph*2.)+.46*waves+.36*grain.y);
      vec3 col=pigment*(.58+.44*ambient+max(0.,dot(N,L))*.73);
      col+=vec3(.009,.017,.031)*smoothstep(.013,.073,loc.x)*(.07+sheen*1.6)*max(.22,dot(N,L));
      col+=warm*.076*sheen*max(.07,.56+.55*waves+.23*grain.b)*max(.21,dot(N,L));
      col+=vec3(.018,.011,.006)*fine*(.5+.61*sheen);
      col*=occlusion;
      vec3 glow=vec3(1.,.431,.123);
      float exposure=(edgeBand*(.74+.82*rim)+.53*crown);
      float transmission=clamp(.93+1.03*waves+.99*noise.b,0.,2.1);
      float grazing=smoothstep(.049,.123,-loc.x)*pow(max(.0,1.-.72*abs(x)),.35);
      col+=edge*glow*exposure*(.004+.48*fibre+.16*rim*rim)*(.66+1.93*fine)*tip*transmission;
      col+=edge*glow*exposure*(.119*rim+.032+.024*waves)*grazing*(.27+1.48*fine)*transmission;
      col+=edge*glow*edgeBand*edgeBand*grazing*(.09+.45*rim)*(.16+.98*fine)*transmission;
      gl_FragColor=vec4(mix(pigment,col,pbr),min(1.,alpha));
    }
  `});
 part.renderOrder=4;
 let last=-1;
 return (tier,perDepth,sway,motion,edge)=>{
   const n=([0,1,3,5][tier]||0)*flow.length;
   params.pix.value=perDepth;params.sway.value=sway;params.motion.value=motion;params.edge.value=edge;
   if(n!==last){g.setDrawRange(0,n*(samples-1)*6);last=n}
   return n;
 };
}
