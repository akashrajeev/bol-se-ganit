'use strict';
// Dev helper: drive headless Chrome over CDP (used to capture screenshots/frames for the demo). Not part of the app.
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const get = (u) => new Promise((ok, no) => http.get(u, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => ok(d)); }).on('error', no));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch({ port = 9333, w = 1280, h = 800 } = {}) {
  const proc = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, '--user-data-dir=/tmp/cdp-prof-' + port, 'about:blank'], { stdio: 'ignore' });
  let tabs;
  for (let i = 0; i < 50; i++) { try { tabs = JSON.parse(await get(`http://localhost:${port}/json`)); break; } catch { await sleep(200); } }
  const page = tabs.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    async goto(url) { await send('Page.navigate', { url }); await sleep(1200); },
    async eval(expr) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.result && r.result.result.value; },
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); },
    sleep,
    close() { try { ws.close(); } catch {} proc.kill(); },
  };
}
module.exports = { launch, sleep };
