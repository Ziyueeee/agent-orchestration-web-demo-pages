import {mountIslandBackground} from './island-background.js?v=waiting-breath-1';
// Native orchestration bubbles and colors, with camera-anchored web transitions.
export function mountNaturalIsland(element, icon) {
  element.dataset.shape = 'closed';
  element.inert = true;
  element.innerHTML = `
    <div class="island-surface" aria-hidden="true"></div>
    <div class="island-content">
      <button class="island-expand" id="island-expand" type="button" aria-expanded="false" aria-controls="island-detail"></button>
      <div class="island-compact" aria-hidden="true"><span class="island-app-icon">${icon('instagram')}</span></div>
      <div class="island-detail" id="island-detail"><span class="island-heading">Agent working</span><div class="island-task-row"><span class="island-app-icon" aria-hidden="true">${icon('instagram')}</span><span class="island-title" id="island-title" role="status" aria-live="polite" aria-atomic="true"></span></div></div>
      <button class="island-control" id="island-control" type="button"><img alt=""><span class="island-badge"></span></button>
    </div>`;

  const surface = element.querySelector('.island-surface');
  const background = mountIslandBackground(surface);
  const content = element.querySelector('.island-content');
  const expand = element.querySelector('.island-expand');
  const phone = element.parentElement;
  const controlIcon = element.querySelector('.island-control img');
  const controlBadge = element.querySelector('.island-badge');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let shape = 'closed';
  let mode = null;
  let dismissed = false;
  let dismissTimer;
  let holdTimer;
  let held = false;
  let pointerStart;
  let surfaceMotion;
  let contentMotion;

  function reshape(next, instant = false) {
    if (shape === next && !instant) return;
    // Measure the currently visible surface, so interrupted transitions continue
    // from what is on screen. Content fades separately and never stretches.
    const before = surface.getBoundingClientRect();
    const oldStyle = getComputedStyle(surface);
    const [oldRadiusX, oldRadiusY = oldRadiusX] = oldStyle.borderTopLeftRadius.split(' ').map(parseFloat);
    const oldWidth = surface.offsetWidth;
    const oldHeight = surface.offsetHeight;
    surfaceMotion?.cancel();
    contentMotion?.cancel();
    const previousShape = shape;
    shape = next;
    element.dataset.shape = shape;
    background.update(shape);
    phone.dataset.islandExpanded = String(shape === 'expanded');
    expand.setAttribute('aria-expanded', String(shape === 'expanded'));
    expand.setAttribute('title', shape === 'expanded' ? 'Click to collapse' : 'Click or press and hold to expand');
    if (shape === 'closed' && element.contains(document.activeElement)) {
      document.getElementById('play').focus({preventScroll:true});
    }
    element.inert = shape === 'closed';
    if (instant || reducedMotion.matches) return;

    const after = surface.getBoundingClientRect();
    const scale = phone.getBoundingClientRect().width / phone.clientWidth;
    const sx = before.width / after.width;
    const sy = before.height / after.height;
    const dx = (before.left + before.width / 2 - after.left - after.width / 2) / scale;
    const dy = (before.top - after.top) / scale;
    const radiusX = oldRadiusX * before.width / oldWidth / scale / sx;
    const radiusY = oldRadiusY * before.height / oldHeight / scale / sy;
    surfaceMotion = surface.animate([
      {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`, borderRadius:`${radiusX}px / ${radiusY}px`},
      {transform:'translate(0,0) scale(1)', borderRadius:getComputedStyle(surface).borderTopLeftRadius},
    ], {duration:shape === 'closed' ? 450 : previousShape === 'closed' ? 500 : 600, easing:'cubic-bezier(.22,.8,.2,1)'});
    if (shape !== 'closed') {
      contentMotion = content.animate([{opacity:0},{opacity:1}], {duration:180, delay:150, fill:'backwards'});
    }
  }

  function collapseExpanded() {
    if (shape !== 'expanded') return false;
    reshape('compact');
    return true;
  }

  expand.addEventListener('click', () => {
    if (held) {held = false; return;}
    reshape(shape === 'expanded' ? 'compact' : 'expanded');
  });
  expand.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    held = false;
    pointerStart = [event.clientX,event.clientY];
    expand.setPointerCapture(event.pointerId);
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {held = true; reshape('expanded');}, 450);
  });
  expand.addEventListener('pointermove', event => {
    if (pointerStart && Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1]) > 10) clearTimeout(holdTimer);
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    expand.addEventListener(event, () => {clearTimeout(holdTimer); pointerStart = null;});
  }
  expand.addEventListener('contextmenu', event => event.preventDefault());
  document.addEventListener('pointerdown', event => {
    if (!element.contains(event.target)) collapseExpanded();
  });

  return {
    collapseExpanded,
    reset() {
      clearTimeout(dismissTimer);
      clearTimeout(holdTimer);
      held = false;
      dismissed = false;
      mode = null;
      reshape('closed', true);
    },
    update(state, status) {
      const changed = mode !== state.mode;
      mode = state.mode;
      const returning = status.action === 'release';
      expand.hidden = returning;
      if (changed) clearTimeout(holdTimer);
      element.dataset.mode = mode;
      element.dataset.tone = status.tone;
      element.dataset.animated = String(status.animated);
      background.setAnimated(status.animated);
      const nativeIcon = status.nativeIcon || {idle:'resume',auto:'pause',paused:'resume',manual:'action-required',complete:'complete'}[mode];
      const iconPath = `assets/island-${nativeIcon}.svg`;
      if (controlIcon.getAttribute('src') !== iconPath) controlIcon.setAttribute('src', iconPath);
      const badge = phone.hasAttribute('data-island-handoff') ? 'Return to Agent' : status.badge || (mode==='complete'?'Completed':'Your turn');
      if (controlBadge.textContent !== badge) controlBadge.textContent = badge;
      element.querySelector('.island-heading').textContent = status.badge || (mode === 'paused' ? 'Agent paused' : mode === 'complete' ? 'Task completed' : mode === 'manual' ? 'You are in control' : 'Agent working');
      const title = element.querySelector('#island-title');
      if (title.textContent !== status.islandLabel) title.textContent = status.islandLabel;
      expand.setAttribute('aria-label', `${status.islandLabel}, expand or collapse details`);
      if (changed) {
        clearTimeout(dismissTimer);
        dismissed = false;
        if (mode === 'complete') {
          // Only the presentation dismisses; task status remains completed.
          dismissTimer = setTimeout(() => {dismissed = true; reshape('closed');}, 2600);
        }
      }
      reshape(mode === 'idle' || dismissed ? 'closed' : shape === 'expanded' && !returning ? 'expanded' : 'compact', returning && shape === 'expanded');
      if (returning && changed) contentMotion?.cancel();
    },
  };
}
