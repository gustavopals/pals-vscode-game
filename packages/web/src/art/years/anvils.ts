import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { at } from './kit';
import type { YearArt } from './types';

/** A bigorna: 92 de largura, com o chifre à esquerda. */
export function anvil(kit: Kit): void {
  kit.land
    .area('M-52 -46Q-34 -48 -24 -48H42V-34Q20 -32 14 -22V-14L26 -4V2H-22V-4L-10 -14V-22Q-24 -32 -36 -36Q-48 -38 -52 -46Z', plain('steel'))
    .area('M8 -48H42V-34Q20 -32 14 -22V-14L26 -4V2H6Q10 -20 8 -48Z', half('steel'))
    .area('M-52 -46Q-34 -48 -24 -48H42V-43H-22Q-40 -43 -52 -46Z', light('steel'))
    .area('M-22 -4H26V2H-22Z', shade('steel')); // prettier-ignore
}

/** O martelo, com a cabeça em (0,0) e o cabo para a direita. */
export function hammer(kit: Kit): void {
  kit.land
    .line('M4 0H56', plain('log'), 6)
    .line('M6 -1.500H54', light('log'), 1.8)
    .area('M-11 -15H11L9 15H-9Z', half('steel'))
    .area('M-11 -15H0L-1 15H-9Z', light('steel')); // prettier-ignore
}

/** Uma ferradura de pé, com a boca para baixo; 40 de altura. */
export function horseshoe(kit: Kit, pigment = 'steel'): void {
  kit.land
    .line('M-10 0Q-20 -20 -13 -31Q-7 -39 0 -39T13 -31Q20 -20 10 0', shade(pigment), 9.6)
    .line('M-10 -1Q-19 -20 -12.500 -30Q-7 -38 0 -38T12.500 -30Q19 -20 10 -1', plain(pigment), 7)
    .line('M-12.500 -30Q-7 -38 0 -38', light(pigment), 2.6)
    .line('M-14 -13v.1M-15 -22v.1M-9 -33v.1M14 -13v.1M15 -22v.1M9 -33v.1', shade('ink'), 2.2); // prettier-ignore
}

const SPARKS = 'M-34 -4L-46 -12M-26 -20L-34 -34M34 -4L46 -12M26 -20L34 -34M0 -26V-42';

export const art: YearArt = {
  glyph: {
    tint: 'ember',
    art: 'lM12 6.500V1.500M6 7L3.500 2.800M18 7l2.500-4.200|bM1.500 10h7V9h13.800c0 3.400-2.700 5.300-6.300 5.800v2.700l3 5H6.500l3-5v-2.700C5.200 14.500 2 13 1.500 10Z',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, shade('warpaint'))
      .disc(60, 50, 40, plain('warpaint'))
      .disc(60, 48, 30, plain('fire'))
      .disc(60, 46, 19, glowing('ember'))
      .disc(60, 45, 10, glowing('lamp'))
      .area('M8 84H112V114H8Z', shade('dark'))
      .area('M34 84H86L92 114H28Z', plain('wood'))
      .oval(60, 85, 27, 4.500, light('log'));
    at(kit, 63, 85, 0.86, () => anvil(kit));
    at(kit, 46, 33, 0.74, () => hammer(kit), 1, -24);
    land.group('transform="translate(58 44) scale(.9)"', () => land.line(SPARKS, glowing('lamp'), 3));
  },
  sign: {
    id: 'anvils',
    front(kit) {
      const { land } = kit;
      // A ferradura da encomenda, pendurada no portão.
      at(kit, 600, 270, 0.44, () => horseshoe(kit, 'gold'));
      // A forja que não coube na Ferraria.
      kit.glow(652, 318, 34, kit.torches ? 1 : 0.7);
      land
        .oval(652, 328, 24, 3, shade('ink'), 0.3)
        .poly([[640, 327], [642, 315], [662, 315], [664, 327]], kit.left('stone'))
        .poly([[654, 327], [654, 315], [662, 315], [664, 327]], kit.right('stone'))
        .oval(652, 315, 10, 2.6, glowing('ember'));
      kit.flame(652, 315, 0.7);
      at(kit, 632, 332, 0.2, () => {
        land.rect(-16, 0, 34, 16, plain('wood'));
        anvil(kit);
      });
      for (const [x, y] of [[657, 336], [664, 337], [660, 332], [671, 337]] as const) {
        at(kit, x, y, 0.2, () => horseshoe(kit));
      }
      kit.smoke(656, 306, 1.1, true, 0.8);
    },
  },
}; // prettier-ignore
