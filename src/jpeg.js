// Small baseline JPEG encoder (4:2:0, standard Huffman tables).
// The camera decodes JPEG in hardware; browser encoders differ in what they write, this one does not.
(function (K) {
  'use strict';
  const ZZ = [0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63];
  const QY = [16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
  const QC = [17,18,24,47,99,99,99,99,18,21,26,66,99,99,99,99,24,26,56,99,99,99,99,99,47,66,99,99,99,99,99,99].concat(Array(32).fill(99));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const bytes = (s) => s.match(/../g).map((x) => parseInt(x, 16));
  const HT = {
    dcY: { n: [0,1,5,1,1,1,1,1,1,0,0,0,0,0,0,0], v: range(12) },
    dcC: { n: [0,3,1,1,1,1,1,1,1,1,1,0,0,0,0,0], v: range(12) },
    acY: { n: [0,2,1,3,3,2,4,3,5,5,4,4,0,0,1,125], v: bytes('01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9fa') },
    acC: { n: [0,2,1,2,4,4,3,4,7,5,4,4,0,1,2,119], v: bytes('0001020311040521310612415107617113223281081442 91a1b1c109233352f0156272d10a162434e125f11718191a262728292a35363738393a434445464748494a535455565758595a636465666768696a737475767778797a82838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae2e3e4e5e6e7e8e9eaf2f3f4f5f6f7f8f9fa'.replace(' ', '')) },
  };
  for (const t of Object.values(HT)) {
    t.code = []; let c = 0, k = 0;
    t.n.forEach((cnt, len) => { for (let i = 0; i < cnt; i++) t.code[t.v[k++]] = [c++, len + 1]; c <<= 1; });
  }
  const COS = range(64).map((i) => Math.cos((2 * (i >> 3) + 1) * (i & 7) * Math.PI / 16) * ((i & 7) ? 0.5 : Math.SQRT1_2 / 2));

  /** rgba: RGBA pixel data, quality 1..100 */
  K.encodeJpeg = (rgba, width, height, quality = 85) => {
    const s = quality < 50 ? 5000 / quality : 200 - quality * 2;
    const scale = (q) => q.map((v) => Math.min(255, Math.max(1, Math.floor((v * s + 50) / 100))));
    const qy = scale(QY), qc = scale(QC), out = [];
    const u16 = (v) => out.push(v >> 8, v & 255);
    const seg = (m, data) => { out.push(0xff, m); u16(data.length + 2); for (const b of data) out.push(b); };
    out.push(0xff, 0xd8);
    seg(0xe0, [0x4a,0x46,0x49,0x46,0,1,1,0,0,1,0,1,0,0]);
    seg(0xdb, [0, ...ZZ.map((i) => qy[i])]);
    seg(0xdb, [1, ...ZZ.map((i) => qc[i])]);
    seg(0xc0, [8, height >> 8, height & 255, width >> 8, width & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
    [[0x00, 'dcY'], [0x10, 'acY'], [0x01, 'dcC'], [0x11, 'acC']].forEach(([id, t]) => seg(0xc4, [id, ...HT[t].n, ...HT[t].v]));
    seg(0xda, [3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0]);

    let acc = 0, nbits = 0;
    const put = (v, n) => {
      for (let i = n - 1; i >= 0; i--) {
        acc = (acc << 1) | ((v >> i) & 1);
        if (++nbits === 8) { out.push(acc); if (acc === 0xff) out.push(0); acc = 0; nbits = 0; }
      }
    };
    const tmp = new Float64Array(64), co = new Float64Array(64);
    const block = (b, q, dc, ac, pred) => {
      for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) { let v = 0; for (let x = 0; x < 8; x++) v += b[y * 8 + x] * COS[x * 8 + u]; tmp[y * 8 + u] = v; }
      for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { let w = 0; for (let y = 0; y < 8; y++) w += tmp[y * 8 + u] * COS[y * 8 + v]; co[v * 8 + u] = w; }
      const z = ZZ.map((i) => Math.round(co[i] / q[i]));
      const emit = (v, table, run) => {
        const a = Math.abs(v), n = a ? 32 - Math.clz32(a) : 0;
        put(...table.code[(run << 4) | n]);
        if (n) put(v < 0 ? v + (1 << n) - 1 : v, n);
      };
      emit(z[0] - pred, dc, 0);
      let run = 0, last = 63;
      while (last > 0 && !z[last]) last--;
      for (let i = 1; i <= last; i++) {
        if (!z[i]) { run++; continue; }
        while (run > 15) { put(...ac.code[0xf0]); run -= 16; }
        emit(z[i], ac, run); run = 0;
      }
      if (last < 63) put(...ac.code[0]);
      return z[0];
    };
    const px = (x, y) => (Math.min(y, height - 1) * width + Math.min(x, width - 1)) * 4;
    const b = new Float64Array(64); let py = 0, pb = 0, pr = 0;
    for (let my = 0; my < height; my += 16) for (let mx = 0; mx < width; mx += 16) {
      for (const [ox, oy] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
        for (let i = 0; i < 64; i++) { const p = px(mx + ox + (i & 7), my + oy + (i >> 3)); b[i] = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2] - 128; }
        py = block(b, qy, HT.dcY, HT.acY, py);
      }
      for (const cr of [0, 1]) {
        for (let i = 0; i < 64; i++) {
          let v = 0;
          for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
            const p = px(mx + (i & 7) * 2 + dx, my + (i >> 3) * 2 + dy);
            v += cr ? 0.5 * rgba[p] - 0.418688 * rgba[p + 1] - 0.081312 * rgba[p + 2] : -0.168736 * rgba[p] - 0.331264 * rgba[p + 1] + 0.5 * rgba[p + 2];
          }
          b[i] = v / 4;
        }
        if (cr) pr = block(b, qc, HT.dcC, HT.acC, pr); else pb = block(b, qc, HT.dcC, HT.acC, pb);
      }
    }
    if (nbits) put(0x7f, 8 - nbits);
    out.push(0xff, 0xd9);
    return Uint8Array.from(out);
  };

  /** Highest quality that fits into maxBytes. */
  K.encodeJpegToFit = (rgba, width, height, maxBytes) => {
    for (let q = 90; q >= 20; q -= 5) { const j = K.encodeJpeg(rgba, width, height, q); if (j.length <= maxBytes) return { jpeg: j, quality: q }; }
    throw new Error(`Image does not fit into ${maxBytes} bytes`);
  };

  K.jpegInfo = (b) => {
    if (!b || b[0] !== 0xff || b[1] !== 0xd8) return null;
    for (let i = 2; i + 4 < b.length;) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xc0 && m <= 0xc2) {
        const n = b[i + 9];
        return { baseline: m === 0xc0, height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8],
          sampling: range(n).map((k) => b[i + 11 + k * 3].toString(16)).join(',') };
      }
      i += 2 + len;
    }
    return null;
  };
})(globalThis.KidCam = globalThis.KidCam || {});
