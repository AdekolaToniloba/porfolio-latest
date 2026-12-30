'use client';

import '@/styles/hunt.css';
import { useEffect, useRef } from 'react';
import { Modal } from '@/components/ui/modal';
import { crossing, finishCrossing } from '@/lib/hunt/hunt';
import { crossThePassage } from '@/lib/hunt/passage';

/** The danfo sinks at the foot of the page and surfaces at the top. */
export default function PassageDialog({ replay }: { replay: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const trip = useRef<ReturnType<typeof crossThePassage>>(undefined);

  useEffect(() => {
    trip.current = crossThePassage(canvas.current!, replay, () => dialog.current?.close());
    // Leaving the page abandons the trip without moving the scroll position.
    return () => void trip.current?.cancel();
  }, [replay]);

  return (
    <Modal
      id="passage"
      aria-label="The danfo crosses the Abyss under Imu’s gaze and returns to the top of the page"
      open
      dialogRef={dialog}
      onClose={() => {
        trip.current?.finish();
        crossing.set(null);
        finishCrossing();
      }}
    >
      <canvas aria-hidden="true" ref={canvas} />
      <form method="dialog">
        <button>Skip crossing</button>
      </form>
    </Modal>
  );
}
