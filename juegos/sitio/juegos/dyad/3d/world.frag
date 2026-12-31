#version 300 es
precision highp float;
precision highp int;
in vec3 pos,local,normal,albedo;
in vec2 uv;
flat in int mat;
in float z,tag;
out vec4 ink;
uniform vec3 eye;
uniform vec4 gaze,expr;
uniform sampler2D plate,positive;
uniform int proof;
uniform int piece,place,flash;
uniform float seconds;
uniform int guest;
uniform vec4 gathering[7]; // xyz = x,z,yaw. w is visibility in this camera setup.
float floorContacts(vec2 q){
  float dark=.0;
  for(int i=0;i<7;i++){
    vec4 body=gathering[i];
    vec2 delta=q-body.xy;
    if(body.w<.5||dot(delta,delta)>2.3)continue;
    float s=sin(body.z),c=cos(body.z);
    vec2 local=vec2(c*delta.x-s*delta.y,s*delta.x+c*delta.y);
    float side=sign(local.x);
    float feet=abs(local.x)-.12;
    vec2 d=vec2(feet,local.y-.033+side*.053)/vec2(.113,.217);
    vec2 arc=vec2(delta.x+delta.y*.584,delta.y+.204)/vec2(.375,.71);
    dark+=.54*exp(-dot(d,d))+.385*exp(-dot(arc,arc));
  }
  return min(.81,dark);
}
vec3 skinPigment(int id){
 if(id==0)return vec3(.528,.290,.207);
 if(id==1)return vec3(.690,.394,.257);
 if(id==2)return vec3(.731,.446,.332);
 if(id==3)return vec3(.494,.273,.190);
 if(id==4)return vec3(.764,.493,.357);
 return vec3(.754,.491,.369);
}
vec3 faceScan(int id){
 vec2 q=vec2(0.);
 if(id<0)return texture(plate,clamp(uv,vec2(.001),vec2(.999))).rgb;
 // Pupil midpoint and mouth of each original portrait in the atlas.
 vec4 a=id==0?vec4(267.,209.,70.6,369.):id==1?vec4(775.7,200.,70.,351.):
        id==2?vec4(1287.7,212.,69.,366.):id==3?vec4(269.3,717.,72.8,875.):
        id==4?vec4(775.6,719.,69.6,877.):vec4(1288.3,712.,69.4,872.);
 float lip=piece==0?.0686:.0699;
 float off=piece==0?638.:635.;
 float stepX=piece==0?.000231:.00021;
 float x=(uv.x*1254.-off)*stepX;
 float y=(uv.y*1254.-(piece==0?560.:586.))*stepX;
 float z=clamp(y/lip,0.,1.);
 float j=id==3?4.:id==1?-2.:id==0?-1.7:id==5?5.:0.;
 float cheek=1.-.036*smoothstep(.025,.067,abs(x));
 q.x=a.x+x*a.z/(piece==0?.0316:.0317)*cheek+z*j;
 q.y=a.y+min(y,0.)*a.z/.0316+(a.w-a.y)*max(y/lip,0.);
 q.y-=id==2?-.87*x/.0317:id==1||id==3||id==5?1.56*x/.0317:0.;
 vec2 cell=vec2(id%3,id/3)*512.;
 q=clamp(q,cell+4.,cell+508.);
 return texture(plate,q/vec2(1536.,1024.)).rgb;
}
float sat(float v){return clamp(v,0.,1.);}
float hsh(vec2 p){vec3 a=fract(p.xyx*vec3(.1131,.1173,.1099));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain(vec2 p){vec2 s=floor(p),v=fract(p);v=v*v*(3.-2.*v);return mix(mix(hsh(s),hsh(s+vec2(1,0)),v.x),mix(hsh(s+vec2(0,1)),hsh(s+1.),v.x),v.y);}
float spot(vec2 p,vec2 radii){vec2 a=p/radii;return exp(-dot(a,a));}
float power(vec3 n,vec3 d,vec3 v,float hardness){return pow(sat(dot(n,normalize(d+v))),hardness);}
vec3 cornea(float signX,vec3 origin){
 vec2 center=vec2(signX*(piece==0?.0316:.0317),-.00019);
 // The two eyes converge slightly at conversational distance.
 vec2 shift=gaze.yz-vec2(signX*(.00034/max(.42,length(eye-pos))),0.);
 vec2 q=(origin.xy-center-shift)/.00621;
 float r=length(q);
 float edge=smoothstep(.9,1.07,r);
 vec3 white=vec3(.789,.69,.634)*(.875-.31*smoothstep(.925,2.22,r))*(1.-.375*smoothstep(-.16,.53,q.y));
 white*=.94-.19*smoothstep(.16,.75,abs(q.y+.085));
 white=mix(white,vec3(.42,.212,.157),smoothstep(1.52,2.34,-signX*q.x)*.68);
 float thread=atan(q.y,q.x)*18.;
 float glint=.761*spot(q-vec2(-.218,.158),vec2(.191,.166))+.271*spot(q-vec2(.235,.111),vec2(.093,.078));
 float pattern=grain(vec2(thread,r*3.7));
 vec3 iris=mix(vec3(.117,.069,.051),vec3(.41,.216,.096),pattern*(.47-.49*q.y));
 iris=mix(iris,vec3(.031,.020,.018),smoothstep(.73,.98,r));
 iris=mix(vec3(.026,.015,.013),iris,smoothstep(.405,.47,r));
 if(piece==0&&guest<0){
    vec2 texCenter=vec2(signX<0.?501.:776.,signX<0.?558.:557.);
    vec3 pigment=texture(plate,(texCenter+q*vec2(26.,-26.))/1254.).rgb;
    iris=mix(iris,pigment,.48); iris+=vec3(.069,.032,.013)*spot(q-vec2(.01,-.568),vec2(.515,.278));
    glint*=.984;
 }
 return mix(iris,white,edge)+glint*vec3(.92,.98,1.)+.027*smoothstep(.28,1.,q.y);
}
float softShadow(vec2 p,vec2 a,vec2 b,float width){
 vec2 along=b-a;
 float t=clamp(dot(p-a,along)/dot(along,along),0.,1.);
 return 1.-smoothstep(width*.73,width*1.28,length(p-a-along*t));
}
float silhouette(vec2 w,float x,float ht){
 vec2 p=w-vec2(x,ht);
 float crown=1.-smoothstep(.94,1.18,length((p-vec2(0,.19))/vec2(.117,.15)));
 return max(crown,softShadow(p,vec2(.01,-.68),vec2(0.,-.126),.227)+softShadow(p,vec2(.0,-.12),vec2(.0,.145),.082));
}
vec3 developed(vec2 q){
 vec3 c=vec3(.913,.846,.7)*(.84+.15*grain(3.*q));
 float shadow=max(silhouette(q,-.21,-.19),silhouette(q,.17,-.24));
 return mix(c,vec3(.15,.13,.15),sat(shadow)*.85);
}
void main(){
#ifndef ACTOR
 if(place==2&&mat==17&&abs(tag-44.)<.01&&proof==0)discard;
 if(place==1&&proof==0&&piece==10&&pos.y>.7448&&pos.y<.7475&&pos.x>-.004&&pos.x<.152&&pos.z>-.038&&pos.z<.101&&mat==17&&albedo.r>.94)discard;
#endif
 vec3 n=normalize(normal);
 vec3 v=normalize(eye-pos);
 if(dot(n,v)<0.)n=-n;
 float rim=pow(1.-sat(dot(n,v)),2.);
 vec3 key=normalize(vec3(-.57,.675,.612));
 vec3 cyan=normalize(vec3(.7,.581,-.83));
 vec3 toCandle=vec3(-.204,1.045,.065)-pos;
 float candle=1./(.10+dot(toCandle,toCandle)*3.4);
 float fill=sat(dot(n,cyan)*.6+.4);
 float diffuse=sat(.38+.62*dot(n,key));
 float sky=n.y*.43+.57;
 vec3 color=albedo;
 vec3 env=(vec3(.254,.287,.391)+vec3(.21,.22,.279)*sky)+diffuse*vec3(.668,.495,.343)+fill*vec3(.143,.151,.20);
 env+=vec3(.12,.06,.034)*candle*(.42+.58*sat(dot(n,normalize(toCandle))));
 float window=max(0.,dot(n,normalize(vec3(-1.,.21,-.28))));
 if(place==1)env=vec3(.56,.482,.432)+diffuse*vec3(.43,.39,.37)+window*vec3(.285,.29,.29)+.11*fill;
 if(place==2)env+=vec3(.096,.042,.02);
 float nlight=power(n,key,v,31.);
 vec3 spec=vec3(.0);
#ifdef ACTOR
 if(mat==1){
    vec3 face=faceScan(guest);
    // Roll off frontal photometry continuously onto scalp and neck.
    vec3 tone=guest>=0?skinPigment(guest):piece==0?vec3(.716,.437,.328):vec3(.668,.406,.288);
    vec3 skin=mix(tone,face,albedo.r);
    float isMouth=spot(vec2(local.x,local.y+.069),vec2(.024,.009));
    float dimples=spot(vec2(abs(local.x)-.027,local.y+.060),vec2(.0035,.0077));
    float nasolab=spot(vec2(abs(local.x)-.016+(.038+local.y)*.52,local.y+.056),vec2(.0021,.0164));
    float smile=max(0.,expr.w);
    skin*=1.-smile*(.125*nasolab+.18*dimples+.049*isMouth);
    skin+=vec3(.05,.004,.003)*smile*spot(vec2(abs(local.x)-.034,local.y+.03),vec2(.021,.02));
    float brows=spot(vec2(abs(local.x)-.011,local.y-.015),vec2(.007,.013));
    skin*=1.-brows*max(0.,-expr.w)*.33;
    vec2 socket=vec2(abs(local.x)-.0316,local.y+.0011);
    float lidZone=spot(socket,vec2(.014,.0053));
    skin=mix(skin,tone*vec3(.86,.81,.78),sat(expr.z*lidZone*1.5));
    float arc=1.-smoothstep(.013,.017,abs(socket.x));
    float crease=.00394*sqrt(clamp(1.-pow(abs(socket.x)/.0152,2.),0.,1.))*(1.-expr.z*1.75);
    float lash=arc*(1.-smoothstep(.00019,.00125,abs(socket.y-crease)))*.49;
    skin*=1.-lash;
    float edge=spot(vec2(abs(local.x)-.036,local.y+.00065),vec2(.009,.0044));
    skin*=1.-.139*edge;
    float sidefade=1.-smoothstep(-.108,-.088,local.y);
    skin=mix(skin,tone*.74,sidefade*.50);
    skin*=1.-.103*spot(vec2(local.x,local.y+.046),vec2(.012,.006));
    float o=1.-.36*smoothstep(.040,.073,local.y)-.14*smoothstep(.049,.072,abs(local.x))-.13*spot(socket,vec2(.024,.010));
    env=mix(env,vec3(.957,.924,.906),.376);
    color=skin*o;
    float scattering=pow(1.-abs(dot(n,v)),2.)*max(.0,dot(n,cyan));
    color+=vec3(.062,.028,.009)*scattering;
    float chin=spot(vec2(local.x,local.y+.098),vec2(.044,.018));
    float warm=spot(vec2(abs(local.x)-.035,local.y+.023),vec2(.023,.015));
    color*=vec3(1.,1.-warm*.019,1.-warm*.008);
    color*=1.-.069*chin;
    spec=vec3(.92,.75,.62)*nlight*.056+rim*vec3(.026,.021,.02);
    spec+=pow(sat(dot(n,cyan)),4.)*rim*vec3(.19,.157,.113);
 } else if(mat==2){
    color=cornea(tag,local);
    env=vec3(.947,.918,.904);
    spec=vec3(.22)*power(n,key,v,79.);
 } else if(mat==3){
    if(guest>=0&&piece<4)color*=skinPigment(guest)/vec3(.73,.44,.326);
    float flag=piece<4?1.:.64+.36*(1.-smoothstep(-.23,-.113,local.y));
    flag*=.95+.057*grain(local.xy*300.+local.z*25.)+.02*grain(local.xy*950.);
    flag*=1.-.141*spot(vec2(abs(local.x)-.044,local.y+.199),vec2(.031,.022));
    env=mix(env,vec3(.96,.86,.797),.5);
    if(guest<0&&piece>=4){
       float neck=1.-smoothstep(.119,.205,-local.y);
       float hand=smoothstep(.065,.215,local.z)*smoothstep(.232,.301,-local.y);
       float tendons=grain(vec2(local.x*260.,local.y*80.)+local.z*133.);
       color*=vec3(1.05,.99,.974)+.068*(tendons-.5);
       env=mix(env,vec3(1.13,1.035,.955),hand*.32);
       float palm=spot(vec2(abs(local.x)-.08,local.y+.446),vec2(.037,.047));
       color*=vec3(1.+.065*palm,1.-.052*palm,1.-.038*palm);
       flag*=1.+hand*(.238+.048*tendons);
       float turn=spot(vec2(abs(local.x)-.0357,local.y+.12),vec2(.017,.063));
       float occlude=(.225+.184*smoothstep(-.032,.04,local.x))*(1.-smoothstep(.111,.18,-local.y));
       float sternum=spot(vec2(local.x+.005,local.y+.165),vec2(.009,.048));
       flag*=1.-occlude-.135*sternum+.122*turn+.045*neck;
       color*=vec3(.982,.946,.936);
       color+=.039*(grain(local.xy*980.)-.5);
       color*=.973-.047*grain(local.zy*230.);
    }
    color*=.91*flag;
    spec=vec3(.059,.034,.028)*nlight;
 } else if(mat==8){color=albedo;env=vec3(.92);} else if(mat==4 || mat==5){
    env*=mat==4?.69:.79;
 } else if(mat==6){
    float hairs=grain(vec2(uv.x*49.+.31*sin(uv.y*26.),uv.y*4.82));
    float shine=power(n,normalize(vec3(-.58,.96,-.32)),v,13.)+.6*power(n,key,v,31.);
    float fiber=sin(uv.x*139.+sin(uv.y*6.8+tag*5.)*1.73+3.*tag)*.5+.5;
    vec3 tangent=normalize(vec3(1e-8)+dFdx(pos)*dFdy(uv.x)-dFdy(pos)*dFdx(uv.x));
    vec3 halfVector=normalize(v+vec3(-.35,.83,-.31));
    float band=dot(tangent,halfVector);
    float line = pow(max(0.,1.-band*band),45.);
    color*=.91+.154*tag;
    color*=.78+.41*hairs+.096*fiber;
    spec+=vec3(.078,.056,.047)*line*(.47+.53*hairs);
    float sideLight=max(0.,dot(n,normalize(vec3(-.94,.27,-.33))));
    spec+=vec3(.251,.164,.102)*sideLight*rim*(.28+.68*tag);
    spec+=(.19+.81*hairs)*(.45+.55*tag)*(.89+.11*sin(uv.y*19.))*shine*vec3(.152,.112,.088);
    spec+=vec3(.327,.241,.19)*rim*pow(sat(dot(n,cyan)),3.)*hairs;
 } else if(mat==7){
    float a=pow(.5+.5*n.y,4.)+.16;
    spec=.46*vec3(1.,.813,.64)*power(n,key,v,44.)+vec3(.1,.099,.14)*rim;
    color*=.72+.55*a+.27*fill;
 } else if(mat==9||mat==10){
    vec2 q=(local.xy+local.z*vec2(.4,-.24))*680.;
    float weave=sin(q.x)*sin(q.y+sin(q.x*.32));
    float fade=1.-smoothstep(.6,4.,length(fwidth(q)));
    float seams=grain(local.xy*148.);
    float undulate=grain(local.xz*29.+local.y*3.);
    color*=.838+.022*weave*fade+.108*seams+.128*undulate;
    color*=.79+.225*smoothstep(-.062,.182,local.z);
    color*=1.-.139*(1.-smoothstep(.018,.086,abs(local.x)));
    color*=1.-.184*spot(local.xy-vec2(.16,-.28),vec2(.033,.131));
    color*=1.-.46*spot(local.xy-vec2(0.,-.151),vec2(.14,.086));
    spec=vec3(.015)*nlight+vec3(.047,.033,.018)*rim*sky;
 }
#else
 if(mat==14){
    color*=1.20+.033*sin(seconds*5.+pos.x*3.);
    env=vec3(1.17,1.11,1.05);
 } else if(mat==19) {
    float u=grain(pos.xy*1.4);
    color*=.78+.21*u+.12*sky;
    env=mix(vec3(.46,.48,.647),vec3(1.25,1.14,.94),sat(albedo.r*1.37-.405));
    spec=vec3(.081,.042,.024)*sat(n.z)*sat(1.-abs(pos.x)*.09);
 } else {
    vec2 q=abs(n.y)>.57?pos.xz:abs(n.x)>.6?pos.zy:pos.xy;
    float a=grain(q*6.4)*.5+grain(q*27.)*.26+.24*grain(q*117.);
    float s=grain(q*560.);
    if(mat==11||mat==13){
      color*=.83+.34*a+.094*(s-.5);
      env*=.81;
      if(abs(n.x)>.61&&place==0){
        float zcenter=pos.x<0.?-.70:-.62;
        float d=min(abs(pos.z-zcenter),min(abs(pos.z+2.44),abs(pos.z-1.15)));
        float bright=exp(-2.2*d*d-1.5*pow(abs(pos.y-1.64),2.));
        env+=vec3(.74,.51,.293)*bright;
        if(pos.x>1.7){
          vec2 w=vec2(.83-pos.z,pos.y);
          w.x=-w.x;float shadow=max(silhouette(w,-.202,1.351),silhouette(w,.19,1.427));
          float slant=1.-smoothstep(.487,.53,abs(w.x-.21*w.y+.264));
          color*=1.-.70*sat(shadow)*slant;
          env+=vec3(.694,.391,.18)*slant;
        }
      }
    }
    if(mat==12){
      float wood=sin(q.y*201.+grain(vec2(q.x*3.,q.y*21.))*11.5);
      color*=.75+a*.35+.073*wood+.012*s;
      spec=vec3(.135,.083,.052)*nlight;
    }
    if(mat==15){
      // Perspective-correct mapping of the original painting within its print.
      vec2 w=clamp(uv,vec2(.002),vec2(.998));
      float r=w.x/(.763+.237*w.x);
      vec2 a=vec2(mix(68.,69.,w.y),mix(97.,404.,w.y));
      vec2 b=vec2(mix(209.5,208.5,w.y),mix(142.,381.,w.y));
      color=texture(plate,mix(a,b,r)/vec2(310.,500.)).rgb;
      env=vec3(1.12,1.074,.98);
    }
    if(mat==16){color*=.86+.19*a;spec+=pow(sat(dot(-n,cyan)),5.)*color*.31;}
    if(mat==18||mat==20){spec=vec3(.279,.227,.159)*power(n,key,v,78.)+vec3(.073,.056,.064)*rim;}
    if(mat==21){
      vec2 q=uv-.5;
      // The vacant clips are visible until the two owners say yes.
      if(place==2&&abs(tag-4.)<.5){
        if(proof==0)discard;
        color=texture(positive,uv).rgb;
      }else if(place==1){
        if(proof==0)discard;
        color=texture(positive,uv).rgb;
      }else{
        float k=tag+1.;
        vec2 f=q*vec2(.96,1.0);
        vec3 paper=mix(vec3(.212,.231,.286),vec3(.927,.69,.452),sat(.23+f.y+k*.062));
        vec3 ink=vec3(.118,.126,.159);
        float motif=0.;
        if(tag<.5||tag>29.){
          // Two mismatched socks on a clothesline.
          motif=.75*step(abs(f.y+.269),.009);
          for(int i=0;i<2;i++){
            vec2 z=f-vec2(float(i)*.37-.21,.1*float(i));
            float sock=max(step(abs(z.x),.099)*step(-.268,z.y)*step(z.y,.192),softShadow(z,vec2(-.093,.18),vec2(.045,.18),.074));
            if(i==1)sock*=.57+.41*step(.0,sin(z.y*64.));
            motif=max(motif,sock);
          }
        }else if(tag<1.5||tag>25.){
          for(int i=0;i<5;i++)motif=max(motif,silhouette(vec2(q.x,-q.y)*1.72,-.70+float(i)*.342,.063*sin(float(i)*4.)));
        }else if(tag<2.5||tag>4.5&&tag<5.5){
          // Cup hooks in a kitchen.
          for(int i=0;i<3;i++){
            vec2 z=f-vec2(-.31+float(i)*.31,.063*sin(float(i)*4.));
            float cup=step(abs(z.x),.094)*step(abs(z.y),.136);
            cup=max(cup,step(abs(length(z-vec2(.09,-.012))-.068),.019));
            cup=max(cup,softShadow(z,vec2(.133,-.052),vec2(.133,-.61),.015));
            motif=max(motif,cup);
          }
        }else {
          // A striped canopy and the ladder reflected in the glass.
          motif=.68*step(f.y,-.03-f.x*.23)*step(.0,sin((f.x+f.y*.39)*35.));
          vec2 ladder=vec2(f.x+.095-f.y*.29,f.y);
          motif=max(motif,max(step(abs(abs(ladder.x)-.148),.015),step(abs(ladder.x),.141)*step(.86,sin(ladder.y*44.))));
        }
        color=mix(paper,ink,sat(motif))+.05*(s-.5);
      }
      env=vec3(.985,.94,.895);
    }
    if(mat==17){env*=.86;spec=vec3(.02)*nlight;}
    if(place==2&&pos.y<.012&&n.y>.33){
      float shadow=floorContacts(pos.xz);
      vec2 seams=vec2((q.x+.42)/.83,(q.y-3.83)/.55);
      seams.x-=.5*mod(floor(.5+seams.y),2.);
      float edge=min(abs(fract(seams.y)-.5),abs(fract(seams.x)));
      float worn=grain(q*.77)*.56+.24*grain(q*4.9)+.2*a;
      float polish=pow(sat(1.-n.y*.42),3.)*.18;
      color*=.655+.379*worn+.119*a-.126*(1.-smoothstep(.0,.018,edge));
      color+=.098*vec3(1.,.773,.542)*smoothstep(.35,.84,worn);
      env+=vec3(.184,.107,.026)*smoothstep(1.54,3.4,abs(pos.x));
      spec+=vec3(.305,.206,.112)*polish;
      env*=1.-shadow;spec*=1.-shadow;
    }
    if(place==0){
      float contact=0.;
      if(pos.y<.045&&n.y>.3){
        contact=.34*spot(pos.xz-vec2(-.68,-.6),vec2(.32,.46))+.37*spot(pos.xz-vec2(.68,-.86),vec2(.31,.42))+.37*spot(pos.xz-vec2(0,-.06),vec2(.53,.48));
        contact+=.35*smoothstep(1.59,2.09,abs(pos.x));
      }
      if(abs(pos.y-.93)<.006){
        contact=max(contact,.6*spot(pos.xz-vec2(.04,-.043),vec2(.163,.127))+.43*spot(pos.xz-vec2(-.248,-.194),vec2(.118,.091)));
      }
      env*=1.-min(.68,contact);
    }
 }
#endif
 // R2.1 Evening: the player's eye should find a person before a bulb.
 // The warm key comes from high on the left of the terrace. It spills
 // onto ears and cheek, while the far cheek picks up the sky.
 if(place!=1 && piece<6){
    float soft=dot(n,normalize(vec3(-.70,.49,.51)));
    float returnLight=dot(n,normalize(vec3(.56,.46,-.70)));
    float dark=1.0-smoothstep(-.33,.37,soft);
    float bounce=smoothstep(.08,.96,returnLight);
    float faceSide=smoothstep(-.069,.059,local.x);
    float falloff=mat==2?.58:1.;
    float cut=falloff*(dark*.22+faceSide*.126);
    env*=mix(vec3(1.03,1.,.975),vec3(.65,.76,.9),cut*1.93);
    env+=vec3(.09,.082,.055)*smoothstep(.12,1.,soft)*falloff;
    spec+=bounce*rim*vec3(.107,.107,.135);
    if(mat==1||mat==3)spec+=vec3(.12,.056,.032)*pow(max(0.,soft),2.38)*rim;
    if(mat==2){env*=vec3(.956,.936,.919);spec*=.43;}
    if(mat==1){env*=mix(vec3(1.014,.983,.941),vec3(1.01,.94,.93),smoothstep(.01,.066,local.x));}
    if(mat==6){env*=1.-.24*dark;spec+=vec3(.191,.121,.073)*rim*bounce*grain(uv*vec2(150.,32.));}
 }
 vec3 lit=color*env+spec;
 if(place!=1&&piece>=6){
    float depth=smoothstep(1.1,9.,z);
    float dim=place==2?.168:.15;
    float practical=mat==14?.16:0.;
    float weight=1.-(dim*depth+practical);
    if(mat==19&&place==2)weight*=.89;
    lit*=weight;
    lit=mix(lit,vec3(.125,.155,.218),depth*.215);
 }
 float mist=1.-exp(-max(z-4.,0.)*(place==1?.012:.007));
 lit=mix(lit,vec3(.372,.392,.525),mist);
 lit=pow(max(vec3(0),lit),vec3(.99,1.023,1.026));
 ink=vec4(lit,1.);
}
