import { readFileSync } from 'node:fs';
import { expect, hasFound, live, noTicket, test } from './helpers';

test.beforeEach(({ page }) => noTicket(page));

test('the homepage reads without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByText('I’m a frontend engineer in Lagos.')).toBeVisible();
  await expect(page.locator('.sea-still img')).toBeVisible();
  await expect(page.locator('#p-gigsecure').getByRole('link', { name: 'Case study' })).toHaveAttribute(
    'href',
    '/work/gigsecure',
  );
  await context.close();
});

test('the engine starts, and the sun moves with the keyboard', async ({ page }) => {
  await page.goto('/?h=13');
  await live(page);
  const sun = page.getByRole('slider', { name: /Time over Lagos/ });
  await sun.focus();
  await sun.press('End');
  await expect(page.locator('#clock time')).toHaveText('23:00');
  await expect(sun).toHaveClass(/moon/);
  await page.locator('#now').click();
  await expect(page.locator('#now')).toBeHidden();
  expect(page.url()).not.toContain('h=');
});

test('the clock offers four lights', async ({ page }) => {
  await page.goto('/?h=13');
  await live(page);
  await page.locator('#clock').click();
  await page.getByRole('button', { name: 'Sunset' }).click();
  await expect(page.locator('#clock time')).toHaveText('18:30');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('CV link downloads a PDF', async ({ page }) => {
  await page.goto('/');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download CV' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('Toni-Adekola-CV.pdf');
  expect(
    readFileSync(await file.path())
      .subarray(0, 5)
      .toString(),
  ).toBe('%PDF-');
});

test('a case study opens, and Back returns to the same link', async ({ page }) => {
  await page.goto('/');
  await live(page);
  const link = page.locator('#p-aether').getByRole('link', { name: 'Case study' });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await link.click();
  await expect(page.locator('h1')).toHaveText('Aether');
  await expect(page).toHaveURL('/work/aether');
  await expect(page.locator('h1')).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
});

test('Back also works after a reload of the case study', async ({ page }) => {
  await page.goto('/');
  await live(page);
  const link = page.locator('#p-gigsecure').getByRole('link', { name: 'Case study' });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await link.click();
  await expect(page.locator('h1')).toHaveText('GigSecure');
  await page.reload();
  await page.goBack();
  await expect(link).toBeInViewport();
});

test('project sites open in a new tab, and case studies in this one', async ({ page }) => {
  await page.goto('/');
  const links = await page
    .locator('#work a[href]')
    .evaluateAll((all) => all.map((a) => [a.getAttribute('href')!, a.getAttribute('target')]));
  const outside = links.filter(([href]) => href!.startsWith('http'));
  const inside = links.filter(([href]) => href!.startsWith('/work/'));
  expect(outside.length).toBeGreaterThan(0);
  expect(inside.length).toBeGreaterThan(0);
  for (const [href, target] of outside) expect(target, href!).toBe('_blank');
  for (const [href, target] of inside) expect(target, href!).toBeNull();
});

test('case studies and project anchors open directly', async ({ page }) => {
  await page.goto('/work/gigsecure');
  await expect(page.locator('h1')).toHaveText('GigSecure');
  await page.goto('/#p-cksi');
  await expect(page.locator('#p-cksi .actions a')).toBeInViewport();
});

test('work layout switches and is remembered', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones always use the full layout');
  await page.goto('/');
  await page.getByRole('button', { name: 'Index' }).click();
  await expect(page.locator('.portfolio')).not.toHaveClass(/voyage/);
  await page.getByRole('button', { name: /ERAD Investment preview/ }).click();
  await expect(page.locator('#p-erad')).toHaveClass(/selected/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Index' })).toHaveAttribute('aria-pressed', 'true');
});

test('the rider’s answer survives closing the form and the page', async ({ page }) => {
  await page.goto('/');
  const form = page.locator('.handset');
  await form.getByRole('button', { name: 'Two or three' }).click();
  await form.getByRole('button', { name: 'Close form' }).click();
  await expect(form.getByRole('status')).toHaveText('The rider is out on a delivery.');
  await page.reload();
  await expect(form.getByRole('status')).toHaveText('Welcome back. Saved answer: Two or three.');
});

test('payment demo tells the truth about each network', async ({ page }) => {
  await page.goto('/');
  const pay = page.locator('#pay');
  const send = pay.locator('.send');
  await send.click();
  await expect(pay).toHaveAttribute('data-state', 'done');
  await pay.locator('label', { hasText: 'None' }).click();
  await send.click();
  await expect(pay.locator('.status')).toContainText('Nothing has left your account');
  await pay.locator('label', { hasText: 'Slow' }).click();
  await send.click();
  await expect(pay).toHaveAttribute('data-state', 'stuck');
  await expect(pay).toHaveAttribute('data-state', 'done', { timeout: 8000 });
});

test('assessment survives a reload, and the gate opens after the fix', async ({ page }) => {
  await page.goto('/work/gigsecure');
  const quiz = page.locator('#quiz');
  await quiz.getByRole('button', { name: 'Just one' }).click();
  await expect(quiz.getByRole('status')).toContainText('1 of 3 saved');
  await quiz.getByRole('button', { name: 'Reload the page' }).click();
  await expect(quiz.getByRole('status')).toContainText('Reloaded. 1 of 3 saved');
  await expect(quiz).toBeInViewport();
  await expect(quiz.getByRole('button', { name: 'Just one' })).toHaveCount(0);
  await expect(quiz.locator('pre')).toContainText('"Just one"');
  // Each answer moves the focus to the next question, and the last one to the closing line.
  for (const left of [1, 0]) {
    const asked = await quiz.getByRole('heading').textContent();
    await quiz.locator('.opts button').first().press('Enter');
    await expect(quiz.getByRole('heading')).not.toHaveText(asked!);
    await expect(quiz.getByRole('heading')).toBeFocused();
    await expect(quiz.locator('.opts')).toHaveCount(left);
  }
  const run = page.locator('#gate-run');
  await run.scrollIntoViewIfNeeded();
  await expect(run).toHaveText('Fix it and rerun', { timeout: 10_000 });
  await run.click();
  await expect(page.locator('#gate')).toHaveClass(/open/, { timeout: 10_000 });
});

test('the build log streams, reconnects and finishes', async ({ page }) => {
  await page.goto('/work/aether');
  const stream = page.locator('.b-stream');
  await stream.evaluate((el) => {
    const seen: string[] = [];
    const messages: string[] = [];
    Object.assign(window, { seen, messages });
    const wire = document.querySelector('.b-wire code')!;
    new MutationObserver(() => messages.push(wire.textContent!)).observe(wire, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    new MutationObserver(() => seen.push(el.textContent!)).observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  const launch = page.getByRole('button', { name: 'Launch Deployment' });
  // By keyboard: Firefox is still gliding to the button when a pointer would press it.
  await launch.press('Enter');
  await expect(launch).toBeDisabled();
  await expect(launch).toBeEnabled({ timeout: 25_000 });
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
    'connecting',
    'connected',
    'disconnected',
    'connecting',
    'connected',
    'Complete: success',
    'disconnected',
  ]);
  await expect(page.locator('.b-log li')).toHaveText([
    'Fetching source',
    'pip install -r requirements.txt',
    'Pushing image',
  ]);
  await expect(page.locator('.b-wire code')).toContainText('"type":"complete"');
  // Aether ignores a log message without a time or a message.
  const messages = await page.evaluate(() => (window as unknown as { messages: string[] }).messages);
  const logs = messages.filter((m) => m.startsWith('{')).map((m) => JSON.parse(m));
  expect(logs.filter(({ type }) => type === 'log')).toHaveLength(3);
  for (const log of logs.filter(({ type }) => type === 'log')) {
    expect(Date.parse(log.timestamp)).not.toBeNaN();
    expect(log.message).toBeTruthy();
  }
  // Aether's own heading doesn't change when the build ends, and the page says so.
  await expect(page.locator('.b-status')).toHaveText('Build in progress. Streaming logs...');
});

test('the sample card flips and announces what is on its back', async ({ page }) => {
  await page.goto('/work/aether');
  const card = page.locator('.slab');
  const flip = page.getByRole('button', { name: 'Flip the card' });
  const showing = card.locator('.slab-face[aria-hidden="false"]');
  await expect(card).toHaveRole('status');
  await expect(showing).toHaveText('Health score 84');
  await flip.press('Enter');
  await expect(flip).toHaveAttribute('aria-pressed', 'true');
  await expect(showing).toHaveText('Detailed stats Issues found: 2 Analyzed: 6');
  await card.click();
  await expect(showing).toHaveText('Health score 84');
});

test('motion and sound choices persist', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause animation' }).click();
  await page.getByRole('button', { name: 'Sound effects' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sound effects' })).toHaveAttribute('aria-pressed', 'false');
});

test('no audio is downloaded until something makes a sound', async ({ page }) => {
  const audio: string[] = [];
  page.on('request', (r) => r.url().includes('/audio/') && audio.push(r.url()));
  await page.goto('/');
  await live(page);
  await page.mouse.wheel(0, 2500).catch(() => {});
  await page.waitForTimeout(600);
  expect(audio).toEqual([]);
});

test('works with storage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
  });
  await page.goto('/');
  await live(page);
  await page.locator('.deck .logbtn').click();
  await expect(page.locator('#log')).toBeVisible();
  await page.getByRole('button', { name: 'Random hint' }).click();
  await expect(page.locator('#hint-cost')).toContainText('1 hint used');
});

test('the magazine filters by topic and remembers it in the address', async ({ page }) => {
  await page.goto('/writing');
  const all = await page.locator('#stories li:visible').count();
  await page.getByRole('button', { name: 'Essays' }).click();
  expect(await page.locator('#stories li:visible').count()).toBeLessThan(all);
  expect(page.url()).toContain('topic=Essays');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Essays' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Show all entries' }).click();
  await expect(page.locator('#stories li:visible')).toHaveCount(all);
});

test('unknown pages are real 404s with a way home', async ({ page }) => {
  for (const path of ['/nope', '/work/nope', '/writing/nope']) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(404);
    await expect(page.locator('h1'), path).toHaveText('404');
  }
  await page.getByRole('link', { name: 'Back to shore' }).click();
  await expect(page.locator('#home')).toBeVisible();
});

test('nothing scrolls sideways', async ({ page }) => {
  for (const path of [
    '/',
    '/work/gigsecure',
    '/work/aether',
    '/writing',
    '/writing/reading-list',
    '/privacy',
    '/nope',
  ]) {
    await page.goto(path);
    await page.waitForTimeout(200);
    const spill = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(spill, path).toBeLessThanOrEqual(0);
  }
});

test('everything on the roof can be pressed', async ({ page }) => {
  await page.goto('/?h=13');
  await live(page);
  await page.getByRole('button', { name: 'Pause animation' }).click();
  for (const id of ['case', 'hat', 'horns', 'band']) {
    await page.locator(`#busctl [data-spot=${id}]`).click();
    await hasFound(page, id);
  }
});
