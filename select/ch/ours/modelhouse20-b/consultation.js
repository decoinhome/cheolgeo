(() => {
  'use strict';

  const picks = window.ModelhouseChoices;
  const actions = document.getElementById('r171-customer-actions');
  const dialog = document.querySelector('dialog[aria-labelledby="r171-apply-title"]');
  if (!picks || !actions || !dialog) return;

  actions.querySelector('p').textContent = '공간과 원하시는 품목을 상담에서 함께 확인해요.';
  const guide = document.querySelector('#r171-guide-title')?.closest('dialog');
  const steps = guide?.querySelectorAll('li');
  if (steps?.length === 6) {
    steps[2].innerHTML = '<b>시안</b> 공간에 어울리는 소재와 색상을 안내해요.';
    steps[3].innerHTML = '<b>계약</b> 결정하신 품목과 작업 내용을 확인해요.';
    steps[4].innerHTML = '<b>작업</b> 마무리한 뒤 작동을 확인해요.';
    steps[5].innerHTML = '<b>A/S</b> 사용 중 불편하시면 접수해 도와드려요.';
  }

  const form = dialog.querySelector('form');
  const memo = form.elements.memo;
  const limit = memo.maxLength;
  const attachment = document.createElement('section');
  attachment.className = 'r171-wide m20b-attachment';
  attachment.hidden = true;
  attachment.innerHTML = `
    <label><input type="checkbox" checked> <strong>내가 고른 조합 첨부</strong></label>
    <ul></ul><p role="status"></p>
    <button type="button" class="m20b-button" hidden>다시 불러오기</button>`;
  memo.closest('label').before(attachment);
  const include = attachment.querySelector('input');
  const list = attachment.querySelector('ul');
  const status = attachment.querySelector('p');
  const retry = attachment.querySelector('button');
  const consent = dialog.querySelector('#r171-consent-text');
  let opening;
  let summary = '';
  let ready = true;

  function validate() {
    const use = !attachment.hidden && include.checked;
    const remaining = use && summary ? limit - summary.length - 2 : limit;
    memo.maxLength = remaining;
    memo.setCustomValidity(use && !ready ? '고른 조합이 준비될 때까지 기다리거나 첨부 선택을 해제해 주세요.' :
      memo.value.trim().length > remaining ? `첨부와 함께 보낼 메모를 ${remaining}자 이내로 줄여 주세요.` : '');
    if (use && ready && summary) status.textContent = `사례 번호와 사진 번호를 함께 보내요. 메모는 ${remaining}자까지 쓸 수 있어요.`;
    if (!use) status.textContent = '이 신청에는 조합을 첨부하지 않아요.';
  }

  async function load() {
    const request = opening = {};
    summary = '';
    list.replaceChildren();
    ready = !picks.count();
    attachment.hidden = ready;
    retry.hidden = true;
    validate();
    if (ready) return;
    status.textContent = '고른 조합을 불러오는 중이에요.';
    try {
      const items = await picks.selected();
      if (opening !== request || !dialog.open) return;
      for (const item of items) {
        const entry = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = `사진 ${item.number}`;
        entry.append(item.title + ' · ', label);
        list.append(entry);
      }
      if (items.length) summary = '[내가 고른 조합] ' + items.map(item =>
        `${item.title.slice(0, 48)} (사례 ${item.id}, 사진 ${item.number}, ${item.name})`).join(' / ');
      ready = true;
      validate();
      if (!items.length) status.textContent = '목록에서 내려간 사진은 첨부할 수 없어요.';
    } catch {
      if (opening !== request || !dialog.open) return;
      status.textContent = '고른 조합을 불러오지 못했어요. 다시 불러오거나 첨부 선택을 해제해 주세요.';
      retry.hidden = false;
    }
  }

  new MutationObserver(() => {
    if (dialog.open) { include.checked = true; load(); }
    else {
      opening = undefined;
      attachment.hidden = true;
      validate();
    }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

  // 기존 동의 문구와 상담 카드의 메모 필드를 사용한다.
  new MutationObserver(() => {
    const original = consent.textContent;
    const updated = original.replace('원하는 품목, 메모를', '원하는 품목, 메모, 함께 보낸 조합을');
    if (updated !== original) consent.textContent = updated;
  }).observe(consent, { childList: true });

  retry.onclick = load;
  include.onchange = validate;
  memo.addEventListener('input', validate);
  form.addEventListener('submit', () => {
    if (attachment.hidden || !include.checked || !summary) return;
    const original = memo.value;
    const text = original.trim();
    const withAttachment = text ? text + '\n\n' + summary : summary;
    memo.value = withAttachment;
    // 기존 접수 처리기가 값을 읽은 뒤 화면에는 사용자가 쓴 메모만 돌려놓는다.
    setTimeout(() => { if (memo.value === withAttachment) memo.value = original; }, 0);
  }, { capture: true });
})();
