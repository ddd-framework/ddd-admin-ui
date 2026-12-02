// The animated background in a headless browser against `next start` (app/shell-background): assigning a new size to
// the canvas clears its drawing buffer, so while the loop runs every size change must be drawn inside the same
// ResizeObserver callback (after layout, before the paint); otherwise the cleared canvas is painted until the loop's
// next frame and the background flashes on every step of a window resize.
// Waits are on conditions, never fixed timeouts. Browser: CHROME_PATH, else the installed Google Chrome.
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2];
// software WebGL on a machine without a GPU (CI)
const launchOptions = { args: ['--enable-unsafe-swiftshader'] };
const browser = await chromium.launch(process.env.CHROME_PATH ? { ...launchOptions, executablePath: process.env.CHROME_PATH } : { ...launchOptions, channel: 'chrome' });
let failed = false;
const report = (label, passed, detail = '') => {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}${detail && !passed ? ` — ${detail}` : ''}`);
  if (!passed) failed = true;
};

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
  // counts the draw calls, and notes for every observer callback that changed the canvas size whether it also drew
  await page.addInitScript(() => {
    const probe = { draws: 0, sizeChanges: [] };
    window.__shaderProbe = probe;
    const drawArrays = WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays = function (...args) {
      probe.draws += 1;
      return drawArrays.apply(this, args);
    };
    const NativeResizeObserver = window.ResizeObserver;
    window.ResizeObserver = class extends NativeResizeObserver {
      constructor(callback) {
        super((entries, observer) => {
          const canvas = entries.map(entry => entry.target).find(target => target instanceof HTMLCanvasElement);
          if (!canvas) return callback(entries, observer);
          const sizeBefore = `${canvas.width}x${canvas.height}`;
          const drawsBefore = probe.draws;
          callback(entries, observer);
          const size = `${canvas.width}x${canvas.height}`;
          if (size !== sizeBefore) probe.sizeChanges.push({ size, drawn: probe.draws > drawsBefore });
        });
      }
    };
  });
  await page.goto(`${baseUrl}/shell-background`, { waitUntil: 'networkidle' });
  const hasCanvas = await page.waitForSelector('[data-shell-background-canvas] canvas', { state: 'attached', timeout: 15_000 }).then(() => true, () => false);
  report('shell background: the canvas is mounted', hasCanvas, 'no canvas: the browser gave no WebGL context');
  if (hasCanvas) {
    const loopDrawsFrames = async () => {
      const draws = await page.evaluate(() => window.__shaderProbe.draws);
      return page.waitForFunction(count => window.__shaderProbe.draws >= count + 2, draws, { timeout: 10_000 }).then(() => true, () => false);
    };
    report('shell background: the loop runs', await loopDrawsFrames());
    // width and height, height only, width only: each step changes the render size
    const viewports = [[1100, 800], [1100, 700], [900, 700], [1280, 900]];
    for (const [width, height] of viewports) {
      const seen = await page.evaluate(() => window.__shaderProbe.sizeChanges.length);
      await page.setViewportSize({ width, height });
      await page.waitForFunction(count => window.__shaderProbe.sizeChanges.length > count, seen);
    }
    const sizeChanges = await page.evaluate(() => window.__shaderProbe.sizeChanges);
    report(
      'shell background: every size change is drawn in the same resize callback while the loop runs',
      sizeChanges.length >= viewports.length && sizeChanges.every(change => change.drawn),
      JSON.stringify(sizeChanges),
    );
    report('shell background: the loop keeps running after the resizes', await loopDrawsFrames());
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
