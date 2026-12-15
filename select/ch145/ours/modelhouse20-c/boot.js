(() => {
  'use strict';

  const root = document.documentElement;
  const resources = document.getElementById('m20c-resources').content;
  const photo = document.getElementById('m20c-first-photo');
  const status = document.getElementById('m20c-first-status');
  const deepLink = /^#(?:blind|gallery|compare)$/.test(location.hash);
  const reader = document.querySelector('script[data-r210-read-after-paint]');

  function load(node, parent) {
    return new Promise(resolve => {
      node.onload = () => resolve(true);
      node.onerror = () => resolve(false);
      if (node.tagName === 'SCRIPT') node.async = false;
      parent.append(node);
    });
  }

  async function start() {
    if (deepLink) photo?.remove();
    if (photo && !deepLink) {
      await Promise.race([photo.decode().catch(() => photo.remove()), new Promise(resolve => setTimeout(resolve, 1600))]);
      await new Promise(resolve => {
        let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(finish); });
        const deadline = setTimeout(finish, reader && !document.hidden ? 1200 : 120);
        function finish() {
          clearTimeout(deadline);
          cancelAnimationFrame(frame);
          resolve();
        }
      });
    }
    if (reader) {
      const script = document.createElement('script');
      script.src = reader.getAttribute('src');
      reader.after(script);
    }
    // Start the ordered scripts and styles together once the first photo has a chance to paint.
    const styles = [...resources.querySelectorAll('link')].map(link => load(link.cloneNode(), document.head));
    const scripts = await Promise.all([...resources.querySelectorAll('script')].map(entry => {
      const script = document.createElement('script');
      script.src = entry.dataset.src;
      return load(script, document.body);
    }));
    const stylesReady = await Promise.all(styles);
    root.dataset.m20cReady = '';
    document.dispatchEvent(new Event('m20c-ready'));
    if (scripts.includes(false) || stylesReady.includes(false)) status.textContent = '체험 화면 일부를 불러오지 못했어요. 새로고침해 주세요.';
    else status.remove();
    const base = document.querySelector('#cStage .simv .s-base');
    if (!scripts.includes(false) && base && !deepLink) {
      await Promise.race([base.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 2000))]);
    }
    photo?.remove();
  }

  void start();
})();
