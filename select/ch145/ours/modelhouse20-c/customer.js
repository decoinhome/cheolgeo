(() => {
  'use strict';

  const find = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const flag = (node, name, value) => {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  };

  const guide = find('dialog[aria-labelledby="r171-guide-title"]');
  if (guide) {
    guide.classList.add('m20c-guide');
    guide.querySelector('ol').replaceWith(find('#m20c-guide').content.cloneNode(true));
    find('#r171-guide-title').textContent = '진행 방식과 일정 안내';
    find('[data-open="guide"]').textContent = '진행 방식·일정 안내';
    find('#r171-customer-actions > p')?.remove();
  }
  find('#cLvRow > b').textContent = '빛을 막는 정도';
  find('#bOps [data-b="td"] b').textContent = '윗부분 열기';
  find('#bNote').textContent = '배색은 아래쪽에 다른 색을 더한 원단이에요. 화면은 색 조합 예시예요.';
  const motor = find('.pmmnote');
  if (motor) motor.textContent = '모터로 커튼을 열고 닫아요. 열기, 반만 열기, 닫기 버튼으로 움직임을 볼 수 있어요.';
  all('#cDesc, #bDesc').forEach(node => node.setAttribute('aria-live', 'polite'));

  const menu = find('.cmenu');
  const tabs = all('[role="tab"]', menu).filter(node => node.dataset.go !== 'blind');
  const panels = all('[data-panel]');
  const bottom = all('.bnav [data-go]');
  const page = find('.page');
  page.setAttribute('role', 'main');
  const skip = find('.m20c-skip');
  page.before(skip);
  function activePanel() { return panels.find(panel => !panel.hidden); }
  function focusHeading(panel) {
    const heading = find('.ph', panel);
    heading.tabIndex = -1;
    heading.focus();
  }

  tabs.forEach(tab => {
    tab.id = 'm20c-tab-' + tab.dataset.go;
    tab.dataset.m20cTab = '';
  });
  for (const panel of panels) {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'm20c-tab-' + (panel.dataset.panel === 'blind' ? 'curtain' : panel.dataset.panel));
  }
  skip.addEventListener('click', event => {
    event.preventDefault();
    const panel = activePanel();
    if (panel) focusHeading(panel);
  });
  menu.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;
    const indexes = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(indexes, event.key)) return;
    event.preventDefault();
    const tab = tabs[indexes[event.key]];
    tab.click();
    tab.focus();
  });

  function syncPanel() {
    const active = activePanel()?.dataset.panel;
    for (const tab of tabs) {
      const key = tab.dataset.go;
      const selected = key === active || (key === 'curtain' && active === 'blind');
      flag(tab, 'aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      flag(tab, 'aria-controls', 'p-' + (key === 'curtain' && active === 'blind' ? active : key));
    }
    for (const button of bottom) {
      const key = button.dataset.go;
      button.removeAttribute('aria-selected');
      flag(button, 'aria-controls', 'p-' + (key === 'curtain' && active === 'blind' ? active : key));
      if (key === active || (key === 'curtain' && active === 'blind')) flag(button, 'aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }

  function syncControls(panel) {
    const bar = find('.pmsw', panel);
    if (!bar) return;
    flag(bar, 'role', 'group');
    flag(bar, 'aria-label', '커튼·블라인드 바꾸기');
    all('.pmsw button, .pmm-dot, .pmm-rooms button, .pm-tabs button, .pmmrow button', panel).forEach(button =>
      flag(button, 'aria-pressed', String(button.classList.contains('on'))));
    const room = find('.pmm-rooms button.on', panel)?.textContent || '거실';
    const photo = find('.simv .s-base', panel);
    if (photo) photo.alt = room + ' 사진';
  }

  for (const panel of panels) {
    new MutationObserver(syncPanel).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    const plan = find('.pm', panel);
    if (!plan) continue;
    syncControls(panel);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn2 m20c-plan-close';
    close.textContent = '사진으로 돌아가기';
    const opener = () => find('.pmm-hd button:not(.m20b-to-types)', panel);
    function returnToPhoto() {
      panel.classList.remove('pm-picking');
      opener()?.focus();
    }
    find('.pm-top', plan).append(close);
    close.onclick = returnToPhoto;
    plan.addEventListener('keydown', event => {
      if (event.key === 'Escape') returnToPhoto();
    });
    let wasPicking = false;
    new MutationObserver(() => {
      const picking = panel.classList.contains('pm-picking');
      const button = opener();
      if (button) flag(button, 'aria-expanded', String(picking));
      if (picking && !wasPicking) close.focus();
      wasPicking = picking;
    }).observe(panel, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => syncControls(panel)).observe(panel, {
      attributes: true, subtree: true, childList: true, attributeFilter: ['class']
    });
  }
  syncPanel();

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button !== document.activeElement) return;
    const panel = button.closest('[data-panel]');
    if (button.matches('.pmsw button, .pmx button')) {
      const other = panel?.dataset.panel === 'blind' ? 'curtain' : 'blind';
      const mirrored = button.matches('.pmx button');
      const text = button.textContent;
      setTimeout(() => {
        const target = activePanel();
        // Keep focus at the equivalent control when selection hides the entire source panel.
        if (target?.dataset.panel !== other || ![button, document.body].includes(document.activeElement)) return;
        const focus = mirrored
          ? all('#cTypes button, #bTypes button', target).find(node => node.textContent === text)
          : find('.pmsw button.on', target);
        focus?.focus();
      }, mirrored ? 390 : 80);
    } else if (button.matches('.pmm-dot, .pmm-rooms button, .pm-hs')) {
      const group = button.matches('.pmm-dot') ? '.pmm-dot' : '.pmm-rooms button';
      const name = button.getAttribute('aria-label') || button.textContent;
      requestAnimationFrame(() => {
        const room = all(group, panel).find(node => (node.getAttribute('aria-label') || node.textContent) === name);
        (room || find('.pmm-rooms .on', panel))?.focus({ preventScroll: true });
      });
    }
  }, true);
})();
