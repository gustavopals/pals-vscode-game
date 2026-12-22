import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { cloud, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { perpetua } from './fordCast';
import { hermogenes } from './halfWallCast';
import { rampart, river } from './props';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** Ele põe a pedra de manhã, ela a tira à tarde: o sol está dos dois lados. */
  meetFordHalfWall: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      land.rect(0, 0, 240, 300, kit.url('s'));
      // A manhã de um lado, a tarde do outro, e o arco de duas semanas entre as duas.
      land.line('M34 118Q120 6 206 118', light('cloth'), 2.4, 0.7);
      for (const [x, y] of [[34, 116], [206, 116]] as const) land.disc(x, y, 40, kit.url('g')).disc(x, y, 12, 'p-orb tw');
      land.disc(78, 74, 4, 'p-orb tw', 0.6).disc(120, 62, 4, 'p-orb tw', 0.6).disc(162, 74, 4, 'p-orb tw', 0.6);
      cloud(kit, 118, 100, 0.8);
      outdoors(kit, 162);
      conifer(kit, 228, 164, 1.5, 1);
      leafy(kit, 206, 164, 1.3, 1);
      river(kit, 172, 226);
      rampart(kit, -8, 154, 62, 232);
      land.area('M0 226Q80 216 160 226T240 220V306H0Z', plain('near')).area('M100 306Q112 270 128 262Q150 270 156 306Z', plain('road'));
      hermogenes(kit, 62, 288, 1.54, { look: 1, hands: [[-14, -58], [32, -60]] });
      perpetua(kit, 184, 288, 1.54, { look: -1, mouth: 'smile', hands: [[-34, -60], [14, -58]] });
      // A pedra em julgamento, que ninguém larga.
      at(kit, 122, 196, 1, () =>
        land.area('M-26 -14L20 -18L28 -9V14L-20 19L-28 10Z', plain('stone')).area('M20 -18L28 -9V14L19 15Z', half('stone')).area('M-26 -14L20 -18L28 -9L-19 -5Z', light('stone')).line('M-12 5l6 -2l5 4M6 10l6 -4', shade('stone'), 1.8), 1, 2);
      land.disc(102, 209, 7, plain('log')).disc(142, 208, 7, plain('skin'));
      // A marca de onde ela fica, e de onde ela sai.
      land.oval(122, 278, 34, 8, shade('road')).line('M100 262q-12 4 -14 12M144 262q12 4 14 12', light('cloth'), 2.4, 0.8).area('M82 270l3 12l8 -9ZM162 270l-3 12l-8 -9Z', light('cloth'), 0.8);
    },
  },
}; // prettier-ignore
