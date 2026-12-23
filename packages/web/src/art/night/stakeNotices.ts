import { half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';

/** Um aviso pregado: o papel, umas linhas e o prego. `art` é o que se desenhou nele. */
function notice(kit: SceneKit, x: number, y: number, w: number, h: number, turn: number, ink: string, art?: () => void): void {
  at(kit, x, y, 1, () => {
    kit.land.rect(-w / 2 + 1.6, -h / 2 + 2, w, h, shade('ink'), 0.28).rect(-w / 2, -h / 2, w, h, ink).area(`M${w / 2 - 6} ${h / 2}L${w / 2} ${h / 2 - 6}V${h / 2}Z`, shade('cloth'));
    if (art) art();
    else for (let i = 1; i * 5 < h - 5; i++) kit.land.line(`M${-w / 2 + 4} ${-h / 2 + 4 + i * 5}h${(w - 8) * (i % 3 === 2 ? 0.55 : 1)}`, shade('dark'), 1.4, 0.75);
    kit.land.disc(0, -h / 2 + 3, 1.7, plain('red'));
  }, 1, turn);
} // prettier-ignore

/** A estaca que já não se vê, e o viajante que lhe pede licença. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    kit.sky(54, 88, 17);
    cloud(kit, 168, 62, 1);
    outdoors(kit, 192);
    for (const [x, y, s] of [[8, 178, 1.5], [230, 172, 1.4], [214, 178, 1]] as const) conifer(kit, x, y, s, 2);
    land.area('M0 240Q70 214 130 222T240 200V306H0Z', plain('road')).area('M0 282Q80 262 150 268T240 250V306H0Z', shade('road'), 0.3).line('M14 260Q80 240 140 246M172 236Q208 230 236 220M30 294h40M170 288h44', shade('road'), 1.8, 0.45);
    // A estaca aparece só na ponta e no pé.
    land.oval(102, 278, 44, 8, shade('ink'), 0.3).area('M94 280L95 112L102 100L110 112L112 280Z', plain('log')).area('M104 102L110 112L112 280H104Z', half('log')).area('M95 112L102 100L110 112L102 117Z', light('straw'));
    const mug = () => land.rect(-7, -3, 11, 13, plain('log')).line('M4 0q7 3 0 8', half('log'), 2.2).oval(-1.500, -4, 7, 3.4, light('cloth')).line('M-10 -9h19', shade('dark'), 1.4, 0.75);
    const hen = () => land.area('M-9 2Q-9 10 1 10Q10 9 9 -2Q5 1 2 0Q0 -7 -5 -6Q-9 -5 -9 2Z', plain('barn')).disc(-6, -3, 1, shade('ink')).line('M-10 -2l-3 1M-1 10v4M3 10v4', shade('dark'), 1.4);
    notice(kit, 84, 150, 34, 40, -9, half('cloth'));
    notice(kit, 124, 158, 36, 38, 8, plain('straw'));
    notice(kit, 80, 194, 38, 34, 6, light('cloth'));
    notice(kit, 126, 200, 38, 42, -6, plain('cloth'), hen);
    notice(kit, 86, 232, 36, 40, -4, plain('straw'));
    notice(kit, 122, 240, 34, 34, 7, light('cloth'));
    notice(kit, 104, 174, 32, 36, 3, light('straw'));
    notice(kit, 104, 216, 34, 30, -3, light('cloth'));
    // O mais antigo, amarelado: alguém procura uma taverna.
    notice(kit, 104, 134, 30, 32, -2, plain('thatch'), mug);
    notice(kit, 72, 250, 26, 26, -12, half('cloth'));
    // Um que o vento já ia levando.
    at(kit, 152, 118, 1, () => land.area('M-12 -8Q0 -14 12 -7L10 8Q0 2 -11 9Z', light('cloth')).line('M-8 -4Q0 -8 8 -3M-8 1Q0 -3 7 2', shade('dark'), 1.3, 0.7), 1, 12);
    // O viajante tirou o chapéu.
    land.group('transform="rotate(-13 200 300)"', () => {
      figure(kit, 204, 302, 1.34, { robe: 'purple', head: 'bald', hair: 'dark', beard: true, look: -1, eyes: 'closed', mouth: 'open', hands: [[-22, -46], [20, -34]] });
      at(kit, 176, 240, 1.2, () => land.oval(0, 0, 17, 4.6, half('thatch')).area('M-9 -1Q-9 -14 0 -14Q10 -14 9 -1Q0 3 -9 -1Z', plain('thatch')).line('M-9 -3Q0 1 9 -3', plain('green'), 2.6), 1, -8);
    });
    figure(kit, 30, 300, 1.16, { robe: 'green', head: 'scarf', hair: 'red', look: 1, eyes: 'wide', mouth: 'flat', hands: [[-14, -36], [32, -62]] });
  },
}; // prettier-ignore
