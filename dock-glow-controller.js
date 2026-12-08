// A rapid resume cancels the previous fade cleanup; hidden pages stop at once.
export function createDockGlowController({live,pause,still,stop,after=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id)}) {
  let phase='off',timer=null,disposed=false,generation=0;
  function clear() {generation++; if(timer!==null)cancel(timer); timer=null;}
  function end() {clear(); if(phase!=='off')stop(); phase='off';}
  return {
    update({mode,placement,shown,visible,reduced=false,contrast=false}) {
      if(disposed)return;
      const enabled=mode==='auto'&&placement!=='bottom'&&shown&&visible&&!contrast;
      if(enabled&&!reduced) {
        clear(); if(phase!=='live')live(); phase='live'; return;
      }
      if(enabled&&reduced) {
        clear(); if(phase==='live'||phase==='fading')stop();
        if(phase!=='still')still(); phase='still'; return;
      }
      if(!visible||!shown||contrast||reduced||phase==='still') {end(); return;}
      if(phase==='live') {
        pause(); phase='fading';
        const current=++generation;
        timer=after(()=>{if(current===generation&&phase==='fading')end();},420);
      }
    },
    destroy() {end(); disposed=true;},
  };
}
