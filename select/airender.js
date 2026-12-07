/* 데코인홈 AI 실사 렌더 (직원 시험판)
   RENDER_URL: Cloudflare Worker 주소. 비어 있으면 버튼이 '준비 중'으로 보인다. */
window.AIR = (() => {
  const RENDER_URL = '';
  const KO = [[/쉬폰|시폰/, 'sheer chiffon curtains, light passing softly through, soft wave pleats'], [/암막/, 'thick opaque blackout curtains with even pinch pleats'], [/린넨/, 'linen-texture curtains'], [/콤비/, 'combi (zebra) roller blinds with alternating sheer and solid bands'], [/허니콤/, 'honeycomb cellular shades'], [/알루미늄/, 'slim aluminum venetian blinds'], [/우드/, 'natural wood venetian blinds'], [/롤/, 'plain roller blinds'], [/커튼/, 'full-length fabric curtains']];
  const COL = [[/화이트|백색|스노우/, 'white'], [/아이보리/, 'ivory'], [/크림|오트/, 'warm cream'], [/베이지/, 'beige'], [/그레이|회색/, 'light gray'], [/차콜/, 'charcoal'], [/브라운|월넛/, 'brown'], [/네이비/, 'navy'], [/그린|올리브/, 'sage green'], [/핑크/, 'dusty pink']];
  const en = (s, T) => { for (const [re, v] of T) if (re.test(s || '')) return v; return ''; };
  const abs = u => u && !/^(https?:|data:)/.test(u) ? new URL(u, location.href).href : u;
  const rows = it => (it && it.rows || []).map(r => r.l + ' ' + r.v).join(' / ');

  function build(P, mode) {
    const I = (P && P.items) || {}, refs = [], L = [];
    L.push('Photorealistic edit of the room in image 1.');
    L.push('Keep the exact camera angle, perspective, walls, ceiling, windows, doors, floor and all furniture exactly where they are. Change only finishes and light.');
    const add = u => { u = abs(u); if (!u || refs.length >= 3 || !/^https:\/\/decoinhome\.github\.io\//.test(u)) return 0; refs.push(u); return refs.length + 1; };
    let k, k2;
    if (I.wall && (mode === 'liv' || mode === 'wall')) {
      const c = en(I.wall.n + ' ' + rows(I.wall), COL) || 'warm white';
      L.push(`Walls: ${c} silk wallpaper with a subtle fine texture` + ((k = add(I.wall.img)) ? `, matching the wallpaper sample in image ${k}` : '') + '. Keep it clean and even, no stains or blotches.');
    }
    if (I.curtain && mode === 'liv') {
      const t = (I.curtain.n || '') + ' ' + rows(I.curtain);
      const live = (I.curtain.rows || []).find(r => r.l === '거실');
      const kind = en(live ? live.v : t, KO) || 'full-length fabric curtains';
      const c = en(t, COL) || 'beige';
      L.push(`Windows: ${c} ${kind}, hung from a hidden ceiling curtain pocket, floor length, covering the full window width with natural soft folds` + ((k = add(I.curtain.img)) ? `, fabric like image ${k}` : '') + '.');
    }
    if (I.light && mode === 'liv') {
      const LY = ((I.light.layout || {}).items || []), cnt = x => LY.filter(i => i.t === x).length;
      const PKD = { '요즘 트렌드': '무몰딩 간접조명 2줄 실링팬 커튼박스', '우물 패키지': '우물', '거실 간접등': '우물 커튼박스 T5 간접', '실링팬 패키지': '실링팬 우물 커튼박스 T5', '풀 패키지': '실링팬 우물 두 줄 커튼박스 T5', 'VIP': '실링팬 우물 두 줄 커튼박스 T5', '거실 기본 세트': '우물 커튼박스 실링팬' };
      const extra = Object.keys(PKD).filter(k => (I.light.n || '').includes(k)).map(k => PKD[k]).join(' ');
      const t = [I.light.n, I.light.sub, I.light.text, rows(I.light), extra, cnt('well') ? '우물' : '', cnt('fan') ? '실링팬' : '', cnt('cbox') ? '커튼박스' : '', cnt('line') ? '라인' : '', cnt('down') ? `다운라이트 ${cnt('down')}개` : ''].join(' ');
      const k = /4000K|주백/.test(t) ? '4000K neutral white' : /6500K|6000K|주광/.test(t) ? '6000K cool white' : '3000K warm';
      const P = [];
      if (/무몰딩/.test(t)) P.push('a clean flush ceiling with no crown molding');
      if (/우물/.test(t)) P.push(`a recessed tray (coffered) ceiling in the center with ${/두 줄|2줄/.test(t) ? 'two lines of' : 'a'} hidden LED cove light glowing softly`);
      else if (/간접/.test(t)) P.push('hidden LED cove lighting along the ceiling edge');
      if (/커튼박스/.test(t)) P.push('a hidden curtain pocket in the ceiling along the window wall' + (/커튼박스[^·]*간접|T5/.test(t) ? ' with a soft LED light line' : ''));
      const dl = (t.match(/다운라이트\s*(\d+)\s*개/) || [])[1];
      if (/다운라이트/.test(t)) P.push(`${dl || 6} slim recessed round downlights above the TV wall and sofa area`);
      if (/실링팬/.test(t)) P.push('a modern minimal white ceiling fan with an integrated light at the center');
      const dim = (t.match(/(\d{3,4})\s*[×x]\s*(\d{2,4})/) || []);
      if (/메인등|거실등|스키니|스윙엣지|수퍼슬림|셀레네/.test(t) && !/시공 패키지/.test(t)) P.push(`a slim flat LED ceiling panel light${dim[1] ? ` about ${dim[1]}×${dim[2]} mm` : ''} as the main light` + ((k2 = add(I.light.img)) ? `, design like image ${k2}` : ''));
      if (/B2400|B1200|B600|라인/.test(t)) P.push('a long slim linear LED bar light');
      const REF = /무몰딩/.test(t) && /라운드/.test(t) ? 'real/tongyeong-a1.jpg' : /무몰딩/.test(t) ? 'real/sacheon-mm-a0.jpg' : /우물/.test(t) ? 'real/gamgye-a0.jpg' : '';
      let k3; if (REF && (k3 = add(REF))) P.push(`ceiling shape and indirect lighting finished like the real DECO IN HOME project photo in image ${k3}`);
      else if (!k2 && (k2 = add(I.light.img))) P.push(`overall ceiling lighting style like image ${k2}`);
      L.push(`Lighting (all turned on, ${k} light): ` + (P.length ? P.join('; ') : 'recessed cove lighting with slim downlights') + '. Keep the light realistic and soft, no glare, no flares.');
    }
    if (I.kitchen && mode === 'kit') {
      const c = en(I.kitchen.n + ' ' + rows(I.kitchen), COL) || 'warm white';
      L.push(`Kitchen cabinet doors refinished in ${c} matte film` + ((k = add(I.kitchen.img)) ? `, like image ${k}` : '') + '. Countertop light stone.');
    }
    if (I.jungmun && mode === 'door') {
      L.push(`Add a slim frame glass entrance middle door (sliding) at the entry hallway` + ((k = add(I.jungmun.img)) ? `, design like image ${k}` : '') + '.');
    }
    L.push('Bright, natural, interior-magazine photo, soft daylight, true colors, no CG look, no text, no logos, no people.');
    return { prompt: L.join('\n'), refs };
  }

  const PWK = 'dih_air_pw';
  async function run(dataURL, P, mode) {
    if (!RENDER_URL) throw new Error('AI 실사 서버 연결 전이에요 (설정 대기)');
    let pw = ''; try { pw = sessionStorage.getItem(PWK) || ''; } catch (e) {}
    if (!pw) { pw = (window.prompt('AI 실사 비밀번호를 넣어 주세요') || '').trim(); if (!pw) throw new Error('비밀번호를 넣어야 그릴 수 있어요'); }
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = dataURL; });
    const { prompt, refs } = build(P, mode);
    const r = await fetch(RENDER_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-pw': pw }, body: JSON.stringify({ image: dataURL, refs, prompt, wh: { w: im.width, h: im.height } }) });
    const d = await r.json().catch(() => ({}));
    if (d.pw) { try { sessionStorage.removeItem(PWK); } catch (e) {} throw new Error('비밀번호가 맞지 않아요'); }
    if (!r.ok || !d.url) throw new Error(d.err || ('오류 ' + r.status));
    try { sessionStorage.setItem(PWK, pw); } catch (e) {}
    return d.url;
  }
  async function toData(src, max = 1600) {
    const im = await new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .9);
  }
  const CK = 'dih_air_cache';
  async function runSrc(src, P, mode) {
    const key = JSON.stringify([src, mode, build(P, mode).prompt]);
    try { const m = JSON.parse(sessionStorage.getItem(CK) || '{}'); if (m[key]) return m[key]; } catch (e) {}
    const u = await run(await toData(src), P, mode);
    try { const m = JSON.parse(sessionStorage.getItem(CK) || '{}'); m[key] = u; sessionStorage.setItem(CK, JSON.stringify(m)); } catch (e) {}
    return u;
  }
  return { run, runSrc, build, ready: () => !!RENDER_URL };
})();
