/* Accessible marquee motion control. No dependencies; no layout reconstruction. */
(() => {
  'use strict';
  const stage = document.getElementById('floating-tools-stage');
  const toggle = document.getElementById('floating-motion-toggle');
  if (!stage || !toggle) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let stageVisible = true;
  try { paused = localStorage.getItem('cardah-tools-marquee-paused') === 'true'; } catch (_) {}
  function sync() {
    stage.dataset.paused = String(paused || document.hidden || reduceMotion.matches || !stageVisible);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume motion' : 'Pause motion';
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('cardah-tools-marquee-paused', String(paused)); } catch (_) {}
    sync();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { stageVisible = entries[0]?.isIntersecting ?? true; sync(); },
      {rootMargin:'120px'}).observe(stage);
  }
  document.addEventListener('visibilitychange', sync);
  reduceMotion.addEventListener?.('change', sync);
  sync();
})();
