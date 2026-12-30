import { CLARITY_ID, GA_ID } from '@/lib/analytics/providers';
import { PrivacyChoice } from '@/components/press/privacy-choice';
import { site } from '@/data/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: `Privacy · ${site.name}`,
  description: 'What this site keeps on your device, and what it measures.',
  path: '/privacy',
});

export default function Privacy() {
  return (
    <main id="main">
      <article className="story prose">
        <header className="headline">
          <h1>Privacy</h1>
          <p>What this site keeps on your device, and what it measures.</p>
        </header>
        <h2>On your device</h2>
        <p>
          The site works without an account and has no forms that send anything. Your browser keeps a few
          things so they are still there when you come back:
        </p>
        <ul>
          <li>your sound, motion and work layout preferences</li>
          <li>the time of day you picked for the lagoon, until you close the tab</li>
          <li>answers you give in the GigSecure samples, and the sample draft in an article</li>
          <li>your progress in the Road to Laftel hunt</li>
          <li>your answer about analytics, if you were asked</li>
        </ul>
        <p>None of it leaves your browser. Clearing this site’s data removes all of it.</p>
        <h2>Page speed</h2>
        <p>
          On the live site, Vercel Speed Insights records how quickly pages load. It uses no cookies and
          doesn’t identify you. Vercel also hosts the site and handles the usual server logs.
        </p>
        <h2>Analytics</h2>
        {(GA_ID || !CLARITY_ID) && (
          <p>
            If you agree, Google Analytics counts visits and a short list of actions: downloading my CV,
            opening a case study, visiting a project or my GitHub, copying my email address, finishing an
            article, and starting or finishing the hunt.
          </p>
        )}
        {CLARITY_ID && (
          <p>
            If you agree, Microsoft Clarity records how a page is used, such as clicks and scrolling, and can
            replay a visit.
          </p>
        )}
        <p>If you say no, nothing is loaded.</p>
        <PrivacyChoice />
        <h2>Questions</h2>
        <p>
          Write to <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </article>
    </main>
  );
}
