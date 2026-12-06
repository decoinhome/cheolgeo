// 데코인홈 AI 실사 렌더 중계 서버 (Cloudflare Worker)
// FAL_KEY 는 Cloudflare 비밀값(Secret)으로만 넣는다. 코드에 넣지 않는다.
const ALLOW = ['https://decoinhome.github.io', 'http://localhost:8765'];
const MODEL = 'https://fal.run/bytedance/seedream/v5.5/edit';
const cors = o => ({ 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type,x-pw', 'Vary': 'Origin' });

export default {
  async fetch(req, env) {
    const o = req.headers.get('origin') || '';
    if (!ALLOW.includes(o)) return new Response('forbidden', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(o) });
    if (req.method !== 'POST') return new Response('no', { status: 405, headers: cors(o) });
    if (!env.FAL_KEY) return json({ err: 'FAL_KEY 비밀값이 없어요' }, 500, o);
    if (!env.RENDER_PW || req.headers.get('x-pw') !== env.RENDER_PW) return json({ err: '비밀번호가 맞지 않아요', pw: 1 }, 401, o);

    // 하루 사용 한도 (KV 연결 시에만)
    const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    const cap = +(env.DAILY_CAP || 60);
    if (env.CNT) {
      const n = +(await env.CNT.get(day) || 0);
      if (n >= cap) return json({ err: `오늘 사용 한도(${cap}장)를 다 썼어요` }, 429, o);
      await env.CNT.put(day, String(n + 1), { expirationTtl: 172800 });
    }

    let b; try { b = await req.json(); } catch { return json({ err: 'bad json' }, 400, o); }
    const { image, refs = [], prompt } = b || {};
    if (typeof image !== 'string' || !image.startsWith('data:image/') || image.length > 4_500_000) return json({ err: '사진이 없거나 너무 커요' }, 400, o);
    if (typeof prompt !== 'string' || prompt.length > 3000) return json({ err: 'prompt' }, 400, o);
    const R = refs.filter(u => typeof u === 'string' && /^https:\/\/decoinhome\.github\.io\//.test(u)).slice(0, 3);

    const r = await fetch(MODEL, {
      method: 'POST',
      headers: { Authorization: 'Key ' + env.FAL_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, image_urls: [image, ...R], image_size: sz(b.wh), num_images: 1, output_format: 'jpeg' })
    });
    const t = await r.text();
    if (!r.ok) return json({ err: 'fal ' + r.status, detail: t.slice(0, 300) }, 502, o);
    let d; try { d = JSON.parse(t); } catch { return json({ err: 'fal 응답 오류' }, 502, o); }
    const url = d.images && d.images[0] && d.images[0].url;
    return url ? json({ url }, 200, o) : json({ err: '결과 없음' }, 502, o);
  }
};
function json(x, s, o) { return new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...cors(o) } }); }
function sz(wh) {
  if (!wh || !(wh.w > 0) || !(wh.h > 0)) return 'auto_2K';
  const r = wh.w / wh.h, A = 2400000; // 1.5K 요금 구간(최대 2,601,123px) 안
  let w = Math.round(Math.sqrt(A * r) / 16) * 16, h = Math.round(Math.sqrt(A / r) / 16) * 16;
  return { width: w, height: h };
}
