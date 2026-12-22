import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { house } from '../panorama/buildings';
import { anvil, hammer, horseshoe } from './anvils';
import { figure, stoneWall } from './cast';
import { at } from './kit';
import type { YearCards } from './types';

/** Uma cabeça de cavalo, virada para a direita; o pescoço sai de (0,0). */
function horse(kit: Kit, coat: string, mane: string): void {
  kit.land
    .area('M-24 14Q-26 -26 -4 -52L-6 -68L4 -58L10 -66L12 -52Q24 -42 36 -28Q40 -20 32 -14Q24 -10 16 -20Q12 -10 18 14Z', plain(coat))
    .area('M12 -52Q24 -42 36 -28Q40 -20 32 -14Q28 -12 23 -15Q26 -26 12 -52Z', light(coat))
    .area('M-24 14Q-26 -26 -4 -52Q-10 -20 -2 14Z', half(coat))
    .area('M-4 -56Q-24 -46 -28 -12L-20 -20L-20 -8L-12 -22L-12 -12L-5 -30L0 -46Z', plain(mane))
    .disc(12, -40, 2, shade('ink'))
    .disc(33, -22, 1.5, shade('ink'))
    .line('M22 -38L18 -16M20 -26L34 -14', shade('wood'), 2.2); // prettier-ignore
}

export const cards: YearCards = {
  /** O arauto e mil ferraduras até a Feira. */
  spring: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 216);
      // Os estandartes do Rei.
      for (const [x, ink] of [[34, 'red'], [206, 'red']] as const) {
        land
          .rect(x - 26, 36, 52, 5, plain('gold'))
          .area(`M${x - 22} 41H${x + 22}V136L${x} 118L${x - 22} 136Z`, plain(ink))
          .area(`M${x} 41H${x + 22}V136L${x} 118Z`, half(ink))
          .area(`M${x - 13} 82V66L${x - 6} 74L${x} 62L${x + 6} 74L${x + 13} 66V82Z`, plain('gold'));
      }
      land.rect(0, 214, 240, 86, plain('road')).line('M0 238H240M0 266H240M70 214V238M170 214V238M30 238V266M126 238V266M212 238V266', shade('road'), 1.6, 0.6);
      figure(kit, 116, 270, 1.66, { robe: 'blue', head: 'cap', hair: 'red', mouth: 'open', hands: [[-24, -66], [22, -30]] });
      // O tabardo e o papel que não acaba mais.
      land
        .area('M104 172H128L131 232H101Z', plain('gold'))
        .area('M108 204V190L112 197L116 187L120 197L124 190V204Z', plain('red'))
        .area('M58 146H98V262Q98 278 84 278H72Q58 278 58 262Z', light('cloth'))
        .area('M88 146H98V262Q98 278 84 278Q90 240 88 146Z', half('cloth'))
        .rect(53, 141, 50, 9, plain('log'))
        .disc(53, 145.500, 5.500, plain('gold'))
        .disc(103, 145.500, 5.500, plain('gold'))
        .line('M65 160H86M65 168H82M65 176H86M65 184H80M65 192H86M65 200H83M65 208H86M65 216H80M65 224H86M65 232H82', shade('ink'), 1.8, 0.6)
        .disc(77, 252, 8, plain('warpaint'))
        .disc(77, 252, 4, half('warpaint'))
        .disc(77, 156, 6, plain('skin'));
      // A primeira, que ele trouxe de amostra.
      for (const [x, y, turn] of [[178, 288, -8], [204, 290, 12], [190, 270, 4], [214, 272, -14], [166, 272, 18], [202, 254, -6], [182, 252, 14]] as const) {
        at(kit, x, y, 0.72, () => horseshoe(kit), 1, turn);
      }
      at(kit, 192, 236, 0.86, () => horseshoe(kit, 'gold'), 1, 6);
    },
  },
  /** A bigorna rouca, de luto, e o mestre que não bate em outra. */
  summer: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 214);
      land
        .area('M0 214V92Q34 80 66 92V214Z', shade('stone'))
        .area('M8 176Q8 132 34 132T60 176Z', shade('ink'))
        .area('M14 176Q18 158 30 152Q34 162 42 148Q56 160 54 176Z', glowing('ember'))
        .area('M24 176Q28 166 34 162Q42 168 42 176Z', glowing('lamp'))
        .rect(0, 175, 70, 9, light('stone'));
      kit.glow(34, 164, 84);
      land.rect(0, 212, 240, 88, half('soil')).line('M20 232h30M170 228h34M200 250h26M12 262h24', shade('soil'), 2, 0.6);
      // As ferramentas penduradas, à espera.
      land.line('M150 74H232', shade('wood'), 5);
      at(kit, 170, 90, 0.66, () => hammer(kit), 1, 90);
      at(kit, 222, 118, 0.8, () => horseshoe(kit));
      at(kit, 198, 118, 0.8, () => horseshoe(kit));
      // Mestre Brás, sentado e de braços cruzados.
      land.rect(166, 246, 58, 9, light('log')).line('M174 254V286M216 254V286', plain('wood'), 6);
      figure(kit, 194, 284, 1.44, { robe: 'timber', head: 'bald', hair: 'steel', beard: true, apron: true, look: -1, eyes: 'closed', hands: [[11, -43], [-11, -41]] });
      // Ela, no cepo, com a fita preta e a rachadura.
      land
        .oval(88, 288, 62, 7, shade('ink'), 0.34)
        .area('M52 244H124L130 286H46Z', plain('wood'))
        .area('M100 244H124L130 286H104Z', half('wood'))
        .oval(88, 244, 36, 6, light('log'))
        .line('M50 262H126', plain('steel'), 5);
      at(kit, 90, 244, 1.32, () => anvil(kit));
      land
        .area('M104 180L99 196L106 206L98 222L104 226L112 206L105 195L110 180Z', shade('ink'))
        .area('M72 178H88L92 246H70Z', shade('ink'))
        .area('M80 178Q58 160 56 174Q58 188 80 182ZM80 178Q102 160 104 174Q102 188 80 182Z', shade('dark'))
        .disc(80, 179, 5, shade('ink'));
      at(kit, 38, 290, 0.82, () => hammer(kit), 1, -6);
    },
  },
  /** Os cavalos do Rei, com a marca da casa. */
  autumn: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      land.rect(0, 0, 240, 220, kit.url('s'));
      kit.sky(182, 62, 12);
      house(kit, 34, 206, 2.5, { roof: 'red', w: 36, tall: 1.6 });
      house(kit, 206, 206, 2.5, { roof: 'slate', w: 36, tall: 1.6 });
      house(kit, 122, 188, 1.4, { roof: 'thatch', w: 32, tall: 1.2 });
      land.area('M0 204Q120 192 240 204V300H0Z', plain('road'));
      // A comitiva: três cavalos e os lanceiros.
      const riders = [[66, 212, 0.92, 'ox', 'dark'], [172, 208, 0.92, 'slate', 'ink'], [116, 230, 1.24, 'cloth', 'gold']] as const;
      for (const [x, y, s, coat, mane] of riders) {
        land.line(`M${x - 34 * s} ${y}L${x - 30 * s} ${y - 146 * s}`, plain('pine'), 4).area(`M${x - 30 * s} ${y - 146 * s}l${30 * s} ${8 * s}l${-29 * s} ${12 * s}Z`, plain('red'));
        figure(kit, x - 14 * s, y - 28 * s, 0.94 * s, { robe: 'red', head: 'cap', hair: 'steel', look: 1, hands: [[-17, -44], [18, -34]] });
        land
          .line(`M${x - 34 * s} ${y + 6 * s}V${y + 56 * s}M${x - 20 * s} ${y + 6 * s}V${y + 60 * s}M${x + 4 * s} ${y + 6 * s}V${y + 60 * s}`, half(coat), 8.5 * s)
          .line(`M${x + 16 * s} ${y + 6 * s}L${x + 30 * s} ${y + 22 * s}L${x + 24 * s} ${y + 38 * s}`, plain(coat), 8.5 * s)
          .area(`M${x - 48 * s} ${y - 4 * s}q${-14 * s} ${14 * s} ${-9 * s} ${42 * s}q${10 * s} ${-10 * s} ${14 * s} ${-30 * s}Z`, plain(mane))
          .area(`M${x - 44 * s} ${y + 14 * s}Q${x - 54 * s} ${y - 24 * s} ${x - 24 * s} ${y - 24 * s}Q${x} ${y - 18 * s} ${x + 14 * s} ${y - 26 * s}Q${x + 32 * s} ${y - 4 * s} ${x + 18 * s} ${y + 16 * s}Q${x - 14 * s} ${y + 24 * s} ${x - 44 * s} ${y + 14 * s}Z`, plain(coat))
          .area(`M${x - 34 * s} ${y - 24 * s}H${x - 2 * s}V${y + 12 * s}L${x - 18 * s} ${y + 20 * s}L${x - 34 * s} ${y + 12 * s}Z`, plain('blue'))
          .line(`M${x - 34 * s} ${y + 10 * s}L${x - 18 * s} ${y + 18 * s}L${x - 2 * s} ${y + 10 * s}`, plain('gold'), 3 * s);
        at(kit, x + 18 * s, y - 6 * s, s, () => horse(kit, coat, mane));
        at(kit, x + 23 * s, y + 52 * s, 0.4 * s, () => horseshoe(kit, 'gold'), 1, 150);
      }
      // O povo de costas; e Brás, atrás da parede, olhando.
      (['green', 'wine', 'blue'] as const).forEach((robe, i) => {
        figure(kit, 26 + i * 42, 344 - (i % 2) * 5, 1.1, { robe, head: (['scarf', 'short', 'bun'] as const)[i]!, hair: ['straw', 'dark', 'ox'][i]!, back: true, hands: i === 1 ? [[-26, -92], [17, -26]] : [[-17, -26], [17, -26]] });
      });
      figure(kit, 196, 292, 1.36, { robe: 'timber', head: 'bald', hair: 'steel', beard: true, apron: true, look: -1, eyes: 'wide', hands: [[-14, -50], [12, -36]] });
      land.rect(206, 116, 34, 184, plain('timber')).rect(206, 116, 7, 184, shade('timber')).line('M224 116V300', shade('timber'), 2).disc(207, 232, 6.5, plain('skin'));
    },
  },
}; // prettier-ignore
