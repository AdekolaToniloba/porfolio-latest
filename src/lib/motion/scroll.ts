import { still } from './motion';

/**
 * One scroll loop for the whole page. Every subscriber measures first, then every subscriber
 * writes, so sections never force each other into repeated layout.
 */
export interface ScrollTask {
  measure?(): void;
  update(): void;
}

const tasks = new Set<ScrollTask>();
let pending = 0;
let unwatch: (() => void) | undefined;

function flush() {
  pending = 0;
  const batch = [...tasks];
  for (const task of batch) task.measure?.();
  for (const task of batch) task.update();
}

export function requestScrollFrame() {
  if (!pending) pending = requestAnimationFrame(flush);
}

export function onScrollFrame(task: ScrollTask): () => void {
  if (!tasks.size) {
    addEventListener('scroll', requestScrollFrame, { passive: true });
    addEventListener('resize', requestScrollFrame);
    // Pausing settles whatever the scroll had half finished.
    unwatch = still.subscribe(requestScrollFrame);
  }
  tasks.add(task);
  requestScrollFrame();
  return () => {
    tasks.delete(task);
    if (tasks.size) return;
    removeEventListener('scroll', requestScrollFrame);
    removeEventListener('resize', requestScrollFrame);
    unwatch?.();
    cancelAnimationFrame(pending);
    pending = 0;
  };
}
