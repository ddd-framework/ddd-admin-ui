// The adaptive shell in a headless browser against `next start` (/shell-adaptive): the desktop (1440: column, ⌘B /
// Ctrl+B and `[`, the choice stored and restored, arrow keys, one filled row), the tablet (900: the rail always, its
// control opens the whole menu over the page), the phone (390: no sidebar, the bottom bar with the menu pill, the sheet
// one level at a time with a host level) and the bottom bar contract on <body> (attribute, the four properties, the
// composer's focus, the hiding class) — without a hydration warning. SCREENSHOT_DIR=<dir> also writes the states at
// 1440, 900 and 390 in light and dark.
// Browser: CHROME_PATH, else the installed Google Chrome (playwright channel "chrome"); no download.
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2];
const screenshotDir = process.env.SCREENSHOT_DIR;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
let failed = false;
const report = (label, passed, detail = '') => {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!passed) failed = true;
};

const openPage = async (path, viewport, context) => {
  const ownContext = context ?? (await browser.newContext({ viewport, hasTouch: viewport.width < 768 }));
  const page = await ownContext.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (/^Failed to load resource/.test(message.text())) return;
    if (message.type() === 'error' || (message.type() === 'warning' && /hydrat/i.test(message.text()))) problems.push(`${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
  return { page, problems, context: ownContext };
};
const settle = (page, ms = 350) => page.waitForTimeout(ms);
const bodyContract = (page) =>
  page.evaluate(() => {
    const style = document.body.style;
    return {
      state: document.body.getAttribute('data-ddd-bottom-bar'),
      menuWidth: style.getPropertyValue('--ddd-bottom-bar-menu-width'),
      inset: style.getPropertyValue('--ddd-content-inset-left'),
      keyboard: style.getPropertyValue('--ddd-keyboard-inset'),
    };
  });
const shoot = async (page, name) => {
  if (!screenshotDir) return;
  await page.screenshot({ path: `${screenshotDir}/${name}-light.png` });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await settle(page, 150);
  await page.screenshot({ path: `${screenshotDir}/${name}-dark.png` });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
};

try {
  // desktop (1440): the column, the shortcuts, the stored choice, the arrow keys, one filled row
  {
    const { page, problems, context } = await openPage('/shell-adaptive/items', { width: 1440, height: 900 });
    const aside = page.locator('aside[data-shell-sidebar]');
    const width = async () => Math.round((await aside.boundingBox())?.width ?? 0);
    await settle(page);
    let contract = await bodyContract(page);
    report('1440: the column (256 px), its width as --ddd-content-inset-left, no bottom bar attribute', (await width()) === 256 && contract.inset === '256px' && contract.state === null, JSON.stringify(contract));
    report('1440: no menu button, no visible bottom bar', !(await page.locator('header [data-shell-menu-button]').isVisible().catch(() => false)) && !(await page.locator('[data-shell-bottom-bar]').isVisible()));
    const contentPadding = await page.locator('[data-shell-content]').evaluate((element) => getComputedStyle(element).paddingBottom);
    report('1440: the content frame keeps the composer band’s room free (--ddd-composer-band-height)', contentPadding === '72px', contentPadding);
    report('1440: the look is on the root and on <body>', (await page.locator('[data-shell][data-shell-look="design-language"]').count()) === 1 && (await page.evaluate(() => document.body.getAttribute('data-shell-look'))) === 'design-language');
    await shoot(page, '1440');
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await page.keyboard.press('ControlOrMeta+b');
    await settle(page, 500);
    contract = await bodyContract(page);
    report('1440: ⌘B / Ctrl+B collapses to the rail; the inset follows (80 px)', (await width()) === 80 && contract.inset === '80px', JSON.stringify(contract));
    report('1440: the choice is stored', (await page.evaluate(() => localStorage.getItem('fixture.sidebar.adaptive'))) === '1');
    await page.reload({ waitUntil: 'networkidle' });
    await settle(page, 500);
    report('1440: after a reload the rail stays', (await width()) === 80);
    await page.keyboard.press('[');
    await settle(page, 500);
    report('1440: "[" works beside ⌘B / Ctrl+B and expands it again', (await width()) === 256);
    await page.focus('#page-input');
    await page.keyboard.press('ControlOrMeta+b');
    await settle(page);
    report('1440: not in a text field', (await width()) === 256);
    // the arrow keys
    const nav = aside.locator('nav');
    await nav.getByRole('link', { name: 'Home' }).focus();
    await page.keyboard.press('ArrowDown');
    report('1440: ↓ moves to the next row (the group)', (await page.evaluate(() => document.activeElement?.getAttribute('data-nav-row'))) === 'group');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    const focusedKey = await page.evaluate(() => document.activeElement?.getAttribute('data-nav-key'));
    report('1440: → on the open group enters it', focusedKey === 'items', String(focusedKey));
    await page.keyboard.press('ArrowLeft');
    report('1440: ← goes back up to the group', (await page.evaluate(() => document.activeElement?.textContent))?.includes('Catalog') === true);
    await page.keyboard.press('ArrowLeft');
    await settle(page);
    const catalog = nav.getByRole('button', { name: 'Catalog' });
    report('1440: ← closes the open group; the closed group is the one filled row (aria-current="true")', (await catalog.getAttribute('aria-expanded')) === 'false' && (await nav.locator('[aria-current]').count()) === 1 && (await catalog.getAttribute('aria-current')) === 'true');
    report('1440: no console error or hydration warning', problems.length === 0, problems.join(' | '));
    await context.close();
  }

  // tablet (900): the rail always; its control opens the whole menu over the page; Escape returns the focus
  {
    const { page, problems, context } = await openPage('/shell-adaptive/items', { width: 900, height: 900 });
    await settle(page);
    const aside = page.locator('aside[data-shell-sidebar]');
    const box = await aside.boundingBox();
    const contract = await bodyContract(page);
    report('900: the rail (80 px), the content beside it, the inset 80px', Math.round(box?.width ?? 0) === 80 && contract.inset === '80px' && contract.state === null, JSON.stringify({ box, contract }));
    report('900: no menu button in the top bar', !(await page.locator('header [data-shell-menu-button]').isVisible().catch(() => false)));
    await shoot(page, '900');
    const toggle = aside.locator('[data-shell-collapse-toggle]');
    await toggle.click();
    const overlay = page.getByRole('dialog', { name: 'Navigation' });
    await overlay.waitFor({ timeout: 2_000 });
    await settle(page, 600);
    const overlayBox = await overlay.boundingBox();
    report('900: the control opens the whole menu over the page from the start edge', overlayBox !== null && Math.round(overlayBox.x) === 0 && (await overlay.getByRole('link', { name: 'People' }).count()) === 1, JSON.stringify(overlayBox));
    await shoot(page, '900-menu');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-shell-mobile-menu]'), null, { timeout: 2_000 }).catch(() => {});
    report('900: Escape closes it, the focus returns to the rail control', (await page.getByRole('dialog').count()) === 0 && (await page.evaluate(() => document.activeElement?.hasAttribute('data-shell-collapse-toggle'))) === true);
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    await page.keyboard.press('ControlOrMeta+b');
    await overlay.waitFor({ timeout: 2_000 }).catch(() => {});
    report('900: the shortcut opens it too, the stored choice is untouched', (await page.getByRole('dialog').count()) === 1 && (await page.evaluate(() => localStorage.getItem('fixture.sidebar.adaptive'))) === null);
    await page.keyboard.press('Escape');
    await settle(page, 400);
    await page.setViewportSize({ width: 1440, height: 900 });
    await settle(page, 500);
    report('900 → 1440: the column again', Math.round((await aside.boundingBox())?.width ?? 0) === 256);
    report('900: no console error or hydration warning', problems.length === 0, problems.join(' | '));
    await context.close();
  }

  // phone (390): the bottom bar, the pill, the sheet one level at a time, the contract with the composer
  {
    const { page, problems, context } = await openPage('/shell-adaptive/items', { width: 390, height: 800 });
    await settle(page);
    const pill = page.locator('[data-shell-menu-pill]');
    let contract = await bodyContract(page);
    const pillWidth = Math.round((await pill.boundingBox())?.width ?? 0);
    const phonePadding = await page.locator('[data-shell-content]').evaluate((element) => getComputedStyle(element).paddingBottom);
    report('390: the content keeps the larger of the bar’s and the band’s room (no double padding)', phonePadding === '72px', phonePadding);
    report('390: no sidebar, the inset 0px, the bar rests', !(await page.locator('aside[data-shell-sidebar]').isVisible()) && contract.inset === '0px' && contract.state === 'rest' && contract.keyboard === '0px', JSON.stringify(contract));
    report('390: the pill’s width is published', pillWidth > 48 && contract.menuWidth === `${pillWidth}px`, `${pillWidth} / ${contract.menuWidth}`);
    const pillBox = await pill.boundingBox();
    report('390: the pill sits 12 px from the right and the bottom', pillBox !== null && Math.round(390 - (pillBox.x + pillBox.width)) === 12 && Math.round(800 - (pillBox.y + pillBox.height)) === 12, JSON.stringify(pillBox));
    report('390: the pill opens a dialog and carries the count', (await pill.getAttribute('aria-haspopup')) === 'dialog' && (await pill.getAttribute('aria-label')) === 'Menu, 2 items waiting' && (await pill.locator('[data-shell-menu-pill-count]').textContent()) === '2');
    report('390: no menu button in the top bar', (await page.locator('header [data-shell-menu-button]').count()) === 0);
    const composerBox = await page.locator('#composer-input').boundingBox();
    report('390: the composer ends before the pill (20 px + its width)', composerBox !== null && Math.round(composerBox.x + composerBox.width) <= Math.round(pillBox.x) - 7, JSON.stringify({ composerBox, pillBox }));
    await shoot(page, '390');
    // the sheet, one level at a time: opened on a page of Catalog it starts there
    await pill.click();
    const sheet = page.getByRole('dialog', { name: 'Navigation' });
    await sheet.waitFor({ timeout: 2_000 });
    await settle(page, 600);
    report('390: the sheet starts on the level of the current page’s group', (await sheet.locator('[data-menu-sheet-levels]').getAttribute('data-level')) === 'group' && (await sheet.getByRole('heading', { name: 'Catalog' }).count()) === 1);
    report('390: while the menu sheet is open the state is other (bar and band step aside)', (await bodyContract(page)).state === 'other');
    await shoot(page, '390-sheet');
    await sheet.getByRole('button', { name: 'Back' }).click();
    await settle(page);
    report('390: Back shows the menu level with the host level first', (await sheet.locator('[data-menu-sheet-levels]').getAttribute('data-level')) === 'menu' && (await sheet.locator('[data-menu-level="projects"]').textContent())?.includes('North office') === true);
    await sheet.locator('[data-menu-level="projects"]').click();
    await settle(page);
    report('390: the host level shows its content under its head', (await sheet.locator('#project-list').count()) === 1 && (await sheet.getByRole('heading', { name: 'Projects' }).count()) === 1);
    await sheet.getByRole('button', { name: 'South office' }).click();
    await page.waitForFunction(() => !document.querySelector('[data-shell-mobile-menu]'), null, { timeout: 2_000 }).catch(() => {});
    await settle(page);
    report('390: the sheet closed: the bar rests again', (await bodyContract(page)).state === 'rest');
    report('390: a host level’s choice closes the sheet, the focus returns to the pill', (await page.getByRole('dialog').count()) === 0 && (await page.evaluate(() => document.activeElement?.hasAttribute('data-shell-menu-pill'))) === true);
    // the composer's focus
    await page.locator('#composer-input').focus();
    await settle(page);
    contract = await bodyContract(page);
    report('390: a focused composer: state composer, the pill hidden, its width 0px', contract.state === 'composer' && contract.menuWidth === '0px' && !(await pill.isVisible()), JSON.stringify(contract));
    await page.locator('#page-input').focus();
    await settle(page);
    contract = await bodyContract(page);
    report('390: another field without an on-screen keyboard: the bar rests again', contract.state === 'rest' && contract.menuWidth === `${pillWidth}px`, JSON.stringify(contract));
    await page.evaluate(() => document.body.classList.add('agent-modal-open'));
    report('390: body.agent-modal-open hides the bar', (await page.locator('[data-shell-bottom-bar]').evaluate((element) => getComputedStyle(element).visibility)) === 'hidden');
    await page.evaluate(() => {
      document.body.classList.remove('agent-modal-open');
      document.body.style.setProperty('--ddd-bottom-bar-lift', '40px');
    });
    await settle(page, 700);
    const lifted = await pill.boundingBox();
    report('390: --ddd-bottom-bar-lift raises the pill', lifted !== null && Math.round(800 - (lifted.y + lifted.height)) === 52, JSON.stringify(lifted));
    await page.evaluate(() => document.body.style.removeProperty('--ddd-bottom-bar-lift'));
    await page.setViewportSize({ width: 350, height: 800 });
    await settle(page, 400);
    report('350: the pill shows only its icon (48 px), its name stays', Math.round((await pill.boundingBox())?.width ?? 0) === 48 && (await pill.getAttribute('aria-label')) === 'Menu, 2 items waiting');
    await page.setViewportSize({ width: 1440, height: 900 });
    await settle(page, 500);
    contract = await bodyContract(page);
    report('390 → 1440: the attribute goes, the pill width is 0px', contract.state === null && contract.menuWidth === '0px', JSON.stringify(contract));
    report('390: no console error or hydration warning', problems.length === 0, problems.join(' | '));
    await context.close();
  }
} catch (error) {
  console.error(error);
  failed = true;
} finally {
  await browser.close();
}
if (failed) process.exit(1);
