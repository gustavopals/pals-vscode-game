import { glowing, half, light, plain, shade } from '../panorama/kit';
import { house } from '../panorama/buildings';
import { figure, outdoors, plankWall } from './cast';
import { comet } from './comet';
import type { YearCards } from './types';
import type { SceneKit } from '../scenes/kit';

function stars(kit: SceneKit, floor: number): void {
  for (let i = 0; i < 26; i++) {
    kit.land.disc(
      (i * 83) % 240,
      14 + ((i * 47) % floor),
      0.8 + (i % 3) * 0.4,
      glowing('star'),
      i % 3 ? 0.6 : 0.95,
    );
  }
}

const egg = (kit: SceneKit, x: number, y: number, s = 1) =>
  kit.land
    .area(`M${x} ${y - 9 * s}Q${x + 7 * s} ${y - 6 * s} ${x + 6 * s} ${y + 1 * s}Q${x + 5 * s} ${y + 6 * s} ${x} ${y + 6 * s}Q${x - 5 * s} ${y + 6 * s} ${x - 6 * s} ${y + 1 * s}Q${x - 7 * s} ${y - 6 * s} ${x} ${y - 9 * s}Z`, light('cloth')); // prettier-ignore

export const cards: YearCards = {
  /** Abel já sabia. Cobra um ovo. */
  spring: {
    hour: 'night',
    draw(kit) {
      const { land } = kit;
      land.rect(0, 0, 240, 300, kit.url('s'));
      stars(kit, 130);
      land.group('transform="translate(172 86) scale(.86)"', () => comet(land));
      outdoors(kit, 196);
      house(kit, 40, 200, 1.7, { roof: 'red', w: 34, tall: 1.2 });
      house(kit, 214, 196, 1.5, { roof: 'thatch', w: 32, tall: 1 });
      land.area('M84 196Q120 190 150 196Q170 240 214 300H20Q70 240 84 196Z', plain('road'));
      // A fila, cada um com o seu ovo.
      (['wine', 'blue', 'green'] as const).forEach((robe, i) => {
        const [x, y, s] = [178 + i * 23, 246 - i * 10, 1.02 - i * 0.13];
        figure(kit, x, y, s, {
          robe, head: (['scarf', 'cap', 'hood'] as const)[i]!, hair: ['gold', 'red', 'dark'][i]!, look: -1, eyes: 'wide', hands: [[-19, -46], [-10, -44]],
        });
        egg(kit, x - 15 * s, y - 52 * s, s);
      });
      figure(kit, 92, 284, 1.72, {
        robe: 'wine', head: 'hood', look: 1, eyes: 'closed', mouth: 'smile', hands: [[-20, -36], [26, -96]],
      });
      land.line('M137 118V106', plain('skin'), 4.4);
      // O cesto do pagamento.
      land.oval(152, 292, 30, 4, shade('ink'), 0.35);
      for (const [x, y] of [[136, 262], [148, 258], [161, 259], [170, 263], [154, 266], [142, 268]] as const) egg(kit, x, y, 1.05);
      land
        .area('M126 266H180L172 292Q152 296 134 292Z', plain('log'))
        .area('M158 266H180L172 292Q162 294 154 294Z', half('log'))
        .line('M128 275H178M131 284H175M140 267L143 292M153 267V293M166 267L163 292', shade('wood'), 1.7)
        .line('M124 266H182', light('log'), 4.6);
    },
  },
  /** O tesoureiro, as dívidas e a ampulheta. */
  summer: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 216);
      land
        .area('M66 154V84Q66 40 120 40T174 84V154Z', shade('dark'))
        .area('M74 148V86Q74 49 120 49T166 86V148Z', kit.url('s'));
      for (const [x, y] of [[90, 80], [104, 62], [150, 74], [84, 112], [156, 118], [138, 58]] as const) land.disc(x, y, 1.3, glowing('star'));
      land.group('transform="translate(140 100) scale(.36)"', () => comet(land));
      land.line('M120 49V148M74 100H166', shade('dark'), 3.4).rect(58, 150, 124, 8, plain('wood'));
      land.rect(0, 214, 240, 86, shade('dark'));
      kit.glow(196, 190, 92);
      figure(kit, 122, 268, 1.36, {
        robe: 'green', head: 'cap', hair: 'purple', beard: true, look: 0, eyes: 'wide', mouth: 'open', hands: [[-17, -86], [17, -86]],
      });
      // A mesa das promessas.
      land
        .area('M10 232H230L240 250H0Z', light('log'))
        .rect(0, 249, 240, 51, plain('wood'))
        .line('M0 268H240M0 286H240', shade('wood'), 1.8, 0.7);
      for (const [x, y, turn] of [[56, 240, -8], [92, 244, 5], [160, 243, -4], [40, 258, 10], [86, 268, -6], [150, 268, 8], [196, 264, -10]] as const) {
        land.group(`transform="translate(${x} ${y}) rotate(${turn})"`, () =>
          land.rect(-17, -10, 34, 22, light('cloth')).line('M-12 -4H12M-12 1H10M-12 6H2', shade('ink'), 1.5, 0.7).disc(11, 7, 3, plain('warpaint')),
        );
      }
      // A vela e a ampulheta.
      land
        .rect(190, 200, 12, 34, light('cloth'))
        .oval(196, 236, 17, 4, half('gold'))
        .area('M190 198Q188 184 196 174Q204 184 202 198Z', glowing('fire'))
        .area('M193 198Q192 190 196 184Q200 190 199 198Z', glowing('lamp'))
        .rect(24, 184, 38, 6, plain('gold'))
        .rect(24, 234, 38, 6, plain('gold'))
        .area('M29 190H57Q56 204 45 212Q56 220 57 234H29Q30 220 41 212Q30 204 29 190Z', plain('ice'), 0.85)
        .area('M33 198H53Q51 205 43 211Q35 205 33 198ZM31 234Q34 224 43 222T55 234Z', plain('straw'))
        .line('M43 211V224', plain('straw'), 1.8)
        .line('M27 190V234M59 190V234', shade('gold'), 2.6);
      for (const [x, y] of [[118, 256], [118, 251], [118, 246], [130, 258], [130, 253]] as const) land.oval(x, y, 9, 3.600, shade('gold')).oval(x, y - 1.500, 9, 3.400, plain('gold'));
    },
  },
  /** O mundo não acabou, e ninguém sabe o que dizer. */
  autumn: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 126, 20);
      land.group('transform="translate(214 40) scale(.2)" opacity=".7"', () => comet(land));
      outdoors(kit, 190);
      house(kit, 34, 198, 1.9, { roof: 'red', w: 34, tall: 1.4 });
      house(kit, 210, 198, 1.9, { roof: 'green', w: 34, tall: 1.4 });
      land.area('M0 200Q120 190 240 200V300H0Z', light('road')).area('M96 194H144L190 300H50Z', light('straw'), 0.45);
      // De costas para nós e de cara para o sol, de banho tomado.
      const crowd = [
        [66, 238, 0.84, 'blue', 'short', 'dark'], [96, 234, 0.8, 'red', 'long', 'ox'], [146, 234, 0.8, 'green', 'bun', 'dark'], [176, 238, 0.84, 'purple', 'short', 'straw'],
        [44, 270, 1.14, 'wine', 'bun', 'steel'], [84, 276, 1.2, 'gold', 'short', 'ox'], [160, 276, 1.2, 'slate', 'long', 'straw'], [200, 270, 1.14, 'green', 'bald', 'steel'],
      ] as const;
      for (const [x, y, s, robe, head, hair] of crowd) figure(kit, x, y, s, { robe, head, hair, back: true });
      // O galinheiro vazio: só penas.
      land
        .area('M104 292Q104 268 124 268T144 292Z', plain('log'))
        .line('M112 291V273M118 291V269M124 291V268M130 291V269M136 291V273M105 282H143', shade('ink'), 2.2)
        .line('M103 292H145', shade('wood'), 5);
      for (const [x, y, turn] of [[86, 292, 20], [160, 292, -30], [60, 288, 60], [186, 290, 10], [148, 262, -50]] as const) {
        land.group(`transform="translate(${x} ${y}) rotate(${turn})"`, () => land.area('M-9 0Q0 -7 10 0Q0 6 -9 0Z', light('cloth')).line('M-12 0H8', half('cloth'), 1));
      }
    },
  },
}; // prettier-ignore
