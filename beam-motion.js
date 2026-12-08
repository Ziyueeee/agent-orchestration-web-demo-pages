// Share one light rhythm between the screen edge and the island. Rotation
// stays on the compositor; JS only changes its speed during short ramps.
export function mountBeamMotion(rotors, glowTargets, view = window) {
  const doc = view.document;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const rotations = rotors.map(rotor => {
    const phase = Number(rotor.dataset.phase);
    const motion = rotor.animate([
      {transform:`rotate(${phase}deg)`}, {transform:`rotate(${phase + 360}deg)`},
    ], {duration:5200, iterations:Infinity, easing:'linear'});
    motion.pause();
    motion.currentTime = 0;
    motion.playbackRate = 0;
    return motion;
  });
  let frame;
  let rate = 0;
  let running = false;
  let lightState = null;
  let glowMotions = [];
  let generation = 0;

  function changeSpeed() {
    view.cancelAnimationFrame(frame);
    if (reduced.matches || doc.hidden) {
      rotations.forEach(motion => {motion.pause(); motion.playbackRate = 0;});
      rate = 0;
      return;
    }
    const target = running ? 1 : 0;
    if (target === rate) return;
    const from = rate;
    const start = view.performance.now();
    const duration = target ? 400 : 300;
    rotations.forEach(motion => motion.play());
    function ramp(now) {
      const t = Math.min(1, (now - start) / duration);
      const ease = t * t * (3 - 2 * t);
      rate = from + (target - from) * ease;
      rotations.forEach(motion => motion.updatePlaybackRate(rate));
      if (t < 1) frame = view.requestAnimationFrame(ramp);
      else if (!target) rotations.forEach(motion => motion.pause());
    }
    ramp(start);
  }

  function changeGlow(next, {immediate = false, remind = true} = {}) {
    const version = ++generation;
    const before = glowTargets.map(({element}) => Number(view.getComputedStyle(element).opacity));
    glowMotions.forEach(motion => motion.cancel());
    glowMotions = [];
    lightState = next;
    const quiet = next === 'waiting' || next === 'paused';
    const level = quiet ? .82 : 1;
    const startTime = doc.timeline.currentTime;
    glowTargets.forEach(({element, strength = 1}, i) => {
      element.style.opacity = String(strength * level);
      if (reduced.matches || immediate) return;
      if (next === 'waiting') {
        if (remind) {
          const arrival = element.animate([
            {opacity:before[i], offset:0},
            {opacity:strength, offset:.32},
            {opacity:strength * .22, offset:1},
          ], {duration:720, easing:'ease-in-out', fill:'forwards'});
          arrival.startTime = startTime;
          glowMotions.push(arrival);
        }
        const breath = element.animate([
          {opacity:strength * .22, offset:0, easing:'cubic-bezier(.2,.7,.3,1)'},
          {opacity:strength, offset:.10, easing:'ease-in-out'},
          {opacity:strength * .38, offset:.26, easing:'ease-out'},
          {opacity:strength * .72, offset:.38, easing:'ease-in-out'},
          {opacity:strength * .22, offset:.72, easing:'linear'},
          {opacity:strength * .22, offset:1},
        ], {duration:2400, delay:remind ? 720 : 0, iterations:Infinity, easing:'linear'});
        breath.startTime = startTime;
        glowMotions.push(breath);
      } else {
        const settle = element.animate([{opacity:before[i]}, {opacity:strength * level}],
          {duration:next === 'paused' ? 500 : 360, easing:'ease-in-out'});
        glowMotions.push(settle);
        settle.finished.then(() => {if (generation === version) settle.cancel();}, () => {});
      }
    });
  }

  reduced.addEventListener('change', () => {
    changeSpeed();
    changeGlow(lightState, {immediate:reduced.matches, remind:false});
  });
  doc.addEventListener('visibilitychange', changeSpeed);
  return {
    update({mode, needsAccountChoice, needsMessage}, visible = true) {
      const nextRunning = mode === 'auto' && visible;
      if (running !== nextRunning) {running = nextRunning; changeSpeed();}
      const next = mode === 'paused' ? needsAccountChoice || needsMessage ? 'waiting' : 'paused' : 'active';
      if (next !== lightState) changeGlow(next, {immediate:lightState === null});
    },
  };
}
