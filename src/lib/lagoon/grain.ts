let tile: string | null = null;

/** One repeatable grain tile for the sky and water. It never changes between frames. */
export function addGrain(host: HTMLElement): () => void {
  if (!tile) {
    const size = 144;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const x = canvas.getContext('2d')!;
    const dots = x.createImageData(size, size);
    let state = 471;
    for (let i = 0; i < dots.data.length; i += 4) {
      state = (state * 16807) % 2147483647;
      dots.data[i] = dots.data[i + 1] = dots.data[i + 2] = state % 256;
      dots.data[i + 3] = 255;
    }
    x.putImageData(dots, 0, 0);
    tile = canvas.toDataURL();
  }
  const grain = document.createElement('div');
  grain.className = 'plate-noise';
  grain.setAttribute('aria-hidden', 'true');
  grain.style.backgroundImage = `url(${tile})`;
  host.append(grain);
  return () => grain.remove();
}
