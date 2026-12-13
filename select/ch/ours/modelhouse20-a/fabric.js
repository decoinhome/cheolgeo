(() => {
  'use strict';

  const palette = [
    { id: 'ivory', name: '아이보리', rgb: [231, 225, 213] },
    { id: 'sand', name: '샌드 베이지', rgb: [188, 166, 139] },
    { id: 'gray', name: '웜 그레이', rgb: [150, 145, 140] },
    { id: 'blue', name: '차분한 블루', rgb: [113, 132, 150] }
  ];
  const sourceTone = { id: 'source', name: '사진 색상' };
  const pinned = {
    'case_0100.jpg': [.10, .31, .37, .33],
    'case_0043.jpg': [.43, .22, .40, .44],
    'case_0230.jpg': [.24, .28, .28, .42],
    'case_0197.jpg': [.20, .30, .16, .41],
    'case_0095.jpg': [.45, .29, .31, .39],
    'case_0210.jpg': [.34, .35, .34, .36]
  };

  function canvas(width, height, read = false) {
    const node = document.createElement('canvas');
    node.width = width;
    node.height = height;
    return node.getContext('2d', { willReadFrequently: read });
  }
  const luma = (r, g, b) => r * .24 + g * .63 + b * .13;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const hex = rgb => '#' + rgb.map(value => Math.round(value).toString(16).padStart(2, '0')).join('');

  function position(image, kind, filename) {
    if (pinned[filename]) return pinned[filename];
    const size = 96;
    const preview = canvas(size, size, true);
    preview.drawImage(image, 0, 0, size, size);
    const pixels = preview.getImageData(0, 0, size, size).data;
    const brightness = [];
    for (let i = 0; i < pixels.length; i += 4) brightness.push(luma(pixels[i], pixels[i + 1], pixels[i + 2]));

    let best = [28, 24, 36, 42];
    let bestScore = -Infinity;
    const vertical = kind === 'curtain';
    for (const [wide, high] of (vertical ? [[35, 43], [25, 37]] : [[35, 33], [25, 26]])) {
      for (let y = 16; y + high <= 80; y += 6) {
        for (let x = 9; x + wide <= 86; x += 7) {
          let across = 0, along = 0, sensible = 0, hardEdges = 0;
          let shade = 0, shadeSquared = 0, coolLight = 0, count = 0;
          for (let row = y; row < y + high; row += 2) {
            for (let col = x; col < x + wide; col += 2) {
              const i = row * size + col;
              const value = brightness[i];
              const dx = Math.abs(brightness[i + 2] - value);
              const dy = Math.abs(brightness[i + size * 2] - value);
              across += Math.min(26, vertical ? dx : dy);
              along += Math.min(35, vertical ? dy : dx);
              if (value > 29 && value < 247) sensible++;
              if (dx > 56 || dy > 56) hardEdges++;
              const offset = i * 4;
              if (pixels[offset + 2] - pixels[offset] > 20 && value > 145) coolLight++;
              shade += value;
              shadeSquared += value ** 2;
              count++;
            }
          }
          const contrast = Math.sqrt(Math.max(0, shadeSquared / count - (shade / count) ** 2));
          const distance = Math.hypot((x + wide / 2 - 48) * .68, (y + high / 2 - 47));
          const score = (across * .75 - along * .95 + sensible * 6 - hardEdges * 37 - coolLight * 5) / count
            - Math.max(0, contrast - 30) * .26 - distance * .10 + wide * high / 900;
          if (score > bestScore) { best = [x, y, wide, high]; bestScore = score; }
        }
      }
    }
    return best.map(value => value / size);
  }

  function sample(image, kind, filename) {
    const [x, y, width, height] = position(image, kind, filename);
    const aspect = width * image.naturalWidth / (height * image.naturalHeight);
    const targetHeight = Math.min(420, Math.max(96, Math.round(height * image.naturalHeight)));
    const targetWidth = clamp(Math.round(aspect * targetHeight), 64, 420);
    const source = canvas(targetWidth, targetHeight, true);
    source.drawImage(image, x * image.naturalWidth, y * image.naturalHeight, width * image.naturalWidth,
      height * image.naturalHeight, 0, 0, targetWidth, targetHeight);

    // Smooth illumination first, then keep the local fold or slat contrast.
    const downsample = canvas(7, 6);
    downsample.drawImage(source.canvas, 0, 0, 7, 6);
    const smoothed = canvas(targetWidth, targetHeight, true);
    smoothed.drawImage(downsample.canvas, 0, 0, targetWidth, targetHeight);
    const detail = source.getImageData(0, 0, targetWidth, targetHeight);
    const low = smoothed.getImageData(0, 0, targetWidth, targetHeight).data;
    const total = [0, 0, 0];
    for (let i = 0; i < low.length; i += 4) for (let c = 0; c < 3; c++) total[c] += low[i + c];
    const rgb = total.map(value => value / (targetWidth * targetHeight));
    const mean = luma(...rgb);
    const cache = new Map();

    return {
      rgb,
      texture(tone) {
        if (cache.has(tone.id)) return cache.get(tone.id);
        const result = source.createImageData(targetWidth, targetHeight);
        const input = detail.data;
        const output = result.data;
        for (let i = 0; i < output.length; i += 4) {
          const original = luma(input[i], input[i + 1], input[i + 2]);
          const broad = luma(low[i], low[i + 1], low[i + 2]);
          const correction = clamp((mean - broad) * .64, -37, 37);
          const relief = (original - mean + correction) * .82;
          for (let c = 0; c < 3; c++) {
            output[i + c] = tone.rgb ? tone.rgb[c] + relief + (input[i + c] - original - rgb[c] + mean) * .15
              : input[i + c] + correction + (rgb[c] - low[i + c] - (mean - broad)) * .34;
          }
          output[i + 3] = 255;
        }
        source.putImageData(result, 0, 0);
        let tile = source.canvas;
        if (kind === 'blind') {
          const mirrored = canvas(targetWidth * 2, targetHeight);
          mirrored.drawImage(tile, 0, 0);
          mirrored.translate(targetWidth * 2, 0);
          mirrored.scale(-1, 1);
          mirrored.drawImage(tile, 0, 0);
          tile = mirrored.canvas;
        }
        const value = {
          src: tile.toDataURL('image/jpeg', .88),
          scale: clamp(.72 / aspect, .58, 1.2),
          key: tone.id,
          swatch: hex(tone.rgb || rgb)
        };
        cache.set(tone.id, value);
        return value;
      }
    };
  }

  function colorGroup(rgb) {
    const [r, g, b] = rgb;
    const light = luma(r, g, b);
    const spread = Math.max(...rgb) - Math.min(...rgb);
    if (spread < 15) return light >= 207 ? 0 : light >= 91 ? 2 : 3;
    if (r > b + 14 && r > g + 4) return light >= 102 ? 1 : 3;
    return light >= 209 ? 0 : spread >= 24 ? 4 : 2;
  }

  window.ModelhouseFabric = { palette, sourceTone, sample, colorGroup };
})();
