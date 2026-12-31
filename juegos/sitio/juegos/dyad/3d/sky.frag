#version 300 es
precision highp float;
in vec2 coord;
out vec4 ink;
uniform vec3 eye,rt,up,fw;
uniform vec4 projection;
uniform int place;
float hsh(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float wave(vec2 p){vec2 s=floor(p),v=fract(p);v=v*v*(3.-2.*v);return mix(mix(hsh(s),hsh(s+vec2(1,0)),v.x),mix(hsh(s+vec2(0,1)),hsh(s+1.),v.x),v.y);}
void main(){
 vec2 s=(coord*2.-1.-projection.zw)/projection.xy;
 vec3 d=normalize(fw+rt*s.x+up*s.y);
 vec2 q=vec2(d.x*.89+d.z*.33,d.y);
 float a=wave(q*vec2(3.4,18.5))*.55+wave(q*vec2(7.9,33.3))*.28+wave(q*vec2(19.,54.))*.17;
 vec3 edge=place==1?vec3(1.,.88,.71):vec3(.98,.565,.383);
 vec3 top=place==1?vec3(.41,.67,.78):vec3(.062,.104,.204);
 vec3 c=mix(edge,mix(top,vec3(.39,.46,.67),.54),smoothstep(-.04,.178,d.y+0.086*(a-.53)));
 c=mix(c,top,smoothstep(.04,.52,d.y));
 c+=vec3(1.,.56,.4)*max(0.,a-.4)*.325*(1.-smoothstep(.06,.4,d.y));
 float hills=wave(q*vec2(9.,0.))*.045+wave(q*vec2(40.,0.))*.011;
 c=mix(vec3(.135,.162,.231),c,smoothstep(hills-.002,hills+.002,d.y));
 ink=vec4(c,1.);
}
