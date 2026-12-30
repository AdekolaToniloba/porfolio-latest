'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { projects } from '@/data/projects';
import { answerConsent, consent, consentPending } from '@/lib/analytics/consent';
import { CLARITY_ID, GA_ID, providerNames } from '@/lib/analytics/providers';
import { track } from '@/lib/analytics/track';
import { useStore } from '@/lib/store';

const visits = projects
  .flatMap(({ id, actions }) => actions.map(({ href }) => ({ id, href })))
  .filter(({ href }) => href.startsWith('https://') && !href.includes('github.com'))
  .map(({ id, href }) => ({ id, host: new URL(href).host }));

function follow(e: MouseEvent) {
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]');
  if (!link) return;
  const { host, pathname } = link;
  if (link.hasAttribute('download')) track('cv_download');
  else if (host === location.host && pathname.startsWith('/work/'))
    track('case_study_open', { project: pathname.slice(6) });
  else if (host === 'github.com') track('github_visit');
  else {
    const visit = visits.find((v) => v.host === host);
    if (visit) track('project_visit', { project: visit.id });
  }
}

/** Only loaded when an id is configured. */
export function Analytics() {
  const answer = useStore(consent);
  const asking = useStore(consentPending);

  useEffect(() => {
    if (answer !== 'granted') return;
    document.addEventListener('click', follow, true);
    return () => document.removeEventListener('click', follow, true);
  }, [answer]);

  return (
    <>
      {asking && (
        <aside className="consent" aria-labelledby="consent-text">
          <p id="consent-text">
            May I count visits with {providerNames}? {CLARITY_ID && GA_ID ? 'They set' : 'It sets'} cookies.
            {CLARITY_ID && ' Clarity can also replay a visit.'}
            The site works the same either way. <a href="/privacy">Privacy</a>
          </p>
          <div>
            <button type="button" onClick={() => answerConsent('granted')}>
              Yes, count me
            </button>
            <button type="button" onClick={() => answerConsent('denied')}>
              No thanks
            </button>
          </div>
        </aside>
      )}
      {answer === 'granted' && GA_ID && (
        <>
          <Script
            id="ga"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="lazyOnload"
          />
          <Script id="ga-setup" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});`}
          </Script>
        </>
      )}
      {answer === 'granted' && CLARITY_ID && (
        <Script id="clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',${JSON.stringify(CLARITY_ID)});`}
        </Script>
      )}
    </>
  );
}
