/** Runs once, when enough of the element is on screen. */
export function onSight(el: Element, run: () => void, threshold = 0.35) {
  const watcher = new IntersectionObserver(
    ([entry]) => {
      // Some browsers also report the first pixel.
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) return;
      watcher.disconnect();
      run();
    },
    { threshold },
  );
  watcher.observe(el);
  return () => watcher.disconnect();
}
