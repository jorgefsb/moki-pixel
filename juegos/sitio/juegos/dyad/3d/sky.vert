#version 300 es
precision highp float;
out vec2 coord;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);coord=p;gl_Position=vec4(p*2.-1.,.99999,1.);}
