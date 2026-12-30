import type { Page } from '@playwright/test';
import { expect, hasFound, live, noTicket, saved, test } from './helpers';

const press = (page: Page, name: string | RegExp) =>
  page.locator('#board').getByRole('button', { name }).click();
const trialClosed = (page: Page) => expect(page.locator('#trial')).toHaveCount(0, { timeout: 6000 });

const HUNT_IDS =
  'drums dawn case hat horns band snail wano forgotten ice skybell imu quake room threads records elbaf seal lost'.split(
    ' ',
  );

/** Turns each stone to its bearing, lands, and waits for the print. */
async function land(page: Page) {
  const stones = page.locator('#stones button');
  for (let i = 0; i < 4; i++)
    for (
      let turn = 0;
      turn < 4 && !(await stones.nth(i).getAttribute('aria-label'))!.includes('Aligned');
      turn++
    )
      await stones.nth(i).click();
  await page.getByRole('button', { name: 'Steer to the crossing' }).click();
  await expect(page.locator('#spread')).toBeVisible();
}

const start = (page: Page, voyage: object) =>
  page.addInitScript((v) => {
    if (!localStorage.getItem('laftel-run-1')) localStorage.setItem('laftel-run-1', JSON.stringify(v));
  }, voyage);

test('all nineteen discoveries can be made by hand, and end with Luffy, then Shanks', async ({ page }) => {
  test.setTimeout(150_000);
  await noTicket(page);
  await page.goto('/?h=13');
  await live(page);

  // On the roof
  // Real clicks, on a boat that has been asked to hold still.
  await page.getByRole('button', { name: 'Pause animation' }).click();
  for (const id of ['case', 'hat', 'horns', 'band']) {
    await page.locator(`#busctl [data-spot=${id}]`).click();
    await hasFound(page, id);
  }
  await page.getByRole('button', { name: 'Play animation' }).click();
  const horn = page.locator('#horn');
  await horn.focus();
  for (let i = 0; i < 5; i++) await horn.press('Enter');
  await hasFound(page, 'drums');

  // At the edge of the bay
  for (let i = 0; i < 9; i++) await horn.press('ArrowLeft');
  await expect(page.locator('.fault')).toBeAttached();
  await horn.press('Enter');
  await hasFound(page, 'quake');

  // In the sky
  await page.locator('#skybell').click();
  for (let i = 0; i < 3; i++) await press(page, 'Ring the golden bell');
  await hasFound(page, 'skybell');
  await trialClosed(page);
  const sun = page.locator('#orb');
  await sun.press('End');
  await page.getByRole('button', { name: 'Examine the empty throne' }).click();
  await hasFound(page, 'imu');
  await sun.press('Home');
  await hasFound(page, 'dawn');

  // In the work
  for (const name of ['Index', 'Waves']) await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('button', { name: 'ROOM' }).click();
  for (const [a, b] of [
    [0, 3],
    [1, 2],
  ]) {
    await page.locator('#board button').nth(a).click();
    await page.locator('#board button').nth(b).click();
  }
  await hasFound(page, 'room');
  await trialClosed(page);
  await page.locator('#pay label', { hasText: 'Slow' }).click();
  await page.locator('#pay .send').click();
  await hasFound(page, 'snail');

  // In About and Writing
  await page.locator('#wano').click();
  await hasFound(page, 'wano');
  await page.locator('#elbaf').click();
  for (const name of [/^Root 1/, /^Fork 2/, /^Branch 5/, /^Crown/]) await press(page, name);
  await hasFound(page, 'elbaf');
  await trialClosed(page);
  await page.locator('#threads').click();
  for (const string of [1, 6, 2, 5, 3, 4]) await press(page, `Cut string ${string}`);
  await hasFound(page, 'threads');
  await trialClosed(page);
  await page.locator('#records').click();
  // Lit: Edison and York. Each press flips a pair.
  for (const name of [/^Shaka/, /^Pythagoras/]) await press(page, name);
  await hasFound(page, 'records');
  await trialClosed(page);

  // In the case study
  await page.goto('/work/gigsecure');
  await page.locator('#quiz').getByRole('button', { name: 'Just one' }).click();
  await expect(page.locator('.q-status')).toContainText('1 of 3');
  await page.locator('#q-clear').click();
  await hasFound(page, 'forgotten');
  const gate = page.locator('#gate-run');
  await gate.scrollIntoViewIfNeeded();
  await expect(gate).toHaveText('Fix it and rerun', { timeout: 10_000 });
  await gate.click();
  await expect(gate).toHaveText('Run it again', { timeout: 10_000 });
  await gate.click();
  await expect.poll(async () => (await saved(page)).got, { timeout: 10_000 }).toContain('ice');

  // With the swordsman
  await page.goto('/swords/wrong-turn');
  await page.locator('.compass').click();
  const [request] = await Promise.all([
    page.waitForRequest((r) => r.isNavigationRequest()),
    page.getByRole('link', { name: 'Back to shore' }).click(),
  ]);
  expect(new URL(request.url()).search).toBe('');
  await hasFound(page, 'lost');

  // Under the page
  await live(page);
  await page.locator('#seal').click();
  for (const point of ['1', '3', '5', '2', '4', '1']) await press(page, point);
  await hasFound(page, 'seal');
  await expect(page.locator('#passage')).toBeVisible();
  await expect(page.locator('#log')).toBeVisible({ timeout: 10_000 });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect((await saved(page)).got).toHaveLength(19);

  await land(page);
  await expect(page.locator('#spread')).toHaveAttribute('data-emperor', 'luffy');
  expect((await saved(page)).ending).toBe('luffy');

  await expect(page.locator('#scar')).toBeEnabled();
  await page.locator('#scar').focus();
  await page.keyboard.down('Enter');
  await expect(page.locator('#spread')).toHaveAttribute('data-emperor', 'shanks', { timeout: 6000 });
  await page.keyboard.up('Enter');
  expect((await saved(page)).scar).toBe(true);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save print' }).click();
  expect((await download).suggestedFilename()).toBe('laftel-shanks.png');
  await page.locator('#spread').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Red hair' })).toBeVisible();
});

for (const [ending, extra] of [
  ['buggy', { clues: ['ice'], all: false }],
  ['blackbeard', { clues: HUNT_IDS, all: true }],
] as const)
  test(`hints lead to ${ending}`, async ({ page }) => {
    await noTicket(page);
    await start(page, { got: HUNT_IDS, rot: [2, 1, 3, 2], ending: '', scar: false, ...extra });
    await page.goto('/?hunt=1');
    await land(page);
    await expect(page.locator('#spread')).toHaveAttribute('data-emperor', ending);
  });

test('hints cost something, and a new voyage keeps other preferences', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Sound effects' }).click();
  await page.locator('.deck .logbtn').click();
  await expect(page.locator('.redacted')).toHaveCount(19);
  await page.getByRole('button', { name: 'Random hint' }).click();
  await expect(page.locator('#latest .tip')).toBeFocused();
  await page.getByRole('button', { name: 'Reveal all hints' }).click();
  await expect(page.locator('#caution').getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.locator('#caution').getByRole('button', { name: 'Reveal all hints' }).click();
  await expect(page.locator('#hint-cost')).toContainText('Open book');
  await page.getByRole('button', { name: 'Start a new voyage' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.redacted')).toHaveCount(19);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sound effects' })).toHaveAttribute('aria-pressed', 'false');
});

test('a clue leads to its place', async ({ page }) => {
  await noTicket(page);
  await start(page, { got: [], clues: ['ice', 'elbaf', 'hat'], rot: [2, 1, 3, 2] });
  await page.goto('/?hunt=1');
  await page.getByRole('button', { name: /pink one on the roof/ }).click();
  await expect(page.locator('#bus-fold [data-spot=hat]')).toBeFocused();
  await page.getByRole('button', { name: /Tap Elbaf in About/ }).click();
  await expect(page.locator('#elbaf')).toBeFocused();
  await expect(page.locator('#elbaf')).toBeInViewport();
});

test('the seal can be drawn in one stroke, and the crossing skipped', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.locator('#seal').click();
  const box = (await page.locator('#board').boundingBox())!;
  const at = (i: number) => {
    const a = (((i * 2) % 5) * 2 * Math.PI) / 5;
    return [
      box.x + box.width * (0.5 + 0.36 * Math.sin(a)),
      box.y + box.height * (0.5 - 0.36 * Math.cos(a)),
    ] as const;
  };
  await page.mouse.move(...at(0));
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(...at(i), { steps: 12 });
  await page.mouse.up();
  await hasFound(page, 'seal');
  await page.getByRole('button', { name: 'Skip crossing' }).click();
  await expect(page.locator('#passage')).toHaveCount(0);
  await expect(page.locator('#top')).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('nobody has to solve the seal to reach the top', async ({ page }) => {
  await noTicket(page);
  await page.goto('/');
  await live(page);
  await page.locator('#seal').click();
  await page.getByRole('button', { name: 'Go to the top without solving' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('the invitation appears once', async ({ page }) => {
  await page.goto('/');
  const ticket = page.locator('.hunt-ticket');
  await expect(ticket).toBeVisible({ timeout: 6000 });
  await page.keyboard.press('Escape');
  await expect(ticket).toBeHidden();
  await page.reload();
  await page.waitForTimeout(3000);
  await expect(ticket).toBeHidden();
});
