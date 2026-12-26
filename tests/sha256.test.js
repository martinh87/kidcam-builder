'use strict';
const test = require('node:test'), assert = require('node:assert'), { createHash } = require('node:crypto');
require('../src/core.js');

test('SHA-256 without the browser function gives the same result', () => {
  for (const n of [0, 1, 3, 55, 56, 63, 64, 65, 119, 120, 1000, 3026944]) {
    const bytes = Uint8Array.from({ length: n }, (_, i) => (i * 31 + (i >> 8)) & 255);
    assert.equal(Buffer.from(globalThis.KidCam.sha256Plain(bytes)).toString('hex'), createHash('sha256').update(bytes).digest('hex'), `${n} bytes`);
  }
});
