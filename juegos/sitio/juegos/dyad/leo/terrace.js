// An original rooftop gallery in metres. Compact grouped architecture and practical lamps.
import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const PI=Math.PI, TAU=2*PI, V=(x,y,z)=>new T.Vector3(x,y,z);
export function terrace(scene){
 let seed=17931;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const stacks={},bins={};const objects=[];
 function collect(group,geo,col,pos,rot,scale) {
  const a=new T.Matrix4().compose(pos,new T.Quaternion().setFromEuler(rot||new T.Euler()),scale||V(1,1,1));
  const g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(a);
  const rgb=new T.Color(col),v=new Float32Array(g.attributes.position.count*3);
  for(let j=0;j<v.length;j+=3){v[j]=rgb.r;v[j+1]=rgb.g;v[j+2]=rgb.b}
  g.setAttribute('color',new T.BufferAttribute(v,3));
  (stacks[group]??=[]).push(g)
 }
 function box(k,c,x,y,z,w,h,d,ay=0,az=0){collect(k,new T.BoxGeometry(w,h,d),c,V(x,y,z),new T.Euler(0,ay,az))}
 function ell(k,c,x,y,z,w,h,d,n=10,tilt=0){collect(k,new T.SphereGeometry(1,n,Math.max(4,n>>1)),c,V(x,y,z),new T.Euler(0,0,tilt),V(w,h,d))}
 function cyl(k,c,x,y,z,r,R,h,n=20){collect(k,new T.CylinderGeometry(r,R,h,n),c,V(x,y,z))}
 function rod(k,c,x,y,r,X,Y,R,w,m=6){
  const a=V(x,y,r),b=V(X,Y,R),axis=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize());
  collect(k,new T.CylinderGeometry(w,w,axis.length(),m),c,mid,new T.Euler().setFromQuaternion(q));
 }
 const pole=0x413334,steel=0x282831,brass=0xa96c34,ivory=0xe6c5ab;
 const light=new T.DirectionalLight(0xffd1ae,2.15);light.position.set(.8,.5,.89);scene.add(light);
 const dome=new T.HemisphereLight(0xc5d8fa,0xb66736,1.31);scene.add(dome);
 // Distant skyline only. The light rail and every near object remain geometry.
 const photo=new T.TextureLoader().load('media/cielo.webp');
 photo.colorSpace=T.SRGBColorSpace;photo.wrapS=T.MirroredRepeatWrapping;
 const sky=new T.Mesh(new T.SphereGeometry(104,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{late:{value:0},early:{value:0},city:{value:photo}},
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir; uniform float late;uniform float early;uniform sampler2D city;
  void main(){
    vec3 ray=normalize(dir);
    vec2 uv=vec2(.623+atan(ray.x,-ray.z)*.56,.457+asin(ray.y)*1.09);
    vec3 town=texture2D(city,uv,.62).rgb;
    float warmth=1.-smoothstep(.06,.42,late);
    vec3 base=mix(vec3(.007,.011,.026),vec3(.164,.246,.46),warmth);
    vec3 tint=mix(vec3(.85,.86,1.01),vec3(2.28,1.92,1.50),warmth);
    vec3 cloud=mix(town*tint,base,smoothstep(.92,1.19,uv.y));
    float lamp=pow(max(town.r-town.b,0.),2.);
    cloud+=lamp*vec3(2.48,1.45,.56)*smoothstep(.26,.61,late);
    cloud=mix(cloud,mix(cloud*vec3(1.35,1.48,1.71)+vec3(.089,.086,.055),vec3(.813,.903,1.11),smoothstep(.37,.71,uv.y)*.76),early);
    gl_FragColor=vec4(mix(vec3(.015,.012,.025),cloud,smoothstep(-.2,.06,uv.y)),1.);
  }`
 }));
 scene.add(sky);
 // Herringbone concrete, railings, wall hung with a sequence of cyanotypes.
 box('plaster',0x694132,0,-1.25,-1.4,6.7,.16,5);
 for(let j=0;j<23;j++)box('metal',steel,(j-11)*.19,-.657,-1.96,.012,1.09,.013);
 box('plaster',0x352529,0,-.757,-2.01,5.36,1.03,.174);
 box('plaster',0x654735,0,-.245,-2.01,5.43,.036,.207);
 box('metal',0x493333,0,-.134,-1.96,4.22,.05,.057);
 box('brass',brass,0,-.105,-1.96,4.23,.006,.053);
 box('dark',0x31313a,0,-.841,-1.96,4.22,.029,.022);
 // West masonry and violet bougainvillea.
 box('plaster',0x512821,-2.16,-.063,-1.56,.49,1.31,1.573);
 for(let j=0;j<3;j++){
  let x=1.62+j*.34,y=.07-.036*j;
  box('plaster',0x694535,x,y,-1.18-.21*j,.571,2.7,.41,.51);
  box('metal',0x36251d,x-.102,y,-.982-.21*j,.36,.512,.033,.51);
  box('plaster',ivory,x-.089,y,-.949-.21*j,.333,.483,.016,.51);
  box('plaster',0x355669,x-.076,y,-.928-.21*j,.281,.357,.012,.51)
 }
 // Filament bulbs. Emissive cores are real geometry in both passes.
 for(let k=0;k<2;k++){
  let z=-1.43-k*.32;
  const cable=x=>.229+.063*(x+k*.35)**2+.103*k+.066*Math.cos(x*3+k);
  for(let j=-12;j<12;j++) {
   let x=j*.156;rod('dark',pole,x,cable(x),z,x+.156,cable(x+.156),z,.0032);
   if(j%2===0){
     let len=.039+.04*rnd()+.07*k;
     rod('dark',pole,x,cable(x),z,x,cable(x)-len,z,.002);
     cyl('brass',brass,x,cable(x)-len,z,.011,.012,.033,8);
     ell('lamp',0xffbf6a,x,cable(x)-len-.032,z,.022,.027,.022,8)
   }
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   let x=s*(1.71-.071*j),y=.48-rnd()*.73,z=-.82-rnd()*.56;
   rod('climb',0x443329,s*1.74,-.58,-1.32,x,y,z,.013);
   for(let i=0;i<18;i++){
    let u=rnd()-.5;let dx=x+.39*u,dy=y+(rnd()-.5)*.31,dz=z+(rnd()-.5)*.19;
    ell('climb',rnd()<.76?0x26402b:0x62703c,dx,dy,dz,.027,.01+rnd()*.017,.011,6,u*4);
    if(rnd()<.43)ell('climb',rnd()>.6?0x8e2b50:0x882353,dx+.016,dy+.025,dz,.026,.041,.023,6,u*3)
   }
  }
 }
 // Flower arrangement and the water glass at the heart of the story.
 box('wood',0x5f3423,-.216,-.39,.317,1.494,.051,.543);
 // A closed kraft envelope, a coaster and a ceramic cup on Sunday.
 box('seal',0xd2aa73,-.102,-.358,.287,.201,.008,.118,.079);
 box('seal',0xf7ead0,-.102,-.3536,.287,.202,.001,.115,.079);
 for(let k=0;k<2;k++){
  const dx=(k?1:-1)*.096;
  rod('seal',0xb49776,-.095,-.351,.311,-.1+dx,-.351,.231-dx*.07,.00061);
 }
 cyl('seal',0x992b24,-.095,-.35,.311,.012,.012,.002,25);
 cyl('cup',0x9b7661,-.126,-.36,.211,.066,.066,.008,39);
 cyl('cup',0xeee0cc,-.126,-.35,.211,.072,.051,.016,39);
 cyl('cup',0xf4efe1,-.126,-.306,.211,.046,.03,.081,39);
 cyl('cup',0x391f15,-.126,-.2652,.211,.042,.042,.002,39);
 collect('cup',new T.TorusGeometry(.046,.0019,8,48),0xf4eee0,V(-.126,-.265,.211),new T.Euler(PI/2,0,0));
 collect('cup',new T.TorusGeometry(.018,.0042,8,25),0xf4eee0,V(-.083,-.307,.211),new T.Euler(0,.031,.6));
 for(let j=0;j<2;j++)cyl('cup',0x917152,-.126,-.2636,.207+j*.002,.0024,.0024,.0008,13);
 
// Little sprays of dried statice in a reused medicine bottle.
// The stems are crooked and the curled calyxes point in the direction of growth.
 function bottle(k,x,z,s) {
    const pts=[[.003,.001],[.024,.001],[.030,.003],[.031,.010],[.031,.078],[.03,.086],[.027,.091],[.019,.097],[.014,.103],[.013,.117],[.014,.119],[.016,.120],[.016,.125],[.015,.1264],[.0114,.126],[.0113,.118],[.012,.104],[.013,.100],[.024,.088],[.028,.078],[.028,.011],[.001,.006]];
    collect(k,new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r*s,h*s)),42),0xff9f3d,V(x,-.363,z))
 }
 bottle('pot',-.322,.102,1.108);
 const violet=[0x7d4b78,0x9b5d85,0xb781b1,0xab73a4,0xd895bd,0x8f5970,0xd0959e];
 for(let i=0;i<17;i++){
    const a=i*2.39996,spd=.48+.76*rnd(),u0=Math.cos(a),v0=Math.sin(a);
    const x=-.322+u0*.086*spd,y=-.138+rnd()*.058+.065*(1.-spd),z=.102+v0*.062*spd;
    const stem=V(-.322+u0*.0082,-.233,.102+v0*.0082);
    const elbow=V(-.322+u0*.028,-.172+rnd()*.032,.102+v0*.021);
    rod('leaf',i%2?0x635331:0x616339,...stem.toArray(),...elbow.toArray(),.00104,5);
    rod('leaf',0x786035,...elbow.toArray(),x,y,z,.00083,4);
    for(let j=0;j<6;j++){
       const a1=j*1.891+i*.246,r=.005+.016*rnd(),f=x+r*Math.sin(a1),g=y+(rnd()-.4)*.035,h=z+r*Math.cos(a1);
       rod('leaf',0x9c7c58,x,y-.008,z,f,g,h,.00045,4);
       const tone=violet[(i+Math.floor(rnd()*4))%violet.length];
       for(let k=0;k<4;k++){
          let nn=k*2.4+j;const stemSize=.0031+rnd()*.0029;
          const pos=V(f+.0043*Math.sin(nn),g+.0046*rnd(),h+.0043*Math.cos(nn));
          // One whorl of bent petals, single surface with alternating radial heights.
          let pts=[],uv=[],ph=rnd()*6,s=stemSize;
          const axis=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(Math.cos(nn),.18+rnd(),Math.sin(nn)).normalize());
          function curl(b,ff){const r=(.84+.16*Math.cos(5.*b))*s*ff;
            return V(Math.sin(b+ph)*r,s*(ff===0?-.76:.37+.27*Math.sin(5*b)+.26*rnd()),r*Math.cos(b+ph)).applyQuaternion(axis)}
          let origin=curl(0,0);
          const step=TAU/12;let first=curl(0,1),prev=first;
          for(let o=1;o<=12;o++){
            let end=o===12?first:curl(o*step,1);
            pts.push(...origin.toArray(),...prev.toArray(),...end.toArray());
            uv.push(.5,0,(o-1)/12,1,o/12,1);prev=end
          }
          const geo=new T.BufferGeometry;
          geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
          collect('petal',geo,tone,pos)
       }
       if(j%2===0)ell('petal',0xffedc3,f,g+.003,h,.00195,.00185,.002,5);
    }
 }
 function tumbler(x,z,r,h){
  const y=-.365;
  cyl('glass',0xb4cfd7,x,y+h/2,z,r,r*.84,h,34);
  cyl('water',0x63706a,x,y+.35*h,z,r*.94,r*.82,h*.63,31);
  for(let k=0;k<24;k++){
   const a=k*TAU/24;
   rod('inlay',0xa7a6a2,x+Math.sin(a)*r*.833,y,z+Math.cos(a)*r*.833,x+Math.sin(a)*r*.976,y+h*.91,z+Math.cos(a)*r*.976,.00076,4);
  }
  for(const hh of [0,.015,h-.004,h]){
   const t=hh===h?.0017:hh>h*.5?.0006:.0029;
   collect('trim',new T.TorusGeometry((hh===h||hh>h*.5)?r:r*.861,t,5,38),0xfdddaf,V(x,y+hh,z),new T.Euler(PI/2,0,0))
  }
 }
 tumbler(-.158,.262,.039,.134);tumbler(-.018,.172,.033,.115);
 // Table lamp, brass rings and matchbook.
 cyl('brass',brass,-.46,-.358,.244,.043,.053,.012);
 
 cyl('lamp',0xffac52,-.463,-.303,.244,.033,.041,.089,45);
 cyl('brass',0xae875a,-.463,-.259,.244,.0335,.034,.0032,38);
 for(let i=0;i<15;i++){
    let a=i/15*TAU;
    rod('brass',0xa17348,-.463+.032*Math.sin(a),-.261,.244+.032*Math.cos(a),-.463+.041*Math.sin(a),-.346,.244+.041*Math.cos(a),.00061)
 }
 box('plaster',0xe0c19b,-.267,-.357,.349,.093,.009,.052,-.23);
 for(let k=0;k<3;k++)box('plaster',0x9c4d32,-.266+k*.003,-.352,.352+k*.006,.041,.001,.0015,-.23);

 // On Fridays two guests linger by the prints. Their backs are turned.
 // Thin brass frames around three relief studies catch the lights above the railing.
 const rand2=(()=>{let z=71;return()=>((z=Math.imul(1664525,z)+1013904223|0)>>>0)/4294967296})();
 const printSide=-.369,back=-1.855;
 for(let j=0;j<3;j++){
    const x=printSide+(j-1)*.252,y=-.118+(j%2)*.05,z=back+.249*(1-j);
    box('show',0x3c3027,x,y-.239,z,.383,1.201,.052);
    box('show',0x241912,x,y+.086,z+.045,.318,.431,.042);
    box('show',0x90663b,x,y+.086,z+.068,.301,.409,.007);
    box('show',0xc9b792,x,y+.086,z+.073,.29,.395,.005);
    box('show',0x201f24,x,y+.099,z+.08,.242,.311,.008);
    box('show',0xcfc6b3,x+.071,y-.151,z+.074,.127,.025,.006);
    rod('show',0xd2984d,x,y+.305,z+.035,x,y+.362,z+.133,.005);
    box('window',0xfec582,x,y+.353,z+.142,.154,.01,.028);
 }

 // Wet plaster, contact shadows and pencas on an alternate end of the terrace.
 const garden=(()=>{
    let s=903;return()=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296})();
 const chalk=0x57372c;
 for(const [x,y,z,R] of [[-1.052,-.613,-1.451,.177],[-1.487,-.652,-1.747,.217],[-1.306,-.532,-1.068,.19],[.989,-.667,-1.427,.163]]){
   const h=R*1.69;
   cyl('plaster',chalk,x,y-h*.44,z,R,R*.64,h,24);
   cyl('plaster',0x72452e,x,y,z,R*1.06,R*1.049,R*.33,24);
   cyl('plaster',0x261c1a,x,y+.17*R,z,R*.92,R*.92,.014,21);
   for(let j=0;j<29;j++){
     const az=j*2.399,A=Math.cos(az),B=Math.sin(az),width=R*(.111+.104*garden()),height=R*(2.31+1.49*garden())*(1-j/81),lean=R*(.23+1.24*j/29+.63*garden());
     const p=[],u=[],i=[];
     for(let k=0;k<=4;k++){
       const t=k/4,d=R*.17+lean*(t*t*.74+.26*t),yy=y+height*(t+.24*t*(1.-t));
       const w=width*(1-t*t),ww=w*.47;
       for(let s=-1;s<=1;s++){let r=d-(s===0?0:ww);
         p.push(x+A*r+B*w*s,yy+(s===0?0:ww),z+B*r-A*w*s);u.push((s+1)*.5,t)
       }
       const n=k*3;if(k<4)i.push(n,n+1,n+3,n+3,n+1,n+4,n+1,n+2,n+4,n+2,n+5,n+4)
     }
     const card=new T.BufferGeometry();card.setAttribute('position',new T.Float32BufferAttribute(p,3));
     card.setAttribute('uv',new T.Float32BufferAttribute(u,2));card.setIndex(i);card.computeVertexNormals();
     collect('climb',card,[0x25423b,0x274838,0x3b7362,0x47604e,0x2f514b,0x262e2d][j%6],V(0,0,0))
   }
 }
 // Coffee in the neighboring arcade. Full height wall and high half-round windows.
 const darkOak=0x3b2316,clay=0xb86640,tiling=0x36665a;
 for(let j=-2;j<=2;j++){
    const x=.132+j*.803,z=-1.08;
    box('sunday',darkOak,x,-.545,z,.825,.73,.13);
    for(let i=0;i<8;i++)box('sunday',i%2?0x396752:tiling,x-.36+.101*i,-.423,z+.072,.093,.414,.017);
    box('sunday',0xe2bc8e,x,-.199,z+.041,.838,.042,.167);
    box('sunday',clay,x-.401,.055,z,.135,1.646,.178);
    box('sunday',0xdec7ab,x,.78,z,.887,.582,.17);
    for(let i=0;i<20;i++){
       const a=i*PI/20,b=(i+1)*PI/20;
       rod('sunday',darkOak,x+Math.cos(a)*.336,.181+Math.sin(a)*.335,z+.04,x+Math.cos(b)*.336,.181+Math.sin(b)*.335,z+.04,.025,7);
       if(i%4===2)rod('sunday',darkOak,x,.179,z+.04,x+Math.cos(a)*.336,.181+Math.sin(a)*.335,z+.04,.009,6)
    }
    box('sunday',darkOak,x,.181,z,.66,.021,.052);
    for(let i=-1;i<2;i++)box('sunday',darkOak,x+i*.161,-.014,z,.013,.366,.029);
    box('sunday',0x6c3926,x-.343,-.011,z+.093,.065,.431,.091);
    box('sunday',0x865439,x+.338,-.011,z+.093,.054,.421,.093)
 }
 // One hanging vine against morning sun.
 for(const s of [-1,1]){
    const x=s*.506,z=-.686;
    cyl('sunday',0xaf5e35,x,.247,z,.12,.089,.132,17);
    for(let i=0;i<9;i++){
       const f=x+(rand2()-.5)*.325;
       rod('sunday',0x345136,x,.301,z,f,.184,z+.013,.0032);
       let len=6+Math.floor(rand2()*10);
       for(let k=0;k<len;k++){
          let off=.02*Math.sin(k*1.58*i);
          rod('sunday',0x43533c,f,.184-k*.026,z+.014,f+off,.181-k*.026,z+.018,.0019);
          ell('sunday',k%2?0x567431:0x28462c,f+off*1.7,.178-k*.026,z+.026,.018,.038,.006,6,.012+Math.sin(k*1.2))
       }
    }
 }
 // Bring back last night's skyline through glazing. In the courtyard the print rail replaces the wall.
 box('patio',0x864730,0,-.15,-1.031,3.6,1.95,.06);
 for(const x of [-1.1,-.37,.37,1.1]){
    box('patio',0x271d1e,x,.0,-.978,.55,1.04,.043);
    box('lantern',0xffcf7c,x,.0,-.949,.494,.961,.014);
    for(const q of [-1,0,1]){
       box('patio',0x3f322b,x+q*.139,.0,-.935,.014,1.02,.022);
       box('patio',0x3c2d29,x,q*.197,-.933,.54,.012,.02)
    }
 }
 for(let i=-4;i<=4;i++){
    let x=i*.272;
    box('patio',0xefe6dc,x,.038+.041*x*x,-.641,.207,.225,.015,0,Math.sin(i)*.129);
    box('patio',i%2?0x2a4241:0x542922,x,.049+.041*x*x,-.631,.174,.171,.008,0,Math.sin(i)*.129);
    box('patio',0xb48950,x,.151+.041*x*x,-.622,.017,.049,.018);
    if(i<4)rod('patio',0x8b7357,x,.151+.041*x*x,-.65,x+.272,.151+.041*(x+.272)**2,-.65,.003)
 }
 // Two demitasses, two people.
 cyl('cup',0xd8b288,.078,-.354,.127,.053,.04,.018,33);
 cyl('cup',0x365663,.077,-.304,.127,.04,.031,.086,39);
 cyl('cup',0x201712,.077,-.261,.127,.039,.039,.002,39);
 collect('cup',new T.TorusGeometry(.04,.0014,8,44),0xc2cfba,V(.077,-.26,.127),new T.Euler(PI/2,0,0));
 collect('cup',new T.TorusGeometry(.017,.0038,7,27),0x374445,V(.117,-.292,.127),new T.Euler(0,.031,.64));

 for(let [name,geos] of Object.entries(stacks)){
  const geo=mergeGeometries(geos,false);for(let g of geos)g.dispose();
  const lit=['lamp','window','lantern'].includes(name),f=['brass','metal','inlay','trim'].includes(name);
  let mat=lit?new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(name==='lamp'?4.2:1.55)}):new T.MeshStandardMaterial({roughness:f?.35:.79,metalness:f?.47:0,vertexColors:true,side:T.DoubleSide});
  if(name==='glass'||name==='inlay'||name==='water'||name==='trim'){
   mat.transparent=true;mat.depthWrite=false;mat.opacity=({glass:.18,water:.38,inlay:.27,trim:.7})[name];mat.roughness=.17;mat.metalness=.27;mat.emissive=new T.Color(0xdba273).multiplyScalar(name==='trim'?.72:.079)
  }
  const o=new T.Mesh(geo,mat);o.name=name;bins[name]=o;objects.push(o);scene.add(o)
 }
 // Three small cyanotypes based on the city photograph, printed into the same geometry.
 {
   const mat=new T.ShaderMaterial({
     uniforms:{profile:{value:photo}},side:T.DoubleSide,
     vertexShader:`varying vec3 P,C,N;void main(){
       vec4 pos=modelMatrix*vec4(position,1.);
       P=pos.xyz;C=color;N=normal;gl_Position=projectionMatrix*viewMatrix*pos;}`,
     fragmentShader:`varying vec3 C,P,N;uniform sampler2D profile;
       
       void main(){
         float id=clamp(floor((P.x+.369)/.252+.5),-1.,1.);
         vec2 c=vec2(P.x+.369-id*.252,P.y+.118-(1.-abs(id))*.05);
         float dz=P.z+1.855+.249*id;
         vec3 ink=C;
         if (max(abs(c.x/.119),abs((c.y-.099)/.154))<=1.&&dz>.082&&dz<.087) {
           vec2 uv=c*vec2(1.17,1.93)+vec2(.402+.129*id,.229);
           vec3 n=texture2D(profile,uv,1.).rgb;
           float tone=dot(n,vec3(.49,.36,.15));
           ink=mix(vec3(.002,.006,.007),vec3(.62,.38,.196),sqrt(tone)*.87)+n*vec3(.14,.12,.18);
         }
         vec2 spot=vec2(c.x*6.,(c.y-.2)*3.4);float glow=exp(-dot(spot,spot));
         
         gl_FragColor=vec4(ink*(vec3(.18,.19,.26)+glow*vec3(2.36,1.44,.9))+vec3(.016,.009,.003)*glow,1.);
       }`,vertexColors:true});
   bins.show.material.dispose();bins.show.material=mat;
   // Turn each panel and its picture light to run obliquely toward the view.
 }
 // Cabled glass. The same geometry feeds both the direct and the reflected view.
 const glassV=`varying vec3 p,n;
 void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`;
 const glassF=`varying vec3 p,n;
 uniform sampler2D windows;
 uniform float id;
 uniform float phase;
 uniform float train;
 uniform float daylight;
 float peak(float x,float y,float w){return exp(-((x-y)*(x-y))/(w*w));}
 float hash(vec2 p){return fract(57.*fract(dot(p,vec2(.073,.121)))*fract(dot(p,vec2(.011,.097))));}
 void main(){
    vec3 V=normalize(cameraPosition-p);
    bool pot=id>3.5;
    bool left=p.x<-.084;
    vec2 axis=pot?vec2(-.322,.102):(left?vec2(-.158,.262):vec2(-.018,.172));
    float h=pot?.14:(left?.134:.115);
    vec3 a=vec3(p.x-axis.x,(p.y+.364)/h,p.z-axis.y);
    float radius=pot?.035:(left?.039:.033);
    float az=atan(a.x,a.z);
    float screen=dot(normalize(a.xz),normalize(V.xz));
    float rib=az*24.;
    float side=abs(dot(normalize(n),V));
    vec3 N=normalize(mix(-n,n,step(0.,dot(n,V))));
    if(!pot&&abs(N.y)<.7){
      N=normalize(N+.32*cos(rib)*vec3(cos(az),0.,-sin(az)));
    }
    float fres=.063+.91*pow(max(.0,1.-abs(dot(N,V))),4.);
    vec3 R=reflect(-V,N);
    vec2 uv=vec2(.46+atan(R.x,-R.z)*.41,.38+R.y*.72);
    vec3 city=texture2D(windows,uv,.4).rgb;
    float ripple=train*420.*sin(31.*a.x+56.*a.z+phase*7.);
    float band=.592+.0048*ripple+.0006*sin(phase*4.+a.x*65.);
    vec3 lamp=normalize(vec3(-.43,-.17,.31)-p);
    float facing=dot(lamp,R);
    float caustic=(.6+.4*cos(19.*az+7.*a.y))*(.38+.62*cos(6.4*az-a.y)*cos(6.4*az-a.y));
    float shafts=peak(R.x,-.92,.086)+.62*peak(R.x,-.67,.033)+.18*peak(R.x,.58,.018);
    float smoothW=clamp(1.-abs(R.y-.16)*.73,0.,1.);
    float glint=1.37*shafts*smoothW+2.7*smoothstep(.79,.998,facing)+.51*peak(R.z,.935,.011);
    float bottom=peak(a.y,.058,.039)+.45*peak(a.y,.13,.023);
    float meniscus=peak(a.y,band,.007);
    float top=peak(a.y,.994,.01);
    float atBase=length(a.xz)/radius;
    vec3 warm=vec3(1.,.52,.228),edge=vec3(.65,.72,.85);
    vec3 color=city*vec3(.8,.9,1.1)*.74+mix(vec3(.036,.017,.011),vec3(.078,.056,.042),screen*.5+.5);
    vec3 lin=warm*(glint+.029+fres*.146)+edge*(.055+daylight*.06);
    float alpha;
    if(pot){
      float ink=.32+.41*caustic+.29*smoothstep(.05,.48,a.y);
      float neck=peak(a.y,.96,.034)+.5*peak(a.y,.085,.064);
      float glare=peak(az,-.72,.056)+peak(az,.88,.024)*.8;
      color=vec3(.118,.029,.006)*ink*(.08+1.78*caustic+2.2*bottom)+mix(vec3(.045,.007,.002),warm*.14,caustic)*smoothstep(.74,.94,a.y);
      color+=vec3(1.,.438,.101)*(.072*glint+.14*neck+.106*glare+.23*peak(az,-.16,.087)*peak(a.y,.42,.29));
      color+=lin*(.055+fres*.31)+city*.24;
      alpha=.936;
    }else if(id>2.5){
      color=lin*(.37+.42*caustic+.71*top)+warm*caustic*.36;
      alpha=.41+.42*fres+.14*top;
    }else if(id>1.5){
      color=lin*(.34+.34*caustic)+edge*.042;
      alpha=.12+.28*fres+.051*glint;
    }else if(id>.5){
      float ring=peak(atBase,.914,.02);
      float wave=abs(n.y)>.7?.8*(.5+.5*cos(32.*atBase-2.4*phase))*abs(ripple):.0;
      color=color*.4+warm*(.063+.162*glint+.45*bottom*caustic+.19*wave+ring*.27)+.34*city*vec3(.5,.48,.61);
      alpha=.23+fres*.36+.25*meniscus+.24*bottom;
    }else{
      color+=lin*(.086+.69*fres+.165*bottom+.17*glint+.095*caustic);
      color+=warm*((.34+.56*caustic)*bottom+.245*meniscus+.21*top+.029*peak(screen,.74,.03));
      alpha=.21+.41*fres+.23*bottom+.13*glint+.15*top;
    }
    gl_FragColor=vec4(max(vec3(0.),color),min(.99,alpha));}`;
 const bottles={glass:0,water:1,inlay:2,trim:3,pot:4};
 const parameters={phase:{value:0},train:{value:0},windows:{value:photo},daylight:{value:0}};
 for(const [id,type] of Object.entries(bottles)){
    const ob=bins[id];
    ob.material.dispose();
    ob.material=new T.ShaderMaterial({vertexShader:glassV,fragmentShader:glassF,transparent:type!==4,depthWrite:type===4,side:T.DoubleSide,uniforms:{...parameters,id:{value:type}}});
    ob.renderOrder=type===4?0:[3,2,4,5][type];
 }
 const grain=new T.ShaderMaterial({
    uniforms:parameters,side:T.DoubleSide,vertexShader:glassV,fragmentShader:`
    varying vec3 p,n;
    uniform float daylight;
    float val(vec2 k){vec3 p=fract(vec3(k.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float noise(vec2 x){
     vec2 f=fract(x);f=f*f*(3.-2.*f);vec2 q=floor(x);
     return mix(mix(val(q),val(q+vec2(1,0)),f.x),mix(val(q+vec2(0,1)),val(q+vec2(1,1)),f.x),f.y);
    }
    float dist(vec2 x,vec2 r){return exp(-dot(x/r,x/r));}
    void main(){
      vec2 q=p.xz;
      q.y+=.0012*sin(q.x*22.)+.006*noise(q*vec2(9.,14.));
      float st=noise(q*vec2(23.,141.))-.5;
      float run=noise(q*vec2(3.,48.));
      float wave=sin(q.y*1340.+st*3.1+run*28.+noise(q*vec2(16.,280.))*2.);
      float curl=sin(q.y*264.+run*11.+st*1.24);
      float fleck=noise(q*vec2(49.,1203.))-.5;
      float wood=max(.25,.78+.27*fleck+.35*st+.16*wave+.167*curl);
      vec3 V=normalize(cameraPosition-p);
      vec3 N=normalize(n+vec3(.006*st,0.,.034*fleck+.011*wave));
      vec3 L=normalize(vec3(-.47,-.156,.236)-p);
      float d=length(vec3(-.457,-.201,.244)-p);
      float fade=1.-.66*dist(q-vec2(-.322,.102),vec2(.043,.035))-.67*dist(q-vec2(-.158,.262),vec2(.044,.039))-.59*dist(q-vec2(-.018,.172),vec2(.048,.039));
      vec3 base=vec3(.109,.041,.018)*(.54+daylight*.42)*wood;
      base+=vec3(1.,.52,.25)*(.009/(.027+d*d))*(.55+.37*wood);
      base+=vec3(1.,.57,.26)*pow(max(.0,dot(reflect(-L,N),V)),22.)*.87;
      base*=mix(.42,1.,max(N.y,0.));
      gl_FragColor=vec4(base*fade,1.);
    }`});
 bins.wood.material=grain;
 bins.petal.material.emissive=new T.Color(0x7b3356);bins.petal.material.emissiveIntensity=.167;

 function lightRig(late,pbr,t=0,pulse=0){
  parameters.phase.value=t;parameters.train.value=pulse;parameters.daylight.value=1.-late;
  sky.material.uniforms.late.value=+late;
  light.intensity=2.57-late*1.32;dome.intensity=1.25-late*.43;
  for(let [id,o] of Object.entries(bins)){
   if(!o.material.isMeshStandardMaterial)continue;
   if(['inlay','metal','brass','trim','glass'].includes(id)){
    o.material.roughness=pbr?.25:.82;o.material.metalness=pbr?.3:0;
   }
  }
 }
 const baseTable=-.363;
 light.castShadow=true;light.shadow.mapSize.set(512,512);
 Object.assign(light.shadow.camera,{left:-.82,right:.69,bottom:-.815,top:.67,near:.05,far:2.7});
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.0007;light.shadow.normalBias=.0028;light.shadow.radius=3.6;
 for(const [k,m] of Object.entries(bins)){
   m.receiveShadow=['wood','petal','pot','leaf','brass'].includes(k);
   m.castShadow=['petal','pot','leaf','trim','brass','lamp'].includes(k);
 }
 const practical=new T.PointLight(0xffa35c,.133,.77,2);practical.position.set(-.464,-.239,.252);scene.add(practical);
 function story(sealed,morning,party,p){
   bins.seal.visible=!!sealed;
   if(sealed)bins.seal.position.z=-.048;
   bins.cup.visible=!!morning;
   bins.sunday.visible=!!morning;
   bins.show.visible=bins.window.visible=!morning&&!party&&!sealed;
   bins.patio.visible=bins.lantern.visible=!!party||!!sealed;
   bins.climb.visible=!morning;
   for(const k of ['glass','trim','inlay','water'])bins[k].visible=!morning&&!sealed;
   // Move the party over to the print table after dusk.
   sky.material.uniforms.late.value=party?.82:sky.material.uniforms.late.value;
   sky.material.uniforms.early.value=morning;
   bins.lamp.visible=!morning;practical.visible=!morning;
 }
 return {objects,bins,lightRig,baseTable,sky,light,practical,story}
}
