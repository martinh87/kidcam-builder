// Reads and patches firmware images. No DOM, no dependencies: runs in the browser and in Node.
(function (K) {
  'use strict';
  K.version = '2.1';
  /** First line under Settings > Version of a file made with this builder; the original version is shown below it */
  K.versionLabel = `KidCam ${K.version}`;
  const hex = (n) => '0x' + n.toString(16);
  const fail = (msg) => { throw new Error(msg); };

  /** SHA-256 without the browser function, which is missing in some views of local files */
  K.sha256Plain = (bytes) => {
    const frac = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0, primes = [];
    for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
    const k = primes.map((p) => frac(Math.cbrt(p))), s = primes.slice(0, 8).map((p) => frac(Math.sqrt(p))), w = new Int32Array(64);
    const all = new Uint8Array(((bytes.length + 8) >> 6 << 6) + 64), view = new DataView(all.buffer), r = (x, n) => (x >>> n) | (x << (32 - n));
    all.set(bytes); all[bytes.length] = 0x80; view.setUint32(all.length - 8, Math.floor(bytes.length / 2 ** 29)); view.setUint32(all.length - 4, bytes.length << 3);
    for (let at = 0; at < all.length; at += 64) {
      for (let i = 0; i < 64; i++) {
        if (i < 16) { w[i] = view.getInt32(at + i * 4); continue; }
        const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10));
      }
      let [a, b, c, d, e, f, g, h] = s;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + k[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((x, i) => { s[i] = (s[i] + x) | 0; });
    }
    const out = new DataView(new ArrayBuffer(32)); s.forEach((x, i) => out.setInt32(i * 4, x)); return new Uint8Array(out.buffer);
  };
  K.sha256 = async (bytes) => {
    const subtle = globalThis.crypto?.subtle, h = subtle ? new Uint8Array(await subtle.digest('SHA-256', bytes)) : K.sha256Plain(bytes);
    return [...h].map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  /** Returns the profile of a known, unmodified firmware or throws. */
  K.identify = async (bytes) => {
    const sum = await K.sha256(bytes);
    const p = K.profiles.find((x) => x.sha256 === sum);
    if (p) return p;
    const near = K.profiles.find((x) => x.size === bytes.length &&
      x.versionString.text === String.fromCharCode(...bytes.subarray(x.versionString.offset, x.versionString.offset + x.versionString.text.length)));
    const e = new Error(near ? 'modified' : 'unknown');
    e.code = near ? 'MODIFIED' : 'UNKNOWN';
    throw e;
  };

  // OpenRISC instruction encoders (only what the patches need)
  const addi = (d, a, i) => ((0x27 << 26) | (d << 21) | (a << 16) | (i & 0xffff)) >>> 0;
  const ori = (d, a, i) => ((0x2a << 26) | (d << 21) | (a << 16) | (i & 0xffff)) >>> 0;
  const sfi = (cond, a, i) => ((0x2f << 26) | (cond << 21) | (a << 16) | (i & 0xffff)) >>> 0;
  const jump = (from, to) => ((to - from) >> 2) & 0x3ffffff;
  const NE = 1, GTU = 2, LEU = 5;

  K.fromBase64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  K.rgbTo565 = (r, g, b) => ((0x1f << 16) | (Math.round(r / 255 * 31) << 11) | (Math.round(g / 255 * 63) << 5) | Math.round(b / 255 * 31)) >>> 0;
  K.menuSizes = [2, 3, 4, 5, 6];
  // up/down key: index <= limit ? index + step : index - step
  const GRID = { 2: { step: 1, limit: 0 }, 3: { step: 0, limit: 0 }, 4: { step: 2, limit: 1 }, 5: { rows: [3, 3, 4, 0, 2] }, 6: { step: 3, limit: 2 } };

  class Firmware {
    constructor(bytes, profile, reserve = 0) {
      this.reserve = reserve; // bytes at the end of the free area that stay empty
      this.bytes = new Uint8Array(bytes); // copy
      this.view = new DataView(this.bytes.buffer);
      this.p = profile;
    }
    u32(o) { return this.view.getUint32(o, true); }
    u16(o) { return this.view.getUint16(o, true); }
    set32(o, v) { this.view.setUint32(o, v >>> 0, true); }
    set16(o, v) { this.view.setUint16(o, v, true); }
    /** Replace one word, but only if it still holds the expected value. */
    patch32(o, expected, value) {
      const now = this.u32(o);
      if (now !== expected >>> 0) fail(`Unexpected data at ${hex(o)}: ${hex(now)} instead of ${hex(expected >>> 0)}`);
      this.set32(o, value);
    }

    resource(i) {
      const { base, count } = this.p.resources;
      if (!(i >= 0 && i < count)) fail(`Unknown resource ${i}`);
      return { offset: base + this.u32(base + i * 8), size: this.u32(base + i * 8 + 4) };
    }
    resourceBytes(i) { const r = this.resource(i); return this.bytes.slice(r.offset, r.offset + r.size); }
    /** The n-th coloring page of the own list; its number can be higher than those of the original resources. */
    coloringPage(n) {
      const { base } = this.p.resources, c = this.p.coloringCode.config, id = this.u32(c + 40 + n * 4), at = base + this.u32(base + id * 8);
      if (!(n >= 0 && n < this.u32(c))) fail(`Unknown coloring page ${n}`);
      return this.bytes.slice(at, at + this.u32(base + id * 8 + 4));
    }
    /** Images larger than the slot of the original image move to the unused end of the resource area. */
    replaceImage(i, jpeg) {
      const r = this.resource(i), info = K.jpegInfo(jpeg), old = K.jpegInfo(this.resourceBytes(i));
      if (!info || !info.baseline) fail(`Image ${i}: not a baseline JPEG`);
      if (info.width !== old.width || info.height !== old.height) fail(`Image ${i}: must be ${old.width}x${old.height}`);
      if (info.sampling !== '22,11,11') fail(`Image ${i}: must use 4:2:0 subsampling`);
      const { base, free, end } = this.p.resources;
      let to = r.offset;
      if (jpeg.length > r.size) { this.leave(i); to = this.alloc(jpeg.length); } else if (this.shared(i)) to = this.alloc(jpeg.length); else this.shrink(r, jpeg.length);
      this.bytes.set(jpeg, to);
      this.setEntry(i, to, jpeg.length);
    }
    setEntry(i, offset, size) { const { base } = this.p.resources; this.set32(base + i * 8, offset - base); this.set32(base + i * 8 + 4, size); }

    // --- free space inside the resource area
    pools() {
      if (!this._pools) {
        const { base, count, free, end } = this.p.resources, used = Array.from({ length: count }, (_, i) => this.resource(i)).sort((a, b) => a.offset - b.offset), out = [];
        let at = base + count * 8;
        for (const r of [...used, { offset: end - this.reserve, size: 0 }]) { if (at < free && r.offset > free) at = free; if (r.offset - at >= 256) out.push([at, r.offset]); at = Math.max(at, r.offset + r.size, r.offset === base + count * 8 ? r.offset + this.p.soundSizes[0] : 0); } // room behind the table stays reserved
        for (const [a, b] of out) if (this.bytes.subarray(a, b).some((v) => v)) fail('Free area is not empty');
        this._pools = out;
      }
      return this._pools;
    }
    release(from, to) {
      this.bytes.fill(0, from, to);
      const l = [...this.pools(), [from, to]].sort((a, b) => a[0] - b[0]), out = [];
      for (const r of l) { const q = out[out.length - 1]; if (q && r[0] - q[1] < 16) q[1] = Math.max(q[1], r[1]); else out.push([...r]); }
      this._pools = out;
    }
    /** Clears the place of a resource and gives back what is no longer needed. */
    shrink(r, size) { this.pools(); this.bytes.fill(0, r.offset, r.offset + r.size); if (r.size - size >= 256) this.release(r.offset + size, r.offset + r.size); }
    /** Several numbers can point to the same image. */
    shared(i) { const o = this.resource(i).offset; return Array.from({ length: this.p.resources.count }, (_, k) => k).some((k) => k !== i && this.resource(k).offset === o); }
    leave(i) { const r = this.resource(i); this.pools(); if (!this.shared(i)) this.release(r.offset, r.offset + r.size); }
    /** Smallest area that is large enough */
    alloc(size, min = 0) {
      const fit = this.pools().filter((q) => q[0] >= min).map((q) => [q, ((q[0] + 15) & ~15) + size]).filter(([q, e]) => e <= q[1]).sort((a, b) => (a[0][1] - a[0][0]) - (b[0][1] - b[0][0]))[0];
      if (!fit) { const e = new Error('No space left in the camera memory'); e.code = 'FULL'; throw e; }
      const at = fit[1] - size; fit[0][0] = fit[1]; return at;
    }

    // --- coloring pages
    /** hint: the single page is only shown if there are no files on the SD card */
    setColoring(pages, shuffle, hint = false) {
      const f = this.p.coloringCode, k = this.p.coloring, { base, count } = this.p.resources, ids = [];
      if (!pages.length || pages.length > f.maxPages) fail(`Coloring pages: 1 to ${f.maxPages} are possible`);
      if (hint && pages.length !== 1) fail('Coloring pages: the hint is one page');
      pages = pages.map((p) => p.slice()); // may point to images that are released below
      if (this.u32(f.base) !== f.first) fail('Coloring pages: unexpected code');
      const gone = [...this.p.gameImages, ...Array.from({ length: k.count }, (_, i) => k.first + i)].map((i) => this.resource(i));
      // The table may only grow over the first resource, so that one moves away.
      const r0 = this.resource(0), sound = this.resourceBytes(0), table = base + count * 8;
      if (r0.offset !== table) fail('Unexpected resource table');
      for (const r of gone) this.release(r.offset, r.offset + r.size);
      this.bytes.fill(0, r0.offset, r0.offset + r0.size);
      const to = this.alloc(sound.length); this.bytes.set(sound, to); this.setEntry(0, to, sound.length);
      pages.forEach((jpeg, i) => {
        const info = K.jpegInfo(jpeg);
        if (!info || !info.baseline || info.width !== k.width || info.height !== k.height) fail(`Coloring page ${i + 1}: wrong image format`);
        const id = i < k.count ? k.first + i : count + i - k.count, at = this.alloc(jpeg.length);
        this.bytes.set(jpeg, at); this.setEntry(id, at, jpeg.length); ids.push(id);
      });
      // unused old numbers and game screens show the first page instead of garbage
      const one = this.resource(ids[0]);
      for (let i = ids.length; i < k.count; i++) this.setEntry(k.first + i, one.offset, one.size);
      for (const i of this.p.gameImages) this.setEntry(i, one.offset, one.size);
      f.patch.forEach((w, i) => this.set32(f.base + i * 4, w));
      for (const [o, before, after] of f.hooks) this.patch32(o, before, after);
      const c = f.config; this.set32(c, ids.length); this.set32(c + 4, shuffle ? 1 : 0); this.set32(c + 8, 1); this.set32(c + 12, 0);
      this.set32(c + 28, hint ? 1 : 0);
      [...`${f.folder}\0\0*.*`].forEach((ch, i) => { this.bytes[c + 16 + i] = ch.charCodeAt(0); });
      [7, 11, 13, 17, 19, 23, 29, 31].forEach((v, i) => { this.bytes[c + 32 + i] = v; });
      ids.forEach((id, i) => this.set32(c + 40 + i * 4, id));
      return ids;
    }

    // --- font
    setFont(font) {
      const list = Object.entries(font), size = list.reduce((n, [, [, d]]) => n + ((K.fromBase64(d).length + 3) & ~3), 0);
      const res = this.resource(this.p.res.glyphs).offset; let at = this.alloc(size, res); // glyphs are addressed relative to their table, forward only
      for (const [i, [width, data]] of list) {
        const d = K.fromBase64(data), e = res + 8 + i * 8;
        if (d.length !== ((width + 7) >> 3) * 24) fail('Font: bad glyph');
        this.bytes.set(d, at); this.set16(e, width); this.set32(e + 4, at - res); at += (d.length + 3) & ~3;
      }
      for (let l = 0; l < this.p.languages.length; l++) for (let id = 0; id < this.p.stringCount; id++) this.set16(this.stringEntry(l, id).entry, this.codes(l, id).reduce((w, c) => w + this.glyph(c & 0x3fff).width, 0));
    }
    /** The camera repeats the menu music all the time; without it the key clicks are audible in the menu. */
    stopMenuMusic() { for (const [o, w] of this.p.menuMusic) this.patch32(o, w, 0x15000000); }
    soundFormat(i) { return K.wavInfo(this.resourceBytes(i)); }
    /** samples: numbers from -1 to 1 at the rate of the original sound; longer sounds are cut */
    setSound(i, samples) {
      const r = this.resource(i), f = this.soundFormat(i), n = Math.min(samples.length, (this.p.soundSizes[i] - 44) >> 1), size = 44 + n * 2;
      if (!f) fail(`Sound ${i}: unknown format`);
      if (!n) fail(`Sound ${i}: empty`);
      let to = r.offset;
      if (size > r.size && !(i === 0 && r.offset === this.p.resources.base + this.p.resources.count * 8)) { this.leave(i); to = this.alloc(size); } else if (i === 0) this.bytes.fill(0, r.offset, r.offset + r.size); else this.shrink(r, size);
      this.bytes.set(K.wav(samples.slice(0, n), f.rate), to); this.setEntry(i, to, size);
    }

    /** Question after a photo when automatic printing is on, with its own settings entry. */
    /** Message table of a window: [message, handler, file offset of the entry] */
    messages(window, end) {
      const list = [];
      for (let o = this.u32(window) - this.p.versionWindow.runDelta; this.u32(o) !== end; o += 8) { if (list.length > 34) fail('Buttons: end of the list not found'); list.push([this.u32(o), this.u32(o + 4), o]); }
      return list;
    }
    /** Photo mode: automatic printing is only switched when the printer button is held, a short press does nothing. */
    printHold() {
      const h = this.p.printHold, list = this.messages(h.window, h.end), row = list.find(([k]) => k === h.short);
      if (!row || row[1] !== h.handler + this.p.versionWindow.runDelta || list.some(([k]) => k === h.long)) fail('Printer button: unexpected code');
      this.set32(row[2], h.long);
    }
    /** No message when automatic printing is switched on, and "Printing, please wait" without the title "Prompt". */
    plainPrintMessages() {
      const m = this.p.printMessages;
      this.patch32(m.popup, (0x04000000 | (((m.popupCall - m.popup) >> 2) & 0x3ffffff)) >>> 0, 0x15000000);
      for (const o of m.titles) this.patch32(o, addi(4, 0, 1), addi(4, 0, 0));
      for (const [layout, title, text] of m.windows) {
        const find = (id) => { for (let o = layout + m.entry, n = 0; this.u32(o) && n < 60; o += m.entry, n++) if (this.u16(o + 4) === id) return o; return fail('Print message: element not found'); };
        const o = find(text); if (this.u16(find(title) + 10) !== 15 || this.u16(o + 10) !== m.y) fail('Print message: unexpected layout');
        this.set16(o + 10, m.centered); // the text moves to the middle of the box
      }
    }
    /** Holding the back button switches between the photo mode and "My pictures". A short press still leads to the main menu. */
    quickView() {
      const q = this.p.quickView, d = this.p.versionWindow.runDelta, row = (win) => this.messages(win, q.end).find(([k]) => k === q.key), photo = row(q.photoWindow), view = row(q.viewWindow);
      if (this.u32(q.base) !== q.first || photo?.[1] !== q.photoExit + d || view?.[1] !== q.viewExit + d) fail('Quick view: unexpected code');
      q.patch.forEach((w, i) => this.set32(q.base + i * 4, w));
      this.set32(photo[2] + 4, q.photo + d); this.set32(view[2] + 4, q.view + d);
    }
    /** "My pictures": the shutter button leads to the photo mode, like in the main menu */
    photoKey() {
      const q = this.p.photoKey, d = this.p.versionWindow.runDelta, rows = this.messages(q.window, q.end);
      if (this.u32(q.base) !== q.first || rows.length !== q.rows || rows.some(([k]) => k === q.key)) fail('Shutter button: unexpected code');
      q.patch.forEach((w, i) => this.set32(q.base + i * 4, w));
      [...rows.map(([k, handler]) => [k, handler]), [q.key, q.base + d], [q.end, 0]].flat().forEach((w, i) => this.set32(q.table + i * 4, w));
      this.set32(q.window, q.table + d);
    }
    /** Torch: two pictures (light off, light on) and the task that shows them. Comes after the coloring pages, they give away the old places of these pictures. */
    setTorch(pictures) {
      const q = this.p.torch; if (pictures?.length !== 2) fail('Torch: two pictures are needed');
      if (this.u32(q.base) !== q.first) fail('Torch: unexpected code');
      const list = pictures.map((jpeg, i) => {
        const n = K.jpegInfo(jpeg); if (!n || !n.baseline || n.width !== 320 || n.height !== 240 || n.sampling !== '22,11,11') fail('Torch: wrong image format');
        this.leave([q.off, q.on][i]); this.setEntry([q.off, q.on][i], 0, 0); return jpeg;
      });
      list.forEach((jpeg, i) => { const to = this.alloc(jpeg.length); this.bytes.set(jpeg, to); this.setEntry([q.off, q.on][i], to, jpeg.length); });
      const jal = (to) => (0x04000000 | (((to - q.hook) >> 2) & 0x3ffffff)) >>> 0; this.patch32(q.hook, jal(q.register), jal(q.base));
      q.patch.forEach((w, i) => this.set32(q.base + i * 4, w));
    }
    pagesStartCode() {
      const q = this.p.pagesStart; if (this.u32(q.base) === q.patch[0]) return;
      if (this.u32(q.base) !== q.first) fail('Settings pages: unexpected code');
      q.patch.forEach((w, i) => this.set32(q.base + i * 4, w));
    }
    /** Settings list: left and right turn the page. The table of the keys gets two more rows, so it moves. */
    settingsPages() {
      const q = this.p.pagesStart, d = this.p.versionWindow.runDelta, rows = this.messages(q.window, q.end);
      if (rows.length !== q.rows || rows.some(([k]) => Object.values(q.keys).includes(k))) fail('Settings pages: unexpected buttons');
      this.pagesStartCode();
      [...rows.map(([k, handler]) => [k, handler]), [q.keys.left, q.left + d], [q.keys.right, q.right + d], [q.end, 0]].flat().forEach((w, i) => this.set32(q.table + i * 4, w));
      this.set32(q.window, q.table + d);
    }
    /** Shows the start picture for some more seconds */
    setStartWait(seconds) {
      const q = this.p.startWait;
      if (!(seconds > 0 && seconds <= q.max)) fail('Start picture: invalid time');
      q.patch.forEach((w, i) => this.patch32(q.base + i * 4, q.before[i], i === q.time ? (w | Math.round(seconds * 1000)) >>> 0 : w));
      q.closePatch.forEach((w, i) => this.patch32(q.close + i * 4, q.closeBefore[i], w));
    }
    /** After switching on and the start picture, the photo mode opens instead of the main menu. */
    startInPhotoMode() {
      const q = this.p.pagesStart, [at, before] = q.startTask;
      this.pagesStartCode(); this.patch32(at, before, (0x04000000 | (((q.start - at) >> 2) & 0x3ffffff)) >>> 0);
    }
    askPrint() {
      const a = this.p.askPrint, s = this.p.settings;
      if (this.u32(a.base) !== a.first || this.settingsTable() !== s.table || this.u32(s.count) !== s.total) fail('Print question: unexpected code');
      const old = this.bytes.slice(s.table, s.table + s.total * s.entrySize);
      a.patch.forEach((w, i) => this.set32(a.base + i * 4, w));
      for (const [o, before, after] of a.hooks) this.patch32(o, before, after);
      this.bytes.set(old, a.items);
      [this.p.defaults.askPrint.key, 0, 0x81000000 + a.string, 2, a.options].forEach((w, i) => this.set32(a.items + old.length + i * 4, w));
      this.set32(s.pointer, a.items - s.dataDelta); this.set32(s.count, s.total + 1);
      a.texts.forEach((list, l) => {
        if (list) { for (const [id, t] of Object.entries(list)) this.setText(l, +id, t); return; }
        const print = this.codes(l, a.printMode).slice(0, 2); this.setCodes(l, 0x3c, [...print, this.p.charset['?']]); this.setCodes(l, a.string, [...print, this.p.charset['?']]);
      });
    }

    setBlink(ms) {
      const b = this.p.blink;
      if (!(ms >= 200 && ms <= 10000)) fail('Blink: invalid time');
      this.patch32(b.offset, addi(3, 0, b.original), addi(3, 0, ms));
    }

    /** Main menu: always shows the image of the selected entry, no blinking */
    steadyMenu() { const m = this.p.steadyMenu; this.patch32(m.offset, (0x10000000 | ((m.target - m.offset) >> 2)) >>> 0, 0x15000000); }

    /** Speed of the charging bar: 2 = calm, 4 = original */
    setChargeStep(px) {
      const c = this.p.chargeStep;
      if (![2, 4, 6, 8].includes(px)) fail('Charging bar: invalid step');
      this.patch32(c.offset, addi(2, 0, c.original), addi(2, 0, px));
    }

    icon(i) {
      const o = this.resource(this.p.res.icons).offset + i * 12, b = this.resource(this.p.res.icons).offset;
      if (!(i >= 0 && i < this.p.icons.count)) fail(`Unknown icon ${i}`);
      return { width: this.u32(o), height: this.u32(o + 4), offset: b + this.u32(o + 8) };
    }
    setIcon(i, pixels) {
      const size = this.p.icons.sizes[i]; let c = this.icon(i);
      if (size && size[0] !== c.width) { // a smaller symbol in the place of an unused one
        const o = this.resource(this.p.res.icons).offset + i * 12; if (size[0] * size[1] > c.width * c.height) fail(`Icon ${i}: no space`);
        this.set32(o, size[0]); this.set32(o + 4, size[1]); c = this.icon(i);
      }
      if (pixels.length !== c.width * c.height) fail(`Icon ${i}: wrong size`);
      this.bytes.set(pixels, c.offset);
    }

    /** Shortens the layout of a window to some elements. The program ignores elements that are missing. */
    keepElements(f) {
      const at = (k) => f.descriptor + k * f.entry, id = (k) => this.u16(at(k) + 4);
      const all = Array.from({ length: f.entries }, (_, k) => this.bytes.slice(at(k), at(k) + f.entry));
      const list = all.filter((_, k) => k === 0 || f.keep.includes(id(k)) || (this.showApps && id(k) === 0));
      if (list.length !== f.keep.length + 1 + (this.showApps ? 1 : 0)) fail('Layout: unexpected elements');
      const last = this.bytes.slice(at(f.entries), at(f.entries) + f.entry);
      if (new DataView(last.buffer).getUint32(0, true) !== 0) fail('Layout: end of list not found');
      [...list, last].forEach((e, k) => this.bytes.set(e, at(k)));
      return list;
    }
    /** "My pictures" only shows the counter, the battery and what belongs to videos and printing. */
    simplePictures() {
      const f = this.p.pictures, list = this.keepElements(f), k = list.findIndex((e) => e[4] === f.play.id && !e[5]), play = list.splice(k, 1)[0];
      [...list, play].forEach((e, i) => this.bytes.set(e, f.descriptor + i * f.entry)); this.placeElement(f.descriptor + list.length * f.entry, { icon: f.play.icon });
    }
    /** Symbol of the app at the top left of every window, after the simple views */
    appSymbols() {
      const a = this.p.apps, find = (o, id) => { for (let k = 1; this.u32(o + k * a.entry); k++) if (this.u16(o + k * a.entry + 4) === id) return o + k * a.entry; return fail('Layout: symbol not found'); };
      for (const [k, o] of Object.entries(a.windows)) this.placeElement(find(o, 0), { ...a.place, icon: a.icons[k] });
      const c = a.coloring, at = find(c.descriptor, c.unused), from = find(a.windows.photo, 0);
      this.bytes.copyWithin(at, from, from + a.entry); this.placeElement(at, { ...a.place, icon: a.icons.coloring });
      const m = a.maze, w = this.p.maze && this.p.maze.levels + this.p.maze.window, flash = 0x6000000;
      if (!w || this.u32(w) !== flash + c.descriptor) return; // no mazes in the menu
      if (this.u32(m.descriptor) !== m.first) fail('Maze: unexpected code');
      this.bytes.copyWithin(m.descriptor, c.descriptor, c.descriptor + m.entries * a.entry); this.set32(w, flash + m.descriptor); this.placeElement(find(m.descriptor, 0), { icon: a.icons.maze });
    }
    // --- video, music, picture frames
    /** place: { id: { x, y, w, h, icon, align (1 left, 2 centre, 4 right), back, color (palette index) } } */
    placeElement(at, c) {
      for (const [k, o] of [['x', 8], ['y', 10], ['w', 12], ['h', 14]]) if (c[k] !== undefined) this.set16(at + o, c[k]);
      if (c.icon !== undefined) this.set32(at + 20, (0x80000000 | c.icon) >>> 0);
      if (c.text !== undefined) this.set32(at + 28, c.text);
      if (c.align !== undefined) this.set16(at + 32, c.align * 0x101);
      if (c.back !== undefined) this.set16(at + 26, c.back * 0x101);
      if (c.color !== undefined) this.set16(at + 36, c.color * 0x101);
    }
    placeElements(f, list, place) { for (let k = 1; k < list.length; k++) { const at = f.descriptor + k * f.entry, i = this.u16(at + 4), c = place[i]; if (c) this.placeElement(at, c); if (this.showApps && f.shift[i]) this.set16(at + 8, f.shift[i]); } }
    /** Points a message of a window to another handler */
    handler(window, end, key, from, to) {
      const d = this.p.versionWindow.runDelta, row = this.messages(window, end).find(([k]) => k === key);
      if (!row || row[1] !== from + d) fail('Buttons: unexpected code');
      this.set32(row[2] + 4, to + d);
    }
    modeCode() {
      const m = this.p.modes; if (this._modes) return m; this._modes = true;
      if (this.u32(m.base) !== m.first) fail('Modes: unexpected code');
      m.patch.forEach((w, i) => this.set32(m.base + i * 4, w)); return m;
    }
    /** Fewer symbols. expert: slow motion, time lapse and effects stay available and are shown in a bar */
    simpleVideo(expert) {
      const v = this.p.video, m = this.p.modes, list = this.keepElements(v), end = v.descriptor + list.length * v.entry;
      if (!expert) { this.placeElements(v, list, v.place); for (const [key, from] of Object.entries(v.keys)) this.handler(v.window, m.end, +key, from, m.none); return; }
      this.modeCode();
      const last = this.bytes.slice(end, end + v.entry), source = (id) => { for (let k = 1; k < list.length; k++) if (this.u16(v.descriptor + k * v.entry + 4) === id) return this.bytes.slice(v.descriptor + k * v.entry, v.descriptor + (k + 1) * v.entry); };
      v.bar.forEach(([from, id, c], i) => { const at = end + i * v.entry; this.bytes.set(source(from), at); this.set16(at + 4, id); this.placeElement(at, c); });
      this.bytes.set(last, end + v.bar.length * v.entry);
      this.placeElements(v, list, v.expertPlace);
      this.handler(v.window, m.end, v.open[0], v.open[1], m.open);
      [m.down, m.left, m.right].forEach((to, i) => { const [key, from] = Object.entries(v.keys)[i]; this.handler(v.window, m.end, +key, from, to); });
      v.names.forEach((names, lang) => v.effects.forEach((id, i) => { if (names) this.setText(lang, id, `${names[i]} `); else { const code = this.p.charset[String(i + 1)]; this.setCodes(lang, id, [code]); } }));
    }
    /** Large title and button, needs its own background image */
    simpleMusic() {
      const u = this.p.music, m = this.modeCode(), list = this.keepElements(u), [hook, word] = u.hook;
      this.placeElements(u, list, u.place);
      this.patch32(hook, word, (0x04000000 | (((m.title - hook) >> 2) & 0x3ffffff)) >>> 0);
    }
    /** List of songs in the look of the music display, after simpleMusic */
    songList() {
      const s = this.p.songs, u = this.p.music, d = this.p.versionWindow.runDelta;
      if (this.u32(s.base) !== s.first) fail('Songs: unexpected code');
      if (s.descriptor < u.descriptor + (u.keep.length + 2 + (this.showApps ? 1 : 0)) * u.entry || s.descriptor + (s.elements.length + 1) * s.entry > s.end) fail('Songs: no space for the layout');
      const from = { old: s.old, music: u.descriptor + (this.showApps ? u.entry : 0) }, made = s.elements.map(([k, i]) => this.bytes.slice(from[k] + i * s.entry, from[k] + (i + 1) * s.entry)), last = this.bytes.slice(s.old + 4 * s.entry, s.old + 5 * s.entry);
      if (new DataView(last.buffer).getUint32(0, true) !== 0) fail('Songs: unexpected layout');
      [...made, last].forEach((e, i) => this.bytes.set(e, s.descriptor + i * s.entry));
      s.elements.forEach(([, , id, c], i) => { const at = s.descriptor + i * s.entry; this.set16(at + 4, id); this.placeElement(at, c); });
      this.patch32(...s.pointer, 0x6000000 + s.descriptor);
      s.patch.forEach((w, i) => this.set32(s.base + i * 4, w));
      for (const p of [s.height, ...s.colors]) this.patch32(...p);
      const [at, word] = s.textHook; this.patch32(at, word, ((word & 0xffff0000) | ((s.text + d) & 0xffff)) >>> 0);
      const [hook, before] = s.rowsHook; this.patch32(hook, before, (0x04000000 | (((s.rows - hook) >> 2) & 0x3ffffff)) >>> 0);
      s.names.forEach((t, lang) => { if (t) { this.setText(lang, s.title, t[0]); this.setText(lang, s.hint, t[1]); } else this.setCodes(lang, s.hint, [...'OK'].map((c) => this.p.charset[c])); });
    }
    /** jpegs: 320x240, black is transparent. They replace the colour filters in the list. Button "down" of the simple photo mode shows the next one. */
    setFrames(jpegs) {
      const f = this.p.frames, d = this.p.versionWindow.runDelta, m = this.modeCode();
      if (!(jpegs.length >= 1 && jpegs.length <= f.max)) fail(`Picture frames: 1 to ${f.max} are possible`);
      jpegs.forEach((j, i) => { const x = K.jpegInfo(j); if (!x || !x.baseline || x.width !== f.width || x.height !== f.height || x.sampling !== '22,11,11') fail(`Picture frame ${i + 1}: wrong image format`); });
      const ids = Array.from({ length: f.max }, (_, i) => this.u32(f.list + (f.filters + i) * 4)), copy = jpegs.map((j) => j.slice());
      for (const id of ids) { this.leave(id); const spare = this.resource(this.p.res.noFrame); this.setEntry(id, spare.offset, spare.size); }
      copy.forEach((j, i) => { const at = this.alloc(j.length); this.bytes.set(j, at); this.setEntry(ids[i], at, j.length); this.set32(f.list + i * 4, ids[i]); });
      this.patch32(f.count[0], f.count[1], (f.count[1] & 0xffff0000 | copy.length) >>> 0);
      const row = this.messages(f.window, m.end).find(([k]) => k === 0x15); if (!row) fail('Picture frames: unexpected code');
      this.set32(row[2] + 4, m.frame + d);
    }
    /** Holding up or down no longer opens frames and colour effects */
    lockPhotoEffects() { const f = this.p.frames, m = this.p.modes; for (const [key, from] of Object.entries(f.held)) this.handler(f.window, m.end, +key, from, m.none); }
    // --- photo mode
    simplePhotoMode() {
      const f = this.p.photo;
      f.first.forEach((w, i) => { if (this.u32(f.code + i * 4) !== w) fail('Photo mode: unexpected code'); });
      f.patch.forEach((w, i) => this.set32(f.code + i * 4, w));
      const list = this.keepElements(f), at = (k) => f.descriptor + k * f.entry, id = (k) => this.u16(at(k) + 4);
      for (let k = 1; k < list.length; k++) { const x = (this.showApps ? f.shift : f.moveX)[id(k)]; if (x !== undefined) this.set16(at(k) + 8, x); const w = f.width[id(k)]; if (w) this.set16(at(k) + 12, w); }
    }
    lightSettings() {
      const s = this.p.settingsLook, x = this.p.extraColors;
      this.patch32(s.highlightFont, addi(6, 0, 253), addi(6, 0, 252));
      this.patch32(s.highlightFill, addi(7, 0, 240), addi(7, 0, x.accent));
      this.patch32(s.text, addi(6, 0, 252), addi(6, 0, x.ink));
    }

    // --- font and texts
    glyph(i) {
      const o = this.resource(this.p.res.glyphs).offset;
      return { width: this.u16(o + 8 + i * 8), height: this.u16(o + 10 + i * 8), offset: o + this.u32(o + 12 + i * 8) };
    }
    langBase(lang) {
      const o = this.resource(this.p.res.strings).offset;
      return o + this.u32(o + 8 * (lang + 1) + 4);
    }
    stringEntry(lang, id) {
      const b = this.langBase(lang), e = b + 8 * (id + 1);
      return { entry: e, width: this.u16(e), height: this.u16(e + 2), count: this.u16(e + 4), offset: b + this.u16(e + 6) };
    }
    codes(lang, id) {
      const s = this.stringEntry(lang, id);
      return Array.from({ length: s.count }, (_, i) => this.u16(s.offset + i * 2));
    }
    text(lang, id) {
      this._chars = this._chars || new Map(Object.entries(this.p.charset).map(([c, i]) => [i, c]));
      return this.codes(lang, id).map((c) => this._chars.get(c) ?? '\ufffd').join('');
    }
    setText(lang, id, text) {
      const chars = [...text];
      if (!chars.length) fail(`Text ${hex(id)}: empty`);
      const bad = chars.find((c) => !(c in this.p.charset));
      if (bad) fail(`Text "${text}": character "${bad}" is not in the camera font`);
      this.setCodes(lang, id, chars.map((c) => this.p.charset[c]), text);
    }
    setCodes(lang, id, codes, text = '') {
      const s = this.stringEntry(lang, id);
      if (codes.length > s.count) fail(`Text "${text}": ${codes.length} characters, only ${s.count} possible`);
      codes.forEach((c, i) => this.set16(s.offset + i * 2, c));
      this.set16(s.entry, codes.reduce((w, c) => w + this.glyph(c).width, 0));
      this.set16(s.entry + 4, codes.length);
    }
    fixUmlauts() {
      for (const i of this.p.umlautGlyphs) {
        const g = this.glyph(i);
        for (const y of [5, 6]) {
          const o = g.offset + y * 2;
          if (this.u16(o) !== 0x001e) fail(`Unexpected glyph ${i}`);
          this.bytes[o] = 0x33;
        }
      }
    }

    // --- palette, defaults
    color(index) {
      const v = this.u32(this.resource(this.p.res.palette).offset + index * 4);
      return [(v >> 11) & 31, (v >> 5) & 63, v & 31].map((x, i) => Math.round(x * 255 / (i === 1 ? 63 : 31)));
    }
    setColor(index, rgb) { this.set32(this.resource(this.p.res.palette).offset + index * 4, K.rgbTo565(...rgb)); }
    getDefault(name) { return this.u32(this.p.config.stored + this.p.defaults[name].key * 4) & 0xffffff; }
    /** Changes the stored settings and the factory reset table. */
    setDefault(name, value) {
      const d = this.p.defaults[name], c = this.p.config;
      if (!d) fail(`Unknown setting ${name}`);
      if (!d.options.includes(value)) fail(`Invalid value for ${name}`);
      const sum = () => { let s = 0; for (let i = 0; i < c.words - 1; i++) s = (s + this.u32(c.stored + i * 4)) >>> 0; return s || 0xaa55aa55; };
      const last = c.stored + (c.words - 1) * 4;
      if (this.u32(last) !== sum()) fail('Stored settings: wrong checksum');
      let o = -1; for (let i = 0; i < c.factoryCount; i++) if (this.u32(c.factory + i * 8) === d.key) o = c.factory + i * 8;
      if (o < 0) fail(`Setting ${name} not found`);
      this.set32(o + 4, 0x81000000 + value);
      this.set32(c.stored + d.key * 4, 0x81000000 + value);
      this.set32(last, sum());
    }

    // --- version shown in the settings: own text in the first line, original version in the second
    versionLines() {
      const v = this.p.versionWindow, copy = v.copy + v.runDelta, own = this.u32(v.window) === copy;
      const str = (o) => { let t = ''; for (; this.bytes[o]; o++) t += String.fromCharCode(this.bytes[o]); return t; };
      return [...(own ? [str(this.u32(v.copy + v.text * 40 + 28) - v.runDelta)] : []), str(this.p.versionString.offset)];
    }
    setVersion(text) {
      const v = this.p.versionWindow, size = 40, at = (i) => v.copy + i * size;
      if (!/^[\x20-\x7e]+$/.test(text) || text.length > v.maxLength) fail(`Version: 1 to ${v.maxLength} plain characters`);
      if (this.u32(v.window) !== v.fields + 0x6000000) fail('Version: unexpected window');
      const old = this.bytes.slice(v.fields, v.fields + v.count * size), field = (i) => old.subarray(i * size, (i + 1) * size), t = v.text;
      for (let i = 0; i <= t; i++) this.bytes.set(field(i), at(i));
      this.bytes.set(field(t), at(t + 1)); this.bytes.set(field(t + 1), at(t + 2)); // second text, end of the list
      const line = (i, id, y) => { this.set32(at(i) + 4, id); this.set32(at(i) + 8, (y << 16) | 2); this.set32(at(i) + 12, (28 << 16) | 200); };
      line(t, 1, 30); line(t + 1, 2, 66);
      const s = at(v.count + 1); this.bytes.fill(0, s, s + v.maxLength + 1); [...text].forEach((c, i) => { this.bytes[s + i] = c.charCodeAt(0); });
      this.set32(at(t) + 28, s + v.runDelta); // the second line keeps showing the original version
      this.set32(v.window, v.copy + v.runDelta);
    }

    // --- settings list
    settingsTable() { return this.u32(this.p.settings.pointer) + this.p.settings.dataDelta; }
    settingsKeys() { const s = this.p.settings; return this.settingsTable() === s.table ? s.keys : [...s.keys, 'askPrint']; }
    settingsItems() {
      const s = this.p.settings, table = this.settingsTable();
      return Array.from({ length: this.u32(s.count) }, (_, i) => {
        const o = table + i * s.entrySize;
        return { config: this.u32(o), string: this.u32(o + 8) & 0xffffff, options: this.u32(o + 12) };
      });
    }
    /** Hidden entries stay in the table behind the visible ones. */
    setSettings(keys) {
      const s = this.p.settings;
      if (new Set(keys).size !== keys.length) fail('Settings: duplicate entry');
      const names = this.settingsKeys(), table = this.settingsTable(), total = names.length, order = keys.map((k) => names.indexOf(k));
      if (order.includes(-1)) fail('Settings: unknown entry');
      for (const r of s.required) if (!keys.includes(r)) fail(`Settings: "${r}" must stay visible`);
      if (this.u32(s.count) !== total) fail('Settings: unexpected list');
      const old = this.bytes.slice(table, table + total * s.entrySize);
      const all = [...order, ...names.map((_, i) => i).filter((i) => !order.includes(i))];
      all.forEach((from, to) => this.bytes.set(old.subarray(from * s.entrySize, (from + 1) * s.entrySize), table + to * s.entrySize));
      this.set32(s.count, keys.length);
    }

    // --- maze puzzles, only useful with the entry in the main menu
    addMaze() {
      const m = this.p.maze; if (this.u32(m.base) !== m.first) fail('Maze: unexpected code');
      for (const [o, before, after] of m.hooks) this.patch32(o, before, after);
      m.patch.forEach((w, i) => this.set32(m.base + i * 4, w));
    }

    // --- main menu
    /** Main menu with rows of different length: up and down go to the entry in the other row. next: for every entry the one above or below.
        Both buttons use the original code of "down"; the list takes the place of the code of "up", which nothing calls any more. */
    menuRows(next) {
      const m = this.p.menuRows, d = this.p.versionWindow.runDelta, at = m.list + d;
      if (next.some((k) => !(k >= 0 && k < next.length))) fail('Main menu: invalid rows');
      const before = [0x84620000, sfi(LEU, 3, 2), 0x10000003, addi(3, 3, -3), 0x00000002, addi(3, 3, 3)];
      const after = [0x84620000, (0x18800000 | at >>> 16) >>> 0, (0xa8840000 | at & 0xffff) >>> 0, 0xe0841800, 0x8c640000, 0x15000000];
      before.forEach((w, i) => this.patch32(m.step + i * 4, w, after[i]));
      this.patch32(m.list, 0xd7e14ffc, 0); this.patch32(m.list + 4, 0xd7e10ff4, 0); next.forEach((k, i) => { this.bytes[m.list + i] = k; });
      this.patch32(m.up + 4, m.list + d, m.down + d);
    }
    setMainMenu(keys) {
      const m = this.p.mainMenu, n = keys.length, grid = GRID[n];
      if (!grid) fail(`Main menu: ${n} entries are not supported`);
      if (new Set(keys).size !== n) fail('Main menu: duplicate entry');
      if (!keys.includes('settings')) fail('Main menu: "settings" is required');
      const items = K.menuEntries(this.p, keys); if (keys.includes('maze')) this.addMaze();
      m.tasks.filter((t) => !t.added).forEach((t, i) => { if (this.u32(m.table + i * 8) !== t.res || this.u32(m.table + i * 8 + 4) !== t.task) fail('Main menu: unexpected table'); });
      for (let i = 0; i < 6; i++) { const t = items[i] || items[0]; this.set32(m.table + i * 8, t.res); this.set32(m.table + i * 8 + 4, t.task); }
      const c = m.code;
      this.patch32(c.rightLimit, sfi(GTU, 3, 5), sfi(GTU, 3, n - 1));
      this.patch32(c.leftWrap, addi(3, 0, 5), addi(3, 0, n - 1));
      this.patch32(c.findCount, sfi(NE, 4, 6), sfi(NE, 4, n));
      if (grid.rows) this.menuRows(grid.rows);
      else for (const o of c.upDown) {
        this.patch32(o, sfi(LEU, 3, 2), sfi(LEU, 3, grid.limit));
        this.patch32(o + 8, addi(3, 3, -3), addi(3, 3, -grid.step));
        this.patch32(o + 16, addi(3, 3, 3), addi(3, 3, grid.step));
      }
      // Labels are part of the images now: always take the "hide labels" branch.
      const [a, b, d] = c.label;
      this.patch32(a, ori(14, 4, 0), addi(14, 0, 0));
      this.patch32(b, ((0x04 << 26) | jump(b, c.labelHide)) >>> 0, addi(4, 0, 0));
      this.patch32(d, addi(4, 0, 0), jump(d, c.labelHide));
      return items;
    }
  }
  K.Firmware = Firmware;

  // --- WAV files (PCM, mono, 16 bit)
  K.wavInfo = (b) => {
    const v = new DataView(b.buffer, b.byteOffset, b.length);
    if (b.length < 46 || v.getUint32(0) !== 0x52494646 || v.getUint32(8) !== 0x57415645 || v.getUint32(36) !== 0x64617461) return null;
    if (v.getUint16(20, true) !== 1 || v.getUint16(22, true) !== 1 || v.getUint16(34, true) !== 16) return null;
    return { rate: v.getUint32(24, true), samples: Math.min(v.getUint32(40, true), b.length - 44) >> 1 };
  };
  K.wav = (samples, rate) => {
    const b = new Uint8Array(44 + samples.length * 2), v = new DataView(b.buffer);
    v.setUint32(0, 0x52494646); v.setUint32(4, b.length - 8, true); v.setUint32(8, 0x57415645); v.setUint32(12, 0x666d7420); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    v.setUint32(36, 0x64617461); v.setUint32(40, samples.length * 2, true);
    samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true));
    return b;
  };

  // --- Files made with the builder can be opened again. They end (inside the free area) with
  // { project JSON, undo runs (u32 offset, u32 length, bytes), magic, u32 position, u32 JSON length, u32 undo length }.
  // The undo runs bring back everything except images and sounds; the result must have a known checksum.
  const TAIL = 20;
  const undoAreas = (p) => { let at = 0; const out = []; for (const [a, b] of [...p.custom.masked, [p.size, p.size]]) { if (a > at) out.push([at, a]); at = b; } return out; };
  const undoRuns = (from, to, p) => {
    const parts = [];
    for (const [a, b] of undoAreas(p)) {
      for (let i = a; i < b; i++) {
        if (from[i] === to[i]) continue;
        let e = i + 1; for (let j = e; j < b && j < e + 8; j++) if (from[j] !== to[j]) e = j + 1;
        const r = new Uint8Array(8 + e - i), v = new DataView(r.buffer); v.setUint32(0, i, true); v.setUint32(4, e - i, true); r.set(from.subarray(i, e), 8); parts.push(r); i = e;
      }
    }
    const out = new Uint8Array(parts.reduce((n, r) => n + r.length, 0)); let o = 0; for (const r of parts) { out.set(r, o); o += r.length; } return out;
  };
  const addProject = (fw, original, project) => {
    const p = fw.p, json = new TextEncoder().encode(JSON.stringify(project)), undo = undoRuns(original, fw.bytes, p), end = p.resources.end;
    const at = fw.alloc(json.length + undo.length);
    fw.bytes.set(json, at); fw.bytes.set(undo, at + json.length);
    [...p.custom.magic].forEach((c, i) => { fw.bytes[end - TAIL + i] = c.charCodeAt(0); });
    fw.set32(end - 12, at); fw.set32(end - 8, json.length); fw.set32(end - 4, undo.length);
  };
  /** Opens a file made with the builder: { base, profile, project, pages, images }. base can be used like an original file. */
  K.open = async (bytes) => {
    const p = K.profiles.find((x) => x.size === bytes.length), no = (code) => { const e = new Error('modified'); e.code = code; throw e; };
    if (!p) no('UNKNOWN');
    const fw = new Firmware(bytes, p), end = p.resources.end, { base, count } = p.resources;
    if (String.fromCharCode(...fw.bytes.subarray(end - TAIL, end - 12)) !== p.custom.magic) no('MODIFIED');
    const at = fw.u32(end - 12), nj = fw.u32(end - 8), nu = fw.u32(end - 4);
    if (!(at >= base && nj < 1e6 && nu < 1e6 && at + nj + nu <= end - TAIL)) no('MODIFIED');
    let project; try { project = JSON.parse(new TextDecoder().decode(fw.bytes.subarray(at, at + nj))); } catch { no('MODIFIED'); }
    const pages = [], cc = p.coloringCode, name = (o) => [cc.folder, ...cc.oldFolders].includes(String.fromCharCode(...fw.bytes.subarray(o + 16, o + 16 + cc.folder.length))), coloring = fw.u32(p.coloringCode.base) !== p.coloringCode.first;
    const inside = (i) => { const o = base + fw.u32(base + i * 8), s = fw.u32(base + i * 8 + 4); return o >= base + count * 8 && s > 0 && s < 1e6 && o + s <= end; };
    let hint = false;
    if (coloring) {
      const c = [cc.config, ...cc.oldConfig].find(name); if (!c) no('MODIFIED'); // the list moved in 1.11
      hint = c === cc.config && fw.u32(c + 28) === 1;
      const n = fw.u32(c); if (!(n >= 1 && n <= 150)) no('MODIFIED');
      for (let i = 0; i < n; i++) { const id = fw.u32(c + 40 + i * 4); if (!(id < count + 150) || !inside(id)) no('MODIFIED'); const o = base + fw.u32(base + id * 8); pages.push(fw.bytes.slice(o, o + fw.u32(base + id * 8 + 4))); }
    }
    for (let i = 0; i < count; i++) if (!inside(i)) no('MODIFIED');
    p.custom.fixed.forEach(([o, s], i) => { const r = fw.resource(count - p.custom.fixed.length + i); if (r.offset !== o || r.size !== s) no('MODIFIED'); });
    // undo
    const undo = fw.bytes.slice(at + nj, at + nj + nu), v = new DataView(undo.buffer), areas = undoAreas(p);
    for (let i = 0; i < nu;) {
      if (i + 8 > nu) no('MODIFIED');
      const o = v.getUint32(i, true), n = v.getUint32(i + 4, true);
      if (i + 8 + n > nu || !areas.some(([a, b]) => o >= a && o + n <= b)) no('MODIFIED');
      fw.bytes.set(undo.subarray(i + 8, i + 8 + n), o); i += 8 + n;
    }
    // resource 0 goes back behind the table
    const keep = Array.from({ length: count }, (_, i) => { const r = fw.resource(i); return { ...r, data: fw.bytes.slice(r.offset, r.offset + r.size) }; }), home = base + count * 8;
    if (keep[0].offset !== home) { keep[0].offset = home; if (home + keep[0].size > Math.min(...keep.slice(1).map((r) => r.offset))) no('MODIFIED'); }
    fw.bytes.fill(0, home, end); keep.forEach((r, i) => { fw.bytes.set(r.data, r.offset); fw.setEntry(i, r.offset, r.size); });
    const m = fw.bytes.slice(); for (const [a, b] of p.custom.masked) m.fill(0, a, b);
    if (await K.sha256(m) !== p.custom.sha256) no('MODIFIED');
    return { base: fw.bytes, profile: p, project, pages: hint ? [] : pages, coloring };
  };

  /** Uncompressed ZIP. files: [[name, Uint8Array]] */
  K.zip = (files) => {
    const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
    const parts = [], dir = []; let pos = 0;
    const rec = (sig, f) => { const a = []; for (const [n, v] of [[4, sig], ...f]) for (let i = 0; i < n; i++) a.push((v >>> (8 * i)) & 255); return a; };
    for (const [name, data] of files) {
      const n = new TextEncoder().encode(name), common = [[2, 20], [2, 0], [2, 0], [2, 0], [2, 0x5b99], [4, crc(data)], [4, data.length], [4, data.length], [2, n.length], [2, 0]];
      const head = Uint8Array.from([...rec(0x04034b50, common), ...n]);
      dir.push(...rec(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), ...n);
      parts.push(head, data); pos += head.length + data.length;
    }
    parts.push(Uint8Array.from([...dir, ...rec(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, dir.length], [4, pos], [2, 0]])]));
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
  };

  /** Menu entries with their images. An added entry uses the image of one that is not in the menu. */
  K.menuEntries = (p, keys) => {
    const { tasks } = p.mainMenu, free = tasks.filter((t) => !t.added && !keys.includes(t.key));
    return keys.map((k) => { const t = tasks.find((x) => x.key === k) || fail(`Main menu: unknown entry ${k}`); return t.added ? { ...t, res: (free.shift() || fail('Main menu: too many entries')).res } : t; });
  };

  /**
   * Builds a firmware. Without options the result is identical to the original.
   * options: { mainMenu, torch: [picture off, picture on] (needed for that menu entry), images: {id: Uint8Array}, settings, defaults, texts: {lang: {id: text}}, colors, icons: {id: palette indices},
   *            coloring: { pages: [Uint8Array], shuffle, hint }, font, blink, steadyMenu, simplePhotoMode, lightSettings,
   *            version (text), defaultVersion (only used if anything else changes), fixUmlauts, askPrint, quickView, settingsPages and photoKey (only used if anything else changes), startInPhotoMode, startWait (seconds), printHold, plainPrintMessages, simplePictures, appSymbols, simpleVideo: true or 'expert', simpleMusic, frames: [Uint8Array], lockPhotoEffects, sounds: {id: samples}, menuMusic: false, project (JSON, makes the file editable again), timestamp }
   */
  K.build = (original, profile, options = {}) => {
    const o = options, fw = new Firmware(original, profile, o.project ? TAIL + 12 : 0);
    if (o.mainMenu) fw.setMainMenu(o.mainMenu);
    if (o.font) fw.setFont(o.font); // first, it must be placed behind the glyph table
    for (const [id, jpeg] of Object.entries(o.images || {})) fw.replaceImage(+id, jpeg);
    if (o.coloring) fw.setColoring(o.coloring.pages, o.coloring.shuffle, o.coloring.hint);
    if (o.mainMenu?.includes('torch')) fw.setTorch(o.torch);
    if (o.askPrint) fw.askPrint();
    if (o.quickView) fw.quickView();
    if (o.startInPhotoMode) fw.startInPhotoMode();
    if (o.printHold) fw.printHold();
    if (o.plainPrintMessages) fw.plainPrintMessages();
    if (o.menuMusic === false) fw.stopMenuMusic();
    for (const [id, samples] of Object.entries(o.sounds || {})) fw.setSound(+id, samples);
    if (o.settings) fw.setSettings(o.settings);
    for (const [name, value] of Object.entries(o.defaults || {})) fw.setDefault(name, value);
    for (const [name, rgb] of Object.entries(o.colors || {})) fw.setColor(profile.colors[name] ?? profile.extraColors[name] ?? fail(`Unknown colour ${name}`), rgb);
    fw.showApps = !!o.appSymbols;
    if (o.simplePhotoMode) fw.simplePhotoMode();
    if (o.simplePictures) fw.simplePictures();
    if (o.frames) fw.setFrames(o.frames);
    if (o.lockPhotoEffects) fw.lockPhotoEffects();
    if (o.simpleMusic) fw.simpleMusic();
    if (o.appSymbols) fw.appSymbols();
    if (o.lightSettings) fw.lightSettings();
    for (const [id, px] of Object.entries(o.icons || {})) fw.setIcon(+id, px);
    if (o.fixUmlauts && !o.font) fw.fixUmlauts();
    if (o.blink) fw.setBlink(o.blink);
    if (o.steadyMenu) fw.steadyMenu();
    if (o.chargeStep) fw.setChargeStep(o.chargeStep);
    if (o.startWait) fw.setStartWait(o.startWait);
    for (const [lang, list] of Object.entries(o.texts || {})) for (const [id, text] of Object.entries(list)) fw.setText(+lang, +id, text);
    if (o.simpleMusic) fw.songList(); // the same
    if (o.simpleVideo) fw.simpleVideo(o.simpleVideo === 'expert'); // after the texts, it needs some of them
    if (o.version) fw.setVersion(o.version);
    const same = fw.bytes.every((b, i) => b === original[i]);
    if (!same) {
      if (o.settingsPages) fw.settingsPages();
      if (o.photoKey) fw.photoKey();
      if (!o.version && o.defaultVersion) fw.setVersion(o.defaultVersion);
      if (o.project) addProject(fw, original, o.project);
      // The camera installs a file only if its timestamp (or checksum) differs from the installed one.
      const before = fw.u32(profile.timestamp);
      let t = o.timestamp ?? Math.floor(Date.now() / 1000);
      if (t === before) t++;
      fw.set32(profile.timestamp, t);
    }
    if (fw.bytes.length !== original.length) fail('Size changed');
    return fw.bytes;
  };
})(globalThis.KidCam = globalThis.KidCam || {});
