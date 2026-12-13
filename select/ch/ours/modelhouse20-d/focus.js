(() => {
  'use strict';

  // The room renderer can finish its panel change after the original focus timer.
  document.addEventListener('keydown', event => {
    const from = event.target.closest('.pmsw button:not(.on)[data-k]');
    if (!from || !['Enter', ' '].includes(event.key) || event.repeat) return;
    const kind = from.dataset.k;
    if (!['curtain', 'blind'].includes(kind)) return;
    const panel = document.getElementById('p-' + kind);
    const deadline = performance.now() + 700;
    function focus() {
      const target = panel.querySelector('.pmsw button[data-k="' + kind + '"]');
      if (document.activeElement === target) return;
      if (![from, document.body].includes(document.activeElement)) return;
      if (!panel.hidden && target?.getClientRects().length) target.focus({ preventScroll: true });
      else if (performance.now() < deadline) requestAnimationFrame(focus);
    }
    requestAnimationFrame(focus);
  }, true);
})();
