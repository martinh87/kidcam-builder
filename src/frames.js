// Picture frames, drawn on a black 320x240 canvas. Black is transparent on the camera, the shapes have no dark lines.
(function (K) {
  'use strict';
  const dot = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const at = (x, a, b, s, f) => { x.save(); x.translate(a, b); x.scale(s, s); f(); x.restore(); };
  const flower = (x, a, b, r, c, m = '#ffd84a') => { x.fillStyle = c; for (let i = 0; i < 5; i++) dot(x, a + r * Math.cos(i * 1.2566 - 1.57), b + r * Math.sin(i * 1.2566 - 1.57), r * .72); x.fillStyle = m; dot(x, a, b, r * .6); };
  const heart = (x, a, b, s, c) => at(x, a, b, s, () => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 13); x.bezierCurveTo(-22, -2, -13, -16, 0, -6); x.bezierCurveTo(13, -16, 22, -2, 0, 13); x.fill(); });
  const star = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - 1.57, k = i % 2 ? r * .48 : r; x.lineTo(a + k * Math.cos(q), b + k * Math.sin(q)); } x.fill(); };
  const ground = (x, c, l, m, r) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 240); x.lineTo(0, l); x.quadraticCurveTo(160, m, 320, r); x.lineTo(320, 240); x.fill(); };
  /** [name German, name English, draw] */
  K.frames = [
    ['Blumenwiese', 'Flowers', (x) => { ground(x, '#86cf5f', 205, 232, 203); flower(x, 28, 196, 14, '#ff9ac2'); flower(x, 66, 217, 9, '#ffffff'); flower(x, 292, 192, 15, '#ffb347'); flower(x, 252, 216, 10, '#ff9ac2'); flower(x, 160, 227, 7, '#ffffff'); flower(x, 24, 26, 12, '#ffb347'); flower(x, 296, 26, 12, '#ffffff'); }],
    ['Herzen', 'Hearts', (x) => { [[24, 26, 1.3], [62, 16, .7], [296, 26, 1.3], [256, 17, .7], [20, 214, 1.3], [60, 226, .7], [300, 212, 1.3], [262, 226, .7], [16, 120, .6], [304, 120, .6]].forEach(([a, b, s], i) => heart(x, a, b, s, i % 3 ? '#ff7f9c' : '#ff5a70')); }],
    ['Sterne', 'Stars', (x) => { x.fillStyle = '#ffe27a'; dot(x, 38, 40, 27); x.fillStyle = '#000'; dot(x, 50, 33, 23); [[92, 18, 9], [284, 30, 18], [244, 14, 7], [22, 206, 15], [62, 226, 8], [298, 208, 17], [258, 227, 8], [306, 112, 7], [14, 124, 7]].forEach(([a, b, r], i) => star(x, a, b, r, i % 2 ? '#ffe27a' : '#ffffff')); }],
    ['Unterwasser', 'Under water', (x) => {
      ground(x, '#f4d58d', 218, 232, 214); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#5fcf8a';
      for (const [a, h] of [[14, 70], [30, 48], [304, 76], [288, 50]]) { x.beginPath(); x.moveTo(a, 222); x.bezierCurveTo(a - 10, 222 - h * .4, a + 10, 222 - h * .7, a, 222 - h); x.stroke(); }
      x.fillStyle = '#ff9a4d'; x.beginPath(); x.ellipse(274, 28, 22, 14, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(292, 28); x.lineTo(310, 15); x.lineTo(310, 41); x.fill(); x.fillStyle = '#ffffff'; dot(x, 264, 25, 5);
      x.fillStyle = '#a5e3ff'; for (const [a, b, r] of [[26, 24, 10], [48, 44, 6], [22, 56, 5]]) dot(x, a, b, r); star(x, 160, 229, 9, '#ff8a80');
    }],
    ['Geburtstag', 'Birthday', (x) => {
      for (const [a, b, c] of [[26, 34, '#ff7f7f'], [60, 24, '#7fd0ff'], [262, 24, '#ffd84a'], [296, 34, '#9fe07f']]) { x.lineWidth = 2.5; x.strokeStyle = '#dddddd'; x.beginPath(); x.moveTo(a, b + 20); x.lineTo(a < 160 ? 18 : 304, b + 66); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(a, b, 15, 19, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 10; i++) { x.fillStyle = ['#ff7f7f', '#ffd84a', '#7fd0ff', '#9fe07f'][i % 4]; x.beginPath(); x.moveTo(i * 32, 240); x.lineTo(i * 32 + 16, 214); x.lineTo(i * 32 + 32, 240); x.fill(); }
    }],
    ['Bilderrahmen', 'Classic frame', (x) => { x.strokeStyle = '#ffd84a'; x.lineWidth = 16; x.beginPath(); x.roundRect(8, 8, 304, 224, 18); x.stroke(); for (const [a, b] of [[18, 18], [302, 18], [18, 222], [302, 222]]) flower(x, a, b, 11, '#ff9ac2', '#ffffff'); }],
  ];
  const luma = (d, k) => .299 * d[k] + .587 * d[k + 1] + .114 * d[k + 2];
  /** Clear border between transparent and visible, so that the JPEG does not blur it: dark becomes black, the rest at least a bit brighter. */
  K.cleanFrame = (rgba) => {
    for (let k = 0; k < rgba.length; k += 4) {
      const l = luma(rgba, k); if (l < 36) { rgba[k] = rgba[k + 1] = rgba[k + 2] = 0; continue; }
      if (l < 84) for (let i = 0; i < 3; i++) rgba[k + i] = Math.min(255, rgba[k + i] + 84 - l);
    }
    return rgba;
  };
  /** Changes between visible and transparent per line, on average; the camera can store 16 */
  K.frameRuns = (rgba, width, height, black = 44) => { let n = 0; for (let y = 0; y < height; y++) { let was = null; for (let i = 0; i < width; i++) { const on = luma(rgba, (y * width + i) * 4) >= black; if (on !== was) { n++; was = on; } } } return n / height; };
})(globalThis.KidCam = globalThis.KidCam || {});
