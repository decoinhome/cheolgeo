(() => {
  'use strict';

  const photoMap = new Map(document.getElementById('m20c-media').dataset.photos.split(' ').map(entry => entry.split(':')));
  const mediaRoot = new URL('./', location.href);
  const directory = 'ours/modelhouse20-c/';
  const downloads = new Map();
  const requested = new WeakMap();
  const applied = new WeakMap();
  const watched = new WeakSet();

  function absolute(path) {
    return new URL(path, mediaRoot).href;
  }

  function tiers(source, cases = false) {
    if (!source) return [];
    const url = new URL(source, mediaRoot);
    if (!url.href.startsWith(mediaRoot.href) || url.search || url.hash) return [url.href];
    const relative = url.href.slice(mediaRoot.href.length);
    if (photoMap.has(relative)) {
      const suffix = relative.slice('img/curtain/'.length);
      const variants = photoMap.get(relative) === '2' ? ['small', 'medium'] : ['small'];
      return [...variants.map(tier => absolute(directory + tier + '/' + suffix)), url.href];
    }
    if (cases && /^ours\/model3\/photos\/(?:case_\d{4}|[a-f\d]{16})\.jpg$/.test(relative)) {
      return [url.href + '?size=small', url.href];
    }
    return [url.href];
  }

  function sceneImage(image, source) {
    const choices = tiers(source);
    if (choices.length < 2) {
      delete image.dataset.m20cSource;
      return false;
    }
    if (image.dataset.m20cSource === source && image.getAttribute('src')) return true;
    image.dataset.m20cSource = source;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.removeAttribute('srcset');
    // Use the same URL as the server-rendered first photo.
    // 12/11 직원 피드백 '사진이 흐림': 큰 화면(PC·고해상 폰)은 처음부터 중간/원본 크기
    // 1묶음 8(12/18): 상담 TV 화면(사진 폭 1180px 넘게)에서는 중간 크기(1178px)를 늘려 보여 흐렸음 → 그때는 원본(1280px)
    const need = innerWidth * (devicePixelRatio || 1);
    image.src = need > 1180 ? choices[choices.length - 1] : need > 900 ? choices[choices.length > 2 ? 1 : choices.length - 1] : choices[0];
    if (!watched.has(image)) {
      watched.add(image);
      image.addEventListener('error', () => {
        const options = tiers(image.dataset.m20cSource);
        if (options.length > 1 && image.src === options[0]) image.src = options.at(-1);
      });
    }
    return true;
  }

  function gallerySource(image, source, failed) {
    const choices = tiers(source, true);
    if (choices.length > 1) {
      image.dataset.m20cSource = source;
      image.srcset = choices[0] + ' 1x';
      image.onerror = () => {
        image.onerror = failed;
        image.removeAttribute('srcset');
      };
    } else image.onerror = failed;
    image.src = source;
  }

  function decode(url) {
    if (!downloads.has(url)) {
      const photo = new Image();
      photo.decoding = 'async';
      photo.src = url;
      const job = photo.decode();
      downloads.set(url, job);
      if (downloads.size > 32) downloads.delete(downloads.keys().next().value);
      job.catch(() => { if (downloads.get(url) === job) downloads.delete(url); });
    }
    return downloads.get(url);
  }

  function refine(content, scale) {
    for (const image of content.querySelectorAll('img[data-m20c-source]:not([hidden])')) {
      if (scale < 1 || !image.currentSrc || !image.naturalWidth) continue;   // 12/11 직원 피드백: 크게 보기 첫 화면(1배)도 큰 사진으로
      const choices = tiers(image.dataset.m20cSource, true);
      const goal = choices.length === 3 && scale < 2.24 ? choices[1] : choices.at(-1);
      const prior = requested.get(image);
      if ((prior && choices.indexOf(prior) >= choices.indexOf(goal)) || image.currentSrc === goal) continue;
      requested.set(image, goal);
      // Swap after decode so slow or missing detail keeps the visible photo and the current framing.
      void decode(goal).then(() => {
        const visible = applied.get(image) || image.currentSrc;
        if (!image.isConnected || choices.indexOf(visible) >= choices.indexOf(goal)) return;
        applied.set(image, goal);
        if (image.matches('.zv-img')) {
          if (image.src === goal) image.removeAttribute('srcset');
          else image.srcset = goal + ' 1x';
        } else image.src = goal;
      }, () => {});
    }
  }

  window.ModelhouseC = { sceneImage, gallerySource, refine };
})();
