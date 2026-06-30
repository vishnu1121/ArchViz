// End-to-end: load the served app, analyze a repo path via the live server, confirm
// the graph re-renders for the new repo. Screenshots the result.
import { chromium } from 'playwright';

const URL = process.env.E2E_URL ?? 'http://127.0.0.1:4317/';
const ANALYZE_PATH = process.env.E2E_PATH;
const EXPECT = process.env.E2E_EXPECT ?? '';
const OUT = process.env.E2E_OUT ?? 'e2e.png';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(URL, { waitUntil: 'load' });
await page.waitForSelector('.react-flow__node', { timeout: 20000 });
console.log('INITIAL_NODES', (await page.$$('.react-flow__node')).length);

if (ANALYZE_PATH) {
  await page.getByPlaceholder('/path/to/a/repo to analyze').fill(ANALYZE_PATH);
  await page.getByRole('button', { name: 'Analyze' }).click();
  await page.waitForFunction(
    (expected) => {
      const header = document.querySelector('header');
      return !!header && header.textContent?.includes(expected);
    },
    EXPECT,
    { timeout: 20000 },
  );
  const labels = await page.$$eval('.react-flow__node', (els) => els.map((e) => e.innerText));
  console.log('AFTER_ANALYZE_NODES', labels.length, JSON.stringify(labels));
}

await page.screenshot({ path: OUT });
console.log('CONSOLE_ERRORS', errors.length, JSON.stringify(errors.slice(0, 5)));
await browser.close();
console.log('OK');
