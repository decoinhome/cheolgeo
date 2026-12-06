/* 데코인홈 추천 패키지 세트 — 한 번 누르면 공사별 제품·색이 채워지고 바로 결과(룩·3D)로 */
(function () {
  const MOODS = {
    white: { n: '화이트 미니멀', s: '밝은 화이트 · 넓어 보이는 집', c: ['#f4f2ee', '#e9e5de', '#d9d2c6'] },
    wood: { n: '웜 내추럴', s: '따뜻한 우드 · 포근한 빛', c: ['#efe6d8', '#c9a77f', '#8b6a4a'] },
    gray: { n: '모던 그레이', s: '차분한 그레이 · 호텔 같은 집', c: ['#ecebe9', '#b9b7b3', '#5f6267'] }
  };
  const SETS = [
    { id: 'living', n: '거실 분위기 세트', d: '간접조명·실링팬 + 아트월 + 커튼 + 도배', cats: ['light', 'panel', 'curtain', 'wall'], img: 'elec/p-trend.jpg', tag: '가장 많이 찾는' },
    { id: 'refresh', n: '기본 새단장 세트', d: '도배 + 바닥 + 조명 — 이사 전 기본', cats: ['wall', 'floor', 'light'], img: 'room/l-84A.jpg' },
    { id: 'kitchen', n: '주방 새단장 세트', d: '주방 교체 + 필름 + 조명', cats: ['kitchen', 'film', 'light'], img: 'kitchen/H-오리진내추럴오크.jpg' },
    { id: 'full', n: '데코인홈 추천 전체 세트', d: '바닥·도배·방문·주방·조명·아트월·커튼·필름', cats: ['floor', 'wall', 'door', 'kitchen', 'light', 'panel', 'curtain', 'film'], img: 'elec/u1.jpg', tag: '풀 패키지' }
  ];
  // 공사별 고르기 규칙: p = 제품 후보(앞에 있을수록 우선), g = 옵션 그룹별 후보. 정규식은 이름·품번·종류·태그에 맞춰 봄
  const R = {
    floor: { white: { p: [/한-165프리미엄강마루/, /강마루/], g: { pat: [/화이트오크|화이트/] } }, wood: { p: [/한-165프리미엄강마루/, /강마루/], g: { pat: [/내추럴오크|내추럴/] } }, gray: { p: [/한-165프리미엄강마루/, /강마루/], g: { pat: [/그레이오크|그레이/] } } },
    wall: { white: { p: [/white/], g: { v: [/화이트|white|W$/i] } }, wood: { p: [/warm/], g: { v: [/베이지|아이보리|크림/] } }, gray: { p: [/gray/], g: { v: [/그레이|gray|포그/i] } } },
    door: { white: { p: [/평판|abs/], g: { c: [/화이트|백색|화이트/], h: [/./] } }, wood: { p: [/평판|abs/], g: { c: [/오크|월넛|우드|티크/], h: [/./] } }, gray: { p: [/평판|abs/], g: { c: [/그레이|회색|차콜/], h: [/./] } } },
    kitchen: { white: { p: [/white/], g: { c: [/화이트|백색|스노우/, /./], top: [/화이트|스노우|아이보리|세라믹/, /./], h: [/./] } }, wood: { p: [/wood/], g: { c: [/오크|우드|내추럴/, /./], top: [/아이보리|베이지|크림/, /./], h: [/./] } }, gray: { p: [/stone|modern/], g: { c: [/그레이|스톤|콘크리트|차콜/, /./], top: [/그레이|스톤|다크/, /./], h: [/./] } } },
    light: { white: { p: [/e-trend/], g: { ct: [/4000K/] } }, wood: { p: [/e-trend/], g: { ct: [/3000K/] } }, gray: { p: [/e-trend/], g: { ct: [/4000K/] } } },
    curtain: { white: { p: [/c-double/], g: { tone: [/t-white/], op: [/./] } }, wood: { p: [/c-double/], g: { tone: [/t-beige/], op: [/./] } }, gray: { p: [/c-double/], g: { tone: [/t-greige/], op: [/./] } } },
    panel: { white: { p: [/stone/], g: { pat: [/화이트|아이보리|샌디|크림|라이트/, /./] } }, wood: { p: [/wood/], g: { pat: [/오크|내추럴|우드/, /./] } }, gray: { p: [/stone/], g: { pat: [/그레이|스톤|콘크리트|차콜/, /./] } } },
    film: { white: { p: [/PW|solid.*white|white.*solid/], g: {} }, wood: { p: [/woodgrain.*warm|warm.*woodgrain/], g: {} }, gray: { p: [/solid.*gray|gray.*solid/], g: {} } }
  };
  const hay = x => [x.id, x.n, x.s, x.t, x.cat, x.d, x.code, ...(x.tags || [])].filter(Boolean).join(' ');
  const first = (L, res) => { for (const re of res || []) { const f = L.find(x => re.test(hay(x))); if (f) return f } return null };
  const itemsOf = (g, p) => { const sel = p.g && p.g[g.k]; if (sel === null || sel === false) return []; return g.items.filter(it => (!it.b || it.b === p.b) && (!Array.isArray(sel) || sel.includes(it.id)) && (!it.only || it.only.includes(p.t) || it.only.includes(p.id))) };
  function choose(C, k, mood) {
    const r = (R[k] || {})[mood] || { p: [], g: {} };
    // 제품: 규칙 순서대로, 옵션까지 잘 맞는 제품을 먼저
    const cands = []; for (const re of r.p) C.products.forEach(p => { if (re.test(hay(p)) && !cands.includes(p)) cands.push(p) }); if (!cands.length) cands.push(C.products[0]);
    let best = null, bs = -1;
    for (const p of cands.slice(0, 40)) { let s = 0; const pick = {}; C.groups.forEach(g => { const L = itemsOf(g, p); if (!L.length) return; const res = (r.g || {})[g.k]; let it = null; if (res) for (let i = 0; i < res.length && !it; i++) { it = L.find(x => res[i].test(hay(x))); if (it && i === 0 && !res[0].test('.')) s += 2 } if (!it) it = (p.def && L.find(x => x.id === p.def[g.k])) || L[0]; pick[g.k] = it }); s -= cands.indexOf(p) * .01; if (s > bs) { bs = s; best = { p, pick } } }
    return best;
  }
  function item(C, k, ch, mood) {
    const { p, pick } = ch; const rows = C.groups.filter(g => pick[g.k]).map(g => ({ l: g.t, v: pick[g.k].n + (pick[g.k].s ? ' / ' + pick[g.k].s : ''), img: pick[g.k].img }));
    let text = `[데코인홈 ${C.title.replace(' 셀렉터', '')} 선택 · ${MOODS[mood].n} 추천]\n· ${C.prodLabel || '제품'}: ${p.b} ${p.n} (${p.t})\n` + rows.map(r => `· ${r.l}: ${r.v}`).join('\n') + `\n\n※ 최종 사이즈·가격은 실측 후 안내`;
    return { n: p.n, sub: `${p.b} · ${p.t}`, img: p.img, home: `${MOODS[mood].n} 추천 세트`, text, ans: {}, rows, pkg: true };
  }
  const load = k => new Promise((ok, no) => { window.CFG = null; const s = document.createElement('script'); s.src = `data/${k}.js?v=pk`; s.onload = () => { const C = window.CFG; s.remove(); ok(C) }; s.onerror = no; document.body.appendChild(s) });
  async function apply(setId, mood, planId, onStep) {
    const set = SETS.find(x => x.id === setId); const items = {};
    for (const k of set.cats) { onStep && onStep(k); const C = await load(k); const ch = choose(C, k, mood); if (!ch) continue; const it = item(C, k, ch, mood);
      if (k === 'light' && window.ELEC && window.PLANS) { const pl = PLANS.find(x => x.id === planId) || PLANS.find(x => x.id === '84A'); if (pl) { const L = ELEC.suggest(pl, ch.p.id); it.layout = { plan: pl.id, items: L }; it.rows.push({ l: '천장 배치', v: ELEC.text(L) }) } }
      const abs = u => u ? new URL(u, location.href).href : ''; it.k = k; it.img = abs(it.img); it.rows.forEach(r => { if (r.img) r.img = abs(r.img) }); items[k] = it }
    const P = { list: set.cats.slice(), items, plan: planId || '84A', t: Date.now(), pkg: { set: setId, mood } };
    try { localStorage.setItem('dih_plan_v1', JSON.stringify(P)) } catch (e) { }
    return P;
  }
  window.PKG = { MOODS, SETS, R, choose, item, apply };
})();
