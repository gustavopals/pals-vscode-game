import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { clothTable, cloud, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { helmet, rosaura } from './halfWallCast';
import { chair, rampart, washing } from './props';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** A cadeira do posto, com o elmo em cima; embaixo, duzentas pedras viradas. */
  halfWallStone: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      kit.sky(176, 104, 22);
      cloud(kit, 72, 70, 0.8);
      outdoors(kit, 206);
      conifer(kit, 224, 208, 1.9, 1);
      conifer(kit, 202, 210, 1.4, 1);
      rampart(kit, -6, 152, 140, 250);
      // As falhas de onde as pedras já saíram.
      for (const [x, y] of [[76, 200], [104, 185], [90, 215], [106, 230], [62, 230]] as const) land.rect(x, y, 27, 14, shade('ink'), 0.55);
      kit.glow(60, 110, 60, 0.7);
      at(kit, 58, 152, 1, () => chair(kit));
      helmet(kit, 58, 112, 1.3, -6);
      land.line('M100 152V74', half('wood'), 4).area('M100 76L132 82L124 91L132 100L100 97Z', plain('red'));
      land.area('M0 246Q80 238 160 246T240 242V300H0Z', plain('near'));
      // As viradas, em fila, sem nome nenhum.
      for (let i = 0; i < 9; i++) {
        const [x, y] = [22 + (i % 5) * 25 + (i > 4 ? 12 : 0), i > 4 ? 262 : 276];
        land.rect(x - 11, y - 8, 22, 13, i % 2 ? plain('stone') : light('stone')).rect(x - 11, y + 2, 22, 3, shade('stone'));
      }
      rosaura(kit, 180, 290, 1.5, { look: -1, mouth: 'flat', hands: [[-28, -48], [20, -46]] });
      // A de agora, revirada e limpa com a mão.
      at(kit, 160, 218, 1, () => land.area('M-24 -13L16 -16L24 -8V12L-18 16L-26 8Z', plain('stone')).area('M16 -16L24 -8V12L15 13Z', half('stone')).area('M-24 -13L16 -16L24 -8L-17 -5Z', light('stone')).line('M-10 2l4 -2l5 3M4 5l3 -3', shade('stone'), 1.6), 1, -4);
      land.disc(139, 219, 7, plain('log')).disc(188, 224, 7, plain('log'));
      land.line('M44 292l4 -9l4 9M214 296l4 -9l4 9M118 296l3 -8l4 8', shade('verge'), 2.4);
    },
  },
  /** O tratado pronto, o vinho servido e, no lugar da bandeira branca, uma camisa. */
  halfWallTreaty: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(194, 70, 12);
      cloud(kit, 60, 60, 0.8);
      outdoors(kit, 184);
      leafy(kit, 226, 188, 1.8, 2);
      rampart(kit, -6, 146, 96, 240);
      washing(kit, 86, 148, 236, 152, ['cloth', 'red', 'cloth', 'blue']);
      land.line('M88 224V138M232 224V146', plain('wood'), 4.6);
      land.area('M0 232Q80 224 160 232T240 228V300H0Z', plain('near'));
      // A paz, hasteada com pregadores.
      land.line('M40 150V46', half('wood'), 4.4).area('M42 52H74L84 62L77 70L73 66V92H51V66L44 70Z', light('snow')).area('M66 52H74L84 62L77 70L73 66V92H66Z', half('snow')).rect(44, 47, 3, 9, plain('wood')).rect(70, 47, 3, 9, plain('wood'));
      rosaura(kit, 126, 260, 1.56, { look: 0, mouth: 'smile', hands: [[-36, -40], [32, -54]] });
      clothTable(kit, 120, 236, 214, 58);
      at(kit, 112, 232, 1, () => {
        land
          .area('M-66 -14L52 -14L66 6H-80Z', light('cloth')).area('M-80 6H66V10H-80Z', half('cloth'))
          .line('M-56 -9H38M-60 -4H42M-64 1H-20', shade('dark'), 1.8, 0.8)
          // Falta dizer quem ganhou: a linha em branco.
          .line('M4 2H52', plain('red'), 2.4);
      });
      land.area('M172 178Q184 156 202 150Q200 172 180 186Z', light('snow')).line('M168 206L176 178L200 152', half('wood'), 2).disc(174, 176, 7, plain('log')).disc(70, 198, 7, plain('log'));
      // Dois copos, um de cada lado, e o elmo do pai à cabeceira.
      for (const x of [30, 206]) land.area(`M${x - 8} 214H${x + 8}Q${x + 8} 226 ${x} 227Q${x - 8} 226 ${x - 8} 214Z`, plain('gold')).oval(x, 214, 8, 2.6, plain('wine')).line(`M${x} 227V234M${x - 6} 235H${x + 6}`, half('gold'), 3);
      at(kit, 68, 222, 1, () => land.area('M-8 14Q-10 -4 -4 -10V-20H4V-10Q10 -4 8 14Z', plain('green')).rect(-4, -23, 8, 5, light('log')).rect(-7, -2, 14, 9, light('cloth')));
      helmet(kit, 182, 236, 1.1, 5);
      land.area('M0 296Q60 290 120 296T240 294V300H0Z', half('near'));
    },
  },
}; // prettier-ignore
