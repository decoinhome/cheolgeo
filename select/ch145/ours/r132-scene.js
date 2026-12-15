(() => {
  'use strict';

  const previous = {};
  const selected = {};
  const cases = {};
  let connected = false;

  function asset(item) {
    if (item.photo) return new URL('ours/model3/photos/' + item.photo, location.href).href;
    return new URL('img/curtain/sim/r132-' + item.id + '.' + item.ext, location.href).href;
  }

  window.R132Scene = {
    connect({ SIM, S, renderCurtain, renderBlind, CURTAINS, BLINDS, piece }) {
      const stage = kind => document.getElementById(kind === 'curtain' ? 'cStage' : 'bStage');
      const type = kind => kind === 'curtain' ? CURTAINS[S.c]?.id : BLINDS[S.b]?.id;
      const choice = kind => kind === 'curtain' ? S.cc : S.bc;
      let blindPanels = [];

      function render(kind, original, args) {
        if (kind === 'blind') {
          for (const { panel, image, size, position } of blindPanels) {
            panel.style.backgroundImage = image;
            panel.style.backgroundSize = size;
            panel.style.backgroundPosition = position;
          }
          blindPanels = [];
        }
        const item = cases[kind];
        const current = item && S.wide && type(kind) === item.product && choice(kind) === 0 &&
          (kind === 'curtain' || !S.bf);
        if (item && !current) delete cases[kind];

        const sim = stage(kind).querySelector('.simv');
        const active = current && item.id;
        if (selected[kind] !== active && sim) {
          // 같은 방·제품이라도 원단만 달라지면 기본 타일 캐시를 다시 고른다.
          if (selected[kind] || active) sim.dataset.id = '';
          selected[kind] = active;
        }

        if (current) {
          const base = SIM[item.product];
          const colors = [[item.color, item.swatch], ...base.colors.slice(1)];
          SIM[item.product] = kind === 'curtain'
            ? { ...base, colors, wimg: item.photo ? '../../../ours/model3/photos/' + item.photo : 'r132-' + item.id + '.' + item.ext, tw: item.tw, ty: item.ty }
            : { ...base, colors };
          try { original(...args); }
          finally { SIM[item.product] = base; }
          if (kind === 'blind') {
            const [x, endX] = item.tw;
            const [y, endY] = item.ty;
            sim?.querySelectorAll('.s-fab').forEach(panel => {
              const layers = panel.style.backgroundImage;
              blindPanels.push({ panel, image: layers, size: panel.style.backgroundSize, position: panel.style.backgroundPosition });
              piece(panel, x, y, endX - x, endY - y, asset(item));
              // 콤비 투광층은 원본이 지정한 마스크와 색을 사용한다.
              const image = layers.indexOf('url(');
              if (image > 0) panel.style.backgroundImage = layers.slice(0, image) + panel.style.backgroundImage;
            });
          }
        } else {
          original(...args);
        }
        if (sim) {
          if (active && S.wide) sim.dataset.r132Case = item.id;
          else delete sim.dataset.r132Case;
        }
        if (active && item.photo) stage(kind).dataset.zoomFabric = item.color;
        else delete stage(kind).dataset.zoomFabric;
        if (item && !current) document.dispatchEvent(new CustomEvent('r132-case-change', { detail: kind }));
      }

      const curtain = (...args) => render('curtain', renderCurtain, args);
      const blind = (...args) => render('blind', renderBlind, args);
      const draw = kind => kind === 'curtain' ? curtain() : blind();
      this.apply = (kind, item) => {
        const list = kind === 'curtain' ? CURTAINS : BLINDS;
        const index = list.findIndex(product => product.id === item.product);
        if (index < 0 || !SIM[item.product]) return false;
        if (!cases[kind]) {
          previous[kind] = kind === 'curtain'
            ? { wide: S.wide, c: S.c, cc: S.cc, cs: S.cs, cl: S.cl, dOuter: S.dOuter, dSheer: S.dSheer }
            : { wide: S.wide, b: S.b, bc: S.bc, bp: S.bp, bl: S.bl, bf: S.bf, td: S.td };
        }
        cases[kind] = item;
        S.wide = true;
        if (kind === 'curtain') {
          S.c = index;
          S.cc = 0;
          S.cs = 'close';
          if (SIM[item.product].outer) { S.dOuter = 0; S.dSheer = 0; }
        } else {
          S.b = index;
          S.bc = S.bf = S.td = 0;
          S.bp = 'down';
          S.bl = list[index].modes.length - 1;
        }
        draw(kind);
        return true;
      };
      this.clear = kind => {
        if (!cases[kind]) return;
        delete cases[kind];
        Object.assign(S, previous[kind]);
        delete previous[kind];
        draw(kind);
      };
      this.active = kind => cases[kind]?.id;
      connected = true;
      return { renderCurtain: curtain, renderBlind: blind };
    },
    get ready() { return connected; },
    asset
  };
})();
