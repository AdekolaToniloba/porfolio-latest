/** Checks what a first visit downloads against the budgets: `npm run build && npm start`, then `npm run budgets`. */
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3000';
// Scripts the document itself asks for are `js`. Whatever hydration fetches afterwards is `later`.
const LIMITS = { css: 30, js: 160, font: 100, audio: 0, total: 400 };
const PATHS = ['/', '/work/gigsecure', '/work/aether', '/writing', '/privacy'];

const browser = await chromium.launch();
let over = false;
for (const [device, viewport] of Object.entries({
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 },
}))
  for (const path of PATHS) {
    const page = await browser.newPage({ viewport });
    const kb = { css: 0, js: 0, later: 0, font: 0, image: 0, audio: 0, other: 0 };
    const jobs = [];
    const problems = [];
    const document = await fetch(base + path);
    if (!document.ok) problems.push(`${document.status} ${path}`);
    const html = await document.text();
    page.on('requestfailed', (request) => problems.push(`${request.failure()?.errorText} ${request.url()}`));
    page.on('response', (response) => {
      if (!response.url().startsWith(base)) return;
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
      // 206 is how browsers fetch audio.
      if (![200, 206].includes(response.status())) return;
      jobs.push(
        response.body().then(
          (body) => {
            const type = response.headers()['content-type'] ?? '';
            const kind = /css/.test(type)
              ? 'css'
              : /javascript/.test(type)
                ? html.includes(new URL(response.url()).pathname)
                  ? 'js'
                  : 'later'
                : /font/.test(type)
                  ? 'font'
                  : /audio/.test(type)
                    ? 'audio'
                    : /image/.test(type)
                      ? 'image'
                      : 'other';
            kb[kind] +=
              (/text|javascript|svg|json|x-component/.test(type) ? gzipSync(body).length : body.length) /
              1024;
          },
          () => problems.push(`could not read ${response.url()}`),
        ),
      );
    });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await Promise.all(jobs);
    const total = Object.values(kb).reduce((a, b) => a + b, 0);
    const failed = Object.entries(LIMITS).filter(([k, max]) => (k === 'total' ? total : kb[k]) > max);
    over ||= failed.length > 0 || problems.length > 0;
    console.log(
      `${failed.length || problems.length ? '✗' : '✓'} ${device.padEnd(8)}${path.padEnd(18)}`,
      Object.entries({ ...kb, total })
        .map(([k, v]) => `${k} ${v.toFixed(1)}`)
        .join('  '),
      failed.map(([k, max]) => `over: ${k} > ${max} KB`).join(', '),
      problems.join(', '),
    );
    await page.close();
  }
await browser.close();
process.exitCode = over ? 1 : 0;
