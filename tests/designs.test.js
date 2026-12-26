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
