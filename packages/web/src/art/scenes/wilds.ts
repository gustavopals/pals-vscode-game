import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import { d } from '../panorama/pen';
import type { SceneDrawing } from './kit';

/** A mata à noite: a lua, a bruma entre os troncos, o riacho e a coruja que vê quem chega. */
export const wilds: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    const { land, winter } = kit;
    kit.sky(138, 92, 32);
    land.disc(128, 84, 6, 'p-crater tw').disc(149, 100, 4.600, 'p-crater tw').disc(145, 78, 3, 'p-crater tw'); // prettier-ignore
    // Três fileiras de pinheiros, da bruma para cá.
    for (let i = 0; i < 13; i++) {
      conifer(kit, i * 20 - 4, 184 + (i % 3) * 5, 2.4 + ((i * 7) % 5) * 0.22, 5);
    }
    land.oval(120, 188, 150, 18, kit.url('h'), 0.9);
    for (const [x, y, s] of [[8, 212, 3.8], [52, 206, 3], [92, 200, 2.2], [178, 202, 2.6], [212, 208, 3.500], [240, 214, 4]] as const) {
      conifer(kit, x, y, s, 3);
    } // prettier-ignore
    land.rect(0, 176, 240, 44, kit.url('h'), 0.75);
    // O chão e o riacho com a lua dentro.
    land
      .area('M0 214Q60 200 120 208T240 204V300H0Z', plain('near'))
      .area('M126 208Q152 216 128 230Q96 246 128 262Q150 276 124 300H206Q214 274 184 258Q152 244 172 228Q184 214 146 207Z', winter ? 'p-ice' : kit.url('w'))
      .line('M126 208Q152 216 128 230Q96 246 128 262Q150 276 124 300M146 207Q184 214 172 228Q152 244 184 258Q214 274 206 300', shade('verge'), 2.6)
      .line('M138 222h18M126 240h28M132 246h16M146 262h26M150 274h36M160 283h24M148 292h30', 'p-orb tw', 1.8, 0.55); // prettier-ignore
    for (const [x, y, s] of [[112, 234, 1], [196, 240, 1.3], [104, 272, 1.4]] as const) {
      land
        .oval(x, y, 11 * s, 6 * s, half('rock'))
        .oval(x + 2, y - 2 * s, 8 * s, 3.600 * s, winter ? plain('snow') : light('rock'));
    } // prettier-ignore
    // O carvalho velho, em primeiro plano, e o galho que atravessa a cena.
    land
      .area('M0 0H58Q48 60 52 116Q54 190 62 236Q70 268 100 284Q66 282 50 300H0Z', shade('dark'))
      .area('M40 0H58Q48 60 52 116Q54 190 62 236Q70 268 100 284Q74 278 56 262Q40 210 40 120Q38 56 40 0Z', plain('dark'))
      .line('M14 20Q20 90 12 160T20 280M28 0Q30 80 26 150T36 262M44 40Q42 100 46 150T56 240', shade('ink'), 2.6, 0.7)
      .area('M50 118Q86 106 120 116Q150 126 186 112Q206 104 226 106Q206 112 194 122Q160 140 118 130Q84 122 52 138Z', shade('dark'))
      .area('M50 118Q86 106 120 116Q150 126 186 112Q206 104 226 106Q190 112 160 124Q124 124 96 116Q74 114 51 124Z', plain('dark'))
      .line('M150 126Q160 142 176 146M166 144l-4 8M96 118Q100 98 114 90M104 102l-8 -8M192 114Q202 92 218 86M206 98l2 -14', shade('dark'), 3.6)
      .oval(28, 190, 9, 14, shade('ink')); // prettier-ignore
    if (winter) {
      land.line('M54 116Q88 104 120 114Q150 124 186 110', plain('snow'), 3.4);
    } else {
      for (const [x, y] of [[100, 92], [114, 86], [90, 96], [216, 82], [206, 86], [224, 90], [178, 148], [164, 152], [226, 104], [70, 110]] as const) {
        land
          .oval(x, y, 9, 5.600, shade('leaf0'))
          .oval(x + 3, y - 2, 6, 3.400, plain('leaf0'));
      } // prettier-ignore
    }
    // A coruja.
    const [x, y] = [134, 116];
    land
      .area(d`M${x - 17} ${y - 26}Q${x - 19} ${y - 44} ${x - 15} ${y - 55}Q${x - 8} ${y - 49} ${x} ${y - 49}Q${x + 8} ${y - 49} ${x + 15} ${y - 55}Q${x + 19} ${y - 44} ${x + 17} ${y - 26}Q${x + 17} ${y - 4} ${x} ${y + 2}Q${x - 17} ${y - 4} ${x - 17} ${y - 26}Z`, plain('ox'))
      .area(d`M${x - 17} ${y - 28}Q${x - 21} ${y - 10} ${x - 6} ${y + 3}Q${x - 12} ${y - 14} ${x - 9} ${y - 28}Z`, shade('ox'))
      .area(d`M${x + 17} ${y - 28}Q${x + 21} ${y - 10} ${x + 6} ${y + 3}Q${x + 12} ${y - 14} ${x + 9} ${y - 28}Z`, half('ox'))
      .oval(x, y - 14, 9, 13, plain('cloth'))
      .line(d`M${x - 5} ${y - 20}l2.500 3l2.500 -3l2.500 3l2.500 -3M${x - 5} ${y - 12}l2.500 3l2.500 -3l2.500 3l2.500 -3M${x - 3} ${y - 5}l3 3l3 -3`, shade('ox'), 1.4)
      .disc(x - 7, y - 37, 8, light('cloth'))
      .disc(x + 7, y - 37, 8, light('cloth'))
      .disc(x - 6.500, y - 37, 5.400, glowing('lamp'))
      .disc(x + 6.500, y - 37, 5.400, glowing('lamp'))
      .disc(x - 6, y - 37, 2.700, shade('ink'))
      .disc(x + 6, y - 37, 2.700, shade('ink'))
      .area(d`M${x - 2.600} ${y - 34}h5.200l-2.600 7Z`, plain('gold'))
      .line(d`M${x - 7} ${y + 1}v5M${x - 3} ${y + 2}v5M${x + 3} ${y + 2}v5M${x + 7} ${y + 1}v5`, plain('gold'), 2); // prettier-ignore
    // As samambaias da beira.
    for (const [fx, fy, s] of [[218, 298, 1.200], [236, 288, 1], [84, 302, 0.900], [14, 302, 1]] as const) {
      for (const lean of [-26, -14, 0, 14, 26]) {
        land.line(d`M${fx} ${fy}Q${fx + lean * 0.4 * s} ${fy - 26 * s} ${fx + lean * s} ${fy - (34 - Math.abs(lean) * 0.5) * s}`, lean > 0 ? plain('verge') : shade('verge'), 4.4 * s); // prettier-ignore
      }
    } // prettier-ignore
  },
};
