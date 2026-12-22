import { light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { board } from './props';
import { nun } from './silenceCast';
import { fradique, staircase } from './stepsCast';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** Noventa e sete, escrito numa lousa, sem comentário. */
  meetStepsSilence: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(36, 84, 11);
      cloud(kit, 60, 60, 0.7);
      cloud(kit, 214, 96, 0.7);
      outdoors(kit, 204);
      staircase(kit, 134, 214, 1.38);
      conifer(kit, 226, 208, 1.7, 1);
      leafy(kit, 14, 208, 1.6, 1);
      // Quem já subiu a contar e perdeu a conta no quinquagésimo.
      at(kit, 118, 144, 1, () => figure(kit, 0, 0, 0.3, { robe: 'red', head: 'hat', hair: 'straw', hands: [[-22, -70], [18, -30]] }));
      at(kit, 160, 176, 1, () => figure(kit, 0, 0, 0.34, { robe: 'gold', head: 'cap', hair: 'green', hands: [[-8, -70], [18, -30]] }));
      land.area('M0 224Q80 212 160 222T240 218V306H0Z', plain('near')).area('M58 306Q70 250 88 222H146Q170 256 188 306Z', plain('road'));
      // O portão do convento e a lousa pendurada.
      land.rect(2, 160, 14, 140, light('stone')).rect(11, 160, 5, 140, shade('stone')).rect(-2, 152, 22, 10, plain('stone')).line('M14 176H72', plain('wood'), 5).line('M30 178V190M64 178V190', shade('ink'), 1.8);
      at(kit, 47, 209, 1, () =>
        board(kit, 62, 44, 'M-6 -5a6.5 6.5 0 1 0 -13 0a6.5 6.5 0 1 0 13 0V3Q-7 12 -17 11M4 -11H19Q12 0 10 12', 4));
      nun(kit, 52, 304, 0.9, { look: 1, eyes: 'closed', mouth: 'smile', hands: [[-6, -44], [7, -44]] });
      fradique(kit, 172, 302, 1.62, { look: -1, eyes: 'wide', hands: [[-30, -70], [20, -84]] });
      // Os três em obras: uma escada de mão, duas tábuas e um letreiro.
      at(kit, 118, 288, 1, () => {
        land.oval(0, 6, 28, 4, shade('ink'), 0.3);
        for (let i = 0; i < 3; i++) land.rect(-24 + i * 5, -2 - i * 9, 40, 8, i % 2 ? plain('stone') : light('stone')).rect(-24 + i * 5, 4 - i * 9, 40, 2.6, shade('stone'));
        land.line('M-28 6L-30 -34M22 6L24 -34M-34 -20L28 -28', plain('pine'), 3);
      });
    },
  },
}; // prettier-ignore
