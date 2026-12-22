import { half, light, plain, shade } from '../panorama/kit';
import { leafy } from '../panorama/nature';
import { clothTable, cloud, figure, outdoors, stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { candle } from './props';
import { baltasar, crown, fradique, onion, staircase } from './stepsCast';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** A prata que some, a cebola que fica e o quadro que já foi vendido. */
  stepsDinner: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 214);
      land.rect(0, 212, 240, 88, half('wood')).line('M0 244H240M0 274H240', shade('wood'), 1.8, 0.6);
      // O prego e a mancha clara de onde havia um retrato; o outro ainda está.
      land.rect(38, 74, 42, 54, light('stone')).disc(59, 68, 2.4, shade('ink'));
      land.rect(158, 66, 46, 60, plain('gold')).rect(163, 71, 36, 50, half('purple'));
      at(kit, 181, 128, 0.46, () => {
        land.area('M-26 -16Q-24 -54 0 -56Q24 -54 26 -16Z', shade('ink')).disc(0, -72, 14, plain('skin')).area('M-14 -72Q-16 -92 0 -92Q16 -92 14 -72Q8 -84 0 -84Q-8 -84 -14 -72Z', plain('steel'));
        crown(kit, 0, -88, 0.6);
      });
      fradique(kit, 120, 252, 1.3, { eyes: 'closed', mouth: undefined, hands: [[-30, -48], [30, -48]] });
      // Baltasar já leva a terrina, e a sopa ainda estava nela.
      baltasar(kit, 200, 250, 1.24, { look: -1, mouth: 'flat', hands: [[-20, -44], [16, -46]] });
      at(kit, 198, 190, 1, () =>
        land
          .oval(0, 8, 34, 5, half('steel')).oval(0, 6, 34, 5, light('steel'))
          .area('M-22 -8H22Q20 7 8 7H-8Q-20 7 -22 -8Z', plain('steel')).area('M6 -8H22Q20 7 8 7H4Z', half('steel'))
          .area('M-22 -9Q0 -26 22 -9Z', light('steel')).disc(0, -20, 3.4, plain('steel'))
          .line('M-30 -14q-5 -7 0 -13M30 -14q-5 -7 0 -13', light('cloth'), 2.6, 0.8));
      figure(kit, 40, 252, 1.22, { robe: 'green', head: 'cap', hair: 'red', look: 1, eyes: 'wide', mouth: 'flat', hands: [[-14, -46], [18, -48]] });
      clothTable(kit, 116, 226, 214, 62);
      // Um prato para cada um, com a sobremesa.
      for (const x of [44, 118, 186]) {
        land.oval(x, 227, 22, 5, half('log')).oval(x, 225, 22, 5, light('log')).oval(x, 225, 15, 3, plain('log'));
        onion(kit, x, 224, 1);
      }
      candle(kit, 82, 227, 40);
      candle(kit, 153, 227, 40);
      land.line('M66 222v-10M70 222v-10M78 212v-5', light('steel'), 2).line('M212 222v-15', light('steel'), 2.6);
    },
  },
  /** Doze criados por uma tarde: a mesma casaca, em gente de todo tamanho. */
  stepsCreditors: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 196);
      // As janelas altas dos Cem Degraus, sem cortina, que também se vendeu.
      for (const x of [58, 182]) {
        land
          .area(`M${x - 26} 150V84Q${x - 26} 54 ${x} 50Q${x + 26} 54 ${x + 26} 84V150Z`, kit.url('s'))
          .area(`M${x - 26} 150V136Q${x} 122 ${x + 26} 134V150Z`, plain('mid', 2))
          .line(`M${x} 52V150M${x - 26} 100H${x + 26}`, light('cloth'), 3)
          .line(`M${x - 32} 44H${x + 32}`, plain('wood'), 4).disc(x - 34, 44, 4, plain('gold')).disc(x + 34, 44, 4, plain('gold'));
      }
      land.rect(0, 194, 240, 106, plain('plaster'));
      for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) land.rect(x * 28 - 6, 194 + y * 22, 28, 22, half('plaster'), 0.7);
      // Os criados emprestados: em pé, quietos, e cada um com o seu ofício à mostra.
      const livery = (x: number, y: number, s: number) =>
        at(kit, x, y, s, () => land.area('M-15 -60L-3 -64L-2 -4L-22 -3Q-23 -34 -15 -60Z', plain('purple')).area('M15 -60L3 -64L2 -4L22 -3Q23 -34 15 -60Z', half('purple')).area('M-5 -65H5L3 -50H-3Z', light('cloth')).disc(-6, -46, 1.6, plain('gold')).disc(-6, -36, 1.6, plain('gold')).disc(-6, -26, 1.6, plain('gold')).disc(6, -46, 1.6, plain('gold')).disc(6, -36, 1.6, plain('gold')).disc(6, -26, 1.6, plain('gold')));
      const crew = [
        [30, 236, 1, { head: 'hat', hair: 'straw', eyes: 'wide', mouth: 'flat' }],
        [76, 236, 1.18, { head: 'bald', hair: 'ox', beard: true, mouth: 'flat' }],
        [122, 236, 0.92, { head: 'short', hair: 'red', eyes: 'wide', mouth: 'smile' }],
        [168, 236, 1.14, { head: 'scarf', hair: 'red', mouth: 'flat' }],
        [212, 236, 1, { head: 'cap', hair: 'green', eyes: 'closed', mouth: 'flat' }],
      ] as const;
      for (const [x, y, s, look] of crew) {
        figure(kit, x, y, s, { robe: 'purple', ...look, hands: [[-14, -22], [14, -22]] });
        livery(x, y, s);
      }
      // A galinha que veio junto, e a etiqueta que ninguém tirou.
      at(kit, 122, 238, 1, () => land.area('M-10 -2Q-15 -14 -5 -15L4 -13Q9 -22 14 -17Q16 -3 4 0Z', light('snow')).area('M9 -20q2 -5 4 -1q3 -2 3 3Z', plain('red')).area('M15 -16l6 2l-6 2Z', plain('gold')).disc(12, -15, 1.1, shade('ink')).line('M-2 0v4M3 0v4', plain('gold'), 1.6));
      land.line('M184 164l8 8', light('cloth'), 1.4).rect(190, 170, 13, 9, light('cloth')).line('M193 174.500h7', shade('dark'), 1.3);
      // Baltasar passa a escova; o Barão ensina a ficar parado.
      baltasar(kit, 58, 314, 1.36, { look: 1, mouth: 'flat', hands: [[-16, -38], [30, -66]] });
      at(kit, 102, 222, 1, () => land.rect(-12, -4, 24, 6, plain('wood')).line('M-10 4v5M-6 4v5M-2 4v5M2 4v5M6 4v5M10 4v5', light('straw'), 2.4), 1, -24);
      fradique(kit, 178, 316, 1.4, { look: -1, eyes: 'closed', hands: [[-28, -78], [18, -40]] });
      land.line('M140 210V196', plain('skin'), 4.6);
    },
  },
  /** O arauto é Baltasar, de chapéu emprestado. */
  stepsHerald: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(40, 80, 11);
      cloud(kit, 92, 62, 0.7);
      outdoors(kit, 190);
      staircase(kit, 182, 190, 0.94);
      leafy(kit, 14, 194, 1.8, 0);
      land.area('M0 214Q90 200 160 206L240 190V212Q150 236 96 300H0Z', plain('road'));
      baltasar(kit, 88, 288, 1.62, { look: 1, eyes: 'closed', hands: [[-14, -46], [22, -76]] });
      // O chapéu, dois números acima, com a pluma que já foi de outro chapéu.
      at(kit, 90, 146, 1.62, () =>
        land
          .area('M-22 2Q-20 -20 0 -22Q24 -20 24 2Q0 -8 -22 2Z', plain('purple')).area('M4 -22Q24 -20 24 2Q14 -3 6 -4Z', half('purple'))
          .area('M-30 3Q0 -13 32 3Q30 9 24 7Q0 -4 -22 7Q-28 9 -30 3Z', half('purple'))
          .area('M-14 -12Q-30 -30 -44 -18Q-34 -18 -36 -11Q-26 -14 -26 -7Q-18 -10 -10 -7Z', light('red')).line('M-12 -9Q-26 -20 -40 -17', shade('red'), 1.3));
      // A trombeta com o pano da casa.
      land
        .line('M106 162L190 134', shade('gold'), 7).line('M106 161L190 133', plain('gold'), 4.4)
        .area('M184 128L214 108Q222 124 218 142L188 140Z', plain('gold')).area('M187 134L218 128Q220 136 218 142L188 140Z', half('gold')).oval(216, 125, 5, 17.5, shade('gold'))
        .disc(105, 161, 4.6, light('gold')).disc(124, 166, 7, light('snow'));
      land.area('M130 154L176 139V196L164 186L153 204L142 194L130 210Z', plain('purple')).area('M154 146L176 139V196L164 186L154 202Z', half('purple')).line('M130 158L176 143', plain('gold'), 2.4);
      crown(kit, 153, 178, 0.6, 1, -14);
      land.line('M226 100l7 -6M230 122h8M226 146l7 5', light('cloth'), 3);
      // A ofensa inteira, por escrito; e a outra mão, na barriga.
      at(kit, 60, 226, 1, () => land.area('M-14 -30H14V34Q0 28 -14 36Z', light('cloth')).area('M7 -30H14V34L7 31Z', half('cloth')).rect(-17, -34, 34, 6, plain('wood')).line('M-9 -20H9M-9 -12H9M-9 -4H5M-9 4H9M-9 12H7M-9 20H2', shade('red'), 2), 1, 5);
      land.disc(64, 212, 7.4, light('snow'));
    },
  },
}; // prettier-ignore
