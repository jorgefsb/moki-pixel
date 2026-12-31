#version 300 es
precision highp float;
precision highp int;
in vec2 coord;
out vec4 ink;
uniform sampler2D viewFrame,depthFrame;
uniform vec2 pixels;
uniform float subject,iris;
uniform int locationID,stepCount;
float sat(float f){return clamp(f,0.,1.);}
float distanceTo(vec2 p){
 float d=texture(depthFrame,p).r;
 return .025*140./(140.-d*(140.-.025));
}
float grain(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.133,.11));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float light(vec3 c){return dot(c,vec3(.26,.62,.12));}
vec3 unsharp(vec3 c,vec2 p){
 vec2 o=max(1./pixels,vec2(.00036));
 return c*1.18-.045*(texture(viewFrame,p+vec2(o.x,0.)).rgb+texture(viewFrame,p+vec2(0.,o.y)).rgb+texture(viewFrame,p-vec2(o.x,0.)).rgb+texture(viewFrame,p-vec2(0.,o.y)).rgb);
}
void main(){
 vec2 q=coord;
 float z=distanceTo(q);
 vec3 start=texture(viewFrame,q).rgb;
 // Suppress crawling subpixel fibres against the distant background.
 vec2 dx=vec2(1./pixels.x,0.), dy=vec2(0.,1./pixels.y);
 vec3 left=textureLod(viewFrame,q-dx,0.).rgb;
 vec3 right=textureLod(viewFrame,q+dx,0.).rgb;
 vec3 top=textureLod(viewFrame,q+dy,0.).rgb;
 vec3 btm=textureLod(viewFrame,q-dy,0.).rgb;
 vec3 avg=.25*(left+right+top+btm);
 float edgeWeight=smoothstep(.037,.178,abs(light(start)-light(avg)));
 vec3 original=mix(start,avg,mix(-.023,.41,edgeWeight));
 float coc=abs((z-subject)/max(.15,z));
 float px=min(.021*iris,.017*iris*coc);
 float levelMip=max(0.,log2(max(1.,px*pixels.y*.52)));
 float count=1.;
 float focus=0.;
 vec3 g=vec3(0.);
 vec3 col=pow(textureLod(viewFrame,q,levelMip).rgb,vec3(2.));
 vec2 spin=vec2(1.,0.);
 mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 // Disc of confusion follows geometric depth, with occlusion rejection.
 float contrast=.0;
 vec2 metric=vec2(pixels.y/pixels.x,1.);
 for(int i=0;i<7;i++) {
    if(i>=stepCount)break;
    spin=rot*spin;
    float level=(float(i)+.5)/float(stepCount);
    vec2 n=spin*sqrt(level)*metric;
    vec2 p=q+n*max(px,.00135);
    float f=distanceTo(p);
    vec3 rgb=textureLod(viewFrame,p,levelMip).rgb;
    float hit=max(.08,smoothstep(-.044*subject,.0,f-subject));
    if(z<subject) hit=mix(1.,hit,smoothstep(.04,.42,z/subject));
    float lum=light(rgb);
    float bonus=1.+smoothstep(.59,.96,lum)*1.85;
    col+=rgb*rgb*bonus*hit;
    count+=bonus*hit;
    if(i<3){
      vec3 glow=textureLod(viewFrame,q+n*.0186,2.45).rgb;
      g+=glow*smoothstep(.68,.96,light(glow))*(1.-.63*level);
    }
    if(i<4){
     float d=distanceTo(q+n*.0178);
     contrast+=smoothstep(.003,.031,(z-d)/subject)*(1.-smoothstep(.05,.24,(z-d)/subject));
    }
 }
 float blur=smoothstep(.00055,.0035,px);
 vec3 c=mix(original,sqrt(max(vec3(0),col/count)),blur);
 c*=1.-contrast*.037*(1.-blur);
 c+=g*.095;
 vec3 cool=vec3(.55,.81,1.32);
 float highs=smoothstep(.29,.91,light(c));
 c=c*(.88+.148*smoothstep(.06,.66,light(c)))+mix(cool*vec3(.0105,.013,.018),vec3(.056,.029,.008),highs);
 c=mix(c,vec3(light(c)),locationID==1?.046:.056);
 float vignette=smoothstep(.15,.79,length((q-.5)*vec2(1.04,.93)));
 c*=1.-vignette*.306;
 c+=.0125*(grain(gl_FragCoord.xy)-.5);
 ink=vec4(c,1.);
}
