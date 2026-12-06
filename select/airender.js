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
    let k;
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
      const k = /4000K|주백/.test(rows(I.light)) ? '4000K neutral' : /6500K|주광/.test(rows(I.light)) ? '6000K cool' : '3000K warm';
      L.push(`Ceiling: recessed cove (indirect) LED lighting around the ceiling with slim downlights, ${k} light, turned on and glowing softly.`);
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
    if (!pw) { pw = (prompt('AI 실사 비밀번호를 넣어 주세요') || '').trim(); if (!pw) throw new Error('비밀번호를 넣어야 그릴 수 있어요'); }
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = dataURL; });
    const { prompt, refs } = build(P, mode);
    const r = await fetch(RENDER_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-pw': pw }, body: JSON.stringify({ image: dataURL, refs, prompt, wh: { w: im.width, h: im.height } }) });
    const d = await r.json().catch(() => ({}));
    if (d.pw) { try { sessionStorage.removeItem(PWK); } catch (e) {} throw new Error('비밀번호가 맞지 않아요'); }
    if (!r.ok || !d.url) throw new Error(d.err || ('오류 ' + r.status));
    try { sessionStorage.setItem(PWK, pw); } catch (e) {}
    return d.url;
  }
  return { run, build, ready: () => !!RENDER_URL };
})();
