'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/data/site';
import { track } from '@/lib/analytics/track';
import { $ } from '@/lib/dom';
import { lagoon } from '@/lib/lagoon/live';

export function CopyEmail() {
  const [label, setLabel] = useState('Copy');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let copied = true;
    try {
      await navigator.clipboard.writeText(site.email);
      track('email_copy');
    } catch {
      copied = false;
      const mail = $('.mail');
      if (mail) getSelection()?.selectAllChildren(mail);
    }
    setLabel(copied ? 'Copied' : 'Selected');
    const engine = lagoon.get();
    if (engine) engine.sea2.hopV = 200;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel('Copy'), 1800);
  }

  return (
    <button type="button" className="copy" id="copy" aria-live="polite" onClick={copy}>
      <span>{label}</span>
    </button>
  );
}
