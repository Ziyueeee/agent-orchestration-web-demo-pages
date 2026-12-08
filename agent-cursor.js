// One press per agent action; state changes cancel pending feedback.
export function mountAgentCursor(root, view = window) {
  const pebble = root.querySelector('.cursor-pebble');
  const echo = root.querySelector('.cursor-echo');
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  let timer = null, motions = [], active = false, immediate = true;
  function cancel() {
    view.clearTimeout(timer); timer = null;
    for (const motion of motions) motion.cancel();
    motions = [];
  }
  const controller = {
    update(state, point, visible = true) {
      active = visible && state.mode === 'auto' && state.step < 5;
      const paused = visible && state.mode === 'paused' && state.step < 5 && !state.needsAccountChoice;
      root.dataset.visibility = active ? 'active' : paused ? 'paused' : 'hidden';
      if (!active) cancel();
      root.classList.toggle('is-positioning', immediate || reduced.matches);
      root.style.transform = `translate(${point.x}px,${point.y}px)`;
      if (immediate) { void root.offsetWidth; root.classList.remove('is-positioning'); immediate = false; }
    },
    cueTap(delay) {
      cancel();
      if (!active || reduced.matches || view.document.hidden) return;
      timer = view.setTimeout(() => {
        timer = null;
        if (!active || reduced.matches || view.document.hidden) return;
        motions = [
          pebble.animate([
            {transform:'scale(1)',offset:0}, {transform:'scale(.72)',offset:.32},
            {transform:'scale(1.09)',offset:.67}, {transform:'scale(1)',offset:1},
          ], {duration:560,easing:'cubic-bezier(.2,.8,.2,1)'}),
          echo.animate([{opacity:.6,transform:'scale(1)'},{opacity:0,transform:'scale(3.2)'}],
            {duration:620,easing:'ease-out'}),
        ];
      }, Math.max(0,delay));
    },
    reset() { cancel(); immediate = true; },
  };
  reduced.addEventListener('change', cancel);
  view.document.addEventListener('visibilitychange', () => { if(view.document.hidden) cancel(); });
  return controller;
}
