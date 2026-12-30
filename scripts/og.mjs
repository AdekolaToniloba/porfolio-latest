/** Redraws the share images in public/og from the running site: `npm run build && npm start`, then `npm run og`. */
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:3000';
const shots = {
  home: '/?h=13',
  gigsecure: '/work/gigsecure?h=13',
  aether: '/work/aether?h=13',
  writing: '/writing',
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await context.addInitScript(() => localStorage.setItem('lagoon-invited-v2', 'seen'));
const images = await Promise.all(
  Object.entries(shots).map(async ([name, path]) => {
    const page = await context.newPage();
    const response = await page.goto(base + path, { waitUntil: 'networkidle' });
    if (!response.ok()) throw new Error(`${path} answered ${response.status()}`);
    if ((await page.content()).includes('Local draft'))
      throw new Error(`${path} shows a draft. Build without LAGOON_DRAFTS first.`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    return [name, await page.screenshot()];
  }),
);
await browser.close();
// Nothing is replaced unless every page was fit to publish.
for (const [name, png] of images)
  await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/og/${name}.jpg`);
