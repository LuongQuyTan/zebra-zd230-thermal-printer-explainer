// Usage: node tools/shoot-details.mjs <outDir> [ids=1..12]
// Shoots the overview and each part's detail view at 1440×900, entering detail mode the way a user does
// (clicking the callout), and reports fps + console errors. Needs the page served on localhost:8765.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const CHROME = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const PHASE_FOR = { 2: 164, 8: 132, 9: 318, default: 150 };        // a phase where the part has something to show
const [outDir = 'shots/details', idsArg] = process.argv.slice(2);
const ids = idsArg ? idsArg.split(',').map(Number) : Array.from({ length: 12 }, (_, i) => i + 1);
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=metal', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto('http://localhost:8765/index.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.App?.ready && window.App?.ready3d, null, { timeout: 15000 });
const measureFps = () => page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 1000 ? requestAnimationFrame(f) : r(n); }; requestAnimationFrame(f); }));

await page.evaluate(() => { App.playing = false; App.phase = 150; });
if (process.env.SECTION) await page.click('label:has(#tgSection)');      // SECTION=1 shoots with the A–A cut on
await page.waitForTimeout(400);
await page.screenshot({ path: `${outDir}/00-overview.png` });
const report = { overviewFps: await measureFps(), parts: {} };

for (const id of ids) {
  await page.evaluate(p => { App.phase = p; }, PHASE_FOR[id] ?? PHASE_FOR.default);
  await page.evaluate(n => [...document.querySelectorAll('#callouts .co')].find(e => e.querySelector('.n').textContent === String(n)).click(), id);
  const fpsDuringZoom = await measureFps();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${outDir}/${String(id).padStart(2, '0')}-detail.png` });
  report.parts[id] = { fpsDuringZoom, hash: await page.evaluate(() => location.hash), tag: await page.evaluate(() => document.getElementById('figTag').textContent) };
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1100);
}
report.errors = [...new Set(errors)];
console.log(JSON.stringify(report, null, 1));
await browser.close();
