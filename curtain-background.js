// curtain-motion-1, based on the user-approved curtain-ui-1 material.
if (document.body.classList.contains('showcase-curtain')) {
  import('./assets/gradient/curtain.js?v=curtain-motion-1').then(({createCurtainClock,createCurtainRenderer}) => {
    const canvas=document.createElement('canvas');
    canvas.className='curtain-background';
    canvas.setAttribute('aria-hidden','true');
    let renderer=createCurtainRenderer(canvas);
    if(!renderer) return;
    const tone=document.body.dataset.curtainTone;
    const clock=createCurtainClock();
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
    const params=new URLSearchParams(location.search);
    const prefersStill=()=>reducedMotion.matches||params.get('motion')==='reduce';
    const stillTime=params.has('backgroundTime')?Number(params.get('backgroundTime')):null;
    let userPaused=params.get('motion')==='off'||stillTime!==null;
    if(Number.isFinite(stillTime)) clock.seek(stillTime,performance.now());
    let frame=0,resizeTimer,suspended=false,contextLost=false,disposed=false;
    let previousFrame=null;
    const frameSamples=[];
    const events=new AbortController();
    const toggle=document.createElement('button');
    toggle.type='button';
    toggle.className='curtain-toggle';
    toggle.innerHTML='<span class="curtain-toggle-icon" aria-hidden="true"></span><span class="curtain-toggle-label">Pause background</span>';
    document.body.prepend(canvas);
    document.body.append(toggle);

    function render(now=performance.now()) {
      renderer.draw(prefersStill()?0:clock.time(now),tone);
    }
    function resize() {
      const density=Math.min(devicePixelRatio||1,1.25);
      const fit=Math.min(1,1800/(innerWidth*density),1800/(innerHeight*density));
      renderer.resize(Math.max(1,Math.round(innerWidth*density*fit)),Math.max(1,Math.round(innerHeight*density*fit)));
      render();
    }
    function tick(now) {
      render(now);
      // Optional live frame pacing measurement; no instrumentation in normal previews.
      if(params.has('measure')) {
        if(previousFrame!==null) frameSamples.push(now-previousFrame);
        previousFrame=now;
        if(frameSamples.length===120) {
          const sorted=[...frameSamples].sort((a,b)=>a-b);
          canvas.dataset.frameStats=JSON.stringify({samples:120,meanMs:frameSamples.reduce((sum,v)=>sum+v,0)/120,p95Ms:sorted[113],maxMs:sorted[119]});
          frameSamples.length=0;
        }
      }
      frame=requestAnimationFrame(tick);
    }
    function sync() {
      if(disposed) return;
      const visible=document.body.classList.contains('presentation')&&!document.hidden&&!suspended;
      const reduced=prefersStill();
      const playing=visible&&!userPaused&&!reduced&&!contextLost;
      const now=performance.now();
      clock.setPlaying(playing,now);
      previousFrame=null;frameSamples.length=0;
      cancelAnimationFrame(frame);frame=0;
      if(!contextLost) {
        render(now);
        if(playing) frame=requestAnimationFrame(tick);
      }
      document.body.dataset.curtainMotion=contextLost?'fallback':reduced?'reduced-motion':!visible?'hidden':userPaused?'paused':'running';
      canvas.dataset.time=String(reduced?0:clock.time(now));
      toggle.hidden=contextLost;
      toggle.disabled=reduced;
      toggle.dataset.paused=String(!playing);
      toggle.setAttribute('aria-pressed',String(userPaused||reduced));
      toggle.setAttribute('aria-label',reduced?'Still background':userPaused?'Play background':'Pause background');
      toggle.title=reduced?'Reduced motion is enabled':'';
      toggle.querySelector('.curtain-toggle-label').textContent=reduced?'Still background':userPaused?'Play background':'Pause background';
    }
    toggle.addEventListener('click',()=>{userPaused=!userPaused;sync();},{signal:events.signal});
    document.addEventListener('visibilitychange',sync,{signal:events.signal});
    reducedMotion.addEventListener('change',sync,{signal:events.signal});
    const presentationObserver=new MutationObserver(sync);
    presentationObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
    addEventListener('resize',()=>{
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>{if(!disposed&&!contextLost)resize();},100);
    },{signal:events.signal});
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();contextLost=true;canvas.style.visibility='hidden';sync();
    },{signal:events.signal});
    canvas.addEventListener('webglcontextrestored',()=>{
      renderer=createCurtainRenderer(canvas);
      if(!renderer) return;
      contextLost=false;canvas.style.visibility='';resize();sync();
    },{signal:events.signal});
    addEventListener('pagehide',event=>{
      suspended=true;sync();
      if(!event.persisted) {
        disposed=true;events.abort();presentationObserver.disconnect();
        clearTimeout(resizeTimer);renderer.dispose();
      }
    },{signal:events.signal});
    addEventListener('pageshow',()=>{suspended=false;sync();},{signal:events.signal});
    resize();sync();
  }).catch(error=>console.warn('Using static curtain fallback:',error));
}
