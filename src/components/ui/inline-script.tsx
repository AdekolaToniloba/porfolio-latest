'use client';

/**
 * Runs while the document is being parsed and never again. In the browser React sees inert text,
 * so a client navigation does not try to execute it.
 */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
