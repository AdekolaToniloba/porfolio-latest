import { expect, test as base, type Page } from '@playwright/test';

/** Fails any test whose page throws or logs an error, including hydration mismatches. */
export const test = base.extend<{ quietConsole: void }>({
  quietConsole: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !/status of (404|503)/.test(m.text())) problems.push(m.text());
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const live = (page: Page) => expect(page.locator('.hero.live')).toBeAttached();

/** The hunt's saved state. */
export const saved = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('laftel-run-1') ?? '{}') as {
        got?: string[];
        ending?: string;
        scar?: boolean;
      },
  );
export const hasFound = (page: Page, id: string) =>
  expect.poll(async () => (await saved(page)).got ?? [], { message: `found ${id}` }).toContain(id);

/** No invitation, so it never covers what a test wants to press. */
export const noTicket = (page: Page) =>
  page.addInitScript(() => localStorage.setItem('lagoon-invited-v2', 'seen'));
