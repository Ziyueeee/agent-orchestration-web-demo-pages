// The lower controls slide outside the screen, leaving the status strip visible.
// Free drops center horizontally at their new height; downward bottom drops dock.
export function dockDropPosition(position, origin, {bottom, snapAt, top}, cancelled = false) {
  if (cancelled || position.y < top) return {...origin};
  if (origin.y === bottom) {
    if (position.y > bottom - 48) return {...origin};
    return {x:0, y:Math.min(0,position.y)};
  }
  if (position.y >= snapAt && position.y > origin.y + 8) return {x:0,y:bottom};
  return {x:0, y:position.y};
}

// Horizontal motion stays 1:1 with the pointer, including beyond the screen.
// Keep vertical resistance at the top and the existing bottom docking limit.
export function dockDragPosition(position, {top, bottom, resistBottom = false}) {
  const rubber = (distance, room) => room * (1 - Math.exp(-distance / room));
  let y = position.y < top ? top - rubber(top-position.y,8) : Math.min(bottom,position.y);
  // Keep the last 14px for release, even if the pointer moves past the screen.
  const catchFrom = bottom - 32;
  if (resistBottom && position.y > catchFrom) y = catchFrom + rubber(position.y - catchFrom, 18);
  return {x:position.x,y};
}

// Either the pointer or the center of the bar can reach the edge first,
// depending on where the bar was grabbed.
export function sideDockRelease({pointerX, anchorX, width, dx, direction, bottomZone}) {
  const sign = Math.sign(dx);
  if (Math.abs(dx) < 28) return null;
  const distanceToEdge = x => sign < 0 ? x : width - x;
  if (distanceToEdge(pointerX) > 48 && distanceToEdge(anchorX) > 56) return null;
  if (bottomZone && direction === 'down') return null;
  return sign < 0 ? 'left' : 'right';
}

export function mountControlDock(dock, handle, screen, getScale, {onPlacementChange = () => {}, onDismissKeyboard} = {}) {
  let position = {x:0,y:0};
  let drag = null;
  let moveFrame = null;
  let placement = 'floating';
  let keyboard = null;
  const folded = () => placement === 'left' || placement === 'right';
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const edgeX = side => (side === 'left' ? -1 : 1) * (screen.clientWidth / 2 - 8);
  const foldAt = x => clamp(1 - (Math.abs(edgeX('right')) - Math.abs(x)) / 85, 0, 1);
  const defaultLabel = handle.getAttribute('aria-label');
  dock.dataset.placement = placement;
  const status = dock.querySelector('.dock-status');
  const sideContent = dock.querySelector('.side-dock-content');
  const toolbar = dock.querySelector('.dock-toolbar');
  const regions = [dock.querySelector('.status-content'), toolbar, dock.querySelector('.account-choice')];
  new ResizeObserver(() => {
    dock.style.setProperty('--side-width', `${sideContent.offsetWidth}px`);
  }).observe(sideContent);

  function geometry() {
    const inset = parseFloat(getComputedStyle(dock).bottom);
    const lowerHeight = dock.offsetHeight - status.offsetHeight;
    const baseTop = screen.clientHeight - inset - dock.offsetHeight;
    const lift = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1.03;
    const top = 54 + dock.offsetHeight * (lift-1)/2 - baseTop;
    return {bottom:inset + lowerHeight, snapAt:inset - 12, top};
  }
  const bottom = () => geometry().bottom;
  function sideMaxY() {
    return bottom() - (keyboard ? keyboard.offsetHeight + 12 : 35);
  }
  function paint(fold = folded() ? 1 : 0) {
    dock.style.translate = `${position.x}px ${position.y}px`;
    dock.style.setProperty('--side-fold', String(fold));
    const travelling = dock.hasAttribute('data-keyboard-trip');
    if (travelling) dock.style.setProperty('--keyboard-dock-y', position.y + 'px');
    toolbar.inert = !!drag || placement !== 'floating';
    regions[0].inert = !!drag || (folded() && !travelling);
  }

  function settle(next, target, anchored = false, keyboardTrip = false) {
    const wasSide = folded();
    const beforeHeight = dock.offsetHeight;
    const changed = next !== placement;
    const displayed = getComputedStyle(dock).translate.split(/\s+/).map(parseFloat);
    if (!keyboardTrip) delete dock.dataset.keyboardTrip;
    placement = next;
    dock.dataset.placement = next;
    if (folded()) {
      dock.dataset.side = next;
      dock.dataset.peekSide = next;
    }
    else delete dock.dataset.side;
    if (changed) onPlacementChange(next);
    // The question panel grows upward. Keep the grip at its screen height
    // across that layout change, including the first frame of the transition.
    const delta = dock.offsetHeight - beforeHeight;
    if (delta && (wasSide || folded())) {
      dock.style.transition = 'none';
      dock.style.translate = `${displayed[0] || 0}px ${(displayed[1] || 0) + delta}px`;
      void dock.offsetWidth;
      dock.style.removeProperty('transition');
      if (!anchored) target = {...target, y:target.y + delta};
    }
    position = target;
    if (next !== 'bottom') {
      const {top, snapAt} = geometry();
      position.y = clamp(position.y, top, folded() ? sideMaxY() : snapAt);
    }
    handle.setAttribute('aria-label', keyboard ? 'Hide keyboard' : folded() ? 'Open control bar' : defaultLabel);
    handle.setAttribute('aria-expanded', String(next === 'floating'));
    if (next === 'bottom' && dock.hasAttribute('data-bottom-snap')) {
      const distance = Math.hypot(position.x - (displayed[0] || 0), position.y - (displayed[1] || 0));
      dock.style.setProperty('--bottom-arrival', Math.min(270, Math.round(140 + distance * .65)) + 'ms');
    }
    dock.dataset.release = next === 'floating' ? 'return' : 'snap';
    paint();
  }

  function dockToSide(side) {
    finish(true);
    settle(side, {x:edgeX(side), y:position.y});
  }

  function reveal() {
    finish(true);
    settle('floating', {x:0, y:placement === 'bottom' ? 0 : position.y});
  }
  function lock(value) {
    dock.classList.toggle('is-dragging', value);
    if (value && regions.some(region => region.contains(document.activeElement))) handle.focus({preventScroll:true});
    for (const region of regions) region.inert = value;
    if (!value) regions[2].inert = regions[2].getAttribute('aria-hidden') === 'true';
  }
  function move() {
    moveFrame = null;
    if (!drag) return;
    const {scale, bounds, visible, visibleFold, latestX, latestY, x, y} = drag;
    const raw = {x:visible.x+(latestX-x)/scale, y:visible.y+(latestY-y)/scale};
    const dx = raw.x - visible.x;
    const towardCenter = dx * (placement === 'left' ? 1 : -1);
    drag.destination = raw;
    if (folded() && (keyboard || towardCenter <= 0)) {
      position = {x:visible.x, y:clamp(raw.y, bounds.top, sideMaxY())};
      paint(visibleFold);
      return;
    }
    position = dockDragPosition(raw,bounds);
    // Leave some of the narrowing grip in view even if the finger goes past the glass.
    const limit = Math.abs(edgeX('right')) + 5;
    position.x = clamp(position.x, -limit, limit);
    if (!folded() && position.x !== 0) dock.dataset.peekSide = position.x < 0 ? 'left' : 'right';
    // A second grab may interrupt a snap before the grip has fully folded.
    const carry = (visibleFold - foldAt(visible.x)) * (1 - clamp(Math.abs(dx) / 85, 0, 1));
    paint(clamp(foldAt(position.x) + carry, 0, 1));
  }
  function finish(cancelled = false) {
    if (!drag) return;
    cancelAnimationFrame(moveFrame);
    move();
    const {origin, pointerId, destination, bounds, x, y, latestX, latestY, scale, direction} = drag;
    const dx = (latestX-x)/scale, dy = (latestY-y)/scale;
    const viewport = screen.getBoundingClientRect();
    const side = sideDockRelease({
      pointerX:(latestX-viewport.left)/scale,
      anchorX:screen.clientWidth/2 + destination.x, width:screen.clientWidth,
      dx, direction, bottomZone:destination.y >= bounds.snapAt,
    });
    const fromSide = folded();
    const tapped = drag.maxDistance < 6 && Math.hypot(dx,dy) < 6;
    void getComputedStyle(dock).translate;
    drag = null;
    lock(false);
    if (cancelled || (!fromSide && destination.y < bounds.top)) {
      settle(placement, origin);
    } else if (placement === 'bottom' && tapped && dock.hasAttribute('data-bottom-snap')) {
      reveal();
    } else if (fromSide && (tapped || (placement === 'left' ? dx : -dx) >= 28)) {
      if (keyboard) onDismissKeyboard();
      else settle('floating', {x:0, y:position.y});
    } else if (fromSide) {
      settle(placement, {x:edgeX(placement), y:position.y});
    } else if (side) {
      handle.focus({preventScroll:true});
      settle(side, {x:edgeX(side), y:position.y});
    } else {
      const target = dockDropPosition(destination,origin,bounds);
      settle(target.y === bounds.bottom ? 'bottom' : 'floating', target);
    }
    if (dock.hasPointerCapture(pointerId)) dock.releasePointerCapture(pointerId);
  }
  dock.addEventListener('pointerdown', event => {
    if (handle.disabled || event.button !== 0 || drag) return;
    const control = event.target.closest('button,input,textarea,a');
    if (control && control !== handle) return;
    event.preventDefault();
    // Translation is independent of the lift scale, including during rebound.
    // Reading the transform lets another drag interrupt it without a jump.
    const style = getComputedStyle(dock);
    const translation = style.translate.split(/\s+/).map(parseFloat);
    const visibleFold = parseFloat(style.getPropertyValue('--side-fold')) || 0;
    const logicalScale = getScale();
    const bounds = geometry();
    bounds.resistBottom = dock.hasAttribute('data-bottom-snap') && placement === 'floating' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visible = {x:translation[0] || 0,y:translation[1] || 0};
    delete dock.dataset.keyboardTrip;
    drag = {direction:null,sampleX:event.clientX,sampleY:event.clientY,maxDistance:0,pointerId:event.pointerId, x:event.clientX, y:event.clientY,
      latestX:event.clientX, latestY:event.clientY, origin:{...position},
      visible, visibleFold, destination:visible, bounds, scale:logicalScale};
    position = visible;
    lock(true);
    // Freeze the current release animation before following the new pointer.
    paint(visibleFold);
    dock.setPointerCapture(event.pointerId);
  });
  function sample(event) {
    const dx = event.clientX - drag.sampleX, dy = event.clientY - drag.sampleY;
    // Use a deliberate movement segment to decide whether a lower corner
    // should snap sideways or down. Small corrections at release don't count.
    if (Math.hypot(dx,dy) >= 22 * drag.scale) {
      if (dy > Math.abs(dx) * 1.25) drag.direction = 'down';
      else if (Math.abs(dx) > Math.abs(dy)) drag.direction = 'across';
      drag.sampleX = event.clientX;
      drag.sampleY = event.clientY;
    }
    drag.maxDistance = Math.max(drag.maxDistance, Math.hypot(event.clientX-drag.x,event.clientY-drag.y)/drag.scale);
  }
  dock.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    sample(event);
    drag.latestX = event.clientX; drag.latestY = event.clientY;
    if (moveFrame === null) moveFrame = requestAnimationFrame(move);
  });
  dock.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.pointerId) return;
    sample(event);
    drag.latestX = event.clientX; drag.latestY = event.clientY;
    finish();
  });
  // The grip already handles taps on pointerup. On touch screens, suppress
  // the follow-up click so it can't hit a button exposed by opening the bar.
  dock.addEventListener('touchend', event => {
    const control = event.target.closest('button,input,textarea,a');
    if (!control || control === handle) event.preventDefault();
  }, {passive:false});
  dock.addEventListener('pointercancel', () => finish(true));
  dock.addEventListener('lostpointercapture', () => finish(true));
  window.addEventListener('blur', () => finish(true));
  window.addEventListener('resize', () => finish(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) {event.preventDefault(); finish(true);}
  });
  // The grip remains usable with a keyboard; pointer clicks only pick it up.
  handle.addEventListener('click', event => {
    if (event.detail !== 0 || drag) return;
    if (keyboard) { onDismissKeyboard(); return; }
    if (placement === 'floating') settle('bottom', {x:0,y:bottom()});
    else reveal();
  });
  handle.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || handle.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    if (keyboard) return;
    const side = event.key === 'ArrowLeft' ? 'left' : 'right';
    if (folded() && side !== placement) reveal();
    else dockToSide(side);
  });
  return {
    setKeyboard(panel, tuckOnClose) {
      if (panel === keyboard) return;
      finish(true);
      const useTrip = dock.hasAttribute('data-bottom-snap') && tuckOnClose &&
        (panel || keyboard)?.dataset.editor === 'message' &&
        (panel ? !folded() : placement === 'right');
      if (useTrip) {
        if (!dock.hasAttribute('data-keyboard-trip')) {
          const [, y = 0] = getComputedStyle(dock).translate.split(/\s+/).map(parseFloat);
          dock.style.setProperty('--keyboard-dock-y', (y || 0) + 'px');
          dock.style.setProperty('--keyboard-edge-x', edgeX('right') + 'px');
        }
        dock.dataset.keyboardTrip = panel ? 'opening' : 'closing';
        // Commit the current position before the keyboard and fold start their own tracks.
        void dock.offsetWidth;
      }
      keyboard = panel;
      if (panel) settle('right', {x:edgeX('right'), y:bottom()}, true, useTrip);
      else if (tuckOnClose) settle('bottom', {x:0, y:bottom()}, true, useTrip);
      else settle('floating', {x:0, y:0}, true);
    },
    cancelDrag() { finish(true); },
    returnHome() {
      finish(true);
      settle('floating', {x:0,y:0}, true);
    },
    tuck() {
      finish(true);
      if (toolbar.contains(document.activeElement)) {
        const action = status.querySelector('.status-toggle');
        (action && !action.disabled && !action.hidden ? action : handle).focus({preventScroll:true});
      }
      settle('bottom', {x:0,y:bottom()});
    },
    reveal,
    isSideDocked: folded,
    dockToSide,
  };
}
