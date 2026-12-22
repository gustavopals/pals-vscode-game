import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { figure, plankWall, stoneWall } from './cast';
import { ear } from './harvests';
import { at } from './kit';
import type { YearCards } from './types';

/** Uma broa de 50 de largura. */
function loaf(kit: Kit): void {
  kit.land
    .area('M-25 0Q-31 -12 -21 -19Q0 -28 21 -19Q31 -12 25 0Q0 5 -25 0Z', plain('log'))
    .area('M-21 -14Q0 -26 19 -17Q10 -10 -4 -10Q-18 -8 -21 -14Z', light('pine'))
    .area('M25 0Q31 -12 21 -19Q24 -8 6 -1Q-8 3 -25 0Q0 5 25 0Z', shade('log'), 0.7)
    .line('M-10 -19l5 7M0 -21l5 7M10 -20l5 7', shade('log'), 2); // prettier-ignore
}

/** Um saco de 70 de altura. */
function sack(kit: Kit): void {
  kit.land
    .oval(4, 0, 34, 5, shade('ink'), 0.3)
    .area('M-28 0C-38 -28 -28 -52 -10 -58H10C28 -52 38 -28 28 0Q0 5 -28 0Z', plain('cloth'))
    .area('M2 -58H10C28 -52 38 -28 28 0Q14 3 6 2Q20 -30 2 -58Z', half('cloth'))
    .area('M-9 -58Q-18 -72 -8 -71Q0 -75 8 -71Q18 -72 9 -58Z', light('cloth'))
    .line('M-11 -58Q0 -54 11 -58', shade('wood'), 3.4)
    .line('M-6 -50Q-14 -36 -15 -22M6 -50Q11 -40 12 -30', shade('cloth'), 1.4, 0.6); // prettier-ignore
}

/** Um gato que espia por cima de alguma coisa. */
function cat(kit: Kit, coat: string): void {
  kit.land
    .area('M-15 0V-16L-17 -32L-7 -25H7L17 -32L15 -16V0Z', plain(coat))
    .area('M4 -25H7L17 -32L15 -16V0H6Q12 -12 4 -25Z', half(coat))
    .area('M-14 -27L-9 -22L-13 -20ZM14 -27L9 -22L13 -20Z', plain('skin'))
    .area('M-10 -14Q-6 -18 -2 -14Q-6 -11 -10 -14ZM10 -14Q6 -18 2 -14Q6 -11 10 -14Z', glowing('lamp'))
    .line('M-6 -16.500v4M6 -16.500v4', shade('ink'), 1.6)
    .poly([[-2, -9], [2, -9], [0, -6.500]], plain('warpaint'))
    .line('M-8 -7L-20 -9M-8 -5L-20 -3M8 -7L20 -9M8 -5L20 -3', light('cloth'), 1); // prettier-ignore
}

export const cards: YearCards = {
  /** Genoveva, o forno e a broa que calça a mesa. */
  spring: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 214);
      // O forno aceso.
      land
        .area('M126 214V122Q126 76 176 76T226 122V214Z', plain('barn'))
        .area('M178 76Q226 78 226 122V214H204Q214 120 178 76Z', half('barn'))
        .area('M144 176V142Q144 116 176 116T208 142V176Z', shade('ink'))
        .area('M150 176V146Q150 124 176 124T202 146V176Z', plain('fire'))
        .area('M160 176Q156 156 170 142Q172 152 180 134Q194 156 190 176Z', glowing('ember'))
        .area('M168 176Q166 164 176 154Q186 166 183 176Z', glowing('lamp'))
        .rect(138, 175, 76, 8, light('stone'));
      kit.glow(176, 156, 80, 0.8);
      land.rect(0, 212, 240, 88, half('wood')).line('M0 236H240M0 266H240M60 212V236M150 212V236M100 236V266M200 236V266M40 266V300M160 266V300', shade('wood'), 1.6, 0.6);
      figure(kit, 74, 232, 1.26, {
        robe: 'blue', head: 'scarf', hair: 'red', apron: true, look: 1, mouth: 'open', hands: [[-34, -92], [36, -90]],
      });
      at(kit, 31, 116, 0.8, () => loaf(kit));
      at(kit, 120, 118, 0.8, () => loaf(kit));
      // A mesa, a montanha e o calço.
      for (const [x, y] of [[62, 230], [102, 231], [142, 230], [182, 231], [82, 214], [122, 213], [162, 214], [102, 197], [144, 197], [123, 181]] as const) {
        at(kit, x, y, 0.92, () => loaf(kit));
      }
      land
        .rect(20, 232, 204, 10, light('log'))
        .rect(20, 240, 204, 5, shade('log'))
        .line('M38 245V292M206 245V280', plain('wood'), 9)
        .oval(120, 293, 100, 5, shade('ink'), 0.25);
      at(kit, 206, 295, 0.74, () => loaf(kit));
    },
  },
  /** O confessionário cheio e o padre em pé, do lado de fora. */
  summer: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 222);
      // O vitral, com a luz que desce dele.
      land
        .area('M26 128V78Q26 46 46 34Q66 46 66 78V128Z', shade('stone'))
        .area('M31 124V80Q31 54 46 42Q61 54 61 80V124Z', plain('blue'))
        .area('M46 42Q61 54 61 80V124H46Z', plain('purple'))
        .disc(46, 78, 9, plain('gold'))
        .line('M46 42V124M31 96H61M31 62H61', shade('ink'), 1.8)
        .poly([[31, 124], [61, 124], [122, 300], [40, 300]], glowing('lamp'), 0.16)
        .rect(0, 220, 240, 80, half('road'))
        .line('M0 244H240M0 272H240M40 220V244M120 220V244M200 220V244M80 244V272M160 244V272', shade('road'), 1.6, 0.6);
      // O móvel: dois vãos, cortina e cruz.
      land
        .oval(166, 284, 78, 6, shade('ink'), 0.3)
        .rect(96, 104, 138, 178, plain('dark'))
        .rect(200, 104, 34, 178, shade('dark'))
        .area('M88 106L165 62L242 106V114H88Z', plain('wood'))
        .area('M165 62L242 106V114H175Z', half('wood'))
        .line('M165 58V36M157 44H173', plain('gold'), 4)
        .rect(106, 126, 54, 156, shade('ink'))
        .rect(172, 126, 52, 156, shade('ink'))
        .rect(92, 276, 146, 9, half('wood'));
      // O trigo saindo pelos dois.
      for (const [x0, w] of [[133, 26], [198, 25]] as const) {
        land.area(`M${x0 - w} 282V176Q${x0} 150 ${x0 + w} 176V282Z`, plain('straw'));
        for (let i = 0; i < 7; i++) {
          at(kit, x0 - 20 + i * 6.600, 214 + (i % 3) * 12, 0.62, () => ear(kit), i % 2 ? 1 : -1, (i - 3) * 7);
        }
        for (let i = 0; i < 6; i++) {
          at(kit, x0 - 18 + i * 7.400, 278 + (i % 2) * 6, 0.66, () => ear(kit), i % 2 ? 1 : -1, (i - 2.5) * 11);
        }
      }
      land.area('M172 126H224V146Q214 158 204 146Q192 158 184 146Q178 154 172 146ZM106 126H160V146Q150 158 140 146Q128 158 118 146Q112 154 106 146Z', plain('purple'));
      figure(kit, 58, 286, 1.5, {
        robe: 'ink', head: 'bald', hair: 'steel', look: 1, eyes: 'wide', mouth: 'flat', hands: [[-14, -40], [15, -82]],
      });
      land.line('M48 196L46 252M68 196L72 252', light('purple'), 5);
    },
  },
  /** O rato gordo fazendo a conta. */
  autumn: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 216);
      land
        .rect(0, 34, 240, 14, shade('wood'))
        .rect(0, 34, 240, 4, half('wood'))
        .line('M176 48V74', shade('ink'), 2)
        .rect(0, 214, 240, 86, plain('soil'))
        .line('M12 226l16 5M40 290l17 -4M205 236l18 -3M150 292l14 4M10 262l12 4M214 276l12 -4', light('straw'), 1.8, 0.8);
      kit.glow(176, 92, 78);
      land
        .area('M164 78H188L192 110H160Z', glowing('lamp'))
        .line('M164 78L160 110H192L188 78ZM176 78V110', shade('ink'), 3)
        .area('M160 79L176 68L192 79Z', shade('ink'));
      at(kit, 34, 240, 1.24, () => sack(kit));
      at(kit, 210, 242, 1.3, () => sack(kit));
      at(kit, 90, 214, 1.05, () => sack(kit));
      at(kit, 154, 214, 1.05, () => sack(kit));
      at(kit, 40, 158, 1, () => cat(kit, 'fire'));
      at(kit, 212, 158, 1, () => cat(kit, 'ink'));
      // O dono da casa.
      land
        .oval(118, 284, 70, 8, shade('ink'), 0.34)
        .line('M170 270Q220 280 222 254Q222 240 208 244', plain('skin'), 6)
        .area('M58 280Q38 214 82 190Q118 172 154 190Q198 214 178 280Q118 296 58 280Z', plain('ox'))
        .area('M126 180Q142 182 154 190Q198 214 178 280Q156 288 132 288Q176 240 126 180Z', half('ox'))
        .area('M78 282Q68 232 96 214Q118 204 140 214Q168 232 158 282Q118 292 78 282Z', light('cloth'))
        .area('M84 178Q78 148 96 134Q118 122 140 134Q158 148 152 178Q146 196 118 200Q90 196 84 178Z', plain('ox'))
        .area('M126 128Q134 130 140 134Q158 148 152 178Q146 196 124 199Q146 160 126 128Z', half('ox'))
        .disc(82, 138, 15, plain('ox'))
        .disc(82, 138, 9.500, plain('skin'))
        .disc(154, 138, 15, half('ox'))
        .disc(154, 138, 9.500, half('skin'))
        .area('M98 176Q104 160 118 160T138 176Q134 192 118 193T98 176Z', light('cloth'))
        .oval(118, 164, 6.500, 4.600, plain('warpaint'))
        .disc(104, 154, 4, shade('ink'))
        .disc(132, 154, 4, shade('ink'))
        .disc(105.500, 152.500, 1.3, light('cloth'))
        .disc(133.500, 152.500, 1.3, light('cloth'))
        .rect(114, 181, 8, 9, light('snow'))
        .line('M118 181V190M97 170L72 164M97 176L72 178M139 170L164 164M139 176L164 178', shade('ink'), 1.3, 0.8)
        .line('M78 222Q82 240 104 240M160 222Q156 238 134 238', half('ox'), 12)
        .disc(107, 240, 5.500, plain('skin'))
        .disc(131, 238, 5.500, plain('skin'))
        .oval(92, 286, 16, 5.500, plain('skin'))
        .oval(146, 286, 16, 5.500, plain('skin'));
      at(kit, 118, 256, 0.44, () => ear(kit), 1, -8);
      land.line('M84 206Q118 218 152 206', plain('gold'), 4).disc(118, 213, 6, light('gold')).disc(118, 213, 2.600, shade('gold'));
    },
  },
}; // prettier-ignore
