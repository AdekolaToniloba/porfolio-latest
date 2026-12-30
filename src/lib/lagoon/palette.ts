export type RGB = number[];

export interface Palette {
  skyT: RGB;
  skyB: RGB;
  orb: RGB;
  seaA: RGB;
  seaB: RGB;
  glit: RGB;
  name: RGB;
  paper: RGB;
  dark: boolean;
}

export type SkyStop = [hour: number, ...colours: string[]];

/** Hour, then sky, horizon, disc, two wave inks, reflection, lettering. */
export const SKY_STOPS: SkyStop[] = [
  [5, '8a8dd9', 'ffcbb0', 'fff8bc', '3e537f', '555c97', 'ffd997', '362454'],
  [7, 'ffb197', 'ffe2ac', 'fff6cf', '236282', '297694', 'fff2cd', '932e29'],
  [10, '6abbdc', 'ffefcf', 'fff2a2', '0c6381', '147d94', 'fff8bf', '133254'],
  [14, '77c9ea', 'ffeac6', 'fff1a3', '00617a', '087989', 'fff4ac', 'b53523'],
  [17, 'f99565', 'ffdd8b', 'fff4bc', '454480', '5c5488', 'ffeaba', '492043'],
  [18.5, 'fa7355', 'ffcc69', 'fff2b8', '54224e', '813352', 'ffcb7a', '401a41'],
  [19.5, '494074', 'f08976', 'fff4be', '28204b', '4a2a62', 'ffb790', '251639'],
  [21, '142054', '6f69a3', 'fff0ae', '101e4a', '203365', 'c1dfee', 'fff0ce'],
  [23, '081634', '34558c', 'fff2bf', '071937', '122957', '9dc8ec', 'f9e6bc'],
];

/**
 * The whole lighting model. It must stay self-contained: `boot.ts` prints its source into the
 * document head so the correct sky is painted before any bundle arrives.
 */
export function themeAt(hour: number, stops: SkyStop[]) {
  const hex = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c: number[]) => 'rgb(' + c.map(Math.round).join(',') + ')';
  const luminance = (c: number[]) =>
    c
      .map((v) => v / 255)
      .reduce(
        (sum, v, i) =>
          sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
        0,
      );
  const inkOn = (c: number[]) => (luminance(c) > 0.177 ? '#07091a' : '#ffffff');

  let i = 0;
  while (i < stops.length - 2 && hour > stops[i + 1][0]) i++;
  const from = stops[i];
  const to = stops[i + 1];
  const t = Math.min(1, Math.max(0, (hour - from[0]) / (to[0] - from[0])));
  const at = (n: number) => blend(hex(from[n] as string), hex(to[n] as string), t);
  let skyT = at(1);
  let skyB = at(2);
  let name = at(7);

  // Keep a legible foreground while the sky moves through dusk.
  const dark = hour >= 19.35;
  if (hour > 18.5 && hour < 21) {
    const twilight = Math.min(1, (hour - 18.5) / 0.7, (21 - hour) / 0.96);
    skyT = blend(skyT, hex(dark ? '252753' : 'eb846d'), twilight * 0.61);
    skyB = blend(skyB, hex(dark ? '625a9b' : 'ffd58a'), twilight * 0.68);
    name = hex(dark ? 'fff2ce' : '28142d');
  }
  const paper = dark
    ? hex('10182c')
    : blend(hex('fff1de'), hex('f8f7ef'), Math.max(0, Math.min(1, (hour - 5) / 4, (19.35 - hour) / 4)));
  const palette = { skyT, skyB, orb: at(3), seaA: at(4), seaB: at(5), glit: at(6), name, paper, dark };
  const heroInk = inkOn(blend(skyT, skyB, 0.36));
  const vars: Record<string, string> = {
    '--skyT': css(skyT),
    '--skyB': css(skyB),
    '--orb': css(palette.orb),
    '--paper': css(paper),
    '--name': css(name),
    '--seaA': css(palette.seaA),
    '--seaB': css(palette.seaB),
    '--ink': dark ? '#f8f3e3' : '#151a2b',
    '--heroInk': heroInk,
    '--buttonInk': heroInk === '#07091a' ? '#fff9e9' : '#111528',
    '--mast': inkOn(blend(skyT, skyB, 0.06)),
    '--will': String(Math.max(0, Math.min(1, (6.3 - hour) / 0.62))),
    'color-scheme': dark ? 'dark' : 'light',
  };
  return { palette, vars };
}

export const paletteAt = (hour: number): Palette => themeAt(hour, SKY_STOPS).palette;

export function applyTheme(hour: number): Palette {
  const { palette, vars } = themeAt(hour, SKY_STOPS);
  const style = document.documentElement.style;
  for (const key in vars) style.setProperty(key, vars[key]);
  return palette;
}

export const mixC = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t);
export const rgb = (c: RGB) => 'rgb(' + c.map(Math.round).join(',') + ')';
