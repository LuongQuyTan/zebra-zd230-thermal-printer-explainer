// Usage: node tools/test-detail-interactions.mjs — exercises detail-mode navigation and prints PASS/FAIL per check.
import { chromium } from 'playwright';

const CHROME = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const URL = 'http://localhost:8765/index.html';
const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const results = [];
const check = (name, ok, info = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  (' + info + ')' : ''}`);
const tag = () => page.evaluate(() => document.getElementById('figTag').textContent);
const settle = (ms = 1500) => page.waitForTimeout(ms);
const ready = () => page.waitForFunction(() => window.App?.ready && window.App?.ready3d);

// deep link
await page.goto(URL + '#chi-tiet-11'); await ready(); await settle();
check('deep link #chi-tiet-11 opens detail 11', await tag() === 'CHI TIẾT 11', await tag());
check('left panel shows CHI TIẾT 11', (await page.textContent('#detailScroll .sec')).includes('CHI TIẾT 11'));

// next / prev buttons
await page.click('#detailScroll button[data-act="next"]'); await settle();
check('"Chi tiết sau" goes to 12', await tag() === 'CHI TIẾT 12', await tag());
await page.click('#detailScroll button[data-act="prev"]'); await settle();
check('"Chi tiết trước" goes back to 11', await tag() === 'CHI TIẾT 11', await tag());

// browser history
await page.goBack(); await settle();
check('Back returns to 12', await tag() === 'CHI TIẾT 12', await tag() + ' ' + page.url());
await page.goForward(); await settle();
check('Forward returns to 11', await tag() === 'CHI TIẾT 11', await tag());

// section toggle (off by default)
const capDefault = await page.evaluate(() => document.getElementById('figCaption').textContent);
check('Mặt cắt is off by default (no "mặt cắt" in caption)', !capDefault.includes('mặt cắt'), capDefault);
await page.click('label:has(#tgSection)'); await settle(300);
const capOn = await page.evaluate(() => document.getElementById('figCaption').textContent);
check('ticking Mặt cắt adds "mặt cắt A–A" to caption', capOn.includes('mặt cắt A–A'), capOn);
await page.click('label:has(#tgSection)'); await settle(300);

// Esc + overview restored exactly
await page.keyboard.press('Escape'); await settle();
check('Esc exits to HÌNH 01', await tag() === 'HÌNH 01', await tag());
check('hash cleared on exit', !page.url().includes('#chi-tiet'), page.url());

// a fresh overview for the pixel comparison
await page.goto(URL); await ready();
await page.evaluate(() => { App.playing = false; App.phase = 150; }); await settle(500);
const before = await page.locator('#gl').screenshot();
await page.evaluate(() => [...document.querySelectorAll('#callouts .co')].find(e => e.querySelector('.n').textContent === '3').click());
await settle();
check('callout 3 click enters detail 3', await tag() === 'CHI TIẾT 3', await tag());
await page.evaluate(() => [...document.querySelectorAll('#callouts .co')].find(e => e.querySelector('.n').textContent === '3').click());
await settle();
check('second click on same callout exits', await tag() === 'HÌNH 01', await tag());
const after = await page.locator('#gl').screenshot();
check('3D overview pixel-identical after exit', Buffer.compare(before, after) === 0, `${before.length} vs ${after.length} bytes`);

// click a part in the 3D view: project the gear's world position to the screen
const pt = await page.evaluate(() => {
  const c = document.getElementById('gl').getBoundingClientRect();
  const co = [...document.querySelectorAll('#leaders circle')][6];       // anchor dot of callout 11 (gear)
  const s = c.width / document.getElementById('center').clientWidth;
  return { x: c.left + +co.getAttribute('cx') * s, y: c.top + +co.getAttribute('cy') * s + 6 * s };
});
await page.mouse.click(pt.x, pt.y); await settle();
check('click on the gear in 3D opens a detail', (await tag()).startsWith('CHI TIẾT'), await tag());

check('no console errors', errors.length === 0, errors.join(' | '));
console.log(results.join('\n'));
await browser.close();
