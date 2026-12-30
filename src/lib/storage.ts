/**
 * localStorage that keeps working for this page view when the browser blocks it or it is full.
 * Whatever could not be written, including a removal, wins over what is stored until a write succeeds.
 */
const memory = new Map<string, string | null>();

if (typeof window !== 'undefined')
  addEventListener('storage', (e) => {
    // Another tab managed to write, so its answer is the newer one.
    if (e.key === null) memory.clear();
    else memory.delete(e.key);
  });

export const storage = {
  /** Whether the newest value only exists in this page. */
  held: (key: string) => memory.has(key),
  /** Goes back to what is stored. */
  release: (key: string) => void memory.delete(key),
  get(key: string): string | null {
    const held = memory.get(key);
    if (held !== undefined) return held;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  /** False when the value will be gone with this page. */
  set(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
      return true;
    } catch {
      memory.set(key, value);
      return false;
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
      memory.delete(key);
    } catch {
      memory.set(key, null);
    }
  },
};
