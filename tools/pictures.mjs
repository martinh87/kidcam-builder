// Pictures for the README, taken from the preview of the page:  node tools/pictures.mjs path/to/H10.bin [folder]
import { open } from './browser.mjs'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.resolve(process.argv[3] || path.join(root, 'docs/images')); fs.mkdirSync(out, { recursive: true });

// runs in the page
const helpers = () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), K = globalThis.KidCam, S = () => K._state().S, screen = () => document.querySelector('.screen canvas'); let last = '';
  /** Changes the settings, opens an area (tab: which button below the preview, steps: how often "next") and copies the display */
  const grab = async (area, { tab = 0, steps = 0, ...set } = {}) => {
    Object.assign(S(), set); document.querySelector(`[data-area=${area}]`).click(); if (tab) document.querySelectorAll('.preview .row > button')[tab].click();
    for (let i = 0; i < steps; i++) document.querySelector('.steps button:last-child').click();
    let now = '', same = 0; for (let i = 0; i < 100 && same < 4; i++) { await wait(100); const v = screen().toDataURL(); same = v === now && (v !== last || i > 50) ? same + 1 : 0; now = v; } last = now;
    if (document.getElementById('err').textContent) throw new Error(document.getElementById('err').textContent);
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; c.getContext('2d').drawImage(screen(), 0, 0); return c;
  };
  const sheet = (width, height) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = width; c.height = height; x.fillStyle = '#fff'; x.fillRect(0, 0, width, height); x.imageSmoothingQuality = 'high'; return { c, x, png: () => c.toDataURL().split(',')[1],
    frame(k, a, b, s = 1) { x.fillStyle = '#262d36'; x.beginPath(); x.roundRect(a, b, 320 * s + 16, 240 * s + 16, 12); x.fill(); x.drawImage(k, a + 8, b + 8, 320 * s, 240 * s); },
    label(t, a, b, size = 17) { x.fillStyle = '#454f5c'; x.font = `600 ${size}px Poppins, "Segoe UI", sans-serif`; x.textAlign = 'center'; x.fillText(t, a, b); } }; };
  const DESIGNS = [['calm', 'blue'], ['animals', 'green'], ['monsters', 'purple'], ['paper', 'pink'], ['pixel', 'blue']], calm = { design: 'calm', color: 'blue' }, four = ['photo', 'gallery', 'coloring', 'settings'], six = ['photo', 'gallery', 'coloring', 'maze', 'torch', 'settings'];
  globalThis.pictures = {
    async screens() { const s = sheet(1392, 256), list = [['power'], ['menu'], ['settings'], ['power', { tab: 1 }]]; for (const [i, [a, o]] of list.entries()) s.frame(await grab(a, { ...calm, menu: four, ...o }), i * 352, 0); return s.png(); },
    async apps(names) {
      const s = sheet(1040, 894), elephant = K.gallery.find((g) => g.title === 'Elefant'); Object.assign(S(), { menu: six, videoExpert: true, coloring: { keep: [], own: [{ name: elephant.title, jpeg: elephant.jpeg }], shuffle: true } });
      document.querySelector('[data-area=photo]').click(); if (!S().photoExpert) document.querySelector('[data-title="Bilderrahmen und Fotoeffekte"] input, [data-title="Picture frames and photo effects"] input').click();
      const list = [['photo', { steps: 1 }], ['gallery', { steps: 1 }], ['video', { steps: 1 }], ['music'], ['music', { steps: 2 }], ['coloring'], ['maze', { steps: 1 }], ['torch', { steps: 1 }], ['menu', { menuColored: true, steps: 4 }]];
      for (const [i, [a, o]] of list.entries()) { const x = i % 3 * 352, y = Math.floor(i / 3) * 298; s.frame(await grab(a, { ...calm, ...o }), x, y); s.label(names[i], x + 168, y + 281); }
      S().menuColored = false; return s.png();
    },
    async designs() { const s = sheet(1740, 520); for (const [i, [design, color]] of DESIGNS.entries()) { s.frame(await grab('menu', { design, color, menu: four }), i * 351, 0); s.frame(await grab('power', { design, color }), i * 351, 264); } return s.png(); },
    async torch(names) { const s = sheet(1740, 556); for (const [i, [design, color]] of DESIGNS.entries()) { s.frame(await grab('torch', { design, color, menu: six }), i * 351, 0); s.frame(await grab('torch', { design, color, steps: 1 }), i * 351, 264); s.label(names[i], i * 351 + 168, 547, 21); } return s.png(); },
    async builder() { document.getElementById('version').style.visibility = 'hidden'; await grab('menu', { ...calm, menu: ['photo', 'gallery', 'coloring', 'torch', 'settings'] }); scrollTo(0, 0); document.activeElement.blur(); },
  };
};
const NAMES = { de: { language: 3, apps: ['Foto mit Bilderrahmen', 'Meine Bilder', 'Video im Expertenmodus', 'Musik', 'Liederliste', 'Ausmalen', 'Labyrinth', 'Taschenlampe', 'Hauptmenü mit sechs Apps'], designs: ['Ruhig', 'Tierbande', 'Klecks-Monster', 'Bastelpapier', 'Pixel-Spiel'] },
  en: { language: 0, apps: ['Photo with picture frame', 'My pictures', 'Video in expert mode', 'Music', 'List of songs', 'Coloring', 'Maze', 'Flashlight', 'Main menu with six apps'], designs: ['Calm', 'Animal friends', 'Blob monsters', 'Paper craft', 'Pixel game'] } };
const run = async (lang, kinds) => {
  const b = await open(pathToFileURL(path.join(root, 'index.html')).href, 1320, 950), n = NAMES[lang];
  try {
    await b.eval(`document.querySelector('[data-lang=${lang}]').click()`); await b.file('#app input[type=file]', process.argv[2]); await b.until("!!document.querySelector('.layout')");
    await b.eval(`(${helpers})(); (() => { const s = KidCam._state().S; s.defaults.language = ${n.language}; s.childName = 'Mia'; })()`);
    for (const k of kinds) {
      const png = await b.eval(`pictures.${k}(${JSON.stringify(k === 'torch' ? n.designs : n.apps)})`), file = path.join(out, `${k}-${lang}.png`);
      if (png) fs.writeFileSync(file, Buffer.from(png, 'base64')); else await b.shot(file);
    }
    if (b.errors.length) throw new Error(b.errors.join('\n'));
  } finally { b.close(); }
};
// two browsers per language: every run starts with fresh settings
await Promise.all(['de', 'en'].flatMap((l, i) => [['builder', 'screens', 'apps'], ['designs', 'torch']].map(async (k, j) => { await new Promise((r) => setTimeout(r, (i * 2 + j) * 400)); await run(l, k); })));
