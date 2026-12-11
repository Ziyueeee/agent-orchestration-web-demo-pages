export function mountHandoffOptions(navigation, phone, dock, mode, onChange) {
  const content = dock.querySelector('.side-dock-content');
  const layers = ['edge-mount','edge-face','edge-dots'].map(name => {
    const layer = document.createElement('span');
    layer.className = name;
    layer.setAttribute('aria-hidden','true');
    content.prepend(layer);
    return layer;
  });
  Object.assign(content.dataset,{form:'shoulder',shape:'wide',grip:'vertical'});

  function syncSide() {
    if (mode !== 'side') return;
    content.dataset.edge = dock.dataset.peekSide || 'right';
    content.dataset.tone = dock.hasAttribute('data-note') ? 'note'
      : dock.hasAttribute('data-attention') ? 'required'
      : phone.dataset.mode === 'manual' ? 'manual' : 'running';
  }

  function select(next, notify = true) {
    mode = next;
    phone.toggleAttribute('data-island-handoff', mode === 'island');
    phone.toggleAttribute('data-side-handoff', mode === 'side');
    content.classList.toggle('edge-form', mode === 'side');
    dock.toggleAttribute('data-bottom-snap', mode === 'side');
    layers.forEach(layer => {layer.hidden = mode !== 'side';});
    if (mode === 'side') dock.style.setProperty('--edge-height','42px');
    else dock.style.removeProperty('--edge-height');
    syncSide();
    for (const link of navigation.querySelectorAll('a')) {
      const url = new URL(location.href);
      url.searchParams.set('handoff',link.dataset.handoffOption);
      link.href = url.href;
      if (link.dataset.handoffOption === mode) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if (notify) onChange(mode);
  }

  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.dataset.handoffOption === mode) return;
    history.pushState(null,'',link.href);
    select(link.dataset.handoffOption);
  });
  window.addEventListener('popstate', () => {
    const next = new URLSearchParams(location.search).get('handoff') === 'island' ? 'island' : 'side';
    select(next, next !== mode);
  });
  new MutationObserver(syncSide).observe(phone,{subtree:true,attributes:true,
    attributeFilter:['data-mode','data-attention','data-note','data-peek-side','data-side']});
  select(mode,false);
}
