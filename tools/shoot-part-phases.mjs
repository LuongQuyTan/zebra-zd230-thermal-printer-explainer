// Usage: node tools/shoot-part-phases.mjs <partId> <outPrefix> <phase,phase,...> — one detail view at several phases.
import { chromium } from 'playwright';
const CHROME = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const [id, prefix, phasesArg] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`http://localhost:8765/index.html#chi-tiet-${id}`);
await page.waitForFunction(() => window.App?.ready3d); await page.waitForTimeout(1800);
for (const ph of phasesArg.split(',')) {
  await page.evaluate(p => { App.playing = false; App.phase = +p; }, ph); await page.waitForTimeout(300);
  await page.screenshot({ path: `${prefix}-${ph}.png`, clip: { x: 352, y: 152, width: 752, height: 540 } });
}
console.log(JSON.stringify({ errors, caption: await page.textContent('#figCaption') }));
await browser.close();
