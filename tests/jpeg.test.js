'use strict';
const test = require('node:test'), assert = require('node:assert');
require('../src/jpeg.js');
const K = globalThis.KidCam;
const image = (w, h) => { const a = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) a.set([(i % w) * 255 / w, (i / w) * 255 / h, (i * 7) & 255, 255], i * 4); return a; };

test('writes a baseline 4:2:0 JPEG in the requested size', () => {
  const j = K.encodeJpeg(image(320, 240), 320, 240, 85);
  assert.deepStrictEqual(K.jpegInfo(j), { baseline: true, width: 320, height: 240, sampling: '22,11,11' });
  assert.deepStrictEqual([...j.slice(-2)], [0xff, 0xd9]);
});
test('reduces quality until the image fits', () => {
  const { jpeg, quality } = K.encodeJpegToFit(image(320, 240), 320, 240, 24000);
  assert.ok(jpeg.length <= 24000 && quality < 90);
  assert.throws(() => K.encodeJpegToFit(image(320, 240), 320, 240, 500), /does not fit/);
});
test('rejects non-JPEG data', () => assert.strictEqual(K.jpegInfo(new Uint8Array(20)), null));
