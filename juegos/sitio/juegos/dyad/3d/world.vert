#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 tex;
layout(location=3) in vec3 tint;
layout(location=4) in float type;
layout(location=5) in vec4 weight;
uniform vec3 eye,rt,up,fw;
uniform vec4 projection; // focal length * ratios, lens shift
uniform vec4 seat; // eye position of actor and angle of torso
uniform vec4 pose; // yaw, pitch, roll, breath
uniform vec4 expr; // lean, voice, blink, smile
uniform vec4 gaze; // eyebrow, iris x y, hand
uniform float tempo;
uniform int piece,guest;
uniform vec3 action;
out vec3 pos,normal,local,albedo;
out vec2 uv;
flat out int mat;
out float z,tag;
vec2 turn(vec2 a,float angle) {float s=sin(angle),c=cos(angle);return vec2(dot(a,vec2(c,-s)),dot(a,vec2(s,c)));}
void main(){
 mat=int(type+0.5);
 vec3 P=p;vec3 N=norm;
 tag=weight.w;uv=tex;albedo=tint;local=P;
 if(piece<6) {
   if(piece<4) {
     if(mat==1||mat==8){
       // Lids narrow during a real smile. One cheek leads, then settles.
       float outer=clamp(abs(p.x)/.041,0.,1.);
       float side=clamp(p.x/.021,-1.,1.);
       float smile=expr.w*(.91+.086*side);
       if(smile<0.)smile*=.565;
       float blink=expr.z+(1.-expr.z)*max(smile,0.)*.085;
       float under=1.-smoothstep(.001,.012,abs(p.y+.003));
       float cheek=smoothstep(.004,.025,abs(p.x))*(1.-smoothstep(.04,.056,abs(p.x)))*under;
       float brow=weight.w*gaze.x*(1.43-outer);
       if(mat==8)brow=0.;
       P.y-=weight.x*expr.y+weight.y*blink*.00834;
       P.y+=max(smile,0.)*.00094*cheek;
       P.z-=weight.x*expr.y*0.23;
       float corners=smoothstep(.004,.026,abs(p.x));
       float relax=1.-smoothstep(-.058,-.025,p.y);
       P.y+=weight.z*relax*smile*(.0017+.00535*corners)+brow*.82;
       P.x+=weight.z*relax*smile*side*.0034;
       P.z+=weight.z*relax*max(smile,0.)*.00155;
       uv.y-=weight.y*blink*0.0135;
     }else if(mat==2){ P.z-=expr.z*0.0024; }
     else if(mat==6){P.x+=0.0028*tempo*max(0.,uv.y-.45);P.z+=0.00054*tempo;}
     else if(mat==7){P.z+=0.0018*tempo;}
     P.y+=0.071;
     P.yz=turn(P.yz,pose.y);N.yz=turn(N.yz,pose.y);
     P.xy=turn(P.xy,pose.z);N.xy=turn(N.xy,pose.z);
     P.zx=turn(P.zx,pose.x);N.zx=turn(N.zx,pose.x);
     P.y-=0.071;
     P.y+=pose.w; P.z+=expr.x+pose.w*.67;
   }else{
     // Blood authored the cuff and finger weights. Hinge at the elbow, 
     // then articulate the wrist around its transformed origin.
     if(guest<0&&weight.x>0.) {
        bool first=piece==4;
        vec3 elbow=first?vec3(.212,-.495,-.010):vec3(-.235,-.534,-.027);
        vec3 wrist=first?vec3(.109,-.456,.217):vec3(-.151,-.456,.236);
        float pitch=-action.x;
        // Finger index and arclength come from Blood's hand sweep. Uncurl
        // along its local dorsal axis and let index finger lead the palm.
        if(weight.z>.5 && mat==3 && action.z>2.5 && action.z<3.5){
          float f=weight.z-1.;
          float segment=uv.y;
          float open=smoothstep(.17+.105*f,.785+.05*f,action.y);
          float u=segment*segment*open;
          float hand=first?1.:-1.;
          vec3 lengthDir=normalize(first?vec3(-.835,.245,.497):vec3(.807,.223,.524));
          vec3 transverse=normalize(first?vec3(.532,.643,.56):vec3(-.50,.668,.55));
          vec3 dorsal=normalize(cross(transverse,lengthDir))*hand;
          vec3 across=normalize(cross(lengthDir,dorsal))*hand;
          float relax=(f<3.5?.009+f*.0032:.008)*u;
          P+=dorsal*relax+across*(f<3.5?(1.5-f)*.0035:.011)*segment*open;
          N=normalize(N-dorsal*dot(N,lengthDir)*u*.235+lengthDir*dot(N,dorsal)*u*.235);
        }
        P.yz=elbow.yz+turn(P.yz-elbow.yz,pitch*weight.x);
        N.yz=turn(N.yz,pitch*weight.x);
        wrist.yz=elbow.yz+turn(wrist.yz-elbow.yz,pitch);
        float bend=(first?-1.:1.)*1.08*action.y*weight.y;
        P.xy=wrist.xy+turn(P.xy-wrist.xy,bend);
        N.xy=turn(N.xy,bend);
     }
     if(guest<0&&mat==3&&abs(p.x)<.082&&p.y>-.252){
        float neck=1.-smoothstep(.081,.192,-p.y);
        P.x-=neck*pose.z*.042;
        P.z+=neck*(expr.x*.31-pose.y*.033);
     }
     float h=weight.w;
     float yoke=seat.w+(pose.x-seat.w)*(1.-smoothstep(.065,.179,-p.y))*.58;
     P.zx=turn(P.zx,yoke);N.zx=turn(N.zx,yoke);
     P.y+=pose.w*h;P.z+=(expr.x+pose.w*0.67)*h;
     if(guest<0){
       float clavicle=1.-smoothstep(.218,.422,-p.y);
       float side=piece==4?-1.:1.;
       P.y+=clavicle*(.004+max(0.,expr.w)*.006)*(1.+p.x*side*3.6);
       P.z+=clavicle*.009*abs(p.x)*4.;
     }
     float r=step(0.0,p.x*(piece==4?1.:-1.));
     float fore=smoothstep(.048,.165,p.z)*smoothstep(-.62,-.36,p.y)*r;
     P.y+=tempo*.007*fore;
     P.z+=tempo*.003*fore;
   }
   P+=seat.xyz;
 }else if(mat==18||mat==16) {
   P.x+=tempo*0.0035*(0.5+0.5*uv.y);
 }
 vec3 d=P-eye;
 vec3 q=vec3(dot(rt,d),dot(up,d),dot(fw,d));
 pos=P;normal=N;z=q.z;
 float near=.025,far=140.;
 gl_Position=vec4(q.xy*projection.xy+q.z*projection.zw,(q.z*(far+near)-2.*near*far)/(far-near),q.z);
}
