import { half, light, plain, shade } from '../panorama/kit';
import { house } from '../panorama/buildings';
import { conifer, leafy } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { mallet, mason, seatedMason, stake, well } from './nightCast';

/** O chão vazio da fundação: a serra, a estrada que passa e nada em pé além de quem chegou. */
function ground(kit: SceneKit, sun: number): void {
  const { land } = kit;
  kit.sky(sun, 84, 17);
  cloud(kit, 62, 66, 0.9);
  cloud(kit, 186, 48, 0.7, 0.7);
  outdoors(kit, 196);
  // No morro, o que já está de pé: um telhado, a chaminé e a bandeira que subiu de manhã.
  land.area('M56 190Q84 132 126 130T200 190Z', plain('mid', 2)).area('M126 130Q168 134 200 190H150Q150 152 126 130Z', half('mid', 2));
  house(kit, 122, 136, 1.7, { roof: 'thatch', w: 40, smoke: true });
  kit.flag(98, 122, kit.field, 1.5);
  for (const [x, y, s] of [[8, 178, 1.3], [24, 184, 1], [222, 172, 1.3], [236, 180, 1.6], [204, 176, 0.9]] as const) conifer(kit, x, y, s, 2);
  land
    .area('M168 178C150 190 196 200 182 218C168 238 176 262 196 306H252C236 258 214 238 214 216C214 198 180 190 180 178Z', plain('road'))
    .area('M168 178C150 190 196 200 182 218C168 238 176 262 196 306H206C188 262 180 240 192 218C204 200 166 190 174 178Z', shade('road'), 0.3)
    .line('M212 300Q198 262 200 236M232 300Q218 262 210 240', shade('road'), 1.8, 0.4);
} // prettier-ignore

function grass(kit: SceneKit): void {
  for (let i = 0; i < 30; i++) {
    const x = (i * 53) % 172;
    const y = 226 + ((i * 37) % 72);
    kit.land.line(`M${x} ${y}q1 -5 ${(i % 3) - 1} -${6 + (i % 4)}M${x + 3} ${y}q0 -4 3 -6`, i % 2 ? plain('verge') : half('verge'), 1.6); // prettier-ignore
  }
  for (const [x, y, ink] of [[14, 262, 'gold'], [150, 246, 'cloth'], [30, 288, 'cloth'], [160, 288, 'gold'], [70, 292, 'leaf1']] as const) kit.land.disc(x, y, 2.2, plain(ink)); // prettier-ignore
}

/** O feixe de estacas que ainda não têm dono. */
function bundle(kit: SceneKit): void {
  kit.land.oval(0, 2, 38, 5, shade('ink'), 0.3);
  for (const [y, x] of [
    [-3, -2],
    [-3, 8],
    [-10, 0],
    [-10, 10],
    [-17, 4],
  ] as const) {
    kit.land.area(`M${x - 34} ${y - 4}H${x + 26}L${x + 34} ${y}L${x + 26} ${y + 4}H${x - 34}Z`, y === -10 ? plain('log') : half('log')).line(`M${x - 34} ${y - 3}H${x + 24}`, light('log'), 1.2).oval(x - 34, y, 2.4, 4, light('straw')); // prettier-ignore
  }
  kit.land.line('M-10 2V-22M16 2V-22', light('straw'), 2.6);
}

/** O pedreiro à espera, sentado na estaca, com o poço de um lado e a estrada do outro. */
export const open: SceneDrawing = {
  hour: 'dawn',
  draw(kit) {
    ground(kit, 132);
    const { land } = kit;
    leafy(kit, 16, 214, 1.5, 1);
    at(kit, 58, 214, 0.92, () => well(kit));
    grass(kit);
    at(kit, 204, 238, 0.62, () => bundle(kit), -1);
    // A estaca, deitada: comprida, e só uma.
    land
      .oval(112, 283, 92, 8, shade('ink'), 0.32)
      .area('M20 254H186L208 265L186 277H20Z', plain('log'))
      .area('M20 268H193L186 277H20Z', half('log'))
      .area('M186 254L208 265L186 277Z', light('straw')).area('M190 266L208 265L186 277Z', half('straw'))
      .line('M34 259H92M124 260H172M40 272H80M136 271H176', shade('log'), 1.6, 0.65)
      .oval(20, 265.500, 5, 11.500, light('straw')).oval(20, 265.500, 2.6, 6.4, half('straw')).oval(20, 265.500, 0.9, 2.4, shade('log'));
    seatedMason(kit, 112, 256, 1.28, { look: 0, hands: [[-15, -39], [17, -37]] });
    land.group('transform="translate(152 246) rotate(74) scale(1.2)"', () => mallet(kit));
    // As mãos por cima do cabo.
    land.disc(93, 241, 5, plain('skin')).disc(134, 243, 5, plain('skin'));
    // A bandeirola bordada, dobrada ao lado, à espera de mastro.
    land.area('M30 254L62 251L66 262L34 266Z', plain('blue')).area('M31 260L65 256L66 262L34 266Z', plain('gold')).disc(46, 256, 2.4, light('gold'));
  },
}; // prettier-ignore

/** Junto ao poço: entrou fácil, e o pedreiro desconfia. */
export const atTheWell: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    ground(kit, 176);
    leafy(kit, 10, 210, 1.5, 1);
    grass(kit);
    at(kit, 48, 250, 1.24, () => well(kit));
    at(kit, 108, 280, 1.5, () => stake(kit));
    mason(kit, 200, 300, 1.42, { look: -1, eyes: 'wide', mouth: 'flat', hands: [[-24, -62], [20, -30]] });
    at(kit, 224, 262, 1.1, () => mallet(kit), 1, 170);
  },
}; // prettier-ignore

/** À beira da estrada: três viajantes já explicaram que está torta. */
export const atTheRoad: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    ground(kit, 70);
    grass(kit);
    figure(kit, 222, 232, 0.9, { robe: 'purple', head: 'hat', hair: 'thatch', look: -1, mouth: 'open', hands: [[-38, -62], [18, -30]] });
    figure(kit, 176, 240, 0.94, { robe: 'blue', head: 'hood', look: -1, eyes: 'closed', mouth: 'flat', hands: [[-15, -40], [13, -42]] });
    at(kit, 112, 282, 1.5, () => stake(kit), 1, 5);
    mason(kit, 46, 292, 1.34, { look: 1, mouth: 'flat', eyes: 'closed', hands: [[-20, -30], [22, -32]] });
    at(kit, 77, 254, 1, () => mallet(kit), 1, 172);
    // O terceiro mede com o polegar, de um olho fechado.
    figure(kit, 210, 302, 1.2, { robe: 'red', head: 'short', hair: 'gold', look: -1, mouth: 'open', hands: [[-42, -74], [16, -30]] });
    at(kit, 210, 302, 1.2, () => kit.land.line('M-42 -78v-7', plain('skin'), 3.4));
  },
}; // prettier-ignore
