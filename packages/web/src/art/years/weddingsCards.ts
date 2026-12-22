import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { leafy } from '../panorama/nature';
import { bell } from '../bell/marks';
import { clothTable, cloud, figure, outdoors, plankWall } from './cast';
import { at } from './kit';
import type { YearCards } from './types';
import { flower, flowerArch } from './weddings';

/** Um barril em pé, de 60 de altura. */
function barrel(kit: Kit): void {
  kit.land
    .oval(2, 0, 25, 4, shade('ink'), 0.3)
    .area('M-19 -58Q-28 -30 -19 0Q0 5 19 0Q28 -30 19 -58Z', plain('log'))
    .area('M6 -58H19Q28 -30 19 0Q12 3 5 3Q14 -28 6 -58Z', half('log'))
    .line('M-22 -45Q0 -40 22 -45M-23 -14Q0 -9 23 -14', shade('steel'), 4)
    .line('M-8 -56Q-12 -30 -8 0M5 -56Q8 -30 5 0', shade('log'), 1.4, 0.6)
    .oval(0, -58, 19, 5, light('pine')); // prettier-ignore
}

export const cards: YearCards = {
  /** O sino que não para e o padre pendurado na corda. */
  spring: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(204, 60, 11);
      cloud(kit, 40, 84, 0.8);
      cloud(kit, 206, 120, 0.7);
      outdoors(kit, 206);
      leafy(kit, 20, 212, 1.7, 1);
      leafy(kit, 222, 210, 1.7, 3);
      // A torre aberta, com o sino tombado de tanto tocar.
      land
        .area('M58 72L120 14L182 72Z', plain('red'))
        .area('M120 14L182 72H128Z', half('red'))
        .line('M120 14V2M114 6H126', plain('gold'), 3)
        .rect(66, 70, 108, 182, plain('stone'))
        .rect(134, 70, 40, 182, half('stone'))
        .rect(60, 68, 120, 9, light('stone'))
        .area('M78 156V110Q78 84 120 84T162 110V156Z', shade('ink'))
        .rect(70, 154, 100, 8, light('stone'))
        .area('M92 252V206Q92 180 120 180T148 206V252Z', shade('dark'))
        .line('M66 180h20M154 192h20M66 214h16M158 226h16M66 238h20', shade('stone'), 1.6, 0.6)
        .rect(80, 94, 80, 6, plain('wood'));
      at(kit, 121, 98, 1, () => bell(kit, 0, 32, 0.5), 1, 26);
      land.line('M70 118q-8 10 -3 22M62 110q-13 18 -5 38M172 118q8 10 3 22M180 110q13 18 5 38', plain('gold'), 3.4);
      // A corda, que hoje já levantou o padre duas vezes.
      land.line('M118 146Q124 170 120 214', light('pine'), 3);
      figure(kit, 120, 246, 1.06, { robe: 'ink', head: 'bald', hair: 'steel', eyes: 'wide', mouth: 'open', hands: [[-1, -98], [2, -90]] });
      // Os noivos da vez, de um lado e do outro.
      figure(kit, 32, 290, 1.2, { robe: 'cloth', head: 'long', hair: 'ox', look: 1, mouth: 'smile', hands: [[-8, -44], [22, -34]] });
      figure(kit, 70, 292, 1.2, { robe: 'green', head: 'short', look: -1, mouth: 'smile', hands: [[-10, -34], [17, -28]] });
      figure(kit, 170, 292, 1.2, { robe: 'blue', head: 'cap', hair: 'red', look: 1, mouth: 'smile', hands: [[-17, -28], [10, -34]] });
      figure(kit, 208, 290, 1.2, { robe: 'cloth', head: 'bun', hair: 'gold', look: -1, mouth: 'smile', hands: [[-22, -34], [8, -44]] });
      for (const [x, y] of [[22, 234], [218, 234]] as const) {
        flower(kit, x, y, 4.4, light('red'));
        flower(kit, x + 9, y + 2, 3.8, light('purple'));
        flower(kit, x + 4, y - 7, 3.8);
      }
      for (const [x, y] of [[26, 191], [38, 189], [202, 190], [214, 189]] as const) flower(kit, x, y, 2.6, light('red'));
      land.line('M8 284l4 3M106 288l5 -2M136 292l4 3M232 280l-5 3M118 280l4 2', light('cloth'), 2.6);
    },
  },
  /** O barril errado, os cochichos e os dois sóbrios. */
  summer: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 214);
      // Um festão pelo Salão inteiro.
      land.line('M0 54Q60 92 120 58T240 54', plain('conifer'), 7);
      for (let i = 0; i < 13; i++) {
        flower(kit, 6 + i * 19, 62 + (i % 2 ? 9 : 5) * Math.sin(i * 1.2), 3.8, i % 2 ? light('red') : light('cloth'));
      }
      for (const x of [44, 196]) {
        kit.glow(x, 118, 46);
        land.line(`M${x} 78V104`, shade('ink'), 2).area(`M${x - 9} 104H${x + 9}L${x + 7} 126H${x - 7}Z`, glowing('lamp')).line(`M${x - 10} 104H${x + 10}M${x - 7} 126H${x + 7}`, shade('ink'), 3);
      }
      land.rect(0, 212, 240, 88, half('wood')).line('M0 240H240M0 270H240', shade('wood'), 1.8, 0.6);
      // Os convidados, que já beberam e já contaram.
      figure(kit, 26, 240, 1.02, { robe: 'wine', head: 'cap', hair: 'green', look: 1, mouth: 'open', hands: [[-14, -40], [17, -78]] });
      figure(kit, 58, 238, 1, { robe: 'gold', head: 'scarf', hair: 'purple', look: -1, eyes: 'wide', mouth: 'open', hands: [[-8, -72], [16, -34]] });
      figure(kit, 184, 238, 1, { robe: 'purple', head: 'bald', hair: 'steel', beard: true, look: 1, eyes: 'closed', mouth: 'smile', hands: [[-15, -36], [18, -70]] });
      figure(kit, 216, 240, 1.02, { robe: 'red', head: 'bun', hair: 'ox', look: -1, eyes: 'wide', mouth: 'open', hands: [[-18, -72], [14, -40]] });
      // Os noivos: só eles não beberam.
      at(kit, 121, 240, 1.62, () => flowerArch(kit));
      figure(kit, 103, 246, 1.26, { robe: 'cloth', head: 'long', hair: 'ox', eyes: 'wide', mouth: 'flat', look: 1 });
      figure(kit, 141, 246, 1.26, { robe: 'blue', head: 'short', eyes: 'wide', mouth: 'flat', look: -1 });
      flower(kit, 95, 134, 3, light('red'));
      flower(kit, 103, 131, 3);
      clothTable(kit, 116, 226, 208, 58);
      for (const [x, y] of [[36, 226], [70, 227], [158, 226], [196, 227]] as const) {
        land.rect(x - 7, y - 17, 13, 17, plain('gold')).rect(x + 1, y - 17, 5, 17, half('gold')).line(`M${x + 6} ${y - 13}q8 5 0 10`, shade('gold'), 2.4).oval(x - 0.5, y - 17, 7.5, 3, light('cloth'));
      }
      land.rect(100, 211, 34, 15, light('cloth')).rect(105, 199, 24, 12, light('red')).rect(110, 189, 14, 10, light('cloth')).disc(117, 186, 3.6, plain('red'));
      // O barril de selo quebrado.
      at(kit, 204, 294, 1.02, () => barrel(kit));
      land.disc(200, 262, 9, plain('warpaint')).area('M199 252l3 7l-4 4l4 8', shade('ink')).line('M200 253l3 6l-5 4l4 8', shade('ink'), 2);
    },
  },
  /** O último noivo cansado, de um lado; do outro, pão, sopa e quem a trouxe. */
  autumn: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(186, 64, 11);
      cloud(kit, 64, 74, 0.9);
      outdoors(kit, 178);
      leafy(kit, 18, 188, 2.2, 0);
      leafy(kit, 224, 186, 2.2, 2);
      // O arco da feira, a derradeira.
      land.line('M66 236V96M176 236V96', plain('wood'), 8).line('M58 98Q120 76 184 98', plain('wood'), 8);
      land.line('M62 100Q92 124 121 96Q150 124 180 100', plain('conifer'), 7);
      for (const [x, y] of [[68, 104], [82, 111], [98, 109], [112, 100], [130, 100], [146, 110], [162, 110], [176, 104]] as const) flower(kit, x, y, 4.2, x % 3 ? light('red') : light('cloth'));
      bell(kit, 121, 124, 0.56);
      figure(kit, 56, 244, 1.3, { robe: 'purple', head: 'cap', hair: 'gold', look: 1, eyes: 'closed', mouth: 'open', hands: [[-16, -36], [18, -44]] });
      figure(kit, 176, 244, 1.3, { robe: 'green', head: 'scarf', hair: 'red', apron: true, look: -1, mouth: 'smile', hands: [[-20, -36], [16, -36]] });
      // O alaúde do noivo, sem corda que aguente.
      at(kit, 60, 200, 0.94, () => land.line('M8 -10L38 -40', plain('wood'), 5).oval(-4, 4, 17, 14, plain('log')).oval(-7, 2, 12, 10, light('pine')).disc(-3, 0, 4.4, shade('ink')).line('M-10 8L36 -38', light('cloth'), 1.2), 1, 8);
      clothTable(kit, 120, 230, 214, 60);
      // De um lado, flores; do outro, a sopa.
      for (const [x, y, r, ink] of [[34, 224, 5, 'red'], [48, 222, 5.6, 'cloth'], [62, 225, 5, 'purple'], [42, 213, 4.6, 'purple'], [56, 212, 4.6, 'red']] as const) flower(kit, x, y, r, light(ink));
      land
        .area('M144 206H200Q200 230 184 232H160Q144 230 144 206Z', shade('steel'))
        .oval(172, 206, 28, 6.500, half('steel'))
        .oval(172, 206.500, 23, 4.600, plain('fire'))
        .line('M146 208Q136 210 142 220M198 208Q208 210 202 220', shade('steel'), 3.600)
        .area('M98 232Q92 216 106 212Q122 206 134 214Q142 222 136 232Z', plain('log'))
        .area('M100 220Q118 208 134 218Q120 216 100 220Z', light('pine'))
        .line('M106 216l5 8M117 213l5 8M127 215l4 7', shade('log'), 2.2);
      for (const [x, ink] of [[162, 0.85], [174, 0.7], [185, 0.85]] as const) land.line(`M${x} 196q-6 -8 0 -15t0 -15`, light('cloth'), 3.4, ink);
      // Quem vai escolher, de costas, e a fila que ainda tem fome.
      figure(kit, 92, 352, 1.36, { robe: 'cloth', head: 'long', hair: 'ox', back: true });
      figure(kit, 148, 354, 1.36, { robe: 'blue', head: 'short', back: true });
      figure(kit, 32, 356, 1.3, { robe: 'wine', head: 'bun', hair: 'steel', back: true });
      figure(kit, 210, 356, 1.3, { robe: 'gold', head: 'hat', hair: 'straw', back: true });
    },
  },
}; // prettier-ignore
