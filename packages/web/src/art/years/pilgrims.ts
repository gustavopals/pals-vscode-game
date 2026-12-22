import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { at } from './kit';
import type { YearArt } from './types';

/** A vieira de quem anda até um santo: o pé é o fecho da concha. */
export function shell(kit: Kit): void {
  const { land } = kit;
  land.area('M-9 0L-15 -8H15L9 0Q0 5 -9 0Z', half('gold'));
  land.area('M0 -4Q-34 -14 -34 -40Q-30 -50 -23 -48Q-19 -60 -11 -56Q-5 -66 0 -60Q5 -66 11 -56Q19 -60 23 -48Q30 -50 34 -40Q34 -14 0 -4Z', plain('gold')); // prettier-ignore
  land.area('M0 -4Q-34 -14 -34 -40Q-30 -50 -23 -48L0 -4L-11 -56Q-19 -60 -23 -48Z', light('gold'));
  land.area('M0 -4L23 -48Q30 -50 34 -40Q34 -14 0 -4Z', half('gold'));
  for (const [x, y] of [[-29, -41], [-17, -51], [-6, -57], [6, -57], [17, -51], [29, -41]] as const) {
    land.line(d`M${x * 0.14} -8L${x} ${y}`, shade('gold'), 1.8);
  } // prettier-ignore
}

/** Um peregrino de capuz, com o bordão e a vela; 46 de altura. */
export function pilgrim(kit: Kit, robe: string, candle: boolean): void {
  kit.land
    .oval(0, 0, 12, 3, shade('ink'), 0.3)
    .area('M-10 0Q-10 -20 -6 -28Q0 -34 6 -28Q11 -18 11 0Z', plain(robe))
    .area('M1 -31Q4 -31 6 -28Q11 -18 11 0H4Q6 -16 1 -31Z', shade(robe), 0.6)
    .area('M-8 -28Q-10 -44 1 -46Q10 -43 8 -28Q0 -22 -8 -28Z', shade(robe))
    .oval(-3, -34, 4, 5, plain('skin'))
    .line('M-13 0L-11 -44', shade('wood'), 2.2)
    .disc(-12.5, -30, 2.4, half('straw')); // prettier-ignore
  if (candle) {
    kit.land.rect(9, -24, 2.6, 7, light('cloth')).oval(10.3, -27, 2, 3.6, glowing('fire')).oval(10.3, -26, 1, 2, glowing('lamp')); // prettier-ignore
  }
}

const ROBES = ['ox', 'purple', 'slate', 'wine', 'timber', 'blue'] as const;

export const art: YearArt = {
  glyph: {
    tint: 'plum',
    art: 'bM12 19.500C5.500 17.500 2 14 2 9.500c1.500-2 3.500-2.300 4.500-1.500C7.200 5 9 3.500 12 3.500S16.800 5 17.500 8c1-.8 3-.5 4.500 1.500 0 4.500-3.500 8-10 10Z|bM8.500 22l1.300-3h4.400l1.300 3Z|lM12 18.500V8M10.500 17.500L6.800 10.500M13.500 17.500l3.700-7',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, half('purple'))
      .area('M60 60L36 6H84ZM60 60L6 38V80ZM60 60L114 38V80ZM60 60L36 114H84Z', plain('purple'))
      .line('M32 100L84 18', shade('wood'), 5.4)
      .line('M88 100L36 18', shade('wood'), 5.4)
      .line('M32 100L84 18M88 100L36 18', light('log'), 1.8)
      .disc(35, 17, 4.4, plain('gold'))
      .disc(85, 17, 4.4, plain('gold'))
      .oval(80, 32, 6, 7, plain('straw'))
      .oval(78, 24, 3.600, 4, half('straw'));
    at(kit, 60, 94, 0.98, () => shell(kit));
  },
  sign: {
    id: 'pilgrims',
    front(kit) {
      const lit = kit.torches;
      const walk = (x: number, y: number, s: number, i: number, side: 1 | -1 = 1) => {
        if (lit) {
          kit.glow(x + 10 * s * side, y - 26 * s, 13, 0.85);
        }
        at(kit, x, y, s, () => pilgrim(kit, ROBES[i % 6]!, true), side);
      };
      // Estrada acima, até o portão.
      ([[606, 303, 0.3], [612, 309, 0.32], [622, 314, 0.34], [630, 322, 0.37], [634, 332, 0.4]] as const)
        .forEach(([x, y, s], i) => walk(x, y, s, i));
      if (kit.siege) {
        return;
      }
      // E pela ponte: os do lado de lá ainda vêm chegando.
      ([[906, 331, 0.4], [922, 323, 0.4], [940, 320, 0.4], [958, 323, 0.4], [974, 331, 0.42], [996, 341, 0.44], [1016, 342, 0.42], [1034, 343, 0.45], [1056, 342, 0.43], [1078, 343, 0.45]] as const)
        .forEach(([x, y, s], i) => walk(x, y, s, i * 5 + 2));
    },
  },
}; // prettier-ignore
