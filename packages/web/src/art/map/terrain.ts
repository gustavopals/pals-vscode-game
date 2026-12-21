import { d } from '../panorama/pen';
import { type Brush, dark, flat, lit } from './brush';
import type { ArtTerrain } from './types';

/* --- Peças ----------------------------------------------------------------- */

export function pine(b: Brush, x: number, y: number, s: number): void {
  b.cast(x, y, 6 * s).box(x - 0.9 * s, y - 3 * s, 1.8 * s, 3.4 * s, dark('wood'));
  const tiers = [
    [6.2, 2, 8.6],
    [5, 7, 13.4],
    [3.6, 12, 18.5],
  ] as const;
  for (const side of [-1, 1] as const) {
    for (const [w, low, high] of tiers) {
      b.poly(
        [
          [x + side * w * s, y - low * s],
          [x, y - high * s],
          [x, y - (low - 0.9) * s],
        ],
        side < 0 ? dark('pine') : lit('pine'),
      );
    }
  }
}

export function oak(b: Brush, x: number, y: number, s: number, leaf = 'leaf'): void {
  b.cast(x, y, 6.5 * s).box(x - 1.1 * s, y - 5 * s, 2.2 * s, 5.4 * s, dark('wood'));
  b.oval(x - 2.6 * s, y - 8 * s, 4.8 * s, 4.6 * s, dark(leaf))
    .oval(x + 2.4 * s, y - 7.6 * s, 4.6 * s, 4.3 * s, dark(leaf))
    .oval(x + 0.4 * s, y - 11 * s, 5 * s, 4.6 * s, flat(leaf))
    .oval(x + 2 * s, y - 11.6 * s, 2.9 * s, 2.5 * s, lit(leaf));
}

/** Uma montanha de duas faces, com a neve no alto quando `snow`. */
export function peak(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  rock = 'scarp',
  snow = false,
): void {
  const top = [x, y - h] as const;
  const bend = [
    [x + w * 0.16, y - h * 0.68],
    [x - w * 0.06, y - h * 0.46],
    [x + w * 0.2, y - h * 0.2],
    [x + w * 0.08, y],
  ] as const;
  b.cast(x - w * 0.1, y, w * 0.98)
    .poly([top, [x - w * 0.46, y - h * 0.5], [x - w, y], ...[...bend].reverse()], dark(rock))
    .poly([top, [x + w * 0.42, y - h * 0.56], [x + w, y], ...[...bend].reverse()], lit(rock));
  if (snow) {
    const line = y - h * 0.62;
    b.poly(
      [top, [x - w * 0.35, line], [x - w * 0.18, line - 2], [x - w * 0.08, line + 2], bend[0]],
      dark('snow'),
    ).poly([top, bend[0], [x + w * 0.22, line], [x + w * 0.36, line - 1]], flat('snow'));
  }
}

export function hut(b: Brush, x: number, y: number, s: number, roof = 'red'): void {
  b.cast(x, y, 8 * s)
    .poly([[x - 6 * s, y], [x - 6 * s, y - 5 * s], [x - 3 * s, y - 9.5 * s], [x, y - 5 * s], [x, y]], dark('plaster'))
    .poly([[x, y], [x, y - 5 * s], [x + 7 * s, y - 5 * s], [x + 7 * s, y]], lit('plaster'))
    .poly([[x - 3 * s, y - 10.5 * s], [x + 5 * s, y - 10.5 * s], [x + 8.4 * s, y - 4.6 * s], [x + 0.4 * s, y - 4.6 * s]], flat(roof))
    .poly([[x - 3 * s, y - 10.5 * s], [x - 7.2 * s, y - 4.4 * s], [x - 5.6 * s, y - 4.4 * s], [x - 2.4 * s, y - 9 * s]], dark(roof))
    .box(x + 3 * s, y - 3.4 * s, 1.9 * s, 3.4 * s, flat('ink-dark')); // prettier-ignore
}

function stones(b: Brush, x: number, y: number, s: number, rock = 'scarp'): void {
  b.poly([[x - 4 * s, y], [x - 3 * s, y - 3 * s], [x, y - 4 * s], [x + 0.4 * s, y]], dark(rock))
    .poly([[x, y - 4 * s], [x + 3 * s, y - 2.6 * s], [x + 4 * s, y], [x + 0.4 * s, y]], lit(rock)); // prettier-ignore
}

function tuft(b: Brush, x: number, y: number, s = 1, ink = 'verge'): void {
  b.line(x, y, d`l${-2 * s} ${-3 * s}m${2 * s} ${3 * s}v${-4 * s}m0 ${4 * s}l${2 * s} ${-3 * s}`, flat(ink), 0.9); // prettier-ignore
}

/* --- Os oito terrenos ------------------------------------------------------- */

function forest(b: Brush): void {
  // Três fileiras alternadas; a mistura de pinheiro e carvalho muda de mata para mata.
  const oaks = b.luck() * 0.55;
  const seats = [
    [-12, -9], [1, -13], [13, -8], [-20, 3], [-7, 1], [7, 0], [20, 4], [-13, 14], [1, 13], [14, 15], [-1, 25],
  ] as const; // prettier-ignore
  const bare = Math.floor(b.luck() * 4) + 7;
  const trees = seats
    .filter((_, index) => index !== bare)
    .map(([x, y]) => ({ x: x * b.side + b.drift(2), y: y + b.drift(1.8), k: b.luck() }))
    .sort((one, two) => one.y - two.y);
  for (const { x, y, k } of trees) {
    const size = 0.84 + b.luck() * 0.24;
    if (k < oaks) {
      oak(b, x, y, size * 0.98, b.luck() < 0.25 ? 'moss' : 'leaf');
    } else {
      pine(b, x, y, size);
    }
  }
}

function hills(b: Brush): void {
  const s = b.side;
  const tall = 31 + b.luck() * 6;
  const second = 17 + b.luck() * 6;
  peak(b, -11 * s + b.drift(2), 4, 14, second, 'scarp');
  peak(b, 5 * s + b.drift(2), 9, 18, tall, 'scarp', true);
  peak(b, -12 * s + b.drift(3), 16, 12, 10 + b.luck() * 5, 'scarp');
  if (b.luck() < 0.6) {
    pine(b, 16 * s, 17, 0.62);
    pine(b, 10 * s, 20, 0.72);
  } else {
    stones(b, 13 * s, 18, 1);
  }
  tuft(b, 2 * s + b.drift(4), 23);
}

/** Um talhão em perspectiva, com os sulcos ao longo dele. */
function plot(
  b: Brush,
  corners: readonly [
    readonly [number, number],
    readonly [number, number],
    readonly [number, number],
    readonly [number, number],
  ],
  crop: string,
  rows: number,
): void {
  // prettier-ignore
  const [a, c, e, g] = corners;
  b.poly(corners, flat(crop));
  for (let i = 1; i < rows; i++) {
    const t = i / rows;
    const x = a[0] + (c[0] - a[0]) * t;
    const y = a[1] + (c[1] - a[1]) * t;
    b.line(x, y, d`L${b.x + g[0] + (e[0] - g[0]) * t} ${b.y + g[1] + (e[1] - g[1]) * t}`, dark(crop), 1.1); // prettier-ignore
  }
}

function fields(b: Brush): void {
  const s = b.side;
  const crops = ['straw', 'green', 'soil', 'straw'];
  const turn = Math.floor(b.luck() * 4);
  const crop = (index: number) => crops[(index + turn) % 4]!;
  plot(b, [[-22 * s, -11], [-5 * s, -20], [2 * s, -8], [-16 * s, 1]], crop(0), 5); // prettier-ignore
  plot(b, [[-2 * s, -21], [18 * s, -13], [20 * s, -4], [5 * s, -9]], crop(1), 5); // prettier-ignore
  plot(b, [[-18 * s, 5], [3 * s, -5], [9 * s, 7], [-10 * s, 17]], crop(2), 5); // prettier-ignore
  const scene = b.luck();
  if (scene < 0.4) {
    hut(b, 13 * s, 12, 1.05, 'thatch');
    oak(b, 3 * s, 22, 0.62);
  } else if (scene < 0.7) {
    // Um moinho de vento.
    const x = 14 * s;
    b.cast(x, 15, 8)
      .poly([[x - 4.6, 15], [x - 3, 1], [x, 1], [x, 15]], dark('plaster'))
      .poly([[x, 15], [x, 1], [x + 3, 1], [x + 4.6, 15]], lit('plaster'))
      .poly([[x - 4, 1.4], [x, -5], [x + 4, 1.4]], flat('red'))
      .line(x - 7, -8, 'l14 14m0 -14l-14 14', dark('wood'), 1.2)
      .poly([[x - 8.4, -7], [x - 5.4, -10], [x - 1, -3], [x - 2, -2]], flat('cloth'))
      .poly([[x + 8.4, 5], [x + 5.4, 8], [x + 1, 1], [x + 2, 0]], flat('cloth')); // prettier-ignore
  } else {
    // Medas de palha.
    for (const [x, y] of [
      [10, 9],
      [18, 13],
      [9, 18],
    ] as const) {
      b.cast(x * s, y, 4.6)
        .area(x * s - 4, y, 'q0 -8 4 -9q4 1 4 9', flat('straw'))
        .area(x * s, y, 'v-9q4 1 4 9', lit('straw')); // prettier-ignore
    }
  }
  if (b.luck() < 0.5) {
    oak(b, -14 * s, 24, 0.5);
  }
}

function lake(b: Brush): void {
  const s = b.side;
  const lean = b.drift(2);
  const shore = (k: number) =>
    d`m${-23 * k} ${lean}c${2 * k} ${-13 * k} ${16 * k} ${-17 * k} ${25 * k} ${-14 * k}c${13 * k} ${-1 * k} ${23 * k} ${6 * k} ${21 * k} ${16 * k}c${-2 * k} ${11 * k} ${-14 * k} ${14 * k} ${-24 * k} ${12 * k}c${-13 * k} ${2 * k} ${-24 * k} ${-5 * k} ${-22 * k} ${-14 * k}`;
  b.area(0, 0, shore(1.08), flat('sand'))
    .area(0, 0, shore(0.98), dark('water'))
    .area(1, 1.6, shore(0.86), flat('water'));
  const wave = 'q2.5 -2.200 5 0t5 0';
  b.line(-14 + b.drift(3), -2, wave, flat('foam'), 1.2)
    .line(2 + b.drift(3), 8, wave, flat('foam'), 1.2)
    .line(4 + b.drift(3), -8, wave, flat('foam'), 1.2);
  if (b.luck() < 0.5) {
    // Um bote de pesca.
    const x = -3 * s;
    b.poly([[x - 6, 1], [x + 6, 1], [x + 3.6, 4.4], [x - 3.6, 4.4]], flat('wood'))
      .line(x, 1, 'v-12', dark('wood'), 1.1)
      .poly([[x + 0.6, -10.5], [x + 6.6, -1], [x + 0.6, -1]], flat('cloth')); // prettier-ignore
  } else {
    b.oval(-4 * s, 2, 6.4, 2.6, flat('verge'));
    pine(b, -5 * s, 2, 0.62);
    oak(b, -0.5 * s, 3, 0.45);
  }
  pine(b, -19 * s, -7, 0.66);
  pine(b, 18 * s, 18, 0.78);
  pine(b, 12.5 * s, 21, 0.6);
  stones(b, -14 * s, 19, 0.8);
}

function swamp(b: Brush): void {
  const s = b.side;
  const pool = (x: number, y: number, w: number) =>
    b.oval(x, y, w, w * 0.42, dark('bog')).oval(x + 0.6, y + 0.8, w * 0.84, w * 0.3, flat('bog'));
  pool(-9 * s + b.drift(2), -8, 11);
  pool(11 * s, 3 + b.drift(2), 11);
  pool(-6 * s + b.drift(2), 15, 13);
  // Uma árvore seca.
  const x = (b.luck() < 0.5 ? 10 : 13) * s;
  b.cast(x, -7, 5).line(
    x,
    -7,
    'q-1 -8 1 -17m-.5 9q-5 -1 -7 -6m7.500 1q5 -1 6 -6',
    dark('wood'),
    1.9,
  );
  const reeds = [[-20, 4], [-15, 1], [2, 10], [19, 13], [-18, 20], [6, 24]] as const; // prettier-ignore
  for (const [rx, ry] of reeds) {
    const at = rx * s + b.drift(1.5);
    const h = 9 + b.luck() * 4;
    b.line(
      at,
      ry,
      d`q-1 ${-h * 0.5} -3 ${-h * 0.8}m3 ${h * 0.8}v${-h}m0 ${h}q1 ${-h * 0.5} 3.400 ${-h * 0.7}`,
      flat('reed'),
      1.2,
    ) // prettier-ignore
      .box(at - 1, ry - h - 1, 2, 4, dark('wood'));
  }
  b.oval(-9 * s, -8, 1.6, 0.8, flat('leaf')).oval(12 * s, 4, 1.8, 0.8, flat('leaf'));
}

function ruins(b: Brush): void {
  const s = b.side;
  b.oval(0, 9, 23, 10, dark('land-ruins'), 0.4);
  // O arco partido.
  const x = 9 * s;
  b.cast(x, 9, 12)
    .box(x - 10, -10, 5, 19, dark('stone'))
    .box(x - 7, -10, 2.4, 19, flat('stone'))
    .box(x + 5, -6, 5, 15, dark('stone'))
    .box(x + 7.4, -6, 2.6, 15, lit('stone'))
    .area(x - 11, -9, 'q1 -13 12 -13l3 1l-2 4q-7 0 -7.500 8', flat('stone'))
    .area(x - 1, -22, 'l5 .5l-1.500 4.500l-4 -.5', lit('stone'));
  // Colunas de alturas diferentes.
  const column = (cx: number, y: number, h: number) =>
    b.cast(cx, y, 5)
      .box(cx - 2.6, y - h, 2.8, h, dark('stone'))
      .box(cx, y - h, 2.6, h, lit('stone'))
      .box(cx - 3.8, y - 1.4, 7.6, 2.4, flat('stone'))
      .poly([[cx - 3.4, y - h], [cx - 2, y - h - 2.4], [cx + 1, y - h - 1], [cx + 3.4, y - h - 3], [cx + 3.4, y - h]], flat('stone')); // prettier-ignore
  column(-13 * s, 1, 10 + b.luck() * 9);
  column(-19 * s, 11, 6 + b.luck() * 6);
  column(-7 * s, 15, 5 + b.luck() * 8);
  b.poly([[2 * s, 20], [4 * s, 15.500], [12 * s, 16], [13 * s, 20]], flat('stone'))
    .poly([[4 * s, 15.500], [12 * s, 16], [10 * s, 14.200], [6 * s, 14]], lit('stone')); // prettier-ignore
  b.line(x - 10, 6, 'q-3 -4 0 -8m17 4q3 -3 1 -7', flat('verge'), 1.5);
  tuft(b, -14 * s, 20);
  tuft(b, 17 * s, 14);
}

function ironVein(b: Brush): void {
  const s = b.side;
  const x = -3 * s;
  peak(b, 12 * s, 4, 13, 20 + b.luck() * 5, 'iron');
  peak(b, x, 11, 19, 31 + b.luck() * 4, 'iron');
  // O minério na rocha.
  b.line(x - 9, -2, 'l4 -4l1 -5l3 -3', flat('ore'), 2.2)
    .line(x + 5, -9, 'l2 5l4 3l1 5', flat('ore'), 2.2)
    .line(12 * s + 2, -8, 'l3 5', flat('ore'), 1.8);
  // A boca da mina, com o escoramento.
  b.area(x - 5, 11.5, 'v-7q5 -7 10 0v7', flat('ink-dark')).line(
    x - 5.4,
    12,
    'v-9h10.800v9',
    flat('wood'),
    2,
  );
  // O carrinho e o monte de minério.
  const c = 11 * s;
  b.cast(c, 21, 8)
    .poly([[c - 6, 13.5], [c + 6, 13.5], [c + 4.4, 19], [c - 4.4, 19]], dark('wood'))
    .poly([[c - 5, 13.5], [c - 2, 10], [c + 1, 11.5], [c + 3, 10.4], [c + 5, 13.5]], flat('ore'))
    .oval(c - 3, 20, 1.8, 1.8, flat('ink-dark'))
    .oval(c + 3, 20, 1.8, 1.8, flat('ink-dark')); // prettier-ignore
  stones(b, -15 * s, 18, 0.9, 'iron');
  stones(b, -7 * s, 22, 0.7, 'ore');
}

function sanctuary(b: Brush): void {
  b.oval(0, 4, 23, 14, lit('green'), 0.7).oval(0, 4, 13, 7.5, flat('sand'), 0.7);
  const stone = (x: number, y: number, h: number) =>
    b.cast(x, y, 5)
      .poly([[x - 3, y], [x - 2.4, y - h + 2], [x + 0.4, y - h], [x + 0.6, y]], dark('stone'))
      .poly([[x + 0.4, y - h], [x + 2.8, y - h + 2.6], [x + 3.2, y], [x + 0.6, y]], lit('stone')); // prettier-ignore
  stone(-10, -6, 15);
  stone(0, -9, 18);
  stone(10, -6, 15);
  stone(-18, 3, 13);
  stone(18, 3, 13);
  // O altar e a sua chama.
  b.oval(0, 1, 11, 9, flat('glow'), 0.4)
    .poly([[-5, 7], [-4, 2], [4, 2], [5, 7]], flat('stone'))
    .box(-5.6, 0.6, 11.2, 2.4, lit('stone'))
    .area(0, -7, 'q4 3.500 0 7.500q-4 -4 0 -7.500', flat('gold')); // prettier-ignore
  stone(-14, 15, 10);
  stone(14, 15, 10);
  tuft(b, 0, 19);
}

export const PAINTED: Readonly<Record<ArtTerrain, (b: Brush) => void>> = {
  forest,
  hills,
  fields,
  lake,
  swamp,
  ruins,
  ironVein,
  sanctuary,
};

/* --- O avistado: só a pena, sem cor ------------------------------------------ */

/** Um contorno a tinta, com o papel por dentro: o que está atrás não atravessa. */
const outline = (b: Brush, x: number, y: number, path: string) => b.area(x, y, path, 'm-sketch');
const stroke = (b: Brush, x: number, y: number, path: string) => b.line(x, y, path, 'm-ink', 1.1);

const SKETCHED: Readonly<Record<ArtTerrain, (b: Brush) => void>> = {
  forest(b) {
    const seats = [[-10, -6], [6, -9], [-1, 4], [15, 3], [-16, 9], [7, 16], [-6, 19]] as const; // prettier-ignore
    const round = b.luck() < 0.4;
    for (const [x, y] of seats) {
      const at = x * b.side + b.drift(1.6);
      const low = y + b.drift(1.4);
      stroke(b, at, low, 'v-4');
      outline(
        b,
        at,
        low - 3,
        round ? 'c-8 1 -7 -8 -3 -8c0 -6 7 -6 7 0c5 0 4 9 -4 8' : 'h-5l3 -6h-2l4 -7l4 7h-2l3 6h-5',
      );
    }
  },
  hills(b) {
    const mount = (x: number, y: number, w: number, h: number) => {
      outline(b, x - w, y, d`l${w * 0.55} ${-h * 0.62}l${w * 0.45} ${-h * 0.38}l${w * 0.5} ${h * 0.5}l${w * 0.5} ${h * 0.5}`); // prettier-ignore
      // As hachuras da encosta em sombra.
      stroke(b, x + 1, y - h + 4, d`l${w * 0.12} ${h * 0.34}m${w * 0.14} ${-h * 0.14}l${w * 0.1} ${h * 0.4}m${w * 0.14} ${-h * 0.18}l${w * 0.08} ${h * 0.28}`); // prettier-ignore
    };
    const s = b.side;
    mount(-9 * s, 0, 13, 15 + b.luck() * 4);
    mount(8 * s, 8, 15, 22 + b.luck() * 4);
    mount(-8 * s, 17, 12, 11 + b.luck() * 3);
  },
  fields(b) {
    const s = b.side;
    outline(b, -20 * s, -7, d`l${18 * s} -9l${7 * s} 11l${-18 * s} 9`);
    stroke(b, -14 * s, -10, d`l${7 * s} 11m${-1 * s} -14l${7 * s} 11`);
    outline(b, 3 * s, -15, d`l${16 * s} 5l${2 * s} 10l${-12 * s} -4`);
    stroke(b, 9 * s, -13, d`l${5 * s} 10`);
    outline(b, -15 * s, 9, d`l${17 * s} -8l${7 * s} 11l${-17 * s} 8`);
    stroke(b, -9 * s, 6.5, d`l${7 * s} 11m${-2 * s} -14l${7 * s} 11`);
    outline(b, 11 * s - 5, 14, 'v-6l5 -5l5 5v6');
  },
  lake(b) {
    outline(
      b,
      -21,
      0,
      'c2 -11 14 -15 23 -12c12 -1 20 5 19 13c-1 10 -12 13 -21 11c-12 2 -22 -4 -21 -12',
    );
    const wave = 'q2.500 -2.400 5 0t5 0t5 0';
    stroke(b, -13 + b.drift(2), -3, wave);
    stroke(b, -4 + b.drift(3), 3, wave);
    stroke(b, -12 + b.drift(2), 8, wave);
  },
  swamp(b) {
    const seats = [[-11, -7], [9, -9], [-1, 4], [16, 5], [-16, 11], [6, 18]] as const; // prettier-ignore
    for (const [x, y] of seats) {
      const at = x * b.side + b.drift(2);
      const low = y + b.drift(1.5);
      stroke(b, at, low, 'q-1 -5 -4 -7m4 7v-10m0 10q1 -5 4 -7m-10 9h12');
    }
  },
  ruins(b) {
    const s = b.side;
    outline(b, 2 * s - 1, 8, 'v-15q0 -10 9 -10t9 10v15h-4.500v-14q0 -6 -4.500 -6t-4.500 6v14');
    outline(b, -10 * s - 3, 5, d`v${-9 - b.luck() * 7}l3 -2l3 3v${10}`);
    outline(b, -17 * s - 3, 14, 'v-8l2 -2l4 2v8');
    outline(b, -4 * s, 18, 'l2 -4h7l2 4');
  },
  ironVein(b) {
    const s = b.side;
    outline(b, 5 * s, 3, 'l5 -13l5 -5l5 7l5 11');
    outline(b, -21, 13, 'l9 -18l9 -12l8 13l9 17');
    b.area(-8, 13, 'v-6q5 -7 10 0v6', 'm-inked');
    stroke(b, -11, -2, 'l3 -5m9 -2l3 5m-9 -8l2 4');
    outline(b, 12 * s - 3, 19, 'l1 -5l4 -1l3 6');
  },
  sanctuary(b) {
    for (const [x, y, h] of [[-9, -5, 13], [0, -8, 16], [9, -5, 13], [-17, 4, 11], [17, 4, 11], [-12, 15, 9], [12, 15, 9]] as const) {
      outline(b, x - 2.8, y, d`l.6 ${-h + 2}l2.400 -2l2.200 2.400l.6 ${h - 2.4}`);
    } // prettier-ignore
    outline(b, -4, 7, 'l1 -5h6l1 5');
    stroke(b, 0, -1, 'v-3m-5 3l-2 -2m12 2l2 -2');
  },
};

export const sketch = (b: Brush, terrain: ArtTerrain): void => SKETCHED[terrain](b);
