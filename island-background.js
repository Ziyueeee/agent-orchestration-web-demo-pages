// Shared with ai-button-tutorials/naturalos-island.js; native BackgroundShape.kt.
function bubbleOutline(rects) {
  const p=[], n=v=>+v.toFixed(4), point=(x,y)=>`${n(x)} ${n(y)}`;
  const h=r=>r.b-r.t, cy=r=>(r.t+r.b)/2;
  const left=r=>r.l+h(r)/2, right=r=>r.r-h(r)/2;
  const arc=(x,y,r,start,sweep)=>{
    const a=(start+sweep)*Math.PI/180;
    p.push(`A${n(r)} ${n(r)} 0 0 1 ${point(x+r*Math.cos(a),y+r*Math.sin(a))}`);
  };
  const first=rects[0],last=rects.at(-1);
  p.push(`M${point(first.l,cy(first))}`);arc(left(first),cy(first),h(first)/2,180,90);
  for(let i=0;i<rects.length-1;i++) {
    const a=rects[i],b=rects[i+1],ra=h(a)/2,rb=h(b)/2;
    const mult=Math.max(.8,Math.min(1.2,.8+((h(a)+h(b))/60-1)*2));
    const deg=50*mult,c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);
    arc(right(a),cy(a),ra,270,90-deg);
    const ex=right(a)+ra*c,ey=cy(a)-ra*s,ix=left(b)-rb*c,iy=cy(b)-rb*s,d=Math.hypot(ix-ex,iy-ey)/2.5;
    p.push(`C${point(ex+d*s,ey+d*c)} ${point(ix-d*s,iy+d*c)} ${point(ix,iy)}`);
    arc(left(b),cy(b),rb,180+deg,90-deg);
  }
  arc(right(last),cy(last),h(last)/2,270,180);
  for(let i=rects.length-2;i>=0;i--) {
    const a=rects[i+1],b=rects[i],ra=h(a)/2,rb=h(b)/2;
    const mult=Math.max(.8,Math.min(1.2,.8+((h(a)+h(b))/60-1)*2));
    const deg=50*mult,c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);
    arc(left(a),cy(a),ra,90,90-deg);
    const ex=left(a)-ra*c,ey=cy(a)+ra*s,ix=right(b)+rb*c,iy=cy(b)+rb*s,d=Math.hypot(ix-ex,iy-ey)/2.5;
    p.push(`C${point(ex-d*s,ey-d*c)} ${point(ix+d*s,iy-d*c)} ${point(ix,iy)}`);
    arc(right(b),cy(b),rb,deg,90-deg);
  }
  arc(left(first),cy(first),h(first)/2,90,90);p.push('Z');return p.join(' ');
}

export function mountIslandBackground(surface) {
  surface.innerHTML=`<svg class="island-geometry" aria-hidden="true"><defs><linearGradient id="native-island-gradient"><stop stop-color="var(--island-edge)"/><stop offset=".5" stop-color="#040404"/><stop offset="1" stop-color="var(--island-edge)"/></linearGradient></defs><path class="island-native-glow"/><path class="island-native-fill" fill="url(#native-island-gradient)"/></svg>`;
  const svg=surface.querySelector('svg'),paths=surface.querySelectorAll('path');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,shape='closed',w=20,h=20;
  let animated=false, strength=0, fromStrength=0, settleStart=0;
  function shapeStrength(time) {
    if(reduced.matches) return 0;
    const t=Math.min(1,Math.max(0,(time-settleStart)/300));
    const ease=t*t*(3-2*t);
    return fromStrength+((animated?1:0)-fromStrength)*ease;
  }
  function draw(time=0) {
    strength=shapeStrength(time);
    let d;
    if(shape==='compact') {
      const rects=[15,45,75].map((cx,i)=>{
        const breath=strength*(1-Math.cos((time/1200+i*.3)*Math.PI))/2;
        const radius=15+3*breath;
        return {l:cx-radius,r:cx+radius,t:15-radius,b:15+radius};
      });
      d=bubbleOutline(rects);
    } else {
      const r=shape==='closed'?10:36;
      d=`M${r} 0 H${w-r} Q${w} 0 ${w} ${r} V${h-r} Q${w} ${h} ${w-r} ${h} H${r} Q0 ${h} 0 ${h-r} V${r} Q0 0 ${r} 0Z`;
    }
    paths.forEach(path=>path.setAttribute('d',d));
    if(shape==='compact'&&(animated||strength>0)&&!reduced.matches&&!document.hidden) frame=requestAnimationFrame(draw);
  }
  function update(next) {
    cancelAnimationFrame(frame);shape=next;w=surface.clientWidth;h=surface.clientHeight;
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`);draw(performance.now());
  }
  reduced.addEventListener('change',()=>update(shape));
  document.addEventListener('visibilitychange',()=>update(shape));
  return {
    update,
    setAnimated(next) {
      if(next===animated) return;
      const now=performance.now();
      fromStrength=shapeStrength(now); settleStart=now; animated=next;
      update(shape);
    },
  };
}
