/* Soft vertical light-curtain material. Uses the fullscreen renderer and disc
 * primitive adapted from Sijia Ma's Atomic Motion Gradient Event Card (MIT).
 * See LICENSE. Motion samples the approved curtain-ui-1 material. */
export const curtainPalettes = {
  amber: ['#FFAA47', '#FF9040', '#ED330E', '#63180A', '#100901'],
  coral: ['#FFBC89', '#FF8E70', '#E94440', '#631C2A', '#130A0C'],
  garnet: ['#F49A72', '#ED6A53', '#B52B3F', '#421329', '#13080E'],
};

const toneNames=Object.keys(curtainPalettes);
const toneValues=toneNames.map(tone=>new Float32Array(curtainPalettes[tone].flatMap(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255))));

// One slow phrase: 18s per reviewed tone, with a soft stop at each color peak.
export function sampleCurtainPalette(seconds,tone='amber',target=new Float32Array(15)) {
  const offset=Math.max(0,toneNames.indexOf(tone));
  const phrase=((seconds/18+offset)%3+3)%3;
  const index=Math.floor(phrase),fraction=phrase-index;
  const blend=(1-Math.cos(fraction*Math.PI))/2;
  const from=toneValues[index],to=toneValues[(index+1)%3];
  for(let i=0;i<target.length;i++) target[i]=from[i]+(to[i]-from[i])*blend;
  return target;
}

// The palette and all light deformation read this same active-time clock.
export function createCurtainClock() {
  let elapsed=0,anchor=null;
  const time=now=>elapsed+(anchor===null?0:Math.max(0,now-anchor)/1000);
  return {
    time,
    setPlaying(playing,now) {
      if(playing===(anchor!==null)) return;
      elapsed=time(now);
      anchor=playing?now:null;
    },
    seek(seconds,now) {
      elapsed=Math.max(0,seconds);
      if(anchor!==null) anchor=now;
    },
  };
}

export function createCurtainRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return null;
  const vertex = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fragment = `
    precision highp float;
    uniform vec2 u_res;
    uniform vec3 u_colors[5];
    uniform float u_time;
    float hash(float x){return fract(sin(x*127.1)*43758.5453);}
    float noise(float x){float i=floor(x);float f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
    float disc(vec2 p,vec2 c,float r){vec2 q=p-c;return exp(-dot(q,q)/(r*r));}
    void main(){
      vec2 p=gl_FragCoord.xy/u_res;p.y=1.-p.y;
      float a=u_time*6.2831853/36.;
      float b=u_time*6.2831853/54.;
      float c=u_time*6.2831853/24.;
      float drift=.011*sin(a)+.006*sin(b);
      float x=p.x+drift;
      float lift=(sin(c+p.x*3.1)-sin(p.x*3.1))*.014;
      p.y+=lift*smoothstep(.12,.32,p.y)*(1.-smoothstep(.58,.75,p.y));
      float broad=(noise(x*5.3+1.7)-.5)*.09 + sin(x*11.4+1.3)*.023;
      float fibres=pow(noise(p.x*93.+7.+.45*sin(a)),3.2)*.68 + pow(noise(p.x*157.+31.+.32*sin(b)),4.)*.32;
      float start=.15+noise(x*39.+2.)*.15;
      float streak=smoothstep(start,start+.16,p.y)*(1.-smoothstep(.50,.66,p.y));
      float horizon=.505+broad+(noise(x*21.+4.)-.5)*.037-fibres*.026+.014*sin(b);
      vec3 color=mix(u_colors[0],u_colors[1],smoothstep(.10,.32,p.y));
      color=mix(color,u_colors[2],smoothstep(.24,.43,p.y));
      color=mix(color,u_colors[3],smoothstep(horizon-.085,horizon+.025,p.y));
      color=mix(color,u_colors[4],smoothstep(horizon-.015,horizon+.11,p.y));
      color=mix(color,color*.55,fibres*streak*(.28+.045*sin(a)));
      color=mix(color,u_colors[0],disc(p,vec2(.5,.14),.37)*.035);
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
      gl_FragColor=vec4(clamp(color+grain*.0025,0.,1.),1.);
    }`;
  const shaders=[];
  function compile(type,source) {
    const shader=gl.createShader(type);
    shaders.push(shader);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'a');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const resolution=gl.getUniformLocation(program,'u_res');
  const colors=gl.getUniformLocation(program,'u_colors[0]');
  const time=gl.getUniformLocation(program,'u_time');
  const palette=new Float32Array(15);
  return {
    resize(width,height) {
      if(canvas.width!==width) canvas.width=width;
      if(canvas.height!==height) canvas.height=height;
      gl.viewport(0,0,width,height);
      gl.uniform2f(resolution,width,height);
    },
    draw(seconds=0,tone='amber') {
      gl.uniform3fv(colors,sampleCurtainPalette(seconds,tone,palette));
      // 1080s is the shared period of the 24/36/54s waves and color cycle.
      gl.uniform1f(time,seconds%1080);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose() {
      gl.deleteBuffer(buffer);gl.deleteProgram(program);
      shaders.forEach(shader=>gl.deleteShader(shader));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
