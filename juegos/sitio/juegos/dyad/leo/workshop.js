/* El patio de la generación. All dimensions in metres. Original geometry and
   procedural darkroom studies. The four adult performance rigs use Rocketbox
   under the MIT licence in guests/LICENSE.txt. Blood supplies the shared clock,
   camera, permissions, reactions and timing. No user photos or mic data here. */
import * as T from './vendor/three.module.js';
import {guest,perform as stageGuest} from './guests.js';
const v=(...a)=>new T.Vector3(...a),eul=(...a)=>new T.Euler(...a), PI=Math.PI,tw=PI*2;
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
function rng(start){let n=start;return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)}
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
function texture(ctx,color=true,repeat=false){
 const tex=new T.CanvasTexture(ctx.canvas);
 if(color)tex.colorSpace=T.SRGBColorSpace;
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=4;return tex
}
function grain(g,rng,s=10,mono=true){
 const w=g.canvas.width,h=g.canvas.height,o=g.getImageData(0,0,w,h),a=o.data;
 for(let i=0;i<a.length;i+=4){
  const v=(rng()+rng()-1)*s;
  a[i]+=v;a[i+1]+=mono?v:(rng()-.5)*s;a[i+2]+=mono?v:(rng()-.5)*s;
 }
 g.putImageData(o,0,0)
}
// A small hand-built batcher. Material boundaries are also interaction boundaries.
const block=new T.BoxGeometry(),tubes=new Map(),rounds=new Map();
function batch(){
 const p=[],n=[],c=[],u=[],indices=[];
 const col=new T.Color(),vec=v(),norm=v(),mat=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion();
 function add(g,rgb,pos,scale,rot){
   const {position:a,normal:b,uv}=g.attributes;
   const offset=p.length/3;
   if(rot?.isQuaternion)q.copy(rot);else if(rot)q.setFromEuler(rot);else q.identity();
   mat.compose(pos,q,scale);nm.getNormalMatrix(mat);
   col.set(rgb);
   for(let i=0;i<a.count;i++){
      vec.fromBufferAttribute(a,i).applyMatrix4(mat);
      norm.fromBufferAttribute(b,i).applyNormalMatrix(nm);
      p.push(vec.x,vec.y,vec.z);n.push(norm.x,norm.y,norm.z);
      c.push(col.r,col.g,col.b);u.push(uv.getX(i),uv.getY(i))
   }
   const ix=g.index?.array;
   for(let i=0;i<(ix?.length??a.count);i++)indices.push(offset+(ix?ix[i]:i));
 }
 function box(rgb,x,y,z,w,h,d,ry=0,rz=0,rx=0){add(block,rgb,v(x,y,z),v(w,h,d),eul(rx,ry,rz,'YXZ'))}
 function ell(rgb,x,y,z,w,h,d,res=9,ry=0,rz=0,rx=0){
    if(!rounds.has(res))rounds.set(res,new T.SphereGeometry(1,res,Math.max(4,res>>1)));
    add(rounds.get(res),rgb,v(x,y,z),v(w,h,d),eul(rx,ry,rz,'YXZ'))
 }
 function rod(rgb,x,y,z,X,Y,Z,r,R=r,res=7){
   const ratio=R/r,k=ratio.toFixed(3)+'/'+res;
   if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,res));
   const ax=v(X-x,Y-y,Z-z),len=ax.length();if(len<.00001)return;
   add(tubes.get(k),rgb,v((x+X)*.5,(y+Y)*.5,(z+Z)*.5),v(r,len,r),new T.Quaternion().setFromUnitVectors(v(0,1,0),ax.normalize()))
 }
 function quad(rgb,a,b,d,f){
   const from=p.length/3;
   const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
   col.set(rgb);
   for(const pt of [a,b,d,f]){
     p.push(pt.x,pt.y,pt.z);n.push(normal.x,normal.y,normal.z);c.push(col.r,col.g,col.b)
   }
   u.push(0,0,1,0,1,1,0,1);
   indices.push(from,from+1,from+2,from+2,from+3,from)
 }
 function mesh(parent,material,cast=false){
    const g=new T.BufferGeometry;
    for(const [key,arr,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size));
    g.setIndex(indices);g.computeBoundingSphere();
    const o=new T.Mesh(g,material);o.receiveShadow=true;o.castShadow=cast;parent.add(o);return o
 }
 return {add,box,ell,rod,quad,mesh}
}
function group(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const o=new T.Group;parent.add(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');return o;
}
function surface(parent,material,w,h,x,y,z,rx=0,ry=0,rz=0){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),material);
 o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');parent.add(o);
 o.receiveShadow=true;return o
}
const matte=(opts={})=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78,...opts});
const basic=(factor=1)=>new T.MeshBasicMaterial({color:new T.Color().setScalar(factor),vertexColors:true,side:T.DoubleSide});
function radial(g,x,y,rx,ry,color){
 g.save();g.translate(x,y);g.scale(rx,ry);
 const k=g.createRadialGradient(0,0,0,0,0,1);
 k.addColorStop(0,color);k.addColorStop(1,'transparent');g.fillStyle=k;g.fillRect(-1,-1,2,2);g.restore()
}
// Three spatial scales of plaster and stone variation in a single tap.
function lime(rand){
 const g=canvas(384);g.fillStyle='#c0c0c0';g.fillRect(0,0,384,384);
 for(let [size,count,s] of [[29,240,18],[8,3400,22],[2.5,8500,25]]){
   for(let i=0;i<count;i++){
     let x=rand()*384,y=rand()*384,d=size*(.31+rand()*.69);
     const value=rand()>.39?255:1;g.fillStyle='rgba('+value+','+value+','+value+','+(rand()*s/140)+')';
     g.beginPath();g.ellipse(x,y,d*1.23,d*(.56+rand()*.4),0,0,tw);g.fill()
   }
 }
 grain(g,rand,33);return texture(g,false,true)
}
function mottled(tex,period,opts={}){
 const mat=matte(opts);
 mat.customProgramCacheKey=()=> 'patio-r1-'+period;
 mat.onBeforeCompile=sh=>{
   sh.uniforms.dust={value:tex};
   sh.vertexShader='varying vec2 patioUV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n patioUV = (position.xz+position.y*vec2(.364,.973))*'+period.toFixed(3)+';');
   sh.fragmentShader='uniform sampler2D dust;varying vec2 patioUV;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float grit=texture2D(dust,patioUV).r;diffuseColor.rgb*=max(.28,1.+(grit-.74)*1.46);');
 };
 return mat
}
function tile(rand){
 const c=canvas(256);c.fillStyle='#123c3f';c.fillRect(0,0,256,256);
 const draw=(x,y,a)=>{
   c.save();c.translate(x,y);c.rotate(a);
   c.fillStyle='#e7c289';c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(45,-57,0,-95);c.quadraticCurveTo(-45,-57,0,-8);c.fill();
   c.fillStyle='#a24f33';c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(22,-53,0,-74);c.quadraticCurveTo(-22,-53,0,-23);c.fill();
   c.restore()
 };
 for(let k=0;k<4;k++)draw(128,128,k*PI/2);
 for(let k=0;k<4;k++){
   c.save();c.translate(128,128);c.rotate(PI*.5*k+PI*.25);
   c.fillStyle='#e0c7a4';c.beginPath();c.moveTo(0,24);c.lineTo(26,81);c.lineTo(0,128);c.lineTo(-26,81);c.fill();
   c.fillStyle='#286770';c.fillRect(-10,58,20,42);c.restore()
 }
 c.strokeStyle='#d7c19a';c.lineWidth=9;c.strokeRect(6,6,244,244);
 c.strokeStyle='#311e19';c.lineWidth=4;c.strokeRect(1,1,254,254);
 grain(c,rand,28);return texture(c,true,true)
}
function printSheet(kind,rand){
 const g=canvas(432,526);g.fillStyle='#e6d6b8';g.fillRect(0,0,432,526);
 g.save();g.translate(19,18);g.beginPath();g.rect(0,0,394,422);g.clip();
 const sky=g.createLinearGradient(0,0,54,427);sky.addColorStop(0,'#243845');sky.addColorStop(.68,'#df9a63');sky.addColorStop(1,'#2a211f');g.fillStyle=sky;g.fillRect(-30,-30,500,480);
 const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const oval=(color,x,y,w,h)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,tw);g.fill()};
 if(kind===0){ // cantilevered striped awning on a sloped street
   rect('#935e42',-8,-2,340,400);rect('#193740',18,55,289,343);
   for(let i=0;i<13;i++)rect(i%3?'#b9875a':'#ecc786',36+20*i,108,16,197);
   rect('#b35432',24,200,300,7);rect('#614330',24,236,300,9);
   for(let j=0;j<9;j++)oval(j%2?'#49383a':'#ae5a34',44+j*28,231,15,20);
   g.save();g.rotate(-.075);g.translate(-40,44);g.transform(1,0,-.5,1,0,0);
   for(let i=0;i<14;i++){
      const red=i%2?'#a43c2b':'#efdabc';
      rect(red,i*34,0,35,88);oval(red,i*34+17,90,17,17)
   }
   g.restore();g.fillStyle='#271d24';g.beginPath();g.moveTo(-50,399);g.lineTo(410,276);g.lineTo(410,510);g.lineTo(-50,510);g.fill();
   rect('#1d1c23',321,0,8,349);
   for(let j=0;j<4;j++){rect('#38323c',298,270+j*19,65,8)}
 }else if(kind===1){
   g.translate(2,24);g.rotate(-.07);
   rect('#213036',-8,51,442,10);
   for(let i=0;i<3;i++){
     let x=52+i*121,h=i===1?108:82,y=151+i*13;
     rect('#3e2b29',x+27,50,4,y-46);oval('#2a232a',x+77,y+37,31,34);
     oval('#bb865d',x+77,y+37,22,24);
     rect('#e9d8ba',x-5,y,81,h);rect('#626866',x+49,y,27,h);rect('#38363d',x+69,y,7,h);
     oval('#dac8ae',x+35,y+h,41,12);oval('#343135',x+35,y,45,14);oval('#b8b9a6',x+35,y+3,40,9);
     rect('#2a3b48',x-5,y+10,82,5);
   }
 }else if(kind===2){ // distant class, no identifiable faces
   oval('#ead1a9',290,114,44,44);rect('#432930',0,273,400,160);
   for(let j=0;j<16;j++){
     const x=22+47*(j%8)+11*(j>>3),y=154+72*(j>>3)+rand()*17;
     let c=j<8?'#604445':'#22232a';
     oval(c,x,y+57,32,46);oval(c,x,y,16,20);rect(c,x-23,y-12,42,5);rect(c,x-13,y-20,25,10)
   }
   rect('#171f28',0,305,399,21)
 }else if(kind===3){
   rect('#352f2c',-8,286,413,155);
   g.rotate(-.13);
   for(let j=0;j<2;j++){
     const x=54+j*157,y=j?143:97,col=j?'#368b90':'#cf6045';
     rect('#293233',x+5,0,58,275);rect(col,x,y,72,181);rect(col,x,y+126,127,62);
     oval(col,x+123,y+157,30,31);oval(col,x+28,y+160,33,28);
     for(let i=0;i<6;i++){if(!j)rect('#f1be65',x,y+10+17*i,71,7);else for(let k=0;k<3;k++)oval('#ecd999',x+12+k*24,y+5+i*18,4,4)}
     rect('#201d25',x+4,y+185,124,12)
   }
 }else{
   oval('#f8bd86',233,156,62,62);
   for(let k=0;k<5;k++){
    g.fillStyle=['#9c6a56','#6b4e4d','#5a3e42','#3b343c','#1b232d'][k];g.beginPath();
    g.moveTo(-4,430);
    for(let x=-4;x<430;x+=20)g.lineTo(x,157+41*k+56*Math.sin(k*3+x*.015)+rand()*16);
    g.lineTo(420,455);g.fill()
   }
 }
 g.restore();radial(g,110,53,500,327,'rgba(255,213,161,.13)');grain(g,rand,29);
 const tex=texture(g);return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.72,emissiveMap:tex,emissive:0x574433});
}
function maison(scene,mats,rand){
 const stone=batch(),warm=batch(),timber=batch(),bronze=batch(),steps=batch(),floor=batch(),glow=batch();
 const clay=0xb97550,brick=0x985339,black=0x271f25,beam=0x503431,sand=0xe6ba87,verde=0x285655;
 const lit=0xffc675;
 const wall=-3.48,front=wall+.12;
 stone.box(verde,0,3.42,wall,12,7,.25);
 stone.box(0x7b4441,0,.286,front+.04,12,.62,.124);
 for(const [y,w,h,col] of [[.6,.136,.088,clay],[.67,.172,.031,sand],[3.46,.23,.12,brick],[3.58,.30,.108,sand],[3.67,.37,.086,clay],[6.17,.42,.15,sand]]){
    stone.box(col,0,y,front+.09,12,h,w)
 }
 const lamp=canvas(384,512);
 let g=lamp.createLinearGradient(10,468,104,0);
 g.addColorStop(0,'#643331');g.addColorStop(.32,'#bf7351');g.addColorStop(.79,'#fec273');g.addColorStop(1,'#cd8357');
 lamp.fillStyle=g;lamp.fillRect(0,0,384,512);
 for(let i=0;i<24;i++){
    lamp.fillStyle='rgba(239,205,148,'+(rand()*.16)+')';lamp.fillRect(i*16,0,rand()*17,512)
 }
 radial(lamp,87,228,119,235,'#fbc65c');
 lamp.fillStyle='rgba(18,32,36,.4)';lamp.fillRect(0,402,394,109);
 for(let i=0;i<9;i++)lamp.fillRect(218+i*11,357+rand()*32,9,52);
 grain(lamp,rand,11);
 const glass=new T.MeshBasicMaterial({map:texture(lamp),color:new T.Color(1.65,1.34,1.075)});
 const top=canvas(512);top.fillStyle='#223736';top.fillRect(0,0,512,512);
 radial(top,228,355,410,364,'rgba(255,168,93,.72)');grain(top,rand,9);
 const shade=new T.MeshBasicMaterial({map:texture(top),side:T.DoubleSide});
 function arch(cx,base,z,r,level,end){
   const bar=level?beam:black;
   const h=level?1.03:1.76, y=base+h;
   const panel=(w=1)=>{const shape=new T.Shape;shape.moveTo(-r,-h);shape.lineTo(r,-h);shape.lineTo(r,0);shape.absarc(0,0,r,0,PI);shape.lineTo(-r,-h);
    const geom=new T.ShapeGeometry(shape,18),pos=geom.attributes.position,uv=geom.attributes.uv;
    for(let k=0;k<pos.count;k++){uv.setXY(k,.5+pos.getX(k)/r*.5,(pos.getY(k)+h)/(r+h))}
    const panel=new T.Mesh(geom,level||end?shade:glass);panel.position.set(cx,y,z);scene.add(panel)
   };panel();
   for(let k=0;k<30;k++){
      let theta=(k+.5)*PI/30,a=theta+PI*.5,s=Math.sin(theta),c=Math.cos(theta);
      const R=r+.105;
      stone.box((k%5===3)?0xc89a72:sand,cx+R*c,y+R*s,z+.075,R*.106,.187,.122,0,a);
      timber.box(bar,cx+r*c,y+r*s,z+.035,r*.118,.049,.074,0,a);
      if(!level)stone.box(clay,cx+(r+.221)*c,y+(r+.221)*s,z+.077,(r+.23)*.109,.067,.09,0,a)
   }
   for(let i=-2;i<=2;i++){
      const u=i*r/3;
      timber.box(bar,cx+u,y-h*.5,z+.035,.032,(h-.011),.055);
      if(i)timber.rod(bar,cx+u,y,z+.023,cx+u,y+Math.sqrt(r*r-u*u),z+.023,.015);
      else timber.box(bar,cx,y+.5*r,z+.03,.04,r,.058)
   }
   const n=level?2:3;
   for(let i=0;i<=n;i++)timber.box(bar,cx,y-h*i/n,z+.04,2*r,i===0?.064:.036,.046);
   for(const side of [-1,1]){
     const x=cx+side*(r+.09);
     stone.box(0xc39268,x,y-h*.5,z+.081,.16,h-.018,.19);
     stone.box(sand,x,y-h*.5,z+.178,.093,h-.018,.024);
     stone.box(clay,x,y-.019,z+.093,.303,.121,.23);
     stone.box(sand,x,y+.064,z+.096,.349,.046,.266);
     stone.box(clay,x,base+.143,z+.09,.31,.297,.19);
     timber.box(bar,cx+r*side,y-h*.5,z+.032,.069,h,.076);
     if(!level){
       timber.box(beam,cx+r*.52*side,base+.18,z+.063,r*.97,.32,.066);
       timber.box(0x774431,cx+r*.52*side,base+.19,z+.104,r*.79,.19,.018);
       bronze.rod(0xba9453,cx+.073*side,base+.83,z+.111,cx+.073*side,base+1.043,z+.111,.013)
     }
   }
   stone.box(sand,cx,base-.046,z+.09,2*r+.57,.108,.36);
   if(level){
     stone.box(0x8e583f,cx,base-.108,z+.186,2*r+.49,.14,.86);
     for(let i=-7;i<=7;i++)bronze.rod(black,cx+i*r/6,base,z+.56,cx+i*r/6,base+.725,z+.56,.0118,.0118,5);
     for(let j=0;j<2;j++)bronze.box(black,cx,base+.164+.567*j,z+.56,2.43*r,.041,.051);
     for(const s of [-1,1])bronze.box(black,cx+r*s*1.174,base+.731,z+.335,.04,.041,.462)
   }
 }
 for(let [i,x] of [-4.87,-2.371,.422,3.15,5.6].entries()){
    arch(x,.275,front+.113,i===2?1.051:.864,0,i===0||i===4);
    arch(x,3.881,front+.119,.692,1,true);
 }
 // Long stair and central lectern, brass reading light, ivory rolls tied with crimson ribbon.
 for(let j=0;j<3;j++){
    const z=-1.847-.303*j;
    steps.box(brick,0,.044+j*.089,z,10,.088,.358);
    steps.box(0xb98463,0,.093+j*.089,z,10,.019,.37);
    steps.box(sand,0,.081+j*.089,z+.168,10,.012,.021)
 }
 steps.box(0xb1836c,0,.137,-2.784,10,.274,.988);
 timber.box(beam,.108,.742,-1.972,.513,.97,.29);
 timber.box(0x844830,.108,.734,-1.819,.425,.826,.027);
 timber.box(0x763f2c,.108,1.21,-1.963,.68,.067,.434,0,0,.127);
 timber.box(0x713f2a,.108,.291,-1.958,.609,.109,.378);
 bronze.rod(black,-.024,1.228,-1.91,-.021,1.422,-1.908,.009);
 bronze.rod(black,-.021,1.422,-1.908,.124,1.475,-1.946,.008);
 bronze.rod(black,.114,1.471,-1.944,.189,1.499,-1.978,.021,.024,10);
 bronze.rod(0xd7a466,.108,.91,-1.817,.108,.91,-1.781,.092,.093,20);
 bronze.rod(0x60332b,.108,.91,-1.78,.108,.91,-1.772,.078,.078,18);
 for(let side of [-1,1]){
   const x=side<0?-3.69:1.86;
   bronze.box(black,x,1.91,front+.24,.078,.39,.23);
   warm.box(0xffbb72,x,1.955,front+.338,.17,.245,.117);
   for(let j of [-1,1]){
     bronze.box(black,x+.088*j,1.955,front+.405,.016,.25,.017);
     bronze.box(black,x,1.955+j*.142,front+.321,.213,.044,.201)
   }
 }
 // Offset side table with rolled diplomas.
 timber.box(beam,1.1,.976,-2.13,.95,.08,.49);
 for(let side of [-1,1])for(let d of [-1,1])timber.box(beam,1.1+.4*side,.584,-2.13+.174*d,.046,.762,.046);
 for(let i=0;i<15;i++){
    const x=.74+(i%6)*.081,y=1.038+.067*(i/6|0),z=-1.944-rand()*.038;
    timber.rod(0xf0d5a7,x,y,z,x+.02,y,z-.312,.038,.041,10);
    timber.rod(0x98282d,x+.006,y,z-.089,x+.008,y,z-.111,.041,.042,10);
    timber.rod(0x874d36,x,y,z,x,y,z+.002,.028,.026,10)
 }
 // Staggered hand fired floor pavers with two tiled borders.
 const color=new T.Color();
 floor.box(0x664336,0,-.031,0,12,.047,9);
 for(let i=0;i<15;i++)for(let j=-9;j<=9;j++){
   const x=j*.542+(i%2*.27),z=-1.54+i*.427;
   color.set(0xa16a52).multiplyScalar(.65+.44*rand());
   floor.box(color,x,-.028+rand()*.001,z,.536,.053,.421);
 }
 const talavera=tile(rand);talavera.repeat.set(1,24);
 const trim=matte({vertexColors:false,map:talavera,roughness:.48});
 for(let i of [-1,1]){
   const x=i*1.048;surface(scene,trim,.266,6.384,x,.002,1.321,-PI/2);
   bronze.box(0xc8a468,x-.139,.002,1.322,.007,.004,6.38);bronze.box(0xc8a468,x+.139,.002,1.322,.007,.004,6.38)
 }
 // Suspended practicals. A catenary appears against the upper plaster.
 function line(h,z,dx,dz,sag,count){
   let prev;
   for(let i=0;i<=count;i++){
     let k=(i/count-.5)*2,x=3.78*k,y=h+sag*k*k+k*dx,zz=z+dz*k;
     if(i&&prev)bronze.rod(black,...prev,x,y,zz,.0067,.0067,5);
     prev=[x,y,zz];
     let len=.063+.139*rand(),d=.033+.018*rand();
     bronze.rod(black,x,y,zz,x,y-len,zz,.0042,.0042,5);
     bronze.rod(0x59372b,x,y-len-.015,zz,x,y-len+.023,zz,.014,.013,6);
     warm.ell(0xffca88,x,y-len-.041,zz,d,d*1.25,d,9);
     glow.ell(0xffdda7,x,y-len-.052,zz+.013,d*.71,d*.89,d*.71,7)
   }
 }
 line(2.289,-1.952,.119,-.46,.52,20);
 line(2.71,-2.473,-.174,.514,.81,24);
 line(2.47,-.198,.25,.53,.436,15);
 stone.mesh(scene,mats.lime);timber.mesh(scene,mats.wood);steps.mesh(scene,mats.earth);bronze.mesh(scene,mats.metal);
 floor.mesh(scene,mats.earth);warm.mesh(scene,basic(3.75));glow.mesh(scene,basic(7))
}
function foliage(scene,mats,rand){
 const bark=batch(),tea=batch(),pink=batch();
 const petals=[0x9d477b,0xd1476a,0xd64776,0xe36186,0xe56894,0xf88d9e,0xe69ab2,0xb23e69];
 const greens=[0x1e482f,0x33653d,0x65723a,0x3f612c,0x46623a,0x265233];
 const choose=a=>a[Math.floor(rand()*a.length)];
 // paired leaves with angled veins
 const leaf=(x,y,z,d,w,h,tilt,a,col,dest=tea)=>{
   let X=Math.cos(a)*w,Z=Math.sin(a)*w;
   const r=v(x,y,z),p=v(x+X*.5+Math.sin(a)*d,y+h*.64+tilt,z+Z*.5-Math.cos(a)*d);
   const t=v(x+X,y+h,z+Z);
   const l=v(x+X*.5-Math.sin(a)*d,y+h*.64-tilt,z+Z*.5+Math.cos(a)*d);
   const m=v(x+X*.493,y+h*.64+.012,z+Z*.476);
   dest.quad(col,r,p,t,m);dest.quad(col,r,m,t,l)
 };
 function pot(x,y,z,s,peach=false){
   const c=peach?0x995031:0x2d6563;
   bark.rod(c,x,y,z,x,y+.453*s,z,.151*s,.208*s,18);
   bark.rod(peach?0xc97449:0x598276,x,y+.351*s,z,x,y+.413*s,z,.216*s,.229*s,18);
   bark.rod(0x342624,x,y+.45*s,z,x,y+.46*s,z,.188*s,.186*s,16);
   for(let i=0;i<35;i++){
     let a=tw*rand(),r=.08+.31*rand();
     leaf(x,y+.42*s,z,(.019+.039*rand())*s,r*s,(.122+.65*rand())*s,.029*s,a,choose(greens));
   }
 }
 for(let [x,y,z,s,t] of [[-1.87,0,-1.126,1.03,true],[-.48,.276,-2.495,.71,false],[1.85,.275,-2.7,1.13,true],[-2.963,.276,-2.416,1.25,true],[2.077,0,-.449,1.2,false],[-2.29,0,.444,1.45,false],[2.54,0,.987,1.3,true],[-2.026,3.88,-2.88,.67,true],[1.332,3.88,-2.83,.66,false]])pot(x,y,z,s,t);
 function branch(a,b,rd,depth){
   bark.rod(0x493126,...a,...b,rd,rd*.673,7);
   if(depth>0)for(let i=0;i<3;i++){
     const q=.54+rand()*.62;
     const c=[b[0]+(rand()-.5)*.88*q,b[1]+(.31+rand()*.069)*q,b[2]+(rand()-.5)*.74*q];
     branch(b,c,rd*.56,depth-1);
   }else{
     for(let j=0;j<21;j++){
        let x=b[0]+(rand()-.5)*.424,y=b[1]+(rand()-.5)*.38,z=b[2]+(rand()-.5)*.49;
        let a=tw*rand(),r=.071+rand()*.108;
        if(j%3===0)leaf(x,y,z,.046,r,.076,.038,a,choose(greens));
        else for(let m=0;m<3;m++)leaf(x,y,z,.034,.075,rand()*.12-.048,.03,a+m*2.094,choose(petals),pink)
     }
   }
 }
 for(let s of [-1,1]){
   const x=s*2.438,z=s===-1?-.524:-1.035;
   bark.rod(0x42251e,x,.03,z,x+s*.067,.997,z-.117,.101,.08,10);
   const a=[x+s*.067,.997,z-.117];
   for(let k=0;k<3;k++){
     const b=[x+s*(-.44+k*.29),1.731+rand()*.152,z+(.57-k*.42)];branch(a,b,.058,2)
   }
   branch([s*2.53,1.615,.703],[s*1.57,1.999,.816],.031,1);
   branch([s*2.13,1.534,-2.88],[s*1.44,2.31,-2.676],.024,1);
 }
 for(let i=0;i<109;i++){
   const x=(rand()-.5)*4.95,z=-1.49+3.5*rand();if(Math.abs(x)<.621&&rand()<.713)continue;
   const a=tw*rand(),w=.012+rand()*.019;
   pink.quad(choose(petals),v(x-w,.006,z),v(x,.011,z+w),v(x+w,.007,z-.01),v(x,.005,z-.022))
 }
 bark.mesh(scene,mats.wood);tea.mesh(scene,mats.leaf);pink.mesh(scene,mats.leaf)
}
function lineOfPrints(scene,mats,rand,prints){
 const rig=group(scene,-.821,1.473,-1.35,0,-.175);
 const cord=batch(),stand=batch(),sway=[];
 const sag=x=>.116+.049*x*x;
 for(let i=0;i<32;i++){
   const x=-1.56+i*.0925,X=x+.0925;
   cord.rod(0x714535,x,sag(x),0,X,sag(X),0,.002,.002,6);
 }
 for(const x of [-1.56,1.4]){
    stand.rod(0x483630,x,-1.421,0,x,.25,0,.021,.017);
    stand.rod(0xaa8652,x,.255,0,x,.307,0,.023,.021)
 }
 const pegs=batch();
 for(let i=-5;i<=5;i++){
   const x=i*.201,y=sag(x);
   const spin=(rand()-.5)*.109;
   for(let off of i?[0]:[-.044,.043]){
      const px=x+off,py=sag(px)+.003;
      pegs.box(0xdd9951,px,py,.011,.015,.072,.015,0,spin,.009);
      pegs.box(0x9b633b,px,py,-.013,.015,.072,.014,0,spin,-.162);
      pegs.rod(0x6a4a3e,px-.011,py,.002,px+.012,py,.002,.006,.006,8);
      pegs.box(0xbb8753,px,py+.028,.019,.013,.002,.002,0,spin)
   }
   if(!i)continue;
   const hook=group(rig,x,y,0,0,0,spin);
   const image=surface(hook,prints[[1,2,3,4,0,-1,1,3,2,4,0][i+5]],.165,.198,0,-.106,0);
   image.castShadow=true;sway.push([hook,i,spin]);
 }
 pegs.mesh(rig,mats.wood,true);cord.mesh(rig,mats.wood);stand.mesh(rig,mats.metal);
 const fill=surface(rig,new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}),2.2,.276,0,-.008,-.013);
 return {rig,sway,fill};
}
// A print only exists while Blood permits this exact location. The borrowed
// canvas contains either flowers or shadows from the game, never a portrait.
// Rewind/private endings remove both the mesh and its pixels from this scene.
function sharedPrint(rig){
 let sheet,tex,page,source,version;
 function release(){
    if(!sheet)return;
    rig.remove(sheet);sheet.geometry.dispose();sheet.material.dispose();tex.dispose();
    page.clearRect(0,0,512,608);
    page=tex=sheet=source=version=undefined
 }
 return (visibility,image,t,calm)=>{
    if((visibility!==1&&visibility!==2)||image?.width!==512||image?.height!==512){
       release();return
    }
    if(!sheet){
       page=canvas(512,608);tex=texture(page);
       const stock=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0x574433,side:T.DoubleSide,roughness:.72});
       sheet=surface(rig,stock,.195,.23156,0,-.005,.001);
       sheet.name='shared-print';sheet.castShadow=true
    }
    if(image!==source||version!==visibility){
       // One exposure. Two open credit lines. No typed names or metadata.
       page.fillStyle='#f2dfbe';page.fillRect(0,0,512,608);
       page.drawImage(image,19,19,474,474);
       page.fillStyle='#896548';
       for(const x of [55,289])page.fillRect(x,560,168,2);
       page.fillStyle='#a44e35';page.beginPath();page.arc(248,556,5,0,tw);page.fill();
       page.fillStyle='#24595a';page.beginPath();page.arc(264,556,5,0,tw);page.fill();
       tex.needsUpdate=true;source=image;version=visibility
    }
    sheet.rotation.x=calm?0:.034*Math.sin(t*1.47);
    sheet.position.z=.001-.115*Math.sin(sheet.rotation.x)
 }
}
function archive(scene,mats,rand,prints){
 const rig=group(scene,1.323,.859,.952,0,-.19);
 const bench=batch(),box=batch(),paper=batch(),metal=batch(),glass=batch();
 bench.box(0x69402c,0,-.103,0,.877,.058,.54);
 bench.box(0x98593e,0,-.066,0,.884,.017,.554);
 for(let x of [-.381,.381])for(let z of [-.223,.223])bench.box(0x593833,x,-.487,z,.036,.742,.043);
 // Tapered box with one imperfect divider and two stacks of prints.
 const trim=0x72382a;
 box.box(0xd29e68,0,-.049,0,.473,.024,.267);
 for(let s of [-1,1]){
   box.box(trim,.231*s,.022,0,.012,.142,.267);
   box.box(0xb5704a,.231*s,.089,0,.016,.012,.27);
   box.box(0x8e5036,0,.022,.128*s,.47,.142,.011);
   box.box(0xce8150,0,.089,.128*s,.476,.012,.015)
 }
 box.box(0xd5ae7d,-.001,.058,.001,.009,.189,.251,.107,-.137);
 box.box(0xe5c490,0,.027,.135,.172,.053,.003);
 metal.box(0x8f5930,0,.026,.138,.062,.015,.003);
 for(let x of [-.078,.078])metal.ell(0x775028,x,.025,.139,.003,.003,.002,7);
 for(let s of [-1,1]){
    for(let j=0;j<11;j++){
      const z=-.098+j*.0162;
      paper.box(j%3?0xe9d4a9:0x99765a,.113*s,.079+rand()*.024,z,.182,.206,.005,0,(rand()-.5)*.083,-.116)
    }
    surface(rig,prints[s<0?2:3],.187,.221,s*.113,.093,.1,-.126,0,-s*.047);
 }
 // A stack of card sleeves and a carpenter's pencil.
 for(let j=0;j<4;j++)paper.box(0xdec289,-.323,-.051+j*.005,.053,.137,.004,.224,.046+j*.062);
 metal.rod(0xb87239,-.356,-.019,.148,-.291,-.019,-.078,.004,.004,6);
 metal.rod(0xf1d49d,-.291,-.019,-.078,-.285,-.019,-.098,.004,.0004,6);
 glass.rod(0x447d77,.337,-.061,-.149,.336,.132,-.149,.061,.038,16);
 glass.rod(0x629f8c,.336,.132,-.149,.336,.165,-.149,.038,.037,16);
 for(let i=0;i<13;i++){
   const x=.332+rand()*.194-.092,y=.269+rand()*.106,z=-.138+rand()*.11-.058;
   glass.rod(0x32532c,.336,.152,-.149,x,y,z,.0018);
   for(let j=0;j<5;j++){
     const a=j*1.257;glass.ell(i%2?0xf8a82c:0xf56525,x+.014*Math.sin(a),y+.012*Math.cos(a),z,.011,.014,.013,5,a)
   }
 }
 bench.mesh(rig,mats.wood);paper.mesh(rig,mats.paper,true);box.mesh(rig,mats.earth,true);metal.mesh(rig,mats.metal);glass.mesh(rig,mats.leaf);
 return rig
}
function lamps(scene){
 const sky=new T.HemisphereLight(0xc3dfff,0xb07859,1.12);scene.add(sky);
 const sun=new T.DirectionalLight(0xffdfbf,2.27);sun.position.set(-3.2,4.13,3.91);sun.target.position.set(0,.76,-.51);scene.add(sun,sun.target);
 sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-2.974,right:2.974,top:2.15,bottom:-2.15,near:.25,far:10.7});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0041;sun.shadow.bias=-.00049;sun.shadow.radius=2.6;
 const edge=new T.DirectionalLight(0xffbb72,3.02);edge.position.set(1.68,1.14,-1.84);scene.add(edge);
 const glow=new T.PointLight(0xff8d35,3.19,4.82,2);glow.position.set(.76,2.11,-1.984);scene.add(glow);
 return sun
}
// Shadow contact at the soles remains visible in reduced-quality mode.
function contacts(scene,people){
 const c=canvas(128);c.fillStyle='white';c.fillRect(0,0,128,128);
 const gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(13,7,7,.88)');gr.addColorStop(.46,'rgba(21,11,16,.53)');gr.addColorStop(1,'rgba(50,19,21,0)');c.clearRect(0,0,128,128);c.fillStyle=gr;c.fillRect(0,0,128,128);
 const tex=texture(c),mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.85});
 const shade=(p,w,d,x,z)=>{const z0=surface(p,mat,w,d,x,.009,z,-PI/2);z0.raycast=()=>{}};
 for(let [i,p] of people.entries()){
   shade(p.actor,.93,.618,-.017,.045);shade(p.actor,.29,.492,-.121,.061);shade(p.actor,.289,.47,.074,.057)
 }
 shade(scene,1.68,1.33,1.36,.915);shade(scene,1.66,.739,.104,-1.16);shade(scene,1.48,1.23,-1.87,-1.126);shade(scene,1.59,1.27,2.077,-.449)
}
function ornaments(i,q,mats,prints){
 const o=group(q.actor),fix=batch(),trim=batch();
 const anchor=(x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz)};
 if(i===0){
   anchor(.054,1.112,.3,-.165,.165,-.081);
   const curl=surface(o,prints[0],.197,.235,0,0,.001);
   curl.geometry.dispose();curl.geometry=new T.PlaneGeometry(.197,.235,12,18);
   const pt=curl.geometry.attributes.position;
   for(let j=0;j<pt.count;j++){
      const lift=Math.max(0,pt.getX(j)+pt.getY(j)-.153);
      pt.setZ(j,.003+lift*lift*11);pt.setY(j,pt.getY(j)-lift*lift*3)
   }
   curl.geometry.computeVertexNormals();
   fix.box(0xd0aa75,.064,.108,0,.026,.013,.005)
 }else if(i===1){
   anchor(.184,1.192,.117,.12,1.197,.14);
   // The stitched cover, book block and a single ribbon marker all use
   // the original two material batches. The near edge reads at grazing angles.
   fix.box(0x24524c,.004,0,-.001,.195,.239,.006);
   fix.box(0xe7d4a6,.007,0,.016,.179,.231,.028);
   fix.box(0x1c4341,-.089,0,.016,.014,.238,.036);
   fix.box(0xa43e28,.041,-.125,.021,.012,.024,.0014,0,.061);
   fix.box(0x94321d,.041,-.143,.021,.012,.013,.0014,0,-.097);
   fix.box(0x28615c,.004,0,.034,.195,.239,.008);
   for(let j=0;j<16;j++)trim.box(0xbc984c,-.081,-.102+j*.0137,.04,.019,.0021,.001)
 }else if(i===2){
   anchor(-.084,1.469,.267,.09,-.12,.225);
   // Frame in local skull coordinates. Anatomical x is up, y forward.
   const bridge=group(q.head),lens=batch(),rim=batch();
   const scale=q.head.getWorldScale(v());
   bridge.scale.set(1/scale.x,1/scale.y,1/scale.z);
   const honey=0x884324;
   for(const s of [-1,1]){
      const at=a=>[.086+.015*Math.sin(a),.112-.008*Math.cos(a),s*(.033+.026*Math.cos(a))];
      for(let k=0;k<20;k++){
        const a=k*tw/20;
        rim.rod(honey,...at(a),...at(a+tw/20),k<10?.0027:.00153,k<10?.0027:.00153,5)
      }
      lens.ell(0xe4a368,.086,.112,.034*s,.014,.0007,.024,12);
      rim.rod(honey,.091,.104,s*.058,.091,-.018,s*.069,.00193,.0019,6)
   }
   rim.rod(honey,.09,.12,-.009,.09,.12,.009,.0016,.0016,6);
   rim.mesh(bridge,mats.wood);lens.mesh(bridge,matte({roughness:.18,transparent:true,opacity:.14,depthWrite:false}));
   fix.box(0x32211b,.037,0,0,.181,.037,.001);
   for(let j=0;j<5;j++)fix.box(j%2?0x93553b:0x703b27,-.03+j*.0338,0,.002,.029,.023,.001);
   for(let j=0;j<29;j++)for(let s of [-1,1])fix.box(0xbd9e74,-.048+j*.006,s*.015,.002,.0025,.002,.001)
 }else{
   anchor(.005,1.259,.226,-.08,-.072,-.046);
   fix.box(0x161a1b,0,0,0,.156,.081,.051);
   trim.box(0xc7bcac,0,.029,.001,.158,.019,.053);
   trim.box(0x918472,-.002,.038,.014,.055,.027,.056);
   fix.box(0x20212b,-.003,.043,.052,.029,.015,.021);
   fix.rod(0x1c1e22,0,-.002,.022,0,-.002,.083,.035,.036,18);
   trim.rod(0xa3977c,0,-.002,.077,0,-.002,.088,.0355,.0355,18);
   fix.rod(0x1a2529,0,-.002,.085,0,-.002,.091,.032,.033,18);
   fix.rod(0x2a4550,0,-.002,.09,0,-.002,.0915,.022,.022,18);
   fix.rod(0x141b24,0,-.002,.091,0,-.002,.093,.018,.012,16);
   fix.rod(0x06090e,0,-.002,.092,0,-.002,.094,.008,.008,9);
   trim.rod(0x9ebccc,-.011,.01,.092,-.011,.01,.094,.003,.003,8);
   trim.rod(0x4e433c,-.057,.036,0,-.057,.045,0,.013,.013,10);
   trim.rod(0xd5c9b8,-.057,.044,0,-.057,.049,0,.007,.006,8);
   trim.rod(0x66594c,.058,.036,.001,.058,.046,.001,.014,.014,10);
   trim.box(0x292b2c,-.004,.044,.063,.021,.009,.004);
   // Wrist loop, the second turn hangs a little lower.
   const knot=a=>[-.114-.037*Math.cos(a),-.015+.041*Math.sin(a)-a*.002,-.042-.0023*a];
   fix.rod(0x693b23,-.074,.021,0,...knot(0),.0049);
   for(let i=0;i<32;i++)fix.rod(0x603d26,...knot(i*tw/16),...knot((i+1)*tw/16),.0045);
 }
 fix.mesh(o,mats.wood);if(i===1||i===3)trim.mesh(o,mats.metal);
 return o
}
function gesture(i,q,props){
 const get=id=>q.actor.getObjectByName('Bip01_'+id);
 const hands=['R','L'].map(s=>[get(s+'_UpperArm'),get(s+'_Forearm'),get(s+'_Hand')]);
 // AnimationMixer skips bind updates when t is held. Save the unmodified
 // local transforms so reduced motion and replay never accumulate offsets.
 const rest=[];
 q.actor.traverse(b=>{
   if(b.isBone&&/(?:Head|[LR]Eye|_UpperArm|_Forearm|_Hand|_Finger\d+)$/.test(b.name))rest.push([b,b.quaternion.clone()]);
 });
 const point=v(),scratch=v(),axis=new T.Quaternion(),acc=new T.Quaternion(),basis=new T.Quaternion();
 // Solve two arm chains against prop-space grips after the authored motion track.
 function aim(a,b,p){
   a.getWorldPosition(point);b.getWorldPosition(scratch).sub(point).normalize();
   axis.setFromUnitVectors(scratch,p.sub(point).normalize());
   basis.copy(a.parent.getWorldQuaternion(acc)).invert();
   a.quaternion.premultiply(basis.multiply(axis).multiply(acc));
   a.updateWorldMatrix(false,false)
 }
 
 const shoulder=v(),along=v(),guide=v(),hinge=v(),tip=v(),reach=v();
 function hand(side,wrist){
   const [a,b,c]=hands[side];
   const flip=side?1:-1;
   const A=a.getWorldPosition(shoulder);
   const distance=A.distanceTo(wrist);
   const dir=along.copy(wrist).sub(A).normalize();
   const pole=q.actor.localToWorld(guide.set(flip*.33,1.01,-.16)).sub(A);
   pole.addScaledVector(dir,-dir.dot(pole)).normalize();
   const L=A.distanceTo(b.getWorldPosition(hinge)),F=hinge.distanceTo(c.getWorldPosition(tip));
   const s=clamp((L*L+distance*distance-F*F)/(2*distance),-L,L);
   const elbow=A.addScaledVector(dir,s).addScaledVector(pole,Math.sqrt(Math.max(0,L*L-s*s)));
   aim(a,b,elbow);aim(b,c,wrist)
 }
 // A prop grip is defined by a wrist position, a finger direction and an inward
 // palm normal in object space. The elbow uses the existing two-segment solver.
 const palm=v(),thumb=v(),knuckles=v(),frame=new T.Matrix4();
 const digits=hands.map((h,j)=>Array.from({length:5},(_,d)=>['','1','2'].map(n=>get((j?'L':'R')+'_Finger'+d+n))));
 const turn=new T.Quaternion(),bend=eul();
 function grasp(side,x,y,z,dx,dy,dz,nx,ny,nz,curve=.51,press=0){
    const [,b,h]=hands[side];
    props.updateWorldMatrix(true,false);
    const pt=reach.set(x,y,z).applyMatrix4(props.matrixWorld);
    hand(side,pt);
    knuckles.set(dx,dy,dz).normalize();
    thumb.crossVectors(knuckles,palm.set(nx,ny,nz)).normalize();
    palm.crossVectors(thumb,knuckles);
    frame.makeBasis(knuckles,palm,thumb);
    turn.setFromRotationMatrix(frame).premultiply(props.getWorldQuaternion(acc));
    h.quaternion.copy(b.getWorldQuaternion(basis).invert()).multiply(turn);
    const sign=side?-1:1;
    for(const [digit,[base,mid,end]] of digits[side].entries()){
      if(!digit){
         base.quaternion.setFromEuler(bend.set(-1.39*sign,-.46*sign,.398-press,'ZYX'));
         mid.quaternion.setFromEuler(bend.set(0,0,.28));
         end.quaternion.setFromEuler(bend.set(0,0,.32));
      }else{
         const n=digit-2;
         base.quaternion.setFromEuler(bend.set(.062*n*sign,-.027*n*sign,curve-.021*n*n));
         mid.quaternion.setFromEuler(bend.set(0,0,.49+n*.014));
         end.quaternion.setFromEuler(bend.set(0,0,.131+.032*digit));
      }
    }
 }
 return (t,cue,calm,selected,at,groupPhoto)=>{
   for(const [b,r] of rest)b.quaternion.copy(r);
   q.update(t,cue,calm,0);
   for(const [b,r] of rest)r.copy(b.quaternion);
   const hold=calm?0:Math.sin(t*.93+i),lift=calm?0:Math.sin(t*1.82+i),extra=selected?(cue===1?ease(at*2):1):0;
   if(selected)q.faceListener(t,cue,calm,at);
   else if(!groupPhoto){
     q.head.rotateX([.218,-.167,-.262,.078][i]+.082*hold);
     q.head.rotateZ((i===2?.117:i===1?.167:.038)+.04*lift)
   }
   // Do not lower the print to the idle height at every answer. A refusal
   // or repair starts with the object guarded from the preceding objection.
   const react=selected?ease((at-.06)*2.05):0;
   const caution=cue===3?react:(cue===4||cue===5?1-react:0),withdraw=cue===4?react:0,trust=cue===2?react:0;
   const aside=cue===6?react:0;
   if(i===0){
      const y=1.193+.008*hold+.145*extra+.042*trust-.052*caution-.139*withdraw;
      props.position.set(-.012-.037*extra+.079*caution,y,.25+.031*extra+.043*trust-.056*caution-.065*withdraw);
      props.rotation.set(-.18-.041*lift+.062*trust,-.21-.007*hold+.31*trust-.25*caution+.26*aside,-.147+.052*lift-.092*caution+.14*trust);
      grasp(0,-.156,-.046,-.074,.376,.234,.906,.91,-.05,-.4,.887);
      grasp(1,.161,.032,-.072,-.359,.31,.903,-.92,.1,-.399,.875)
   }else if(i===1){
      props.position.set(.135-.081*extra-.051*caution+.068*withdraw,1.27+.017*hold+.054*extra+.042*caution-.072*withdraw,.19+.011*lift-.044*withdraw-.016*caution);
      props.rotation.set(-.12,.791-.372*extra+.078*hold-.44*caution+.687*withdraw+.24*aside,-.09-.079*lift+.12*caution);
      grasp(1,.149,-.04,-.041,-.361,.302,.89,-.93,.137,-.42,.77,.08);
      grasp(0,-.221-.008*trust+.074*caution+.03*withdraw,-.024+.03*lift+.051*caution,-.003-.002*withdraw-.048*caution,.777-.399*caution,.181+.079*lift,.522+.365*caution,.66,-.24,-.55,.343+.392*caution,-.136);
   }else if(i===2){
      const y=1.499+.026*lift-.081*caution-.126*withdraw+.023*trust;
      props.position.set(-.089,y,.251-.032*withdraw+.035*aside);
      props.rotation.set(-.024,-.13+.142*hold,.174+.041*lift);
      grasp(0,-.129,-.058,-.058,.559,.357,.728,.867,-.013,-.59,.686,.117);
   }else{
      const y=1.38+.014*hold-.129*(groupPhoto===2?1:caution+withdraw)+.045*trust;
      props.position.y=y;props.rotation.y=-.086+.05*hold-.55*caution-.27*aside;
      grasp(1,.131,-.035,-.057,-.374,.255,.863,-.92,.08,-.4,.746);
      grasp(0,-.138,-.041,-.061,.371,.263,.865,.912,-.069,-.377,.704)
   }
 }
}
export async function workshop(){
 const payload=Promise.all([0,1,2,3].map(guest));
 const scene=new T.Scene();scene.background=new T.Color(0x293344);scene.fog=new T.FogExp2(0x513138,.049);
 const rand=rng(2501983),dust=lime(rand);
 const mats={lime:mottled(dust,.63),wood:mottled(dust,1.62,{roughness:.69}),earth:mottled(dust,.82,{roughness:.69}),metal:matte({metalness:.36,roughness:.43}),paper:matte(),leaf:matte({roughness:.68})};
 const prints=[0,1,2,3,4].map(k=>printSheet(k,rand));
 const sun=lamps(scene);
 maison(scene,mats,rand);foliage(scene,mats,rand);
 const line=lineOfPrints(scene,mats,rand,prints),box=archive(scene,mats,rand,prints);
 const display=sharedPrint(line.rig);
 const people=(await payload).map(stageGuest);
 const targets=[],perform=[];
 const x=[-1.403,-.477,.492,1.38],z=[.1,-.19,-.17,.081];
 for(const [i,q] of people.entries()){
   scene.add(q.actor);q.actor.position.set(x[i],0,z[i]);
   q.actor.userData.event=i;targets.push(q.actor);perform.push(gesture(i,q,ornaments(i,q,mats,prints)))
 }
 contacts(scene,people);
 line.rig.userData.event=6;box.userData.event=7;targets.push(line.rig,box);
 const pin=n=>{
    if(n===6)return line.rig.localToWorld(v(.736,.124,0));
    if(n===7)return box.localToWorld(v(-.151,.119,0));
    if(n>=0&&n<4)return people[n].head.getWorldPosition(v()).add(v(0,.145,.052))
 };
 function draw(view,person,t,cue,at,calm,shadows,m,visibility=0,image=null){
   sun.castShadow=shadows;
   const phase=m%32,blocked=phase===9&&(m>>23&3)===2,leave=phase===9&&!blocked||phase===14||phase===15;
   const now=calm?0:t,elapsed=calm?1:at;
   display((phase===13||phase===14)&&(view===5||view===3)?visibility:0,image,now,calm);
   for(let i=0;i<4;i++){
     const q=people[i],a=q.actor,selected=i===person;
     const reply=selected?cue:0;
     // The individual shot keeps the active guest, with no bystanders crossing the lens.
     a.visible=view===3||(view===4&&selected);
     if(!a.visible)continue;

     const outward=i<2?-1:1,turn=leave?ease((elapsed-.085*i)*.92):0;
     const profile=[.852,-.801,.685,-1.188][i],direct=[.195,.144,-.146,-.224][i];
     const yaw=selected?direct:phase===8||phase===9?direct*.88:profile;
     a.rotation.y=yaw+turn*outward*1.58+(reply===4?ease(elapsed*1.59)*.87:0)+(calm?0:Math.sin(t*.574+i)*.034);
     a.position.set(x[i]+(selected?0:[.091,-.017,.067,-.073][i]),0,z[i]+(selected?0:[.117,-.158,.091,-.221][i]));
     perform[i](now,reply,calm,selected,elapsed,blocked?2:phase===8||phase===9?1:0)
   }
   for(const [o,j,spin] of line.sway){
     o.rotation.x=calm?0:.065*Math.sin(1.44*now+j*.51)+.027*Math.sin(3.4*now+j*1.14);
     o.rotation.z=spin+(calm?0:.022*Math.cos(.936*now+j*1.62))
   }
 }
 return{scene,targets,pin,draw}
}
