import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { at } from './kit';
import type { YearArt } from './types';

/** Uma flor de cinco pétalas. */
export function flower(kit: Kit, x: number, y: number, r: number, ink = light('cloth')): void {
  for (let i = 0; i < 5; i++) {
    const turn = (i * Math.PI * 2) / 5 - Math.PI / 2;
    kit.land.disc(x + Math.cos(turn) * r, y + Math.sin(turn) * r, r * 0.78, ink);
  }
  kit.land.disc(x, y, r * 0.62, plain('gold'));
}

const petal = (i: number) =>
  i % 3 === 0 ? light('red') : i % 3 === 1 ? light('cloth') : light('purple');

/** O arco de flores: 80 de largura e 92 de altura, com o pé no chão. */
export function flowerArch(kit: Kit): void {
  const { land } = kit;
  land.line('M-36 0V-48A36 38 0 0 1 36 -48V0', plain('conifer'), 9).line('M-36 0V-48A36 38 0 0 1 36 -48V0', light('verge'), 3); // prettier-ignore
  const seats = [
    [-36, -4], [-35, -20], [-36, -36], [-34, -52], [-29, -66], [-19, -78], [-7, -85],
    [7, -85], [19, -78], [29, -66], [34, -52], [36, -36], [35, -20], [36, -4],
  ] as const; // prettier-ignore
  seats.forEach(([x, y], i) => flower(kit, x + (i % 2 ? 1.5 : -1.5), y, 4.2, petal(i)));
}

/** Um festão entre dois pregos, com flores no fio. */
function festoon(kit: Kit, ax: number, ay: number, bx: number, by: number): void {
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2 + 14];
  kit.land.line(d`M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`, plain('conifer'), 3);
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const x = (1 - t) ** 2 * ax + 2 * t * (1 - t) * mx + t * t * bx;
    const y = (1 - t) ** 2 * ay + 2 * t * (1 - t) * my + t * t * by;
    kit.land.disc(x, y, 2, petal(i));
  }
}

function ring(kit: Kit, x: number, side: 1 | -1): void {
  kit.land
    .line(d`M${x - 19} 62a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`, shade('gold'), 8.6)
    .line(d`M${x - 19} 61a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`, plain('gold'), 6)
    .line(
      d`M${x - 13 * side} 47a19 19 0 0 ${side > 0 ? 1 : 0} ${10 * side} -4.500`,
      light('gold'),
      2.6,
    );
}

export const art: YearArt = {
  glyph: {
    tint: 'red',
    art: 'lM8.300 10a5.900 5.900 0 1 0 .1 0ZM15.700 10a5.900 5.900 0 1 0 .1 0Z|bM12 8.300C8.500 6 7.800 4.300 8.500 2.900 9.200 1.500 11.200 1.500 12 3.200c.8-1.700 2.800-1.700 3.500-.3.7 1.400 0 3.100-3.500 5.400Z',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, plain('wine'))
      .disc(60, 58, 37, plain('red'))
      .disc(60, 56, 29, light('red'), 0.55)
      .area('M14 84Q36 70 60 84Q84 70 106 84Q84 100 60 92Q36 100 14 84Z', plain('conifer'))
      .area('M20 82Q38 78 56 86Q38 92 20 82ZM100 82Q82 78 64 86Q82 92 100 82Z', light('verge'));
    ring(kit, 47, 1);
    ring(kit, 73, -1);
    // O elo: um pedaço do primeiro passa por cima do segundo.
    land.line('M62.500 72.500A19 19 0 0 1 57 77.800', shade('gold'), 8.6).line('M64.200 69A19 19 0 0 1 53.500 78.900', plain('gold'), 6);
    flower(kit, 60, 90, 6.4);
    flower(kit, 42, 91, 4.4, light('purple'));
    flower(kit, 78, 91, 4.4, light('purple'));
    land.area('M60 36Q48 28 50 21Q53 14 60 21Q67 14 70 21Q72 28 60 36Z', light('cloth'));
  },
  sign: {
    id: 'weddings',
    front(kit) {
      if (kit.torches) {
        // À noite, as velas da festa: sem elas, as flores sumiriam no escuro.
        kit.glow(600, 280, 26, 0.9);
      }
      at(kit, 600, 299, 0.42, () => flowerArch(kit));
      for (const [ax, ay, bx, by] of [[480, 272, 512, 280], [512, 280, 546, 284], [546, 284, 580, 286], [620, 286, 654, 284], [654, 284, 688, 280], [688, 280, 720, 272]] as const) {
        festoon(kit, ax, ay, bx, by);
      }
      if (kit.siege) {
        return;
      }
      // A mesa comprida, com a toalha e os bolos.
      at(kit, 646, 328, 0.46, () => {
        kit.land
          .oval(0, 2, 48, 5, shade('ink'), 0.3)
          .area('M-46 0L-42 -20H42L46 0Q34 -5 23 0Q12 -5 0 0Q-12 -5 -23 0Q-34 -5 -46 0Z', light('cloth'))
          .area('M8 -20H42L46 0Q34 -5 23 0Q16 -3 10 -2Z', half('cloth'))
          .rect(-10, -30, 20, 10, light('cloth'))
          .rect(-7, -38, 14, 8, light('red'))
          .rect(-4, -45, 8, 7, light('cloth'))
          .disc(0, -47, 2.600, plain('red'))
          .oval(-28, -22, 8, 3, plain('gold'))
          .oval(28, -22, 8, 3, plain('gold'))
          .disc(-28, -25, 3.600, plain('red'))
          .disc(27, -25, 3.600, plain('green'));
      });
    },
  },
}; // prettier-ignore
