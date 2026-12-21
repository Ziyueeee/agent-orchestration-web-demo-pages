// The toolbar keeps its bottom anchor. Only the dark surface scales; text and
// options move independently, so they stay crisp throughout the expansion.
export function mountAccountChoice(root, getScale) {
  const surface = root.querySelector('.dock-status-surface');
  const header = root.querySelector('.status-content');
  const panel = root.querySelector('.account-choice');
  const toggle = root.querySelector('.status-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let open = false;
  let motions = [];
  let generation = 0;

  function update(next, {immediate = false} = {}) {
    if (next === open && !immediate) return;
    const version = ++generation;
    const scale = getScale() || 1;
    const beforeSurface = surface.getBoundingClientRect();
    const beforeHeader = header.getBoundingClientRect();
    const beforePanel = panel.getBoundingClientRect();
    const panelOpacity = panel.hidden ? 0 : Number(getComputedStyle(panel).opacity);
    for (const motion of motions) motion.cancel();
    motions = [];
    const wasOpen = open;
    open = next;
    root.classList.toggle('is-choosing', Boolean(open));
    root.classList.toggle('is-message-prompt', open === 'message');
    // Keep outgoing content intact throughout its collapse animation.
    if(open) {
      panel.dataset.kind = open;
      panel.querySelector('#account-question').textContent = open === 'message' ? 'What content do you want to send?' : 'Which account would you like to follow?';
      panel.querySelector('#account-options').hidden = open === 'message';
    }
    // Move focus out before closing the non-modal dialog; no focus trap keeps
    // Take Control and Add Info available while a choice is pending.
    if (!open && panel.contains(document.activeElement)) {
      const target = toggle.disabled ? root.querySelector('.drag-handle') : toggle;
      target.focus({preventScroll:true});
    }
    panel.inert = !open;
    panel.setAttribute('aria-hidden', String(!open));
    const settle = () => {
      if (generation !== version) return;
      panel.hidden = !open;
      for (const motion of motions) motion.cancel();
      motions = [];
    };
    if (immediate || reduced.matches || !beforeSurface.height) {
      settle();
      return;
    }
    panel.hidden = false;
    const afterSurface = surface.getBoundingClientRect();
    const afterHeader = header.getBoundingClientRect();
    const afterPanel = panel.getBoundingClientRect();
    const sy = beforeSurface.height / afterSurface.height;
    const dy = (beforeHeader.top + beforeHeader.height / 2 - afterHeader.top - afterHeader.height / 2) / scale;
    const returning = root.closest('.dock')?.hasAttribute('data-attention-return');
    const timing = {duration:open ? (returning ? 270 : 320) : 230, delay:open ? (returning ? 80 : 0) : 90, easing:'cubic-bezier(.22,.8,.22,1)', fill:'both'};
    motions.push(surface.animate([
      {transform:`scaleY(${sy})`, borderTopLeftRadius:`20px ${20 / sy}px`, borderTopRightRadius:`20px ${20 / sy}px`},
      {transform:'scaleY(1)', borderTopLeftRadius:'20px 20px', borderTopRightRadius:'20px 20px'},
    ], timing));
    motions.push(header.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}], timing));
    if (open) {
      const fromY = panelOpacity > 0 ? (beforePanel.top - afterPanel.top) / scale : 12;
      motions.push(panel.animate([{opacity:panelOpacity, transform:`translateY(${fromY}px)`},{opacity:1, transform:'translateY(0)'}],
        {duration:returning ? 220 : 200, delay:panelOpacity > 0 ? 0 : returning ? 140 : 100, easing:'cubic-bezier(.22,.8,.22,1)', fill:'both'}));
    } else if (wasOpen || panelOpacity > 0) {
      const fromY = (beforePanel.top - afterPanel.top) / scale;
      motions.push(panel.animate([{opacity:panelOpacity, transform:`translateY(${fromY}px)`},{opacity:0, transform:`translateY(${fromY + 6}px)`}],
        {duration:80, easing:'ease-out', fill:'both'}));
    }
    // A newer state invalidates every old completion callback.
    motions[0].finished.then(settle, () => {});
  }
  reduced.addEventListener('change', () => {if (reduced.matches) update(open, {immediate:true});});
  return {update, focus() {if (open) (open === 'message' ? document.getElementById('take-control') : panel.querySelector('button'))?.focus({preventScroll:true});}};
}
