import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { at } from './kit';
import type { YearArt } from './types';

/** A loba deitada, de lado, virada para a direita; o pé é o meio do chão. */
export function lyingWolf(kit: Kit, coat = 'steel'): void {
  kit.land
    .oval(0, 1, 46, 4, shade('ink'), 0.3)
    .area('M-38 -6Q-62 -2 -60 -14Q-58 -24 -40 -18Z', half(coat))
    .area('M-60 -14Q-59 -20 -53 -21L-55 -7Q-61 -8 -60 -14Z', light('cloth'))
    .area('M-42 0Q-48 -20 -30 -27Q-10 -33 12 -30Q30 -34 36 -24L40 0Z', plain(coat))
    .area('M-42 0Q-46 -12 -38 -20Q-20 -6 10 -10L14 0Z', half(coat))
    .area('M-34 0Q-36 -16 -22 -17Q-8 -16 -10 0Z', plain(coat))
    .line('M-32 -4Q-34 -16 -21 -17', shade(coat), 1.6, 0.7)
    .area('M18 0H52Q54 -7 46 -7H26Z', light(coat))
    .line('M44 -6v5M48 -6v5', shade(coat), 1.2)
    .area('M16 -30Q18 -46 26 -52L25 -66L36 -56L46 -64L47 -51Q54 -47 66 -40Q70 -36 66 -32Q54 -28 44 -28Q36 -14 24 -8Q12 -16 16 -30Z', plain(coat))
    .area('M44 -28Q54 -28 66 -32Q70 -36 66 -39L50 -36Q40 -34 36 -24Q30 -14 24 -8Q36 -14 44 -28Z', light('cloth'))
    .area('M27 -62L34 -54L27 -51ZM44 -60L45 -51L39 -54Z', shade('dark'))
    .area('M16 -30Q20 -20 24 -8Q12 -16 16 -30Z', half(coat))
    .oval(66.5, -37.5, 2.8, 2.2, shade('ink'))
    .area('M44 -45Q49 -46 52 -42Q47 -40 44 -45Z', glowing('lamp'))
    .disc(48.4, -43.2, 1.1, shade('ink')); // prettier-ignore
}

/** Uma cria sentada. */
export function cub(kit: Kit, coat = 'steel'): void {
  kit.land
    .area('M-8 0Q-20 -2 -19 -12Q-10 -10 -7 -5Z', half(coat))
    .area('M-10 0Q-12 -16 -2 -20H6Q12 -10 10 0Z', plain(coat))
    .area('M2 0Q0 -12 5 -18Q12 -10 10 0Z', light('cloth'))
    .area('M-10 -20Q-12 -30 -9 -40L-2 -34H6L13 -40Q15 -30 13 -22Q8 -14 2 -14Q-6 -14 -10 -20Z', plain(coat))
    .area('M2 -14Q-3 -18 -2 -24Q2 -28 7 -24Q9 -18 2 -14Z', light('cloth'))
    .disc(-3, -27, 1.5, shade('ink'))
    .disc(8, -27, 1.5, shade('ink'))
    .oval(2.600, -21.500, 2, 1.500, shade('ink')); // prettier-ignore
}

/** O lobo sentado, de frente: o velho, com o focinho cinzento. */
export function sittingWolf(kit: Kit): void {
  const { land } = kit;
  land
    .oval(0, 0, 46, 6, shade('ink'), 0.34)
    .area('M22 -4Q48 0 52 -16Q54 -28 42 -34Q44 -18 24 -16Z', half('steel'))
    .area('M42 -34Q54 -28 52 -16Q46 -20 43 -26Z', light('cloth'))
    .area('M-30 0Q-38 -26 -26 -56Q-22 -84 0 -88Q22 -84 26 -56Q38 -26 30 0Z', plain('steel'))
    .area('M4 -88Q22 -84 26 -56Q38 -26 30 0H14Q22 -40 4 -88Z', half('steel'))
    .area(
      'M-15 -80L-19 -62L-14 -64L-16 -46L-9 -50L-8 -30L0 -38L8 -30L9 -50L16 -46L14 -64L19 -62L15 -80Z',
      light('cloth'),
    )
    .area('M-14 -40L-15 0H-3L-1 -34ZM14 -40L15 0H3L1 -34Z', light('steel'))
    .area('M15 -40L15 0H8L10 -36Z', half('steel'))
    .area('M-17 0Q-17 -7 -9 -7Q-2 -7 -2 0ZM2 0Q2 -7 9 -7Q17 -7 17 0Z', light('cloth'))
    .line('M-12 -4v4M-7 -4v4M7 -4v4M12 -4v4', half('dark'), 1.3);
  head(kit, 0, -100, 0.86);
}

/** A cabeça de frente, em facetas; serve ao medalhão e ao lobo velho. */
export function head(kit: Kit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M-31 -35L-13 -17Q0 -21 13 -17L31 -35L33 1L23 17L11 23L0 38L-11 23L-23 17L-33 1Z', plain('steel'))
      .area('M0 -20Q7 -20 13 -17L31 -35L33 1L23 17L11 23L0 38Z', half('steel'))
      .area('M-27 -27L-15 -15L-27 -6ZM27 -27L15 -15L27 -6Z', shade('dark'))
      .area('M-33 1L-16 10L-11 23L-23 17ZM33 1L16 10L11 23L23 17Z', light('cloth'))
      .area('M0 -19L-9 -2L0 12L9 -2Z', shade('steel'))
      .area('M0 2L-10 13L-8 25L0 37L8 25L10 13Z', light('cloth'))
      .area('M0 2L10 13L8 25L0 37Z', half('cloth'))
      .area('M-22 -1L-9 4L-14 8.500ZM22 -1L9 4L14 8.500Z', glowing('lamp'))
      .disc(-14, 4.2, 1.9, shade('ink'))
      .disc(14, 4.2, 1.9, shade('ink'))
      .area('M-6 21H6L0 29Z', shade('ink'))
      .line('M0 29V33', shade('ink'), 1.6),
  ); // prettier-ignore
}

/** De longe, uivando: só a silhueta. */
const howling = (kit: Kit, x: number, y: number, s: number, side: 1 | -1) =>
  at(
    kit,
    x,
    y,
    s,
    () =>
      kit.land.area(
        'M-22 0V-15Q-24 -26 -13 -27L-2 -29Q4 -35 6 -42L12 -58L15 -52L24 -61L20 -46Q20 -36 14 -28L13 0H8L6 -16L-9 -14L-13 0H-17L-15 -12L-18 0ZM-20 -20Q-34 -18 -36 -6Q-26 -8 -20 -13Z',
        shade('ink'),
        0.86,
      ),
    side,
  );

export const art: YearArt = {
  glyph: {
    tint: 'stone',
    art: 'bM4 1.800l5 4.700h6l5-4.700 1 11-3.500 4.700-3 .8L12 22.500l-2.500-4.200-3-.8L3 12.800Z|kM6.500 10.800l4 1.700-2.300 1.500ZM17.500 10.800l-4 1.700 2.300 1.500Z|kM10.300 17.300h3.400L12 19.600Z',
  },
  medal(kit) {
    kit.land
      .disc(60, 60, 48, shade('blue'))
      .disc(60, 54, 37, plain('blue'))
      .disc(60, 54, 31, light('cloth'), 0.95)
      .disc(44, 40, 4, half('cloth'), 0.6)
      .disc(76, 34, 2.6, half('cloth'), 0.6)
      .area('M8 92L18 80L26 90L36 76L46 92L74 92L84 76L94 90L102 80L112 92V112H8Z', shade('ink'));
    head(kit, 60, 62, 1.02);
  },
  sign: {
    id: 'wolf',
    back(kit) {
      howling(kit, 968, 262, 0.34, -1);
      howling(kit, 948, 266, 0.26, 1);
    },
    front(kit) {
      at(kit, 647, 317, 0.33, () => {
        lyingWolf(kit);
        at(kit, -22, 6, 0.7, () => cub(kit));
        at(kit, 58, 8, 0.66, () => cub(kit), -1);
        at(kit, 28, 14, 0.62, () => cub(kit));
      });
    },
  },
}; // prettier-ignore
