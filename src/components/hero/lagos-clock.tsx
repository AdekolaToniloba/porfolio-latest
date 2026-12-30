'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Modal } from '@/components/ui/modal';
import { whenLagoon } from '@/lib/lagoon/live';
import { createStore, useStore } from '@/lib/store';

const LIGHTS = [
  { label: 'Dawn', hour: 5.5 },
  { label: 'Day', hour: 13 },
  { label: 'Sunset', hour: 18.5 },
  { label: 'Night', hour: 22 },
];

const NOTE = 'Drag the sun or moon across the sky, or choose an hour here. The page follows the light.';
const ASLEEP = 'The birds are asleep. Try calling them again in daylight.';

const dialog = createStore({ open: false, note: NOTE });
const close = () => dialog.set((d) => ({ ...d, open: false }));

/** The sleeping birds open the clock with their own message. */
export const askForDaylight = () => dialog.set({ open: true, note: ASLEEP });

export function LagosClock() {
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div className="clock">
      <button
        type="button"
        id="clock"
        ref={button}
        aria-haspopup="dialog"
        title="Change the light over Lagos"
        onClick={() => dialog.set({ open: true, note: NOTE })}
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 5v7l5 3" />
        </svg>
        Lagos <time suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      </button>
      <button
        type="button"
        id="now"
        hidden
        suppressHydrationWarning
        onClick={() => {
          whenLagoon((engine) => engine.followLagos());
          button.current?.focus({ preventScroll: true });
        }}
      >
        Live time
      </button>
    </div>
  );
}

export function LightDialog() {
  const { open, note } = useStore(dialog);
  const pathname = usePathname();
  // The browser's own Back and Forward still work behind an open dialog.
  useEffect(() => close, [pathname]);
  return (
    <Modal id="light" aria-labelledby="light-title" open={open} onClose={close} dismissible>
      <form method="dialog">
        <header>
          <h2 id="light-title">Lagos time</h2>
          <button className="txt">Close</button>
        </header>
      </form>
      <p>{note}</p>
      <div className="hours">
        {LIGHTS.map(({ label, hour }) => (
          <button
            type="button"
            key={label}
            onClick={(e) => {
              const immediate = e.detail === 0;
              close();
              whenLagoon((engine) => engine.setHour(hour, { immediate }));
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="txt"
        onClick={() => {
          close();
          whenLagoon((engine) => engine.followLagos());
        }}
      >
        Use live Lagos time
      </button>
    </Modal>
  );
}
