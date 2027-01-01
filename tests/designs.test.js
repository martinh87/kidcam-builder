const test = require('node:test'), assert = require('node:assert');
require('../src/theme.js'); require('../src/designs.js');
const K = globalThis.KidCam, T = K.theme;

test('designs: every design draws all screens and has an area for each menu entry', () => {
  assert.deepEqual(Object.keys(K.designs), ['animals', 'monsters', 'paper', 'pixel']);
  for (const [name, d] of Object.entries(K.designs)) {
    for (const k of ['menu', 'boot', 'shutdown', 'lowBattery', 'usb', 'webcam', 'cardHint', 'settingsLight']) assert.equal(typeof d[k], 'function', `${name}.${k}`);
    T.use({ design: name, color: 'blue' });
    for (const n of [2, 3, 4, 5, 6]) {
      const tiles = T.menuTiles(n); assert.equal(tiles.length, n);
      for (const [x, y, w, h] of tiles) assert.ok(x >= 0 && y >= 0 && x + w <= 320 && y + h <= 240, `${name}, ${n} entries`);
    }
  }
});

test('designs: unknown names fall back to the calm design', () => {
  T.use({}); const calm = JSON.stringify([T.colors, T.menuTiles(4)]);
  for (const design of ['calm', 'toString', 'newer']) { T.use({ design }); assert.equal(JSON.stringify([T.colors, T.menuTiles(4)]), calm); }
  T.use({ design: 'pixel' }); assert.notEqual(JSON.stringify([T.colors, T.menuTiles(4)]), calm); T.use({});
});

test('start page: the positions it cuts out fit the picture of all apps (3 x 3 screens)', () => {
  const fs = require('node:fs'), at = (f) => require('node:path').join(__dirname, '..', f), app = fs.readFileSync(at('src/app.js'), 'utf8');
  for (const l of ['de', 'en']) { const b = fs.readFileSync(at(`docs/images/apps-${l}.png`)); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1040, 894], 'tools/pictures.mjs and the list "fixed" in src/app.js belong together'); }
  const order = ['photo', 'gallery', 'video', 'music', 'songs', 'coloring', 'maze', 'torch', 'menu'], cell = (label) => { const [, c, r] = app.match(new RegExp(`'${label}'\\), (\\d), (\\d)\\]`)); return order[+r * 3 + +c]; };
  assert.deepEqual(['Coloring pages to print', 'Mazes, a new one every time', 'Photos with picture frames', 'Music and audio stories', 'Flashlight', 'A menu with your selection'].map(cell), ['coloring', 'maze', 'photo', 'music', 'torch', 'menu']);
});
