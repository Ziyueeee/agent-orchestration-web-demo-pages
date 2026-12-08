export function mountTextSwap(element) {
  const view = element.ownerDocument.defaultView;
  const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)');
  let target = element.textContent;
  let phase = 'idle';
  let timer;

  function duration() {
    const value = view.getComputedStyle(element).getPropertyValue('--text-swap-dur').trim();
    return Number.parseFloat(value) * (value.endsWith('ms') ? 1 : 1000) || 0;
  }
  function settle() {
    clearTimeout(timer);
    phase = 'idle';
    element.classList.remove('is-exit', 'is-enter-start');
    element.textContent = target;
  }
  function enter() {
    // Use the latest requested label, so rapid pause/resume never queues old states.
    element.textContent = target;
    element.classList.remove('is-exit');
    element.classList.add('is-enter-start');
    void element.offsetWidth;
    element.classList.remove('is-enter-start');
    phase = 'enter';
    timer = setTimeout(() => { phase = 'idle'; }, duration());
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) settle();
  });

  return {
    update(text, {immediate = false} = {}) {
      if (immediate || reducedMotion.matches || !element.textContent || duration() === 0) {
        target = text;
        settle();
        return;
      }
      if (text === target) return;
      target = text;
      if (target === element.textContent) { settle(); return; }
      if (phase === 'exit') return;
      clearTimeout(timer);
      phase = 'exit';
      element.classList.add('is-exit');
      timer = setTimeout(enter, duration());
    },
  };
}
