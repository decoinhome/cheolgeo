/* © 주식회사 데코인홈. v32 r330: 메신저·모델하우스에서 '내려받기'로 저장되는 그림(시안 그림 등, data:/blob: 그림)에
   왼쪽 아래 작은 표시 + 사진 정보(저작권·AI 학습 금지)를 넣어 저장한다. 서버 원본 사진·화면 미리보기는 건드리지 않는다.
   실패하면 원래 그림 그대로 저장(내려받기를 막지 않음). meta.js 가 먼저 있어야 한다. */
(() => {
  'use strict';
  if (window.DecoR330Mark) return;
  const IMG = /\.(png|jpe?g)$/i;
  const busy = new WeakSet();
  const fromDataUrl = url => { const comma = url.indexOf(','), bin = atob(url.slice(comma + 1)); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return { type: /^data:([^;,]+)/.exec(url)?.[1] || '', bytes: out }; };
  const toDataUrl = (bytes, type) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return 'data:' + type + ';base64,' + btoa(s); };
  async function source(href) {
    if (href.startsWith('data:image/')) return fromDataUrl(href);
    const res = await fetch(href); const blob = await res.blob(); return { type: blob.type, bytes: new Uint8Array(await blob.arrayBuffer()) };
  }
  function loadImage(url) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }); }
  // 표시 그리기 → 원래 형식으로 다시 굽기 → 사진 정보 넣기
  async function process(href, name) {
    const M = window.DecoR330Meta; if (!M) throw Error('meta');
    const src = await source(href);
    const type = /png/i.test(src.type) || /\.png$/i.test(name) ? 'image/png' : 'image/jpeg';
    const img = await loadImage(toDataUrl(src.bytes, type));
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); M.drawMark(x, c.width, c.height);
    const marked = fromDataUrl(c.toDataURL(type, 0.92)).bytes;
    return toDataUrl(M.stamp(marked), type);
  }
  function save(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; busy.add(a); a.style.display = 'none'; document.body.append(a); a.click(); setTimeout(() => a.remove(), 1000); }
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a[download]');
    if (!a || busy.has(a) || event.defaultPrevented) return;
    const href = a.getAttribute('href') || '', name = a.getAttribute('download') || '';
    if (!(href.startsWith('data:image/png') || href.startsWith('data:image/jp') || (href.startsWith('blob:') && IMG.test(name)))) return;
    event.preventDefault();
    process(href, name || '데코인홈_그림.png').then(url => save(url, name || '데코인홈_그림.png'), () => save(href, name));
  }, true);
  window.DecoR330Mark = { process };
})();
