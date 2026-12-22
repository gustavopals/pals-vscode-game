import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import type { Pen } from '../panorama/pen';
import { at } from './kit';
import type { YearArt } from './types';

/** O cometa: a estrela de oito pontas em (0,0) e a cauda de 200 para a esquerda e para cima. */
export function comet(pen: Pen, tail = 1): void {
  pen
    .area('M6 -9Q-70 -62 -206 -86Q-96 -34 -8 10Z', glowing('star'), 0.26 * tail)
    .area('M4 -7Q-60 -44 -158 -84Q-80 -26 -6 8Z', glowing('lamp'), 0.4 * tail)
    .area('M2 -6Q-60 -26 -180 -48Q-84 -8 -5 7Z', glowing('star'), 0.42 * tail)
    .area('M0 -4Q-44 -26 -112 -52Q-54 -10 -4 5Z', glowing('flake'), 0.75 * tail)
    .disc(0, 0, 19, glowing('lamp'), 0.22)
    .disc(0, 0, 13, glowing('lamp'), 0.36)
    .area('M0 -17L3.400 -5L12 -12L5 -3.400L17 0L5 3.400L12 12L3.400 5L0 17L-3.400 5L-12 12L-5 3.400L-17 0L-5 -3.400L-12 -12L-3.400 -5Z', glowing('lamp'))
    .disc(0, 0, 5.4, glowing('flake')); // prettier-ignore
}

/** Alguém de braço no ar, apontando para cima. */
function gazer(kit: Kit, x: number, y: number, s: number, robe: string, side: 1 | -1): void {
  at(
    kit,
    x,
    y,
    s,
    () =>
      kit.land
        .oval(0, 0, 11, 3, shade('ink'), 0.3)
        .area('M-9 0L-6 -26Q0 -31 6 -26L9 0Z', plain(robe))
        .line('M-5 -24L-17 -42', plain(robe), 4)
        .disc(-18, -44, 2.6, plain('skin'))
        .disc(-1, -35, 6, plain('skin'))
        .area('M-4 -40Q4 -44 6 -34Q5 -30 2 -30Q3 -36 -4 -40Z', shade('dark')),
    side,
  );
}

export const art: YearArt = {
  glyph: {
    tint: 'gold',
    art: 'lM12.500 10.500L3.500 2.500M9.500 15L1.500 10.500M16.500 9L12.500 2|bM16 9.500l1.700 3.700 4 .5-3 2.700.8 4L16 18.500l-3.500 1.900.8-4-3-2.700 4-.5Z',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, shade('blue'))
      .area('M12 60A48 48 0 0 1 108 60Q60 34 12 60Z', shade('ink'), 0.4);
    for (const [x, y, r] of [
      [84, 30, 1.6], [96, 48, 1.2], [70, 22, 1.1], [30, 72, 1.5], [22, 58, 1], [92, 64, 1], [46, 84, 1.1], [58, 26, 0.9],
    ] as const) {
      land.disc(x, y, r, glowing('star'));
    }
    land
      .area('M8 98Q26 82 46 92Q62 78 80 90Q98 82 112 94V114H8Z', shade('conifer'))
      .area('M50 114V92H56V88H60V92H66V86H70V80L74 74L78 80V86H82V92H88V114Z', shade('ink'))
      .rect(72, 88, 3, 5, glowing('lamp'))
      .rect(58, 98, 3, 5, glowing('lamp'));
    land.group('transform="translate(78 60) scale(.62)"', () => comet(land));
  },
  sign: {
    id: 'comet',
    sky(pen) {
      pen.group('transform="translate(520 158) scale(.92)"', () => comet(pen));
    },
    front(kit) {
      gazer(kit, 645, 314, 0.44, 'red', 1);
      gazer(kit, 657, 322, 0.48, 'blue', 1);
      gazer(kit, 643, 331, 0.52, 'gold', 1);
      // A luneta do escrivão, no tripé.
      at(kit, 630, 307, 0.44, () =>
        kit.land
          .line('M0 -22L-9 0M0 -22L9 0M0 -22V0', shade('wood'), 3)
          .line('M10 -16L-18 -36', half('gold'), 7)
          .line('M-12 -32L-20 -38', light('gold'), 9),
      );
    },
  },
}; // prettier-ignore
