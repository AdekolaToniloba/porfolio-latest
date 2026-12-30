'use client';

import dynamic from 'next/dynamic';
import { measures } from '@/lib/analytics/providers';

const Analytics = dynamic(() => import('./analytics').then((m) => m.Analytics), { ssr: false });
const SpeedInsights = dynamic(() => import('@vercel/speed-insights/next').then((m) => m.SpeedInsights), {
  ssr: false,
});

/** Nothing here is downloaded unless it is switched on. */
export function Measurement({ vercel }: { vercel: boolean }) {
  return (
    <>
      {measures && <Analytics />}
      {vercel && <SpeedInsights />}
    </>
  );
}
