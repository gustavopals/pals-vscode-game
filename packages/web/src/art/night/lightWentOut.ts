import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { figure } from '../years/cast';
import { at } from '../years/kit';
import { byCandle, otilia, watchman } from './nightCast';

function lantern(kit: SceneKit, x: number, y: number, s: number): void {
  kit.glow(x, y, 40 * s);
  at(kit, x, y, s, () =>
    kit.land.line('M0 -14v-7', shade('dark'), 2.4).rect(-7, -9, 14, 18, glowing('lamp')).area('M-10 -9Q0 -21 10 -9Z', shade('dark')).line('M-7 -9V9M7 -9V9M-9 10H9', shade('dark'), 2.2),
  );
} // prettier-ignore

/** Vela apagada: metade do feudo já está no portão, de lanterna na mão. */
export const card: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    const { land } = kit;
    kit.sky(66, 72, 13);
    for (let i = 0; i < 30; i++) land.disc((i * 67) % 240, 16 + ((i * 41) % 104), i % 4 === 0 ? 1.3 : 0.8, 'p-star tw', i % 3 ? 0.6 : 0.95);
    land.area('M0 146Q50 120 104 136T190 124T240 134V300H0Z', plain('far', 3));
    for (let i = 0; i < 16; i++) conifer(kit, i * 16 - 2, 162 + ((i * 5) % 7), 1.7 + ((i * 7) % 5) * 0.16, 4);
    // Onde havia uma luz: a casa às escuras e um fio de fumaça.
    at(kit, 172, 168, 0.8, () => land.area('M-24 0V-20L0 -38L24 -20V0Z', shade('wood')).area('M-29 -18L0 -42L29 -18L24 -14L0 -34L-24 -14Z', half('thatch')).rect(-6, -18, 12, 12, shade('ink')).line('M10 -36q-7 -10 0 -18t0 -18', 'p-cloud tw', 2.6, 0.45));
    for (const [cx, cy, s] of [[4, 196, 2.6], [30, 190, 2.1], [116, 188, 2.2], [214, 192, 2.6], [238, 200, 3]] as const) conifer(kit, cx, cy, s, 2);
    land.area('M0 196Q70 182 130 190T240 186V300H0Z', plain('near')).area('M70 300Q120 246 158 206L172 204Q170 250 196 300Z', plain('road'), 0.7);
    // O portão, escancarado.
    for (const [x, side] of [[14, 1], [226, -1]] as const) {
      land.rect(x - 11, 116, 22, 190, half('wood')).rect(x - 11, 116, 7, 190, plain('wood')).area(`M${x - 13} 117L${x} 102L${x + 13} 117Z`, shade('wood'));
      land.area(`M${x + side * 11} 140L${x + side * 34} 152V306H${x + side * 11}Z`, half('log')).line(`M${x + side * 19} 146V306M${x + side * 27} 150V306`, shade('log'), 1.6).line(`M${x + side * 11} 176l${side * 23} 6M${x + side * 11} 262l${side * 23} -2`, shade('steel'), 4);
    }
    // Atrás, as cabeças e as lanternas de quem não quis ficar.
    byCandle(kit, () => {
      figure(kit, 62, 262, 0.94, { robe: 'purple', head: 'hood', look: 1, eyes: 'wide', mouth: 'open' });
      figure(kit, 188, 262, 0.94, { robe: 'gold', head: 'bun', hair: 'barn', look: -1, eyes: 'wide', mouth: 'flat' });
      figure(kit, 98, 256, 0.9, { robe: 'green', skin: 'wood', head: 'short', hair: 'ink', look: 1, mouth: 'flat' });
      otilia(kit, 184, 302, 1.18, { look: -1, eyes: 'wide', mouth: 'flat', hands: [[-14, -40], [26, -58]] });
      figure(kit, 58, 302, 1.18, { robe: 'red', head: 'cap', hair: 'wine', look: 1, eyes: 'wide', mouth: 'open', hands: [[-28, -60], [16, -36]] });
      // O vigia, na frente, sem que lhe pedissem.
      watchman(kit, 122, 308, 1.5, { look: 0, eyes: 'wide', mouth: 'flat', hands: [[-30, -70], [18, -36]] });
      at(kit, 122, 308, 1.5, () => land.line('M20 0V-104', half('wood'), 3).area('M20 -118L25 -105L20 -100L15 -105Z', light('steel')));
    });
    lantern(kit, 77, 222, 1.1);
    lantern(kit, 215, 254, 0.9);
    lantern(kit, 25, 250, 0.9);
    lantern(kit, 150, 204, 0.6);
  },
}; // prettier-ignore
