import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import { cloud, figure, outdoors, plankWall, stoneWall } from './cast';
import { at } from './kit';
import type { YearCards } from './types';
import { cub, lyingWolf, sittingWolf } from './wolf';

/** Uma ovelha de 60 de largura; a que sobra tem outra lã e outras orelhas. */
function sheep(kit: Parameters<typeof cub>[0], odd: boolean): void {
  const { land } = kit;
  const wool = odd ? 'steel' : 'cloth';
  land
    .oval(0, 0, 28, 4, shade('ink'), 0.3)
    .line('M-14 -8V-1M-6 -8V-1M8 -8V-1M15 -8V-1', shade('dark'), 4);
  for (const [x, y, r] of [[-18, -18, 10], [-8, -26, 11], [6, -27, 11], [17, -19, 10], [0, -15, 13], [-12, -13, 9], [12, -13, 9]] as const) {
    land.disc(x, y, r, odd ? half(wool) : light(wool));
  } // prettier-ignore
  land.area('M-26 -14Q0 -2 26 -14Q22 -3 0 -4Q-22 -3 -26 -14Z', shade(wool), 0.45);
  if (odd) {
    land
      .area('M16 -28L14 -44L23 -37L30 -44L31 -30Q38 -22 32 -14Q24 -10 18 -16Z', shade('steel'))
      .area('M18 -26L22 -23L18 -21ZM30 -26L26 -23L30 -21Z', glowing('lamp'))
      .oval(26, -15, 2.4, 1.8, shade('ink'))
      .area('M-26 -18Q-40 -18 -44 -4Q-32 -4 -24 -12Z', shade('steel'));
  } else {
    land
      .oval(26, -24, 8, 9.5, shade('dark'))
      .area('M18 -30L10 -28L18 -25ZM33 -30L41 -28L33 -25Z', shade('dark'))
      .disc(24, -34, 6, light('cloth'))
      .disc(23.5, -25, 1.5, light('cloth'))
      .disc(29.5, -25, 1.5, light('cloth'));
  }
}

export const cards: YearCards = {
  /** A loba na pilha de lenha do Salão, com as três crias. */
  spring: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 220);
      land.rect(0, 40, 240, 13, shade('wood')).rect(0, 40, 240, 3.5, half('wood'));
      // A janela do Salão, com a cortina.
      land
        .rect(82, 62, 76, 62, shade('dark'))
        .rect(87, 67, 66, 52, glowing('lamp'))
        .area('M87 67H109Q107 96 92 119H87ZM153 67H131Q133 96 148 119H153Z', plain('red'))
        .line('M120 67V119M87 93H153', shade('dark'), 3.6)
        .rect(76, 122, 88, 6, plain('wood'))
        .rect(0, 218, 240, 82, plain('soil'))
        .area('M0 218Q120 206 240 218V228H0Z', half('soil'));
      // A pilha: achas de topo, fileira sobre fileira.
      land.oval(122, 276, 106, 8, shade('ink'), 0.35);
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < 9 - row; i++) {
          const [x, y] = [37 + row * 10.5 + i * 21, 264 - row * 18.5];
          land.disc(x, y, 11, shade('wood')).disc(x, y, 9, i % 3 ? plain('pine') : light('log'));
          land.disc(x, y, 5.6, half('log'), 0.55).disc(x, y, 2.4, shade('log'), 0.7);
        }
      }
      at(kit, 116, 200, 1.12, () => lyingWolf(kit));
      at(kit, 66, 209, 1.05, () => cub(kit));
      at(kit, 192, 232, 1.1, () => cub(kit), -1);
      at(kit, 42, 287, 1.25, () => cub(kit));
      // O machado, encostado e sem serviço.
      land
        .line('M206 286L222 196', plain('log'), 5.4)
        .area('M213 196L232 190Q238 206 232 216L216 212Z', plain('steel'))
        .area('M228 191L232 190Q238 206 232 216L228 215Q233 204 228 191Z', light('steel'));
    },
  },
  /** Quarenta ovelhas e mais uma. */
  summer: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      kit.sky(176, 92, 17);
      cloud(kit, 66, 84, 0.9);
      cloud(kit, 140, 62, 0.6);
      outdoors(kit, 190);
      conifer(kit, 16, 178, 1.5, 2);
      conifer(kit, 34, 184, 1.2, 2);
      conifer(kit, 222, 176, 1.4, 2);
      for (const [x, y, s] of [[96, 178, 0.3], [122, 175, 0.3], [150, 178, 0.32], [176, 176, 0.3], [78, 190, 0.42], [112, 192, 0.44], [148, 193, 0.44], [184, 191, 0.44]] as const) {
        at(kit, x, y, s, () => sheep(kit, false));
      } // prettier-ignore
      figure(kit, 58, 244, 0.92, {
        robe: 'green',
        head: 'hat',
        hair: 'straw',
        look: 1,
        beard: true,
        hands: [[-20, -30], [26, -54]],
      }); // prettier-ignore
      land.line('M34 246L44 150Q46 138 36 138Q28 139 29 148', plain('pine'), 4);
      at(kit, 128, 224, 0.72, () => sheep(kit, false));
      at(kit, 186, 222, 0.72, () => sheep(kit, false));
      at(kit, 92, 268, 1, () => sheep(kit, false));
      at(kit, 172, 284, 1.36, () => sheep(kit, true));
      land.line('M6 300q4 -14 -2 -24M14 300q2 -12 8 -20M230 300q-2 -14 4 -24M222 300q-2 -12 -8 -18', plain('verge'), 3); // prettier-ignore
    },
  },
  /** O lobo velho diante do portão, de manhã. */
  autumn: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 222);
      land
        .area('M44 222V116Q44 44 120 44T196 116V222Z', shade('stone'))
        .area('M54 222V118Q54 54 120 54T186 118V222Z', kit.url('s'))
        .disc(120, 128, 60, kit.url('g'))
        .disc(120, 128, 11, 'p-orb tw')
        .area('M54 190Q90 164 122 178T186 170V222H54Z', plain('far', 3))
        .area('M54 206Q100 190 186 200V222H54Z', plain('mid', 1));
      conifer(kit, 72, 204, 1.5, 2);
      conifer(kit, 170, 200, 1.7, 2);
      conifer(kit, 156, 204, 1.2, 2);
      // A grade, levantada até onde deu coragem.
      land
        .line('M72 60V92M88 54V92M104 50V92M120 48V92M136 50V92M152 54V92M168 60V92M58 78H182', shade('ink'), 4)
        .poly([[68, 90], [76, 90], [72, 100]], shade('ink'))
        .poly([[84, 90], [92, 90], [88, 100]], shade('ink'))
        .poly([[100, 90], [108, 90], [104, 100]], shade('ink'))
        .poly([[116, 90], [124, 90], [120, 100]], shade('ink'))
        .poly([[132, 90], [140, 90], [136, 100]], shade('ink'))
        .poly([[148, 90], [156, 90], [152, 100]], shade('ink'))
        .poly([[164, 90], [172, 90], [168, 100]], shade('ink'));
      land
        .rect(0, 220, 240, 80, plain('road'))
        .area('M0 220H54L20 300H0ZM240 220H186L220 300H240Z', half('soil'))
        .line('M70 240h26M150 236h30M50 262h22M176 266h26M96 288h30', shade('road'), 2, 0.6);
      for (const [x, y] of [[36, 236], [208, 244], [62, 280], [192, 288], [150, 254]] as const) {
        land.oval(x, y, 6, 3, plain('leaf1')).oval(x + 9, y + 5, 5, 2.600, plain('leaf2'));
      }
      at(kit, 120, 282, 1.3, () => sittingWolf(kit));
    },
  },
}; // prettier-ignore
