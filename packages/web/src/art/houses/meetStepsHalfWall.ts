import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { hermogenes } from './halfWallCast';
import { fradique } from './stepsCast';
import type { HouseCards } from './types';

/** A catapulta de família: uma cadeira de balanço, de lado, com uma pedra no assento. */
function heirloom(kit: SceneKit): void {
  kit.land
    .oval(2, 4, 64, 6, shade('ink'), 0.35)
    .line('M-60 -14Q0 18 62 -12', shade('wood'), 9)
    .line('M-60 -16Q0 16 62 -14', plain('wood'), 5.5)
    .line('M-28 -4L-24 -52M34 -2L36 -50', plain('wood'), 7)
    .line('M-27 -26H36', half('wood'), 5)
    .line('M-30 -50L-58 -132', plain('wood'), 9)
    .line('M-18 -54L-44 -132', half('wood'), 6)
    .line('M-32 -72L-22 -74M-38 -90L-28 -92M-44 -108L-34 -110M-52 -130L-40 -132', light('wood'), 6)
    .rect(-36, -58, 80, 10, light('wood')).rect(-36, -51, 80, 4, shade('wood'))
    .line('M-38 -82H36V-54', plain('wood'), 6.5)
    .disc(39, -82, 5, light('wood'))
    // A almofada, a corda e o contrapeso: as provas.
    .area('M-30 -64Q0 -70 38 -64V-57H-30Z', plain('red'))
    .area('M-14 -66Q-20 -90 2 -94Q26 -94 24 -66Z', plain('stone')).area('M8 -94Q26 -94 24 -66H10Q18 -80 8 -94Z', half('stone')).line('M-6 -78l6 -4l5 5', shade('stone'), 1.8)
    .line('M-54 -122Q-74 -96 -64 -60', light('straw'), 3).disc(-64, -52, 8, plain('steel')).line('M-64 -60V-56', shade('steel'), 3);
} // prettier-ignore

export const cards: HouseCards = {
  /** Um diz catapulta, o outro também dizia, até pagar. */
  meetStepsHalfWall: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 222);
      land.rect(0, 220, 240, 80, half('wood')).line('M0 248H240M0 276H240', shade('wood'), 1.8, 0.6);
      // Dois tiros, e os dois foram parar à esquerda.
      land.area('M40 62l14 -10l12 8l8 -4l4 16l-8 6l4 12l-14 4l-8 10l-14 -8l-2 -12l-8 -6Z', shade('ink')).area('M44 66l12 -8l10 6l6 -2l2 10l-8 6l2 8l-10 2l-6 8l-10 -6l-2 -8Z', kit.url('s'));
      land.line('M34 58l-10 -8M78 100l10 10M36 96l-10 6M82 60l8 -6', shade('stone'), 2);
      land.disc(28, 236, 8, plain('stone')).oval(28, 244, 11, 2.4, shade('ink'), 0.4);
      land.line('M128 134Q104 66 70 74', light('cloth'), 2.6, 0.85).line('M78 66L68 75L80 82', light('cloth'), 2.6, 0.85);
      // O tapete do Salão, onde ela talvez fique.
      land.oval(124, 278, 98, 17, plain('red')).oval(124, 278, 86, 13, plain('gold')).oval(124, 278, 82, 12, half('red'));
      hermogenes(kit, 44, 282, 1.46, { look: 1, eyes: 'closed', hands: [[-14, -36], [30, -86]] });
      fradique(kit, 200, 276, 1.5, { look: -1, hands: [[-30, -76], [18, -40]] });
      at(kit, 124, 278, 1.02, () => heirloom(kit), -1);
    },
  },
}; // prettier-ignore
