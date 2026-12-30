import { loadFont } from '../dom';
import { loadBoat } from '../lagoon/danfo';
import { paletteAt } from '../lagoon/palette';
import { Scene } from '../lagoon/scene';
import type { Emperor } from './progress';

interface Edition {
  name: string;
  title: string;
  story: string;
  paper: string;
  ink: string;
  top: string;
  bottom: string;
  /** Hour of light over the lagoon in this print. */
  hour: number;
}

export const EDITIONS: Record<Emperor, Edition> = {
  luffy: {
    name: 'Luffy',
    title: 'LAFTEL!',
    story: 'No hints. No shortcuts. The One Piece is yours.',
    paper: '#ffbf13',
    ink: '#15132b',
    top: 'THE SUN ROSE OVER THE LAST ISLAND.',
    bottom: 'THEY LAUGHED.',
    hour: 16,
  },
  buggy: {
    name: 'Buggy',
    title: 'CROSS GUILD',
    story: 'A little help, and somehow the captain took all the credit.',
    paper: '#fee3a6',
    ink: '#861e24',
    top: 'SPECIAL EDITION    /    THE GENIUS JESTER',
    bottom: 'A PERFECT PLAN!',
    hour: 18.7,
  },
  blackbeard: {
    name: 'Blackbeard',
    title: 'ZEHAHAHA!',
    story: 'The whole log, wide open. Who said an emperor plays fair?',
    paper: '#251936',
    ink: '#ffd45a',
    top: 'HE STOLE THE CHART AND THE LAST LAUGH.',
    bottom: 'THE SEA WENT DARK.',
    hour: 23,
  },
  shanks: {
    name: 'Shanks',
    title: 'RED HAIR',
    story: 'Observation silenced. You split the sky over Laftel.',
    paper: '#af1a25',
    ink: '#fff4d1',
    top: 'FOR THREE SECONDS, NOBODY SAW THE FUTURE.',
    bottom: 'THE SKY SPLIT.',
    hour: 19.4,
  },
};

/** The prints are lettered on a canvas, so their fonts have to be ready first. */
export const prepareInk = () =>
  Promise.all([loadFont('200px Ink'), loadFont('30px Marker'), loadFont('800 10px Anybody'), loadBoat()]);

/** Composes one of the four prints directly at its export resolution, 2880 by 1800. */
export function drawEdition(sheet: HTMLCanvasElement, id: Emperor) {
  const { name, title, paper, ink, top, bottom, hour } = EDITIONS[id];
  const x = sheet.getContext('2d')!;
  const dark = '#15111e';
  const cream = '#fff5cf';
  sheet.width = 2880;
  sheet.height = 1800;
  x.scale(2, 2);
  const box = (a: number, b: number, w: number, h: number, color: string) => {
    x.fillStyle = color;
    x.fillRect(a, b, w, h);
  };
  const line = (points: number[], color: string, width = 3, fill = false) => {
    x.beginPath();
    for (let i = 0; i < points.length; i += 2) x.lineTo(points[i], points[i + 1]);
    if (fill) {
      x.closePath();
      x.fillStyle = color;
      x.fill();
    } else {
      x.strokeStyle = color;
      x.lineWidth = width;
      x.stroke();
    }
  };
  const disc = (cx: number, cy: number, r: number, c: string) => {
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fillStyle = c;
    x.fill();
  };
  function type(
    str: string,
    cx: number,
    baseline: number,
    width: number,
    size: number,
    color: string,
    font = 'Ink',
    stroke = 0,
  ) {
    x.save();
    x.font = size + 'px ' + font;
    x.textAlign = 'center';
    x.fillStyle = color;
    x.translate(cx, baseline);
    x.scale(width / x.measureText(str).width, 1);
    if (stroke) {
      x.lineWidth = stroke;
      x.strokeStyle = dark;
      x.lineJoin = 'round';
      x.strokeText(str, 0, 0);
    }
    x.fillText(str, 0, 0);
    x.restore();
  }
  let seed = 451;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  box(0, 0, 1440, 900, cream);
  box(24, 24, 1392, 852, dark);
  box(32, 32, 1376, 836, paper);
  x.save();
  x.beginPath();
  x.rect(32, 32, 1376, 836);
  x.clip();
  if (id === 'luffy') {
    // Rising sun, broken rings and a distant island.
    for (let i = 0; i < 35; i++) {
      x.save();
      x.translate(870, 565);
      x.rotate((i * 2 * Math.PI) / 35);
      line([0, 0, -64, -1200, 75, -1200], cream, 0, true);
      x.restore();
    }
    disc(870, 565, 293, cream);
    disc(870, 565, 276, '#ff782b');
    disc(870, 565, 267, '#ffed93');
    for (let r = 0; r < 3; r++) {
      x.beginPath();
      x.arc(870, 565, 306 + r * 21, 2.74, 4.6);
      x.strokeStyle = dark;
      x.lineWidth = 6 - r * 2;
      x.stroke();
    }
    line(
      [
        0, 660, 160, 610, 260, 602, 270, 571, 357, 540, 395, 596, 432, 547, 485, 582, 564, 554, 675, 636,
        1030, 663, 1140, 585, 1186, 587, 1222, 546, 1236, 556, 1280, 501, 1336, 558, 1440, 583, 1440, 704, 0,
        704,
      ],
      dark,
      0,
      true,
    );
    for (let j = 0; j < 18; j++) {
      const u = 220 + rand() * 210,
        v = 470 + rand() * 100;
      line([u, 610, u + 6, v, u + 13, 610], dark, 0, true);
      for (let a = -2; a < 3; a++)
        line(
          [u + 6, v, u + a * 16, v - 28 + Math.abs(a) * 12, u + a * 26, v - 22 + Math.abs(a) * 17],
          dark,
          0,
          true,
        );
    }
    for (let i = 0; i < 8; i++) {
      const u = 500 + i * 42,
        v = 490 + rand() * 78;
      line([u - 18, v - 9, u, v - 4, u + 19, v - 10, u, v + 3], dark, 0, true);
    }
  } else if (id === 'buggy') {
    for (let i = 0; i < 19; i++) line([720, 330, i * 160 - 800, -80, i * 160 - 730, -80], '#c33132', 0, true);
    for (let i = 0; i < 10; i++) {
      disc(i * 157, 140, 87, i % 2 ? ink : '#e88b37');
    }
    // Two "subordinate" bills hold up the much larger headline.
    for (const direction of [-1, 1]) {
      x.save();
      x.translate(720 + direction * 399, 467);
      x.rotate(direction * 0.14);
      box(-263, -135, 526, 286, dark);
      box(-256, -128, 512, 272, '#e7b57c');
      type('WANTED', 0, -29, 390, 71, dark);
      type(direction === 1 ? 'MIHAWK' : 'CROCODILE', 0, 45, 440, 88, ink);
      type('APPARENTLY  “STAFF”', 0, 104, 366, 34, dark, 'Marker');
      x.restore();
    }
    disc(720, 497, 96, dark);
    disc(720, 497, 89, '#d52b21');
    disc(690, 462, 18, cream);
  } else if (id === 'blackbeard') {
    for (let j = 0; j < 42; j++) {
      const pts: number[] = [];
      for (let i = 0; i < 66; i++) {
        const theta = j * 0.1496 + i * 0.044,
          rad = 25 + i * i * 0.27;
        pts.push(835 + rad * Math.sin(theta), 552 + rad * Math.cos(theta) * 0.77);
      }
      line(pts, j % 3 ? dark : '#643667', 12 + rand() * 31);
    }
    disc(835, 552, 155, '#08070e');
    for (let j = 0; j < 7; j++) {
      x.save();
      x.translate(835, 552);
      x.rotate(j * 0.94);
      line([173, 0, 245, -36, 224, -14, 326, -19, 366, 29, 660, -13], '#fff0c5', 4);
      x.restore();
    }
  } else {
    box(32, 32, 1376, 836, '#a61925');
    line([0, 0, 990, 0, 774, 252, 859, 236, 650, 427, 737, 435, 413, 792, 0, 888], dark, 0, true);
    for (let i = 0; i < 3; i++)
      line(
        [
          1080 + i * 101,
          0,
          811 + i * 83,
          259,
          906 + i * 63,
          222,
          576 + i * 63,
          490,
          664 + i * 56,
          453,
          375 + i * 37,
          798,
          722 + i * 65,
          434,
          635 + i * 74,
          464,
          953 + i * 66,
          198,
          868 + i * 100,
          219,
        ],
        cream,
        0,
        true,
      );
    for (let i = 0; i < 45; i++) {
      const y = 220 + rand() * 435;
      line([1450, y, 1050 + rand() * 370, y - 50, 1450, y - 9], dark, 0, true);
    }
  }
  if (id === 'luffy') {
    x.save();
    x.translate(938, 466);
    x.rotate(-0.07);
    box(-114, -48, 228, 60, dark);
    type('ONE PIECE', 0, -3, 187, 43, cream);
    line([0, 11, -7, 35, 18, 10], dark, 0, true);
    x.restore();
  }
  x.globalAlpha = 0.18;
  for (let y = 0; y < 900; y += 7)
    for (let u = (y % 2) * 4; u < 1440; u += 7)
      disc(u, y, 0.5 + 1.5 * Math.sin(u * 0.005 + y * 0.012) ** 2, dark);
  x.globalAlpha = 1;
  const s = new Scene(document.createElement('canvas'), {
    route: 'YABA   •   LAFTEL',
    horizon: 0.705,
    busX: id === 'buggy' ? 0.47 : 0.73,
    busRow: 9,
  });
  s.resize(1440, 900);
  s.busW = 315;
  const palette = paletteAt(hour);
  s.draw(3, 0, palette, 920);
  x.drawImage(s.canvas, 0, 0, 1440, 900);
  x.save();
  x.translate(720, 340);
  x.rotate(id === 'buggy' ? 0.025 : -0.042);
  type(title, 6, 21, 1160, 232, dark, 'Ink', 19);
  type(title, 0, 2, 1160, 232, id === 'luffy' ? '#fff9dc' : id === 'buggy' ? cream : ink, 'Ink', 9);
  x.restore();
  box(32, 32, 1376, 74, dark);
  type('ROAD TO LAFTEL    /    19 OF 19', 264, 81, 394, 33, cream, 'Marker');
  type('EMPEROR    /    ' + name.toUpperCase(), 1144, 81, 412, 35, cream, 'Marker');
  x.save();
  x.translate(73, 145);
  x.rotate(-0.035);
  box(-4, -32, 640, 58, cream);
  type(top, 311, 6, 587, 30, dark, 'Marker');
  x.restore();
  x.save();
  x.translate(68, 763);
  x.rotate(-0.035);
  box(-4, -39, 493, 72, cream);
  type(bottom, 237, 14, 441, 52, dark);
  x.restore();
  x.restore();
}
