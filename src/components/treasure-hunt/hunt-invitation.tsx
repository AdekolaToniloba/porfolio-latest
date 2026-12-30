'use client';

import dynamic from 'next/dynamic';

/** Shown once, a couple of seconds in, so it is not part of the first download. */
export const HuntInvitation = dynamic(() => import('./hunt-ticket').then((m) => m.HuntTicket), {
  ssr: false,
});
