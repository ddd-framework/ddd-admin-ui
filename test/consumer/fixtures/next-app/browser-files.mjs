// The ./files manager in a headless browser against `next start` (app/files-sticky): under a host's fixed top bar
// (--nav-h) the folder bar sticks right below that bar while the page scrolls past a long folder, embedded (the window
// scrolls the list) and in the page frame (the bar never slides under the top bar). Measured with
// getBoundingClientRect at 1280×520, not read from a class. On a phone (app/files-narrow, 360 and 390 px) the area
// head's write actions wrap and the page never scrolls sideways.
// Browser: CHROME_PATH, else the installed Google Chrome (playwright channel "chrome").
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
let failed = false;
const report = (label, passed, detail = '') => {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}${detail && !passed ? ` — ${detail}` : ''}`);
  if (!passed) failed = true;
};

const measure = async page =>
  page.evaluate(() => {
    const bar = document.querySelector('[data-file-folder-bar]');
    const topBar = document.querySelector('[data-host-top-bar]');
    return {
      barTop: bar ? bar.getBoundingClientRect().top : null,
      navBottom: topBar ? topBar.getBoundingClientRect().bottom : null,
      scrollY: window.scrollY,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    };
  });

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 520 } });

  await page.goto(`${baseUrl}/files-sticky?variant=embedded`, { waitUntil: 'networkidle' });
  await page.getByText('Long list file 60.pdf').first().waitFor();
  const before = await measure(page);
  report('embedded: the page is long enough to scroll past the bar', before.maxScroll > 600, JSON.stringify(before));
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(150);
  const scrolled = await measure(page);
  report(
    'embedded: after scrolling the folder bar sits right below the top bar',
    scrolled.scrollY >= 590 && scrolled.barTop !== null && Math.abs(scrolled.barTop - scrolled.navBottom) <= 1,
    JSON.stringify(scrolled)
  );
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  const bottom = await measure(page);
  report('embedded: still below the top bar at the end of the list', bottom.barTop !== null && Math.abs(bottom.barTop - bottom.navBottom) <= 1, JSON.stringify(bottom));

  await page.goto(`${baseUrl}/files-sticky`, { waitUntil: 'networkidle' });
  await page.getByText('Long list file 01.pdf').first().waitFor();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  const frame = await measure(page);
  report('page frame: the folder bar is never under the top bar', frame.barTop !== null && frame.barTop >= frame.navBottom - 1, JSON.stringify(frame));

  // a phone: the area head's write actions wrap, the page never scrolls sideways (360 and 390 px, head and page frame)
  for (const width of [360, 390]) {
    const phone = await browser.newPage({ viewport: { width, height: 844 } });
    for (const query of ['', '?head=0']) {
      await phone.goto(`${baseUrl}/files-narrow${query}`, { waitUntil: 'networkidle' });
      await phone.getByRole('button', { name: 'Upload files' }).first().waitFor();
      const layout = await phone.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        buttons: ['New folder', 'Upload folder', 'Upload files', 'Host action'].filter(name =>
          [...document.querySelectorAll('button')].some(button => button.textContent?.trim() === name && button.getBoundingClientRect().width > 0)
        ),
        outside: [...document.querySelectorAll('button')]
          .filter(button => {
            const box = button.getBoundingClientRect();
            return box.width > 0 && (box.right > window.innerWidth + 0.5 || box.left < -0.5);
          })
          .map(button => button.textContent?.trim()),
      }));
      const label = `${width} px${query === '' ? ' with the area head' : ' in the page frame'}`;
      report(`${label}: New folder, Upload folder, Upload files and the host action are shown`, layout.buttons.length === 4, JSON.stringify(layout.buttons));
      report(`${label}: no sideways page scroll`, layout.scrollWidth <= layout.innerWidth, JSON.stringify(layout));
      report(`${label}: no button outside the screen`, layout.outside.length === 0, JSON.stringify(layout.outside));
    }
    // the path of a folder: one line ("… › Brand › Logos"), the usage below it
    await phone.goto(`${baseUrl}/files-narrow?folder=${encodeURIComponent('/Brand/Logos')}`, { waitUntil: 'networkidle' });
    await phone.locator('[data-slot="file-path"] ol').first().waitFor();
    const crumbs = await phone.evaluate(() => {
      const list = document.querySelector('[data-slot="file-path"] ol');
      const shown = [...(list?.querySelectorAll('li') ?? [])].filter(item => item.getBoundingClientRect().width > 0 && item.textContent?.trim());
      return { height: list?.getBoundingClientRect().height ?? 0, shown: shown.map(item => item.textContent?.trim()) };
    });
    report(`${width} px: the path is one line, "… › Brand › Logos"`, crumbs.height <= 34 && crumbs.shown.join(' ') === '… Brand Logos', JSON.stringify(crumbs));
    // a search with words: the head collapses, the field, the place tabs and the first hits on the first screen
    await phone.goto(`${baseUrl}/files-narrow?search=1&folder=${encodeURIComponent('/Brand/Logos')}&sq=logo&sscope=folder`, { waitUntil: 'networkidle' });
    await phone.getByRole('option').first().waitFor();
    const searching = await phone.evaluate(() => {
      const field = document.querySelector('[data-slot="file-search"] input, [role="combobox"]');
      const tabs = document.querySelector('[data-slot="file-search-places"]');
      const option = document.querySelector('[role="option"]');
      return {
        fieldTop: field ? field.getBoundingClientRect().top : null,
        tabsBottom: tabs ? tabs.getBoundingClientRect().bottom : null,
        firstHitBottom: option ? option.getBoundingClientRect().bottom : null,
        headCollapsed: document.querySelector('[data-slot="file-area-header"]')?.hasAttribute('data-collapsed') ?? null,
        tabsFade: tabs ? getComputedStyle(tabs).maskImage || getComputedStyle(tabs).webkitMaskImage : null,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
      };
    });
    report(`${width} px searching: the head collapses`, searching.headCollapsed === true, JSON.stringify(searching));
    report(
      `${width} px searching: the field, the place tabs and the first hit stand on the first screen`,
      searching.fieldTop !== null && searching.fieldTop < 320 && searching.tabsBottom !== null && searching.firstHitBottom !== null && searching.firstHitBottom <= searching.innerHeight,
      JSON.stringify(searching)
    );
    report(`${width} px searching: the place tabs fade out at the right edge`, typeof searching.tabsFade === 'string' && searching.tabsFade.includes('gradient'), JSON.stringify(searching.tabsFade));
    report(`${width} px searching: no sideways page scroll`, searching.scrollWidth <= searching.innerWidth, JSON.stringify(searching));
    if (width === 390) {
      // a reload of a search URL without a place, a folder open: the folder ("Here") is searched; the next word writes it
      await phone.goto(`${baseUrl}/files-narrow?search=1&folder=${encodeURIComponent('/Brand/Logos')}&sq=logo`, { waitUntil: 'networkidle' });
      await phone.getByRole('option').first().waitFor();
      const selectedPlace = await phone.evaluate(() => document.querySelector('[data-slot="file-search-places"] [aria-selected="true"]')?.getAttribute('data-place') ?? null);
      report('reload without a place: the open folder is searched', selectedPlace === 'folder', String(selectedPlace));
      await phone.locator('[data-slot="file-search-field"] input').fill('logos');
      await phone.waitForFunction(() => new URL(window.location.href).searchParams.get('sq') === 'logos', null, { timeout: 5000 }).catch(() => undefined);
      const written = new URL(phone.url()).searchParams;
      report('typing writes the place to the URL (sscope)', written.get('sscope') === 'folder' && written.get('sq') === 'logos', phone.url());
    }
    await phone.close();
  }
} finally {
  await browser.close();
}
if (failed) process.exit(1);
