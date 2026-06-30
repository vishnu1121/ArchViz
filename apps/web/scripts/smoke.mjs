// Headless render smoke test for the ArchViz viewer.
// Loads the served app, asserts React Flow nodes render, exercises drill-down, screenshots.
import { chromium } from 'playwright';

const URL = process.env.SMOKE_URL ?? 'http://localhost:4173/';
const OUT = process.env.SMOKE_OUT ?? 'smoke.png';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const consoleErrors = [];
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});
page.on('pageerror', (e) => consoleErrors.push(String(e)));

await page.goto(URL, { waitUntil: 'load' });
await page.waitForSelector('.react-flow__node', { timeout: 20000 });

const before = await page.$$eval('.react-flow__node', (els) => els.map((e) => e.innerText));
console.log('INITIAL_NODES', before.length);
console.log('INITIAL_LABELS', JSON.stringify(before));

// Drill down: expand a top-level package/module node.
let after = before;
try {
  await page.locator('.react-flow__node', { hasText: 'packages' }).first().click({ timeout: 3000 });
  await page.waitForTimeout(700);
  after = await page.$$eval('.react-flow__node', (els) => els.map((e) => e.innerText));
  console.log('AFTER_EXPAND_NODES', after.length);
} catch (e) {
  console.log('EXPAND_SKIPPED', String(e).split('\n')[0]);
}

await page.screenshot({ path: OUT });
console.log('CONSOLE_ERRORS', consoleErrors.length, JSON.stringify(consoleErrors.slice(0, 5)));
await browser.close();

if (before.length === 0) {
  console.error('FAIL: no nodes rendered');
  process.exit(1);
}
console.log('OK');
