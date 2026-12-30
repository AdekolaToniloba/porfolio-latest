import { defineConfig, devices } from '@playwright/test';

/** `npm run build` first. The mockup server is only needed by the visual project. */
const APP = 'http://localhost:3200';
const MOCK = 'http://127.0.0.1:4193';
const DRAFTS = 'http://localhost:3201';
/** `--project=a`, `--project a b`, or nothing at all, which means every project. */
const chosen = process.argv.flatMap((arg, i, all) => {
  if (arg.startsWith('--project=')) return [arg.slice('--project='.length)];
  if (arg.startsWith('-')) return [];
  const flag = all.slice(0, i).findLast((earlier) => earlier.startsWith('-'));
  return flag === '--project' ? [arg] : [];
});
/** Playwright ignores case and accepts `*`. */
const wants = (name: string) =>
  !chosen.length ||
  chosen.some((pattern) => new RegExp(`^${pattern.replaceAll('*', '.*')}$`, 'i').test(name));

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // The lagoon is drawn in software here, so more browsers than this starve each other.
  workers: 4,
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: APP, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', testIgnore: /visual|drafts/, use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      testMatch: /journeys|accessibility/,
      use: { ...devices['Pixel 7'] },
    },
    { name: 'firefox', testMatch: /journeys/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: /journeys/, use: { ...devices['Desktop Safari'] } },
    { name: 'drafts', testMatch: /drafts/, use: { baseURL: DRAFTS } },
    { name: 'visual', testMatch: /visual/, use: { ...devices['Desktop Chrome'] }, metadata: { mock: MOCK } },
  ],
  webServer: [
    { command: 'npx next start -p 3200', url: APP, reuseExistingServer: false },
    // Drafts are only visible in development.
    ...(wants('drafts')
      ? [{ command: 'npx next dev -p 3201', url: `${DRAFTS}/writing`, reuseExistingServer: false }]
      : []),
    ...(wants('visual') ? [{ command: 'python3 lagoon-v2/serve.py 4193', url: `${MOCK}/index.html` }] : []),
  ],
});
