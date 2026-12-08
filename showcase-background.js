// Palette A is generated once with the shared gradient library; no animation loop.
if (document.body.classList.contains('showcase-a')) {
  import('./assets/gradient/aura.js').then(() => {
    const palette = window.BackgroundPalettes.find(({id}) => id === 'A');
    let resizeTimer;

    function renderBackground() {
      const renderer = window.createPaletteRenderer();
      if (!renderer) return; // Keep the CSS palette when WebGL is unavailable.
      const density = Math.min(devicePixelRatio || 1, 1.5);
      const width = Math.min(2400, Math.round(innerWidth * density));
      const height = Math.min(2400, Math.round(innerHeight * density));
      try {
        const image = renderer.render(palette, width, height);
        document.body.style.setProperty('--showcase-a-image', `url("${image}")`);
      } finally {
        renderer.dispose();
      }
    }

    try { renderBackground(); } catch (error) { console.warn('Using CSS gradient fallback:', error); }
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (document.body.classList.contains('showcase-a')) {
          try { renderBackground(); } catch (error) { console.warn('Using CSS gradient fallback:', error); }
        }
      }, 180);
    });
  }).catch(error => console.warn('Using CSS gradient fallback:', error));
}
