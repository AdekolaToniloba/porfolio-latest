import { skyLayout } from './clock';
import { SKY_STOPS, themeAt, type SkyStop } from './palette';

/**
 * Inline scripts that run before the bundles. Each function below is printed with `toString()`,
 * so it can only use its own parameters. The tests evaluate the printed source.
 */

interface BootState {
  hour: number;
  live: boolean;
  dark: boolean;
}
type BootWindow = Window & { __lagoon?: BootState };

/** In the head: the sky for this hour in Lagos, before the first paint. */
function light(themeSource: typeof themeAt, stops: SkyStop[]) {
  const root = document.documentElement;
  let forced: string | null = null;
  try {
    forced = new URLSearchParams(location.search).get('h') || sessionStorage.getItem('lagoon-hour');
  } catch {}
  try {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      localStorage.getItem('lagoon-motion') === 'paused'
    )
      root.classList.add('quiet');
  } catch {}
  const live = !(forced && Number.isFinite(+forced));
  let hour: number;
  if (live) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format()
      .split(':');
    hour = (+parts[0] % 24) + +parts[1] / 60;
  } else hour = +forced!;
  const clamped = hour < 5 ? 23 : Math.min(23, hour);
  const { vars, palette } = themeSource(clamped, stops);
  for (const key in vars) root.style.setProperty(key, vars[key]);
  (window as BootWindow).__lagoon = { hour: live ? hour : clamped, live, dark: palette.dark };
}

/** Advance width in ems at each step of Anybody's width axis, measured from the shipped font. */
export type WidthTable = Record<string, Array<[axis: number, ems: number]>>;

/** After the hero markup: sun, clock and lettering where the engine will want them. */
function pose(widths: WidthTable, layoutAt: typeof skyLayout) {
  const boot = (window as BootWindow).__lagoon;
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!boot || !hero) return;
  const hour = boot.hour < 5 ? 23 : Math.min(23, boot.hour);
  const wide = innerWidth > 820;
  const H = hero.clientHeight;
  const u = (hour - 5) / 18;
  const x = wide ? 0.595 + 0.305 * u : 0.18 + 0.65 * u;
  const { y, left, flockRight } = layoutAt(hour, wide, H);
  const orb = document.getElementById('orb')!;
  orb.style.transform = 'translate(' + x * innerWidth + 'px,' + y * H + 'px)';
  orb.classList.toggle('moon', boot.dark);
  orb.classList.toggle('left', left);
  orb.classList.toggle('flock-right', flockRight);
  if (boot.dark) orb.querySelector('.instruction span')!.textContent = 'Drag the moon';
  const minutes = Math.round(boot.hour * 60);
  document.querySelector('#clock time')!.textContent =
    String(Math.floor(minutes / 60) % 24).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');

  const sky = document.getElementById('skyline')!;
  const words = wide ? ['TONI ADEKOLA'] : ['TONI', 'ADEKOLA'];
  const W = sky.clientWidth;
  const ems = (word: string, axis: number) => {
    const table = widths[word];
    let i = 0;
    while (i < table.length - 2 && axis > table[i + 1][0]) i++;
    const [a, from] = table[i];
    const [b, to] = table[i + 1];
    return from + ((to - from) * (axis - a)) / (b - a);
  };
  const size = Math.min(W / ems(words[words.length - 1], wide ? 96 : 72), H * (wide ? 0.254 : 0.138));
  sky.style.fontSize = size + 'px';
  sky.innerHTML = words
    .map((word) => {
      let axis = 50;
      let high = 150;
      for (let i = 0; i < 12; i++) {
        const middle = (axis + high) / 2;
        if (ems(word, middle) * size > W) high = middle;
        else axis = middle;
      }
      return (
        '<div class="ln" aria-hidden="true" style="transform:scaleX(' +
        W / (ems(word, axis) * size) +
        ')">' +
        word
          .split('')
          .map((c) =>
            c === ' '
              ? '<span class="sp"></span>'
              : '<span' +
                (c === 'D' ? ' class="d"' : '') +
                ' style=\'font-variation-settings:"wdth" ' +
                axis.toFixed(1) +
                "'>" +
                c +
                '</span>',
          )
          .join('') +
        '</div>'
      );
    })
    .join('');
}

export const lightScript = `(${light})(${themeAt},${JSON.stringify(SKY_STOPS)})`;
export const poseScript = (widths: WidthTable) => `(${pose})(${JSON.stringify(widths)},${skyLayout})`;
