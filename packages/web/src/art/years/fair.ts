import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { at } from './kit';
import type { YearArt } from './types';

/** A barraca redonda, de gomos: 100 de largura e 96 de altura, com a bandeirola. */
export function marquee(kit: Kit, pigment: string, flag = 'gold'): void {
  const { land } = kit;
  const cloth = kit.winter ? 'snow' : 'cloth';
  land.oval(2, 0, 52, 5, shade('ink'), 0.3);
  // As paredes, em sete panos, e a porta.
  for (let i = 0; i < 7; i++) {
    const x = -42 + i * 12;
    const ink = i % 2 ? 'cloth' : pigment;
    land.poly(
      [
        [x, 0],
        [x, -42],
        [x + 12, -42],
        [x + 12, 0],
      ],
      i > 3 ? half(ink) : plain(ink),
    );
  }
  land.area('M-11 0Q-8 -20 0 -32Q8 -20 11 0Z', shade('ink')).area('M-11 0Q-9 -18 0 -32Q-1 -14 -14 -2Z', light(pigment)); // prettier-ignore
  // O telhado: do mastro à saia.
  for (let i = 0; i < 7; i++) {
    const [a, b] = [-50 + (i * 100) / 7, -50 + ((i + 1) * 100) / 7];
    const ink = i % 2 ? cloth : pigment;
    land.area(d`M0 -84Q${a * 0.4} -56 ${a} -42H${b}Q${b * 0.4} -56 0 -84Z`, i > 3 ? half(ink) : plain(ink)); // prettier-ignore
    land.area(d`M${a} -42H${b}Q${b} -33 ${(a + b) / 2} -33Q${a} -33 ${a} -42Z`, i > 3 ? shade(ink) : half(ink)); // prettier-ignore
  }
  land
    .line('M0 -82V-100', shade('dark'), 2)
    .area('M1 -100L20 -95L1 -89Z', plain(flag))
    .disc(0, -101, 2.2, plain('gold'));
}

/** Um cordão de bandeirolas entre dois pontos. */
export function bunting(
  kit: Kit,
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
  sag: number,
  s: number,
): void {
  const { land } = kit;
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2 + sag * 2];
  land.line(d`M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`, shade('dark'), 0.9 * s);
  const count = Math.max(4, Math.round(Math.abs(bx - ax) / (7 * s)));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) ** 2 * ax + 2 * t * (1 - t) * mx + t * t * bx;
    const y = (1 - t) ** 2 * ay + 2 * t * (1 - t) * my + t * t * by;
    const ink = ['red', 'gold', 'blue', 'cloth', 'green'][i % 5]!;
    land.poly([[x - 2.6 * s, y], [x + 2.6 * s, y], [x, y + 6 * s]], light(ink)); // prettier-ignore
  }
}

export const art: YearArt = {
  glyph: {
    tint: 'red',
    art: 'lM12 6V1.500|kM12 1l6 2.200-6 2.300Z|bM4 13v9h16v-9Z|bM12 5.500C10.500 9.500 6 11.500 1.500 13.500h21C18 11.500 13.500 9.500 12 5.500Z|kM9.300 22c.2-3 1.200-5 2.700-6.500 1.500 1.500 2.500 3.500 2.700 6.500Z',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, half('blue'))
      .rect(8, 58, 104, 54, light('straw'))
      .area('M8 64Q30 52 60 58T112 56V74H8Z', plain('fire'), 0.35)
      .rect(8, 88, 104, 24, plain('soil'))
      .oval(60, 90, 50, 5, shade('soil'), 0.6);
    at(kit, 26, 88, 0.42, () => marquee(kit, 'green', 'red'));
    at(kit, 96, 88, 0.42, () => marquee(kit, 'purple', 'red'));
    at(kit, 60, 98, 0.8, () => marquee(kit, 'red'));
    bunting(kit, [60, 26], [14, 38], 8, 1);
    bunting(kit, [60, 26], [106, 38], 8, 1);
  },
  sign: {
    id: 'fair',
    back(kit) {
      for (const [x, y, s, ink] of [
        [1052, 334, 0.4, 'blue'],
        [1022, 342, 0.52, 'red'],
        [1086, 342, 0.46, 'green'],
      ] as const) {
        at(kit, x, y, s, () => marquee(kit, ink));
      }
    },
    front(kit) {
      at(kit, 651, 331, 0.4, () => marquee(kit, 'red'));
      // Os cordões atravessam a estrada, da Taverna às casas do outro lado.
      bunting(kit, [578, 318], [651, 292], 7, 0.86);
      bunting(kit, [651, 292], [690, 312], 4, 0.86);
      if (kit.torches && !kit.siege) {
        for (const x of [598, 624, 672]) {
          kit.glow(x, 317, 12, 0.9);
          kit.land.disc(x, 317, 1.8, glowing('lamp'));
        }
      }
    },
  },
}; // prettier-ignore
