/* © 주식회사 데코인홈. v32 r330: 내려받는 그림에 저작권 사진 정보를 넣는다(패키지 없이 직접).
   PNG: tEXt(영문)·iTXt(한글)·XMP(iTXt XML:com.adobe.xmp) / JPEG: APP1 Exif(Copyright·Artist)·APP1 XMP(dc:rights·plus:DataMining 금지)
   브라우저(window.DecoR330Meta)와 node(require) 둘 다 쓴다. 바이트는 Uint8Array. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DecoR330Meta = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const NOTICE = '© 주식회사 데코인홈 · 무단 사용·AI 학습 금지';
  const ASCII = '(c) DECOINHOME Co., Ltd. All rights reserved. No unauthorized use. No AI training or text and data mining.';
  const ARTIST = 'DECOINHOME Co., Ltd.';
  const enc = s => new TextEncoder().encode(s);
  const latin = s => Uint8Array.from(String(s), c => c.charCodeAt(0) & 0xff);
  const concat = parts => { const n = parts.reduce((a, p) => a + p.length, 0), out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
  const u32 = n => Uint8Array.of(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  let table;
  function crc32(bytes) {
    if (!table) { table = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[i] = c >>> 0; } }
    let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;
  }
  const xmp = () => '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>' +
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
    '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/">' +
    '<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">' + NOTICE + '</rdf:li><rdf:li xml:lang="en">' + ASCII + '</rdf:li></rdf:Alt></dc:rights>' +
    '<dc:creator><rdf:Seq><rdf:li>' + ARTIST + '</rdf:li></rdf:Seq></dc:creator>' +
    '<xmpRights:Marked>True</xmpRights:Marked>' +
    '<plus:DataMining>http://ns.useplus.org/ldf/vocab/DMI-PROHIBITED</plus:DataMining>' +
    '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';

  // ── PNG ──
  const isPng = b => b.length > 33 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  function chunk(type, data) { const t = latin(type), body = concat([t, data]); return concat([u32(data.length), body, u32(crc32(body))]); }
  const tEXt = (key, value) => chunk('tEXt', concat([latin(key), Uint8Array.of(0), latin(value)]));
  const iTXt = (key, value) => chunk('iTXt', concat([latin(key), Uint8Array.of(0, 0, 0), Uint8Array.of(0), Uint8Array.of(0), enc(value)]));
  function pngText(b) {
    const out = {}; let o = 8;
    while (o + 12 <= b.length) {
      const n = (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0, type = String.fromCharCode(...b.subarray(o + 4, o + 8)), data = b.subarray(o + 8, o + 8 + n);
      if (type === 'tEXt' || type === 'iTXt') {
        const z = data.indexOf(0), key = String.fromCharCode(...data.subarray(0, z));
        if (type === 'tEXt') out['tEXt:' + key] = String.fromCharCode(...data.subarray(z + 1));
        else { let p = z + 3; p = data.indexOf(0, p) + 1; p = data.indexOf(0, p) + 1; out['iTXt:' + key] = new TextDecoder().decode(data.subarray(p)); }
      }
      if (type === 'IEND') break;
      o += 12 + n;
    }
    return out;
  }
  function stampPng(b) {
    if (pngText(b)['tEXt:Copyright']) return b;
    const ihdrEnd = 8 + 12 + ((b[8] << 24 | b[9] << 16 | b[10] << 8 | b[11]) >>> 0);
    const add = concat([tEXt('Copyright', ASCII), tEXt('Author', ARTIST), iTXt('Copyright', NOTICE), iTXt('XML:com.adobe.xmp', xmp())]);
    return concat([b.subarray(0, ihdrEnd), add, b.subarray(ihdrEnd)]);
  }

  // ── JPEG ──
  const isJpeg = b => b.length > 4 && b[0] === 0xff && b[1] === 0xd8;
  function segments(b) {
    const list = []; let o = 2;
    while (o + 4 <= b.length && b[o] === 0xff) {
      const m = b[o + 1]; if (m === 0xda || m === 0xd9) break;
      const n = b[o + 2] << 8 | b[o + 3]; list.push({ m, at: o, end: o + 2 + n, data: b.subarray(o + 4, o + 2 + n) }); o += 2 + n;
    }
    return list;
  }
  const startsWith = (data, s) => { const p = latin(s); return data.length >= p.length && p.every((v, i) => data[i] === v); };
  function exifSegment() {
    // TIFF 큰 끝(MM), IFD0 에 Artist(0x013B)·Copyright(0x8298) 두 개(ASCII)
    const artist = concat([latin(ARTIST), Uint8Array.of(0)]), copy = concat([latin(ASCII), Uint8Array.of(0)]);
    const ifdStart = 8, entries = 2, ifdSize = 2 + entries * 12 + 4, dataStart = ifdStart + ifdSize;
    const u16 = n => Uint8Array.of(n >> 8 & 255, n & 255);
    const entry = (tag, bytes, offset) => concat([u16(tag), u16(2), u32(bytes.length), u32(offset)]);
    const tiff = concat([latin('MM'), u16(42), u32(ifdStart), u16(entries), entry(0x013b, artist, dataStart), entry(0x8298, copy, dataStart + artist.length), u32(0), artist, copy]);
    const body = concat([latin('Exif'), Uint8Array.of(0, 0), tiff]);
    return concat([Uint8Array.of(0xff, 0xe1), u16(body.length + 2), body]);
  }
  function xmpSegment() {
    const body = concat([latin('http://ns.adobe.com/xap/1.0/'), Uint8Array.of(0), enc(xmp())]);
    return concat([Uint8Array.of(0xff, 0xe1, body.length + 2 >> 8 & 255, body.length + 2 & 255), body]);
  }
  function jpegInfo(b) {
    const segs = segments(b), app1 = segs.filter(s => s.m === 0xe1);
    const exif = app1.find(s => startsWith(s.data, 'Exif\0'));
    const x = app1.find(s => startsWith(s.data, 'http://ns.adobe.com/xap/1.0/\0'));
    const ascii = exif ? String.fromCharCode(...exif.data) : '';
    return { exif: !!exif, xmp: x ? new TextDecoder().decode(x.data.subarray(29)) : '', copyright: ascii.includes(ASCII) ? ASCII : '' };
  }
  function stampJpeg(b) {
    const info = jpegInfo(b); if (info.copyright || info.xmp.includes('DMI-PROHIBITED')) return b;
    const segs = segments(b), app0 = segs.find(s => s.m === 0xe0 && s.at === 2), at = app0 ? app0.end : 2;
    const add = concat([...(info.exif ? [] : [exifSegment()]), ...(info.xmp ? [] : [xmpSegment()])]);
    return concat([b.subarray(0, at), add, b.subarray(at)]);
  }

  function stamp(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (isPng(b)) return stampPng(b);
    if (isJpeg(b)) return stampJpeg(b);
    return b;
  }
  function read(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (isPng(b)) { const t = pngText(b); return { type: 'png', copyright: t['tEXt:Copyright'] || '', notice: t['iTXt:Copyright'] || '', xmp: t['iTXt:XML:com.adobe.xmp'] || '', text: t }; }
    if (isJpeg(b)) return { type: 'jpeg', ...jpegInfo(b) };
    return { type: 'other' };
  }
  // 그림 왼쪽 아래 작은 표시(오른쪽 위·아래 금지). 캔버스 2D 에만 그림.
  function drawMark(ctx, width, height) {
    const h = Math.max(12, Math.min(28, Math.round(Math.min(width, height) * 0.022)));
    const label = '© 데코인홈 · AI 학습 금지';
    ctx.save();
    ctx.font = '600 ' + h + 'px "Pretendard Variable","Noto Sans KR",sans-serif';
    const w = Math.ceil(ctx.measureText(label).width) + Math.round(h * 0.8), pad = Math.max(4, Math.round(h * 0.35));
    const x = pad, y = height - pad - Math.round(h * 1.45);
    ctx.globalAlpha = 0.72; ctx.fillStyle = '#242823';
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, Math.round(h * 1.45), Math.round(h * 0.3)); ctx.fill(); } else ctx.fillRect(x, y, w, Math.round(h * 1.45));
    ctx.globalAlpha = 0.95; ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + Math.round(h * 0.4), y + Math.round(h * 0.75));
    ctx.restore();
    return { x, y, w, h: Math.round(h * 1.45) };
  }
  return { NOTICE, ASCII, ARTIST, stamp, read, drawMark, crc32 };
});
