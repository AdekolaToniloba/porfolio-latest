'use client';

import { useEffect, useRef, type ComponentProps, type RefObject } from 'react';

interface ModalProps extends Omit<ComponentProps<'dialog'>, 'open' | 'onClose' | 'ref'> {
  open: boolean;
  onClose: () => void;
  dialogRef?: RefObject<HTMLDialogElement | null>;
  /** Close on a click outside the panel. */
  dismissible?: boolean;
}

/** A native dialog driven by state. The browser provides the focus trap, Escape and focus return. */
export function Modal({ open, onClose, dialogRef, dismissible, children, ...rest }: ModalProps) {
  const own = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? own;
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open, ref]);
  return (
    <dialog
      ref={ref}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={dismissible ? (e) => e.target === e.currentTarget && e.currentTarget.close() : undefined}
      {...rest}
    >
      {children}
    </dialog>
  );
}
