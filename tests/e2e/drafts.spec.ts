import { existsSync } from 'node:fs';
import { expect, test } from './helpers';

test.skip(!existsSync('content/drafts'), 'the drafts are not in the repository');

test('drafts are readable while writing, and marked noindex', async ({ page }) => {
  await page.goto('/writing');
  await expect(page.locator('#stories li')).toHaveCount(9);
  await page.goto('/writing/how-the-danfo-stays-afloat');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('pre.shiki')).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await page.getByLabel('Position').fill('70');
  await page.getByRole('navigation', { name: 'In this article' }).getByRole('link').first().click();
  await expect(page.locator('#one-point-gets-you-a-lift')).toBeInViewport();
});

test('the draft sample survives a reload until saving is off', async ({ page }) => {
  await page.goto('/writing/what-survives-a-reload');
  const lab = page.locator('#draft-demo');
  await expect(lab.getByRole('status')).toHaveText('No saved answer on this device.');
  await lab.getByLabel('Weekly').check();
  await page.reload();
  await expect(lab.getByRole('status')).toHaveText('Restored from this device. Weekly.');
  await lab.getByLabel('Keep a draft').uncheck();
  await page.reload();
  await expect(lab.getByRole('status')).toHaveText('No saved answer on this device.');
});

test('the socket and copy samples answer', async ({ page }) => {
  await page.goto('/writing/the-build-is-running');
  await page.getByRole('button', { name: 'Disconnect' }).click();
  await page.getByRole('button', { name: 'Finish build' }).click();
  await expect(page.locator('#server')).toHaveText('Deployed');
  await expect(page.locator('#browser')).toHaveText('Last seen installing');
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByRole('button', { name: 'Finish build' }).click();
  await page.getByRole('button', { name: 'Disconnect' }).click();
  await expect(page.locator('#browser')).toHaveText('Last seen deployed');
  await page.goto('/writing/did-my-money-go-through');
  await page.getByRole('button', { name: 'Version A' }).click();
  await expect(page.locator('blockquote')).toHaveText('Transfer failed. Try again.');
});
