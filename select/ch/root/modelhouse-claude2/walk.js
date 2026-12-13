/* 셀프시안 engine.js 영상 인코더 재사용 */
(() => {
  'use strict';
  const stopped = () => new DOMException('입력이 바뀌어 영상 만들기를 중단했습니다.', 'AbortError');
  function ensureCurrent(current) {
    if (!current()) throw stopped();
  }
  function bounded(job, current, ms, message) {
    return new Promise((resolve, reject) => {
      let settled = false;
      function finish(callback, result) {
        if (settled) return;
        settled = true; clearTimeout(deadline); clearInterval(check); callback(result);
      }
      const deadline = setTimeout(() => finish(reject, new Error(message)), ms);
      const check = setInterval(() => { if (!current()) finish(reject, stopped()); }, 100);
      Promise.resolve(job).then(value=>finish(resolve,value),err=>finish(reject,err));
    });
  }
  function formats(audio) {
    if (typeof MediaRecorder !== 'function' || !HTMLCanvasElement.prototype.captureStream) return [];
    const sets = audio
      ? [['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', 'video/mp4;codecs=avc1,mp4a.40.2'], ['video/webm;codecs="vp8,opus"', 'video/webm']]
      : [['video/mp4;codecs="avc1.42E01E"', 'video/mp4;codecs=avc1'], ['video/webm;codecs="vp8"', 'video/webm']];
    return sets.map(set => set.find(type => { try { return MediaRecorder.isTypeSupported(type); } catch { return false; } })).filter(Boolean);
  }
  async function audioSource(file, resources, seconds, current) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('이 브라우저에서는 선택한 음악을 영상에 넣을 수 없습니다.');
    const ac = resources.audio = new Audio();
    try {
      await bounded(ac.resume(), current, 4500, '오디오를 시작하지 못했습니다. 음악을 선택한 후 다시 실행해 주세요.');
      const bytes = await bounded(file.arrayBuffer(), current, 8000, '음악 파일을 읽지 못했습니다.');
      const buffer = await bounded(ac.decodeAudioData(bytes), current, 12000, '음악 파일을 해석하지 못했습니다.');
      ensureCurrent(current);
      const dest = ac.createMediaStreamDestination(), gain = ac.createGain();
      const source = resources.source = ac.createBufferSource();
      resources.audioTracks = dest.stream.getAudioTracks();
      if (!resources.audioTracks.length) throw new Error('음악 트랙을 만들지 못했습니다.');
      source.buffer = buffer;
      source.connect(gain); gain.connect(dest);
      const now = ac.currentTime, attack = Math.min(1.2, seconds / 3);
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(0.5, now + attack);
      gain.gain.setValueAtTime(0.5, now + Math.max(attack, seconds - 2.5)); gain.gain.linearRampToValueAtTime(0, now + seconds);
      resources.audioTracks.forEach(t => resources.stream.addTrack(t));
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      throw new Error('선택한 음악을 녹음할 수 없습니다. 음악 파일을 확인하고 다시 시도해 주세요.');
    }
  }
  function startCapture(canvas, resources) {
    let stream = resources.stream = canvas.captureStream(0);
    let track = stream.getVideoTracks()[0];
    if (!track || typeof track.requestFrame !== 'function') {
      stream.getTracks().forEach(t => t.stop());
      stream = resources.stream = canvas.captureStream(30); track = stream.getVideoTracks()[0];
      if (!track) throw new Error('영상 프레임을 캡처할 수 없습니다.');
      return () => {};
    }
    return () => track.requestFrame();
  }
  function record(recorder, frame, seconds, current, source, progress) {
    return new Promise((resolve, reject) => {
      let timer, finishTimer, settled = false, stopping = false, started = false;
      const pieces = [], begin = performance.now();
      function finish(err, blob) {
        if (settled) return;
        settled = true; clearTimeout(timer); clearTimeout(finishTimer);
        recorder.onerror = recorder.onstop = recorder.onstart = recorder.ondataavailable = null;
        if (err) reject(err); else resolve(blob);
      }
      recorder.onstart = () => { started = true; };
      recorder.onerror = () => finish(new Error('브라우저가 녹화를 계속할 수 없습니다.'));
      recorder.ondataavailable = event => { if (event.data?.size) pieces.push(event.data); };
      recorder.onstop = () => {
        if (!current()) return finish(stopped());
        if (!stopping || !pieces.length) return finish(new Error('완성된 영상 프레임이 없습니다.'));
        const type = (pieces[0].type || recorder.mimeType).split(';')[0];
        finish(null, new Blob(pieces, {type}));
      };
      function tick() {
        try {
          ensureCurrent(current);
          const t = (performance.now() - begin) / 1000;
          frame(Math.min(seconds, t));
          progress?.(Math.min(0.99, t / seconds));
          if (t >= seconds + 0.15) {
            stopping = true; recorder.stop();
            finishTimer = setTimeout(() => finish(new Error('영상 마무리 응답이 없습니다.')), 6000);
          } else if (!started && !pieces.length && t > 4.0) {
            finish(new Error('브라우저가 첫 영상 프레임을 받지 못했습니다.'));
          } else timer = setTimeout(tick, Math.max(1, 1000 / 30 - (performance.now() - (begin + 1000 * t))));
        } catch (err) { finish(err); }
      }
      try { recorder.start(500); if (source) source.start(); tick(); } catch (err) { finish(err); }
    });
  }
  async function readable(blob, canvas, duration, current) {
    const header = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    const mp4 = header.length >= 8 && String.fromCharCode(...header.slice(4, 8)) === 'ftyp';
    const webm = header[0] === 0x1a && header[1] === 0x45 && header[2] === 0xdf && header[3] === 0xa3;
    if (!(blob.type === 'video/mp4' && mp4 || blob.type === 'video/webm' && webm)) throw new Error('영상 파일 형식을 확인할 수 없습니다.');
    const video = document.createElement('video'), url = URL.createObjectURL(blob);
    video.preload = 'auto'; video.muted = true; video.playsInline = true;
    try {
      const firstFrame = new Promise((resolve,reject) => {
        video.onloadeddata = resolve; video.onerror = () => reject(new Error('영상의 첫 장면을 읽을 수 없습니다.'));
        video.src = url;
      });
      await bounded(firstFrame, current, 5000, '영상의 첫 장면을 확인할 수 없습니다.');
      if (video.videoWidth !== canvas.width || video.videoHeight !== canvas.height ||
          Number.isFinite(video.duration) && video.duration < Math.max(0.1, duration - 1))
        throw new Error('영상의 크기 또는 재생 시간이 예상과 다릅니다.');
    } finally {
      video.onloadeddata = video.onerror = null; video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url);
    }
  }
  async function attempt(opts, mime) {
    const {canvas, drawFrame, duration, musicFile, isCurrent, onProgress} = opts;
    const resources = {};
    try {
      ensureCurrent(isCurrent);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('영상 그림을 그릴 수 없습니다.');
      const request = startCapture(canvas, resources);
      if (musicFile) await audioSource(musicFile, resources, duration, isCurrent);
      ensureCurrent(isCurrent);
      const rec = resources.rec = new MediaRecorder(resources.stream, {mimeType:mime,videoBitsPerSecond:(opts.bitrate||8000000)});
      const blob = await record(rec, t => { drawFrame(ctx, t); request(); }, duration, isCurrent, resources.source, onProgress);
      await readable(blob, canvas, duration, isCurrent); ensureCurrent(isCurrent); onProgress?.(1); return blob;
    } finally {
      if (resources.rec && resources.rec.state !== 'inactive') { try { resources.rec.stop(); } catch {} }
      if (resources.source) { try { resources.source.stop(); } catch {} resources.source.disconnect(); }
      resources.stream?.getTracks().forEach(t => t.stop()); resources.audioTracks?.forEach(t => t.stop());
      if (resources.audio && resources.audio.state !== 'closed') resources.audio.close().catch(() => {});
    }
  }
  async function encode(opts) {
    if (!(opts?.canvas instanceof HTMLCanvasElement) || typeof opts.drawFrame !== 'function' ||
        !Number.isFinite(opts.duration) || opts.duration <= 0) throw new Error('영상 제작 정보를 확인해 주세요.');
    const params = {...opts, isCurrent:opts.isCurrent || (() => true)};
    let last;
    for (const type of formats(!!opts.musicFile)) {
      ensureCurrent(params.isCurrent); params.onProgress?.(0);
      try { return await attempt(params, type); } catch (err) { if (err.name === 'AbortError') throw err; last = err; }
    }
    if (opts.musicFile) throw new Error(last?.message?.includes('음악') ? last.message : '선택한 음악을 포함한 영상을 만들 수 없습니다. 음악을 확인하고 다시 시도해 주세요.');
    throw last || new Error('이 브라우저는 영상 녹화를 지원하지 않습니다.');
  }
  window.DecoNativeVideo = {encode};
})();
/* 방별 원단 선택 → '걸어가며 보기' 영상 (Claude2, 2026-11-26)
   캔버스에 방 사진 + 고른 원단을 그리고, 천천히 다가가는 확대·좌우 흔들림·방에서 방으로 넘김(1인칭)으로 15~40초 재생한다.
   녹화는 셀프시안 engine.js 의 DecoNativeVideo.encode(캔버스 + MediaRecorder)를 그대로 쓰고, 없으면 같은 방식의 간단한 녹화를 쓴다.
   만든 영상은 이 기기에만 있다(서버로 올리지 않음). 저장·보내기는 직원이 직접 누른다. */
(() => {
  'use strict';
  if (window.Claude2Walk) return;
  const F = () => window.Claude2Fabric;
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const INTRO = 2.2, OUTRO = 2.6, CROSS = 1.1;

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) if (child) node.append(child);
    return node;
  };
  const button = (text, action, className = '') => el('button', { type: 'button', class: className, text, onclick: action });

  // 방마다 머무는 시간: 전체 15~40초 안에 들도록 맞춘다.
  function plan(stops) {
    const count = Math.max(1, stops.length);
    const each = Math.max(4.2, Math.min(9, (Math.min(40, Math.max(15, 6.5 * count + INTRO + OUTRO)) - INTRO - OUTRO + CROSS * (count - 1)) / count));
    let t = INTRO;
    const segments = stops.map((stop, i) => { const s = { ...stop, start: t, dur: each, i }; t += each - (i < count - 1 ? CROSS : 0); return s; });
    const total = Math.min(40, Math.max(15, t + OUTRO));
    return { segments, total };
  }

  // 창이 오른쪽 사진 카드(세로 화면은 아래 카드)와 겹치지 않는 자리에서 천천히 다가간다.
  function camera(segment, u, room, w, h) {
    const view = F().framing(w, h, room, true);
    const k = ease(u);
    const side = segment.i % 2 ? -1 : 1;
    return {
      scale: view.base + (view.max - view.base) * k,
      cx: view.cx + side * .008 * (1 - k) + .003 * Math.sin(u * Math.PI * 3.2),
      cy: view.cy + .02 * (1 - k) + .004 * Math.sin(u * Math.PI * 6.4),
      ax: view.ax, ay: view.ay
    };
  }

  function label(ctx, w, h, lines, alpha = 1) {
    const unit = Math.min(w, h) / 720;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${Math.round(28 * unit)}px system-ui, "Malgun Gothic", sans-serif`;
    const pad = 16 * unit;
    const widths = lines.map(line => ctx.measureText(line).width);
    const boxW = Math.max(...widths) + pad * 2, lineH = 38 * unit, boxH = lineH * lines.length + pad;
    const x = 24 * unit, y = h > w ? 40 * unit : h - boxH - 64 * unit;
    ctx.fillStyle = 'rgba(20,16,12,.62)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, boxW, boxH, 12 * unit) : ctx.rect(x, y, boxW, boxH); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'top';
    lines.forEach((line, i) => ctx.fillText(line, x + pad, y + pad / 2 + i * lineH + 4 * unit));
    ctx.font = `400 ${Math.round(18 * unit)}px system-ui, "Malgun Gothic", sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fillText('© 2026 주식회사 데코인홈 · 참고용 화면', x, h > w ? y + boxH + 12 * unit : h - 36 * unit);
    ctx.restore();
  }

  function title(ctx, w, h, text, sub, alpha) {
    const unit = Math.min(w, h) / 720;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(20,16,12,.48)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(48 * unit)}px system-ui, "Malgun Gothic", sans-serif`;
    ctx.fillText(text, w / 2, h / 2 - 26 * unit);
    ctx.font = `400 ${Math.round(26 * unit)}px system-ui, "Malgun Gothic", sans-serif`;
    ctx.fillText(sub, w / 2, h / 2 + 34 * unit);
    ctx.restore();
  }

  // t초 장면 하나를 그린다.
  function frame(ctx, w, h, spec, t) {
    const { segments, total } = spec;
    ctx.fillStyle = '#14100c';
    ctx.fillRect(0, 0, w, h);
    const active = segments.filter(s => t >= s.start - (s.i ? 0 : INTRO) && t < s.start + s.dur + (s.i === segments.length - 1 ? OUTRO + 1 : 0));
    for (const s of active) {
      const local = (t - s.start) / s.dur;
      const u = Math.max(0, Math.min(1, local));
      const alpha = 1;
      const next = segments[s.i + 1];
      if (next && t > next.start + CROSS / 2) continue; // 넘김 뒤쪽 절반은 다음 방만
      if (s.i && t < s.start + CROSS / 2) continue; // 넘김 앞쪽 절반은 앞 방만
      const cam = camera(s, u, s.room, w, h);
      F().drawRoom(ctx, w, h, s.image, s.room, s.fabric, cam, alpha);
      const show = Math.min(ease((t - s.start - (s.i ? CROSS / 2 : 0)) / .7), next ? 1 - ease((t - next.start) / (CROSS * .6)) : 1);
      if (show > 0) {
        label(ctx, w, h, [s.room.name, s.fabricName], show * alpha);
        // 그 방 구간 동안 실제 시공 사진 카드(고정, 살짝 나타나고 사라짐)
        F().drawCard(ctx, w, h, s.photo, s.fabricName, show * alpha);
      }
    }
    // 넘김 빛(따뜻한 흰색)이 가운데에서 가장 진하다.
    for (const s of segments) {
      const next = segments[s.i + 1];
      if (next && t > next.start && t < next.start + CROSS) {
        const e = (t - next.start) / CROSS;
        ctx.save();
        ctx.globalAlpha = .92 * Math.sin(Math.PI * e);
        ctx.fillStyle = 'rgb(246,240,232)';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
    if (t < INTRO) title(ctx, w, h, '우리 집 미리 걸어 보기', segments.map(s => s.room.name).join(' · '), 1 - ease((t - INTRO + .9) / .9));
    if (t > total - OUTRO) title(ctx, w, h, '데코인홈 커튼·블라인드', '실제 색·결은 원단 견본으로 확인해 주세요', ease((t - (total - OUTRO)) / .9));
  }

  async function simpleRecord(canvas, draw, duration, onProgress, bitrate) {
    const types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const type = types.find(value => { try { return MediaRecorder.isTypeSupported(value); } catch { return false; } });
    if (!type || !canvas.captureStream) throw Error('이 브라우저는 영상 녹화를 지원하지 않습니다.');
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: bitrate });
    const pieces = [];
    recorder.ondataavailable = event => { if (event.data?.size) pieces.push(event.data); };
    const done = new Promise(resolve => { recorder.onstop = resolve; });
    const ctx = canvas.getContext('2d');
    recorder.start(500);
    const begin = performance.now();
    await new Promise(resolve => {
      const tick = () => {
        const t = (performance.now() - begin) / 1000;
        draw(ctx, Math.min(duration, t));
        onProgress?.(Math.min(.99, t / duration));
        if (t >= duration + .15) { recorder.stop(); resolve(); } else setTimeout(tick, 1000 / 30);
      };
      tick();
    });
    await done;
    stream.getTracks().forEach(track => track.stop());
    return new Blob(pieces, { type: type.split(';')[0] });
  }

  let dialog;
  function open({ fabric } = {}) {
    if (!F()) return;
    dialog?.remove();
    // 같은 종류 방(거실 평형별·부엌 A/B)은 한 줄로 묶고 사진만 고르게 한다. '다른 사진' 변형은 뺀다.
    const groups = new Map();
    for (const room of F().rooms()) {
      if (/다른 사진/u.test(room.name)) continue;
      const group = /거실|[0-9]+ *평/u.test(room.name) ? '거실' : /부엌/u.test(room.name) ? '부엌' : room.name;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(room);
    }
    const all = [...groups].map(([name, variants]) => ({ id: 'g' + name, name, variants }));
    const defaults = new Set(['거실', '안방', '작은방']);
    const choice = new Map(all.map(group => [group.id, { on: defaults.has(group.name), fabric: fabric || null, room: group.variants[0] }]));
    const list = el('ul', { class: 'c2d-rooms', 'aria-label': '방 고르기' });
    const view = el('div', { class: 'c2d-view' });
    const canvas = el('canvas', { width: 1280, height: 720, 'aria-label': '걸어가며 보기 화면' });
    view.append(canvas);
    const note = el('p', { class: 'c2d-note', role: 'status', 'aria-live': 'polite' });
    const progress = el('progress', { max: 100, value: 0, hidden: true, 'aria-label': '영상 만드는 중' });
    const orient = el('select', { 'aria-label': '화면 방향' }, el('option', { value: 'land', text: '가로 영상(PC·TV)' }), el('option', { value: 'port', text: '세로 영상(휴대폰)' }));
    const result = el('div', { class: 'c2d-row' });
    const picker = el('div', { hidden: true });
    let playing = 0, blobUrl = '';

    function renderList() {
      list.replaceChildren(...all.map(room => {
        const entry = choice.get(room.id);
        const box = el('input', { type: 'checkbox', id: 'c2w-' + room.id, onchange: event => { entry.on = event.target.checked; } });
        box.checked = entry.on;
        let variant = null;
        if (room.variants.length > 1) {
          variant = el('select', { 'aria-label': room.name + ' 사진 고르기', onchange: event => { entry.room = room.variants.find(v => v.id === event.target.value) || entry.room; } },
            room.variants.map(v => el('option', { value: v.id, text: v.name })));
          variant.value = entry.room.id;
        }
        return el('li', { class: 'c2d-room', 'data-room': room.name },
          el('label', { for: 'c2w-' + room.id }, box, room.name), variant,
          button(entry.fabric ? '원단 바꾸기' : '원단 고르기', () => pick(room)),
          el('span', { class: 'c2-f', text: entry.fabric ? '원단: ' + entry.fabric.title : '원단을 골라 주세요' }));
      }));
    }

    function pick(room) {
      const input = el('input', { type: 'search', placeholder: '예) 암막 그레이', 'aria-label': room.name + ' 원단 찾기' });
      const results = el('ul', { class: 'c2d-pick' });
      const info = el('p', { class: 'c2d-note', 'aria-live': 'polite' });
      const go = async () => {
        info.textContent = '찾는 중입니다.';
        try {
          const data = await F().search(input.value.trim());
          info.textContent = data.total ? `${data.total}건 중 고르기` : '찾지 못했습니다. 다른 이름이나 색으로 찾아 주세요.';
          results.replaceChildren(...data.items.slice(0, 12).map(item => el('li', {}, el('button', { type: 'button', class: 'c2f-card', onclick: () => {
            choice.get(room.id).fabric = { key: item.key, title: item.title, sub: item.sub, kind: item.kind, hex: item.hex, photo: item.photos[0] };
            choice.get(room.id).on = true;
            picker.hidden = true; renderList();
            list.querySelector(`[data-room="${CSS.escape(room.name)}"] button`)?.focus();
          } }, el('img', { src: F().photoUrl(item.photos[0]), alt: '', loading: 'lazy' }), el('span', { class: 'c2-t', text: item.title })))));
        } catch (error) { info.textContent = error.message; }
      };
      picker.replaceChildren(el('h4', { text: room.name + ' 원단 고르기', style: 'margin:0;font-size:17px' }),
        el('form', { class: 'c2d-row', onsubmit: event => { event.preventDefault(); go(); } }, input, el('button', { type: 'submit', class: 'c2-main', text: '찾기' }),
          button('같은 원단을 모든 방에', () => { const f = choice.get(room.id).fabric; if (f) { for (const value of choice.values()) value.fabric = f; renderList(); picker.hidden = true; } })),
        info, results);
      picker.hidden = false;
      picker.scrollIntoView({ block: 'nearest' });
      input.focus();
    }

    async function prepare() {
      const picked = all.filter(group => choice.get(group.id).on);
      if (!picked.length) throw Error('방을 하나 이상 골라 주세요.');
      const missing = picked.find(group => !choice.get(group.id).fabric);
      if (missing) throw Error(missing.name + '의 원단을 골라 주세요.');
      note.textContent = '방 사진과 원단을 불러오는 중입니다.';
      const loaded = await Promise.all(picked.map(async group => {
        const f = choice.get(group.id).fabric;
        const room = choice.get(group.id).room;
        const [image, fabricImage] = await Promise.all([F().loadImage(room.src), F().loadImage(F().photoUrl(f.photo, 'v'))]);
        return { room, image, photo: fabricImage, fabric: F().texture(fabricImage, f), fabricName: f.title };
      }));
      const portrait = orient.value === 'port';
      canvas.width = portrait ? 720 : 1280;
      canvas.height = portrait ? 1280 : 720;
      const spec = plan(loaded);
      window.Claude2Walk.last = { spec, canvas };
      return spec;
    }

    async function preview() {
      try {
        const spec = await prepare();
        const run = ++playing;
        const ctx = canvas.getContext('2d');
        const begin = performance.now();
        note.textContent = `미리 보기 ${Math.round(spec.total)}초`;
        const tick = () => {
          if (run !== playing || !dialog.open) return;
          const t = (performance.now() - begin) / 1000;
          frame(ctx, canvas.width, canvas.height, spec, Math.min(spec.total, t));
          if (t < spec.total) requestAnimationFrame(tick); else note.textContent = '미리 보기가 끝났습니다. 마음에 들면 영상 만들기를 눌러 주세요.';
        };
        tick();
      } catch (error) { note.textContent = error.message; }
    }

    async function make() {
      playing++;
      result.replaceChildren();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      makeButton.disabled = previewButton.disabled = true;
      try {
        const spec = await prepare();
        progress.hidden = false; progress.value = 0;
        note.textContent = `영상을 만드는 중입니다. ${Math.round(spec.total)}초 걸립니다. 이 화면을 닫지 말아 주세요.`;
        const draw = (ctx, t) => frame(ctx, canvas.width, canvas.height, spec, t);
        const onProgress = p => { progress.value = Math.round(p * 100); };
        const bitrate = 2_500_000;
        let blob;
        if (window.DecoNativeVideo?.encode) {
          try { blob = await window.DecoNativeVideo.encode({ canvas, drawFrame: draw, duration: spec.total, onProgress, bitrate }); }
          catch (error) { if (error.name === 'AbortError') throw error; blob = null; }
        }
        if (!blob) blob = await simpleRecord(canvas, draw, spec.total, onProgress, bitrate);
        const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
        const name = `데코인홈_걸어가며보기_${new Date().toISOString().slice(0, 10)}.${ext}`;
        blobUrl = URL.createObjectURL(blob);
        const file = typeof File === 'function' ? new File([blob], name, { type: blob.type }) : null;
        const video = el('video', { src: blobUrl, controls: true, playsinline: true, 'aria-label': '만든 영상' });
        view.replaceChildren(video);
        const save = el('a', { class: 'c2-btn c2-main', href: blobUrl, download: name, text: '영상 저장', style: 'display:inline-flex;align-items:center;text-decoration:none' });
        result.replaceChildren(save);
        if (file && navigator.canShare?.({ files: [file] })) result.append(button('고객에게 보내기(앱 고르기)', () => navigator.share({ files: [file], title: '데코인홈 걸어가며 보기' }).catch(() => {})));
        result.append(button('다시 만들기', () => { view.replaceChildren(canvas); result.replaceChildren(); note.textContent = ''; }));
        note.textContent = `영상을 만들었습니다(${ext.toUpperCase()}, ${(blob.size / 1048576).toFixed(1)}MB, ${Math.round(spec.total)}초). 저장한 뒤 카카오톡 등으로 보내 주세요.`;
        dialog.dataset.video = JSON.stringify({ type: blob.type, size: blob.size, seconds: spec.total, name });
      } catch (error) { note.textContent = error.message || '영상을 만들지 못했습니다.'; }
      finally { progress.hidden = true; makeButton.disabled = previewButton.disabled = false; }
    }

    const previewButton = button('미리 보기', preview);
    const makeButton = button('영상 만들기', make, 'c2-main');
    dialog = el('dialog', { class: 'c2d c2w', 'aria-labelledby': 'c2w-title' }, el('div', { class: 'c2d-in' },
      el('div', { class: 'c2d-head' }, el('div', {}, el('h3', { id: 'c2w-title', text: '방마다 원단 골라 걸어가며 보기' }),
        el('p', { text: '방을 고르고 방마다 원단을 정하면, 사람이 걸어 들어가며 보는 영상(15~40초)을 만듭니다.' })), button('닫기', () => dialog.close())),
      view,
      el('div', { class: 'c2d-row' }, orient, previewButton, makeButton),
      progress, note, result, list, picker,
      el('p', { class: 'c2d-copy', text: '영상은 이 기기에서만 만들어지고 서버로 올라가지 않습니다. © 2026 주식회사 데코인홈' })));
    { const node = dialog; node.addEventListener('close', () => { playing++; if (blobUrl) URL.revokeObjectURL(blobUrl); node.remove(); }); }
    document.body.append(dialog);
    renderList();
    dialog.showModal();
    // 첫 장면을 미리 그려 둔다(원단이 정해져 있을 때만).
    prepare().then(spec => { if (!playing) frame(canvas.getContext('2d'), canvas.width, canvas.height, spec, INTRO + .4); note.textContent = ''; }).catch(() => { note.textContent = '방마다 원단을 고른 뒤 미리 보기를 눌러 주세요.'; });
    return dialog;
  }

  window.Claude2Walk = { open, plan, frame };
})();
