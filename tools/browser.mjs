// Opens a page in headless Edge or Chrome, for screenshots and end-to-end checks.
//   import { open } from './browser.mjs'; const b = await open(url, 1200, 900); await b.eval('...'); await b.shot('a.png'); b.close();
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
let next = 9400 + (process.pid % 90) * 10; // a port of its own for every browser
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const EXE = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((f) => f && fs.existsSync(f));
export async function open(url, width = 1280, height = 900, mobile = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kidcam-')), port = next++;
  const p = spawn(EXE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  let list; for (let i = 0; i < 80 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (!list.some((t) => t.type === 'page')) list = null; } catch { /* not ready */ } if (!list) await wait(200); }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let n = 0; const calls = new Map(), errors = [];
  ws.onmessage = (e) => { const d = JSON.parse(e.data); if (d.id) { calls.get(d.id)?.(d.result ?? { error: d.error }); calls.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((r) => { calls.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const size = (w, h, m = false) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: m });
  await send('Runtime.enable'); await send('Page.enable'); await send('DOM.enable'); await size(width, height, mobile); await send('Page.navigate', { url }); await wait(900);
  const b = {
    errors, send, size, wait,
    async eval(expression) { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; },
    async until(expression, ms = 30000) { for (const end = Date.now() + ms; Date.now() < end;) { if (await b.eval(expression)) return; await wait(150); } throw new Error(`timeout: ${expression}`); },
    async file(selector, ...files) { const { root } = await send('DOM.getDocument'), { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector }); return send('DOM.setFileInputFiles', { nodeId, files: files.map((f) => path.resolve(f)) }); },
    async shot(file, full = false) { const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, ...(full ? { clip: { x: 0, y: 0, width: await b.eval('document.documentElement.clientWidth'), height: await b.eval('document.documentElement.scrollHeight'), scale: 1 } } : {}) }); fs.writeFileSync(file, Buffer.from(s.data, 'base64')); },
    close() { ws.close(); p.kill(); },
  };
  return b;
}
