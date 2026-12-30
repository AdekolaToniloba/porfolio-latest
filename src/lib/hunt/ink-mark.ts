import '@/styles/hunt.css';
import type { HuntId } from './progress';

type Glyph = 'sun' | 'bolt' | 'ice' | 'cross' | 'strings' | 'tree' | 'seal' | 'eye' | 'ring';

/** Sound lettering and ink marks. Each discovery owns a short visual signature. */
const MARKS: Record<HuntId, [lettering: string, colour: string, glyph: Glyph]> = {
  drums: ['DOOM!!', '#fff3a7', 'sun'],
  dawn: ['D.', '#ffdb42', 'sun'],
  case: ['3D2Y', '#8bdefc', 'cross'],
  hat: ['POF!', '#ff99c8', 'cross'],
  horns: ['KRAK!!', '#d89bff', 'bolt'],
  band: ['X', '#fff6db', 'cross'],
  snail: ['GACHA!', '#a3ffc0', 'ring'],
  wano: ['Fwaa…', '#ffb0cc', 'sun'],
  forgotten: ['Fsssh…', '#ffe3f0', 'sun'],
  ice: ['KRRK!', '#adf4ff', 'ice'],
  skybell: ['GOOONG', '#ffc943', 'ring'],
  imu: ['…', '#ff425f', 'eye'],
  quake: ['KRAAACK', '#e2fbff', 'bolt'],
  room: ['ROOM', '#72eaff', 'ring'],
  threads: ['ZING!', '#ffa5dd', 'strings'],
  records: ['BIP BIP', '#b3ff79', 'bolt'],
  elbaf: ['THOOM', '#f8cf6d', 'tree'],
  seal: ['ABYSS', '#c3acff', 'seal'],
  lost: ['?!', '#abeb64', 'cross'],
};

const PATHS: Record<Exclude<Glyph, 'ring'>, string> = {
  sun: 'M0 -130V-86M0 86V130',
  bolt: 'M-150 171L-36 72L-88 68L0 0L74 -77L42 -85L158 -174M74 -77L137 -65L204 -90M-36 72L12 118L-16 172',
  ice: 'M-146 0H146M110 0L88 -23M110 0L88 23',
  cross: 'M-100 -100L100 100M100 -100L-100 100',
  strings: 'M-166 200Q-20 0 0 -160Q20 0 166 200M-84 200L0 -160L84 200M0 -160V200',
  tree: 'M-8 170Q15 38 0 0L-54 -74L-98 -79M0 0L72 -89L102 -101M0 0L0 -124M0 -70L-41 -115M30 -35L124 -50M-48 -69L-40 -116',
  seal: 'M0 -120L71 97L-114 -37H114L-71 97Z',
  eye: 'M-165 0Q0 -165 165 0Q0 165 -165 0Z',
};

const COPIES: Partial<Record<Glyph, number>> = { sun: 13, ice: 6, ring: 3 };

export function drawStamp(id: HuntId): HTMLElement {
  const [lettering, colour, glyph] = MARKS[id];
  const mark = document.createElement('div');
  mark.className = 'inkburst ' + glyph;
  mark.setAttribute('aria-hidden', 'true');
  mark.style.setProperty('--stroke', colour);
  const count = COPIES[glyph] ?? 1;
  const art = Array.from({ length: count }, (_, i) =>
    glyph === 'ring'
      ? `<circle r="${65 + i * 34}"/>`
      : `<path transform="rotate(${(180 * i) / count})" d="${PATHS[glyph]}"/>`,
  ).join('');
  mark.innerHTML = `<svg viewBox="-200 -200 400 400">${art}</svg><b>${lettering}</b>`;
  document.querySelector('.inkburst')?.remove();
  (document.querySelector('dialog[open]') ?? document.body).append(mark);
  setTimeout(() => mark.remove(), 1320);
  return mark;
}
