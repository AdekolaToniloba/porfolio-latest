import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { Measurement } from '@/components/analytics/measurement';
import { InlineScript } from '@/components/ui/inline-script';
import { lightScript } from '@/lib/lagoon/boot';

/** The html element both layouts share. The portfolio also needs the light over Lagos. */
export function Document({ light = false, children }: { light?: boolean; children: ReactNode }) {
  for (const font of ['anybody', 'hanken'])
    preload(`/lagoon/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return (
    <html lang="en" suppressHydrationWarning={light}>
      <head>{light && <InlineScript code={lightScript} />}</head>
      <body>
        {children}
        <Measurement vercel={Boolean(process.env.VERCEL)} />
      </body>
    </html>
  );
}
