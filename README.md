# Toni Adekola, portfolio

The Lagoon. Next.js 16 (App Router), React 19, TypeScript, plain CSS and a hand-written Canvas 2D engine. Every page is static.

```bash
npm install
npm run dev
```

## Where things are

| Path               | What it holds                                                                |
| ------------------ | ---------------------------------------------------------------------------- |
| `src/app/(lagoon)` | Homepage and case studies                                                    |
| `src/app/(press)`  | The magazine: writing, reading list, privacy. A separate root layout         |
| `src/lib/lagoon`   | The engine: waves, light, danfo, lettering. No React in here                 |
| `src/lib/hunt`     | Road to Laftel. `progress.ts` has the rules, `catalogue.ts` the clues        |
| `src/lib/motion`   | The one scroll loop, the travelling danfo, reduced motion                    |
| `src/data`         | Projects, experience, links, reading list, Hashnode articles                 |
| `content/articles` | Local articles in MDX                                                        |
| `lagoon-v2`        | The approved mockup, kept locally and ignored by git. `test:visual` needs it |

Links between the two root layouts are full page loads.

## Publishing an article

Drafts live in `content/drafts`, which git and Vercel both ignore, so they stay on your machine. Back them up yourself. They show in `npm run dev` and nowhere else.

To publish one, move it to `content/articles`, set `status: published` and add `published: YYYY-MM-DD`.

## Environment

| Variable                 | Effect                                                    |
| ------------------------ | --------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Canonical address, for example `https://example.com`      |
| `NEXT_PUBLIC_GA_ID`      | Turns on Google Analytics, after consent                  |
| `NEXT_PUBLIC_CLARITY_ID` | Turns on Microsoft Clarity, after consent                 |
| `LAGOON_DRAFTS=1`        | Includes drafts in a local build. Vercel builds refuse it |

Without the analytics ids there is no consent notice and no tracking. Speed Insights only runs on Vercel.

## Checks

```bash
npm run check          # types, lint, unit tests
npx playwright install # once

npm run build
npm run test:e2e       # journeys, hunt, SEO and axe. Add --project=firefox --project=webkit for the rest
npm run budgets        # download sizes, with `npm start` running

LAGOON_DRAFTS=1 npm run build && npm run test:visual   # compares with lagoon-v2
npx playwright test --project=drafts                   # articles still in draft
```

`npm run og` redraws the share images from a running production build.

## Good to know

- Don't put `font:` shorthand in the same rule as `font-variation-settings` or a `font-stretch` percentage. The CSS minifier reorders them and the lettering loses its width.
- Files in `public/lagoon/fonts` and `audio` are cached for a year. Rename one when you replace it.
- `permanent-marker`, `bangers`, `comic-neue` and `anybody` are subsets. The first three only hold characters the site uses today.
