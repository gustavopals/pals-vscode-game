import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { bowl } from '../houses/props';
import { figure, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { bee, beeswax, brigida, dog, skep } from './brigidaCast';
import { byCandle, watchman } from './nightCast';

function night(kit: SceneKit): void {
  const { land } = kit;
  kit.sky(196, 78, 14);
  for (let i = 0; i < 26; i++) land.disc((i * 71) % 240, 14 + ((i * 37) % 110), i % 4 === 0 ? 1.3 : 0.8, 'p-star tw', i % 3 ? 0.6 : 0.95);
  land.area('M0 158Q50 134 110 150T240 144V300H0Z', plain('far', 3));
  for (let i = 0; i < 13; i++) conifer(kit, i * 20 - 2, 172 + ((i * 5) % 7), 1.9 + ((i * 7) % 5) * 0.18, 3);
  land.rect(0, 166, 240, 34, kit.url('h'), 0.5).area('M0 200Q70 188 130 196T240 192V300H0Z', plain('near')).area('M44 300Q64 246 92 212L112 210Q120 250 190 300Z', plain('road'), 0.7);
} // prettier-ignore

/** O tabuleiro de velas, uma de cada altura: a de ontem durou menos. */
function tray(kit: SceneKit, x: number, y: number): void {
  [[-19, 25], [-10, 19], [0, 29], [10, 14], [19, 22]].forEach(([dx, h], i) => beeswax(kit, x + dx!, y - 3, h!, i === 2 ? 44 : 14));
  kit.land.rect(x - 27, y - 5, 54, 7, plain('log')).rect(x - 27, y - 5, 54, 2.2, light('log')).rect(x - 27, y, 54, 2, shade('log'));
} // prettier-ignore

/** A luz bateu à porta: Brígida, as velas, os cortiços e o cão que é o vigia dela. */
export const open: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    night(kit);
    at(kit, 30, 226, 1.15, () => skep(kit));
    at(kit, 204, 224, 1.05, () => skep(kit));
    kit.glow(122, 196, 104);
    byCandle(kit, () => {
      brigida(kit, 122, 296, 1.72, { look: 0, hands: [[-19, -42], [19, -42]] });
      tray(kit, 122, 224);
      kit.land.disc(92, 223, 6, plain('skin')).disc(152, 223, 6, plain('skin'));
      at(kit, 204, 297, 1.2, () => dog(kit));
    });
    for (const [x, y, s, side] of [[62, 168, 1.5, 1], [184, 150, 1.3, -1], [48, 196, 1.2, 1], [172, 186, 1.5, -1], [80, 130, 1.2, 1]] as const) bee(kit, x, y, s, side);
    kit.land.line('M40 200Q50 184 56 172M182 160Q188 172 178 182M66 160Q72 146 78 136', glowing('lamp'), 1, 0.35);
  },
}; // prettier-ignore

/** O sinal: uma vela de cada lado do campo. */
export const signal: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    night(kit);
    const { land } = kit;
    // Lá longe, a casa dela, com a vela na janela.
    at(kit, 34, 184, 0.92, () => land.area('M-24 0V-20L0 -38L24 -20V0Z', half('wood')).area('M-29 -18L0 -42L29 -18L24 -14L0 -34L-24 -14Z', plain('thatch')).rect(-7, -20, 14, 14, glowing('lamp')).line('M0 -20v14M-7 -13h14', shade('dark'), 1.6));
    kit.glow(34, 172, 52);
    // Cá, o parapeito, com a nossa.
    beeswax(kit, 152, 232, 0, 88);
    byCandle(kit, () => {
      brigida(kit, 96, 304, 1.42, { look: 1, hands: [[-18, -34], [32, -44]] });
      watchman(kit, 206, 308, 1.42, { look: -1, mouth: 'smile', eyes: 'wide', hands: [[-30, -50], [18, -34]] });
    });
    land.rect(0, 262, 240, 44, half('stone')).rect(0, 262, 240, 6, light('stone')).line('M0 284H240M34 268v16M92 268v16M150 268v16M208 268v16M62 284v22M120 284v22M180 284v22', shade('stone'), 1.6, 0.6);
    byCandle(kit, () => land.oval(152, 263, 16, 4.4, plain('steel')).rect(148, 230, 8, 32, plain('gold')).rect(153, 230, 3, 32, half('gold')));
    beeswax(kit, 152, 232, 0, 10);
    bee(kit, 172, 178, 1.4, -1);
    bee(kit, 128, 164, 1.2);
  },
}; // prettier-ignore

/** Jantou no Salão e elogiou o silêncio. Não havia silêncio nenhum. */
export const soup: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    plankWall(kit, 236);
    land.rect(0, 60, 240, 9, shade('wood')).rect(0, 60, 240, 3, plain('wood'));
    // A janela, com o mato lá fora.
    land.rect(34, 88, 52, 58, shade('dark')).rect(38, 92, 44, 50, 'p-nightpit tw').disc(68, 104, 5, 'p-star tw');
    for (const x of [44, 56, 70, 80]) land.area(`M${x - 8} 142L${x} ${118 + (x % 5) * 2}L${x + 8} 142Z`, shade('green'));
    land.line('M60 90V144M36 117H84', plain('wood'), 3).rect(30, 144, 60, 6, plain('log'));
    kit.glow(140, 196, 120);
    figure(kit, 34, 262, 1.16, { robe: 'red', head: 'hood', look: 1, mouth: 'open', hands: [[-20, -84], [24, -78]] });
    figure(kit, 212, 260, 1.16, { robe: 'blue', head: 'hat', hair: 'thatch', beard: true, look: -1, mouth: 'open', hands: [[-28, -88], [18, -50]] });
    brigida(kit, 124, 276, 1.5, { look: 0, eyes: 'closed', hands: [[-16, -48], [17, -50]] });
    land.rect(0, 234, 240, 12, light('log')).rect(0, 243, 240, 63, half('log')).line('M0 262H240M0 284H240M60 246V306M150 246V306', shade('log'), 1.6, 0.6);
    bowl(kit, 124, 240, 1.6);
    bowl(kit, 40, 240, 1.2);
    bowl(kit, 202, 240, 1.2);
    beeswax(kit, 78, 236, 30, 46);
    beeswax(kit, 168, 236, 24, 40);
    land.line('M118 214q-5 -7 0 -14M128 212q-5 -7 0 -14', light('cloth'), 2.2, 0.6);
    // Três abelhas vieram também, e ninguém perguntou.
    bee(kit, 108, 230, 1.3);
    bee(kit, 158, 152, 1.4, -1);
    bee(kit, 90, 176, 1.2);
    for (const [x, y] of [[26, 98], [206, 102]] as const) land.line(`M${x} ${y}v-9`, plain('red'), 2);
  },
}; // prettier-ignore
