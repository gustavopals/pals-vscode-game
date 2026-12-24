import { house } from '../panorama/buildings';
import { half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { crossedArms, otilia, stake, well } from './nightCast';

function square(kit: SceneKit): void {
  kit.sky(182, 82, 17);
  cloud(kit, 66, 58, 0.95);
  cloud(kit, 128, 82, 0.6, 0.7);
  outdoors(kit, 192);
  for (const [x, y, s] of [[6, 176, 1.4], [22, 182, 1], [230, 174, 1.5]] as const) conifer(kit, x, y, s, 2);
  kit.land.area('M70 186Q104 128 150 128T250 180V200H70Z', plain('mid', 2));
  house(kit, 150, 134, 1.6, { roof: 'thatch', w: 40, smoke: true });
  house(kit, 214, 194, 1.6, { roof: 'thatch' });
  kit.flag(128, 122, kit.field, 1.4);
  kit.land.area('M0 236Q70 214 132 226T240 220V306H0Z', plain('road'), 0.75).line('M8 288h22M60 294h16M112 286h20M196 292h24M172 240h14', shade('road'), 1.8, 0.5);
  at(kit, 48, 236, 1.24, () => well(kit));
} // prettier-ignore

const bucket = (kit: SceneKit) =>
  kit.land
    .oval(0, 1, 13, 3, shade('ink'), 0.3)
    .area('M-12 -20H12L9 0H-9Z', plain('log'))
    .area('M4 -20H12L9 0H3Z', half('log'))
    .oval(0, -20, 12, 3.4, light('log'))
    .oval(0, -19.6, 9.6, 2.2, kit.url('w'))
    .line('M-11 -13H11M-9.600 -5H9.600', shade('steel'), 1.8)
    .line('M-12 -20Q0 -40 12 -20', half('steel'), 1.8);

/** Os outros três: querem a mesma coisa, pelo mesmo motivo. */
function others(kit: SceneKit): void {
  figure(kit, 190, 240, 0.96, { robe: 'purple', head: 'hat', hair: 'thatch', beard: true, look: -1, mouth: 'open', hands: [[-34, -76], [18, -30]] });
  figure(kit, 146, 246, 0.98, { robe: 'blue', skin: 'wood', head: 'short', hair: 'ink', look: -1, mouth: 'flat', hands: [[-30, -48], [16, -34]] });
} // prettier-ignore

/** Quatro pessoas, um balde e quatro começos de fila. */
export const open: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    square(kit);
    others(kit);
    at(kit, 112, 262, 1.3, () => stake(kit, 62));
    figure(kit, 212, 302, 1.2, { robe: 'green', head: 'bun', hair: 'barn', look: -1, eyes: 'wide', mouth: 'open', hands: [[-40, -52], [14, -34]] });
    at(kit, 128, 294, 1.1, () => bucket(kit));
    // Otília chegou primeiro, e não é ela quem diz: é o dedo.
    otilia(kit, 66, 300, 1.3, { look: 1, mouth: 'open', hands: [[-18, -34], [24, -96]] });
    at(kit, 66, 300, 1.3, () => kit.land.line('M24 -99v-9', plain('skin'), 3.2));
  },
}; // prettier-ignore

/** Otília sentou-se, e a questão ficou resolvida. */
export const bench: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    square(kit);
    others(kit);
    at(kit, 92, 256, 1.24, () => stake(kit));
    const { land } = kit;
    land
      .oval(108, 292, 84, 6, shade('ink'), 0.3)
      .rect(40, 262, 8, 30, half('wood')).rect(166, 262, 8, 30, half('wood')).rect(28, 254, 158, 11, plain('log')).rect(28, 254, 158, 3.4, light('log')).rect(28, 262, 158, 3, half('log'))
      .line('M46 259h40M112 259.500h50', shade('log'), 1.3, 0.6);
    otilia(kit, 76, 288, 1.26, { look: 0, eyes: 'closed', mouth: 'smile', hands: [[-11, -34], [11, -34]] });
    // O colo e os pés dela, que não chegam ao chão.
    at(kit, 76, 262, 1.26, () => land.area('M-20 -10H20Q25 4 18 10H-18Q-25 4 -20 -10Z', plain('wine')).area('M-12 -10H12L14 8Q0 13 -14 8Z', light('cloth')).line('M-8 3q3 -4 6 0t6 0', plain('red'), 1.6).line('M-8 10v7M8 10v7', plain('skin'), 4).area('M-13 16h9v5h-10ZM4 16h9l1 5h-10Z', shade('dark')).disc(-9, -8, 4, plain('skin')).disc(9, -8, 4, plain('skin')));
    at(kit, 126, 254, 1, () => bucket(kit));
    figure(kit, 218, 302, 1.2, { robe: 'green', head: 'bun', hair: 'barn', look: -1, mouth: 'flat', hands: [[-15, -40], [13, -42]] });
  },
}; // prettier-ignore

/** São dois os primeiros, em dias alternados. Os outros são o segundo. */
export const queue: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    square(kit);
    at(kit, 96, 254, 1.22, () => stake(kit));
    figure(kit, 224, 240, 0.9, { robe: 'purple', head: 'hat', hair: 'thatch', beard: true, look: -1, mouth: 'flat' });
    figure(kit, 200, 266, 1.02, { robe: 'blue', skin: 'wood', head: 'short', hair: 'ink', look: 1, mouth: 'open', hands: [[-16, -34], [28, -62]] });
    figure(kit, 156, 288, 1.2, { robe: 'green', head: 'bun', hair: 'barn', look: -1, mouth: 'flat', hands: [[-4, -46], [4, -44]] });
    crossedArms(kit, 156, 288, 1.2, 'green');
    otilia(kit, 82, 300, 1.3, { look: 1, mouth: 'flat', hands: [[-4, -46], [4, -44]] });
    crossedArms(kit, 82, 300, 1.3, 'wine');
    at(kit, 120, 297, 0.96, () => bucket(kit));
  },
}; // prettier-ignore
