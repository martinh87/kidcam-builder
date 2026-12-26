// Tiny OpenRISC interpreter for the main menu handlers. Calls that leave the menu code are logged, not executed.
'use strict';
const BASE = 0x6000000, LO = 0x6057700, HI = 0x6057da0, RET = 0xdead0000;
const s16 = (v) => (v << 16) >> 16;
module.exports = class Sim {
  /** range: executed code, results: { address: [return values] } of external functions, the last one repeats */
  constructor(bytes, range = [LO, HI], results = {}) { this.f = bytes; this.m = new Map(); this.log = []; this.range = range; this.results = results; this.limit = 200000; }
  rb(a) { if (this.alias && a >= this.alias[0] && a < this.alias[1]) a += this.alias[2]; return this.m.has(a) ? this.m.get(a) : (a >= BASE && a < BASE + this.f.length ? this.f[a - BASE] : 0); }
  rd(a) { return (this.rb(a) | this.rb(a + 1) << 8 | this.rb(a + 2) << 16 | this.rb(a + 3) << 24) >>> 0; }
  sb(a, v) { if (this.alias && a >= this.alias[0] && a < this.alias[1]) a += this.alias[2]; this.m.set(a, v & 255); }
  wr(a, v) { if (this.alias && a >= this.alias[0] && a < this.alias[1]) a += this.alias[2]; for (let i = 0; i < 4; i++) this.m.set(a + i, (v >>> (8 * i)) & 255); }
  call(pc, r3 = 0, r4 = 0, r5 = 0) {
    const r = new Array(32).fill(0); r[1] = 0x3000000; r[3] = r3; r[4] = r4; r[5] = r5; r[9] = RET;
    const saved = [2, 14, 18, 20, 22, 24, 26, 28, 30]; saved.forEach((i) => { r[i] = 0xcafe00 + i; });
    let fl = false, n = 0;
    while (pc !== RET) {
      if (++n > this.limit) throw new Error('endless loop');
      if (pc < this.range[0] || pc >= this.range[1] || (this.stubs && this.results[pc] !== undefined)) { this.log.push([pc, r[3], r[4]]); const v = this.results[pc]; r[11] = typeof v === 'function' ? v(r) >>> 0 : v ? (v.length > 1 ? v.shift() : v[0]) : 0x1234; for (let i = 3; i < 9; i++) r[i] = 0xbad00 + i; pc = r[9]; continue; }
      const w = this.rd(pc), op = w >>> 26, D = (w >>> 21) & 31, A = (w >>> 16) & 31, B = (w >>> 11) & 31, i = w & 0xffff, I = s16(i);
      const j = pc + ((w << 6) >> 4); let nx = pc + 4;
      if (op === 0) nx = j; else if (op === 1) { r[9] = pc + 4; nx = j; } else if (op === 3) { if (!fl) nx = j; } else if (op === 4) { if (fl) nx = j; }
      else if (op === 6) r[D] = (i << 16) >>> 0; else if (op === 0x11) nx = r[B]; else if (op === 0x12) { nx = r[B]; r[9] = pc + 4; } else if (op === 0x21) r[D] = this.rd((r[A] + I) >>> 0); else if (op === 0x24) r[D] = (this.rb((r[A] + I) >>> 0) << 24 >> 24) >>> 0; else if (op === 0x23) r[D] = this.rb((r[A] + I) >>> 0);
      else if (op === 0x25 || op === 0x26) { const v = this.rd((r[A] + I) >>> 0) & 0xffff; r[D] = (op === 0x26 ? s16(v) : v) >>> 0; }
      else if (op === 0x37) { const a = (r[A] + s16(((w >>> 10) & 0xf800) | (w & 0x7ff))) >>> 0; this.sb(a, r[B]); this.sb(a + 1, r[B] >>> 8); }
      else if (op === 0x27) r[D] = (r[A] + I) >>> 0; else if (op === 0x2a) r[D] = (r[A] | i) >>> 0; else if (op === 0x2b) r[D] = (r[A] ^ I) >>> 0;
      else if (op === 0x2e) r[D] = ((i >> 6) & 3) === 2 ? (r[A] | 0) >> (i & 31) >>> 0 : ((i >> 6) & 3) ? r[A] >>> (i & 31) : (r[A] << (i & 31)) >>> 0;
      else if (op === 0x2f || op === 0x39) { const x = r[A], y = op === 0x2f ? I >>> 0 : r[B]; fl = D < 10 ? [x === y, x !== y, x > y, x >= y, x < y, x <= y][D] : [(x | 0) > (y | 0), (x | 0) >= (y | 0), (x | 0) < (y | 0), (x | 0) <= (y | 0)][D - 10]; }
      else if (op === 0x35) this.wr((r[A] + s16(((w >>> 10) & 0xf800) | (w & 0x7ff))) >>> 0, r[B]);
      else if (op === 0x36) this.sb((r[A] + s16(((w >>> 10) & 0xf800) | (w & 0x7ff))) >>> 0, r[B]); else if (op === 0x29) r[D] = (r[A] & i) >>> 0;
      else if (op === 0x38) { const u = w & 0x30f; if (u === 0) r[D] = (r[A] + r[B]) >>> 0; else if (u === 0x306) r[D] = Math.imul(r[A], r[B]) >>> 0; else if (u === 3) r[D] = (r[A] & r[B]) >>> 0; else if (u === 4) r[D] = (r[A] | r[B]) >>> 0; else if (u === 2) r[D] = (r[A] - r[B]) >>> 0; else if (u === 0x309 || u === 0x30a) r[D] = Math.floor(r[A] / r[B]); else throw new Error('alu ' + u); }
      else if (w >>> 24 === 0x15) { /* no operation */ }
      else throw new Error(`opcode ${op.toString(16)} at ${pc.toString(16)}`);
      r[0] = 0; pc = nx;
    }
    if (r[1] !== 0x3000000 || saved.some((k) => r[k] !== 0xcafe00 + k)) throw new Error('registers not restored');
  }
};
