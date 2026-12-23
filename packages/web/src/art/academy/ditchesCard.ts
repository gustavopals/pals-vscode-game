import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { cloud, figure } from '../years/cast';
import { at } from '../years/kit';
import { rampart } from '../houses/props';
import { spade } from './ditchesCast';

/** A pá encostada no portão, a vala já tapada e o escrivão, que a achou outra vez. */
export const card: SceneDrawing = {
  hour: 'dawn',
  draw(kit) {
    const { land } = kit;
    kit.sky(52, 96, 15);
    cloud(kit, 92, 60, 0.7);
    land
      .area('M0 150Q60 118 130 140T240 132V300H0Z', plain('far', 3))
      .area('M0 176Q50 160 110 172T240 168V300H0Z', plain('mid', 2));
    // Ela, já pequena na estrada, sem olhar para trás.
    land.area('M96 224Q84 200 58 190Q36 182 46 170Q52 164 60 164L64 165Q56 170 62 178Q96 192 118 224Z', plain('road', 1));
    figure(kit, 56, 178, 0.24, { robe: 'pine', head: 'scarf', hair: 'red', back: true });
    // O portão.
    rampart(kit, 118, 88, 126, 232);
    land
      .area('M146 232V150Q148 118 180 116Q212 118 214 150V232Z', shade('stone'))
      .area('M154 232V152Q156 126 180 124Q204 126 206 152V232Z', shade('ink'))
      .area('M154 232V152Q156 126 180 124V232Z', plain('wood'))
      .line('M162 134V232M171 127V232', shade('wood'), 2).line('M154 160H180M154 204H180', half('steel'), 4.4)
      .disc(174, 184, 3.4, plain('gold'));
    land.area('M0 224Q90 214 240 226V300H0Z', plain('near')).area('M96 224H206L226 300H52Z', plain('road'));
    // A vala tapada: terra nova, batida com capricho.
    land
      .area('M-4 262Q44 246 118 250Q196 252 244 264V292Q170 278 104 280Q44 280 -4 292Z', plain('soil'))
      .area('M-4 262Q44 246 118 250Q196 252 244 264V269Q176 258 112 257Q44 256 -4 270Z', light('soil'))
      .line('M24 270q8 -4 14 0M66 266q8 -4 14 0M150 265q8 -4 14 0M196 272q8 -4 14 0M44 278q8 -4 14 0M176 278q8 -4 14 0', shade('soil'), 2.2);
    // A pá, dona do lugar.
    land.oval(150, 236, 22, 4, shade('ink'), 0.3);
    at(kit, 138, 236, 1.3, () => spade(kit), 1, 12);
    // O escrivão no ar, a pena de um lado, os papéis do outro.
    land.group('transform="translate(116 270) rotate(-60)"', () => {
      figure(kit, 0, 0, 0.98, { robe: 'blue', head: 'bald', hair: 'steel', eyes: 'wide', mouth: 'open', look: 1, hands: [[-32, -72], [34, -62]] });
      land.disc(-1, -81, 4.200, 'p-ice tw', 0.5).disc(8, -81, 4.200, 'p-ice tw', 0.5).line('M-5 -81a4.200 4.200 0 1 0 8.400 0a4.200 4.200 0 1 0 -8.400 0M3.800 -81a4.200 4.200 0 1 0 8.400 0a4.200 4.200 0 1 0 -8.400 0', shade('steel'), 1.3);
    });
    for (const [x, y, turn] of [[24, 164, -18], [64, 216, 22], [30, 236, 40], [96, 186, -30]] as const) {
      at(kit, x, y, 1, () => land.rect(-9, -12, 18, 24, light('cloth')).line('M-6 -7h12M-6 -2h12M-6 3h8', shade('soil'), 1.4), 1, turn);
    }
    land.area('M108 206Q120 192 136 194Q130 208 112 212Z', light('snow')).line('M108 211L132 196', shade('steel'), 1.4);
    land.line('M100 262l-9 6M112 268l-8 9M94 252l-11 1', light('cloth'), 2.6);
  },
}; // prettier-ignore
