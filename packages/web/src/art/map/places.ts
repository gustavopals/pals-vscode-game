import { type Brush, dark, flat, lit } from './brush';
import { hut, peak, pine } from './terrain';
import type { ArtLake, ArtOrder, ArtPost, MapArtProps } from './types';

const FIELDS = ['azure', 'gules', 'vert', 'sable', 'purpure'];
export type Colors = { field: string; metal: string };
/** Um nome de cor que a carta não conhece cai no azul e ouro. */
export const colorsOf = (banner: MapArtProps['banner']): Colors => ({
  field: FIELDS.includes(banner.field) ? banner.field : 'azure',
  metal: banner.metal === 'silver' ? 'argent' : 'gold',
});

export function flag(b: Brush, x: number, y: number, s: number, colors: Colors): void {
  b.line(x, y, `v${-14 * s}`, dark('wood'), 1.5)
    .poly([[x, y - 14 * s], [x + 10 * s, y - 12.6 * s], [x + 7.6 * s, y - 10 * s], [x + 10 * s, y - 7.4 * s], [x, y - 6.4 * s]], flat(colors.field))
    .poly([[x, y - 11.4 * s], [x + 8.4 * s, y - 10.8 * s], [x + 7.6 * s, y - 10 * s], [x + 8.4 * s, y - 9.2 * s], [x, y - 8.8 * s]], flat(colors.metal)); // prettier-ignore
}

function battlement(b: Brush, x: number, y: number, w: number, ink: string): void {
  const step = w / 5;
  for (let i = 0; i < 3; i++) {
    b.box(x + i * 2 * step, y - 2.6, step, 3, ink);
  }
}

/** Uma torre de duas faces; com `roof`, coberta por um cone. */
function tower(b: Brush, x: number, y: number, w: number, h: number, roof = ''): void {
  b.box(x - w / 2, y - h, w / 2 + 0.3, h, dark('stone')).box(x, y - h, w / 2, h, lit('stone'));
  if (roof === '') {
    battlement(b, x - w / 2 - 0.8, y - h, w + 1.6, flat('stone'));
  } else {
    b.poly([[x - w * 0.7, y - h], [x, y - h - w * 1.25], [x, y - h]], dark(roof))
      .poly([[x, y - h], [x, y - h - w * 1.25], [x + w * 0.7, y - h]], lit(roof)); // prettier-ignore
  }
}

/** A sede: casa comprida, depois solar com torre, depois castelo. */
export function home(b: Brush, level: number, colors: Colors): void {
  b.oval(0, 9, 25, 15, flat('sand'), 0.75);
  if (level <= 2) {
    pine(b, -17, -8, 0.8);
    pine(b, 18, -6, 0.7);
    flag(b, -9, -9, 1.15, colors);
    hut(b, -2, 7, 2.05, 'thatch');
    if (level === 2) {
      hut(b, -15, 16, 0.9, 'thatch');
    }
    // A paliçada da frente, com o vão da entrada.
    for (const x of [-20, -16.5, -13, -9.500, 6, 9.500, 13, 16.500]) {
      b.poly([[x, 22 - Math.abs(x) * 0.18], [x, 15 - Math.abs(x) * 0.18], [x + 1.500, 12.500 - Math.abs(x) * 0.18], [x + 3, 15 - Math.abs(x) * 0.18], [x + 3, 22 - Math.abs(x) * 0.18]], x < 0 ? dark('wood') : flat('wood'));
    } // prettier-ignore
    return;
  }
  const castle = level >= 6;
  b.cast(0, 10, 23);
  if (castle) {
    tower(b, 0, 2, 13, 25);
    flag(b, 0, -25, 0.95, colors);
    b.box(-1.6, -17, 3.2, 5, flat('ink-dark'));
    tower(b, -11, 6, 8, 21, 'blue');
    tower(b, 11, 6, 8, 21, 'blue');
  } else {
    tower(b, 9, 4, 10, 22, 'blue');
    flag(b, -8, -10, 0.95, colors);
    hut(b, -5, 6, 1.75, 'slate');
  }
  // A muralha, o portão e as torres dos cantos.
  b.box(-17, 3, 17, 10, dark('stone')).box(0, 3, 17, 10, flat('stone'));
  battlement(b, -16, 3, 13, dark('stone'));
  battlement(b, 3, 3, 13, flat('stone'));
  tower(b, -18, 15, 7, castle ? 17 : 13);
  tower(b, 18, 15, 7, castle ? 17 : 13);
  b.area(-4, 13, 'v-6q4 -6 8 0v6', flat('ink-dark'));
  if (castle) {
    hut(b, -9, 23, 0.72);
    hut(b, 8, 24, 0.78, 'thatch');
  } else {
    hut(b, 10, 23, 0.72, 'thatch');
  }
}

/**
 * O lago da sede. Sem caderno, é só água; com ele, há argolas e o sinal de um livro, sem prazo; no
 * fim, a figura do que ficou ali. O livro é o mesmo em toda partida.
 */
export function lake(b: Brush, sign: ArtLake | null): void {
  b.area(-12, 21, 'q3 -9 20 -9t22 7q0 10 -20 11t-22 -9', flat('sand'))
    .area(-10, 21, 'q3 -7.500 18 -7.500t20 6q0 8 -18 9t-20 -7.500', dark('water'))
    .area(-8, 21.600, 'q3 -6 16 -6t18 5q0 6.600 -16 7.400t-18 -6.400', flat('water')); // prettier-ignore
  const [x, y] = [9, 21.5];
  if (sign === null || sign === 'notebook') {
    b.line(x - 9, y - 1, 'q2.500 -2 5 0t5 0m4 4q2.500 -2 5 0t5 0', 'm-foam', 0.9);
  }
  switch (sign) {
    case null:
      return;
    case 'notebook': {
      b.line(x - 5, y, 'a5 1.900 0 1 0 10 0a5 1.900 0 1 0 -10 0m-4.500 0a9.500 3.700 0 1 0 19 0a9.500 3.700 0 1 0 -19 0', 'm-foam', 1.2); // prettier-ignore
      const [sx, sy] = [21, -12];
      b.oval(sx, sy, 9.4, 9.4, flat('seal-rim'))
        .oval(sx, sy, 7.8, 7.8, flat('seal'))
        .line(sx - 5, sy - 3.500, 'q3 -1.500 5 0.500q2 -2 5 -0.500v7.500q-3 -1.500 -5 0.500q-2 -2 -5 -0.500zm5 0.500v7.500', 'm-seal-ink', 1.3); // prettier-ignore
      return;
    }
    case 'gate':
      b.box(x - 9, y - 4, 5, 10, dark('stone'))
        .box(x + 4, y - 4, 5, 10, flat('stone'))
        .box(x - 4, y - 1, 8, 7, dark('wood'))
        .line(x - 5, y - 2, 'v-11h10v11', 'm-wood', 1.8);
      break;
    case 'belfry':
      b.line(x - 5, y + 6, 'l1 -18h8l1 18m-9.500 -6l9 -5m-9 0l9 5', 'm-wood', 1.6);
      b.area(x - 8, y - 11.5, 'l8 -9l8 9', flat('red')).area(x, y - 20.5, 'l8 9h-6', dark('red'));
      break;
    case 'raft':
      b.line(x - 10, y + 3, 'q-6 2 -10 0m30 -2q5 -1 8 -6', 'm-gold', 0.9)
        .box(x - 10, y + 1, 20, 4, flat('wood'))
        .line(x - 6, y + 1, 'v-13h12v13', 'm-wood', 1.8);
  }
  // O sino, pequeno, no mesmo lugar em todos.
  b.area(
    x - 4,
    y - 3,
    'q1.500 -1 1.500 -4q0 -3.500 2.500 -4q2.500 0.500 2.500 4q0 3 1.500 4',
    flat('gold'),
  );
}

/** O posto avançado, na frente do terreno: de pé, em obra ou quebrado. */
export function outpost(b: Brush, status: ArtPost, colors: Colors): void {
  const y = 23;
  b.oval(0, y, 13, 4.6, flat('sand')).cast(0, y, 10);
  if (status === 'building') {
    // Meia torre dentro do andaime, com a grua.
    b.box(-6, y - 11, 6.3, 11, dark('stone')).box(0, y - 9, 6, 9, lit('stone'));
    b.line(-9, y, 'v-24m18 24v-24m-20 6h22m-22 9h22m-20 -9l18 9', flat('timber'), 1.7)
      .line(-9, y - 24, 'l13 -5l5 5', flat('timber'), 1.7)
      .line(3, y - 28, 'v9', flat('ink-dark'), 0.9)
      .box(0.8, y - 19, 4.6, 4, flat('stone'));
    return;
  }
  if (status === 'active') {
    tower(b, 0, y, 12, 23);
    b.box(-1.4, y - 17, 2.8, 4.6, flat('ink-dark')).area(
      -2.6,
      y,
      'v-4q2.600 -4 5.200 0v4',
      flat('ink-dark'),
    );
    flag(b, 0, y - 24, 1.35, colors);
    return;
  }
  // Danificado: a torre partida ao meio, o fogo, a fumaça escura e o mastro caído.
  b.area(1, y - 16, 'c-7 -5 3 -10 -2 -17c-3 -7 5 -8 5 -14c7 7 4 12 3 17c5 7 0 11 -1 14', flat('soot'), 0.72)
    .poly([[-8, y], [-8, y - 20], [-5.500, y - 17], [-3, y - 21], [-1.500, y - 13], [0, y - 11], [0, y]], dark('stone'))
    .poly([[0, y], [0, y - 11], [3, y - 13], [5, y - 7], [8, y - 8], [8, y]], lit('stone'))
    .line(-4.500, y - 17, 'l2.500 5l-3 4l3.500 7', flat('ink-dark'), 1.4)
    .area(3, y - 6, 'q-6 -4 0 -13q1 4 3.500 6q3 4 0 7', flat('fire'))
    .area(3, y - 6, 'q-2.500 -2 .5 -6.500q3 3 1.500 6.500', flat('gold'))
    .line(8, y + 1, 'l11 -8', dark('wood'), 1.6)
    .poly([[19, y - 8], [14, y - 13.500], [10, y - 7], [15, y - 5]], flat(colors.field))
    .poly([[-16, y + 2], [-14, y - 3], [-10, y - 2], [-9, y + 2]], flat('stone')); // prettier-ignore
}

/* --- Lugares ----------------------------------------------------------------- */

/** O acampamento dos saqueadores: com a ameaça de pé, há bandeira e fogueira. */
export function camp(b: Brush, active: boolean): void {
  const tent = (x: number, y: number, s: number, cloth: string) =>
    b.cast(x, y, 11 * s)
      .poly([[x - 10 * s, y], [x - 1 * s, y - 16 * s], [x + 1 * s, y]], dark(cloth))
      .poly([[x - 1 * s, y - 16 * s], [x + 10 * s, y - 1 * s], [x + 1 * s, y]], lit(cloth))
      .poly([[x - 5 * s, y], [x - 1.200 * s, y - 9 * s], [x - 0.500 * s, y]], flat('ink-dark')); // prettier-ignore
  peak(b, 15, -7, 10, 12);
  tent(9, 6, 0.9, 'hide');
  tent(-8, 10, 1.15, active ? 'war' : 'hide');
  if (active) {
    b.line(-9, -8, 'v-13', dark('wood'), 1.5)
      .poly([[-9, -21], [2, -18], [-9, -14]], flat('war'))
      .oval(7, 18, 8, 4.5, flat('fire'), 0.35)
      .area(7, 9, 'q6 5 3 11h-6q-3 -6 3 -11', flat('fire'))
      .area(7, 13, 'q3 3 1 7h-2.500q-1 -4 1.500 -7', flat('gold')); // prettier-ignore
  }
  b.line(1, 21, 'l12 -2m-12 -1l12 3', dark('wood'), 1.8);
}

/** A toca: com a ameaça de pé, há olhos no escuro. */
export function den(b: Brush, active: boolean): void {
  pine(b, -18, -4, 0.9);
  pine(b, 19, -3, 0.8);
  peak(b, 0, 14, 23, 34, 'scarp');
  b.area(-10, 14, 'q0 -15 10 -16q10 1 10 16', flat('ink-dark'));
  if (active) {
    b.poly([[-6, 5], [-1.500, 7], [-5, 8.500]], flat('gold'))
      .poly([[6, 5], [1.500, 7], [5, 8.500]], flat('gold')); // prettier-ignore
  }
  b.line(-15, 21, 'l7 -2m-7.500 -.5l2 1.600m16 2l6 -1.600', flat('cloth'), 1.7);
  pine(b, 16, 22, 0.75);
}

/** A Fortaleza: muros negros em lanças, sobre a rocha. */
export function fortress(b: Brush): void {
  peak(b, -13, 0, 13, 22, 'iron');
  peak(b, 14, -1, 13, 20, 'iron');
  b.cast(0, 17, 24);
  const keep = (x: number, y: number, w: number, h: number) =>
    b.poly([[x - w, y], [x - w * 0.8, y - h], [x, y - h], [x, y]], dark('horde'))
      .poly([[x, y], [x, y - h], [x + w * 0.8, y - h], [x + w, y]], lit('horde'))
      .poly([[x - w, y - h], [x - w * 0.7, y - h - 6], [x - w * 0.3, y - h], [x, y - h - 8], [x + w * 0.3, y - h], [x + w * 0.7, y - h - 6], [x + w, y - h]], flat('horde')); // prettier-ignore
  keep(0, 8, 8, 24);
  keep(-15, 14, 5.5, 18);
  keep(15, 14, 5.5, 18);
  b.box(-16, 5, 32, 11, dark('horde'));
  for (let x = -16; x < 16; x += 4) {
    b.poly(
      [
        [x, 6],
        [x + 2, 0.5],
        [x + 4, 6],
      ],
      flat('horde'),
    );
  }
  b.area(-4.5, 16, 'v-6q4.500 -6 9 0v6', flat('fire'))
    .line(-2, 16, 'v-8m4 8v-8m-6 4h8', flat('ink-dark'), 1.1)
    .poly(
      [
        [-3.5, -12],
        [3.5, -12],
        [3.5, 0],
        [0, -3],
        [-3.5, 0],
      ],
      flat('war'),
    )
    .oval(0, -8, 1.7, 1.7, flat('ink-dark'));
  b.poly([[-22, 23], [-19, 14], [-17, 23]], dark('wood')).poly([[17, 23], [19, 14], [22, 23]], dark('wood')); // prettier-ignore
}

/** Um lugar com nome: a placa do caminho. */
export function landmark(b: Brush): void {
  const x = -13;
  b.oval(x + 1, 21, 7, 2.6, flat('sand'))
    .line(x, 21, 'v-15', dark('wood'), 2.2)
    .poly([[x - 5, 6], [x + 6, 6], [x + 9, 9], [x + 6, 12], [x - 5, 12]], flat('timber'))
    .line(x - 2.500, 9, 'h6', dark('wood'), 1.1); // prettier-ignore
}

/* --- Marcas por cima do desenho ------------------------------------------------ */

/**
 * O medalhão das ordens possíveis, cada uma com a sua figura. O de reivindicar é menor: com vaga
 * para um posto, ele aparece em quase toda terra explorada.
 */
export function medal(b: Brush, order: ArtOrder): void {
  const k = order === 'claim' ? 0.72 : 1;
  const [x, y] = [order === 'claim' ? 18.5 : 16.5, order === 'claim' ? -10.5 : -9];
  b.oval(x, y, 9.4 * k, 9.4 * k, flat('seal-rim')).oval(x, y, 7.8 * k, 7.8 * k, flat('seal'));
  const mark = (dx: number, dy: number, path: string, width = 1.9) =>
    b.line(x + dx, y + dy, path, 'm-seal-ink', width);
  switch (order) {
    case 'claim':
      mark(-2, 3.6, 'v-7.2', 1.4);
      b.poly([[x - 2, y - 3.8], [x + 3.8, y - 1.8], [x - 2, y + 0.4]], flat('seal-ink')); // prettier-ignore
      break;
    case 'repair':
      mark(-4, 4.5, 'l5.5 -5.5');
      mark(-1, -4, 'l5 5', 3.6);
      break;
    case 'attack':
      mark(-4, 4, 'l8.5 -8.5m0 8.5l-8.5 -8.5');
      mark(-5, 1.5, 'l3.5 3.5m3 0l3.5 -3.5', 1.4);
      break;
    case 'explore':
      b.poly([[x + 4.4, y - 4.4], [x + 1.6, y + 1.6], [x - 1.6, y - 1.6]], flat('seal-ink'))
        .poly([[x - 4.4, y + 4.4], [x - 1.6, y - 1.6], [x + 1.6, y + 1.6]], flat('seal-ink'), 0.55); // prettier-ignore
      break;
  }
}
