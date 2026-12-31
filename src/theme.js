// Original artwork of the calm kids theme, drawn on a canvas, in the colour of the camera. Contains nothing from the manufacturer firmware.
(function (K) {
  'use strict';
  const W = 320, H = 240, INK = '#454f5c', FONT = 'Poppins, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
/** Main menu, selected row and windows look the same for every camera colour: children find their way by these colours. */
  const SAME = { button: '#f0c465', accent: '#3f6480', dialog: '#4d708a', dialogBorder: '#dbe3cc',
    tiles: { photo: '#cc8570', video: '#c79a5b', music: '#b5809c', gallery: '#6694ad', coloring: '#80a178', settings: '#998fad', torch: '#56659c', maze: '#5fa3a0' },
    // stronger, for the coloured entry between gray ones
    strong: { photo: '#d9694a', video: '#d4922c', music: '#c25a90', gallery: '#3a86b7', coloring: '#5c9e4c', settings: '#8463c0', torch: '#3d4f9e', maze: '#1f9a94' } };
  /** What follows the colour of the camera. body, cheek: mascot; rim: its light outline; bg, strip: backgrounds; panel, rule: list of the settings.
   *  The display of the camera shows pale tones as white, so the backgrounds have to be clearly coloured. */
  const COLORS = {
    classic: { swatch: '#d98f79', body: '#d98f79', cheek: '#f0b3a2', bg: '#f6f1e6', strip: '#e3e8d8', panel: '#ffffff', rule: '#e6dfd0' },
    blue: { swatch: '#a3cde8', body: '#a3cde8', cheek: '#f0b9b0', rim: true, bg: '#b5d9f0', strip: '#8fc3e4', panel: '#dcedf8', rule: '#b5d9f0' },
    green: { swatch: '#b7dba8', body: '#b7dba8', cheek: '#f0b9a6', rim: true, bg: '#c2e2b2', strip: '#9fcd8b', panel: '#e2f2da', rule: '#c2e2b2' },
    pink: { swatch: '#f4b6c8', body: '#f4b6c8', cheek: '#ee93a8', rim: true, bg: '#f7c0d0', strip: '#ee9db4', panel: '#fce2ea', rule: '#f7c0d0' },
    purple: { swatch: '#c6b3e6', body: '#c6b3e6', cheek: '#eeb0c0', rim: true, bg: '#d0bfee', strip: '#b49fe0', panel: '#e9e0f8', rule: '#d0bfee' },
    gray: { swatch: '#5f6771', body: '#69727d', cheek: '#f0b3a2', rim: true, bg: '#b9c0c8', strip: '#98a1ab', panel: '#e0e4e8', rule: '#b9c0c8' },
  };
  let look, BG, design;
  /** Selects the colours for the drawing functions below. Unknown names (files of a newer builder) fall back to the standard look. */
  const use = ({ color: c, design: d } = {}) => { design = K.designs && Object.hasOwn(K.designs, d) ? K.designs[d] : null; look = { ...SAME, ...COLORS[Object.hasOwn(COLORS, c) ? c : 'classic'], ...design?.look }; BG = look.bg; if (design) K.useDesignColor(c); };
  use();
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  const dot = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const line = (x, w, c, f) => { x.lineWidth = w; x.lineCap = 'round'; x.strokeStyle = c; x.beginPath(); f(); x.stroke(); };
  const text = (x, t, cx, y, size, color, max = 300, align = 'center') => {
    x.fillStyle = color; x.textAlign = align;
    do { x.font = `700 ${size}px ${FONT}`; } while (x.measureText(t).width > max && --size > 8);
    x.fillText(t, cx, y);
  };
  const gear = (x, c) => { x.fillStyle = c; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); rr(x, -6, -27, 12, 16, 3); x.fill(); x.restore(); } dot(x, 0, 0, 20); };
  const ICON = {
    photo(x, c) { x.fillStyle = '#fff'; rr(x, -13, -24, 26, 14, 4); x.fill(); rr(x, -31, -17, 62, 42, 9); x.fill(); x.fillStyle = c; dot(x, 0, 4, 15); x.fillStyle = '#fff'; dot(x, 0, 4, 9); x.fillStyle = c; dot(x, 23, -9, 3); },
    video(x, c) { x.fillStyle = '#fff'; rr(x, -32, -18, 44, 38, 8); x.fill(); x.beginPath(); x.moveTo(16, -4); x.lineTo(32, -15); x.lineTo(32, 17); x.lineTo(16, 6); x.fill(); x.fillStyle = c; dot(x, -20, -7, 4); },
    music(x) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-15, 18, 9, 7, -.3, 0, 7); x.ellipse(17, 12, 9, 7, -.3, 0, 7); x.fill(); line(x, 5, '#fff', () => { x.moveTo(-8, 17); x.lineTo(-8, -18); x.lineTo(23, -24); x.lineTo(23, 11); }); line(x, 5, '#fff', () => { x.moveTo(-8, -9); x.lineTo(23, -15); }); },
    gallery(x, c) { x.save(); x.rotate(.16); x.fillStyle = 'rgba(255,255,255,.55)'; rr(x, -26, -22, 56, 44, 6); x.fill(); x.restore(); x.fillStyle = '#fff'; rr(x, -31, -21, 58, 45, 6); x.fill(); x.fillStyle = c; rr(x, -26, -16, 48, 35, 3); x.fill(); x.fillStyle = '#fff'; dot(x, 10, -6, 5); x.beginPath(); x.moveTo(-26, 19); x.lineTo(-11, -4); x.lineTo(1, 12); x.lineTo(8, 4); x.lineTo(22, 19); x.fill(); },
    coloring(x, c) {
      x.fillStyle = '#fff'; rr(x, -31, -26, 48, 52, 7); x.fill(); // sheet with a flower
      x.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; dot(x, -12 + 7.6 * Math.cos(a), -7 + 7.6 * Math.sin(a), 5.2); }
      x.fillStyle = '#fff'; dot(x, -12, -7, 3.8);
      x.save(); x.translate(-1, 20); x.rotate(.8); // pencil, the point is at 0, 0
      const body = () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(-7, -14.7); x.lineTo(-7, -49); x.quadraticCurveTo(-7, -52, -4, -52); x.lineTo(4, -52); x.quadraticCurveTo(7, -52, 7, -49); x.lineTo(7, -14.7); x.closePath(); };
      x.lineJoin = 'round'; x.lineWidth = 6.4; x.strokeStyle = c; body(); x.stroke(); x.fillStyle = '#fff'; body(); x.fill();
      x.lineWidth = 2.4; x.lineCap = 'butt'; for (const y of [-14.7, -43.3]) { x.beginPath(); x.moveTo(-7, y); x.lineTo(7, y); x.stroke(); }
      x.restore();
    },
    maze(x) { // square spiral
      x.save(); x.lineJoin = 'round';
      line(x, 7, '#fff', () => { x.moveTo(-28, 27); x.lineTo(-28, -26); x.lineTo(28, -26); x.lineTo(28, 26); x.lineTo(-13, 26); x.lineTo(-13, -11); x.lineTo(13, -11); x.lineTo(13, 8); });
      x.restore();
    },
    torch(x, c) { // points to the top right
      x.save(); x.translate(-3, 5); x.rotate(.62); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-17, -16); x.lineTo(17, -16); x.lineTo(17, -10); x.quadraticCurveTo(16, 0, 9, 5); x.lineTo(9, 26); x.quadraticCurveTo(9, 31, 4, 31); x.lineTo(-4, 31); x.quadraticCurveTo(-9, 31, -9, 26); x.lineTo(-9, 5); x.quadraticCurveTo(-16, 0, -17, -10); x.fill();
      x.fillStyle = c; rr(x, -3, 9, 6, 11, 3); x.fill(); for (const [a, b, p, q] of [[0, -24, 0, -34], [-13, -23, -18, -32], [13, -23, 18, -32]]) line(x, 5, '#ffd95c', () => { x.moveTo(a, b); x.lineTo(p, q); }); x.restore();
    },
    settings(x, c) { gear(x, '#fff'); x.fillStyle = c; dot(x, 0, 0, 8.5); },
  };
  // Small symbols of the apps, 22 x 22 dots, drawn dot by dot (one number per line, the highest bit is on the left)
  const SMALL = {
    photo: [0x000000, 0x000000, 0x007f80, 0x00ffc0, 0x00ffc0, 0x0ffffc, 0x1ffffe, 0x3fe1ff, 0x3f807f, 0x3f807f, 0x3f003f, 0x3f003f, 0x3f003f, 0x3f003f, 0x3f807f, 0x3f807f, 0x3fe1ff, 0x3fffff, 0x1ffffe, 0x0ffffc, 0x000000, 0x000000],
    video: [0x000000, 0x000000, 0x000000, 0x000000, 0x0ffc01, 0x1ffe03, 0x3fff07, 0x3fff0f, 0x3fff1f, 0x3fff3f, 0x3fff7f, 0x3fff7f, 0x3fff3f, 0x3fff1f, 0x3fff0f, 0x3fff07, 0x1ffe03, 0x0ffc01, 0x000000, 0x000000, 0x000000, 0x000000],
    music: [0x000000, 0x000fc0, 0x000fc0, 0x000ff0, 0x000ff0, 0x000e70, 0x000e78, 0x000e38, 0x000e38, 0x000e38, 0x000e00, 0x000e00, 0x000e00, 0x000e00, 0x01fe00, 0x03fe00, 0x07fe00, 0x07fe00, 0x07fe00, 0x03fc00, 0x01f800, 0x000000],
    gallery: [0x000000, 0x000000, 0x000078, 0x0000fc, 0x0000fc, 0x0000fc, 0x0060fc, 0x00f078, 0x01f800, 0x03fc00, 0x07fe00, 0x0fff00, 0x1fffb0, 0x3ffff8, 0x3ffffc, 0x3ffffe, 0x3fffff, 0x3fffff, 0x3fffff, 0x3fffff, 0x000000, 0x000000],
    coloring: [0x00007e, 0x0000ff, 0x0001ff, 0x0003ff, 0x0007ff, 0x000fff, 0x001fff, 0x003ffe, 0x007ffc, 0x00fff8, 0x00fff0, 0x007fe0, 0x063fc0, 0x071f80, 0x078f00, 0x0fc600, 0x0fe000, 0x0ff000, 0x1ff000, 0x1f8000, 0x1c0000, 0x000000],
    torch: [0x000000, 0x020c10, 0x030c30, 0x018c60, 0x018060, 0x000000, 0x07fff8, 0x07fff8, 0x000000, 0x07fff8, 0x07fff8, 0x03fff0, 0x01ffe0, 0x00ffc0, 0x007f80, 0x007380, 0x007380, 0x007380, 0x007f80, 0x007f80, 0x007f80, 0x007f80],
    maze: [0x000000, 0x1ffffe, 0x1ffffe, 0x1ffffe, 0x1ffffe, 0x1e001e, 0x1e001e, 0x1e001e, 0x1e001e, 0x1e1e1e, 0x1e1e1e, 0x1e1e1e, 0x1e1e1e, 0x1e1ffe, 0x1e1ffe, 0x1e1ffe, 0x1e1ffe, 0x1e0000, 0x1e0000, 0x1e0000, 0x1e0000, 0x000000],
  };
  const fresh = (x, bg) => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, W, H); };
  const clouds = (x, list) => { for (const [a, b] of list) { dot(x, a, b, 11); dot(x, a + 14, b, 15); dot(x, a + 30, b, 10); rr(x, a - 10, b, 52, 12, 6); x.fill(); } };
  const hills = (x, c1, c2) => {
    x.fillStyle = c1; x.beginPath(); x.moveTo(0, 168); x.bezierCurveTo(90, 122, 185, 135, 320, 174); x.lineTo(320, 240); x.lineTo(0, 240); x.fill();
    x.fillStyle = c2; x.beginPath(); x.moveTo(0, 203); x.bezierCurveTo(110, 176, 220, 155, 320, 191); x.lineTo(320, 240); x.lineTo(0, 240); x.fill();
  };
  /** The mascot: a very simple round camera (about 124 x 93), the lens is the face. mood: happy, wave, tired */
  const mascot = (x, mood) => {
    if (look.rim) { x.fillStyle = '#fffdf8'; rr(x, -48, -51, 34, 24, 11); x.fill(); rr(x, -66, -42, 132, 92, 32); x.fill(); }
    x.fillStyle = look.button; rr(x, -44, -47, 26, 20, 8); x.fill();                 // shutter button
    x.fillStyle = look.body; rr(x, -62, -38, 124, 84, 28); x.fill();                // body
    x.fillStyle = '#fbe6b0'; rr(x, 30, -29, 20, 12, 6); x.fill();                   // flash
    x.fillStyle = '#fffaf0'; dot(x, 0, 5, 37); x.fillStyle = '#cfe3ea'; dot(x, 0, 5, 30);   // lens
    x.fillStyle = look.cheek; if (mood !== 'tired') { dot(x, -19, 13, 4.5); dot(x, 19, 13, 4.5); }
    if (mood === 'wave') for (const q of [-11, 11]) line(x, 3.6, INK, () => x.arc(q, 4, 5.5, Math.PI + .2, -.2));
    else if (mood === 'tired') for (const q of [-11, 11]) line(x, 3.6, INK, () => x.arc(q, -1, 5.5, .2, Math.PI - .2));
    else for (const q of [-11, 11]) { x.fillStyle = INK; dot(x, q, 1, 5.2); x.fillStyle = '#fff'; dot(x, q + 1.8, -1, 1.8); }
    if (mood === 'tired') { x.fillStyle = INK; x.beginPath(); x.ellipse(0, 16, 4, 5, 0, 0, 7); x.fill(); } // yawning
    else line(x, 3.6, INK, () => x.arc(0, 11, 7.5, .25, Math.PI - .25));
  };

  /** Background of the full-screen images. when: day (power on), evening (power off), tired (low battery), pc (USB, webcam) */
  const scenery = (x, when) => {
    if (when === 'day') {
      fresh(x, '#cce0e3'); x.fillStyle = '#f5d494'; dot(x, 235, 70, 30); x.fillStyle = '#fff'; clouds(x, [[60, 50], [135, 72]]); hills(x, '#a8c49e', '#87ab85');
    } else if (when === 'evening') {
      fresh(x, '#f2d9c2'); x.fillStyle = '#f7e8d1'; dot(x, 160, 150, 125); x.fillStyle = '#fffaf2'; clouds(x, [[40, 52], [236, 40]]); hills(x, '#b3c9a8', '#91b38f');
    } else if (when === 'tired') {
      fresh(x, '#e4dde6'); x.fillStyle = '#efe9f0'; dot(x, 160, 130, 118); hills(x, '#b9bfb4', '#a0aa9c');
    } else { fresh(x, '#d5e2e6'); hills(x, '#b9ccb2', '#9db896'); }
  };
  const strip = (x, y) => { x.fillStyle = look.strip; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(100, y - 16, 220, y - 10, 320, y + 2); x.lineTo(320, 240); x.lineTo(0, 240); x.fill(); };
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

  const MUSIC = '#c25a90';
  const triangle = (x, a, b, s, c, d = 1) => { x.fillStyle = c; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a - d * s * .45, b - s * .6); x.lineTo(a + d * s * .62, b); x.lineTo(a - d * s * .45, b + s * .6); x.closePath(); x.fill(); x.lineWidth = s * .22; x.strokeStyle = c; x.stroke(); };
  K.theme = {
    use, cameraColors: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, c.swatch])),
    /** x, y, width and height of the entries in the main menu */
    menuTiles(n) {
      const cols = { 2: 2, 3: 3, 4: 2, 5: 3, 6: 3 }[n] || 3, two = n > 3, gap = cols === 3 ? 7 : 8, w = (W - 12 - gap * (cols - 1)) / cols;
      const indent = (i) => (n === 5 && i > 2 ? (w + gap) / 2 : 0); // the two entries of the second row are centred
      return Array.from({ length: n }, (_, i) => [6 + indent(i) + (i % cols) * (w + gap), (two ? 9 : 45) + Math.floor(i / cols) * 115, w, two ? 107 : 150]);
    },
    /** keys: main menu entries, selected: index or -1 */
    /** colored: the selected entry has its colour, the others are gray; without it, the selected entry has a frame */
    menu(x, keys, labels, selected, colored) {
      fresh(x, BG);
      const tiles = K.theme.menuTiles(keys.length), rows = keys.length > 3 ? 2 : 1;
      keys.forEach((k, i) => {
        const [a, b, w, h] = tiles[i], on = i === selected, c = !colored ? look.tiles[k] : on ? look.strong[k] : '#959da5', m = colored && on ? 0 : 3;
        if (on && !colored) { x.fillStyle = INK; rr(x, a - 3, b - 4, w + 6, h + 8, 23); x.fill(); x.fillStyle = BG; rr(x, a, b - 1, w, h + 2, 20); x.fill(); }
        x.fillStyle = c; rr(x, a + m, b + m, w - 2 * m, h - 2 * m, 20 - m); x.fill();
        x.save(); x.translate(a + w / 2, b + h * .41); ICON[k](x, c); x.restore();
        text(x, labels[k], a + w / 2, b + h - (rows === 2 ? 16 : 24), 15, '#fff', w - 16);
      });
    },
    boot(x, caption) {
      scenery(x, 'day'); x.save(); x.translate(160, 146); mascot(x, 'happy'); x.restore();
      text(x, caption, 160, 222, 25, INK);
    },
    /** The mascot alone, for the web page. Its middle is at 0, 0; it is about 132 x 101 */
    mascot(x) { mascot(x, 'happy'); },
    shutdown(x, caption) {
      scenery(x, 'evening'); const red = look.body; x.save(); x.translate(160, 142);
      if (look.rim) { const w = '#fffdf8'; line(x, 18, w, () => { x.moveTo(56, 12); x.bezierCurveTo(78, 10, 84, -8, 88, -24); }); line(x, 18, w, () => { x.moveTo(-56, 14); x.lineTo(-74, 26); }); x.fillStyle = w; dot(x, 89, -29, 12); }
      line(x, 11, red, () => { x.moveTo(56, 12); x.bezierCurveTo(78, 10, 84, -8, 88, -24); }); line(x, 11, red, () => { x.moveTo(-56, 14); x.lineTo(-74, 26); });
      x.fillStyle = red; if (!look.rim) dot(x, 89, -29, 8.5); mascot(x, 'wave');
      if (look.rim) { line(x, 11, red, () => { x.moveTo(60, 12); x.bezierCurveTo(78, 10, 84, -8, 88, -24); }); line(x, 11, red, () => { x.moveTo(-59, 15.5); x.lineTo(-74, 26); }); x.fillStyle = red; dot(x, 89, -29, 8.5); }
      for (const r of [16, 23]) line(x, 2.5, look.rim ? INK : red, () => x.arc(89, -29, r, -.75, .05)); x.restore();
      x.save(); x.translate(74, 74); x.fillStyle = '#d9736b'; x.beginPath(); x.moveTo(0, 13); x.bezierCurveTo(-22, -2, -13, -16, 0, -6); x.bezierCurveTo(13, -16, 22, -2, 0, 13); x.fill(); x.restore();
      text(x, caption, 160, 222, 25, INK);
    },
    settings(x, caption) {
      fresh(x, BG); strip(x, 222);
      x.save(); x.translate(24, 19); x.scale(.45, .45); gear(x, look.tiles.settings); x.fillStyle = BG; dot(x, 0, 0, 8.5); x.restore();
      text(x, caption, 44, 26, 18, INK, 260, 'left');
      x.fillStyle = look.dialog; for (let k = 0; k < 5; k++) { rr(x, 8, 38 + k * 34, 304, 32, 8); x.fill(); }
    },
    /** Light list, dark text */
    settingsLight(x, caption) {
      fresh(x, BG); strip(x, 224);
      x.save(); x.translate(24, 19); x.scale(.45, .45); gear(x, look.tiles.settings); x.fillStyle = BG; dot(x, 0, 0, 8.5); x.restore();
      text(x, caption, 44, 26, 18, INK, 260, 'left');
      // The camera marks the selected row with a square box, so the list is one flat panel without round corners.
      x.fillStyle = look.panel; x.fillRect(9, 38, 301, 170); x.fillStyle = look.rule; for (let k = 1; k < 5; k++) x.fillRect(16, 37 + k * 34, 287, 1);
    },
    /** The camera is off while charging: black, only a battery and a plug sign. The bar area (x 92, y 92, 128x56) is filled by the camera. */
    charge(x) {
      fresh(x, '#000000'); const c = '#4f555b';
      x.fillStyle = c; rr(x, 82, 82, 148, 76, 12); x.fill(); rr(x, 233, 104, 9, 32, 4); x.fill(); x.fillStyle = '#000'; rr(x, 87, 87, 138, 66, 8); x.fill();
      x.fillStyle = '#6e602f'; x.beginPath(); x.moveTo(165, 178); x.lineTo(146, 204); x.lineTo(158, 204); x.lineTo(153, 224); x.lineTo(173, 196); x.lineTo(161, 196); x.closePath(); x.fill();
    },
    chargeBar(x) { x.fillStyle = '#305532'; x.fillRect(0, 0, 128, 56); },
    lowBattery(x, caption) {
      scenery(x, 'tired');
      x.save(); x.translate(160, 144); mascot(x, 'tired'); x.restore();
      x.fillStyle = INK; rr(x, 126, 22, 62, 34, 8); x.fill(); rr(x, 188, 31, 7, 16, 3); x.fill(); x.fillStyle = '#efe9f0'; rr(x, 131, 27, 52, 24, 4); x.fill(); x.fillStyle = '#c4604c'; rr(x, 134, 30, 11, 18, 3); x.fill();
      text(x, caption, 160, 220, 22, INK);
    },
    usb(x, caption) {
      scenery(x, 'pc');
      x.save(); x.translate(86, 122); mascot(x, 'happy'); x.restore();
      line(x, 5, INK, () => { x.moveTo(147, 134); x.bezierCurveTo(172, 134, 164, 110, 190, 110); });
      x.fillStyle = INK; rr(x, 186, 70, 96, 66, 8); x.fill(); x.fillStyle = '#6694ad'; rr(x, 192, 76, 84, 54, 4); x.fill(); x.fillStyle = '#69737e'; rr(x, 174, 138, 120, 11, 5); x.fill();
      x.save(); x.translate(234, 103); x.scale(.62, .62); ICON.gallery(x, '#6694ad'); x.restore();
      text(x, caption, 160, 218, 20, INK);
    },
    /** Torch as a figure in the night: asleep, or shining to the top */
    torch(x, on) {
      const oval = (c, a, b, p, q) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, p, q, 0, 0, 7); x.fill(); };
      const star = (c, a, b, r) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, s = i % 2 ? r * .38 : r; x.lineTo(a + s * Math.sin(q), b - s * Math.cos(q)); } x.fill(); };
      fresh(x, on ? '#3d4f8c' : '#26335c');
      if (on) {
        for (const [c, w] of [['#8f8a78', 0], ['#e9cf78', 26], ['#fff3b0', 62]]) { x.fillStyle = c; x.beginPath(); x.moveTo(124, 136); x.lineTo(w - 20, -6); x.lineTo(340 - w, -6); x.lineTo(196, 136); x.fill(); }
        for (const p of [[104, 34, 9], [160, 22, 11], [216, 38, 8], [184, 68, 6], [134, 70, 6]]) star('#f0a92e', ...p);
      } else { for (const p of [[36, 34, 7], [92, 66, 4], [60, 112, 4], [268, 30, 6], [232, 72, 4], [292, 104, 5], [24, 160, 4]]) star('#dfe6ff', ...p); text(x, 'z', 222, 120, 26, '#dfe6ff'); text(x, 'z', 240, 103, 19, '#dfe6ff'); }
      oval(on ? '#2b3866' : '#1b2547', 160, 238, 120, 16);
      x.fillStyle = look.body; x.beginPath(); x.moveTo(113, 137); x.lineTo(207, 137); x.quadraticCurveTo(207, 170, 190, 184); x.lineTo(190, 232); x.quadraticCurveTo(190, 240, 182, 240); x.lineTo(138, 240); x.quadraticCurveTo(130, 240, 130, 232); x.lineTo(130, 184); x.quadraticCurveTo(113, 170, 113, 137); x.fill();
      oval('#fffaf0', 160, 137, 49, 10); oval(on ? '#fff3b0' : '#7b86ab', 160, 136, 41, 6.5);
      for (const q of [-1, 1]) {
        if (on) { x.fillStyle = INK; dot(x, 160 + q * 11.4, 166, 4.9); x.fillStyle = '#fff'; dot(x, 161.7 + q * 11.4, 164, 1.7); } else line(x, 3.2, INK, () => x.arc(160 + q * 11.4, 164, 5.2, .2, Math.PI - .2));
        x.fillStyle = look.cheek; dot(x, 160 + q * 21, 175.5, 4.2);
      }
      line(x, 3.3, INK, () => { if (on) x.arc(160, 174.5, 7.1, .25, Math.PI - .25); else { x.moveTo(156, 178); x.lineTo(164, 178); } });
      x.fillStyle = '#fffaf0'; rr(x, 146, 196, 28, 34, 14); x.fill(); x.fillStyle = on ? '#6fb26a' : '#9aa1a8'; dot(x, 160, on ? 207 : 219, 9);
    },
    webcam(x, caption) {
      scenery(x, 'pc'); x.save(); x.translate(160, 116); x.scale(1.3, 1.3); mascot(x, 'happy'); x.restore();
      x.fillStyle = '#c4604c'; dot(x, 270, 50, 9); text(x, caption, 160, 218, 22, INK);
    },
    /** 640x360, shown in the coloring mode if there is no picture at all */
    cardHint(x, caption) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = BG; x.fillRect(0, 0, 640, 360);
      x.save(); x.translate(255, 150); x.scale(1.5, 1.5); mascot(x, 'happy'); x.restore();
      x.fillStyle = '#6694ad'; x.beginPath(); x.moveTo(402, 92); x.lineTo(452, 92); x.lineTo(476, 116); x.lineTo(476, 208); x.lineTo(402, 208); x.closePath(); x.fill();
      x.fillStyle = BG; for (let i = 0; i < 4; i++) { rr(x, 411 + i * 13, 101, 7, 20, 2); x.fill(); }
      x.fillStyle = '#fff'; rr(x, 411, 140, 56, 54, 6); x.fill();
      text(x, caption, 320, 310, 34, INK, 600);
    },
    /** Behind the music display. The camera adds title, counter, times and volume; the play icon covers the pause sign. */
    music(x) {
      const c = MUSIC; fresh(x, '#f6e3ec'); x.fillStyle = '#efcfdd'; x.beginPath(); x.ellipse(160, 250, 260, 70, 0, 0, 7); x.fill();
      const note = (a, b, s) => { x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = '#dba3bd'; x.beginPath(); x.ellipse(-6, 14, 8, 6, -.3, 0, 7); x.fill(); line(x, 4, '#dba3bd', () => { x.moveTo(0, 13); x.lineTo(0, -16); x.quadraticCurveTo(4, -6, 13, -4); }); x.restore(); };
      note(20, 92, .8); note(300, 168, .8);
      x.fillStyle = c; dot(x, 160, 122, 42); x.fillStyle = '#fff'; rr(x, 143, 103, 12, 38, 4); x.fill(); rr(x, 165, 103, 12, 38, 4); x.fill();
      for (const d of [-1, 1]) { // previous, next
        const a = 160 + d * 98, b = 122; x.fillStyle = '#fff'; dot(x, a, b, 26); triangle(x, a - d * 2, b, 11, c, d); line(x, 3.2, c, () => { x.moveTo(a + d * 9, b - 7); x.lineTo(a + d * 9, b + 7); });
      }
    },
    /** Only used behind the preview of the photo mode */
    scene(x) { fresh(x, '#b8d1de'); hills(x, '#a3bb96', '#8fae86'); x.fillStyle = '#8c6b57'; x.fillRect(196, 112, 16, 60); x.fillStyle = '#6f956e'; dot(x, 204, 92, 38); },
    /** Symbols: 32x32, volume 24x24, play 64x64, snail and hare 30x30 */
    icon(x, kind, level) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 64, 64); x.fillStyle = INK;
      if (kind === 'none') return;
      if (kind === 'play') { x.fillStyle = MUSIC; dot(x, 32, 32, 31.5); triangle(x, 32, 32, 30, '#fff'); return; }
      if (kind === 'corner') { // the same symbol on the camera: fills the top left corner, only the lower right corner is round
        x.fillStyle = look.strong[level]; x.fillRect(0, 0, 24, 30); x.fillRect(24, 0, 10, 20); x.beginPath(); x.moveTo(24, 20); x.arc(24, 20, 10, 0, Math.PI / 2); x.fill();
        x.fillStyle = '#fff'; SMALL[level].forEach((row, j) => { for (let i = 0; i < 22; i++) if (row >> (21 - i) & 1) x.fillRect(5 + i, 4 + j, 1, 1); }); return;
      }
      if (kind === 'app') { // small tile like in the menu, level: name of the app
        x.fillStyle = look.strong[level]; rr(x, 0, 0, 32, 32, 8); x.fill(); // no light border, it looks frayed on the display
        x.fillStyle = '#fff'; SMALL[level].forEach((row, j) => { for (let i = 0; i < 22; i++) if (row >> (21 - i) & 1) x.fillRect(5 + i, 5 + j, 1, 1); }); return;
      }
      if (kind === 'mark') { x.fillStyle = '#fff'; dot(x, 30, 30, 30); x.fillStyle = look.strong.video; dot(x, 30, 30, 26.5); triangle(x, 30, 30, 23, '#fff'); return; }
      if (kind === 'note') { x.fillStyle = '#fff'; dot(x, 11, 24, 4); dot(x, 24, 21, 4); line(x, 3, '#fff', () => { x.moveTo(13.5, 24); x.lineTo(13.5, 8); x.lineTo(26.5, 5); x.lineTo(26.5, 21); x.moveTo(13.5, 12); x.lineTo(26.5, 9); }); return; }
      if (kind === 'bars' || kind === 'barsLight') { x.fillStyle = kind === 'bars' ? MUSIC : '#fff'; [9, 16, 12].forEach((h, i) => { rr(x, 14 + i * 6, 23 - h, 4, h, 1); x.fill(); }); return; }
      if (kind === 'volume') {
        x.beginPath(); x.moveTo(2, 9); x.lineTo(6, 9); x.lineTo(12, 4); x.lineTo(12, 20); x.lineTo(6, 15); x.lineTo(2, 15); x.fill();
        for (const r of [4, 8]) line(x, 2.2, INK, () => x.arc(13, 12, r, -.9, .9)); return;
      }
      if (kind === 'slow') { // snail
        x.translate(14, 17); x.lineWidth = 3; x.strokeStyle = INK;
        x.fillStyle = '#f6f1e6'; rr(x, -12, 4, 25, 7, 3.5); x.stroke(); x.fill(); x.beginPath(); x.arc(10, 1, 4, 0, 7); x.stroke(); x.fill();
        x.fillStyle = '#c4604c'; x.beginPath(); x.arc(-3, -2, 9, 0, 7); x.stroke(); x.fill(); line(x, 2, '#fff', () => x.arc(-3, -2, 4.5, 0, 5)); x.fillStyle = INK; dot(x, 11, 0, 1.3); return;
      }
      if (kind === 'fast') { // hare
        x.translate(14, 18); x.lineWidth = 3; x.strokeStyle = INK;
        for (const outline of [true, false]) for (const [a, b, rx, ry, r] of [[-3, 4, 10, 6.5, -.15], [8, -2, 5.5, 4.7, 0], [2.5, -10, 2.5, 6, -.5], [7, -10.5, 2.5, 6, -.2], [-11.5, 1, 2, 2.6, 0]]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); if (outline) x.stroke(); else x.fill(); }
        x.fillStyle = INK; dot(x, 9.5, -3, 1.3); return;
      }
      if (kind === 'flash') {
        if (!level) return; // flash off: no symbol
        const bolt = () => { x.beginPath(); x.moveTo(18, 7); x.lineTo(10.5, 17.5); x.lineTo(15.5, 17.5); x.lineTo(13.5, 25); x.lineTo(21.5, 14); x.lineTo(16.5, 14); x.closePath(); };
        x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = INK; bolt(); x.stroke(); x.fillStyle = '#ffd030'; x.fill(); // thin dark edge, visible on bright pictures
      } else if (kind === 'printer') { // a sheet with a heart comes out
        const box = (c, ...a) => { x.fillStyle = c; rr(x, ...a); x.fill(); };
        box(INK, 8, 4, 16, 11, 2); box(INK, 3, 10, 26, 14, 4); box(INK, 7, 17, 18, 12, 2);
        box('#fff', 10, 6, 12, 6, 1); box('#c4c8cd', 5, 12, 22, 10, 2.5); x.fillStyle = INK; x.fillRect(8, 17, 16, 3); x.fillStyle = '#fff'; x.fillRect(9, 19, 14, 8);
        x.fillStyle = '#c4604c'; for (const [a, b, w] of [[13, 20, 2], [17, 20, 2], [12, 21, 8], [12, 22, 8], [13, 23, 6], [14, 24, 4], [15, 25, 2]]) x.fillRect(a, b, w, 1);
        x.fillStyle = '#80a178'; x.fillRect(23, 14, 2, 2);
      } else {
        rr(x, 1, 7, 27, 18, 5); x.fill(); rr(x, 27, 12, 4, 8, 2); x.fill(); x.fillStyle = '#fff'; rr(x, 3.5, 9.5, 22, 13, 3); x.fill();
        if (level === 5) { x.fillStyle = '#80a178'; x.fillRect(5, 11, 19, 10); x.fillStyle = INK; x.beginPath(); x.moveTo(16, 9); x.lineTo(9, 17); x.lineTo(14, 17); x.lineTo(12, 23); x.lineTo(20, 15); x.lineTo(15, 15); x.fill(); }
        else { x.fillStyle = level < 2 ? '#c4604c' : '#80a178'; x.fillRect(5, 11, [3, 5, 10, 14, 19][level], 10); }
      }
    },
    get colors() { return { highlight: [250, 224, 158], dialog: rgb(look.dialog), dialogBorder: rgb(look.dialogBorder),
      ink: [69, 79, 92], accent: rgb(look.accent), cream: [246, 241, 230], sage: [128, 161, 120], coral: [196, 96, 76], gray: [154, 161, 168], inkSoft: [112, 121, 132], inkLight: [196, 200, 205], sun: [255, 208, 48], pink: rgb(MUSIC), blush: [246, 227, 236],
      appPhoto: rgb(look.strong.photo), appVideo: rgb(look.strong.video), appGallery: rgb(look.strong.gallery), appColoring: rgb(look.strong.coloring), appMaze: rgb(look.strong.maze) }; },
  };
  // The other designs (designs.js) draw these screens themselves; symbols, charging and music display are the same everywhere.
  for (const k of ['menu', 'boot', 'shutdown', 'lowBattery', 'usb', 'webcam', 'cardHint', 'settingsLight', 'torch']) { const calm = K.theme[k]; K.theme[k] = (...a) => (design ? design[k] : calm)(...a); }
  /** Start picture with a card for whoever finds the camera: the picture moves up, its lowest row fills the gap */
  K.theme.lostFound = (x, title, contact) => {
    K.theme.boot(x, ''); x.drawImage(x.canvas, 0, 34, 320, 206, 0, 0, 320, 206); x.imageSmoothingEnabled = false; x.drawImage(x.canvas, 0, 204, 320, 1, 0, 205, 320, 35); x.imageSmoothingEnabled = true;
    rr(x, 10, 146, 300, 84, 14); x.fillStyle = '#fffdf8'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#3b4552'; x.stroke();
    text(x, title, 160, contact ? 174 : 196, 20, '#3b4552', 280); if (contact) text(x, contact, 160, 214, 36, '#b3432f', 280);
  };
  const calmTiles = K.theme.menuTiles; K.theme.menuTiles = (n) => (design ? design.tiles : calmTiles)(n);
})(globalThis.KidCam = globalThis.KidCam || {});
