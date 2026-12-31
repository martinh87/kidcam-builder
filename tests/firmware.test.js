// These tests need your own copy of the original firmware, it is not part of the repository:
//   KIDCAM_FIRMWARE=/path/to/H10.bin npm test
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
require('../src/profile.js'); require('../src/maze.js'); require('../src/jpeg.js'); require('../src/core.js'); require('../src/font.js'); require('../src/frames.js');
const Sim = require('./or1k.js'), K = globalThis.KidCam, path = process.env.KIDCAM_FIRMWARE;
const opt = { skip: path ? false : 'KIDCAM_FIRMWARE is not set' };
const orig = path ? new Uint8Array(fs.readFileSync(path)) : null, P = K.profiles[0];
const plain = (w, h) => K.encodeJpeg(new Uint8ClampedArray(w * h * 4).fill(200), w, h, 80);
const diff = (a, b) => { const r = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) r.push(i); return r; };

test('unknown files are refused', async () => { await assert.rejects(K.identify(new Uint8Array(1000)), { code: 'UNKNOWN' }); });
test('original is recognised, modified files are refused', opt, async () => {
  assert.strictEqual((await K.identify(orig)).id, P.id);
  const m = orig.slice(); m[0x200000] ^= 1;
  await assert.rejects(K.identify(m), { code: 'MODIFIED' });
});
test('no options: output is byte-identical', opt, () => assert.strictEqual(diff(K.build(orig, P, {}), orig).length, 0));
test('changed output gets a new timestamp, nothing else in the header changes', opt, () => {
  const b = K.build(orig, P, { defaults: { language: 3 } });
  const d = diff(b, orig).filter((i) => i < 0x200);
  assert.ok(d.length && d.every((i) => i >= P.timestamp && i < P.timestamp + 4));
  const old = new K.Firmware(orig, P).u32(P.timestamp);
  assert.notStrictEqual(new K.Firmware(K.build(orig, P, { defaults: { language: 3 }, timestamp: old }), P).u32(P.timestamp), old);
});

const IDX = 0x2099a88, EV = 0x2f00000, SHOW = 0x6039cd4, START = 0x604a3e0;
const key = (fw, handler, idx) => { const s = new Sim(fw), list = P.menuRows.list + P.versionWindow.runDelta; s.alias = [list, list + 8, 0x6000000 - P.versionWindow.runDelta]; s.wr(IDX, idx); s.wr(EV, 0); s.call(handler, 0x111, 1, EV); return s; };
const H = { ok: 0x60579f0, right: 0x6057b54, left: 0x6057bd0, up: 0x6057c50, down: 0x6057cd0, find: 0x6057a74, label: 0x6057728 };
const menus = { 2: ['photo', 'settings'], 3: ['photo', 'gallery', 'settings'], 4: ['photo', 'gallery', 'coloring', 'settings'], 5: ['photo', 'video', 'music', 'gallery', 'settings'], 6: ['settings', 'music', 'photo', 'video', 'coloring', 'gallery'] };
for (const n of K.menuSizes) test(`main menu with ${n} entries (simulated)`, opt, () => {
  const fw = K.build(orig, P, { mainMenu: menus[n] }), items = menus[n].map((k) => P.mainMenu.tasks.find((t) => t.key === k));
  for (let i = 0; i < n; i++) {
    assert.strictEqual(key(fw, H.right, i).rd(IDX), (i + 1) % n);
    assert.strictEqual(key(fw, H.left, i).rd(IDX), (i + n - 1) % n);
    const step = { 2: 1, 3: 0, 4: 2, 6: 3 }[n], at = new K.Firmware(fw, P);
    for (const [slot, code] of [[0x91f60, 0x14], [0x91f68, 0x15]]) { // the buttons up and down as the camera calls them; five entries: 3 + 2, to the other row
      assert.strictEqual(at.u32(slot), code);
      const s = key(fw, at.u32(slot + 4) - P.versionWindow.runDelta + 0x6000000, i), to = n === 5 ? [3, 3, 4, 0, 2][i] : (i + step) % n;
      assert.strictEqual(s.rd(IDX), to);
      assert.strictEqual(s.log.filter((l) => l[0] === SHOW).pop()[1], items[to].res);
    }
    assert.deepStrictEqual(key(fw, H.ok, i).log.filter((l) => l[0] === START).map((l) => l[1]), [items[i].task]);
    const s = new Sim(fw); s.wr(IDX, 99); s.call(H.find, items[i].task); assert.strictEqual(s.rd(IDX), i);
  }
  const s = new Sim(fw); s.call(H.label, 0x111, 1);
  assert.ok(s.log.filter((l) => l[0] === 0x603f9dc).every((l) => l[2] === 0) && !s.log.some((l) => l[0] === 0x603fa9c));
});
test('invalid menus are refused', opt, () => {
  for (const m of [['settings'], ['photo', 'gallery'], ['photo', 'photo', 'settings'], ['photo', 'video', 'music', 'gallery', 'coloring', 'maze', 'settings']]) assert.throws(() => K.build(orig, P, { mainMenu: m }));
});
test('settings: order, hidden entries stay available', opt, () => {
  const keys = ['volume', 'language', 'version'], fw = new K.Firmware(K.build(orig, P, { settings: keys }), P);
  assert.deepStrictEqual(fw.settingsItems().map((i) => i.string), [0x93, 0x2a, 0x2f]);
  const s = P.settings, rows = (b) => Array.from({ length: s.total }, (_, i) => Buffer.from(b.slice(s.table + i * 20, s.table + i * 20 + 20)).toString('hex')).sort();
  assert.deepStrictEqual(rows(fw.bytes), rows(orig));
  assert.throws(() => K.build(orig, P, { settings: ['volume'] }), /version/);
});
test('texts: round trip, length and character limits', opt, () => {
  assert.strictEqual(new K.Firmware(orig, P).text(3, 0x93), 'Systemvolumen');
  const fw = new K.Firmware(K.build(orig, P, { texts: { 3: { 0x93: 'Lautstärke' } } }), P);
  assert.strictEqual(fw.text(3, 0x93), 'Lautstärke');
  assert.strictEqual(fw.stringEntry(3, 0x93).width, fw.codes(3, 0x93).reduce((w, c) => w + fw.glyph(c).width, 0));
  for (let l = 0; l < 6; l++) for (let i = 0; i < P.stringCount; i++) if (!(l === 3 && i === 0x93)) assert.deepStrictEqual(fw.codes(l, i), new K.Firmware(orig, P).codes(l, i));
  assert.throws(() => K.build(orig, P, { texts: { 3: { 9: 'Eingeschaltet' } } }), /only/);
  assert.throws(() => K.build(orig, P, { texts: { 3: { 9: 'A€' } } }), /font/);
});
test('images: format, size and neighbours', opt, () => {
  const jpeg = plain(320, 240), fw = new K.Firmware(K.build(orig, P, { images: { 15: jpeg } }), P), o = new K.Firmware(orig, P);
  assert.deepStrictEqual(fw.resourceBytes(15), jpeg);
  for (let i = 0; i < P.resources.count; i++) if (i !== 15) assert.deepStrictEqual(fw.resourceBytes(i), o.resourceBytes(i));
  assert.throws(() => K.build(orig, P, { images: { 15: plain(160, 120) } }), /320x240/);
});
test('defaults: every listed option matches the table', opt, () => {
  for (const [n, d] of Object.entries(P.defaults)) {
    if (!d.added) assert.ok(d.options.includes(new K.Firmware(orig, P).getDefault(n)), n);
    for (const v of d.options) assert.strictEqual(new K.Firmware(K.build(orig, P, { defaults: { [n]: v } }), P).getDefault(n), v);
  }
  assert.throws(() => K.build(orig, P, { defaults: { volume: 1 } }));
  const b = K.build(orig, P, { defaults: { volume: 0x9b, language: 3 } }), v = new K.Firmware(b, P), c = P.config;
  let sum = 0; for (let i = 0; i < 127; i++) sum = (sum + v.u32(c.stored + i * 4)) >>> 0;
  assert.strictEqual(v.u32(c.stored + 508), sum);
  const changedWords = new Set(diff(b, orig).filter((i) => i >= c.stored).map((i) => (i - c.stored) >> 2));
  assert.deepStrictEqual([...changedWords].sort((x, y) => x - y), [7, 0x18, 127]);
});
test('larger images move to the unused area', opt, () => {
  const noise = new Uint8ClampedArray(320 * 240 * 4).map((_, i) => (i * 7919) & 255), jpeg = K.encodeJpeg(noise, 320, 240, 60);
  const o = new K.Firmware(orig, P); assert.ok(jpeg.length > o.resource(72).size);
  const fw = new K.Firmware(K.build(orig, P, { images: { 72: jpeg } }), P), r = fw.resource(72);
  assert.ok(r.offset >= P.resources.free && r.offset + r.size <= P.resources.end);
  assert.deepStrictEqual(fw.resourceBytes(72), jpeg);
  for (let i = 0; i < P.resources.count; i++) if (i !== 72) assert.deepStrictEqual(fw.resourceBytes(i), o.resourceBytes(i));
});
test('settings: hidden entries keep the chosen value', opt, () => {
  const values = { autoOff: 0x21, screenSaver: 0x08, density: 0x11, timer: 0x24, language: 3 }, b = K.build(orig, P, { settings: ['volume', 'version'], defaults: values }), v = new K.Firmware(b, P), c = P.config;
  assert.deepStrictEqual(v.settingsItems().map((i) => i.string), [0x93, 0x2f]);
  for (const [n, x] of Object.entries(values)) {
    assert.strictEqual(v.u32(c.stored + P.defaults[n].key * 4), 0x81000000 + x); // read at power-on
    const rows = Array.from({ length: c.factoryCount }, (_, i) => c.factory + i * 8).filter((o) => v.u32(o) === P.defaults[n].key);
    assert.deepStrictEqual(rows.map((o) => v.u32(o + 4)), [0x81000000 + x]); // factory reset
  }
});
test('quick view: hold the back button in photo mode and in the pictures (simulated)', opt, () => {
  const fw = K.build(orig, P, { quickView: true, askPrint: true, simplePhotoMode: true }), v = new K.Firmware(fw, P), q = P.quickView, D = P.versionWindow.runDelta, L = 0x6000000;
  const rows = (f, win) => { const o = {}; for (let a = f.u32(win) - D; f.u32(a) !== q.end; a += 8) o[f.u32(a)] = f.u32(a + 4) - D; return o; }, base = new K.Firmware(orig, P);
  assert.deepStrictEqual(rows(v, q.photoWindow), { ...rows(base, q.photoWindow), [q.key]: q.photo });
  assert.deepStrictEqual(rows(v, q.viewWindow), { ...rows(base, q.viewWindow), [q.key]: q.view });
  const end = q.base + q.patch.length * 4;
  assert.ok(end <= 0x54e10 && end <= P.coloringCode.base); // stays inside the unused key handlers
  { // nothing outside the games jumps or points into the replaced code
    const into = (a) => a >= q.base && a < end, found = [];
    for (let o = 0x2e00; o < 0x82000; o += 4) { const w = base.u32(o), op = w >>> 26, t = o + ((w << 6) >> 4); if ([0, 1, 3, 4].includes(op) && into(t) && !(o >= 0x4dca4 && o < 0x56278)) found.push(o); }
    for (let o = 0x82000; o < 0x15a200; o += 4) if (into(base.u32(o) - D) && !(o >= 0x91da8 && o < 0x91e60)) found.push(o);
    assert.deepStrictEqual(found, []);
  }
  const TICK = L + 0x30158, START = L + 0x4a3e0, NEXT = 0x20984a8 + 72, EV = 0x3100000, exits = { photo: L + q.photoExit, view: L + q.viewExit };
  // events: [window, time, state]; allowed: does the original handler really leave the mode?
  const run = (events, allowed = true, type = 1) => {
    let now = 0; const leave = () => { if (allowed) s.wr(NEXT, 2); };
    const s = new Sim(fw, [L + q.base, L + end], { [TICK]: () => now, [exits.photo]: leave, [exits.view]: leave });
    s.alias = [q.base + D, end + D, L - D]; s.wr(NEXT, 16);
    for (const [win, time, state] of events) { now = time; s.wr(EV, state); s.call(L + q[win], 0x111, type, EV); }
    return s.log.filter(([a]) => a !== TICK).map(([a, b]) => [a, b]);
  };
  const hold = (win, from, to, first = true) => [...(first ? [[win, from, 0]] : []), ...Array.from({ length: Math.ceil((to - from) / 30) }, (_, i) => [win, from + 30 + i * 30, 1]).filter(([, t]) => t - from >= (first ? 200 : 0))];
  const toView = [[exits.photo, 0x111], [START, 5]], toPhoto = [[exits.view, 0x111], [START, 4]];
  assert.deepStrictEqual(run(hold('photo', 5000, 6500)), toView); // only once
  assert.deepStrictEqual(run(hold('view', 5000, 6500)), toPhoto);
  assert.deepStrictEqual(run([...hold('photo', 5000, 6000), ...hold('view', 6000, 9000, false)]), toView); // still held: does not switch back
  assert.deepStrictEqual(run([...hold('photo', 5000, 6000), ['view', 6100, 2], ...hold('view', 7000, 8000)]), [...toView, ...toPhoto]);
  for (const win of ['photo', 'view']) { // short press: main menu, on release
    assert.deepStrictEqual(run([[win, 5000, 0], [win, 5300, 1]]), []); assert.deepStrictEqual(run([[win, 5000, 0], [win, 5300, 1], [win, 5400, 2], [win, 5700, 1]]), [[exits[win], 0x111]]);
    assert.deepStrictEqual(run([[win, 5000, 0], [win, 5050, 2], [win, 5200, 0], [win, 5250, 2]]), [[exits[win], 0x111], [exits[win], 0x111]]); assert.deepStrictEqual(run([[win, 5000, 2]]), []);
  }
  assert.deepStrictEqual(run([['photo', 5000, 0], ['photo', 9000, 1], ['photo', 9030, 1]]), []); // release was missed
  assert.deepStrictEqual(run(hold('photo', 5000, 6500), false), [[exits.photo, 0x111]]); // countdown or printing: stays
  assert.deepStrictEqual(run(hold('photo', 5000, 6500), true, 0), []);
  assert.deepStrictEqual(run(hold('photo', 0xffffff00, 0xffffff00 + 900).map(([w, t, x]) => [w, t >>> 0, x])), toView); // clock overflow
});
/** Jumps and pointers from outside the games into a replaced area */
const unused = (from, to) => {
  const base = new K.Firmware(orig, P), D = P.versionWindow.runDelta, into = (a) => a >= from && a < to, found = [];
  for (let o = 0x2e00; o < 0x82000; o += 4) { const w = base.u32(o); if ([0, 1, 3, 4].includes(w >>> 26) && into(o + ((w << 6) >> 4)) && !(o >= 0x4dca4 && o < 0x56278)) found.push(o); }
  for (let o = 0x82000; o < 0x15a200; o += 4) if (into(base.u32(o) - D) && base.u32(o) % 4 === 0 && !(o >= 0x91cec && o < 0x91e60)) found.push(o);
  return found;
};
test('shutter button in "My pictures" leads to the photo mode (camera code, simulated)', opt, () => {
  const q = P.photoKey, D = P.versionWindow.runDelta, R = 0x2000000, NEXT = 0x20984a8 + 72, end = q.table + (q.rows + 2) * 8, EXIT = 0x5eb28 + D, GOTO = 0x4a3e0 + D, base = new K.Firmware(orig, P);
  assert.ok(q.base + q.patch.length * 4 <= q.table && end <= 0x53a00); assert.deepStrictEqual(unused(q.base, end), []);
  for (const more of [{}, { quickView: true, simplePictures: true, askPrint: true, settingsPages: true }]) {
    const fw = K.build(orig, P, { fixUmlauts: true, photoKey: true, ...more }), before = new K.Firmware(K.build(orig, P, { fixUmlauts: true, ...more }), P), v = new K.Firmware(fw, P), rows = v.messages(q.window, q.end).map((r) => r.slice(0, 2));
    assert.deepStrictEqual(rows.slice(0, -1), before.messages(q.window, q.end).map((r) => r.slice(0, 2))); assert.strictEqual(rows.at(-1)[0], q.key); // all other buttons stay, also the held back button
    const press = (state, type = 1, allowed = true) => { const s = new Sim(fw, [q.base + D, q.table + D], { [EXIT]: (r) => { assert.deepStrictEqual([r[3], r[4], s.rd(r[5])], [0x111, 1, 0]); if (allowed) s.wr(NEXT, 2); return 0; } }); s.alias = [R, 0x2092000, 0x6000000 - D]; s.wr(NEXT, 16); s.wr(EV, state); s.call(rows.at(-1)[1], 0x111, type, EV); return s.log; };
    assert.deepStrictEqual(press(0), [[EXIT, 0x111, 1], [GOTO, 4, 0]]); assert.deepStrictEqual(press(0, 1, false), [[EXIT, 0x111, 1]]); // stays while printing
    for (const [state, type] of [[1, 1], [2, 1], [0, 0]]) assert.deepStrictEqual(press(state, type), []);
  }
  assert.deepStrictEqual(K.build(orig, P, { photoKey: true }), orig); assert.ok(!base.messages(q.window, q.end).some(([k]) => k === q.key));
});
test('torch: light, five minutes, buttons (camera code, simulated)', opt, () => {
  const q = P.torch, D = P.versionWindow.runDelta, R = 0x2000000, end = q.base + q.patch.length * 4, TABLE = 0x20984a8, run = (o) => o + D, [REG, TICK, PIN, PIC, AWAKE, GOTO, CLICK, LIGHT, CONFIG] = [0x4a200, 0x30158, 0x6160, 0x39cd4, 0x4ba1c, 0x4a3e0, 0x4babc, 0x4c90c, 0x66f58].map(run);
  assert.ok(end <= P.photoKey.base); assert.deepStrictEqual(unused(q.base, end), []);
  const torch = [plain(320, 240), K.encodeJpeg(new Uint8ClampedArray(320 * 240 * 4).fill(90), 320, 240, 80)], pages = [1, 2].map(() => plain(640, 360)), menu = ['photo', 'gallery', 'torch', 'settings'];
  for (const more of [{}, { coloring: { pages, shuffle: true } }, { coloring: { pages, shuffle: false }, mainMenu: ['maze', 'torch', 'photo', 'gallery', 'coloring', 'settings'], quickView: true, photoKey: true, settingsPages: true }]) {
    const fw = K.build(orig, P, { mainMenu: menu, torch, ...more }), v = new K.Firmware(fw, P); let now = 0, level = null, display = 6;
    assert.deepStrictEqual([v.resourceBytes(q.off), v.resourceBytes(q.on)], torch); v.pools(); // the free area is still clean
    const list = more.mainMenu || menu; assert.strictEqual(v.u32(P.mainMenu.table + list.indexOf('torch') * 8 + 4), 7);
    const s = new Sim(fw, [run(q.base), run(q.task)], { [TICK]: () => now, [PIN]: (r) => { assert.deepStrictEqual([r[3], r[4]], [3, 128]); level = r[5]; return 0; }, [CONFIG]: (r) => { assert.strictEqual(r[3], P.defaults.brightness.key); return 6; }, [LIGHT]: (r) => { assert.strictEqual(r[4], 8); display = r[3]; return 0; } }); s.alias = [R, 0x2092000, 0x6000000 - D];
    const call = (pc, ...a) => { s.log = []; s.call(pc, ...a); return s.log.filter(([f]) => f !== TICK && f !== PIN); }, shown = (log) => log.filter(([f]) => f === PIC).map((l) => l[1]), goes = (log) => log.filter(([f]) => f === GOTO).map((l) => l[1]);
    const jal = v.u32(q.hook); assert.strictEqual(q.hook + ((jal << 6) >> 4), q.base); assert.deepStrictEqual(call(run(q.hook + ((jal << 6) >> 4)), 13, 0x208fab4), [[REG, 13, 0x208fab4]]);
    const task = s.rd(TABLE + 28); assert.strictEqual(task, run(q.task)); const [name, , open, close, idle] = [0, 4, 8, 12, 16].map((o) => s.rd(task + o)); assert.strictEqual(String.fromCharCode(...[0, 1, 2, 3, 4].map((i) => s.rb(name + i))), 'Torch');
    const table = s.rd(run(q.task) + 20), keys = {}; for (let o = table; s.rd(o) !== 0x23; o += 8) keys[s.rd(o)] = s.rd(o + 4); assert.deepStrictEqual(Object.keys(keys).map(Number), [9, 10, 0x13, 0x1a, 0x1c]);
    const old = new K.Firmware(orig, P).messages(0x928f0, 0x23); for (const k of [9, 10]) assert.strictEqual(keys[k], old.find(([m]) => m === k)[1]);
    const press = (k, state = 0, type = 1) => { s.wr(EV, state); return call(keys[k], 0x111, type, EV); };
    let log; now = 0xfffff000; log = call(open); assert.deepStrictEqual(shown(log), [q.off]); assert.ok(log.findIndex(([f]) => f === LIGHT) < log.findIndex(([f]) => f === PIC)); assert.deepStrictEqual([level, display], [0, 1]); // dimmed before the picture appears
    assert.deepStrictEqual(call(idle), []); // dark at first, the camera may switch itself off
    for (const [state, type] of [[1, 1], [2, 1], [0, 0]]) for (const k of [0x13, 0x1a, 0x1c]) assert.deepStrictEqual(press(k, state, type), []);
    log = press(0x13); assert.deepStrictEqual(shown(log), [q.on]); assert.ok(log.some(([f]) => f === CLICK)); assert.strictEqual(level, 1);
    now = (now + 299999) >>> 0; assert.deepStrictEqual(call(idle), [[AWAKE, 1, run(q.task) + 92]].map(([f, a]) => [f, a, s.log.find((l) => l[0] === f)[2]])); assert.strictEqual(level, 1); // the counter of the camera starts again at 0 in between
    now = (now + 1) >>> 0; assert.deepStrictEqual(shown(call(idle)), [q.off]); assert.strictEqual(level, 0); assert.deepStrictEqual(call(idle), []);
    press(0x13); assert.strictEqual(level, 1); assert.deepStrictEqual(shown(press(0x13)), [q.off]); assert.strictEqual(level, 0);
    for (const [k, to] of [[0x1a, 2], [0x1c, 4]]) { press(0x13); assert.deepStrictEqual(goes(press(k)), [to]); assert.strictEqual(display, 1); call(close); assert.deepStrictEqual([level, display], [0, 6]); assert.deepStrictEqual(call(idle), []); call(open); }
  }
  assert.throws(() => K.build(orig, P, { mainMenu: menu })); assert.throws(() => K.build(orig, P, { mainMenu: menu, torch: [plain(640, 360), torch[1]] }));
  assert.strictEqual(new K.Firmware(K.build(orig, P, { mainMenu: ['photo', 'settings'] }), P).u32(q.hook), new K.Firmware(orig, P).u32(q.hook)); // not in the menu: no change
});
test('torch: such a file can be opened and changed again', opt, async () => {
  const torch = [plain(320, 240), plain(320, 240)], pages = [plain(640, 360)], opts = { mainMenu: ['photo', 'torch', 'settings'], torch, photoKey: true, quickView: true, project: { a: 1 }, timestamp: 5 };
  for (const [first, second] of [[{ coloring: { pages, shuffle: true } }, {}], [{}, { coloring: { pages, shuffle: true } }]]) {
    const a = await K.open(K.build(orig, P, { ...opts, ...first })), b = K.build(a.base, P, { ...opts, ...second }), v = new K.Firmware(b, P); assert.deepStrictEqual([v.resourceBytes(54), v.resourceBytes(55)], torch); await K.open(b);
    const none = K.build((await K.open(b)).base, P, { ...opts, mainMenu: ['photo', 'settings'], torch: undefined }); assert.strictEqual(new K.Firmware(none, P).u32(P.torch.hook), new K.Firmware(orig, P).u32(P.torch.hook)); await K.open(none);
    const old = await K.open(K.build(orig, P, { mainMenu: ['photo', 'settings'], project: {}, ...first })); K.build(old.base, P, { ...opts, ...second });
  }
});
test('settings: left and right turn the page (camera code, simulated)', opt, () => {
  const q = P.pagesStart, D = P.versionWindow.runDelta, L = 0x6000000, R = 0x2000000, base = new K.Firmware(orig, P), end = q.table + (q.rows + 3) * 8;
  { // nothing outside this code jumps or points into the replaced area
    const into = (a) => a >= q.base && a < end, found = [];
    for (let o = 0x2e00; o < 0x82000; o += 4) { const w = base.u32(o); if ([0, 1, 3, 4].includes(w >>> 26) && into(o + ((w << 6) >> 4)) && !into(o)) found.push(o); }
    for (let o = 0x82000; o < 0x15a200; o += 4) if (into(base.u32(o) - D)) found.push(o);
    assert.deepStrictEqual(found, []);
  }
  for (const more of [{}, { quickView: true, askPrint: true, printHold: true, startInPhotoMode: true, simpleMusic: true, simpleVideo: 'expert', mainMenu: ['photo', 'gallery', 'coloring', 'settings', 'maze', 'music'] }]) {
    const fw = K.build(orig, P, { settingsPages: true, fixUmlauts: true, ...more }), v = new K.Firmware(fw, P), old = base.messages(q.window, q.end), now = v.messages(q.window, q.end), key = (k) => now.find(([m]) => m === k)[1];
    assert.deepStrictEqual(now.slice(0, 8).map((r) => r.slice(0, 2)), old.map((r) => r.slice(0, 2))); assert.deepStrictEqual(now.slice(8).map(([k]) => k), [0x16, 0x17]);
    // the list of the camera: 252 entries per page, 348 number of entries, 352 selected entry
    const press = (k, count, at, state = 0, args = 1) => {
      const LIST = 0x3200000, EV = 0x3100000, s = new Sim(fw, [R, R + 0x7f200], { 0x2037d2c: (r) => { assert.deepStrictEqual([r[3], r[4]], [0x111, 0]); return LIST; }, 0x203f820: [1], 0x203a270: (r) => { assert.strictEqual(r[3], LIST); if (r[4] < count) s.wr(LIST + 352, r[4]); return 0; } });
      s.stubs = true; s.alias = [R, 0x2092000, L + 0x2e00 - R]; s.wr(LIST + 252, 5); s.wr(LIST + 348, count); s.wr(LIST + 352, at); s.wr(EV, state); s.call(key(k), 0x111, args, EV); return s.rd(LIST + 352);
    };
    for (let count = 1; count <= 18; count++) for (let at = 0; at < count; at++) {
      const pages = Math.ceil(count / 5), page = Math.floor(at / 5), go = (d) => (pages === 1 ? at : ((page + d + pages) % pages) * 5);
      assert.strictEqual(press(0x17, count, at), go(1), `right, ${at} of ${count}`); assert.strictEqual(press(0x16, count, at), go(-1), `left, ${at} of ${count}`);
    }
    for (const k of [0x16, 0x17]) { assert.strictEqual(press(k, 12, 0, 1), 0); assert.strictEqual(press(k, 12, 0, 2), 0); assert.strictEqual(press(k, 12, 0, 0, 0), 0); } // one page per press
  }
  assert.deepStrictEqual(K.build(orig, P, { settingsPages: true }), orig); // nothing else changed: stays the original file
  const same = new K.Firmware(K.build(orig, P, { quickView: true }), P); assert.strictEqual(same.u32(q.window), base.u32(q.window)); assert.strictEqual(same.u32(q.base), q.first);
});
test('start in the photo mode: only the first task changes, the USB start stays (camera code, simulated)', opt, () => {
  const L = 0x6000000, R = 0x2000000, SYS = 0x2099604, first = (fw, reason) => {
    const s = new Sim(fw, [R, R + 0x7f200], { 0x203fea8: () => { s.sb(SYS + 9, reason); s.wr(SYS + 432, 0); return 0; }, 0x2053628: [0], 0x2001fa0: [0], 0x20475e0: [0], 0x20476ac: [0] });
    s.stubs = true; s.alias = [R, 0x2092000, L + 0x2e00 - R]; s.call(0x2041d14); const [, task, param] = s.log.find(([a]) => a === 0x20475e0); return [task, param, s.rb(SYS + 9)];
  };
  const fw = K.build(orig, P, { startInPhotoMode: true }), both = K.build(orig, P, { startInPhotoMode: true, settingsPages: true });
  for (const reason of [0x11, 0x14, 0x18]) { // ways to switch on
    assert.deepStrictEqual(first(orig, reason), [2, 0, reason]);
    for (const b of [fw, both]) assert.deepStrictEqual(first(b, reason), [4, 0, reason & ~0x10]); // the start picture does not appear again later
  }
  for (const b of [orig, fw, both]) assert.deepStrictEqual(first(b, 0x12), [0, 1, 0x12]); // charging or computer
  assert.strictEqual(new K.Firmware(fw, P).u32(P.pagesStart.window), new K.Firmware(orig, P).u32(P.pagesStart.window));
});
test('automatic printing: only holding the printer button switches it (button driver simulated)', opt, () => {
  const h = P.printHold, D = P.versionWindow.runDelta, L = 0x6000000, DRIVER = L + 0x1e34c, KEYS = 0x20991e8, CFG = 0x1150, OUT = 0x3100000, base = new K.Firmware(orig, P);
  const table = (f) => Object.fromEntries(f.messages(h.window, h.end));
  for (const o of [{ printHold: true }, { printHold: true, quickView: true, askPrint: true, simplePhotoMode: true }]) {
    const { printHold, ...rest } = o, a = table(new K.Firmware(K.build(orig, P, rest), P)), b = table(new K.Firmware(K.build(orig, P, o), P));
    assert.strictEqual(a[h.short], h.handler + D);
    const want = { ...a, [h.long]: a[h.short] }; delete want[h.short];
    assert.deepStrictEqual(b, want);
  }
  // the original driver, polled every 11 ms, tells what a press of the given length sends
  const press = (key, ms) => {
    let down = false; const sent = [];
    const s = new Sim(orig, [DRIVER, L + 0x1e738], { [L + 0x3630]: () => (down ? 100 : 5000), [L + 0x6a60]: (r) => +(r[3] >= r[4] && r[3] <= r[5]) });
    s.sb(CFG + 116, 1); s.sb(CFG + 118, 1); s.sb(CFG + 128, 9);
    for (let i = 0; i < 9; i++) {
      const o = 0x13e0 + i * 12; for (let k = 0; k < 8; k++) s.sb(KEYS + i * 12 + k, orig[o + k]);
      const mine = base.u16(o) === key; s.wr(KEYS + i * 12 + 8, mine ? (200 << 16) | 50 : (3000 << 16) | 2900);
    }
    for (let t = 0; t < ms + 1500; t += 11) { down = t >= 500 && t < 500 + ms; s.wr(OUT, 0); s.call(DRIVER, 1024, OUT); const m = s.rd(OUT); if (m) sent.push([m & 0xffff, m >>> 16, t - 500]); }
    return sent;
  };
  for (const ms of [100, 300, 1500]) { const p = press(P.quickView.key, ms), last = p[p.length - 1]; assert.deepStrictEqual([p[0][0], p[0][1], last[0], last[1]], [P.quickView.key, 0, P.quickView.key, 2]); assert.ok(p[0][2] < 100 && last[2] >= ms && last[2] < ms + 100 && p.slice(1, -1).every((e) => e[1] === 1) && (ms < 1000 || p.length > 5)); } // back button: press, repeats, release
  const pressed = (list) => list.filter(([, state]) => state === 0);
  for (const ms of [100, 300, 500]) { const p = pressed(press(h.short, ms)); assert.deepStrictEqual(p.map(([k]) => k), [h.short]); assert.ok(p[0][2] >= ms); }
  for (const ms of [900, 3000]) { const p = pressed(press(h.short, ms)); assert.deepStrictEqual(p.map(([k]) => k), [h.long]); assert.ok(p[0][2] > 500 && p[0][2] < 900, `${p[0][2]} ms`); } // once, however long it is held
  assert.deepStrictEqual(pressed(press(0x13, 900)).map(([k]) => k), [0x13]); // OK reports at once
});
test('plain print messages: no popup, no title (simulated)', opt, () => {
  const L = 0x6000000, m = P.printMessages, POPUP = L + m.popupCall, GET = L + 0x66f58, SAVE = L + 0x66d40, ICON = L + 0x62660, FIND = L + 0x3ab2c, SHOW = L + 0x3f9dc, TEXT = L + 0x3fa9c;
  for (const more of [{}, { simplePhotoMode: true, quickView: true, printHold: true, askPrint: true }]) {
    const fw = K.build(orig, P, { ...more, plainPrintMessages: true }), v = new K.Firmware(fw, P);
    const press = (f) => { // switches automatic printing on
      const s = new Sim(f, [L + 0x63158, L + 0x632b8], { [L + 0x8c5b0]: [0], [GET]: [0x81000009] }); s.wr(EV, 0); s.wr(0x2098840, 0x81000038); s.sb(0x2099604 + 457, 2);
      s.call(L + 0x63158, 0x111, 1, EV); return s.log.map(([a]) => a);
    };
    const before = press(orig), after = press(fw);
    assert.ok(before.includes(POPUP) && after.includes(SAVE) && after.includes(ICON));
    assert.deepStrictEqual(after, before.filter((a) => a !== POPUP)); // everything else stays
    const message = (f) => { // "Printing, please wait" in photo mode
      const s = new Sim(f, [L + 0x62738, L + 0x627f8], { [FIND]: (r) => r[4] }); s.call(L + 0x62738, 0x111);
      return [SHOW, TEXT].map((fn) => Object.fromEntries(s.log.filter(([a]) => a === fn).map(([, id, x]) => [id, x])));
    };
    assert.deepStrictEqual(message(orig), [{ 22: 1, 23: 1, 24: 1 }, { 23: 0x81000056, 24: 0x810000c5 }]);
    assert.deepStrictEqual(message(fw), [{ 22: 1, 23: 0, 24: 1 }, { 23: 0x81000056, 24: 0x810000c5 }]);
    // the other two windows: the changed word is the argument of "show" for element 15
    for (const o of m.titles.slice(1)) {
      const call = (at) => at + ((v.u32(at) << 6) >> 4); // address of a jal
      assert.strictEqual(v.u32(o - 8), 0x9c80000f); assert.strictEqual(call(o - 4), 0x3ab2c); assert.strictEqual(v.u32(o), 0x9c800000); assert.strictEqual(call(o + 8), 0x3f9dc);
    }
    for (const [layout, , id] of m.windows) {
      let o = layout + 40; while (v.u16(o + 4) !== id) o += 40;
      const y = v.u16(o + 10), hh = v.u16(o + 14); assert.strictEqual(y + hh / 2, (50 + 180) / 2); // middle of the box
    }
  }
});
test('simple picture view: only counter, battery, video and print message', opt, () => {
  const f = P.pictures, all = (b) => { const v = new K.Firmware(b, P), list = []; let o = f.descriptor; for (; v.u32(o) && list.length < 40; o += f.entry) list.push([v.u16(o + 4), Buffer.from(b.slice(o, o + f.entry)).toString('hex')]); return list; };
  const before = all(orig), after = all(K.build(orig, P, { simplePictures: true }));
  assert.deepStrictEqual(before.map(([id]) => id), [65535, 0, 1, 2, 3, 4, 6, 7, 5, 8, 11, 9, 10, 12, 13, 14, 15, 16]);
  const kept = before.filter(([id]) => ![0, 1, 2, 3, 9, 13].includes(id));
  assert.deepStrictEqual(after.map(([id]) => id), [...kept.map(([id]) => id).filter((id) => id !== 8), 8]); // the same order, the play button at the end
  assert.deepStrictEqual(after.filter((x) => kept.find(([id]) => id === x[0])[1] !== x[1]).map(([id]) => id), [8]); // only the play button gets another symbol
  const both = all(K.build(orig, P, { simplePictures: true, plainPrintMessages: true, simplePhotoMode: true, quickView: true }));
  assert.deepStrictEqual(both.map(([id]) => id), after.map(([id]) => id));
  assert.deepStrictEqual(both.filter((x, i) => x[1] !== after[i][1]).map(([id]) => id), [16]); // only the print text moves
});
test('pictures: play button only for videos that are not running (simulated)', opt, () => {
  const fw = K.build(orig, P, { simplePictures: true, appSymbols: true, icons: { [P.apps.icons.gallery]: new Uint8Array(34 * 30) } }), v = new K.Firmware(fw, P), R = 0x2000000, o = P.pictures.descriptor;
  let k = o; while (v.u16(k + 4) !== 8 || k === o) k += 40;
  const [x, y, w, h] = [8, 10, 12, 14].map((d) => v.u16(k + d)), i = v.icon(v.u32(k + 20) & 255);
  assert.deepStrictEqual([i.width, i.height, x + w / 2, y + h / 2, v.u32(k + 40)], [60, 60, 160, 120, 0]); // round button in the middle, painted last
  // the camera code that opens the window, state: 0 = nothing plays, 2 = paused video
  const open = (handler, video, state) => {
    const shown = {}, none = [0x2001ac8, 0x20489c4, 0x20489d8, 0x205b8f8, 0x205b768, 0x205b9d0, 0x205b3f8, 0x205b324, 0x205bdf4, 0x2048cbc, 0x2048d08, 0x2030a00, 0x20766c4, 0x2025e88, 0x2030a7c];
    const s = new Sim(fw, [R, R + 0x7f200], { ...Object.fromEntries(none.map((a) => [a, [0]])), 0x20338d0: [3], 0x20897b0: [0], 0x2030ae0: state, 0x2037d2c: (r) => { assert.strictEqual(r[3], 0x111); return 0x5000 + r[4]; }, 0x203cbdc: (r) => { shown[r[3] - 0x5000] = r[4]; return 0; } });
    s.stubs = true; s.alias = [R, 0x2092000, FLASH + 0x2e00 - R]; s.wr(0x2099604 + 76, video ? 0x10000 : 0); s.wr(0x2099604 + 68, 3); s.wr(0x2099604 + 468, 1); s.wr(0x2099c04 + 4, 1); s.wr(0x2099604 + 72, 2); s.wr(0x3100000, handler === 0x205c0d4 ? 0 : 1);
    s.call(handler, 0x111, 1, 0x3100000); return shown[8];
  };
  assert.deepStrictEqual(open(0x205bf74, true, [0]), 1); assert.deepStrictEqual(open(0x205bf74, false, [0]), 0); assert.deepStrictEqual(open(0x205bf74, true, [2]), 1);
  assert.deepStrictEqual(open(0x205c0d4, true, [0]), 1); assert.deepStrictEqual(open(0x205c0d4, false, [0]), 0); // another picture
});
test('symbol of the app at the top left of every window', opt, () => {
  const views = { simplePhotoMode: true, simplePictures: true, simpleVideo: 'expert', simpleMusic: true }, a = P.apps, at = { ...a.windows, coloring: a.coloring.descriptor };
  const list = (b, o) => { const v = new K.Firmware(b, P), l = {}; for (let k = 1; v.u32(o + k * 40); k++) { const e = o + k * 40; l[v.u16(e + 4)] = { handler: v.u32(e), x: v.u16(e + 8), y: v.u16(e + 10), w: v.u16(e + 12), h: v.u16(e + 14), icon: v.u32(e + 20) & 255, raw: Buffer.from(b.slice(e, e + 40)).toString('hex') }; } return l; };
  for (const o of [{}, views, { ...views, simpleVideo: true, quickView: true, plainPrintMessages: true }]) {
    const fw = K.build(orig, P, { ...o, appSymbols: true });
    for (const [k, w] of Object.entries(at)) {
      const l = list(fw, w), e = l[0]; assert.deepStrictEqual([e.handler, e.x, e.y, e.w, e.h, e.icon], [0x2039598, 0, 0, 34, 30, a.icons[k]], k);
      if (o.simpleMusic) for (const id of { photo: [21, 19, 3, 20], video: [21, 4, 5], music: [3, 4], gallery: [4, 6, 8], coloring: [4, 14, 15] }[k]) if (l[id]) assert.ok(l[id].x >= 36, `${k} ${id}`);
    }
  }
  { // mazes: own copy of the coloring layout with another symbol
    const menu = { mainMenu: ['photo', 'gallery', 'coloring', 'settings', 'maze', 'music'] }, w = P.maze.levels + P.maze.window, m = a.maze, end = m.descriptor + m.entries * 40, base = new K.Firmware(orig, P), found = [];
    for (let o = 0x2e00; o < 0x82000; o += 4) { const x = base.u32(o), t = o + ((x << 6) >> 4); if ([0, 1, 3, 4].includes(x >>> 26) && t >= m.descriptor && t < end && !(o >= 0x4dca4 && o < 0x56278)) found.push(o); }
    for (let o = 0x82000; o < 0x15a200; o += 4) { const t = base.u32(o) - P.versionWindow.runDelta; if (t >= m.descriptor && t < end) found.push(o); }
    assert.deepStrictEqual(found, []);
    for (const o of [{}, views, { ...views, plainPrintMessages: true }]) {
      const b = K.build(orig, P, { ...menu, ...o, appSymbols: true }), l = list(b, m.descriptor), c = list(b, at.coloring); assert.strictEqual(new K.Firmware(b, P).u32(w), 0x6000000 + m.descriptor);
      assert.deepStrictEqual([l[0].icon, l[0].x, l[0].y], [0x3e, 0, 0]); assert.deepStrictEqual({ ...l, 0: 0 }, { ...c, 0: 0 }); assert.strictEqual(c[0].icon, a.icons.coloring);
    }
    assert.strictEqual(new K.Firmware(K.build(orig, P, menu), P).u32(w), 0x6000000 + at.coloring); assert.strictEqual(new K.Firmware(K.build(orig, P, { appSymbols: true }), P).u32(m.descriptor), m.first);
  }
  const c = list(K.build(orig, P, { appSymbols: true }), at.coloring), before = list(orig, at.coloring); // coloring: only the unused text is replaced
  assert.deepStrictEqual(Object.keys(before).filter((id) => c[id]?.raw !== before[id].raw), [String(a.coloring.unused)]); assert.strictEqual(Object.keys(c).length, Object.keys(before).length);
  const songs = (o) => list(K.build(orig, P, { simpleMusic: true, ...o }), P.songs.descriptor); assert.deepStrictEqual(songs({ appSymbols: true }), songs({})); // the list of songs stays the same
  const small = new Uint8Array(34 * 30).fill(252), v = new K.Firmware(K.build(orig, P, { appSymbols: true, icons: Object.fromEntries(Object.values(a.icons).map((id) => [id, small])) }), P), w = new K.Firmware(orig, P);
  for (let i = 0; i < P.icons.count; i++) assert.strictEqual(v.icon(i).offset, w.icon(i).offset); for (const id of Object.values(a.icons)) assert.deepStrictEqual([v.icon(id).width, v.icon(id).height], [34, 30]);
});
test('simple photo mode: elements and buttons (simulated)', opt, () => {
  const fw = K.build(orig, P, { simplePhotoMode: true }), f = P.photo, v = new K.Firmware(fw, P), ids = [];
  for (let k = 1; v.u32(f.descriptor + k * f.entry); k++) ids.push(v.u16(f.descriptor + k * f.entry + 4));
  assert.deepStrictEqual([...ids].sort((a, b) => a - b), [...f.keep].sort((a, b) => a - b));
  const row = []; // the symbols at the top left stand close together without covering each other
  for (let k = 1; v.u32(f.descriptor + k * f.entry); k++) { const o = f.descriptor + k * f.entry, id = v.u16(o + 4); if (f.moveX[id] !== undefined) row.push([id, v.u16(o + 8), v.u16(o + 10), v.u16(o + 12)]); }
  row.sort((a, b) => a[1] - b[1]); assert.deepStrictEqual(row.map((r) => r[0]), [21, 19, 3, 20]);
  row.forEach(([, x, y, w], i) => { assert.strictEqual(y, 0); assert.strictEqual(w, 32); if (i) { const gap = x - row[i - 1][1] - 32; assert.ok(gap >= 0 && gap <= 4); } });
  const range = [0x604d464, 0x604d52c], ZOOM = 0x60437b4, READY = 0x607940c, BUSY = 0x608c5b0, LABEL = 0x6062090;
  const run = (pc, state, { busy = 0, countdown = 0, type = 1 } = {}) => {
    const s = new Sim(fw, range, { [BUSY]: [busy], [READY]: [0] }); s.wr(EV, state); s.wr(0x2099c60 + 28, countdown);
    s.call(pc, 0x111, type, EV); return s.log.filter((l) => l[0] === ZOOM || l[0] === LABEL).map((l) => [l[0], l[1]]);
  };
  const left = 0x604d4a8, right = 0x604d4b0;
  for (const state of [0, 1]) {
    assert.deepStrictEqual(run(right, state), [[ZOOM, 1], [LABEL, 0x111]]);
    assert.deepStrictEqual(run(left, state), [[ZOOM, 0xffffffff], [LABEL, 0x111]]);
  }
  for (const o of [{ busy: 1 }, { countdown: 1 }, { type: 0 }]) assert.deepStrictEqual(run(right, 0, o), []);
  assert.deepStrictEqual(run(right, 2), []); assert.deepStrictEqual(run(0x604d464, 0), []);
});
const M = P.modes, D2 = P.versionWindow.runDelta, FLASH = 0x6000000, elements = (b, f) => { const v = new K.Firmware(b, P), list = {}; let o = f.descriptor, n = 0; for (; v.u32(o) && n++ < 40; o += f.entry) list[v.u16(o + 4)] = { x: v.u16(o + 8), y: v.u16(o + 10), w: v.u16(o + 12), h: v.u16(o + 14) }; return list; };
const keysOf = (b, win) => { const v = new K.Firmware(b, P); return Object.fromEntries(v.messages(win, M.end).map(([k, h]) => [k, h - D2])); };
const ALLNEW = { simpleVideo: 'expert', simpleMusic: true, frames: [plain(320, 240)], simplePhotoMode: true, quickView: true, printHold: true, askPrint: true };
test('modes: the code is unreachable in the original and collides with nothing', opt, () => {
  const end = M.base + M.patch.length * 4, base = new K.Firmware(orig, P), found = [];
  assert.ok(M.base >= P.quickView.base + P.quickView.patch.length * 4 && end <= P.coloringCode.base);
  for (let o = 0x2e00; o < 0x82000; o += 4) { const w = base.u32(o), t = o + ((w << 6) >> 4); if ([0, 1, 3, 4].includes(w >>> 26) && t >= M.base && t < end && !(o >= 0x4dca4 && o < 0x56278)) found.push(o); }
  for (let o = 0x82000; o < 0x15a200; o += 4) { const t = base.u32(o) - D2; if (t >= M.base && t < end && !(o >= 0x91e60 && o < 0x91ea8)) found.push(o); }
  assert.deepStrictEqual(found, []);
  const v = new K.Firmware(K.build(orig, P, ALLNEW), P); M.patch.forEach((w, i) => assert.strictEqual(v.u32(M.base + i * 4), w));
});
test('simple video mode: few elements, only the light button', opt, () => {
  const fw = K.build(orig, P, { simpleVideo: true }), f = P.video, a = keysOf(orig, f.window), b = keysOf(fw, f.window);
  assert.deepStrictEqual(Object.keys(elements(fw, f)).map(Number).sort((x, y) => x - y), [4, 5, 11, 21, 65535]);
  for (const k of [0x15, 0x16, 0x17]) assert.strictEqual(b[k], M.none);
  for (const k of Object.keys(a)) if (![0x15, 0x16, 0x17].includes(+k)) assert.strictEqual(b[k], a[k]);
  assert.strictEqual(new K.Firmware(orig, P).u32(M.none + 4), 0x9c21fffc); // stack only, returns 0
});
test('video expert mode: bar with speed and effect (simulated)', opt, () => {
  const fw = K.build(orig, P, { simpleVideo: 'expert' }), v = new K.Firmware(fw, P), f = P.video, el = elements(fw, f), keys = keysOf(fw, f.window);
  assert.deepStrictEqual(Object.keys(el).map(Number).sort((x, y) => x - y), [4, 5, 11, 21, 22, 23, 24, 65535]);
  assert.deepStrictEqual([el[23], el[24], el[22]].map((e) => [e.x, e.y, e.x + e.w, e.h]), [[0, 206, 40, 34], [40, 206, 170, 34], [170, 206, 320, 34]]);
  const FIND = FLASH + 0x3ab2c, SET = FLASH + 0x3fa9c, SHOW = FLASH + 0x3f9dc, BACK = FLASH + 0x3f93c, from = { 9: 0x65878, ...f.keys };
  for (const [key, original] of Object.entries(from)) for (const speed of [0, 1, 2]) for (const effect of [-1, 0, 4, 7]) {
    const seen = {}, back = [], s = new Sim(fw, [FLASH + M.base, FLASH + M.base + M.patch.length * 4], { [FIND]: (r) => (assert.strictEqual(r[3], 0x111), 0x5000 + r[4]), [SET]: (r) => { (seen[r[3] - 0x5000] ??= []).push(r[4]); return 0; }, [SHOW]: (r) => { (seen[r[3] - 0x5000] ??= []).push(r[4]); return 0; }, [BACK]: (r) => { assert.deepStrictEqual(seen, {}); back.push([r[3] - 0x5000, r[4]]); return 0; },
      [FLASH + original]: (r) => { assert.deepStrictEqual([r[3], r[4], r[5]], [0x111, 1, 0x3100000]); s.wr(0x2099c90, speed); s.wr(0x2099604 + 396, effect >>> 0); return 0; } });
    s.alias = [M.base + D2, M.base + M.patch.length * 4 + D2, FLASH - D2];
    s.call(FLASH + keys[key], 0x111, 1, 0x3100000);
    const on = speed || effect >= 0 ? 1 : 0; assert.deepStrictEqual(back, +key === 9 ? [[23, 255]] : []);
    assert.deepStrictEqual(seen, { 22: [on, effect < 0 ? 0x6115c8d : 0x81000000 + f.effects[effect]], 23: [on, 0x80000000 + [0x4d, 0x4b, 0x4c][speed]], 24: [on, [0x6115c8d, 0x81000095, 0x81000096][speed]] });
  }
  f.names.forEach((names, lang) => names && f.effects.forEach((id, i) => assert.strictEqual(v.text(lang, id).trim(), names[i])));
  for (const id of f.effects) assert.ok(id !== P.askPrint.string && !P.askPrint.texts.some((t) => t && id in t));
});
test('video expert mode: the bar disappears completely (camera code, simulated)', opt, () => {
  // message 11 hides an element: with a background colour of its own the symbol stays and is only painted over
  const fw = K.build(orig, P, { simpleVideo: 'expert' }), R = 0x2000000, ICON = 0x4000000, hide = (back) => {
    const redrawn = [], s = new Sim(fw, [R, R + 0x7f200], { 0x203f7a0: [0], 0x203cf6c: (r) => { redrawn.push('window'); return 0; }, 0x203d0a8: (r) => { redrawn.push('symbol'); return 0; } });
    s.stubs = true; s.alias = [R, 0x2092000, FLASH + 0x2e00 - R]; s.wr(ICON + 32, 0x20392d4); s.sb(ICON + 24, 243); s.sb(ICON + 26, 5); s.sb(ICON + 57, 243); s.sb(ICON + 59, 1);
    if (back !== undefined) s.call(0x203cb3c, ICON, back);
    s.call(0x203cbdc, ICON, 0); const hidden = !(s.rb(ICON + 26) & 4); s.call(0x203cbdc, ICON, 1); return { hidden, redrawn, shown: !!(s.rb(ICON + 26) & 4), paint: s.rb(ICON + 57), on: s.rb(ICON + 59) };
  };
  assert.strictEqual(hide().hidden, false); assert.deepStrictEqual(hide(255), { hidden: true, redrawn: ['window', 'window'], shown: true, paint: 243, on: 1 });
  // the message that opens a window, also used by the music and the list of songs
  for (const w of [P.video.window, 0x9224c]) assert.ok(9 in keysOf(orig, w)); assert.strictEqual(keysOf(fw, P.video.window)[9], M.open); assert.strictEqual(keysOf(fw, P.video.window)[1], keysOf(orig, P.video.window)[1]);
});
test('music: volume and counter are level with the symbols', opt, () => {
  const el = elements(K.build(orig, P, { simpleMusic: true }), P.music), middle = (id, size) => el[id].y + Math.trunc((el[id].h - 1 - size) / 2) + size / 2;
  assert.deepStrictEqual([middle(3, 24), middle(6, 32)], [16, 16]); // the camera draws smaller symbols one pixel above the middle
  assert.deepStrictEqual([4, 5].map((id) => el[id].y + el[id].h / 2), [16, 16]);
});
test('music: title from the file name, elements inside the screen (simulated)', opt, () => {
  const fw = K.build(orig, P, { simpleMusic: true }), u = P.music, el = elements(fw, u), FIND = FLASH + 0x3ab2c, SET = FLASH + 0x3fa9c, NAME = 0x2099b68;
  assert.deepStrictEqual(Object.keys(el).map(Number).sort((x, y) => x - y), [3, 4, 5, 6, 7, 8, 9, 10, 18, 65535]);
  for (const e of Object.values(el)) assert.ok(e.x + e.w <= 320 && e.y + e.h <= 240);
  assert.deepStrictEqual([el[18].x + el[18].w / 2, el[18].y + el[18].h / 2], [160, 122]);
  assert.deepStrictEqual(keysOf(fw, 0x9224c), keysOf(orig, 0x9224c)); // all buttons as before
  for (const [name, shown] of [['Lied.mp3', 'Lied'], ['A.B.MP3', 'A.B'], ['01. Song.mp3', '01. Song'], ['x.wav', 'x.wav'], ['noext', 'noext'], ['', '']]) for (const again of [false, true]) {
    const log = [], s = new Sim(fw, [FLASH + 0x5b730, FLASH + 0x5b7a4], { [FIND]: (r) => 0x5000 + r[4], [SET]: (r) => { log.push([r[3] - 0x5000, r[4]]); return 0; }, [FLASH + 0x3f9dc]: [0], [FLASH + 0x4c3c8]: [0x777] });
    s.range = [FLASH + 0x55050, FLASH + 0x5b7a4]; [...`${name}\0`].forEach((c, i) => s.sb(NAME + i, c.charCodeAt(0)));
    for (let i = 0; i <= +again; i++) s.call(FLASH + 0x5b730, 0x111, 1);
    let text = ''; for (let a = NAME; s.rb(a); a++) text += String.fromCharCode(s.rb(a));
    assert.strictEqual(text, shown); assert.deepStrictEqual(log.slice(0, 2), [[5, 0x777], [7, NAME]]);
  }
});
test('list of songs: the camera code builds and steps through it (simulated)', opt, () => {
  const g = P.songs, u = P.music, fw = K.build(orig, P, { simpleMusic: true, simpleVideo: 'expert', quickView: true, coloring: { pages: [plain(640, 360)], shuffle: true } }), v = new K.Firmware(fw, P), end = g.base + g.patch.length * 4;
  assert.ok(end <= P.coloringCode.base && g.base >= M.base + M.patch.length * 4 && g.buffer >= P.quickView.base + P.quickView.patch.length * 4 && g.buffer + g.bufferSize <= M.base);
  // old game code: nothing outside of the games leads here
  const base = new K.Firmware(orig, P), found = [], inside = (t) => (t >= g.base && t < end) || (t >= g.buffer && t < g.buffer + g.bufferSize);
  for (let o = 0x2e00; o < 0x82000; o += 4) { const w = base.u32(o); if ([0, 1, 3, 4].includes(w >>> 26) && inside(o + ((w << 6) >> 4)) && !(o >= 0x4dca4 && o < 0x56278)) found.push(o); }
  for (let o = 0x82000; o < 0x15a200; o += 4) if (inside(base.u32(o) - D2) && !(o >= 0x91d00 && o < 0x91ea8) && !(o >= 0x115300 && o < 0x115400)) found.push(o);
  assert.deepStrictEqual(found, []);
  assert.strictEqual(v.u32(g.pointer[0]), FLASH + g.descriptor);
  const el = elements(fw, g); assert.deepStrictEqual(Object.keys(el).map(Number).sort((a, b) => a - b), [0, 1, 5, 6, 7, 65535]);
  for (const e of Object.values(el)) assert.ok(e.x + e.w <= 320 && e.y + e.h <= 240);
  assert.deepStrictEqual(Object.keys(elements(fw, u)).length, 10);
  // the original code of the window, of the list and of its lines runs here
  const run = (files, current, count = files.length) => {
    const WIN = 0x4000000, LIST = 0x4001000, NAMES = 0x4100000, R = 0x2000000, rows = [], other = {}, FIND = 0x2037d2c;
    const s = new Sim(fw, [R, R + 0x7f200], { 0x2001ac8: [0], 0x203f820: [1], 0x203f7a0: [0], 0x203cc60: [1], 0x203cf6c: [0], 0x203d0a8: [0], 0x203d274: [0], 0x2048914: [0x80000007], 0x2049660: [0x208e794],
      [FIND]: (r) => { assert.strictEqual(r[3], WIN); return r[4] === 0 ? LIST : r[4] === 6 ? 0x4002000 : 0; },
      0x2033940: (r) => (r[4] < count ? NAMES + r[4] * 150 : 0),
      0x203cfd4: (r) => { [0, 319, 38, 213].forEach((n, i) => { s.sb(r[4] + i * 2, n & 255); s.sb(r[4] + i * 2 + 1, n >> 8); }); return 0; },
      0x203c12c: (r) => { const row = 0x4010000 + rows.length * 0x1000, text = row + 0x800; rows.push({ row, text, x: r[3], y: r[4], w: r[5], h: r[6] });
        for (const a of [52, 60]) { s.wr(row + a, 0x7fffffff); s.wr(text + a, 0x7fffffff); } s.sb(row + 56, 2); s.sb(row + 64, 2); s.wr(row + 32, 0x203bf20); s.wr(row + 68, text); s.wr(text + 32, 0x203f164); return row; } });
    s.stubs = true; s.alias = [R, 0x2092000, FLASH + 0x2e00 - R];
    s.wr(0x20995f4 + 4, 240 << 16 | 320); s.wr(LIST + 352, 0xffffffff); [0, 319, 38, 213].forEach((n, i) => { s.sb(LIST + i * 2, n & 255); s.sb(LIST + i * 2 + 1, n >> 8); });
    s.wr(0x4002000 + 32, 0x4f00000); other.battery = []; s.results[0x4f00000] = (r) => { other.battery.push(s.rd(r[3] + 12)); return 0; }; // element of the battery
    files.forEach((f, i) => [...`${f}\0`].forEach((c, k) => s.sb(NAMES + i * 150 + k, c.charCodeAt(0))));
    s.wr(0x2099604 + 68, count); s.wr(0x2099604 + 72, current); s.wr(0x3100000, 0);
    const show = () => rows.map(({ row, text }) => { let t = ''; for (let a = s.rd(text + 52); s.rb(a); a++) t += String.fromCharCode(s.rb(a)); const on = s.rb(row + 72);
      return { t, on, icon: s.rd(row + (on ? 60 : 52)), back: s.rb(row + (on ? 75 : 74)), color: s.rb(text + (on ? 71 : 59)), left: s.rb(text + (on ? 69 : 57)), font: s.rb(text + (on ? 70 : 58)), iconLeft: s.rb(row + (on ? 64 : 56)), child: s.rd(text + 76) }; });
    s.call(0x2057be4, WIN, 1, 0x3100000);
    return { s, rows, show, other, key: (h) => { s.call(h, WIN, 1, 0x3100000); return show(); } };
  };
  const files = ['Eins.mp3', 'Zwei.MP3', 'x.wav', 'abc', '.mp3', ...Array.from({ length: 118 }, (_, i) => `Lied ${i + 6}.mp3`)], W = ' '.repeat(9), width = (t) => [...t].reduce((n, c) => n + (c === ' ' ? 5 : 10), 0);
  const q = run(files, 1), a = q.show();
  assert.deepStrictEqual(q.rows.map((r) => [r.x, r.y, r.w, r.h]), [39, 74, 109, 144, 179].map((y) => [0, y, 320, 34]));
  assert.deepStrictEqual(a.map((r) => r.t), ['   1    Eins', `${W}Zwei`, '   3    x.wav', '   4    abc', '   5    .mp3']);
  a.forEach((r, i) => assert.deepStrictEqual([r.on, r.child, r.icon, r.back, r.color, r.left, r.font, r.iconLeft], i === 1 ? [1, 1, 0x80000000 + g.icons.barsLight, 214, 252, 1, 1, 1] : [0, 0, 0x7fffffff, 215, 205, 1, 1, 1]));
  assert.deepStrictEqual(q.other.battery, [0x80000007]);
  const down = q.key(0x2057da8); assert.deepStrictEqual(down.map((r) => r.on), [0, 0, 1, 0, 0]); assert.strictEqual(down[1].icon, 0x80000000 + g.icons.bars); assert.strictEqual(down[2].icon, 0x7fffffff);
  for (let i = 0; i < 3; i++) q.key(0x2057da8);
  const next = q.show(); assert.deepStrictEqual(next.map((r) => r.t), [6, 7, 8, 9, 10].map((n) => `${n > 9 ? '  10   ' : `   ${n}    `}Lied ${n}`)); assert.deepStrictEqual(next.map((r) => [r.on, r.icon]), [1, 0, 0, 0, 0].map((on) => [on, 0x7fffffff]));
  const up = q.key(0x2057d28); assert.deepStrictEqual(up.map((r) => r.on), [0, 0, 0, 0, 1]); assert.strictEqual(up[1].t, `${W}Zwei`); assert.strictEqual(up[1].icon, 0x80000000 + g.icons.bars);
  for (const n of [8, 9, 98, 99, 100, 104, 109, 119]) { const l = run(files, n).show()[n % 5]; assert.deepStrictEqual([l.t, l.on], [`${W}Lied ${n + 1}`, 1]); }
  const far = run(files, 95).show().concat(run(files, 101).show(), run(files, 108).show()).map((r) => r.t).filter((t) => t[8] !== ' ' || t[4] !== ' ');
  for (const t of far) { const m = /^( +)(\d+)( +)Lied (\d+)$/.exec(t); if (m) { assert.strictEqual(m[2], m[4]); assert.strictEqual(width(m[1] + m[2] + m[3]), 45); } }
  const long = run(['a'.repeat(140) + '.mp3', 'b'.repeat(30) + '.mp3'], 0), z = long.show(); assert.strictEqual(z[0].t, W + 'a'.repeat(30)); assert.ok(z[1].t.endsWith('b'.repeat(30)));
  assert.strictEqual(run([], 0).show()[0].t, ''); // no songs
  assert.deepStrictEqual([v.text(3, g.title), v.text(3, g.hint)], g.names[3]);
  assert.strictEqual(diff(K.build(orig, P, {}), orig).length, 0);
});
test('picture frames: list, images, button and limits (simulated)', opt, () => {
  const mk = (n) => K.encodeJpeg(new Uint8ClampedArray(320 * 240 * 4).fill(60 + n), 320, 240, 80), f = P.frames;
  for (const n of [1, 6, 22]) {
    const jpegs = Array.from({ length: n }, (_, i) => mk(i)), fw = K.build(orig, P, { ...ALLNEW, frames: jpegs }), v = new K.Firmware(fw, P);
    assert.strictEqual(v.u32(f.count[0]), 0x9c600000 + n); jpegs.forEach((j, i) => assert.deepStrictEqual(v.resourceBytes(v.u32(f.list + i * 4)), j));
    for (let i = 27; i <= 53; i++) assert.ok(K.jpegInfo(v.resourceBytes(i)));
  }
  assert.throws(() => K.build(orig, P, { frames: Array(23).fill(mk(0)) })); assert.throws(() => K.build(orig, P, { frames: [plain(16, 16)] })); assert.throws(() => K.build(orig, P, { frames: [] }));
  const fw = K.build(orig, P, { ...ALLNEW, frames: [mk(0), mk(1)] }), keys = keysOf(fw, f.window), STEP = 0x43258, IDX = 0x2099604 + 384, BUSY = FLASH + 0x8c5b0;
  assert.strictEqual(keys[0x15], M.frame); assert.strictEqual(keys[0x21], f.held[0x21]);
  // the camera's own step function runs here, too
  const LO = FLASH + STEP, HI = LO + 0x1c0;
  const s = new Sim(fw, [FLASH + M.base, FLASH + M.base + M.patch.length * 4], { [BUSY]: () => busy, [FLASH + STEP]: (r) => {
    const t = new Sim(fw, [LO, HI], {}); t.m = s.m; t.call(LO, r[3], r[4]); shown.push(...t.log.filter(([a]) => a === FLASH + 0x8cc6c).map(([, id]) => id)); return 0; } });
  let busy = 0, shown = []; const press = (state = 0, type = 1) => { shown = []; s.wr(0x3100000, state); s.call(FLASH + keys[0x15], 0x111, type, 0x3100000); return [s.rd(IDX) | 0, shown]; }, ids = [0, 1].map((i) => new K.Firmware(fw, P).u32(f.list + i * 4));
  s.wr(IDX, 0xffffffff); s.wr(IDX + 4, 2); s.wr(IDX + 8, 0); s.alias = [0x2001a23 + 0, 0x2001a23, 0];
  const tab = (n) => { s.wr(0x6111a74 + n * 4, ids[n]); s.wr(0x111a74 + n * 4, ids[n]); }; tab(0); tab(1);
  assert.deepStrictEqual(press(), [0, [ids[0]]]); assert.deepStrictEqual(press(1), [0, []]); assert.deepStrictEqual(press(2), [0, []]); assert.deepStrictEqual(press(0, 0), [0, []]);
  busy = 1; assert.deepStrictEqual(press(), [0, []]); busy = 0;
  s.sb(0x2099c60 + 28, 1); assert.deepStrictEqual(press(), [0, []]); s.sb(0x2099c60 + 28, 0);
  assert.deepStrictEqual(press(), [1, [ids[1]]]); assert.deepStrictEqual(press(), [-1, []]); assert.deepStrictEqual(press(), [0, [ids[0]]]);
  const locked = keysOf(K.build(orig, P, { simplePhotoMode: true, lockPhotoEffects: true }), f.window); assert.deepStrictEqual([locked[0x21], locked[0x22]], [M.none, M.none]);
});
test('picture frames: dark parts and outline', () => {
  const d = new Uint8ClampedArray([10, 10, 10, 255, 50, 50, 50, 255, 200, 0, 0, 255, 255, 255, 255, 255]); K.cleanFrame(d);
  assert.deepStrictEqual([...d.slice(0, 3)], [0, 0, 0]); assert.ok(d[4] >= 80); assert.ok(.299 * d[8] + .587 * d[9] + .114 * d[10] >= 80); assert.strictEqual(K.frameRuns(d, 4, 1), 2);
});
test('main menu without blinking: always the image of the selected entry (simulated)', opt, () => {
  const TIMER = 0x6057b1c, idle = 26;
  for (const n of K.menuSizes) {
    const items = menus[n].map((k) => P.mainMenu.tasks.find((t) => t.key === k).res), shown = (s) => s.log.filter((l) => l[0] === SHOW).map((l) => l[1]);
    const blink = (fw, i) => { const s = new Sim(fw); s.wr(IDX, i); s.wr(IDX + 4, 1); for (let k = 0; k < 4; k++) s.call(TIMER, 0x111, 1, EV); return shown(s); };
    const old = K.build(orig, P, { mainMenu: menus[n] }), fw = K.build(orig, P, { mainMenu: menus[n], steadyMenu: true });
    for (let i = 0; i < n; i++) {
      assert.deepStrictEqual(blink(old, i), [idle, items[i], idle, items[i]]);
      assert.deepStrictEqual(blink(fw, i), Array(4).fill(items[i]));
      for (const [h, was, now] of [[H.right, i, (i + 1) % n], [H.left, i, (i + n - 1) % n]]) assert.deepStrictEqual(shown(key(fw, h, i)), [items[was], items[now]]);
      for (const h of [0x91f60, 0x91f68].map((o) => new K.Firmware(fw, P).u32(o + 4) - P.versionWindow.runDelta + 0x6000000)) assert.ok(!shown(key(fw, h, i)).includes(idle));
    }
  }
});
test('font: widths of all texts match, blink time', opt, () => {
  const fw = new K.Firmware(K.build(orig, P, { font: K.font, blink: 1200, chargeStep: 2 }), P);
  assert.strictEqual(fw.text(3, 0x93), 'Systemvolumen');
  for (let l = 0; l < 6; l++) for (let i = 0; i < P.stringCount; i++) assert.strictEqual(fw.stringEntry(l, i).width, fw.codes(l, i).reduce((w, c) => w + fw.glyph(c & 0x3fff).width, 0));
  assert.strictEqual(fw.u32(P.blink.offset), 0x9c6004b0);
  assert.strictEqual(fw.u32(P.chargeStep.offset), 0x9c400002);
});
const pageSet = (n) => Array.from({ length: n }, (_, i) => K.encodeJpeg(new Uint8ClampedArray(640 * 360 * 4).fill(255 - i), 640, 360, 50));
const G = 0x2099604, SP = 0x3000000, code = [0x6000000 + P.coloringCode.base, 0x6000000 + P.coloringCode.config], OPEN = 0x601c1dc, TICKS = 0x6030158;
/** runs "open" of the coloring task and then shows every position; data segment is mirrored at run-time addresses */
function browse(fw, { files = [], ticks = 0, card = 4 } = {}) {
  const c = P.coloringCode, delta = 0x4002e00, seen = [], opened = [];
  const s = new Sim(fw, code, {}); s.alias = [code[0] - delta, code[1] - delta + 800, delta];
  const str = (a) => { let t = ''; for (; s.rb(a); a++) t += String.fromCharCode(s.rb(a)); return t; };
  const put = (a, t, n) => { for (let i = 0; i < n; i++) s.m.set(a + i, i < t.length ? t.charCodeAt(i) : 0); };
  let pos = -1, open = 0;
  const entry = (info) => { const f = files[pos]; for (let i = 0; i < 26; i++) s.m.set(info + i, 0); s.m.set(info + 12, f ? f.attr || 0x20 : 0); put(info + 13, f?.short || '', 13); put(info + 26, f ? f.name : '', 256); pos++; return 0; };
  s.results = {
    [TICKS]: [ticks],
    [0x601955c]: (r) => { assert.strictEqual(str(r[5]), 'COLORS'); assert.strictEqual(str(r[6]), '*.*'); pos = 0; open++; return entry(r[4]); },
    [0x60194b8]: (r) => entry(r[4]),
    [0x60193d8]: () => { open--; return 0; },
    [OPEN]: (r) => { assert.strictEqual(open, 0); assert.strictEqual(r[4], 1); opened.push(str(r[3])); return opened.length % 4; },
  };
  s.m.set(G + 17, card); const at = (hook) => { const [o, , w] = c.hooks.find((h) => h[0] === hook); return 0x6000000 + o + ((w << 6) >> 4); };
  s.call(at(0x591b0)); assert.strictEqual(open, 0); const n = s.rd(G + 68);
  for (let i = 0; i < n; i++) { s.wr(G + 72, i); const k = opened.length; s.call(at(0x59000)); const src = s.rd(SP + 28); seen.push([src, src ? s.rd(SP + 24) : opened[k]]); }
  return { n, seen };
}
const jpgs = (n) => Array.from({ length: n }, (_, i) => ({ name: `${String(i + 1).padStart(3, '0')}.JPG` }));
test('coloring pages: table, SD card and shuffle (simulated)', opt, () => {
  const set = pageSet(40), build = K.build(orig, P, { coloring: { pages: set, shuffle: true } }), fw = new K.Firmware(build, P), o = new K.Firmware(orig, P);
  const ids = Array.from({ length: 40 }, (_, i) => fw.u32(P.coloringCode.config + 40 + i * 4));
  ids.forEach((id, i) => { const b = P.resources.base + id * 8, off = P.resources.base + fw.u32(b); assert.deepStrictEqual(build.slice(off, off + fw.u32(b + 4)), set[i]); assert.ok(off + set[i].length <= P.resources.end); });
  assert.ok(fw.u32(P.resources.base) > Math.max(...ids) * 8 + 8, 'table limit = offset of resource 0');
  set.forEach((page, i) => assert.deepStrictEqual(fw.coloringPage(i), page)); assert.throws(() => fw.coloringPage(set.length)); // also the ones after the original resources
  const touched = new Set([...P.gameImages, ...Array.from({ length: 15 }, (_, i) => 56 + i)]);
  for (let i = 0; i < 81; i++) if (!touched.has(i)) assert.deepStrictEqual(fw.resourceBytes(i), o.resourceBytes(i), `resource ${i}`);
  for (const ticks of [0, 1, 12345, 999999, 0x7fffffff]) for (const files of [0, 1, 18, 199]) {
    const r = browse(build, { files: jpgs(files), ticks }); assert.strictEqual(r.n, 40 + files);
    assert.strictEqual(new Set(r.seen.map(String)).size, r.n, 'every page exactly once');
    assert.strictEqual(r.seen.filter(([src]) => src === 0).length, files); assert.ok(r.seen.every(([src, v]) => src === 0 ? /^COLORS\/\d{3}\.JPG$/.test(v) : ids.includes(v)));
  }
  assert.strictEqual(browse(build, { files: jpgs(5), card: 0 }).n, 40);
  const plainOrder = browse(K.build(orig, P, { coloring: { pages: set, shuffle: false } }), { ticks: 777, files: [
    { name: 'Mein schöner Elefant.jpg', short: 'MEINSC~1.JPG' }, { name: '._x.jpg' }, { name: 'bild.png' }, { name: 'ORDNER.JPG', attr: 0x10 }, { name: 'a.b.jpeg', short: 'AB~1.JPE' }, { name: 'ohne' }, { name: 'LOEWE.JPG' }, { name: 'versteckt.jpg', attr: 0x22 }] });
  assert.deepStrictEqual(plainOrder.seen.map((s) => s[1]), [...ids, 'COLORS/MEINSC~1.JPG', 'COLORS/AB~1.JPE', 'COLORS/LOEWE.JPG']);
});
test('coloring pages: files made up to 1.29 with the folder AUSMAL can still be opened', opt, async () => {
  const c = P.coloringCode, now = c.folder, options = { coloring: { pages: pageSet(3), shuffle: true }, project: {} }; let old;
  try { c.folder = c.oldFolders[0]; old = K.build(orig, P, options); } finally { c.folder = now; }
  const a = await K.open(old); assert.strictEqual(a.pages.length, 3);
  const again = K.build(a.base, P, { ...options, coloring: { pages: a.pages, shuffle: true } });
  assert.strictEqual(String.fromCharCode(...again.slice(c.config + 16, c.config + 24)), 'COLORS\0\0');
});
test('coloring pages: only the SD card, with a hint page (simulated)', opt, async () => {
  const hint = pageSet(1), build = K.build(orig, P, { coloring: { pages: hint, shuffle: true, hint: true }, project: {} }), id = new K.Firmware(build, P).u32(P.coloringCode.config + 40);
  for (const ticks of [0, 7, 12345]) {
    for (const files of [1, 2, 36, 199]) { const r = browse(build, { files: jpgs(files), ticks }); assert.strictEqual(r.n, files); assert.ok(r.seen.every(([src]) => src === 0)); assert.strictEqual(new Set(r.seen.map(String)).size, files); }
    for (const o of [{ files: [] }, { files: jpgs(5), card: 0 }]) { const r = browse(build, { ...o, ticks }); assert.strictEqual(r.n, 1); assert.deepStrictEqual(r.seen, [[1, id]]); }
  }
  const a = await K.open(build); assert.strictEqual(a.pages.length, 0); assert.strictEqual(a.coloring, true);
  assert.throws(() => K.build(orig, P, { coloring: { pages: pageSet(2), hint: true } }));
});
test('coloring pages: too many images are refused', opt, () => {
  const noise = K.encodeJpeg(new Uint8ClampedArray(640 * 360 * 4).map((_, i) => (i * 7919 >> 3) & 255), 640, 360, 60);
  assert.throws(() => K.build(orig, P, { coloring: { pages: Array(60).fill(noise), shuffle: false } }), { code: 'FULL' });
});

test('print question: only with automatic printing, no burst, setting on (simulated)', opt, () => {
  require('../src/sounds.js');
  const fw = K.build(orig, P, { askPrint: true, settings: ['printMode', 'askPrint', 'version'], defaults: { askPrint: 9 } }), v = new K.Firmware(fw, P);
  assert.deepStrictEqual(v.settingsItems().map((i) => i.string), [0xb2, 0x32, 0x2f]);
  assert.strictEqual(v.text(3, 0x32), 'Vor Druck fragen'); assert.strictEqual(v.text(3, 0x3c), 'Drucken?');
  const A = 0x6000000, RUN = 0x4002e00, range = [A + 0x55c00, A + 0x55f70], CONFIG = 0x6066d04, OPEN = 0x6066b54, PRINT = 0x60612e8, FREE = 0x602e974, DESTROY = 0x60407ac, ITEM = 0x603d864, LIVE = 0x60445c0, BUF = 0x2099604 + 488;
  for (const [o] of P.askPrint.hooks.slice(0, 2)) assert.strictEqual((o + ((v.u32(o) << 6) >> 4)), 0x55c00);
  const ask = ({ on = 0x81000009, buf = 1, series = 0, handle = 5 } = {}) => {
    const s = new Sim(fw, range, { [CONFIG]: [on], [OPEN]: [handle] }); s.wr(BUF, buf); s.wr(0x2099c60 + 28, series); s.call(A + 0x55c00); return s.log.map((l) => l[0]).filter((x) => x !== CONFIG);
  };
  assert.deepStrictEqual(ask(), [OPEN]); assert.deepStrictEqual(ask({ on: 0x81000008 }), [PRINT]); assert.deepStrictEqual(ask({ buf: 0 }), [PRINT]);
  assert.deepStrictEqual(ask({ series: 1 << 24 }), [PRINT]); assert.deepStrictEqual(ask({ handle: 0 }), [OPEN, PRINT]);
  // window description and key table
  const file = (a) => a + RUN - A, s0 = new Sim(fw, range, { [CONFIG]: [0x81000009], [OPEN]: [5] }); s0.wr(BUF, 1); s0.call(A + 0x55c00);
  const win = file(s0.log.find((l) => l[0] === OPEN)[1]), keys = {}; assert.strictEqual(v.u32(win + 4), 0x6112350);
  for (let o = file(v.u32(win)); v.u32(o) !== 0x23; o += 8) keys[v.u32(o)] = v.u32(o + 4) + RUN;
  const press = (k, { item = 0, state = 0, buf = 0x77 } = {}) => { const s = new Sim(fw, range, { [ITEM]: [item] }); s.wr(BUF, buf); s.wr(EV, state); s.call(keys[k], 0x111, 1, EV); return [s.log.map((l) => l[0]).filter((x) => [PRINT, FREE, DESTROY, LIVE].includes(x)), s.rd(BUF)]; };
  for (const k of [0x13, 0x1c]) {
    assert.deepStrictEqual(press(k), [[DESTROY, PRINT], 0x77]); assert.deepStrictEqual(press(k, { item: 1 }), [[DESTROY, FREE, LIVE], 0]);
    for (const state of [1, 2]) assert.deepStrictEqual(press(k, { state }), [[], 0x77]);
  }
  for (const k of [0x16, 0x1a]) assert.deepStrictEqual(press(k), [[DESTROY, FREE, LIVE], 0]);
  assert.deepStrictEqual(press(0x16, { buf: 0 }), [[DESTROY, LIVE], 0]); // the live view must always come back
  for (const k of [0x17, 0x1b, 0x1e, 0x21, 0x22]) assert.deepStrictEqual(press(k), [[], 0x77]);
  const o = new Sim(fw, range); o.call(keys[9], 0x111); assert.deepStrictEqual(o.log.map((l) => l[0]), [0x60470f8, 0x603ab2c, 0x603d070]); assert.strictEqual(o.log[2][2], 0);
});
test('sounds: format, room and neighbours, menu music off', opt, () => {
  const o = new K.Firmware(orig, P), sounds = {};
  for (const [k, id] of Object.entries(P.sounds)) sounds[id] = K.sounds[k](o.soundFormat(id).rate);
  const fw = new K.Firmware(K.build(orig, P, { sounds, menuMusic: false }), P);
  for (const id of Object.values(P.sounds)) {
    assert.strictEqual(fw.soundFormat(id).rate, o.soundFormat(id).rate); assert.ok(fw.resource(id).size <= o.resource(id).size);
    assert.strictEqual(fw.soundFormat(id).samples, sounds[id].length, `sound ${id} was cut`);
  }
  for (let i = 5; i < P.resources.count; i++) assert.deepStrictEqual(fw.resourceBytes(i), o.resourceBytes(i));
  for (const [a] of P.menuMusic) assert.strictEqual(fw.u32(a), 0x15000000);
});
test('custom files can be opened and built again', opt, async () => {
  const page = plain(640, 360), all = { mainMenu: menus[4], images: { 15: plain(320, 240), 72: K.encodeJpeg(new Uint8ClampedArray(320 * 240 * 4).map((_, i) => (i * 7919) & 255), 320, 240, 60) }, settings: ['volume', 'askPrint', 'version'], defaults: { askPrint: 9, volume: 0x9b }, askPrint: true, quickView: true, printHold: true, plainPrintMessages: true, simplePictures: true, steadyMenu: true, simpleVideo: 'expert', simpleMusic: true, frames: [plain(320, 240), plain(320, 240)],
    font: K.font, blink: 800, chargeStep: 2, simplePhotoMode: true, lightSettings: true, coloring: { pages: Array(20).fill(page), shuffle: true }, menuMusic: false, sounds: { 0: [0.1, 0.2], 1: Array(5000).fill(0.1) }, texts: { 3: { 0x93: 'Laut' } }, colors: { ink: [1, 2, 3] }, timestamp: 5, project: { name: 'Mia' } };
  const first = K.build(orig, P, all), a = await K.open(first);
  assert.deepStrictEqual(a.project, { name: 'Mia' }); assert.strictEqual(a.pages.length, 20); assert.deepStrictEqual(a.pages[19], page);
  assert.strictEqual(new K.Firmware(a.base, P).text(3, 0x93), 'Systemvolumen');
  let file = first; for (let i = 0; i < 4; i++) { const b = await K.open(file); file = K.build(b.base, P, { ...all, sounds: { 0: Array(6000).fill(0.2) } }); }
  const x = new K.Firmware(first, P), y = new K.Firmware(file, P);
  for (let i = 5; i < 56; i++) assert.deepStrictEqual(y.resourceBytes(i), x.resourceBytes(i), `image ${i}`);
  assert.strictEqual(y.soundFormat(0).samples, 6000);
  const code = (f) => Buffer.from(f.bytes.subarray(0x18, P.resources.base)); assert.ok(code(x).equals(code(y)));
  // the font must stay behind its table even if there is room in front of it
  const small = plain(320, 240), g = await K.open(K.build(orig, P, { images: Object.fromEntries([8, 9, 12, 16, 20, 21, 22].map((i) => [i, small])), sounds: { 4: [0.1] }, font: K.font, project: {} }));
  assert.doesNotThrow(() => K.build(g.base, P, { font: K.font }));
  // fewer changes: the code is the original one again
  const z = K.build(a.base, P, { blink: 800 }); assert.deepStrictEqual(diff(z.subarray(0, P.resources.base), orig.subarray(0, P.resources.base)).filter((i) => i > 0x20).every((i) => i >> 2 === P.blink.offset >> 2), true);
  for (const at of [0x20000, 0x55c10, 0x24db40]) { const bad = first.slice(); bad[at] ^= 1; if (at === 0x55c10 || at === 0x24db40) continue; await assert.rejects(K.open(bad), { code: 'MODIFIED' }); }
  await assert.rejects(K.open(orig), { code: 'MODIFIED' });
});
test('version window: own text above the original version', opt, async () => {
  const label = K.versionLabel, original = P.versionString.text, lines = (b) => new K.Firmware(b, P).versionLines(), v = P.versionWindow;
  assert.strictEqual(label, `KidCam ${require('../package.json').version.replace(/\.0$/, '')}`);
  assert.deepStrictEqual(lines(orig), [original]);
  assert.strictEqual(diff(K.build(orig, P, { defaultVersion: label }), orig).length, 0, 'an unchanged file stays unchanged');
  const time = 1800000000, set = { blink: 800, timestamp: time }, plain = K.build(orig, P, set), named = K.build(orig, P, { ...set, defaultVersion: label }), end = v.copy + (v.count + 1) * 40 + v.maxLength + 1;
  assert.deepStrictEqual(lines(named), [label, original]);
  assert.ok(diff(named, plain).every((i) => (i >= v.window && i < v.window + 4) || (i >= v.copy && i < end)));
  const fw = new K.Firmware(named, P), field = (i) => Array.from({ length: 10 }, (_, k) => fw.u32(v.copy + i * 40 + k * 4)), o = new K.Firmware(orig, P), before = (i) => Array.from({ length: 10 }, (_, k) => o.u32(v.fields + i * 40 + k * 4));
  assert.deepStrictEqual([field(0), field(1), field(4)], [before(0), before(1), before(3)]); assert.strictEqual(field(4)[0], 0);
  assert.strictEqual(field(3)[7], before(2)[7], 'second line shows the original text'); assert.strictEqual(field(2)[0], before(2)[0]);
  // the space is not used by the other additions
  assert.ok(P.askPrint.items + (P.settings.total + 1) * P.settings.entrySize <= v.copy && P.coloringCode.config + 40 + P.coloringCode.maxPages * 4 <= P.askPrint.base);
  assert.deepStrictEqual(lines(K.build(orig, P, { version: 'x'.repeat(19) })), ['x'.repeat(19), original]);
  for (const bad of ['x'.repeat(20), 'B\u00e4r']) assert.throws(() => K.build(orig, P, { version: bad }));
  const again = await K.open(K.build(orig, P, { blink: 800, version: 'Mia', project: { versionText: 'Mia' } }));
  assert.strictEqual(again.project.versionText, 'Mia'); assert.deepStrictEqual(lines(again.base), [original]);
});

// Browsers keep files for a while. The version in the address makes them load all files of a new version together, so raise it with every release.
test('the web page loads every file with the current version', () => {
  const page = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8'), files = [...page.matchAll(/(?:src|href)="((?:src\/|style)[^"]*)"/g)].map((m) => m[1]);
  assert.ok(files.length > 5); for (const f of files) assert.ok(f.endsWith(`?v=${K.version}`), f);
  assert.strictEqual(require('../package.json').version, `${K.version}.0`);
});
test('start picture: stays longer only when switching on, after its sound (camera code, simulated)', opt, () => {
  const L = 0x6000000, q = P.startWait, names = { 0x39cd4: 'picture', 0x30178: 'wait', 0x3a084: 'sound' };
  const run = (fw, sound, wait, kind) => { const s = new Sim(fw, [L + 0x429a0, L + 0x42a70], { [L + 0x4c1ac]: [6] }); s.call(L + 0x429a0, sound, wait, kind); return s.log.filter(([a]) => names[a - L]).map(([a, v]) => `${names[a - L]} ${v}`); };
  for (const seconds of [2, 3, 5]) {
    const fw = K.build(orig, P, { startWait: seconds });
    assert.deepStrictEqual(run(orig, 1, 0, 1), ['picture 15', 'wait 50', 'sound 1']);
    assert.deepStrictEqual(run(fw, 1, 0, 1), ['picture 15', 'wait 50', 'sound 1', `wait ${seconds * 1000}`]);
    assert.deepStrictEqual(run(fw, 0, 0, 1), ['picture 15', 'wait 50', `wait ${seconds * 1000}`]); // without sound
    for (const other of [[1, 1, 0], [0, 0, 0], [0, 0, 2]]) assert.deepStrictEqual(run(fw, ...other), run(orig, ...other)); // power off, empty battery
    const changed = Array.from(fw.keys()).filter((i) => fw[i] !== orig[i] && (i < P.timestamp || i >= P.timestamp + 4)); assert.ok(changed.every((i) => (i >= q.base && i < q.base + q.patch.length * 4) || (i >= q.close && i < q.close + q.closePatch.length * 4)));
  }
  for (const bad of [-1, 11, NaN]) assert.throws(() => new K.Firmware(orig, P).setStartWait(bad), /invalid time/);
});
// The original code shows the start picture whenever the charging screen closes, also if the camera then switches off
test('start picture: not shown when the charging cable is removed and the camera switches off (camera code, simulated)', opt, () => {
  const L = 0x6000000, q = P.startWait, NEXT = 0x20984f0, fw = K.build(orig, P, { startWait: 3 });
  const close = (b, next) => { const s = new Sim(b, [L + q.close, L + q.close + q.closePatch.length * 4]); s.wr(NEXT, next); s.call(L + q.close, 9, 9, 9); return s.log.filter(([a]) => a === L + 0x429a0).map(([, a, c]) => [a, c]); };
  assert.deepStrictEqual(close(orig, 1), [[1, 0]]); assert.deepStrictEqual(close(fw, 1), []);
  for (const next of [0, 2, 3, 11, 16]) assert.deepStrictEqual(close(fw, next), close(orig, next)); // switched on while charging: as before
  const all = (b, next) => { const s = new Sim(b, [L + 0x429a0, L + 0x4afd8], { [L + 0x4c1ac]: [6] }); s.stubs = true; for (const a of [0x39cd4, 0x66e0, 0x30178, 0x4b8e4, 0x4c1ac, 0x48c8, 0x3a084]) s.results[L + a] ??= [6]; s.wr(NEXT, next); s.call(L + q.close); return s.log.filter(([a]) => [0x39cd4, 0x30178, 0x3a084].includes(a - L)).map(([, v]) => v); };
  assert.deepStrictEqual(all(fw, 2), [15, 50, 1, 3000]); assert.deepStrictEqual(all(fw, 1), []);
  const plain = K.build(orig, P, { chargeStep: 2 }); for (let i = q.close; i < q.close + 64; i++) assert.strictEqual(plain[i], orig[i]);
});
