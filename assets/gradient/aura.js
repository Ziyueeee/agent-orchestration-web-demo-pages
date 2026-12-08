/* Adapted from Sijia Ma's Atomic Motion Gradient Event Card, MIT; see LICENSE.
 * disc/ramp/paint primitives, source commit 3dcbbc5b3a456abc3d482f5faad95835ca731aea.
 * This study renders once per palette. No motion, grain, or running render loop. */
window.BackgroundPalettes = [
 {id:'A',name:'雾蓝 · 丁香',use:'推荐给 01 短按',mood:'Monet / O’Keeffe',field:['#B7C8E5','#C5D2EB','#D0DEEE','#DCE7F0','#E7EFF4','#F0F5F7','#F8FAFC'],accents:['#A9B1DB','#9DC5E0','#D6C9E3','#D6E4F1']},
 {id:'B',name:'杏桃 · 云粉',use:'推荐给 02 长按',mood:'Hilma / Frankenthaler',field:['#E8C4B5','#EDCFBF','#F1DACD','#F4E2D6','#F7E9E0','#FAF0E8','#FCF7F2'],accents:['#EDB8AC','#F0CCAC','#DABAD0','#F5DECA']},
 {id:'C',name:'鼠尾草 · 冰蓝',use:'推荐给 03 双击',mood:'Monet / O’Keeffe',field:['#B9D5CF','#C4DFD7','#D0E6DC','#DCEEE4','#E6F2EB','#F0F7F3','#F8FAF6'],accents:['#A8CDBE','#B3D5E4','#D1DBB3','#D5E8E1']},
 {id:'D',name:'浅紫 · 雾粉',use:'轻微偏紫，柔和冷暖',mood:'Monet / Frankenthaler',field:['#C6B8DB','#D0C4E2','#DBD3E9','#E5DDEE','#EDE6F2','#F4EFF7','#FAF7FC'],accents:['#B5A3D0','#D4B1C7','#BBC9E3','#E2D3EA']},
 {id:'E',name:'浅沙 · 灰蓝',use:'低饱和，偏中性',mood:'O’Keeffe / Hilma',field:['#D9D1BF','#E0DACA','#E7E3D6','#EEEBDC','#F2F0E6','#F7F5EF','#FCFAF6'],accents:['#D2BFA2','#B2C9D6','#E5D4C3','#D8E0D8']},
 {id:'F',name:'雾青 · 鸢尾',use:'轻微偏冷，安静清透',mood:'O’Keeffe / Monet',field:['#B4CDD9','#C1D8E2','#CEE2E9','#DCEBF0','#E7F1F5','#F0F6F8','#F7FBFC'],accents:['#9BC9D4','#BCB9DD','#B0D7CD','#CDDDED']}
];
// Shared gray-white foundation; scene colors now appear only as faint edge light.
window.BackgroundNeutralRamp=['#E5E8EB','#E8EBED','#ECEEF0','#EFF2F4','#F3F6F8','#F6F9FB','#FAFCFD'];
window.createPaletteRenderer = () => {
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const vert='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const frag=`precision highp float;uniform vec2 u_res;uniform vec3 u_ramp[7];uniform vec3 u_accent[4];
 float disc(vec2 p,vec2 c,float r){vec2 q=p-c;return exp(-dot(q,q)/(r*r));}
 vec3 ramp(float h){h=pow(clamp(h,0.,1.),.78)*6.;vec3 c=u_ramp[0];
 c=mix(c,u_ramp[1],clamp(h,0.,1.));c=mix(c,u_ramp[2],clamp(h-1.,0.,1.));
 c=mix(c,u_ramp[3],clamp(h-2.,0.,1.));c=mix(c,u_ramp[4],clamp(h-3.,0.,1.));
 c=mix(c,u_ramp[5],clamp(h-4.,0.,1.));return mix(c,u_ramp[6],clamp(h-5.,0.,1.));}
 void paint(inout vec3 col,float body,float halo,vec3 haloColor,vec3 coreColor,float strength){
 col=mix(col,haloColor,smoothstep(.02,.7,halo)*.55*strength);
 vec3 c=mix(haloColor,coreColor,smoothstep(.15,.95,body));col=mix(col,c,smoothstep(.03,.6,body)*.95*strength);}
 void paintDisc(inout vec3 col,vec2 p,vec2 c,float r,vec3 halo,vec3 core,float strength){paint(col,disc(p,c,r),disc(p,c,r*2.2),halo,core,strength);}
 void main(){vec2 p=gl_FragCoord.xy/u_res;p.y=1.-p.y;p.x=(p.x-.5)*.75+.5;
 vec3 col=ramp(p.y);
 paintDisc(col,p,vec2(.02,.12),.30,u_ramp[1],u_accent[0],.28);
 paintDisc(col,p,vec2(.99,.30),.28,u_ramp[2],u_accent[1],.27);
 paintDisc(col,p,vec2(.03,.83),.27,u_ramp[4],u_accent[2],.14);
 paintDisc(col,p,vec2(.95,1.06),.30,u_ramp[5],u_accent[3],.10);
 col=mix(col,ramp(p.y),disc(p,vec2(.50,.55),.34)*.45);
 gl_FragColor=vec4(col,1.);}`;
 const shaders=[];function compile(type,src){const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vert));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const rgb=colors=>colors.flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
 return {render(palette,width=900,height=1200){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform2f(gl.getUniformLocation(program,'u_res'),width,height);gl.uniform3fv(gl.getUniformLocation(program,'u_ramp[0]'),rgb(BackgroundNeutralRamp));gl.uniform3fv(gl.getUniformLocation(program,'u_accent[0]'),rgb(palette.accents));gl.drawArrays(gl.TRIANGLES,0,3);return canvas.toDataURL('image/png');},dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));gl.getExtension('WEBGL_lose_context')?.loseContext();}};
};
