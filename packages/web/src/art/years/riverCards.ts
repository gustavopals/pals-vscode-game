import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { cloud, figure, outdoors } from './cast';
import { at } from './kit';
import { fish, raft } from './river';
import type { YearCards } from './types';

/** Meio nabo, com a rama; a face cortada fica do lado de quem não o tem. */
function halfTurnip(kit: Kit): void {
  kit.land
    .area('M0 -14Q-18 -14 -19 2Q-17 17 -3 22L0 34Z', light('cloth'))
    .area('M0 -14Q-18 -14 -19 2Q-10 -4 0 -3Z', plain('purple'))
    .area('M0 -14V34L4 20V-10Z', plain('snow'))
    .line('M-4 -14Q-12 -26 -20 -28M-3 -14Q-4 -30 -9 -38M-2 -14Q3 -26 2 -36', plain('green'), 5); // prettier-ignore
}

export const cards: YearCards = {
  /** Zeferino, Balbina e o riacho que mudou de lado. */
  spring: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(58, 76, 13);
      cloud(kit, 160, 72, 0.95);
      outdoors(kit, 182);
      leafy(kit, 24, 184, 1.5, 1);
      leafy(kit, 214, 180, 1.4, 3);
      land
        .area('M118 176Q88 190 112 208Q150 226 116 250Q92 270 106 300H164Q156 276 176 254Q200 224 156 206Q134 194 146 176Z', kit.url('w'))
        .line('M118 176Q88 190 112 208Q150 226 116 250Q92 270 106 300M146 176Q134 194 156 206Q200 224 176 254Q156 276 164 300', shade('verge'), 3)
        .line('M118 196h16M130 214h22M140 232h24M126 252h26M118 272h30M116 288h34', 'p-glint tw', 2, 0.8);
      // O nabal, cortado ao meio.
      for (const [x, y] of [[18, 268], [44, 276], [70, 284], [20, 292], [50, 297], [196, 270], [222, 276], [200, 290], [228, 296]] as const) {
        land
          .oval(x, y, 9, 4, shade('soil'))
          .disc(x, y - 4, 6, light('purple'))
          .line(`M${x} ${y - 9}q-6 -8 -10 -8M${x} ${y - 9}q0 -10 -1 -13M${x} ${y - 9}q6 -8 10 -8`, plain('green'), 3);
      }
      figure(kit, 58, 262, 1.4, {
        robe: 'red', head: 'hat', hair: 'straw', beard: true, look: 1, mouth: 'flat', hands: [[-16, -30], [26, -64]],
      });
      figure(kit, 190, 262, 1.4, {
        robe: 'blue', head: 'scarf', hair: 'gold', apron: true, look: -1, mouth: 'flat', hands: [[-26, -64], [16, -30]],
      });
      at(kit, 101, 166, 0.86, () => halfTurnip(kit));
      at(kit, 147, 166, 0.86, () => halfTurnip(kit), -1);
    },
  },
  /** A balsa, o cunhado e a volta que se paga. */
  summer: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(186, 74, 13);
      cloud(kit, 64, 70, 0.9);
      outdoors(kit, 158);
      conifer(kit, 14, 158, 1.8, 1);
      conifer(kit, 226, 156, 2, 1);
      conifer(kit, 210, 160, 1.4, 1);
      // Os do lado de lá, discutindo o preço.
      ['blue', 'wine', 'green', 'gold', 'purple', 'red', 'slate'].forEach((robe, i) => {
        figure(kit, 48 + i * 21, 166 + (i % 2) * 4, 0.42, {
          robe, head: (['hat', 'scarf', 'short', 'bun', 'hood', 'cap', 'bald'] as const)[i]!, hair: ['straw', 'red', 'dark', 'ox', 'dark', 'blue', 'ox'][i]!, hands: i % 2 ? [[-22, -82], [18, -30]] : [[-18, -30], [24, -84]], mouth: 'open',
        });
      });
      land
        .area('M0 176Q60 168 120 175T240 172V300H0Z', kit.url('w'))
        .line('M0 176Q60 168 120 175T240 172', shade('verge'), 3)
        .line('M12 194h30M70 190h22M150 188h34M204 200h26M20 216h18M196 222h34M8 286h40M80 292h50M170 288h48', 'p-glint tw', 2, 0.75);
      at(kit, 122, 258, 1.72, () => raft(kit));
      figure(kit, 92, 252, 1.3, {
        robe: 'red', head: 'hat', hair: 'straw', look: 1, mouth: 'smile', hands: [[-26, -58], [34, -48]],
      });
      land.line('M34 122L74 290', plain('pine'), 5.4).disc(58, 176, 5.600, plain('skin'));
      land.disc(136, 189, 6, plain('skin')).oval(136, 183, 8, 3, plain('gold')).oval(136, 181, 8, 3, light('gold'));
      // A tabuleta: ir é de graça.
      land
        .line('M184 256V186', plain('wood'), 6)
        .area('M156 172H216L224 184L216 197H156Z', light('log'))
        .area('M156 190H221L216 197H156Z', half('log'))
        .area('M164 184h16M164 184l6 -5M164 184l6 5Z', shade('ink'))
        .line('M164 184h14M164 184l5 -4M164 184l5 4', shade('ink'), 2.4)
        .disc(196, 184, 6.500, plain('gold'))
        .disc(196, 184, 3.200, shade('gold'));
      land.line('M66 286Q120 296 178 286', 'p-glint tw', 2.4, 0.8);
    },
  },
  /** A cerca de pé no meio do leito, com os peixes do lado de dentro. */
  autumn: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      kit.sky(54, 96, 14);
      cloud(kit, 158, 78, 0.9);
      outdoors(kit, 160);
      leafy(kit, 24, 164, 1.5, 0);
      leafy(kit, 220, 160, 1.5, 1);
      // O moinho de Gaspar, rio acima.
      land
        .rect(128, 118, 40, 42, plain('plaster'))
        .rect(150, 118, 18, 42, half('plaster'))
        .area('M120 122L138 96H160L176 122Z', plain('red'))
        .area('M148 96H160L176 122H154Z', half('red'))
        .line('M108 146a15 15 0 1 0 30 0a15 15 0 1 0 -30 0M123 131V161M108 146H138M112 135L134 157M134 135L112 157', shade('wood'), 3)
        .area('M0 172Q50 160 118 164T240 166V300H0Z', kit.url('w'))
        .line('M0 172Q50 160 118 164T240 166', shade('verge'), 3)
        .line('M10 188h26M90 182h30M170 184h36M206 206h26M4 210h20', 'p-glint tw', 2, 0.75);
      // A sombra dos peixes, dentro.
      land.area('M34 222Q120 204 206 222V276Q120 292 34 276Z', plain('blue'), 0.35);
      const shoal = [[78, 238, 0.8, 'fire', 1], [126, 232, 0.86, 'gold', 1], [170, 242, 0.8, 'steel', -1], [102, 262, 0.95, 'steel', 1], [150, 268, 1, 'fire', -1], [64, 266, 0.8, 'gold', 1]] as const;
      for (const [x, y, s, ink, side] of shoal) {
        at(kit, x, y, s, () => fish(kit, ink), side);
      }
      at(kit, 122, 176, 1.25, () => fish(kit, 'fire'), 1, -34);
      land.line('M98 208q-8 -8 -6 -16M150 206q8 -8 5 -16M110 212q6 -5 14 -5t14 5', 'p-glint tw', 2.6, 0.95);
      const post = (x: number, y: number, h: number) =>
        land.rect(x - 5, y - h, 10, h, plain('wood')).rect(x + 1, y - h, 4, h, shade('wood')).poly([[x - 5, y - h], [x, y - h - 7], [x + 5, y - h]], light('log')).line(`M${x - 9} ${y}h18`, 'p-glint tw', 2.2, 0.9);
      land.line('M30 206H210M30 220H210', half('wood'), 5);
      for (const x of [30, 66, 102, 138, 174, 210]) post(x, 228, 38);
      land.line('M20 256L220 256M18 272L222 272', plain('wood'), 7).line('M20 254L220 254M18 270L222 270', light('log'), 2);
      for (const x of [20, 70, 120, 170, 220]) post(x, 290, 56);
    },
  },
}; // prettier-ignore
