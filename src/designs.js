// More designs for the camera screens, chosen under "Look". Own drawings like in theme.js; only the images of the chosen design get into the firmware.
(function (K) {
  'use strict';
  const W = 320, H = 240, INK = '#2b3440', FONT = 'Poppins, "Trebuchet MS", "Segoe UI", system-ui, sans-serif', NIGHT = '#24305c';
  // The same colour families as in the calm design, only stronger: children find their way by these colours.
  const T = { photo: '#d63c30', gallery: '#1f74c4', coloring: '#1b8244', settings: '#7a49c0', video: '#b9540c', music: '#c8317c', torch: '#3f4496', maze: '#0f7a74' };
  const DARK = { photo: '#9c2319', gallery: '#114e8a', coloring: '#0d5a2c', settings: '#53298f', video: '#803703', music: '#8f1b55', torch: '#262a66', maze: '#07504c' };
  /** Colour of the camera. page: background, deep: dark tone of it, body: mascot */
  const CAM = {
    classic: { page: '#ffd27a', deep: '#5a3560', body: '#ee7a5c' }, blue: { page: '#8fcaf0', deep: '#1d3f6e', body: '#4fa9e2' }, green: { page: '#a9db8f', deep: '#1f5240', body: '#66ba55' },
    pink: { page: '#f8a9c3', deep: '#6b2450', body: '#ee6f9b' }, purple: { page: '#c0a7ec', deep: '#3f2a78', body: '#9874dc' }, gray: { page: '#a3aebb', deep: '#2b323c', body: '#66717e' },
  };
  let C = CAM.classic;
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  const box = (x, c, a, b, w, h, r = 0) => { x.fillStyle = c; rr(x, a, b, w, h, r); x.fill(); };
  const dot = (x, c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const oval = (x, c, a, b, p, q, t = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, p, q, t, 0, 7); x.fill(); };
  const poly = (x, c, p) => { x.fillStyle = c; x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill(); };
  const line = (x, c, w, f) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); f(); x.stroke(); };
  const at = (x, a, b, s, f, t = 0) => { x.save(); x.translate(a, b); x.rotate(t); x.scale(s, s); f(); x.restore(); };
  const fresh = (x, c) => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = c; x.fillRect(0, 0, W, H); };
  const text = (x, t, cx, y, size, c, max, align = 'center') => {
    x.textAlign = align; do { x.font = `700 ${size}px ${FONT}`; } while (x.measureText(t).width > max && --size > 8);
    x.fillStyle = c; x.fillText(t, cx, y); return x.measureText(t).width;
  };
  const gear = (x, c, hole, r = 27) => { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); box(x, c, -r * .23, -r, r * .46, r, r * .1); x.restore(); } dot(x, c, 0, 0, r * .74); dot(x, hole, 0, 0, r * .33); };
  const mix = (a, b, q) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - q) + parseInt(b.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  /** Two columns or three, like in the calm design: the arrow buttons of the camera depend on it */
  /** Five entries: three at the top, two centred below */
  const shift = (n, i, step) => (n === 5 && i > 2 ? step / 2 : 0);
  const cells = (n, m = 8, g = 10) => {
    const cols = { 2: 2, 3: 3, 4: 2, 6: 3 }[n] || 3, rows = n > 3 ? 2 : 1, w = (W - 2 * m - g * (cols - 1)) / cols, h = rows === 2 ? (H - 2 * m - g) / 2 : 150;
    return Array.from({ length: n }, (_, i) => ({ a: m + (i % cols) * (w + g) + shift(n, i, w + g), b: (rows === 2 ? m : 45) + Math.floor(i / cols) * (h + g), w, h, s: rows === 1 ? (cols === 3 ? .9 : 1.3) : cols === 3 ? .84 : 1, up: rows === 1 ? 62 : 42 }));
  };
  /** Main and dark colour of an entry; colored: all but the selected one are gray */
  const tone = (k, on, colored) => (colored && !on ? ['#87909a', '#5d666f'] : [T[k], DARK[k]]);
  /** Symbols of the menu, about 72 x 60 */
  const TOY = {
    photo(x) { box(x, '#ffd23f', -25, -31, 20, 12, 3); box(x, '#fff', -36, -23, 72, 50, 8); dot(x, INK, 0, 2, 20); dot(x, '#5cc4f2', 0, 2, 13); dot(x, '#fff', -4, -3, 4); dot(x, '#ffd23f', 27, -14, 5); },
    gallery(x) { box(x, '#fff', -36, -30, 72, 57, 6); box(x, '#8fdcff', -30, -24, 60, 45, 2); dot(x, '#ffd23f', 15, -11, 8); poly(x, '#2fae5e', [[-30, 21], [-10, -10], [10, 21]]); poly(x, '#1b8244', [[2, 21], [15, 3], [30, 21]]); },
    coloring(x) { at(x, 0, 0, 1, () => { [['#ff5a4d', -27, -12], ['#ffd23f', -9, -26], ['#5cc4f2', 9, -14], ['#ff9bc4', 27, -22]].forEach(([c, a, t]) => { poly(x, c, [[a - 8, t + 10], [a, t - 6], [a + 8, t + 10]]); box(x, '#fff', a - 8, t + 9, 16, 27 - t - 9); box(x, c, a - 8, t + 19, 16, 27 - t - 19); }); }); },
    settings(x) { gear(x, '#ffd23f', T.settings, 30); },
    video(x) { box(x, '#fff', -36, -20, 48, 42, 6); poly(x, '#ffd23f', [[14, 1], [36, -18], [36, 20]]); dot(x, INK, -12, 1, 12); dot(x, '#5cc4f2', -12, 1, 7); },
    music(x) { line(x, '#fff', 7, () => { x.moveTo(-14, 16); x.lineTo(-14, -24); x.lineTo(22, -24); x.lineTo(22, 12); }); dot(x, '#ffd23f', -22, 17, 11); dot(x, '#5cc4f2', 14, 13, 11); },
    torch(x) { at(x, -3, 5, 1, () => { box(x, '#fff', -9, 0, 18, 31, 5); poly(x, '#ff5a4d', [[-18, -16], [18, -16], [9, 6], [-9, 6]]); box(x, '#5cc4f2', -19, -20, 38, 7, 3); box(x, INK, -3, 12, 6, 10, 3); for (const [a, b, c, d] of [[0, -26, 0, -35], [-13, -25, -19, -33], [13, -25, 19, -33]]) line(x, '#ffd23f', 5, () => { x.moveTo(a, b); x.lineTo(c, d); }); }, .62); },
    maze(x) { box(x, '#fff', -31, -31, 62, 62, 8); line(x, '#0f7a74', 6, () => { x.moveTo(-21, 21); x.lineTo(-21, -21); x.lineTo(21, -21); x.lineTo(21, 21); x.lineTo(-8, 21); x.lineTo(-8, -7); x.lineTo(8, -7); x.lineTo(8, 5); }); dot(x, '#ffb800', 7, 7, 6); },
  };

  // --- parts of the other screens
  const moon = (x, a, b, r, sky) => { dot(x, '#ffe9a6', a, b, r); dot(x, sky, a + r * .45, b - r * .25, r * .85); };
  const stars = (x, s = 1) => { for (const [a, b, r] of [[28, 30, 2.4], [84, 18, 1.8], [118, 52, 1.8], [206, 24, 2.2], [300, 88, 2], [22, 92, 1.8]]) dot(x, '#ffe9a6', a, b, r * s); };
  const zz = (x, a, b, c) => { text(x, 'z', a, b, 30, c, 40); text(x, 'z', a + 19, b - 18, 22, c, 40); };
  const battery = (x, a, b) => { box(x, INK, a - 34, b - 18, 62, 36, 8); box(x, INK, a + 27, b - 8, 8, 16, 3); box(x, '#fff', a - 29, b - 13, 52, 26, 4); box(x, '#d63c30', a - 26, b - 10, 12, 20, 3); };
  const computer = (x) => { line(x, INK, 5, () => { x.moveTo(146, 132); x.bezierCurveTo(172, 132, 166, 108, 192, 108); }); box(x, INK, 188, 64, 104, 70, 8); box(x, '#fff', 194, 70, 92, 58, 4); at(x, 240, 99, .8, () => TOY.gallery(x)); box(x, '#69737e', 176, 136, 128, 11, 5); };
  const card = (x, a, b, s) => at(x, a, b, s, () => { poly(x, INK, [[-28, -44], [16, -44], [32, -28], [32, 44], [-28, 44]]); for (let i = 0; i < 4; i++) box(x, '#ffd23f', -21 + i * 11, -37, 6, 16, 2); box(x, '#fff', -20, -6, 44, 40, 5); text(x, '?', 2, 26, 34, T.photo, 40); });
  const gearSign = (x) => at(x, 24, 19, .5, () => gear(x, '#ffd23f', INK, 28));
  /** List of the settings. The camera marks the selected row with a square box and writes in dark gray, so the list is light and flat. */
  const list = (x) => { const c = mix(C.page, '#ffffff', .72); x.fillStyle = c; x.fillRect(9, 38, 301, 170); x.fillStyle = mix(C.page, '#ffffff', .2); for (let k = 1; k < 5; k++) x.fillRect(16, 37 + k * 34, 287, 1); };
  /** Screens that all designs have. d.sky(x, when): background, when: day, evening, tired, pc; d.hero(x, a, b, size, mood): mascot; d.caption(x, text, when) */
  const screens = (d) => ({
    tiles: (n) => cells(n).map(({ a, b, w, h }) => [a, b, w, h]),
    shutdown(x, t) { d.sky(x, 'evening'); d.hero(x, 160, 112, 1, 'wave'); d.caption(x, t, 'evening'); },
    lowBattery(x, t) { d.sky(x, 'tired'); d.hero(x, 146, 122, .86, 'tired'); battery(x, 268, 44); zz(x, 226, 104, INK); d.caption(x, t, 'tired'); },
    usb(x, t) { d.sky(x, 'pc'); d.hero(x, 82, 118, .8, 'happy'); computer(x); d.caption(x, t, 'pc'); },
    webcam(x, t) { d.sky(x, 'pc'); d.hero(x, 160, 108, 1.08, 'happy'); dot(x, '#fff', 284, 36, 14); dot(x, '#d63c30', 284, 36, 10); d.caption(x, t, 'pc'); },
    /** 640 x 360, shown in the coloring mode if there is no picture at all */
    cardHint(x, t) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = C.page; x.fillRect(0, 0, 640, 360); d.hero(x, 230, 146, 1.5, 'happy'); card(x, 446, 150, 1.5); text(x, t, 320, 322, 36, INK, 600); },
    settingsLight(x, t) { fresh(x, C.page); d.floor?.(x); gearSign(x); text(x, t, 46, 26, 18, INK, 260, 'left'); list(x); },
    ...d,
  });

  // ---------- animals: each entry belongs to an animal, all sleep but the selected one ----------
  const eye = (x, a, b, awake, r = 5) => { if (awake) { dot(x, INK, a, b, r); dot(x, '#fff', a + r * .35, b - r * .4, r * .36); } else line(x, INK, 3, () => x.arc(a, b - 1, r, .3, Math.PI - .3)); };
  const PET = {
    photo(x, on, body = '#a8693d') { // owl, the eyes are lenses
      poly(x, body, [[-31, -12], [-31, -40], [-9, -30]]); poly(x, body, [[31, -12], [31, -40], [9, -30]]); box(x, body, -34, -32, 68, 64, 29);
      oval(x, '#ffe3b8', 0, 19, 19, 13);
      for (const s of [-1, 1]) { dot(x, '#fff3dc', s * 16, -8, 17); if (on) { dot(x, INK, s * 16, -8, 12); dot(x, '#3aa3dd', s * 16, -8, 7.5); dot(x, '#fff', s * 16 + 3, -12, 3.2); } else line(x, INK, 3.4, () => x.arc(s * 16, -10, 8, .3, Math.PI - .3)); }
      poly(x, '#ffc42e', [[-6, 3], [6, 3], [0, 13]]);
    },
    gallery(x, on) { // elephant with a picture
      const c = '#b9cbdc'; x.save(); x.translate(-12, 0); oval(x, '#93abc2', -30, -8, 17, 23, .15); oval(x, '#93abc2', 27, -8, 15, 23, -.15); dot(x, c, 0, -6, 27);
      line(x, c, 14, () => { x.moveTo(0, 6); x.bezierCurveTo(-3, 32, 20, 32, 30, 17); }); eye(x, -11, -9, on, 4.6); eye(x, 11, -9, on, 4.6); oval(x, '#f09aa8', -17, 3, 5, 3.6); x.restore();
      at(x, 32, 3, 1, () => { box(x, '#fff', -16, -16, 34, 29, 4); box(x, '#8fdcff', -12, -12, 26, 21, 1); dot(x, '#ffd23f', 7, -6, 3.6); poly(x, '#1b8244', [[-12, 9], [-3, -5], [8, 9]]); }, .12);
    },
    coloring(x, on) { // fox with a pencil
      x.save(); x.translate(-9, 0); const c = '#f5822a'; poly(x, c, [[-33, -6], [-30, -39], [-7, -24]]); poly(x, c, [[33, -6], [30, -39], [7, -24]]); poly(x, '#5b3020', [[-26, -20], [-26, -32], [-16, -25]]); poly(x, '#5b3020', [[26, -20], [26, -32], [16, -25]]);
      x.fillStyle = c; x.beginPath(); x.moveTo(-34, -10); x.bezierCurveTo(-26, -34, 26, -34, 34, -10); x.bezierCurveTo(34, 10, 12, 31, 0, 31); x.bezierCurveTo(-12, 31, -34, 10, -34, -10); x.fill();
      x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 33, -3); x.bezierCurveTo(s * 18, -2, s * 6, 8, 0, 31); x.bezierCurveTo(s * 14, 30, s * 31, 14, s * 33, -3); x.fill(); }
      eye(x, -13, -6, on, 4.8); eye(x, 13, -6, on, 4.8); oval(x, INK, 0, 26, 6, 4.6); x.restore();
      at(x, 34, 28, 1, () => { poly(x, '#ffe3b8', [[0, 4], [-7, -11], [7, -11]]); poly(x, INK, [[0, 4], [-2.6, -2], [2.6, -2]]); box(x, '#ffd23f', -7, -46, 14, 36, 0); box(x, '#ff9bb0', -7, -53, 14, 9, 3); }, .28);
    },
    settings(x, on) { // turtle with a gear on its shell
      const c = '#7ed36b'; oval(x, c, -28, 24, 10, 8); oval(x, c, 8, 24, 10, 8); poly(x, c, [[-36, 12], [-50, 19], [-34, 21]]); line(x, c, 15, () => { x.moveTo(14, 12); x.lineTo(34, 0); }); dot(x, c, 37, -9, 16);
      x.fillStyle = '#1b8244'; x.beginPath(); x.arc(-9, 17, 33, Math.PI, 0); x.closePath(); x.fill(); box(x, '#0d5a2c', -44, 14, 70, 7, 3.5); at(x, -9, 0, .54, () => gear(x, '#ffd23f', '#1b8244', 28));
      eye(x, 42, -12, on, 4.8); line(x, INK, 2.8, () => x.arc(42, -5, 5.5, .3, 2.2)); oval(x, '#f09aa8', 31, -3, 3.6, 2.8);
    },
    video(x, on) { // frog
      const c = '#63bd4e'; dot(x, c, -17, -20, 13); dot(x, c, 17, -20, 13); oval(x, c, 0, 2, 35, 26); for (const s of [-17, 17]) { dot(x, '#fff', s, -20, 9); eye(x, s, -20, on, 4.6); } line(x, INK, 3.2, () => x.arc(0, -4, 17, .35, Math.PI - .35));
      at(x, 0, 25, .5, () => { box(x, '#fff', -36, -16, 48, 34, 6); poly(x, '#fff', [[10, 1], [32, -14], [32, 16]]); dot(x, '#d63c30', -22, -5, 6); });
    },
    music(x, on) { // singing bird
      dot(x, '#ffd23f', -8, 2, 29); oval(x, '#f0a81e', -18, 8, 15, 10, .5); poly(x, '#f5822a', on ? [[17, -10], [36, -14], [22, -2]] : [[18, -7], [34, -1], [18, 4]]); if (on) poly(x, '#f5822a', [[19, -1], [32, 6], [17, 7]]); eye(x, 5, -8, on, 5);
      line(x, '#fff', 3.6, () => { x.moveTo(36, -18); x.lineTo(36, -36); x.lineTo(45, -33); }); dot(x, '#fff', 32.5, -18, 5);
    },
    torch(x, on) { // firefly
      oval(x, '#c9d8f2', -4, -22, 9, 18, -.5); oval(x, '#eaf1ff', 13, -21, 9, 18, .3); if (on) dot(x, 'rgba(255,228,92,.38)', 16, 9, 29);
      dot(x, on ? '#ffe45c' : '#a9a78c', 16, 9, 21); for (const r of [8, 15]) line(x, on ? '#f5a623' : '#85846f', 2.6, () => x.arc(14, 9, r, -1.1, 1.1));
      for (const [a, b] of [[-32, -26], [-17, -31]]) { line(x, '#ffb27a', 3, () => { x.moveTo(-19 + (a + 24) * .3, -8); x.quadraticCurveTo(a + 5, -20, a, b); }); dot(x, '#ffb27a', a, b, 3.4); }
      dot(x, '#f07a4a', -19, 7, 22); eye(x, -28, 3, on, 4.6); eye(x, -12, 3, on, 4.6); line(x, INK, 2.8, () => x.arc(-20, 10, 5.5, .35, Math.PI - .35)); for (const a of [-35, -5]) oval(x, '#ffb09a', a, 12, 3.6, 2.8);
    },
    maze(x, on) { // snail, the shell is a spiral
      const c = '#ffd9a0'; line(x, c, 4, () => { x.moveTo(27, 0); x.lineTo(23, -20); x.moveTo(34, 0); x.lineTo(40, -19); }); dot(x, c, 23, -21, 4); dot(x, c, 40, -20, 4);
      box(x, c, -40, 17, 74, 15, 7.5); line(x, c, 15, () => { x.moveTo(27, 23); x.lineTo(30, 6); }); dot(x, c, 31, 2, 12.5); dot(x, '#f5822a', -9, -2, 28);
      line(x, '#fff1c9', 5, () => { for (let t = 0; t < 14.6; t += .3) x.lineTo(-9 + (3 + t * 1.35) * Math.cos(t), -2 + (3 + t * 1.35) * Math.sin(t)); });
      eye(x, 34, 0, on, 4.2); line(x, INK, 2.6, () => x.arc(35, 5, 4.5, .3, 2.2));
    },
  };
  const hill = (x, c, y = 170) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(90, y - 28, 230, y - 28, 320, y); x.lineTo(320, 240); x.lineTo(0, 240); x.fill(); };
  const animals = screens({
    look: { accent: '#1b6b3a', dialog: '#2b7a4b' },
    menu(x, keys, labels, sel, colored) {
      fresh(x, C.page); const cell = cells(keys.length);
      keys.forEach((k, i) => { const { a, b, w, h, s, up } = cell[i], on = i === sel, [c] = tone(k, on, colored);
        if (on) box(x, '#fff', a - 5, b - 5, w + 10, h + 10, 33);
        box(x, c, a, b, w, h, 28); if (on) box(x, mix(c, '#ffffff', .3), a + 6, b + 6, w - 12, h - 32, 23);
        at(x, a + w / 2, b + up + 3, s * (s < 1 ? .92 : 1) * (on ? 1.06 : .98), () => PET[k](x, on));
        text(x, labels[k], a + w / 2, b + h - 9, 16, '#fff', w - 14);
      });
    },
    hero(x, a, b, size, mood) { // owl
      at(x, a, b, 1.75 * size, () => { const up = () => { x.moveTo(30, 8); x.quadraticCurveTo(46, 4, 47, -16); }, down = (q) => { x.moveTo(q * 30, 8); x.quadraticCurveTo(q * 42, 14, q * 40, 24); };
        line(x, C.body, 13, () => { if (mood === 'tired') down(1); else up(); down(-1); }); PET.photo(x, mood === 'happy', C.body); box(x, '#ffc42e', -14, 30, 10, 6, 3); box(x, '#ffc42e', 4, 30, 10, 6, 3); }, mood === 'tired' ? -.07 : 0);
    },
    sky(x, when) {
      if (when === 'evening') { fresh(x, NIGHT); stars(x); moon(x, 268, 46, 24, NIGHT); hill(x, '#2f7d49'); }
      else { fresh(x, when === 'tired' ? mix(C.page, '#8d93a0', .45) : C.page); if (when !== 'pc') dot(x, '#fff6cf', 160, 112, 92); hill(x, when === 'tired' ? '#5f8f6b' : '#3f9d57'); }
    },
    caption(x, t) { x.font = `700 27px ${FONT}`; const w = Math.max(200, Math.min(308, x.measureText(t).width + 36)); box(x, '#0d5a2c', 160 - w / 2, 190, w, 42, 21); text(x, t, 160, 220, 27, '#fff', w - 22); },
    floor(x) { hill(x, '#3f9d57', 232); },
    torch(x, on) { // the firefly of the menu above the meadow
      fresh(x, NIGHT); stars(x); moon(x, 284, 38, 18, NIGHT);
      if (on) for (const [c, r] of [['#38407a', 156], ['#5d5a72', 124], ['#a08a55', 94], ['#e6c04c', 70]]) dot(x, c, 200, 128, r);
      hill(x, on ? '#3f9d57' : '#23563a', 196); for (const a of [22, 44, 280, 302]) line(x, on ? '#7ed36b' : '#33754d', 5, () => { x.moveTo(a, 200); x.quadraticCurveTo(a + 2, 186, a + 8, 178); });
      at(x, 158, 106, 2.5, () => PET.torch(x, on)); if (!on) zz(x, 40, 72, '#fff');
    },
    boot(x, t) {
      fresh(x, C.page); dot(x, '#fff6cf', 160, 112, 92); at(x, 50, 132, 1, () => { x.scale(-1, 1); PET.gallery(x, true); }, .06); at(x, 266, 136, .92, () => PET.coloring(x, true), .06); hill(x, '#3f9d57');
      line(x, '#1b8244', 5, () => { x.moveTo(26, 176); x.lineTo(22, 164); x.moveTo(26, 176); x.lineTo(32, 163); x.moveTo(296, 178); x.lineTo(291, 166); x.moveTo(296, 178); x.lineTo(303, 167); });
      animals.hero(x, 160, 104, 1, 'happy'); animals.caption(x, t);
    },
  });

  // ---------- monsters: each entry is a monster ----------
  const gape = (x, a, b, r, on) => { if (on) { x.fillStyle = INK; x.beginPath(); x.arc(a, b - 2, r, 0, Math.PI); x.closePath(); x.fill(); oval(x, '#ff8b94', a, b + r * .55, r * .5, r * .26); box(x, '#fff', a - r * .5, b - 2, r * .36, r * .3, 1); box(x, '#fff', a + r * .14, b - 2, r * .36, r * .3, 1); } else line(x, INK, 3.4, () => x.arc(a, b - r * .5, r * .75, .4, Math.PI - .4)); };
  let look = [0, 0]; // all monsters look at the selected one
  const ball = (x, a, b, r, on, lens) => { const p = a + look[0] * r * .3, q = b + look[1] * r * .3; dot(x, '#fff', a, b, r); if (lens) dot(x, '#2f9fe0', p, q, r * .68); dot(x, INK, p, q, r * (lens ? .42 : .52)); dot(x, '#fff', p + r * .2, q - r * .2, r * .2); };
  /** The entry itself is the figure. w, h: size of the body, 0, 0 is the middle of its top. s: size of the face */
  const MON = {
    photo(x, w, h, c, d, on, s) { box(x, '#ffd23f', -w * .33, -6, 28 * s, 16, 6); box(x, c, -w / 2, 3, w, h - 3, 30); box(x, '#ffd23f', w / 2 - 28 * s, 13, 16 * s, 10 * s, 4); at(x, 0, h * .4, s, () => { dot(x, d, 0, 0, 32); ball(x, 0, 0, 27, on, true); }); },
    gallery(x, w, h, c, d, on, s) { for (const q of [-1, 1]) { line(x, c, 7, () => { x.moveTo(q * 20 * s, 14); x.lineTo(q * 26 * s, 2); }); dot(x, '#ffd23f', q * 26 * s, 1, 5); } box(x, c, -w / 2, 8, w, h - 8, 22); at(x, 0, h * .4, s, () => { for (const q of [-1, 1]) { ball(x, q * 45, -6, 12, on); } at(x, 0, 2, .84, () => TOY.gallery(x), on ? -.07 : 0); }); },
    coloring(x, w, h, c, d, on, s) { [['#ff5a4d', -30], ['#ffd23f', -10], ['#5cc4f2', 10], ['#ff9bc4', 30]].forEach(([q, a]) => { a *= s; poly(x, q, [[a - 7, 9], [a, -7], [a + 7, 9]]); box(x, '#fff', a - 7, 8, 14, 5); box(x, q, a - 7, 13, 14, 14); }); box(x, c, -w / 2, 20, w, h - 20, 32); at(x, 0, h * .43, s, () => { for (const q of [-1, 1]) { ball(x, q * 22, -2, 13, on); } gape(x, 0, 18, 11, on); dot(x, '#ffd23f', -48, 11, 6); dot(x, '#ff9bc4', 48, 6, 7); dot(x, '#5cc4f2', 42, 22, 4); }); },
    settings(x, w, h, c, d, on, s) { for (let i = 0; i < 5; i++) box(x, c, -w / 2 + 14 + i * (w - 28 - 16 * s) / 4, 0, 16 * s, 20, 4); box(x, c, -w / 2, 10, w, h - 10, 20); at(x, 0, h * .41, s, () => { for (const q of [-1, 1]) at(x, q * 24, 0, 1, () => { gear(x, '#ffd23f', c, 23); ball(x, 0, 0, 12, on); }); gape(x, 0, 25, 8, on); }); },
    video(x, w, h, c, d, on, s) { for (const q of [-1, 1]) dot(x, c, q * 22 * s, 14, 17 * s); box(x, c, -w / 2, 14, w, h - 14, 26); at(x, 0, h * .4, s, () => { for (const q of [-1, 1]) { ball(x, q * 22, -21, 12, on); } at(x, 0, 11, .72, () => TOY.video(x)); }); },
    music(x, w, h, c, d, on, s) { box(x, c, -w / 2, 4, w, h - 4, 34); at(x, 0, h * .4, s, () => { box(x, INK, -44, -22, 10, 30, 5); box(x, INK, 34, -22, 10, 30, 5); line(x, INK, 5, () => x.arc(0, -10, 39, Math.PI + .1, -.1)); for (const q of [-1, 1]) { ball(x, q * 16, -9, 11, on); } gape(x, 0, 13, 13, on); at(x, 38, 21, .36, () => TOY.music(x)); }); },
    torch(x, w, h, c, d, on, s) { line(x, c, 6, () => { x.moveTo(-6, 24); x.quadraticCurveTo(-4, 5, 14 * s, 6); }); dot(x, on ? '#ffe45c' : '#d8c57a', 18 * s, 5, 11 * s); box(x, c, -w / 2, 20, w, h - 20, 30); at(x, 0, h * .43, s, () => { for (const q of [-1, 1]) ball(x, q * 20, -3, 14, on); gape(x, 0, 19, 11, on); for (const q of [-1, 1]) oval(x, '#ff9bb0', q * 42, 14, 6, 4); }); },
    maze(x, w, h, c, d, on, s) { for (const q of [-1, 1]) poly(x, '#ffd23f', [[q * w * .36 - 9, 14], [q * w * .4, -6], [q * w * .36 + 9, 14]]); box(x, c, -w / 2, 7, w, h - 7, 28); at(x, 0, h * .4, s, () => { dot(x, d, 0, -1, 29); line(x, '#fff', 5, () => { for (let t = 0; t < 13; t += .3) x.lineTo((3 + t * 1.5) * Math.cos(t), -1 + (3 + t * 1.5) * Math.sin(t)); }); for (const q of [-1, 1]) ball(x, q * 45, -8, 11, on); }); },
  };
  const bubbles = (x, c) => { for (const [a, b, r] of [[34, 40, 15], [58, 60, 7], [288, 52, 18], [262, 28, 7], [300, 108, 8], [20, 112, 9]]) dot(x, c, a, b, r); };
  const monsters = screens({
    look: { accent: '#53298f', dialog: '#6a43ad' },
    menu(x, keys, labels, sel, colored) {
      fresh(x, C.page); const cell = cells(keys.length);
      keys.forEach((k, i) => { const { a, b, w, h, s } = cell[i], on = i === sel, g = s > 1 ? 1.2 : s < 1 ? .8 : 1, [c, d] = tone(k, on, colored);
        for (const q of [-1, 1]) oval(x, d, a + w / 2 + q * w * .22, b + h - 2, 11, 5);
        if (on) { // white outline: the shape in white, moved around in a circle
          const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); q.translate(a + w / 2, b); MON[k](q, w, h, '#fff', '#fff', true, g);
          q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); for (let r = 0; r < 24; r++) x.drawImage(o, 5 * Math.cos(r * .2618), 5 * Math.sin(r * .2618));
        }
        if (sel >= 0 && !on) { const o = cell[sel], p = o.a - a, q = o.b - b, l = Math.hypot(p, q); look = [p / l, q / l]; }
        at(x, a + w / 2, b, 1, () => MON[k](x, w, h, c, d, on, g)); look = [0, 0];
        text(x, labels[k], a + w / 2, b + h - 10, 16, '#fff', w - 14);
      });
    },
    hero(x, a, b, size, mood) { // the big one with one eye
      const d = mix(C.body, '#000000', .3); at(x, a, b, size, () => {
        for (const q of [-1, 1]) { const up = mood === 'happy' || (mood === 'wave' && q > 0); line(x, C.body, 15, () => { x.moveTo(q * 56, up ? 0 : 14); if (up) x.quadraticCurveTo(q * 82, -14, q * 78, -46); else x.quadraticCurveTo(q * 80, 26, q * 74, 48); }); oval(x, d, q * 28, 76, 18, 8); }
        box(x, '#ffd23f', -44, -81, 30, 18, 7); box(x, C.body, -64, -71, 128, 146, 52); dot(x, d, 0, -14, 41);
        if (mood === 'wave' || mood === 'sleep') { dot(x, C.body, 0, -14, 35); line(x, INK, 7, () => (mood === 'wave' ? x.arc(0, -4, 22, Math.PI + .35, -.35) : x.arc(0, -26, 22, .35, Math.PI - .35))); } else { ball(x, 0, -14, 35, true, true); if (mood === 'tired') { x.fillStyle = mix(C.body, '#000000', .14); x.beginPath(); x.arc(0, -14, 36, Math.PI - .1, .1); x.closePath(); x.fill(); } }
        if (mood === 'tired') oval(x, INK, 0, 47, 9, 11); else gape(x, 0, 42, mood === 'sleep' ? 13 : 20, mood !== 'sleep'); oval(x, '#ff9bb0', -44, 32, 9, 6); oval(x, '#ff9bb0', 44, 32, 9, 6);
      });
    },
    sky(x, when) {
      if (when === 'evening') { fresh(x, NIGHT); stars(x); moon(x, 280, 46, 22, NIGHT); oval(x, '#18214a', 160, 184, 130, 12); }
      else { const c = when === 'tired' ? mix(C.page, '#8d93a0', .45) : C.page; fresh(x, c); bubbles(x, mix(c, '#ffffff', .4)); oval(x, mix(c, '#000000', .25), 160, 184, 140, 12); }
    },
    torch(x, on) { // lamp on the head of the big monster
      fresh(x, NIGHT); stars(x); if (on) for (const [c, r] of [['#38407a', 150], ['#5d5a72', 112], ['#a08a55', 78], ['#e6c04c', 50]]) dot(x, c, 196, 46, r);
      oval(x, '#18214a', 160, 228, 130, 11); line(x, C.body, 11, () => { x.moveTo(150, 96); x.quadraticCurveTo(150, 46, 190, 46); }); dot(x, on ? '#fff3a0' : '#8d8a74', 196, 46, 23); dot(x, on ? '#fff' : '#a9a68c', 189, 38, 6);
      monsters.hero(x, 160, 155, .9, on ? 'happy' : 'sleep'); if (!on) zz(x, 40, 96, '#fff');
    },
    caption(x, t, when) { text(x, t, 160, 226, 28, when === 'evening' ? '#fff' : INK, 304); },
    boot(x, t) {
      monsters.sky(x, 'day'); at(x, 53, 94, .78, () => MON.coloring(x, 104, 104, T.coloring, DARK.coloring, true, .9), -.05); at(x, 267, 94, .78, () => MON.settings(x, 104, 104, T.settings, DARK.settings, true, .95), .05);
      monsters.hero(x, 160, 105, 1, 'happy'); monsters.caption(x, t);
    },
  });

  // ---------- paper: layers of coloured paper with small shadows ----------
  const paper = (x, on, f, q = 1) => { x.save(); if (on) { x.shadowColor = 'rgba(20,25,40,.42)'; x.shadowBlur = 5 * q; x.shadowOffsetX = 1.5 * q; x.shadowOffsetY = 3 * q; } f(); x.restore(); };
  const wave = (x, c, y, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(-10, y); for (let a = 0; a < 340; a += 20) x.quadraticCurveTo(a, y + Math.sin(a * .023 + k) * 13 - 5, a + 10, y + Math.sin((a + 10) * .023 + k) * 13); x.lineTo(340, 250); x.lineTo(-10, 250); x.fill(); };
  const cloud = (x, a, b, s) => paper(x, true, () => at(x, a, b, s, () => { x.fillStyle = '#fff'; x.beginPath(); x.arc(-16, 0, 12, 0, 7); x.arc(2, -7, 17, 0, 7); x.arc(20, 1, 11, 0, 7); x.roundRect(-28, 0, 59, 12, 6); x.fill(); }));
  const papercut = screens({
    look: { accent: '#1f5f9c', dialog: '#2f6fa8' },
    menu(x, keys, labels, sel, colored) {
      fresh(x, C.page); paper(x, true, () => wave(x, mix(C.page, C.body, .4), 120, 1)); paper(x, true, () => wave(x, mix(C.page, C.body, .75), 190, 3));
      const cell = cells(keys.length), tilt = [-.012, .01, .012, -.01, .012, -.01];
      const sheet = (k, i) => { const { a, b, w, h, s, up } = cell[i], on = i === sel, [c] = tone(k, on, colored); x.save(); x.translate(a + w / 2, b + h / 2); x.rotate(tilt[i] || 0);
        if (on) paper(x, true, () => box(x, '#fffdf5', -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 10), 1.6);
        paper(x, true, () => box(x, c, -w / 2, -h / 2, w, h, 7)); paper(x, true, () => box(x, mix(c, '#ffffff', on ? .42 : .2), -w / 2 + 8, -h / 2 + 7, w - 16, h - 35, 18), .6);
        paper(x, true, () => at(x, 0, -h / 2 + up - 1, s * (on ? 1 : .9), () => (k === 'settings' ? gear(x, '#ffd23f', c, 30) : TOY[k](x))), .5);
        text(x, labels[k], 0, h / 2 - 9, 16, '#fff', w - 12); x.restore(); };
      keys.forEach((k, i) => i !== sel && sheet(k, i)); if (sel >= 0) sheet(keys[sel], sel); // the selected one lies on top
    },
    hero(x, a, b, size, mood) { // the round camera of the calm design
      at(x, a, b, 1.08 * size, () => {
        if (mood === 'wave') paper(x, true, () => { line(x, C.body, 13, () => { x.moveTo(58, 12); x.quadraticCurveTo(84, 6, 88, -26); }); dot(x, C.body, 88, -29, 9); });
        paper(x, true, () => box(x, '#ffd23f', -46, -56, 32, 26, 7)); paper(x, true, () => box(x, C.body, -66, -44, 132, 92, 24)); paper(x, true, () => box(x, mix(C.body, '#000000', .2), -66, 22, 132, 26, 13), .5); paper(x, true, () => box(x, '#fff3b8', 34, -36, 22, 14, 4), .6); paper(x, true, () => dot(x, '#fffdf5', 0, 2, 40)); paper(x, true, () => dot(x, '#a9e0f7', 0, 2, 31), .6);
        for (const q of [-1, 1]) { if (mood === 'happy') { dot(x, INK, q * 12, -3, 5.6); dot(x, '#fff', q * 12 + 2, -5, 2); } else line(x, INK, 3.8, () => (mood === 'wave' ? x.arc(q * 12, 1, 6, Math.PI + .2, -.2) : x.arc(q * 12, -5, 6, .2, Math.PI - .2))); oval(x, '#ff8fa3', q * 20, 9, 5, 4); }
        if (mood === 'tired') oval(x, INK, 0, 15, 4.5, 6); else line(x, INK, 3.8, () => x.arc(0, 7, 8.5, .25, Math.PI - .25));
      });
    },
    sky(x, when) {
      const night = when === 'evening', dull = when === 'tired'; fresh(x, night ? NIGHT : dull ? mix(C.page, '#8d93a0', .45) : C.page);
      if (night) { stars(x); paper(x, true, () => dot(x, '#ffe9a6', 266, 48, 24)); }
      else if (when === 'day') { paper(x, true, () => dot(x, '#fff3b8', 236, 66, 50)); paper(x, true, () => dot(x, '#ffd23f', 236, 66, 32)); cloud(x, 58, 48, 1); cloud(x, 292, 104, .7); } else cloud(x, 50, 40, .9);
      const g = night ? ['#3b7a55', '#2f6848', '#1d4d35'] : dull ? ['#93b48c', '#6f9a74', '#3f6e4d'] : ['#8ed07c', '#4bae5c', '#1b8244'];
      paper(x, true, () => wave(x, g[0], 146, 2)); paper(x, true, () => wave(x, g[1], 170, 4)); papercut.front = g[2];
    },
    caption(x, t) { paper(x, true, () => wave(x, papercut.front, 198, 0)); text(x, t, 160, 227, 27, '#fff', 300); },
    floor(x) { paper(x, true, () => wave(x, mix(C.page, C.body, .6), 222, 1)); },
    torch(x, on) { // light of yellow paper
      fresh(x, on ? '#34407c' : NIGHT); const star = (a, b, r, c) => paper(x, true, () => poly(x, c, Array.from({ length: 10 }, (_, i) => { const q = i * Math.PI / 5, s = i % 2 ? r * .45 : r; return [a + s * Math.sin(q), b - s * Math.cos(q)]; })), .5);
      paper(x, true, () => wave(x, on ? '#3b7a55' : '#24503d', 176, 2));
      if (on) { [['#c98f2e', 0], ['#f0b83a', 34], ['#ffd95c', 68], ['#fff3b8', 104]].forEach(([c, w]) => paper(x, true, () => poly(x, c, [[122 + w * .12, 140], [w - 34, -20], [354 - w, -20], [198 - w * .12, 140]]))); for (const [a, b, r] of [[124, 36, 11], [160, 74, 9], [196, 30, 12]]) star(a, b, r, '#ff8a3c'); }
      else { for (const [a, b, r] of [[36, 40, 10], [100, 74, 7], [70, 124, 6], [220, 34, 8], [292, 116, 7]]) star(a, b, r, '#ffe9a6'); paper(x, true, () => dot(x, '#ffe9a6', 276, 52, 22)); zz(x, 222, 122, '#fff'); }
      paper(x, true, () => wave(x, on ? '#2f6848' : '#1a3d2e', 214, 0));
      paper(x, true, () => box(x, mix(C.body, '#000000', .16), 131, 172, 58, 84, 8)); paper(x, true, () => { x.fillStyle = C.body; x.beginPath(); x.moveTo(112, 136); x.lineTo(208, 136); x.lineTo(204, 164); x.quadraticCurveTo(200, 188, 180, 190); x.lineTo(140, 190); x.quadraticCurveTo(120, 188, 116, 164); x.fill(); });
      paper(x, true, () => box(x, '#fffdf5', 106, 128, 108, 16, 7)); box(x, on ? '#fff3b8' : '#8d97b8', 114, 132, 92, 7, 3.5);
      for (const q of [-1, 1]) { if (on) { dot(x, INK, 160 + q * 13, 160, 5.4); dot(x, '#fff', 162 + q * 13, 158, 1.9); } else line(x, INK, 3.6, () => x.arc(160 + q * 13, 157, 5.8, .2, Math.PI - .2)); oval(x, '#ff8fa3', 160 + q * 26, 170, 5, 4); }
      line(x, INK, 3.6, () => { if (on) x.arc(160, 167, 8, .25, Math.PI - .25); else { x.moveTo(156, 174); x.lineTo(164, 174); } }); paper(x, true, () => box(x, '#fffdf5', 147, 198, 26, 34, 13)); paper(x, true, () => dot(x, on ? '#4bae5c' : '#9aa1a8', 160, on ? 210 : 221, 9), .5);
    },
    boot(x, t) { papercut.sky(x, 'day'); papercut.hero(x, 140, 124, 1, 'happy'); papercut.caption(x, t); },
  });

  // ---------- pixel: a small video game ----------
  const PAL = { w: '#ffffff', k: '#161a2b', d: '#2a2f4a', c: '#8fe3ff', b: '#2f9fe0', y: '#ffd23f', r: '#ff5a4d', g: '#3ccf6a', G: '#1f9a4a', s: '#c9d3e6', o: '#ff9a3c', p: '#ff9bc4' };
  const SPRITE = {
    photo: ['...yyyy.........', '..wwwwwww..yyy..', '.wwwwwwwwwwwwww.', 'wwwwwddddwwwwwww', 'wwwwdccccdwwwrww', 'wwwdccbbccdwwwww', 'wwwdcbbbbcdwwwww', 'wwwdcbbbbcdwwwww', 'wwwdccbbccdwwwww', 'wwwwdccccdwwwwww', 'wwwwwddddwwwwwww', '.wwwwwwwwwwwwww.'],
    gallery: ['...sssssssssssss', '...sbbbbbbbbbbbs', 'wwwwwwwwwwwwwbbs', 'wcccccccccccwbbs', 'wcccccccyyccwbbs', 'wccgccccyyccwbbs', 'wcgggcccccccwbbs', 'wgggggcgccccwbbs', 'wggggggggcccwsss', 'wgggGggggggcw...', 'wggGGGgggggGw...', 'wwwwwwwwwwwww...'],
    coloring: ['wwwwwwwwwww..pp.', 'wwwrrwwwwww.pppp', 'wwrrrrwwwwwyypp.', 'wrryyrrwwwyyyy..', 'wrryyrrwwyyyyw..', 'wwrrrrwwyyyyww..', 'wwwrrwwyyyywww..', 'wwwgwwyyyywwww..', 'wwwgwwoyywwwww..', 'wggggwkowwwwww..', 'wwwgwwwwwwwwww..', 'wwwwwwwwwwwwww..'],
    settings: ['.....www.....', '.ww..www..ww.', '.wwwwwwwwwww.', '..wwwwwwwww..', '..wwwdddwww..', 'wwwwdyyydwwww', 'wwwwdyyydwwww', 'wwwwdyyydwwww', '..wwwdddwww..', '..wwwwwwwww..', '.wwwwwwwwwww.', '.ww..www..ww.', '.....www.....'],
    video: ['................', '................', 'wwwwwwwwww....ww', 'wrrwwwwwww..wwww', 'wrrwwwwwwwwwwwww', 'wwwwddddwwwwwwww', 'wwwwdccdwwwwwwww', 'wwwwddddwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwww..wwww', 'wwwwwwwwww....ww', '................'],
    music: ['....wwwwwwwwww', '....wwwwwwwwww', '....wwwwwwwwww', '....ww......ww', '....ww......ww', '....ww......ww', '....ww......ww', '.yyyww...yyyww', 'yyyyyw..yyyyyw', 'yyyyyy..yyyyyy', 'yyyyyy..yyyyyy', '.yyyy....yyyy.'],
    torch: ['.y....y....y.', '..y...y...y..', '.............', '.yyyyyyyyyyy.', '.wwwwwwwwwww.', '..wwwwwwwww..', '...wwwwwww...', '....wwwww....', '....wdddw....', '....wdddw....', '....wwwww....', '....wwwww....'],
    maze: ['wwwwwwwwwwww', 'wggggggggggw', 'wgwwwwwwwwgw', 'wgwggggggwgw', 'wgwgwwwwgwgw', 'wgwgwyywgwgw', 'wgwgwwywgwgw', 'wgwgggggwwgw', 'wgwwwwwwwwgw', 'wggggggggggw', 'wwwwwwwwwwgw', '..........gw'],
    cloud: ['....www.......', '..wwwwwwww....', '.wwwwwwwwwwww.', 'wwwwwwwwwwwwww', 'ssssssssssssss'], tree: ['..ggg..', '.ggggg.', 'ggGgggg', 'gggggGg', '.ggGgg.', '...o...', '...o...', '...o...'],
  };
  const sprite = (x, rows, a, b, s, extra = {}) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { x.fillStyle = extra[ch] || PAL[ch]; x.fillRect(Math.round(a) + i * s, Math.round(b) + j * s, s, s); } }));
  // Letters, 7 lines high, two more below the line
  const GLYPH = {
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', H: '10001 10001 10001 11111 10001 10001 10001', M: '10001 11011 10101 10101 10001 10001 10001', V: '10001 10001 10001 10001 10001 01010 00100',
    a: '0000 0000 0110 0001 0111 1001 0111', d: '0001 0001 0111 1001 1001 1001 0111', e: '0000 0000 0110 1001 1111 1000 0111', g: '0000 0000 0111 1001 1001 1001 0111 0001 0110', i: '1 0 1 1 1 1 1', k: '1000 1000 1001 1010 1100 1010 1001', l: '10 10 10 10 10 10 01', m: '00000 00000 11010 10101 10101 10101 10101', n: '0000 0000 1110 1001 1001 1001 1001', o: '0000 0000 0110 1001 1001 1001 0110', r: '000 000 101 110 100 100 100', s: '0000 0000 0111 1000 0110 0001 1110', t: '010 010 111 010 010 010 001', u: '0000 0000 1001 1001 1001 1001 0111', 'C': '01111 10000 10000 10000 10000 10000 01111', 'D': '11110 10001 10001 10001 10001 10001 11110', 'G': '01111 10000 10000 10011 10001 10001 01111', 'I': '111 010 010 010 010 010 111', 'J': '0011 0001 0001 0001 0001 1001 0110', 'K': '1001 1010 1100 1100 1010 1001 1001', 'L': '1000 1000 1000 1000 1000 1000 1111', 'N': '10001 11001 10101 10101 10011 10001 10001', 'O': '01110 10001 10001 10001 10001 10001 01110', 'P': '11110 10001 10001 11110 10000 10000 10000', 'Q': '01110 10001 10001 10001 10101 10010 01101', 'R': '11110 10001 10001 11110 10100 10010 10001', 'S': '01111 10000 10000 01110 00001 00001 11110', 'T': '11111 00100 00100 00100 00100 00100 00100', 'U': '10001 10001 10001 10001 10001 10001 01110', 'W': '10001 10001 10001 10101 10101 11011 10001', 'X': '10001 10001 01010 00100 01010 10001 10001', 'Y': '10001 10001 01010 00100 00100 00100 00100', 'Z': '11111 00001 00010 00100 01000 10000 11111', 'Ä': '10001 00000 01110 10001 11111 10001 10001', 'Ö': '10001 00000 01110 10001 10001 10001 01110', 'Ü': '10001 00000 10001 10001 10001 10001 01110', 'b': '1000 1000 1110 1001 1001 1001 1110', 'c': '000 000 011 100 100 100 011', 'f': '011 010 111 010 010 010 010', 'h': '1000 1000 1110 1001 1001 1001 1001', 'j': '01 00 01 01 01 01 01 01 10', 'p': '0000 0000 1110 1001 1001 1001 1110 1000 1000', 'q': '0000 0000 0111 1001 1001 1001 0111 0001 0001', 'v': '00000 00000 10001 10001 10001 01010 00100', 'w': '00000 00000 10001 10101 10101 10101 01010', 'x': '00000 00000 10001 01010 00100 01010 10001', 'y': '0000 0000 1001 1001 1001 1001 0111 0001 0110', 'z': '0000 0000 1111 0001 0110 1000 1111', 'ä': '1001 0000 0110 0001 0111 1001 0111', 'ö': '1001 0000 0110 1001 1001 1001 0110', 'ü': '1001 0000 1001 1001 1001 1001 0111', 'ß': '0110 1001 1010 1001 1001 1001 1010', '-': '000 000 000 111 000 000 000', ',': '00 00 00 00 00 00 01 01 10', '.': '0 0 0 0 0 0 1', '?': '0110 1001 0001 0010 0100 0000 0100', 'é': '0010 0100 0110 1001 1111 1000 0111', 'è': '0100 0010 0110 1001 1111 1000 0111', 'ê': '0110 1001 0110 1001 1111 1000 0111', 'ë': '1001 0000 0110 1001 1111 1000 0111', 'á': '0010 0100 0110 0001 0111 1001 0111', 'à': '0100 0010 0110 0001 0111 1001 0111', 'ç': '000 000 011 100 100 100 011 001 010', 'ï': '101 000 010 010 010 010 010', 'í': '01 10 01 01 01 01 01', 'ì': '10 01 10 10 10 10 10', 'ó': '0010 0100 0110 1001 1001 1001 0110', 'ò': '0100 0010 0110 1001 1001 1001 0110', 'ô': '0110 1001 0110 1001 1001 1001 0110', 'ú': '0010 0100 1001 1001 1001 1001 0111', 'ù': '0100 0010 1001 1001 1001 1001 0111', 'ñ': '0101 1010 1110 1001 1001 1001 1001', 'À': '01000 00100 01110 10001 11111 10001 10001', 'É': '00100 01000 11111 10000 11110 10000 11111', '’': '01 01 10 00 00 00 00', '¡': '0 0 1 0 1 1 1 1 1', '!': '1 1 1 1 1 0 1', ' ': '00 00 00 00 00 00 00',
  };
  const pixText = (x, t, cx, y, s, c, shade) => {
    const g = [...t].map((l) => { if (!GLYPH[l]) throw new Error('No pixel letter ' + l); return GLYPH[l].split(' '); }), w = g.reduce((n, r) => n + r[0].length + 1, -1) * s;
    for (const [d, col] of [[s, shade], [0, c]]) { if (!col) continue; let a = Math.round(cx - w / 2); x.fillStyle = col; for (const r of g) { r.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') x.fillRect(a + i * s + d, y + j * s + d, s, s); })); a += (r[0].length + 1) * s; } }
    return w;
  };
  /** Pixel letters in the largest size that fits, otherwise the normal font without soft edges. y: top */
  const pixFit = (x, t, cx, y, s, c, max, shade) => { const big = s > 2;
    const known = [...t].every((l) => GLYPH[l]), n = known ? [...t].reduce((q, l) => q + GLYPH[l].split(' ')[0].length + 1, -1) : 0;
    for (; known && s >= 2; s--) if (n * s <= max) return pixText(x, t, cx, y, s, c, shade);
    if (/[\u2e80-\uffef]/.test(t)) { if (shade) text(x, t, cx + 2, y + (big ? 26 : 15), big ? 26 : 15, shade, max); text(x, t, cx, y + (big ? 24 : 14), big ? 26 : 15, c, max); return; } // Chinese signs are too fine for dots
    s = big ? 2 : 1;
    const z = Math.max(1, Math.min(2, s)), k = document.createElement('canvas'); k.width = Math.floor(max / z); k.height = 22; const q = k.getContext('2d', { willReadFrequently: true }); text(q, t, k.width / 2, 15, 14, '#fff', k.width);
    const d = q.getImageData(0, 0, k.width, 22).data; for (const [o, col] of [[z, shade], [0, c]]) { if (!col) continue; x.fillStyle = col; for (let i = 0; i < k.width * 22; i++) if (d[i * 4 + 3] > 115) x.fillRect(Math.round(cx - max / 2) + (i % k.width) * z + o, y + (Math.floor(i / k.width) - 2) * z + o, z, z); }
  };
  const pbox = (x, c, a, b, w, h, s = 4) => { x.fillStyle = c; x.fillRect(a + s, b, w - 2 * s, h); x.fillRect(a, b + s, w, h - 2 * s); };
  const PIX = (mood) => {
    const eyes = { happy: ['wwkkwwwwkkww', 'wwkkwwwwkkww'], wave: ['wwkkwwwwkkww', 'wkwwkwwkwwkw'], tired: ['wwwwwwwwwwww', 'wkkkwwwwkkkw'] }[mood], mouth = mood === 'tired' ? ['pwwwwkkwwwwp', 'wwwwkkwwww'] : ['pwwkwwwwkwwp', 'wwwkkkkwww'];
    return ['....yyyy............', '..BBBBBBBBBBBBBBBB..', '.BBBBBBBBBBBBBByyBB.', '.BBBBBwwwwwwwwByyBB.', '.BBBBwwwwwwwwwwBBBB.', '.BBBwwwwwwwwwwwwBBBB', `.BBB${eyes[0]}BBBB`, `BBBB${eyes[1]}BBBB`, 'BBBBwwwwwwwwwwwwBBB.', `BBBB${mouth[0]}BBB.`, `.BBBB${mouth[1]}BBBB.`, '.BBBBBwwwwwwwwBBBBB.', '.BBBBBBBBBBBBBBBBBB.', '..BBBBBBBBBBBBBBBB..', '.....kkk....kkk.....', '.....kkk....kkk.....', '....rrrr....rrrr....'];
  };
  const pcells = (n) => { const cols = n === 3 || n > 4 ? 3 : 2, one = n < 4, w = cols === 3 ? 96 : 148; return Array.from({ length: n }, (_, i) => [8 + (i % cols) * (w + 8) + shift(n, i, w + 8), one ? 48 : 12 + Math.floor(i / cols) * 112, w, one ? 144 : 104]); };
  const checks = (x) => { fresh(x, C.deep); x.fillStyle = 'rgba(255,255,255,.08)'; for (let j = 0; j < 15; j++) for (let i = j % 2; i < 20; i += 2) x.fillRect(i * 16, j * 16, 16, 16); };
  const pbattery = (x, a, b) => { pbox(x, '#fff', a, b, 56, 32); x.fillStyle = '#fff'; x.fillRect(a + 56, b + 8, 8, 16); x.fillStyle = PAL.k; x.fillRect(a + 4, b + 4, 48, 24); x.fillStyle = PAL.r; x.fillRect(a + 8, b + 8, 12, 16); };
  const pixel = screens({
    look: { accent: '#2b2f6e', dialog: '#343a7a' }, tiles: pcells,
    menu(x, keys, labels, sel, colored) {
      checks(x); const cell = pcells(keys.length), low = keys.length < 4 ? 24 : 0;
      keys.forEach((k, i) => { const [a, b, w, h] = cell[i], on = i === sel, [c, d] = tone(k, on, colored), m = SPRITE[k];
        if (on) pbox(x, '#ffd23f', a - 8, b - 8, w + 16, h + 16);
        pbox(x, d, a, b, w, h); pbox(x, c, a, b, w, h - 8); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(a + 4, b, w - 8, 4);
        sprite(x, m, a + w / 2 - m[0].length * 2, b + low + (on ? 8 : 12), 4); pixFit(x, labels[k], a + w / 2, b + 71 + low * 1.5, 2, '#fff', w - 8);
      });
    },
    hero(x, a, b, size, mood) { const s = Math.round(6 * size), p = Math.round(a - 10 * s), q = Math.round(b - 8.5 * s); if (mood === 'wave') { x.fillStyle = C.body; for (const [i, j] of [[19, 7], [19, 8], [20, 6], [20, 7], [20, 8], [21, 4], [21, 5], [21, 6], [21, 7], [22, 2], [22, 3], [22, 4], [22, 5], [22, 6], [21, 3], [23, 3], [23, 4]]) x.fillRect(p + i * s, q + j * s, s, s); } sprite(x, PIX(mood), p, q, s, { B: C.body }); },
    sky(x, when) {
      const dull = when === 'tired', sky = when === 'evening' ? '#141a38' : dull ? mix(C.deep, '#5a6070', .4) : C.deep; fresh(x, sky); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 88, W, 100); x.fillRect(0, 128, W, 60);
      for (const [a, b] of [[24, 24], [84, 52], [136, 16], [212, 28], [292, 92], [40, 104], [236, 80]]) { x.fillStyle = '#ffeeb0'; x.fillRect(a, b, 4, 4); }
      if (when === 'evening') { pbox(x, '#ffeeb0', 256, 20, 40, 40, 8); pbox(x, sky, 272, 16, 32, 32, 8); } else if (when === 'day') pbox(x, '#ffd23f', 256, 20, 40, 40, 8);
      if (when !== 'pc') { sprite(x, SPRITE.cloud, 12, 60, 4); if (when === 'day') sprite(x, SPRITE.cloud, 220, 104, 4); x.fillStyle = '#1f9a4a'; for (const [a, b, w] of [[0, 148, 56], [16, 136, 24], [256, 152, 64], [276, 140, 28]]) x.fillRect(a, b, w, 60); sprite(x, SPRITE.tree, 24, 144, 5); sprite(x, SPRITE.tree, 256, 144, 5); }
      x.fillStyle = '#3ccf6a'; x.fillRect(0, 184, W, 12); x.fillStyle = '#1f7a40'; for (let i = 0; i < 20; i++) x.fillRect(i * 16, 192, 8, 4); x.fillStyle = '#6b4230'; x.fillRect(0, 196, W, 44); x.fillStyle = '#573424'; for (let i = 0; i < 14; i++) x.fillRect(i * 24 + (i % 2) * 8, 204 + (i % 3) * 12, 8, 4);
    },
    torch(x, on) {
      fresh(x, on ? '#2b3470' : '#141a38'); for (const [a, b] of [[24, 24], [84, 56], [40, 112], [136, 24], [212, 32], [292, 96], [244, 128], [264, 24]]) { x.fillStyle = '#ffeeb0'; x.fillRect(a, b, 4, 4); if (b < 40) for (const [p, q] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) x.fillRect(a + p, b + q, 4, 4); }
      if (on) for (const [c, w] of [['#6d6a78', 48], ['#e0b43a', 24], ['#fff0a0', 0]]) { x.fillStyle = c; for (let j = 0; j < 15; j++) { const r = 44 + w * .5 + j * (4 + w / 8); x.fillRect(160 - Math.round(r / 4) * 4, 112 - j * 8, Math.round(r / 4) * 8, 8); } }
      x.fillStyle = on ? '#3ccf6a' : '#1f7a40'; x.fillRect(0, 216, W, 24); x.fillStyle = on ? '#1f9a4a' : '#175c31'; for (let i = 0; i < 20; i++) x.fillRect(i * 16, 224, 8, 8);
      const e = on ? ['BBkkBBBBBkkBB', 'BBkkBBBBBkkBB', 'BpBBkBBBkBBpB', '.BBBBkkkBBBB.'] : ['BBBBBBBBBBBBB', 'BkkkBBBBBkkkB', 'BpBBBBBBBBBpB', '.BBBBkkkBBBB.'], s = on ? ['wgw', 'wsw'] : ['wsw', 'wrw'];
      sprite(x, ['.lllllllllll.', 'wwwwwwwwwwwww', 'BBBBBBBBBBBBB', ...e, '..BBBBBBBBB..', '...BBBBBBB...', `...BB${s[0]}BB...`, `...BB${s[1]}BB...`, '...BBBBBBB...', '...BBBBBBB...', '...BBBBBBB...', '...BBBBBBB...'], 108, 120, 8, { B: C.body, l: on ? '#fff0a0' : '#7b86ab' });
      if (!on) { pixText(x, 'Z', 236, 104, 4, '#fff'); pixText(x, 'Z', 264, 76, 3, '#fff'); }
    },
    caption(x, t) { pixFit(x, t.replace(/[\u00a0\u202f]/g, ' '), 160, 203, 4, '#fff', 304, '#2e1b13'); },
    boot(x, t) { pixel.sky(x, 'day'); pixel.hero(x, 160, 133, 1, 'happy'); pixel.caption(x, t); },
    shutdown(x, t) { pixel.sky(x, 'evening'); pixel.hero(x, 160, 133, 1, 'wave'); pixel.caption(x, t); },
    lowBattery(x, t) { pixel.sky(x, 'tired'); pixel.hero(x, 160, 133, 1, 'tired'); pbattery(x, 244, 24); for (const [a, b, s] of [[228, 92, 3], [250, 72, 2]]) pixText(x, 'Z', a, b, s, '#fff'); pixel.caption(x, t); },
    usb(x, t) {
      pixel.sky(x, 'pc'); pixel.hero(x, 76, 141, .83, 'happy'); x.fillStyle = '#c9d3e6'; for (const [a, b, w, h] of [[128, 156, 24, 4], [148, 128, 4, 32], [148, 124, 32, 4]]) x.fillRect(a, b, w, h);
      pbox(x, '#c9d3e6', 180, 72, 116, 84); x.fillStyle = PAL.k; x.fillRect(188, 80, 100, 68); sprite(x, SPRITE.gallery, 206, 90, 4); pbox(x, '#8f9bb3', 168, 160, 140, 16); pixel.caption(x, t);
    },
    webcam(x, t) { pixel.sky(x, 'pc'); pixel.hero(x, 160, 125, 1.17, 'happy'); pbox(x, '#ff5a4d', 276, 20, 24, 24, 4); pixel.caption(x, t); },
    settingsLight(x, t) { checks(x); sprite(x, SPRITE.settings, 11, 7, 2); pixFitLeft(x, t, 46, 11); list(x); },
  });
  const pixFitLeft = (x, t, a, y) => { const n = [...t].every((l) => GLYPH[l]) ? [...t].reduce((q, l) => q + GLYPH[l].split(' ')[0].length + 1, -1) * 2 : 0; if (n && n < 260) pixText(x, t, a + n / 2, y, 2, '#fff'); else text(x, t, a, 26, 18, '#fff', 260, 'left'); };

  /** The calm design is in theme.js and has no entry here */
  K.designs = { animals, monsters, paper: papercut, pixel };
  for (const d of Object.values(K.designs)) d.look = { ...d.look, tiles: T, strong: T };
  K.useDesignColor = (name) => { C = CAM[Object.hasOwn(CAM, name) ? name : 'classic']; };
})(globalThis.KidCam = globalThis.KidCam || {});
