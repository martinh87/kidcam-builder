// Maze puzzles. Like firmware.test.js these tests need KIDCAM_FIRMWARE=/path/to/H10.bin
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
for (const f of ['profile', 'maze', 'jpeg', 'core']) require(`../src/${f}.js`);
const Sim = require('./or1k.js'), K = globalThis.KidCam, P = K.profiles[0], M = P.maze, path = process.env.KIDCAM_FIRMWARE;
const opt = { skip: path ? false : 'KIDCAM_FIRMWARE is not set' }, orig = path ? new Uint8Array(fs.readFileSync(path)) : null;
const D = 0x2000000 - 0x2e00, SYS = 0x2099604, BUF = 0x3400000, FRAME = 0x3700000, Y = 0x3710000, PAPER = 0x3600000, EV = 0x2fff100, NB = 672 * 384;
const target = (i) => (i === 0 ? M.hooks[0][0] + 4 * ((M.hooks[0][2] << 6) >> 6) + D : M.hooks[i][2]), HOOK = target(0), OPEN = target(1), CLOSE = target(2);
const MENU = ['photo', 'gallery', 'coloring', 'settings', 'maze', 'music'];
const LEVELS = [[11, 6, 56, 6, 25, 21, 1], [15, 8, 42, 5, 18, 21, 2], [22, 12, 28, 4, 26, 22, 2]];
const page = () => K.encodeJpeg(new Uint8ClampedArray(640 * 360 * 4).fill(200), 640, 360, 80);
const variants = () => ({
  plain: { mainMenu: MENU },
  everything: { mainMenu: MENU, steadyMenu: true, quickView: true, askPrint: true, printHold: true, simplePhotoMode: true, plainPrintMessages: true, simplePictures: true, appSymbols: true, simpleMusic: true, simpleVideo: 'expert', menuMusic: false, coloring: { pages: [page(), page()], shuffle: true }, settings: ['volume', 'askPrint', 'version'], version: 'Test' },
});

class Camera extends Sim { // flat memory; writes are only allowed to the buffer, the display frame, the stack and known variables
  constructor(fw, w = 320, h = 240, series = 20261226) {
    super(fw, [M.base + D, M.base + D + 4 * M.patch.length]); this.limit = 3e7; this.mem = new Uint8Array(0x2000000); this.mem.set(fw.subarray(0x2e00, 0x93000)); this.w = w; this.h = h; this.wide = true; this.series = series; this.busy = 0; this.free = false; this.calls = []; this.flushed = [];
    const stride = (w + 31) & ~31, half = (p, x) => { this.sb(p, x); this.sb(p + 1, x >> 8); }; this.size = stride * h * 1.5; let tries = 0;
    const f = {
      0xf80: (r) => { if (r[5]) { this.ok(r[3]); this.ok(r[3] + r[5] - 1); this.mem.fill(r[4] & 255, r[3] - 0x2000000, r[3] - 0x2000000 + r[5]); } return 0; },
      0x202d358: () => this.series, 0x202b930: (r) => (r[3] === 0x5e800 ? (this.full ? 0 : BUF) : PAPER), 0x2004c24: (r) => { this.flushed.push([r[3], r[4]]); return 0; },
      0x2076d94: (r) => { half(r[3], w); half(r[4], h); return 0; }, 0x2076cdc: (r) => { half(r[3], w); half(r[4], this.wide ? h * 3 >> 2 : h); return 0; }, 0x2025cb8: (r) => { this.wide = r[3] !== 0x403; this.format = r[3]; return 0; }, 0x2076d38: (r) => { half(r[3], 0); half(r[4], 0); return 0; },
      0x2076734: () => (tries++ % 3 ? FRAME : 0), 0x20897b0: () => this.busy, 0x2030ae0: () => 0,
      0x20783bc: () => { const p = FRAME - 0x2000000, d = new DataView(this.mem.buffer); d.setUint32(p + 4, Y, true); d.setUint32(p + 8, Y + stride * h, true); d.setUint16(p + 36, w, true); d.setUint16(p + 38, h, true); d.setUint16(p + 48, stride, true); return 0; },
    };
    this.functions = f; this.results = new Proxy({}, { get: (_, k) => (r) => { this.calls.push(+k); return f[k] ? f[k](r) : 0; } });
  }
  rb(x) { return x === 0x1180 || x === 0x1181 ? [9, 16][x & 1] : x >= 0x6000000 ? this.f[x - 0x6000000] : x >= 0x2000000 && x < 0x4000000 ? this.mem[x - 0x2000000] : 0; }
  ok(x) {
    const vars = M.levels + D - 12;
    if (this.free || (x >= BUF && x < BUF + 0x5e800) || (x >= Y && x < Y + this.size) || (x >= 0x2fff000 && x < 0x3000000) || (x >= vars && x < vars + 12) || (x >= SYS && x < SYS + 80) || [0x2098790, 0x2099b00, 0x2032cac].includes(x)) return;
    throw new Error(`write to ${x.toString(16)}`);
  }
  sb(x, b) { this.ok(x); this.mem[x - 0x2000000] = b; }
  wr(x, b) { this.ok(x); for (let i = 0; i < 4; i++) this.mem[x - 0x2000000 + i] = b >>> (8 * i); }
  image(at = BUF) { return this.mem.slice(at - 0x2000000, at - 0x2000000 + NB); }
  get level() { return this.rd(M.levels + D - 4); }
  get on() { return this.rd(M.levels + D - 12); }
  key(code, state = 0) { // the handler from the window's own message table
    const table = this.rd(this.window()); for (let o = table; this.rd(o) !== 0x23; o += 8) if (this.rd(o) === code) { this.mem[EV - 0x2000000] = state; const h = this.rd(o + 4); if (h >= this.range[0] && h < this.range[1]) this.call(h, 0x111, 1, EV); return h; }
    return 0;
  }
  window() { return M.levels + D + 3 * 36; }
}
function check(b, level) { // reads the maze back from the dots
  const [C, R, c, w, x0, y0, room] = LEVELS[level], at = (x, y) => b[y * 672 + x], open = []; let doors = 0;
  assert.ok(b.every((v) => v === 0 || v === 255));
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const X = x0 + x * c, Y0 = y0 + y * c, m = w + ((c - w) >> 1); let r = at(X + c + (w >> 1), Y0 + m) === 255, d = at(X + m, Y0 + c + (w >> 1)) === 255;
    if (room === 2) for (const [a, e] of [[0, 0], [C - 2, R - 2]]) if (x >= a && x < a + 2 && y >= e && y < e + 2) { if (x === a) r = true; if (y === e) d = true; } // the picture covers the middle
    assert.ok(!(x === C - 1 && r) && !(y === R - 1 && d)); if (!x) assert.strictEqual(at(X + 1, Y0 + m), 0); if (!y) assert.strictEqual(at(X + m, Y0 + 1), 0);
    open.push([r, d]); doors += r + d;
  }
  const seen = new Set([0]), q = [0];
  while (q.length) { const i = q.pop(), x = i % C; for (const [j, o] of [[i + 1, open[i][0]], [i + C, open[i][1]], [i - 1, x && open[i - 1][0]], [i - C, i >= C && open[i - C][1]]]) if (o && !seen.has(j)) { seen.add(j); q.push(j); } }
  assert.strictEqual(seen.size, C * R); assert.strictEqual(doors, C * R - 1 + (room === 2 ? 2 : 0)); // everything reachable, one way only
  for (let y = 0; y < 384; y++) for (let x = 0; x < 672; x++) if (x < x0 || x >= x0 + C * c + w || y < y0 || y >= y0 + R * c + w) assert.strictEqual(at(x, y), 255);
}
const screen = (s, w = 320, h = 240) => { const st = (w + 31) & ~31, o = new Uint8Array(w * h); for (let y = 0; y < h; y++) o.set(s.mem.subarray(Y - 0x2000000 + y * st, Y - 0x2000000 + y * st + w), y * w); return o; };
const same = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

test('maze: entry in the main menu', opt, () => {
  assert.ok(same(K.build(orig, P, { mainMenu: ['photo', 'settings'] }).subarray(M.base, M.base + 4 * M.patch.length), orig.subarray(M.base, M.base + 4 * M.patch.length)), 'nothing without the entry');
  const fw = new K.Firmware(K.build(orig, P, { mainMenu: MENU }), P), rows = MENU.map((_, i) => [fw.u32(P.mainMenu.table + i * 8), fw.u32(P.mainMenu.table + i * 8 + 4)]);
  assert.strictEqual(rows[4][1], 8); assert.strictEqual(new Set(rows.map((r) => r[0])).size, 6); assert.strictEqual(rows[4][0], 20); // image of the missing video entry
  assert.deepStrictEqual(K.menuEntries(P, MENU).map((t) => t.res), rows.map((r) => r[0]));
  assert.throws(() => K.build(orig, P, { mainMenu: P.mainMenu.tasks.map((t) => t.key) }));
});
test('maze: the code replaces only code that no menu can reach', opt, () => {
  const v = new K.Firmware(orig, P), end = M.base + 4 * M.patch.length, games = [0x4dca4, 0x56278];
  for (let o = 0x2e00; o < 0x82000; o += 4) { const w = v.u32(o); if ([0, 1, 3, 4].includes(w >>> 26)) { const t = o + ((w << 6) >> 4); if (t >= M.base && t < end) assert.ok(o >= games[0] && o < games[1], o.toString(16)); } }
});
for (const name of ['plain', 'everything']) test(`maze: every level, preview and camera agree (simulated, ${name})`, opt, () => {
  const fw = K.build(orig, P, variants()[name]), v = new K.Firmware(fw, P), s = new Camera(fw); s.wr(0x2032cac, 640); s.call(OPEN);
  assert.deepStrictEqual(M.patch.flatMap((w, i) => (v.u32(M.base + i * 4) === w ? [] : [M.base + i * 4])), name === 'plain' ? [] : [M.levels + M.window], 'only the pointer to the layout may change, for the symbol of the app');
  assert.strictEqual(s.on, 1); assert.strictEqual(s.rd(0x2032cac), 0, 'full width'); assert.strictEqual(s.rd(SYS + 68), 99); assert.strictEqual(s.rd(SYS + 76), 0x800000);
  assert.ok(s.flushed.some(([p, n]) => p === BUF && n === 0x5e800), 'cache is written back'); assert.ok(s.calls.lastIndexOf(0x2004c24) < s.calls.indexOf(0x2076a88)); assert.strictEqual(s.calls.at(-1), 0x2063d54);
  for (let level = 0; level < 3; level++) {
    assert.strictEqual(s.level, level); const all = new Set();
    for (let i = 0; i < 24; i++) { s.call(HOOK, i); const b = s.image(); check(b, level); assert.ok(same(b, K.mazeImage(v, s.series, i, level)), `level ${level}, number ${i}`); assert.ok(same(screen(s), K.mazeScreen(v, s.series, i, level, 320, 240)), 'display with stars'); all.add(Buffer.from(b).toString('latin1')); }
    assert.strictEqual(all.size, 24); s.call(HOOK, 3); assert.ok(same(s.image(), K.mazeImage(v, s.series, 3, level)), 'same number, same maze');
    s.key(0x14, 1); s.busy = 1; s.key(0x14); s.busy = 0; assert.strictEqual(s.level, level, 'ignored: key released, printer busy'); s.key(0x14);
  }
  assert.strictEqual(s.level, 0, 'after the hardest comes the easiest'); s.key(0x15); assert.strictEqual(s.level, 2, 'and the other way round'); s.key(0x15); assert.strictEqual(s.level, 1);
  s.calls.length = 0; s.call(CLOSE); assert.strictEqual(s.on, 0); assert.deepStrictEqual(s.calls, [0x2025cb8, 0x2056060]); assert.strictEqual(s.format, 0x1009);
  s.calls.length = 0; s.call(HOOK, 5); assert.deepStrictEqual(s.calls, [0x2056104], 'coloring keeps its own page viewer');
});
test('maze: keys, display sizes, no memory', opt, () => {
  const fw = K.build(orig, P, { mainMenu: MENU }), s = new Camera(fw), PRINT = 0x2056998;
  assert.deepStrictEqual([0x13, 0x1b, 0x16, 0x17, 0x1a, 0x1e].map((k) => s.key(k)), [PRINT, PRINT, 0x2056748, 0x205667c, 0x20565d0, 0]);
  for (const [w, h] of [[320, 240], [240, 320], [640, 480], [854, 480], [400, 200], [0, 0]]) { const c = new Camera(fw, w, h); c.call(OPEN); if (w) assert.ok(same(screen(c, w, h), K.mazeScreen(new K.Firmware(fw, P), c.series, 0, 0, w, h)), `${w} x ${h}`); }
  const n = new Camera(fw); n.full = true; n.call(OPEN); assert.ok(!n.calls.includes(0x2076a88));
});
test('maze: original key handler and printer driver get the picture (simulated)', opt, () => {
  for (const name of ['plain', 'everything']) {
    const s = new Camera(K.build(orig, P, variants()[name])); s.call(OPEN); s.key(0x14); const want = s.image(); s.free = true; let args;
    s.functions[0x2032c2c] = (r) => { args = [r[3], r[4], r[5], r[7]]; return 0; }; s.functions[0x2089790] = () => 0;
    s.range = [0x2056998, 0x2056b7c]; s.wr(EV, 0); s.call(0x2056998, 0x111, 1, EV); assert.deepStrictEqual(args, [BUF, 672, 384, 0]);
    s.functions[0x208b270] = (r) => { args = [r[3], r[4], r[5]]; return 0; }; s.range = [0x2032c2c, 0x2032cac]; s.call(0x2032c2c, BUF, 672, 384); assert.deepStrictEqual(args, [BUF, 672, 384]);
    s.functions[0x202b930] = () => PAPER; s.functions[0x208b164] = (r) => { args = [r[3], r[4]]; return 0; }; s.range = [0x208b270, 0x208b464]; s.call(0x208b270, BUF, 672, 384); assert.deepStrictEqual(args, [PAPER, NB]);
    const paper = s.image(PAPER); for (let y = 0; y < 672; y++) for (let x = 0; x < 384; x++) if (paper[y * 384 + x] !== want[x * 672 + 671 - y]) assert.fail(`${x}, ${y}`);
  }
});
test('maze: a file with it can be opened again', opt, async () => {
  const fw = K.build(orig, P, { ...variants().everything, project: { v: 1, menu: MENU } }), o = await K.open(fw);
  assert.deepStrictEqual(o.project.menu, MENU); assert.ok(same(o.base.subarray(M.base, M.base + 4 * M.patch.length), orig.subarray(M.base, M.base + 4 * M.patch.length)));
  for (const [at, before] of M.hooks) assert.strictEqual(new K.Firmware(o.base, P).u32(at), before);
});
test('maze: the original code turns 4:3 into the whole display (simulated)', opt, () => {
  const VIDEO = 0x209a25c, size = (format) => {
    const s = new Sim(orig, [0x2025cb8, 0x2025e40]); s.alias = [0x2025cb8, 0x2025e40, 0x6002e00 - 0x2000000]; [0, 0, 320, 240, 320, 240].forEach((v, i) => { s.sb(VIDEO + 80 + i * 2, v); s.sb(VIDEO + 81 + i * 2, v >> 8); });
    s.call(0x2025cb8, format); return Array.from({ length: 6 }, (_, i) => s.rd(VIDEO + 100 + i * 2) & 0xffff);
  };
  assert.strictEqual(new K.Firmware(orig, P).u16(0x1380), 0x1009); // setting of the camera, at run time 0x1180
  assert.deepStrictEqual(size(0x1009), [0, 30, 320, 180, 320, 180]); // no room for the stars below the maze
  assert.deepStrictEqual(size(0x403), [0, 0, 320, 240, 320, 240]);
});
