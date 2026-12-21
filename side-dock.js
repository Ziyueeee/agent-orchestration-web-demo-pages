export function mountSideDock(phone, dock) {
  const content = dock.querySelector('.side-dock-content');
  for (const name of ['edge-mount','edge-face','edge-dots']) {
    const layer = document.createElement('span');
    layer.className = name;
    layer.setAttribute('aria-hidden','true');
    content.prepend(layer);
  }
  Object.assign(content.dataset,{form:'shoulder',shape:'wide',grip:'vertical'});
  phone.setAttribute('data-side-handoff','');
  content.classList.add('edge-form');
  dock.setAttribute('data-bottom-snap','');
  dock.style.setProperty('--edge-height','42px');

  function sync() {
    dock.toggleAttribute('data-manual-fold', phone.dataset.mode === 'manual' && !dock.hasAttribute('data-note'));
    content.dataset.edge = dock.dataset.peekSide || 'right';
    content.dataset.tone = dock.hasAttribute('data-note') ? 'note'
      : dock.hasAttribute('data-attention') ? 'required'
      : phone.dataset.mode === 'manual' ? 'manual' : 'running';
  }
  new MutationObserver(sync).observe(phone,{subtree:true,attributes:true,
    attributeFilter:['data-mode','data-attention','data-note','data-peek-side','data-side']});
  sync();
}
