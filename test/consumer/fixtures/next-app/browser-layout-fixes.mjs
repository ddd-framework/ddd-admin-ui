// Layout fixes after 0.28.1 in a headless browser against `next start` (app/layout-fixes): a toast's action is
// clickable while a modal sheet is open and the sheet stays open; the actions column of a page-sticky header has the
// width of its body cells; the toolbar's trailing controls cause no sideways page scroll at 390 px; the grid's minimum
// card width.
// Browser: CHROME_PATH, else the installed Google Chrome (playwright channel "chrome").
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
let failed = false;
const report = (label, passed, detail = '') => {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}${detail && !passed ? ` — ${detail}` : ''}`);
  if (!passed) failed = true;
};

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${baseUrl}/layout-fixes`, { waitUntil: 'networkidle' });

  // toasts over a modal sheet
  await page.click('#open-sheet');
  await page.waitForSelector('[data-slot="sheet-content"]');
  await page.click('#raise-toast');
  const undo = page.locator('[data-sonner-toast] [data-button]', { hasText: 'Undo' });
  await undo.waitFor();
  await page.waitForTimeout(500);
  await undo.click({ timeout: 3000 }).catch(error => report('toast: the action is clickable while a sheet is open', false, error.message.split('\n')[0]));
  await page.waitForTimeout(300);
  const runs = await page.$eval('#toast-probe', element => element.dataset.actionRuns);
  report('toast: the action runs while a sheet is open', runs === '1', `runs ${runs}`);
  const sheetOpen = await page.$eval('#toast-probe', element => element.dataset.sheetOpen);
  report('toast: the sheet stays open after a press on the toast', sheetOpen === 'true', `open ${sheetOpen}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // actions column: header and body share one width
  await page.waitForTimeout(300);
  const widths = await page.evaluate(() => {
    const host = document.querySelector('#actions-table');
    const header = host?.querySelector('[data-list-sticky-header] tr');
    const body = host?.querySelector('[data-entity-list-scroll] tbody tr');
    const last = row => row?.lastElementChild?.getBoundingClientRect();
    return { header: last(header)?.width ?? -1, body: last(body)?.width ?? -2, headerLeft: last(header)?.left ?? -1, bodyLeft: last(body)?.left ?? -2 };
  });
  report(
    'actions column: header and cells have the same width and start',
    Math.abs(widths.header - widths.body) < 1 && Math.abs(widths.headerLeft - widths.bodyLeft) < 1 && widths.body > 60,
    JSON.stringify(widths)
  );

  // grid: minimum card width
  const gridColumns = await page.$eval('#grid-host [data-row-key]', card => getComputedStyle(card.parentElement).gridTemplateColumns.split(' ').length);
  report('grid: minCardWidth 200 fits more columns than the 320 px default', gridColumns >= 5, `columns ${gridColumns}`);
  const minWidth = await page.$eval('#grid-host [data-row-key]', card => card.parentElement.style.getPropertyValue('--entity-grid-min-card-width'));
  report('grid: the minimum card width is set on the grid', minWidth === '200px', minWidth);

  // toolbar at 390 px
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    trailing: Math.round(document.querySelector('#wide-trailing')?.getBoundingClientRect().right ?? 0),
    host: Math.round(document.querySelector('#toolbar-host')?.getBoundingClientRect().right ?? 0),
  }));
  report('toolbar: the trailing controls stay within the 390 px screen (no sideways page scroll)', overflow.page <= 0 && overflow.trailing <= overflow.host, JSON.stringify(overflow));
} finally {
  await browser.close();
}
if (failed) process.exit(1);
