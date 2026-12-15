'use strict';

const scope = self.registration.scope;
const slot = new URL('ours/model3/m20d-last-photo', scope).href;
const pathname = new URL(scope).pathname;
const publicPhoto = /^\/modelhouse\/(?:e\/)?customer\//i.test(pathname);
const oldCache = 'decoin-modelhouse-last-v1:' + pathname;
const cacheName = publicPhoto ? 'decoin-modelhouse-last-v2:' + pathname : oldCache;
const robots = 'noai, noimageai, noindex, nofollow';
const copyright = '© 2026 주식회사 데코인홈. 모든 권리 보유. 무단 복제·배포·AI 학습 이용 금지';
const room = /^(?:img\/curtain\/(?:bg-site|bg|gallery)\/|ours\/modelhouse20-c\/(?:small|medium)\/(?:bg-site|bg|gallery)\/)(?:[a-z\d_-]+\/)*[a-z\d_-]+\.jpg$/i;
const casePhoto = /^ours\/model3\/photos\/(?:case_\d{4}|[a-f\d]{16})\.jpg$/;
const maxBytes = 3 * 1024 * 1024;
const keep = 7 * 86_400_000;
let lastJob = 0;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((publicPhoto ? caches.delete(oldCache) : Promise.resolve()).then(() => self.clients.claim())));

function source(value) {
  if (typeof value !== 'string' || !value.startsWith(scope)) return null;
  const url = new URL(value);
  const relative = url.href.split('?')[0].slice(scope.length);
  if (url.hash || !(room.test(relative) && !url.search || casePhoto.test(relative) && ['', '?size=small'].includes(url.search))) return null;
  if (casePhoto.test(relative)) url.search = 'size=small';
  return url;
}

async function previous() {
  const cache = await caches.open(cacheName);
  const last = await cache.match(slot);
  if (!last || Date.now() - Number(last.headers.get('X-M20D-At')) <= keep) return last;
  await cache.delete(slot);
}

async function remember(url, job) {
  try {
    const last = await previous();
    if (last?.headers.get('X-M20D-Source') === url.href) return;
    const response = await fetch(url, { redirect: 'error', credentials: 'same-origin' });
    if (response.status !== 200 || !/^image\/jpeg\b/i.test(response.headers.get('Content-Type') || '') ||
        Number(response.headers.get('Content-Length')) > maxBytes || job !== lastJob) return;
    const content = await response.blob();
    if (!content.size || content.size > maxBytes || job !== lastJob) return;
    const cache = await caches.open(cacheName);
    if (job !== lastJob) return;
    await cache.put(slot, new Response(content, { headers: {
      'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': robots,
      'X-M20D-Source': url.href, 'X-M20D-At': String(Date.now())
    } }));
  } catch { /* The already prepared photo remains available. */ }
}

self.addEventListener('message', event => {
  if (!event.source?.url.startsWith(scope) || event.data?.type !== 'm20d-room-photo') return;
  const url = source(event.data.url);
  if (url) event.waitUntil(remember(url, ++lastJob));
});

function offline(photo) {
  const content = photo ? `<h2>마지막으로 본 사진</h2><img src="${slot}" alt="마지막으로 본 모델하우스 사진">` :
    '<p>이 기기에 보관된 사진이 없어요.</p>';
  return new Response(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
    <meta name="robots" content="${robots}">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>모델하우스 연결 확인</title>
    <style>html{color-scheme:light dark}body{max-width:960px;margin:auto;padding:24px 18px;font:16px/1.55 system-ui,sans-serif}
    img{display:block;max-width:100%;max-height:70vh;object-fit:contain;border-radius:12px}
    a{display:inline-block;color:inherit;padding:12px 0}h1{font-size:1.6rem}h2{font-size:1.2rem}</style></head>
    <body><main><h1>연결을 확인해 주세요</h1>${content}
    <a href="${scope}">모델하우스 다시 열기</a><footer><small>${copyright}</small></footer></main></body></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': robots,
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'"
    }
  });
}

async function onePhoto() {
  const last = await previous();
  if (!last) return new Response(null, { status: 404, headers: { 'X-Robots-Tag': robots } });
  const url = source(last.headers.get('X-M20D-Source'));
  if (!url) return new Response(null, { status: 404, headers: { 'X-Robots-Tag': robots } });
  try {
    const result = await fetch(url, { method: 'HEAD', cache: 'no-store', redirect: 'error' });
    if (result.status === 404 || result.status === 401 || result.status === 403) {
      const cache = await caches.open(cacheName);
      const current = await cache.match(slot);
      if (current?.headers.get('X-M20D-Source') === url.href) await cache.delete(slot);
      return new Response(null, { status: result.status, headers: { 'X-Robots-Tag': robots } });
    }
  } catch { /* An offline opening can display the previously fetched image. */ }
  return last;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.url === slot && request.destination === 'image') {
    event.respondWith(onePhoto());
  } else if (request.mode === 'navigate' && (request.url.split('?')[0] === scope || request.url.split('?')[0] === scope + 'index.html')) {
    const fallback = async () => offline(await previous().catch(() => null));
    const showLast = new URL(request.url).searchParams.get('last-photo') === '1';
    event.respondWith(self.navigator.onLine && !showLast ? fetch(request, { cache: 'no-store' }).catch(fallback) : fallback());
  }
});
