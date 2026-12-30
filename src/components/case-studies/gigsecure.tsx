import { Picture } from '@/components/ui/picture';
import { Code } from './code';
import { Gate } from './gate';
import { Hundred } from './hundred';
import { Quiz } from './quiz';
import { Study } from './study-shell';

const SCHEMA = `
for (const question of questions) {
  switch (question.type) {
    case 'single_choice':
      shape[question.id] = z
        .string()
        .refine((value) => question.options.includes(value));
      break;

    case 'ranking':
      shape[question.id] = z
        .array(z.string())
        .min(1, 'Please rank at least one option')
        .max(question.max_selections);
      break;

    // multi_choice, boolean and rating
  }
}

return z.object(shape);
`;

const RAW = `
**YOUR PERSONALIZED PROTECTION PLAN**

- **Health Protection – Recommended** – Your health exposure is moderate (53.8 %); a simple health cover will keep unexpected medical bills from blowing your budget.

- **Income Protection – Strongly Recommended** – With an 81.8 % risk to income stability, a steady‑pay policy can smooth out those wild cash‑flow swings.
`;

const PDF = `
const [{ pdf }, { default: RiskReportPDF }] =
  await Promise.all([
    import('@react-pdf/renderer'),
    import('./RiskReportPDF'),
  ]);

const blob = await pdf(
  <RiskReportPDF report={report} />
).toBlob();
`;

const REFRESH = `
let activeRefreshPromise: Promise<string> | null = null;

export function refreshAccessTokenOnce(
  refresher: RefreshTokenFetcher
) {
  if (!activeRefreshPromise) {
    activeRefreshPromise = refresher().finally(() => {
      activeRefreshPromise = null;
    });
  }

  return activeRefreshPromise;
}
`;

const POLL = `
export function getKycStatusRefetchInterval(
  status: KycStatus | undefined,
  pendingPollCount: number
) {
  if (status !== 'pending') return false;
  if (pendingPollCount >= 37) return false;
  return pendingPollCount < 10 ? 3_000 : 10_000;
}
`;

export function GigSecure() {
  return (
    <Study
      id="gigsecure"
      lead="GigSecure helps gig workers in Nigeria find insurance that suits their work and income. I built the frontend, including the risk assessment that suggests what cover you might need."
      facts={[
        ['Role', 'Frontend engineer'],
        ['When', 'February to July 2026'],
        ['Built with', 'Next.js 16, TypeScript, Tailwind CSS, TanStack Query, Zustand, Zod'],
        [
          'Live',
          <a key="live" href="https://gigsecure.co" target="_blank" rel="noopener">
            gigsecure.co
          </a>,
        ],
      ]}
      shotAlt="GigSecure home page on desktop."
      note="what-survives-a-reload"
    >
      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>What it does</h2>
            <p>
              The assessment has six steps about your work, income, health and savings. At the end you get a
              risk score, a breakdown of the five areas behind it, and the types of cover that might suit you.
              You can download the report as a PDF.
            </p>
            <p>
              I built the public site, the waitlist and the assessment, then accounts, identity checks, a
              marketplace and a customer dashboard. The screenshots here use sample data.
            </p>
          </div>
          <figure className="shot">
            <Picture
              src="/lagoon/img/gs-report.webp"
              width={1280}
              height={970}
              quality={85}
              sizes="(max-width: 820px) 90vw, 42vw"
              alt="A GigSecure report with an overall score of 71% and a score for each of the five areas."
            />
          </figure>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap">
          <h2>Who it’s for</h2>
          <Hundred />
          <p className="measure">
            Riders, drivers, freelancers and other people whose income changes from month to month. GigSecure
            says 67% of Nigerian gig workers have less than two months of money to fall back on. The
            assessment page opens with that figure and asks where you stand.
          </p>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>The API sends the questions</h2>
            <p>
              The first step asks for your personal details, and I wrote that one myself. After that the
              questions come from the API, and each has a type. You might be asked to pick one answer or
              several, say yes or no, give a rating, or put things in order. I built an input for each type,
              and the form picks the right one.
            </p>
            <p>
              The validation comes from the same data. I loop over the questions in a step and build a Zod
              schema for them. If the API says you can rank up to three worries, the form won’t accept a
              fourth.
            </p>
            <p>
              This lets the backend reword a question or change its options without a change to the site.
              Adding a completely new question still needs a frontend change, because I check the finished
              answers against a fixed list of fields before sending them.
            </p>
          </div>
          <Code name="buildStepSchema.ts, shortened" lang="ts">
            {SCHEMA}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap">
          <h2>Asking about money and health</h2>
          <div className="cols wide">
            <div>
              <p>
                To rank your worries, you tap the ones that apply and drag them into order. The drag handles
                also work with a keyboard. On desktop, the list of steps stays beside the form so you can see
                how much is left.
              </p>
              <p>
                There’s a consent screen before the health questions, so you can decide whether you want to
                share that before you see any of them.
              </p>
            </div>
            <div>
              <p>
                When the API says a particular field is invalid, I use its name to find the question. The form
                goes back to the first one that needs correcting and moves the focus there.
              </p>
              <p>
                My first version of the report called an area high risk if it scored above 70. We hadn’t
                agreed on that cutoff, so I took the labels off and gave all five areas the same teal.
              </p>
            </div>
          </div>
          <div className="duo c-shots">
            <figure className="shot">
              <Picture
                src="/lagoon/img/gs-ranking.webp"
                width={2160}
                height={1500}
                quality={85}
                sizes="(max-width: 820px) 64vw, 70vw"
                alt="Step four of the assessment on desktop, with Income loss ranked above Equipment damage."
              />
            </figure>
            <figure className="phone">
              <Picture
                src="/lagoon/img/gs-consent-phone.webp"
                width={780}
                height={1688}
                quality={85}
                sizes="(max-width: 820px) 25vw, 18vw"
                alt="The consent screen before the health questions, on a phone."
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap">
          <h2>Turning the AI’s advice into a report</h2>
          <div className="cols wide">
            <p>
              An AI model on the backend writes the personal advice, and the API returns it as a single block
              of Markdown. My first parser was looking for headings in plain capitals. The model put its
              headings in bold, so they came out as ordinary paragraphs, and the protection plan became a list
              of notes where there should have been a table.
            </p>
            <p>
              I rewrote the parser on 19 April. It recognises the heading styles the model uses, remembers
              which section it’s in, and splits each recommendation into the cover, the level and the reason.
              One of the tests uses text from a real API response. If the parser can’t make sense of a reply,
              the report shows it as plain text.
            </p>
          </div>
          <div className="pair">
            <Code name="Two recommendations from the API response" lang="md">
              {RAW}
            </Code>
            <figure className="shot">
              <Picture
                src="/lagoon/img/gs-plan.webp"
                width={1152}
                height={1006}
                quality={85}
                sizes="(max-width: 820px) 90vw, 45vw"
                alt="The same advice in the report, as a table of cover types, recommended levels and reasons."
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Making the PDF</h2>
            <p>
              The PDF is made in your browser. The page and the PDF are both drawn from the same report
              object, so they show the same scores and advice.
            </p>
            <p>
              I load the PDF library when you press Download, so you can read the report without downloading
              it.
            </p>
          </div>
          <Code name="report-actions.tsx, shortened" lang="tsx">
            {PDF}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Keeping you logged in</h2>
            <p>
              The dashboard makes several requests at once. If your access token has expired they can all fail
              together, and each of them would ask for a new token.
            </p>
            <p>
              The first request to fail starts the refresh and saves the promise. The others wait for that
              same promise, then they all try again with the new token. I have a test that sends three expired
              requests and checks that only one refresh goes out.
            </p>
            <p>
              In April I was keeping the access token in localStorage, where any script on the page could read
              it. When I built accounts in May I moved it into memory. The refresh token is in an HttpOnly
              cookie, which JavaScript can’t read, and Next.js route handlers pass it to the backend.
            </p>
          </div>
          <Code name="refresh-queue.ts" lang="ts">
            {REFRESH}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Saving a half-finished form</h2>
            <p>
              I save each step in sessionStorage when you complete it, along with the step you’ve reached.
              Refreshing the page doesn’t wipe out the answers you’ve already submitted. Closing the tab does.
            </p>
            <p>
              In July I added a second copy of the assessment inside the dashboard. I gave it its own saved
              progress and wrote a migration that keeps older drafts with the public form.
            </p>
            <p>
              You can try a small version with made-up questions. Answer one and reload the page. This sample
              uses localStorage, so it will still be here if you close the tab.
            </p>
          </div>
          <Quiz />
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Waiting for an identity check</h2>
            <p>
              You verify your identity with your NIN, and the result isn’t always instant. The page asks for
              an update every three seconds at first, then every ten. After about five minutes it stops and
              tells you to check back later.
            </p>
            <p>
              Early on, people who were already verified could be shown the form again while their status was
              loading. I fixed that by waiting for the status before deciding what to show.
            </p>
          </div>
          <Code name="useKyc.ts, with the constants filled in" lang="ts">
            {POLL}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap">
          <h2>Tests before a deploy</h2>
          <p className="measure">
            I wrote two GitHub Actions workflows, one for staging and one for production. Both run the Vitest
            suite before deploying to Vercel, and a failed test stops the workflow. Here’s a simulation where
            someone has broken the saved answers.
          </p>
          <Gate />
        </div>
      </section>
    </Study>
  );
}
