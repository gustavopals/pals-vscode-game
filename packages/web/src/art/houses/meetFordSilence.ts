import { light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { cloud, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { perpetua, tariff } from './fordCast';
import { board, river } from './props';
import { nun } from './silenceCast';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** As freiras atravessam pelas pedras, caladas; a tabela fala sozinha. */
  meetFordSilence: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(52, 66, 12);
      cloud(kit, 160, 74, 0.9);
      outdoors(kit, 150);
      conifer(kit, 14, 152, 1.6, 1);
      conifer(kit, 34, 152, 1.2, 1);
      leafy(kit, 226, 152, 1.6, 1);
      river(kit, 160);
      // As pedras, da margem de lá à de cá, com uma freira em cada uma.
      const crossing = [[44, 178, 0.6, 'closed'], [84, 200, 0.76, undefined], [66, 236, 0.98, 'closed'], [118, 272, 1.2, undefined]] as const;
      for (const [x, y, s, eyes] of crossing) {
        land.oval(x, y + 5 * s, 32 * s, 9 * s, shade('stone')).oval(x, y, 32 * s, 9 * s, light('stone')).line(`M${x - 38 * s} ${y + 9 * s}h${20 * s}M${x + 16 * s} ${y + 11 * s}h${22 * s}`, 'p-glint tw', 2.2);
        nun(kit, x, y + 1, s, { look: 1, eyes, hands: s > 1 ? [[-18, -46], [22, -72]] : [[-6, -44], [9, -44]] });
      }
      // O voto, mostrado: um dedo na boca, a giz.
      at(kit, 146, 176, 1, () =>
        board(kit, 48, 42, 'M-9 0a9 10 0 1 0 18 0a9 10 0 1 0 -18 0M-4 -4v.4M4 -4v.4M-4 4h8M0 14V2', 2.4), 1, 6);
      land.disc(144, 197, 6, plain('skin'));
      land.area('M240 214Q196 210 178 232Q160 262 168 306H240Z', plain('near')).area('M240 214Q196 210 178 232Q172 242 169 254Q190 226 240 224Z', light('near'), 0.5);
      tariff(kit, 212, 252, 0.94);
      perpetua(kit, 180, 306, 1.16, { look: -1, mouth: 'open', hands: [[-32, -46], [26, -72]] });
      // A palma aberta, à espera, com o recibo já pronto.
      land.oval(142, 251, 8, 4, plain('skin')).area('M138 246l4 -7l8 4l-4 7Z', light('cloth'));
      land.line('M172 296l4 -10l4 10', shade('verge'), 2.4);
      land.line('M20 260h24M10 282h32', 'p-glint tw', 2.4, 0.8);
    },
  },
}; // prettier-ignore
