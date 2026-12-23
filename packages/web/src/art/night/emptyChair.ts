import { glowing, half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { bowl, chair } from '../houses/props';
import { figure, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { bee, beeswax } from './brigidaCast';

/** O enxame na cadeira de Brígida, à espera de ser servido. */
export const card: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    plankWall(kit, 240);
    land.rect(0, 56, 240, 9, shade('wood')).rect(0, 56, 240, 3, plain('wood'));
    // O chapéu dela costuma ficar neste prego. Hoje só está o prego.
    land.rect(156, 84, 52, 56, shade('dark')).rect(160, 88, 44, 48, 'p-nightpit tw').disc(172, 100, 1.4, 'p-star tw').disc(192, 96, 1, 'p-star tw');
    for (const x of [166, 178, 192, 202]) land.area(`M${x - 8} 136L${x} ${112 + (x % 5) * 2}L${x + 8} 136Z`, shade('green'));
    land.line('M182 86V138M158 112H206', plain('wood'), 3).rect(152, 138, 60, 6, plain('log'));
    land.line('M54 96v7', half('steel'), 3).oval(54, 118, 22, 7, shade('timber'), 0.35);
    kit.glow(120, 190, 116);
    at(kit, 120, 266, 1.62, () => chair(kit));
    // O enxame: uma gota só, muito quieta, do tamanho de quem falta.
    land.area('M120 134Q140 134 146 158Q154 184 148 208Q142 232 120 236Q98 232 92 208Q86 184 94 158Q100 134 120 134Z', shade('dark')).area('M118 137Q136 137 141 160Q147 184 142 206Q136 227 120 230Q102 227 97 206Q92 182 99 160Q105 138 118 137Z', half('thatch'));
    // Abelhas graúdas e desencontradas: um enxame, e não uma espiga.
    for (let i = 0; i < 54; i++) {
      const y = 146 + ((i * 29) % 76);
      const reach = 21 * Math.sqrt(Math.max(0, 1 - ((y - 184) / 46) ** 2));
      const x = 120 + (((i * 17) % 23) / 11 - 1) * reach;
      land.group(`transform="translate(${x.toFixed(1)} ${y}) rotate(${(i * 47) % 180})"`, () =>
        land.oval(0, 0, 4.4, 2.7, i % 3 ? plain('gold') : light('gold')).line('M-1.300 -2.200v4.400M1.500 -2.200v4.400', shade('ink'), 1.2),
      );
      if (i % 6 === 0) land.oval(x + 2, y - 3, 3, 1.8, light('cloth'), 0.75);
    }
    for (const [x, y, side] of [[92, 150, 1], [151, 148, -1], [87, 206, 1], [154, 210, -1], [120, 128, 1]] as const) bee(kit, x, y, 0.9, side);
    figure(kit, 38, 272, 1.24, { robe: 'red', head: 'hood', look: 1, eyes: 'wide', mouth: 'flat', hands: [[-12, -40], [14, -40]] });
    figure(kit, 204, 272, 1.24, { robe: 'blue', head: 'hat', hair: 'thatch', beard: true, look: -1, eyes: 'wide', mouth: 'flat', hands: [[-14, -40], [12, -40]] });
    land.rect(0, 238, 240, 12, light('log')).rect(0, 247, 240, 60, half('log')).line('M0 266H240M0 286H240M60 250V306M150 250V306', shade('log'), 1.6, 0.6);
    bowl(kit, 120, 245, 1.8);
    land.line('M114 219q-5 -7 0 -14M126 217q-5 -7 0 -14', light('cloth'), 2.4, 0.65).line('M150 243l16 -5', half('steel'), 3).oval(170, 236.500, 5, 3.4, plain('steel'));
    bowl(kit, 44, 243, 1.2);
    bowl(kit, 204, 243, 1.2);
    beeswax(kit, 78, 240, 28, 44);
    // Duas que não couberam.
    bee(kit, 74, 160, 1.5);
    bee(kit, 166, 172, 1.4, -1);
    land.line('M62 168Q66 158 72 160', glowing('lamp'), 1, 0.5);
  },
}; // prettier-ignore
