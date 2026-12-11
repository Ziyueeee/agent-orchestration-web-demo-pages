// The toolbar dismisses locally while the island changes its own action.
export function mountIslandHandoff(viewport, dock) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motion;
  let parked = false;
  const dismissed = {opacity:0, transform:'translateY(8px) scale(.985)'};
  const shown = {opacity:1, transform:'translateY(0) scale(1)'};

  function settle(inIsland) {
    parked = inIsland;
    const previous = motion;
    motion = null;
    previous?.cancel();
    viewport.hidden = inIsland;
    viewport.inert = inIsland;
    delete viewport.dataset.handoff;
  }
  reduced.addEventListener('change', () => { if (reduced.matches) settle(parked); });

  function begin(inIsland) {
    const style = getComputedStyle(viewport);
    const from = viewport.hidden ? dismissed : {opacity:style.opacity, transform:style.transform};
    if (inIsland) {
      const face = getComputedStyle(dock.querySelector('.dock-status'));
      viewport.style.setProperty('--handoff-status-height', face.height);
      viewport.style.setProperty('--handoff-status-padding', face.padding);
      viewport.style.setProperty('--handoff-header-height', getComputedStyle(dock.querySelector('.status-content')).height);
    }
    settle(false);
    parked = inIsland;
    viewport.inert = true;
    viewport.dataset.handoff = inIsland ? 'out' : 'back';
    return from;
  }

  function animate(from, immediate = false) {
    if (immediate || reduced.matches) {
      settle(parked);
      return;
    }
    motion = viewport.animate([from, parked ? dismissed : shown], {
      duration:parked ? 180 : 260,
      delay:parked ? 0 : 40,
      easing:parked ? 'cubic-bezier(.4,0,.65,1)' : 'cubic-bezier(.22,.85,.24,1)',
      fill:'both',
    });
    const current = motion;
    motion.onfinish = () => { if (motion === current) settle(parked); };
  }
  return {begin, animate, settle};
}
