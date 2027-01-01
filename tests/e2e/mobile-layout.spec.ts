import { expect, live, noTicket, test } from './helpers';

test.use({ hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

test('the hunt invitation stays on the first screen through rotation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?invite=1&h=23');
  await live(page);
  const ticket = page.locator('.hunt-ticket');
  await expect(ticket).toBeVisible({ timeout: 6000 });
  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(ticket).toBeInViewport({ ratio: 1 });
    await expect(ticket.locator('.ticket-open')).toBeInViewport({ ratio: 1 });
    await expect(ticket.locator('.ticket-close')).toBeInViewport({ ratio: 1 });
  }
  await ticket.locator('.ticket-open').tap();
  await expect(page.locator('dialog[open]')).toBeVisible();
});

test('the sun and moon clear the name at both ends of the arc', async ({ page }) => {
  await noTicket(page);
  await page.goto('/?h=13');
  await live(page);
  const orb = page.locator('#orb');
  for (const [width, height] of [
    [360, 640],
    [375, 667],
    [412, 740],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    for (const key of ['Home', 'End']) {
      await orb.press(key);
      await expect
        .poll(() =>
          orb.evaluate((el) => {
            const name = document.querySelector('.skyline .ln')!;
            return name.getBoundingClientRect().top - el.getBoundingClientRect().bottom;
          }),
        )
        .toBeGreaterThan(0);
    }
  }
});

test('the entire puzzle and its controls fit on short screens', async ({ page }) => {
  await noTicket(page);
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/?h=13');
  await live(page);
  const trial = page.locator('#trial');
  for (const id of ['seal', 'elbaf', 'skybell', 'threads', 'records', 'room']) {
    if (id === 'room') {
      await page.locator('#compact').tap();
      await page.locator('#waves').tap();
      await page.locator('#room-invite').tap();
    } else {
      await page.locator('#' + id).tap();
    }
    await expect(trial.locator('#board.' + id)).toBeVisible();
    for (const [width, height] of [
      [320, 568],
      [932, 430],
      [568, 320],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(trial).toBeInViewport({ ratio: 1 });
      await expect
        .poll(
          () =>
            trial.evaluate((el) =>
              Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
            ),
          { message: id + ' at ' + width },
        )
        .toBe(0);
      if (id === 'seal') await expect(page.locator('#skip-seal')).toBeInViewport({ ratio: 1 });
      if (id === 'elbaf') {
        const distance = await trial.locator('#board button').evaluateAll((buttons) => {
          const circles = buttons.map((b) => b.getBoundingClientRect());
          return Math.min(
            ...circles.flatMap((a, i) => circles.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))),
          );
        });
        expect(distance).toBeGreaterThan(44);
      }
    }
    await trial.getByRole('button', { name: 'Close', exact: true }).tap();
    await expect(trial).toBeHidden();
  }
});

test('Aether reserves space below navigation for the notebook filename', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/work/aether');
  const flight = page.locator('#flight');
  await flight.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(flight.locator('.f-a')).toBeInViewport({ ratio: 1 });
  const gap = await flight.evaluate((el) => {
    const label = el.querySelector('.f-a')!.getBoundingClientRect();
    const nav = document.querySelector('#nav')!.getBoundingClientRect();
    const paper = el.querySelector('svg')!.getBoundingClientRect();
    return Math.min(label.top - nav.bottom, paper.top - label.bottom);
  });
  expect(gap).toBeGreaterThanOrEqual(0);
});
