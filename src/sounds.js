// Original, softly synthesized sounds. No recordings, nothing from the manufacturer firmware.
(function (K) {
  'use strict';
  const mix = (rate, seconds, ...parts) => {
    const out = new Float32Array(Math.round(rate * seconds));
    for (const f of parts) for (let i = 0; i < out.length; i++) out[i] += f(i / rate);
    const fade = Math.min(out.length, Math.round(rate * 0.02));
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    return Array.from(out);
  };
  /** One struck wooden bar: soft start, quickly fading overtone */
  const bar = (at, hz, level, decay) => (t) => {
    t -= at; if (t < 0) return 0;
    const start = Math.min(1, t / 0.006), w = 2 * Math.PI * hz * t;
    return level * start * (Math.sin(w) * Math.exp(-t / decay) + 0.18 * Math.sin(3.93 * w) * Math.exp(-t / (decay * 0.18)));
  };
  /** Short dull knock */
  const knock = (at, hz, level, decay) => (t) => { t -= at; return t < 0 ? 0 : level * Math.min(1, t / 0.001) * Math.sin(2 * Math.PI * hz * t * (1 - t * 2)) * Math.exp(-t / decay); };
  /** Filtered noise with a fixed seed, so that every build is identical */
  const hiss = (at, level, decay, smooth) => { let s = 7, y = 0; return (t) => { t -= at; if (t < 0) return 0; s = (Math.imul(s, 1103515245) + 12345) >>> 0; y += ((s / 2 ** 31 - 1) - y) * smooth; return level * y * Math.exp(-t / decay); }; };
  const C5 = 523.25, D5 = 587.33, E5 = 659.26, G5 = 783.99, A5 = 880, C6 = 1046.5, G4 = 392, A4 = 440, E4 = 329.63, C4 = 261.63, F4 = 349.23;
  K.sounds = {
    start: (r) => mix(r, 1.18, bar(0, C5, 0.32, 0.28), bar(0.16, E5, 0.32, 0.28), bar(0.32, G5, 0.32, 0.3), bar(0.5, C6, 0.3, 0.3)),
    off: (r) => mix(r, 0.56, bar(0, G5, 0.32, 0.16), bar(0.17, C5, 0.34, 0.17)),
    shutter: (r) => mix(r, 0.42, knock(0, 420, 0.42, 0.014), hiss(0, 0.35, 0.012, 0.5), knock(0.085, 300, 0.4, 0.018), hiss(0.085, 0.3, 0.016, 0.4), bar(0.13, E5, 0.2, 0.12)),
    // Tested on the camera: 0.3 at 700 Hz was much too quiet, 0.7 at 950 Hz still too loud.
    click: (r) => mix(r, 0.09, bar(0, 950, 0.45, 0.03)),
    music: (r) => mix(r, 3.8, ...[[0, C5], [0.45, E5], [0.9, G5], [1.35, E5], [1.8, A5], [2.25, G5], [2.7, D5]].map(([t, f]) => bar(t, f, 0.17, 0.3)), ...[[0, C4], [0.9, E4], [1.8, F4], [2.7, G4]].map(([t, f]) => bar(t, f, 0.15, 0.45))),
  };
})(globalThis.KidCam = globalThis.KidCam || {});
