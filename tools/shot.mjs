// Usage: node shot.mjs <phaseDeg> <out.png> [width=1152] [height=576]
// Pauses the master clock at a phase and screenshots the page served on localhost:8765.
import { chromium } from 'playwright';

const [phase = '150', out = 'shot.png', w = '1152', h = '576'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--use-angle=metal','--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto('http://localhost:8765/index.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.App && window.App.ready && window.App.ready3d, null, { timeout: 15000 });
await page.evaluate(p => { App.playing = false; App.phase = +p; }, phase);
await page.waitForTimeout(600);
const fps = await page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
await page.screenshot({ path: out });
console.log(JSON.stringify({ out, fps, errors }));
await browser.close();
