import AxeBuilder from '@axe-core/playwright';
import { expect, live, noTicket, test } from './helpers';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page }) => noTicket(page));

const scan = async (page: Parameters<typeof live>[0]) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .slice(0, 4)
        .map((n) => n.target.join(' '))
        .join(', ')}`,
  );
};

for (const path of [
  '/?h=5.5',
  '/?h=13',
  '/?h=18.5',
  '/?h=23',
  '/work/gigsecure',
  '/work/aether',
  '/writing',
  '/writing/reading-list',
  '/privacy',
  '/nope?h=13',
])
  test(`axe finds nothing on ${path}`, async ({ page }) => {
    await page.goto(path);
    if (path.startsWith('/?')) await live(page);
    expect(await scan(page)).toEqual([]);
  });

test('axe finds nothing in the log, a puzzle or the clock', async ({ page }) => {
  await page.goto('/?h=13');
  await live(page);
  await page.locator('.deck .logbtn').click();
  await expect(page.locator('#log')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.locator('#log-x').click();
  await page.locator('#records').click();
  await expect(page.locator('#trial')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#records')).toBeFocused();
  await page.locator('#clock').click();
  expect(await scan(page)).toEqual([]);
});

test('the first Tab reaches the skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});
