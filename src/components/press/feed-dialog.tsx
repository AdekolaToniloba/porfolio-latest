'use client';

import { useRef, useState } from 'react';
import { Modal } from '@/components/ui/modal';

export function FeedDialog({ address }: { address: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setMessage('Feed address copied.');
    } catch {
      input.current?.select();
      setMessage('Address selected. Copy it with your device’s copy command.');
    }
  }

  return (
    <>
      <button type="button" id="subscribe" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg width="17" height="17" viewBox="0 0 19 19" aria-hidden="true">
          <path d="M2 3Q16 3 16 17M2 9Q10 9 10 17" fill="none" stroke="currentColor" strokeWidth="2.7" />
          <circle cx="4" cy="15" r="2.2" fill="currentColor" />
        </svg>
        RSS
      </button>
      <Modal id="feed" aria-labelledby="feed-title" open={open} onClose={() => setOpen(false)}>
        <form method="dialog">
          <button>Close</button>
        </form>
        <h2 id="feed-title">Follow via RSS</h2>
        <p>Subscribe to what I publish, here and on Hashnode. Paste this address into your feed reader.</p>
        <input id="address" readOnly aria-label="Feed address" value={address} ref={input} />
        <button type="button" className="action" onClick={() => void copy()}>
          Copy feed URL
        </button>{' '}
        <a href="/feed.xml">Open XML ↗</a>
        <div role="status">{message}</div>
      </Modal>
    </>
  );
}
