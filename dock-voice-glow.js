import {createDockGlowController} from './dock-glow-controller.js?v=dock-glow-motion-4';

const host=document.getElementById('dock-voice-glow');
const phone=document.getElementById('phone-screen');
const dock=document.getElementById('dock');
const toolbar=document.getElementById('dock-toolbar');
if(host&&phone&&dock&&toolbar) {
  Promise.all([
    import('./assets/voice-glow/dock-live.js?v=dock-glow-motion-4'),
    fetch('assets/voice-glow/dock-static.html?v=dock-glow-motion-4').then(r=>{
      if(!r.ok)throw new Error('VoiceBeam material unavailable'); return r.text();
    }),
  ]).then(([{mountDockVoice},poster])=>{
    let renderer=null;
    const reduced=matchMedia('(prefers-reduced-motion:reduce)');
    const contrast=matchMedia('(prefers-contrast:more),(prefers-reduced-transparency:reduce)');
    const forceStill=new URLSearchParams(location.search).get('motion')==='reduce';
    const controller=createDockGlowController({
      live(){
        if(!renderer) {host.replaceChildren(); renderer=mountDockVoice(host);}
        renderer.play(); host.dataset.glowState='live';
      },
      pause(){renderer?.pause(); host.dataset.glowState='fading';},
      still(){host.innerHTML=poster; host.dataset.glowState='still';},
      stop(){renderer?.destroy(); renderer=null; host.replaceChildren(); host.dataset.glowState='off';},
    });
    const sync=()=>controller.update({
      mode:phone.dataset.mode,placement:dock.dataset.placement,
      shown:!dock.hidden&&!toolbar.hidden,
      visible:!document.hidden,reduced:reduced.matches||forceStill,contrast:contrast.matches,
    });
    const observer=new MutationObserver(sync);
    observer.observe(phone,{attributes:true,attributeFilter:['data-mode']});
    observer.observe(dock,{attributes:true,attributeFilter:['data-placement','hidden']});
    observer.observe(toolbar,{attributes:true,attributeFilter:['hidden']});
    reduced.addEventListener('change',sync); contrast.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>controller.update({visible:false}));
    window.addEventListener('pageshow',sync);
    host.dataset.ready='true'; host.dataset.glowEngine='voice-glow'; sync();
  }).catch(error=>console.warn('Toolbar glow could not load:',error));
}
