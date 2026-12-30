import { play } from '../audio/sound';
import { $, $$ } from '../dom';
import { clamp } from '../math';
import { still } from '../motion/motion';

/** Law's ROOM. A sphere grows out of the button and the pieces of the page trade places in it. */
let field: HTMLElement | null = null;
let exchanges: Animation[] = [];

const SPHERE = `<svg viewBox="-500 -500 1000 1000" fill="none">
<defs><radialGradient id="room-glass">
<stop offset="0" stop-color="#67f4ff" stop-opacity=".05"/>
<stop offset=".7" stop-color="#09aaff" stop-opacity=".19"/>
<stop offset=".96" stop-color="#47ddff" stop-opacity=".42"/>
<stop offset="1" stop-color="#e4ffff" stop-opacity=".95"/>
</radialGradient></defs>
<circle r="488" fill="url(#room-glass)" stroke="#b3f8ff" stroke-width="4"/>
<g stroke="#c4fbff" opacity=".59" stroke-width="1.6">
<ellipse rx="488" ry="100"/><ellipse rx="488" ry="57" transform="rotate(-29)"/>
<ellipse rx="318" ry="488" transform="rotate(8)"/>
<ellipse rx="157" ry="488" transform="rotate(8)"/>
<ellipse rx="412" ry="79" cy="-255"/><ellipse rx="412" ry="79" cy="255"/>
</g>
<path d="M-431 -157A457 457 0 0 1 -186 -418M-167 -429l23 -8" stroke="#e2ffff" stroke-linecap="round" stroke-width="11"/>
</svg>`;

function trade(a: Element | null | undefined, b: Element | null | undefined) {
  if (!a?.getClientRects().length || !b?.getClientRects().length) return;
  const r = a.getBoundingClientRect();
  const s = b.getBoundingClientRect();
  const dx = s.left - r.left + (s.width - r.width) / 2;
  const dy = s.top - r.top + (s.height - r.height) / 2;
  for (const { el, box, sign, ratio } of [
    { el: a, box: r, sign: 1, ratio: s.width / r.width },
    { el: b, box: s, sign: -1, ratio: r.width / s.width },
  ]) {
    const scale = clamp(ratio, 0.35, 1.3);
    const margin = box.width * scale * 0.5 + 11;
    const from = box.left + box.width / 2;
    const target = clamp(from + sign * dx, margin, innerWidth - margin) - from;
    exchanges.push(
      el.animate(
        [
          { transform: 'none' },
          {
            transform: `translate(${sign * dx * 0.5}px,${sign * (dy * 0.5 + 38)}px) rotate(${sign * 11}deg) scale(.73)`,
            offset: 0.46,
          },
          { transform: `translate(${target}px,${sign * dy}px) rotate(${sign * 4}deg) scale(${scale})` },
        ],
        { duration: 550, delay: 185, easing: 'cubic-bezier(.22,.74,.26,1)', fill: 'forwards' },
      ),
    );
  }
}

export function expandRoom() {
  void play('dome');
  const button = $('#room-invite');
  if (still.get() || !button) return;
  reassemble(true);
  const origin = button.getBoundingClientRect();
  const x = origin.left + origin.width / 2;
  const y = origin.top + origin.height / 2;
  field = document.createElement('div');
  field.className = 'room-field';
  field.setAttribute('aria-hidden', 'true');
  field.innerHTML = SPHERE;
  document.body.append(field);
  field.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
  field.firstElementChild!.animate(
    [
      {
        transform: `translate(${x - innerWidth / 2}px,${y - innerHeight * 0.55}px) scale(.012) rotate(-30deg)`,
      },
      { transform: 'scale(1.04) rotate(2deg)', offset: 0.77 },
      { transform: 'none' },
    ],
    { duration: 810, easing: 'cubic-bezier(.21,.71,.24,1)' },
  );
  trade($('#waves'), $('#compact'));
  const links = $$('.work-tools nav a');
  trade(links[0], links[4]);
  trade(links[1], links[3]);
  trade($('.indexhead h2'), $('.indexhead a'));
  if ($('.voyage')) trade($('#p-gigsecure .project'), $('#p-gigsecure .exhibit'));
}

export function reassemble(instant = false) {
  if (!field) return;
  const fading = field;
  const batch = exchanges;
  field = null;
  exchanges = [];
  if (instant || still.get()) {
    for (const animation of batch) animation.cancel();
    fading.remove();
    return;
  }
  for (const animation of batch) {
    animation.playbackRate = -1.3;
    animation.play();
    animation.finished.then(
      () => animation.cancel(),
      () => {},
    );
  }
  fading.firstElementChild!.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.33) rotate(-12deg)' }],
    { duration: 540 },
  );
  void fading
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 540, fill: 'forwards' })
    .finished.then(() => fading.remove());
}
