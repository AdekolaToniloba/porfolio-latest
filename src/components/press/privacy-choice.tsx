'use client';

import { consent, reconsider } from '@/lib/analytics/consent';
import { measures } from '@/lib/analytics/providers';
import { useStore } from '@/lib/store';

export function PrivacyChoice() {
  const answer = useStore(consent);
  if (!measures) return <p>Analytics are switched off on this site at the moment.</p>;
  return (
    <p>
      {answer === 'granted'
        ? 'You said yes. '
        : answer === 'denied'
          ? 'You said no, so none of this runs. '
          : 'You have not answered yet, so none of this runs. '}
      {answer !== 'unasked' && (
        <button type="button" className="action" onClick={reconsider}>
          Ask me again
        </button>
      )}
    </p>
  );
}
