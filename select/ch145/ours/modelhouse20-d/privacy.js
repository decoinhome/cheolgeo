(() => {
  'use strict';

  const photos = new URL('../model3/photos/', document.currentScript.src);
  const limit = 4 * 1024 * 1024;
  const restricted = /(?:1\s*등|최고|명품|최저가|100\s*%|공장\s*직영|도매가|땡처리|직접\s*실측|설치|리뷰|[₩￦]\s*\d|\d[\d,]*\s*(?:만\s*|천\s*)?원)/u;
  const personal = /(?:[\w.%+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s.()-]*){7,}|[가-힣\d]+(?:로|길|번길)\s*\d+|\d+\s*동\s*\d+\s*호|(?:고객명|연락처|주소|성명)\s*[:：])/iu;
  const jpegName = /^(?:case_\d{4}|[a-f\d]{16})\.jpg$/;
  const denied = () => Error('사진 파일이나 제목에 확인이 필요한 정보가 있어요. 해당 사진을 빼고 다시 시도해 주세요.');

  function checkJpeg(buffer) {
    const bytes = new Uint8Array(buffer);
    const data = new DataView(buffer);
    if (bytes.length < 20 || bytes[0] !== 255 || bytes[1] !== 216) throw denied();
    let scan = false;
    let at = 2;
    while (at < bytes.length) {
      if (bytes[at++] !== 255) {
        if (!scan) throw denied();
        continue;
      }
      while (bytes[at] === 255) at++;
      const marker = bytes[at++];
      if (scan && (marker === 0 || marker >= 208 && marker <= 215)) continue;
      if (marker === 217 && scan && at === bytes.length) return;
      if (at + 2 > bytes.length) throw denied();
      const length = data.getUint16(at);
      if (length < 2 || at + length > bytes.length) throw denied();
      const jfif = marker === 224 && length === 16 &&
        String.fromCharCode(...bytes.subarray(at + 2, at + 7)) === 'JFIF\0' &&
        bytes[at + 14] === 0 && bytes[at + 15] === 0;
      if (marker >= 224 && !jfif || marker === 216) throw denied();
      scan = marker === 218;
      at += length;
    }
    throw denied();
  }

  async function checkPng(blob) {
    if (blob?.type !== 'image/png') throw denied();
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const data = new DataView(buffer);
    const allowed = new Set(['IHDR', 'IDAT', 'IEND', 'sRGB', 'pHYs', 'cHRM', 'gAMA']);
    if (bytes.length < 40 || data.getUint32(0) !== 0x89504e47 || data.getUint32(4) !== 0x0d0a1a0a) throw denied();
    let pixels = false;
    for (let at = 8; at + 12 <= bytes.length;) {
      const size = data.getUint32(at);
      if (size > bytes.length - at - 12) throw denied();
      const chunk = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
      if (!allowed.has(chunk) || (at === 8) !== (chunk === 'IHDR')) throw denied();
      pixels ||= chunk === 'IDAT';
      at += 12 + size;
      if (chunk === 'IEND' && size === 0 && pixels && at === bytes.length) return;
    }
    throw denied();
  }

  async function inspect(item) {
    const { title, src, name, number } = item;
    const caption = title.normalize('NFKC');
    if (!jpegName.test(name) || src !== new URL(name, photos).href ||
        !Number.isInteger(number) || number < 1 || number > 99 || !caption || caption.length > 100 ||
        /[\p{Cc}\p{Cf}]/u.test(caption) || restricted.test(caption) || personal.test(caption)) throw denied();
    const response = await fetch(src, { cache: 'no-store', redirect: 'error' });
    if (!response.ok || !/^image\/jpeg(?:;|$)/i.test(response.headers.get('Content-Type') || '') ||
        Number(response.headers.get('Content-Length')) > limit) throw denied();
    const blob = await response.blob();
    if (blob.size > limit) throw denied();
    checkJpeg(await blob.arrayBuffer());
    const image = new Image();
    image.alt = `${title} 사진 ${number}`;
    image.src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    await image.decode();
    return image;
  }

  function review(items, trigger, save) {
    if (!items.length) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'm20d-dialog';
    dialog.setAttribute('aria-labelledby', 'm20d-privacy-title');
    dialog.innerHTML = `
      <header><h2 id="m20d-privacy-title">공유·저장 전 사진 확인</h2><button type="button" data-close autofocus>닫기</button></header>
      <p role="status">사진 파일과 제목을 검사하고 있어요.</p>
      <div class="m20d-privacy-photos"></div>
      <label class="m20d-check" hidden><input type="checkbox"> <span>사진에 얼굴, 주소, 연락처, 문서 등 개인정보가 보이지 않음을 확인했어요.</span></label>
      <div class="m20d-actions"><button type="button" data-save disabled>확인한 이미지 저장</button></div>`;
    const status = dialog.querySelector('[role=status]');
    const list = dialog.querySelector('.m20d-privacy-photos');
    const confirm = dialog.querySelector('input');
    const action = dialog.querySelector('[data-save]');
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    confirm.onchange = () => { action.disabled = !confirm.checked; };
    dialog.addEventListener('close', () => { dialog.remove(); trigger.focus({ preventScroll: true }); }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    void Promise.all(items.map(inspect)).then(images => {
      if (!dialog.open) return;
      list.replaceChildren(...images);
      status.textContent = '파일과 제목 검사를 마쳤어요. 각 사진에 드러난 정보가 있는지 확인해 주세요.';
      confirm.closest('label').hidden = false;
      action.onclick = () => {
        if (!confirm.checked) return;
        dialog.close();
        void save(trigger, items, images);
      };
    }, failure => {
      if (dialog.open) status.textContent = failure.message === denied().message ? failure.message :
        '사진을 확인하지 못했어요. 연결 상태를 확인한 뒤 다시 시도해 주세요.';
    });
  }

  window.ModelhousePrivacy = { review, checkPng };
})();
