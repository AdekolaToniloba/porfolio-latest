/**
 * Watches frame times and steps down the expensive decoration when a device cannot keep up.
 * The composition, colours and boat are the same at every level.
 */
export type Quality = 0 | 1 | 2;

export const PIXEL_RATIO: Record<Quality, number> = { 0: 2, 1: 1.5, 2: 1 };

const WINDOW = 90;
const SLOW_FRAME = 1 / 42;

export class FrameGovernor {
  level: Quality = 0;
  private total = 0;
  private count = 0;

  /** Returns true when the level has just dropped. */
  sample(dt: number): boolean {
    // Long gaps are the tab waking up or a busy main thread, not the cost of the water.
    if (this.level === 2 || dt <= 0 || dt > 0.2) return false;
    this.total += dt;
    if (++this.count < WINDOW) return false;
    const slow = this.total / this.count > SLOW_FRAME;
    this.total = this.count = 0;
    if (slow) this.level = (this.level + 1) as Quality;
    return slow;
  }
}
