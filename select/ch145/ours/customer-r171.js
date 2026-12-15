(() => {
  'use strict';

  const hero = document.querySelector('.page > .hero');
  if (!hero || document.getElementById('r171-customer-actions')) return;
  const api = '/api/v2/r171/customer';
  const actions = document.createElement('section');
  actions.id = 'r171-customer-actions';
  actions.setAttribute('aria-label', '진행 안내와 상담');
  actions.innerHTML = `
    <div class="r171-actions">
      <button type="button" class="btn2" aria-haspopup="dialog" data-open="guide">진행 방식</button>
      <button type="button" class="btn2 pri" aria-haspopup="dialog" data-open="apply">상담 신청</button>
    </div>
    <p>정확한 금액은 무료 상담·실측 후 안내</p>`;
  hero.after(actions);

  const guide = document.createElement('dialog');
  guide.className = 'r171-customer-dialog';
  guide.setAttribute('aria-labelledby', 'r171-guide-title');
  guide.innerHTML = `
    <header><h2 id="r171-guide-title">진행 방식</h2><button class="btn2" type="button" data-close autofocus>닫기</button></header>
    <ol>
      <li><b>상담</b> 원하시는 공간과 품목을 확인해요.</li>
      <li><b>실측</b> 현장을 방문해 창 크기와 공간을 확인해요.</li>
      <li><b>시안</b> 공간에 어울리는 소재와 색상, 견적을 안내해요.</li>
      <li><b>계약</b> 결정하신 품목과 금액, 일정을 확정해요.</li>
      <li><b>시공</b> 작업을 마친 뒤 작동을 확인해요.</li>
      <li><b>A/S</b> 시공 후 사용 중 불편하시면 접수해 도와드려요.</li>
    </ol>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'r171-customer-dialog';
  dialog.setAttribute('aria-labelledby', 'r171-apply-title');
  dialog.innerHTML = `
    <header><h2 id="r171-apply-title">상담 신청</h2><button class="btn2" type="button" data-close>닫기</button></header>
    <form method="post" action="${api}/applications" hidden>
      <fieldset class="r171-fields" disabled>
        <label>이름<input name="name" autocomplete="name" maxlength="40" required autofocus></label>
        <label>연락처<input name="phone" type="tel" autocomplete="tel-national" maxlength="24" required></label>
        <label>지역<input name="region" autocomplete="address-level2" maxlength="80" required placeholder="예) 창원시 성산구"></label>
        <label>원하는 품목<input name="product" maxlength="120" required placeholder="예) 거실 암막 커튼"></label>
        <label class="r171-wide">메모 (선택)<textarea name="memo" maxlength="500" rows="2"></textarea></label>
        <div hidden><label>웹사이트<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <label class="r171-wide r171-consent">
          <input type="checkbox" name="consent" required aria-describedby="r171-consent-text">
          <span><strong>개인정보 수집·이용에 동의합니다 (필수)</strong><small id="r171-consent-text"></small></span>
        </label>
        <button class="btn2 pri r171-wide" type="submit">신청 보내기</button>
      </fieldset>
    </form>
    <p class="r171-status" role="status" tabindex="-1"></p>
    <button class="btn2 r171-retry" type="button" hidden>다시 불러오기</button>`;
  document.body.append(guide, dialog);
  document.querySelectorAll('.consult, #sheet').forEach(node => { node.hidden = node.inert = true; });

  const form = dialog.querySelector('form');
  const inputs = form.elements;
  const fields = form.querySelector('fieldset');
  const status = dialog.querySelector('[role="status"]');
  const retry = dialog.querySelector('.r171-retry');
  const close = dialog.querySelector('[data-close]');
  let session;
  let loading;
  let busy = false;

  async function request(path, options = {}) {
    const response = await fetch(api + path, { cache: 'no-store', credentials: 'omit', ...options });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) throw Object.assign(new Error(data?.error || '상담 접수에 연결하지 못했어요.'), { status: response.status });
    return data;
  }

  async function loadForm({ preserve = false, message = '' } = {}) {
    loading?.abort();
    const controller = loading = new AbortController();
    const priorDays = session?.retentionDays;
    session = null;
    fields.disabled = true;
    retry.hidden = true;
    if (!preserve) form.hidden = true;
    status.textContent = '상담 신청을 준비하고 있어요.';
    if (!/^\/modelhouse\//u.test(location.pathname)) {   // v145: GitHub 미리보기에는 접수 서버가 없음 → 오류 대신 전화 안내(고객 정보 저장 안 함)
      status.innerHTML = '상담은 전화로 편하게 문의해 주세요.<br><a class="btn2 pri" href="tel:01095822143" style="display:inline-block;margin-top:8px">📞 010-9582-2143</a>';
      return;
    }
    try {
      const config = await request('/form', { signal: controller.signal });
      if (controller.signal.aborted) return;
      session = config;
      dialog.querySelector('#r171-consent-text').textContent =
        `상담 안내와 연락을 위해 이름, 연락처, 지역, 원하는 품목, 메모를 수집합니다. 접수일부터 ${config.retentionDays}일 뒤 삭제합니다. 동의를 거부할 수 있으며, 동의하지 않으면 이 양식으로 신청할 수 없습니다.`;
      if (priorDays !== config.retentionDays) inputs.consent.checked = false;
      fields.disabled = false;
      form.hidden = false;
      status.textContent = message;
      if (preserve) status.focus();
      else inputs.name.focus();
    } catch (error) {
      if (controller.signal.aborted) return;
      status.textContent = error.status ? error.message : '신청 화면을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      retry.hidden = false;
    }
  }

  actions.querySelector('[data-open="guide"]').onclick = () => guide.showModal();
  function openApplication() {
    form.reset();
    inputs.product.value = (window.DecoModelComparison?.consultationProduct() || '').slice(0, inputs.product.maxLength);
    session = null;
    dialog.showModal();
    loadForm();
  }
  actions.querySelector('[data-open="apply"]').onclick = openApplication;
  const compare = document.querySelector('#p-compare #ba');
  if (compare && window.DecoModelComparison) {
    const row = document.createElement('div');
    row.className = 'r200-compare-actions';
    const button = actions.querySelector('[data-open="apply"]').cloneNode(true);
    button.onclick = openApplication;
    row.append(button);
    compare.after(row);
  }
  guide.querySelector('[data-close]').onclick = () => guide.close();
  close.onclick = () => dialog.close();
  retry.onclick = () => loadForm({ preserve: !form.hidden });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    // A queued close event from an earlier opening must not clear the new form.
    if (dialog.open) return;
    loading?.abort();
    session = null;
    form.reset();
    form.hidden = true;
    status.textContent = '';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !session) return;
    const body = { token: session.token, retentionDays: session.retentionDays, consent: inputs.consent.checked };
    for (const key of ['name', 'phone', 'region', 'product', 'memo', 'website']) body[key] = inputs[key].value.trim();
    if (['name', 'phone', 'region', 'product'].some(key => !body[key])) {
      status.textContent = '이름, 연락처, 지역, 원하는 품목을 입력해 주세요.';
      return;
    }
    close.disabled = fields.disabled = busy = true;
    status.textContent = '상담을 접수하고 있어요.';
    try {
      await request('/applications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      session = null;
      form.reset();
      form.hidden = true;
      status.textContent = '상담 신청을 받았어요. 입력하신 연락처로 연락드릴게요.';
      status.focus();
    } catch (error) {
      if (error.status === 409 || error.status === 422) {
        await loadForm({ preserve: true, message: error.message });
      } else {
        status.textContent = error.status ? error.message : '신청을 완료하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
        status.focus();
      }
    } finally {
      fields.disabled = !session;
      close.disabled = busy = false;
    }
  });
})();
