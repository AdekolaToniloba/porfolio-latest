'use client';

import { useEffect } from 'react';
import { need } from '@/lib/dom';
import { lagoon } from '@/lib/lagoon/live';

/** React's only job here is to fetch the engine, start it and put it away. */
export function LagoonMount() {
  useEffect(() => {
    let gone = false;
    // The server already drew the first frame, so the engine can arrive after hydration.
    // If it never does, the still stays.
    const arrival = import('@/lib/lagoon/engine').catch(() => null);
    void arrival.then((engineModule) => {
      if (gone || !engineModule) return;
      const engine = new engineModule.LagoonEngine(need('#home'));
      lagoon.set(engine);
      void engine.start();
    });
    return () => {
      gone = true;
      lagoon.get()?.dispose();
      lagoon.set(null);
    };
  }, []);
  return null;
}
