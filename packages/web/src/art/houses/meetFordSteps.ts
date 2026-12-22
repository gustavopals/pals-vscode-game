import { half, light, plain, shade } from '../panorama/kit';
import { plankWall } from '../years/cast';
import { at } from '../years/kit';
import { perpetua } from './fordCast';
import { bowl, candle } from './props';
import { fradique } from './stepsCast';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** A mesma bolsa, puxada pelos dois, e a dívida dando a volta na mesa. */
  meetFordSteps: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 218);
      land.rect(0, 216, 240, 84, half('wood')).line('M0 246H240M0 274H240', shade('wood'), 1.8, 0.6);
      kit.glow(120, 110, 110, 0.8);
      // As setas do dinheiro: vai, volta e nunca chega.
      land
        .line('M66 98Q90 44 150 58Q176 66 182 92', plain('gold'), 5).area('M172 88L193 86L185 106Z', plain('gold'))
        .line('M176 148Q160 164 132 164M108 164Q80 164 66 146', plain('gold'), 5).area('M57 152L75 144L62 131Z', plain('gold'));
      for (const [x, y] of [[84, 70], [108, 55], [134, 53], [160, 62]] as const) land.disc(x, y, 7.4, shade('gold')).disc(x, y, 6, light('gold')).disc(x, y, 2.6, plain('gold'));
      perpetua(kit, 48, 262, 1.62, { look: 1, mouth: 'open', hands: [[-16, -44], [32, -58]] });
      fradique(kit, 192, 262, 1.62, { look: -1, eyes: 'closed', hands: [[-32, -58], [16, -44]] });
      // A bolsa.
      land
        .area('M103 164Q92 178 96 192Q120 204 144 192Q148 178 137 164Z', plain('red')).area('M126 164H137Q148 178 144 192Q136 197 126 198Q136 180 126 164Z', half('red'))
        .area('M100 156Q110 164 120 157Q130 164 140 156L137 166H103Z', light('red')).line('M103 166H137', plain('gold'), 3).disc(120, 181, 7, plain('gold')).disc(120, 181, 3, shade('gold'))
        .disc(100, 168, 7, plain('skin')).disc(140, 168, 7, plain('skin'));
      land.oval(120, 266, 116, 9, shade('ink'), 0.3).rect(110, 238, 20, 52, shade('wood')).oval(120, 238, 114, 22, shade('wood')).oval(120, 232, 114, 22, plain('wood')).oval(120, 231, 104, 18, light('wood'));
      bowl(kit, 62, 236, 1.5);
      bowl(kit, 178, 236, 1.5);
      bowl(kit, 120, 248, 1.7);
      candle(kit, 120, 224, 36);
      at(kit, 160, 246, 1, () => land.line('M0 0L16 -5', plain('pine'), 2.6).oval(-3, 1, 5, 3, plain('pine')));
      land.line('M56 210q-5 -7 0 -13M67 210q-5 -7 0 -13M172 210q-5 -7 0 -13M183 210q-5 -7 0 -13', light('cloth'), 3, 0.7);
    },
  },
}; // prettier-ignore
