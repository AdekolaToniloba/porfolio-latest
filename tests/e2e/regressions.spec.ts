import { expect, hasFound, live, noTicket, saved, test } from './helpers';

/** One test for each bug an outside review found. */
const voyage = (got: string[]) =>
  JSON.stringify({ got, clues: [], rot: [2, 1, 3, 2], ending: '', scar: false });
const ALL =
  'drums dawn case hat horns band snail wano forgotten ice skybell imu quake room threads records elbaf seal lost'.split(
    ' ',
  );

test('Back returns to the project that was on show in the Index', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.getByRole('button', { name: 'Index' }).click();
  await page.getByRole('button', { name: /Aether preview/ }).click();
  await page.locator('#art-aether').click();
  await expect(page.locator('h1')).toHaveText('Aether');
  await page.reload();
  await page.goBack();
  await expect(page.locator('#p-aether')).toHaveClass(/selected/);
  await expect(page.locator('#art-aether')).toBeFocused();
});

test('an open clock does not follow the visitor to another page', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.locator('#p-aether').getByRole('link', { name: 'Case study' }).press('Enter');
  await expect(page.locator('h1')).toHaveText('Aether');
  await page.goBack();
  await live(page);
  await page.locator('#clock').press('Enter');
  await expect(page.locator('#light')).toBeVisible();
  await page.goForward();
  await expect(page.locator('h1')).toHaveText('Aether');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('an hour picked before the engine arrives still counts, and the birds sleep at night', async ({
  page,
}) => {
  await noTicket(page);
  const html = await (await page.request.get('/')).text();
  const held: Array<() => void> = [];
  await page.route('**/_next/static/chunks/*.js', async (route) => {
    if (!html.includes(new URL(route.request().url()).pathname))
      await new Promise<void>((go) => held.push(go));
    await route.continue();
  });
  await page.goto('/?h=23');
  await page.waitForLoadState('load');
  await page.locator('#clock').click();
  await expect(page.locator('#light')).toBeVisible();
  await expect(page.locator('.hero.live')).toHaveCount(0);
  await page.getByRole('button', { name: 'Sunset' }).click();
  await page.locator('#skybell').click();
  await expect(page.locator('#light')).toContainText('The birds are asleep');
  await page.keyboard.press('Escape');
  held.forEach((go) => go());
  await live(page);
  await expect(page.locator('#clock time')).toHaveText('18:30');
});

test('the way up works without the engine', async ({ page }) => {
  await noTicket(page);
  await page.addInitScript((v) => localStorage.setItem('laftel-run-1', v), voyage(['seal']));
  const html = await (await page.request.get('/')).text();
  await page.route('**/_next/static/chunks/*.js', (route) =>
    html.includes(new URL(route.request().url()).pathname) ? route.continue() : new Promise(() => {}),
  );
  await page.goto('/#contact');
  await expect(page.locator('#seal')).toHaveClass(/unlocked/);
  await page.locator('#seal').press('Enter');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('#top')).toBeFocused();
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('the lagoon starts without its lettering font', async ({ browser }) => {
  const page = await browser.newPage();
  await page.route('**/anybody.woff2', (route) => route.abort());
  await page.goto('/');
  await live(page);
  await page.goto('/nope');
  await expect
    .poll(() =>
      page
        .locator('#sea')
        .evaluate(
          (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(c.width / 2, c.height - 9, 1, 1).data[3],
        ),
    )
    .toBe(255);
  await page.close();
});

test('two tabs share one voyage', async ({ page, context }) => {
  await noTicket(page);
  const other = await context.newPage();
  await noTicket(other);
  await page.goto('/');
  await other.goto('/');
  await live(page);
  await live(other);
  await page.locator('#wano').press('Enter');
  await hasFound(page, 'wano');
  await expect(other.locator('.deck .logbtn')).toContainText('1/19');
  await other.locator('#busctl [data-spot=hat]').press('Enter');
  await hasFound(other, 'hat');
  expect((await saved(page)).got).toEqual(['wano', 'hat']);
});

test('the voyage survives the swordsman when storage is blocked', async ({ page }) => {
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
  await page.locator('#wano').press('Enter');
  const count = page.locator('.deck .logbtn');
  await expect(count).toContainText('1/19');
  await count.press('Enter');
  for (let i = 0; i < 18; i++)
    await page.locator('#log').getByRole('button', { name: 'Random hint' }).press('Enter');
  await page
    .getByRole('button', { name: /Ask the swordsman/ })
    .last()
    .press('Enter');
  await page.locator('.compass').click();
  await page.getByRole('link', { name: 'Selected work' }).click();
  await expect(count).toContainText('2/19');
  await expect(page.locator('#work h2').first()).toBeInViewport();
  await count.press('Enter');
  await expect(page.locator('#hint-cost')).toContainText('18 hints used');
  expect(page.url()).not.toContain('laftel');
});

test('the last discovery opens the map even when the crossing is instant', async ({ page }) => {
  await noTicket(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(
    (v) => localStorage.setItem('laftel-run-1', v),
    voyage(ALL.filter((id) => id !== 'seal')),
  );
  await page.goto('/');
  await live(page);
  await page.locator('#seal').press('Enter');
  // Slow down everything the last stroke would download.
  await expect(page.locator('#board')).toBeVisible();
  await page.route('**/_next/static/chunks/*.js', async (route) => {
    await new Promise((go) => setTimeout(go, 1200));
    await route.continue();
  });
  for (const point of ['1', '3', '5', '2', '4', '1'])
    await page.locator('#board').getByRole('button', { name: point }).press('Enter');
  await expect(page.locator('#log')).toBeVisible();
  expect((await saved(page)).got).toHaveLength(19);
});

test('the print waits for its lettering before it can be saved or scratched', async ({ page }) => {
  await noTicket(page);
  await page.addInitScript(
    (v) => localStorage.setItem('laftel-run-1', v),
    JSON.stringify({ got: ALL, clues: [], rot: [0, 0, 0, 0], ending: '', scar: false }),
  );
  let arrive = () => {};
  const held = new Promise<void>((go) => (arrive = go));
  await page.route('**/bangers.woff2', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/?hunt=1');
  await page.getByRole('button', { name: 'Steer to the crossing' }).press('Enter');
  await expect(page.locator('#poster')).toBeDisabled();
  await expect(page.locator('#scar')).toBeDisabled();
  // A disabled button still hears the pointer, so hold it for longer than the scratch takes.
  const box = (await page.locator('#scar').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3300);
  await page.mouse.up();
  await expect(page.locator('#spread')).toHaveAttribute('data-emperor', 'luffy');
  arrive();
  await expect(page.locator('#poster')).toBeEnabled();
  await expect(page.locator('#scar')).toBeEnabled();
});

test('answers cleared before the fade ends stay cleared, and still count as forgotten', async ({ page }) => {
  await page.goto('/work/gigsecure');
  const quiz = page.locator('#quiz');
  await quiz.scrollIntoViewIfNeeded();
  await quiz.evaluate((el) => {
    const press = (text: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent!.includes(text))!.click();
    press('Just one');
    press('Clear answers');
    press('Just one');
  });
  await hasFound(page, 'forgotten');
  await expect(quiz.getByRole('status')).toContainText('When does a form die?');
  expect(await page.evaluate(() => localStorage.getItem('assessment-demo'))).toBeNull();
});

test('opening the map uses up the invitation', async ({ page }) => {
  await page.goto('/');
  await live(page);
  await page.locator('.deck .logbtn').click();
  await page.locator('#log-x').click();
  await page.waitForTimeout(3200);
  await expect(page.locator('.hunt-ticket')).toBeHidden();
});

test('pausing clears the petals', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await page.locator('#wano').press('Enter');
  await expect(page.locator('.petal')).toHaveCount(34);
  await page.getByRole('button', { name: 'Pause animation' }).press('Enter');
  await expect(page.locator('.petal')).toHaveCount(0);
});

test('a linked slider stays in the Tab order', async ({ page }) => {
  await page.goto('/#orb');
  await expect(page.locator('#orb')).toBeFocused();
  await expect(page.locator('#orb')).toHaveAttribute('tabindex', '0');
});

test('a sound that failed to download is tried again', async ({ page }) => {
  await noTicket(page);
  let tries = 0;
  await page.route('**/audio/dial.mp3', (route) =>
    ++tries === 1 ? route.fulfill({ status: 503 }) : route.continue(),
  );
  await page.goto('/');
  await page.locator('#wano').click();
  await expect.poll(() => tries).toBe(1);
  await page.waitForTimeout(200);
  await page.locator('.deck .logbtn').press('Enter');
  await page.locator('#log .listen').first().press('Enter');
  await expect.poll(() => tries).toBeGreaterThan(1);
});

test('pausing settles work that was halfway through its entrance', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  const deck = page.locator('#loan-gallery');
  await deck.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.85, behavior: 'instant' }),
  );
  const rise = () => deck.evaluate((el) => parseFloat(el.style.getPropertyValue('--payday')));
  await expect.poll(rise).toBeGreaterThan(1);
  await page
    .locator('.pause')
    .first()
    .evaluate((el: HTMLElement) => el.click());
  await expect.poll(rise).toBe(0);
});

test('Back restores the layout each visit had', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.getByRole('button', { name: 'Index' }).click();
  await page.getByRole('button', { name: /Aether preview/ }).click();
  await page.locator('#art-aether').click();
  await expect(page.locator('h1')).toHaveText('Aether');
  await page.getByRole('link', { name: 'Work', exact: true }).click();
  await page.getByRole('button', { name: 'Waves' }).click();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Aether');
  await page.goBack();
  await expect(page.locator('.portfolio')).not.toHaveClass(/voyage/);
  await expect(page.locator('#art-aether')).toBeFocused();
});

test('dawn picked before the engine arrives is still a discovery', async ({ page }) => {
  await noTicket(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const html = await (await page.request.get('/')).text();
  const held: Array<() => void> = [];
  await page.route('**/_next/static/chunks/*.js', async (route) => {
    if (!html.includes(new URL(route.request().url()).pathname))
      await new Promise<void>((go) => held.push(go));
    await route.continue();
  });
  await page.goto('/?h=13');
  await page.locator('#clock').click();
  await page.getByRole('button', { name: 'Dawn' }).click();
  await expect(page.locator('#light')).toBeHidden();
  held.splice(0).forEach((go) => go());
  await live(page);
  await page.waitForTimeout(100);
  held.splice(0).forEach((go) => go());
  await hasFound(page, 'dawn');
});

test('progress that no longer fits in storage survives the detour', async ({ page }) => {
  await noTicket(page);
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('laftel') && localStorage.getItem('full'))
        throw new DOMException('Full', 'QuotaExceededError');
      write.call(this, key, value);
    };
  });
  await page.goto('/');
  await live(page);
  await page.locator('#wano').press('Enter');
  await hasFound(page, 'wano');
  await page.evaluate(() => localStorage.setItem('full', '1'));
  const roof = page.locator('#busctl [data-spot=hat]');
  await roof.press('Enter');
  const count = page.locator('.deck .logbtn');
  await expect(count).toContainText('2/19');
  await count.press('Enter');
  for (let i = 0; i < 17; i++)
    await page.locator('#log').getByRole('button', { name: 'Random hint' }).press('Enter');
  await page
    .getByRole('button', { name: /Ask the swordsman/ })
    .last()
    .press('Enter');
  await page.locator('.compass').click();
  await page.getByRole('link', { name: 'Back to shore' }).click();
  await expect(count).toContainText('3/19');
});

test('a new voyage in one tab starts afresh in the other', async ({ page, context }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.locator('#wano').press('Enter');
  await hasFound(page, 'wano');
  const horn = page.locator('#horn');
  for (let i = 0; i < 4; i++) await horn.press('Enter');
  const other = await context.newPage();
  await noTicket(other);
  await other.goto('/?hunt=1');
  await other.getByRole('button', { name: 'Start a new voyage' }).click();
  await other.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.deck .logbtn')).not.toContainText('/19');
  await horn.press('Enter');
  await page.waitForTimeout(300);
  expect((await saved(page)).got).toEqual([]);
});

test('a finished hunt does not open its map on the next page', async ({ page }) => {
  await noTicket(page);
  await page.addInitScript(
    (v) => localStorage.getItem('laftel-run-1') ?? localStorage.setItem('laftel-run-1', v),
    voyage(ALL.filter((id) => id !== 'wano')),
  );
  await page.goto('/');
  await live(page);
  await page.locator('#wano').press('Enter');
  await hasFound(page, 'wano');
  await page.locator('#p-aether').getByRole('link', { name: 'Case study' }).press('Enter');
  await expect(page.locator('h1')).toHaveText('Aether');
  await page.waitForTimeout(1800);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('playing the notebook under reduced motion keeps its captions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/aether');
  await page.getByRole('button', { name: 'Play animation' }).click();
  await page.locator('.flight').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  for (const caption of ['.f-a', '.f-b'])
    expect(await page.locator(`.flight ${caption}`).evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
});
