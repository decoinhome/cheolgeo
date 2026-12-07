/* 데코인홈 추천 패키지 세트 — 한 번 누르면 공사별 제품·색이 채워지고 바로 결과(룩·3D)로 */
(function () {
  const MOODS = {
    white: { n: '화이트 미니멀', s: '밝은 화이트 · 넓어 보이는 집', c: ['#f4f2ee', '#e9e5de', '#d9d2c6'] },
    wood: { n: '웜 내추럴', s: '따뜻한 우드 · 포근한 빛', c: ['#efe6d8', '#c9a77f', '#8b6a4a'] },
    gray: { n: '모던 그레이', s: '차분한 그레이 · 호텔 같은 집', c: ['#ecebe9', '#b9b7b3', '#5f6267'] }
  };
  const SETS = [
    { id: 'living', n: '거실 분위기 세트', d: '간접조명·실링팬 + 아트월 + 커튼 + 도배', cats: ['light', 'panel', 'curtain', 'wall'], img: 'elec/p-trend.jpg', tag: '거실이 확 바뀌는' },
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
  function choose(C, k, mood, over) {
    const r0 = (R[k] || {})[mood] || { p: [], g: {} }; const r = over ? { p: [...over, ...r0.p], g: r0.g } : r0;
    // 제품: 규칙 순서대로, 옵션까지 잘 맞는 제품을 먼저
    const cands = []; for (const re of r.p) C.products.forEach(p => { if (re.test(hay(p)) && !cands.includes(p)) cands.push(p) }); if (over) { const oc = C.products.filter(p => over.some(re => re.test(hay(p)))); if (oc.length) cands.splice(0, cands.length, ...oc) } if (!cands.length) cands.push(C.products[0]);
    let best = null, bs = -1;
    for (const p of cands.slice(0, 40)) { let s = 0; const pick = {}; C.groups.forEach(g => { const L = itemsOf(g, p); if (!L.length) return; const res = (r.g || {})[g.k]; let it = null; if (res) for (let i = 0; i < res.length && !it; i++) { it = L.find(x => res[i].test(hay(x))); if (it && i === 0 && !res[0].test('.')) s += 2 } if (!it) it = (p.def && L.find(x => x.id === p.def[g.k])) || L[0]; pick[g.k] = it }); s -= cands.indexOf(p) * .01; if (s > bs) { bs = s; best = { p, pick } } }
    return best;
  }
  function item(C, k, ch, mood) {
    const { p, pick } = ch; const rows = C.groups.filter(g => pick[g.k]).map(g => ({ l: g.t, v: pick[g.k].n + (pick[g.k].s ? ' / ' + pick[g.k].s : ''), img: pick[g.k].img }));
    let text = `[데코인홈 ${C.title.replace(' 셀렉터', '')} 선택 · ${MOODS[mood].n} 추천]\n· ${C.prodLabel || '제품'}: ${p.b} ${p.n} (${p.t})\n` + rows.map(r => `· ${r.l}: ${r.v}`).join('\n') + `\n\n※ 최종 사이즈·가격은 실측 후 안내`;
    return { n: (/^\d{4,}$/.test(p.n) && p.t ? p.t + " " + p.n : p.n), sub: `${p.b} · ${p.t}`, img: p.img, home: `${MOODS[mood].n} 추천 세트`, text, ans: {}, rows, pkg: true };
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

  // 세미 인테리어 등급 (2026-12 시세 정리·34평 커튼 패키지 기준). 가격 표시는 대표 확정 후 SHOW_PRICE로 켬
  const SHOW_PRICE = false;
  const LSET = { n: '데코브라이트 거실 기본 세트', total: 155, items: [['우물 (PVC몰드)', 55], ['TV·소파 다운라이트 6개', 18], ['커튼박스', 10], ['실링팬', 32], ['배선', 10], ['우물 도배', 30]] };
  const TIERS = [
    { id: 'eco', ph: 'case/c05.jpg', n: '가성비', c: '#5aa9b6', d: '꼭 필요한 것만, 깔끔하게', curtain: ['도톰 차르르 쉬폰 나비주름', '기본 암막 평주름', '기본 콤비 블라인드'], wall: '전체 실크, LX 디아망 화이트', bath: '한샘 이지바스 3, 기존 타일 위 시공', kitchen: '한샘 ML100 밀란', light: '거실 기본 세트: 우물, 다운라이트 6개, 커튼박스, 실링팬', cp: 68,
      over: { light: [/e-set/], kitchen: [/ML100/], bath: [/H-이지바스3/], wall: [/내추럴 린넨/] } },
    { id: 'mid', ph: 'case/c03.jpg', n: '중급', c: '#3d8e9c', d: '균형 잡힌 기본 + 간접조명', curtain: ['도톰 촘촘 차르르 쉬폰 나비주름', '친환경 암막 평주름', '기본 콤비 블라인드'], wall: '전체 실크, LX 디아망 베이지 계열', bath: '한샘 이지바스 5, 선반·유리 파티션 포함', kitchen: '한샘 EO300 유로, 인조대리석 상판', light: '풀 패키지: 우물 간접등 두 줄, 커튼박스, 실링팬', cp: 76,
      over: { light: [/e-full/], kitchen: [/EO300/], bath: [/H-이지바스5/], wall: [/린넨 캔버스/] } },
    { id: 'high', ph: 'case/c00.jpg', n: '고급', c: '#2a6f7c', d: '한 단계 위 자재와 요즘 트렌드 천장', curtain: ['도톰 촘촘 차르르 쉬폰 나비주름', '프리미엄 암막 평주름', '고급 항균 콤비 블라인드'], wall: '전체 실크, LX 디아망 부클', bath: '영림 바스 패키지', kitchen: '한샘 EO700 유로', light: '요즘 트렌드 천장: 무몰딩, 간접조명 두 줄, 실링팬', cp: 93,
      over: { light: [/e-trend/], kitchen: [/EO700/], bath: [/영림 바스/], wall: [/부클/] } },
    { id: 'prem', ph: 'case/c12.jpg', n: '프리미엄', c: '#0f5f6d', d: '욕실 전체 철거와 상위 자재, 호텔 같은 마감', curtain: ['쉬폰 나비주름 + 친환경 암막 평주름', '프리미엄 암막 평주름', '고급 항균 콤비 블라인드'], wall: '전체 실크, LX 디아망 베이지 계열, 벽 보수 포함', bath: '영림 아펠 바스, 욕실 전체 철거 후 방수', kitchen: '영림 하이엔드', light: 'VIP 패키지: 풀 패키지에 현관 센서등, 방 다운라이트 추가', cp: 136,
      over: { light: [/e-vip/], kitchen: [/하이엔드/], bath: [/영림 아펠 바스|H-에디트/], wall: [/린넨 캔버스/] } }
  ];

  // 예상 금액대 (만 원): 도배(전체 실크)·욕실 1칸·주방 시세(2026-12 내부 정리) + 조명 세트 155 + 커튼(34평 기존가). 실측 후 최종 확정
  const PYG = id => /^59/.test(id) ? 25 : /^72/.test(id) ? 29 : /^84/.test(id) ? 34 : 40;
  const MK = { 25: { wall: [150, 210], kit: [[180, 250], [260, 350], [350, 480], [430, 660]] }, 29: { wall: [170, 240], kit: [[250, 330], [350, 450], [480, 650], [560, 830]] }, 34: { wall: [195, 260], kit: [[250, 330], [350, 450], [480, 650], [560, 830]] }, 40: { wall: [220, 280], kit: [[350, 450], [480, 620], [650, 900], [730, 1080]] } };
  const BATH = [[160, 220], [220, 290], [330, 450], [450, 650]], WALLADD = [[0, 0], [0, 0], [0, 0], [10, 30]];
  function estimate(planId, tierId) { const g = PYG(planId || '84A'), i = TIERS.findIndex(t => t.id === tierId), m = MK[g]; if (i < 0) return null; const cur = g === 34 ? TIERS[i].cp : 0;
    const lo = m.wall[0] + WALLADD[i][0] + BATH[i][0] + m.kit[i][0] + LSET.total + cur, hi = m.wall[1] + WALLADD[i][1] + BATH[i][1] + m.kit[i][1] + LSET.total + cur;
    const r10 = v => Math.round(v / 10) * 10; return { lo: r10(lo), hi: r10(hi), py: g, curtain: g === 34 } }
  const TIER_CATS = ['curtain', 'wall', 'bath', 'kitchen', 'light'];
  async function applyTier(tierId, planId, mood, onStep) {
    const T = TIERS.find(x => x.id === tierId); mood = mood || 'wood'; const items = {};
    for (const k of TIER_CATS) { onStep && onStep(k); const C = await load(k); const ch = choose(C, k, mood, (T.over || {})[k]); if (!ch) continue; const it = item(C, k, ch, mood);
      it.home = `세미 인테리어 ${T.n}`; it.text = it.text.replace(`${MOODS[mood].n} 추천`, `세미 인테리어 ${T.n}`);
      if (k === 'curtain') it.rows = [{ l: '거실', v: T.curtain[0] }, { l: '안방', v: T.curtain[1] }, { l: '작은방 2곳', v: T.curtain[2] }, ...it.rows.filter(r => r.img)];
      if (k === 'light') it.rows.unshift({ l: '세트 구성', v: ch.p.id === 'e-set' ? LSET.items.map(x => x[0]).join(', ') : (ch.p.d || '').replace(/ · /g, ', ') });
      const add = { wall: T.wall, bath: T.bath, kitchen: T.kitchen, light: T.light }[k]; if (add) it.rows.unshift({ l: T.n + ' 구성', v: add });
      if (k === 'light' && window.ELEC && window.PLANS) { const pl = PLANS.find(x => x.id === planId) || PLANS.find(x => x.id === '84A'); if (pl) { const L = ELEC.suggest(pl, ch.p.id); it.layout = { plan: pl.id, items: L }; it.rows.push({ l: '천장 배치', v: ELEC.text(L) }) } }
      const abs = u => u ? new URL(u, location.href).href : ''; it.k = k; it.img = abs(it.img); it.rows.forEach(r => { if (r.img) r.img = abs(r.img) }); items[k] = it }
    const P = { list: TIER_CATS.slice(), items, plan: planId || '84A', t: Date.now(), pkg: { set: 'tier', mood }, tier: tierId };
    try { localStorage.setItem('dih_plan_v1', JSON.stringify(P)) } catch (e) { }
    return P;
  }
  window.PKG = { MOODS, SETS, R, choose, item, apply, load, itemsOf, TIERS, TIER_CATS, applyTier, SHOW_PRICE, LSET, estimate };
})();
