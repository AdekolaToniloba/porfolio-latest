import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

/**
 * Compares sections with the approved mockup in lagoon-v2, on a still frame with the light fixed.
 * Both sides load the original image files, so this measures layout and drawing, not compression.
 * The mockup links to the drafts, so build with them: `LAGOON_DRAFTS=1 npm run build`.
 */
/** The email address sits at most 0.17% off, from rounding its position to a fraction of a pixel. */
const LIMIT = 0.002;
const VIEWPORTS = [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 640],
];

const VIEWS = [
  {
    name: 'home',
    app: '/',
    mock: '/index.html',
    hash: '',
    // The mockup says answers survive closing the form, which GigSecure’s do not.
    // PrimOO's small letters are smaller than the mockup's, to tell its capitals apart.
    hide: '#p-gigsecure .project p,#p-primoo h3',
    parts: ['#top', '#work', '.details', '#about', '#contact'],
  },
  { name: 'lost', app: '/nope', mock: '/404.html', hash: '', parts: ['.lost'] },
  {
    name: 'gigsecure',
    app: '/work/gigsecure',
    mock: '/index.html',
    hash: '#/gigsecure',
    // The copy was rewritten after the mockup. Hiding it on both sides puts the rest at the same height.
    hide: '#gigsecure :is(.c-intro,.c-sec)',
    parts: ['#gigsecure .c-hero h1', '#gigsecure .c-hero .shot', '#gigsecure .next'],
  },
  {
    name: 'aether',
    app: '/work/aether',
    mock: '/index.html',
    hash: '#/aether',
    hide: '#aether :is(.c-intro,.c-sec,.flight)',
    parts: ['#aether .c-hero h1', '#aether .c-hero .shot', '#aether .next'],
  },
];

async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img')) {
      img.loading = 'eager';
      const original = new URL(img.currentSrc || img.src).searchParams.get('url');
      if (original) {
        img.removeAttribute('srcset');
        img.src = original;
      }
    }
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
  });
  await page.waitForTimeout(500);
}

async function difference(a: Buffer, b: Buffer) {
  const [x, y] = await Promise.all(
    [a, b].map((png) => sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })),
  );
  expect(Math.abs(x.info.height - y.info.height), 'height').toBeLessThanOrEqual(1);
  expect(x.info.width).toBe(y.info.width);
  const { width } = x.info;
  const height = Math.min(x.info.height, y.info.height);
  // A pixel counts when nothing within one pixel of it matches, so sub-pixel rounding doesn't.
  const near = (from: Buffer, to: Buffer) => (i: number, px: number, py: number) => {
    if (px < 0 || py < 0 || px >= width || py >= height) return false;
    const j = (py * width + px) * 3;
    return [0, 1, 2].every((c) => Math.abs(from[i + c] - to[j + c]) <= 32);
  };
  // Both ways round, so something missing counts as much as something added.
  const passes = [near(x.data, y.data), near(y.data, x.data)];
  const changed = [0, 0];
  for (let py = 0; py < height; py++)
    for (let px = 0; px < width; px++) {
      const i = (py * width + px) * 3;
      if (passes[0](i, px, py)) continue;
      passes.forEach((matches, way) => {
        if (![-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => matches(i, px + dx, py + dy)))) changed[way]++;
      });
    }
  return Math.max(...changed) / (width * height);
}

test('the comparison notices a thin line that is added or removed', async () => {
  const blank = sharp({ create: { width: 400, height: 200, channels: 3, background: '#fff' } }).png();
  const line = await sharp({ create: { width: 400, height: 2, channels: 3, background: '#000' } })
    .png()
    .toBuffer();
  const without = await blank.clone().toBuffer();
  const lined = await blank
    .clone()
    .composite([{ input: line, left: 0, top: 90 }])
    .toBuffer();
  expect(await difference(lined, without)).toBeCloseTo(0.01);
  expect(await difference(without, lined)).toBeCloseTo(0.01);
});

for (const [width, height] of VIEWPORTS)
  for (const view of VIEWS)
    for (const hour of view.name === 'home' ? [5.5, 13, 18.5, 23] : [13])
      test(`${view.name} at ${width}x${height}, ${hour}:00`, async ({ browser }, info) => {
        const context = await browser.newContext({
          viewport: { width, height },
          reducedMotion: 'reduce',
          deviceScaleFactor: 1,
          baseURL: info.project.use.baseURL,
        });
        await context.addInitScript(() => localStorage.setItem('lagoon-invited-v2', 'seen'));
        const [app, mock] = await Promise.all([context.newPage(), context.newPage()]);
        await Promise.all([
          open(app, `${view.app}?h=${hour}`),
          open(mock, `${info.project.metadata.mock}${view.mock}?h=${hour}${view.hash}`),
        ]);
        if (view.hide)
          for (const page of [app, mock]) await page.addStyleTag({ content: `${view.hide}{display:none}` });
        const report: string[] = [];
        for (const [i, part] of view.parts.entries()) {
          // Sticky, so it would land somewhere arbitrary in a section taller than the window.
          if (i)
            for (const page of [app, mock])
              await page.addStyleTag({ content: '.nav,.skip{visibility:hidden!important}' });
          const [a, b] = [await app.locator(part).screenshot(), await mock.locator(part).screenshot()];
          const changed = await difference(a, b);
          if (changed > LIMIT) {
            report.push(`${part} ${(changed * 100).toFixed(2)}%`);
            const file = info.outputPath(part.replace(/\W+/g, ''));
            await sharp(a).toFile(`${file}-app.png`);
            await sharp(b).toFile(`${file}-mock.png`);
          }
        }
        expect(report).toEqual([]);
        await context.close();
      });
