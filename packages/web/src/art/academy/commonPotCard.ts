import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { figure, stoneWall } from '../years/cast';
import { at } from '../years/kit';

const SOUPS = ['straw', 'green', 'fire', 'cloth', 'red', 'log', 'gold', 'barn', 'purple'];

/** Uma panela de casa, com o pé em (0,0): nenhuma igual à outra. */
function pot(kit: Parameters<SceneDrawing['draw']>[0], soup: string, tint: string): void {
  kit.land
    .area('M-16 -20Q-20 -4 -10 0H10Q20 -4 16 -20Z', plain(tint)).area('M4 -20H16Q20 -4 10 0H2Q10 -8 4 -20Z', half(tint))
    .line('M-17 -15h-6M17 -15h6', shade(tint), 4).oval(0, -20, 17, 4.6, light(tint)).oval(0, -19.6, 14, 3.2, plain(soup));
} // prettier-ignore

/** Nove panelas na mesa do Salão, e a conversa das vizinhas, que não foi pela boca. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    stoneWall(kit, 0, 214);
    // A lareira, com o gancho vazio de quem levou a panela.
    land
      .area('M64 214V98Q66 72 120 68Q174 72 176 98V214Z', light('stone')).area('M80 214V112Q82 90 120 86Q158 90 160 112V214Z', shade('ink')).rect(54, 88, 132, 10, plain('wood')).rect(54, 88, 132, 3, light('wood'));
    kit.glow(120, 196, 62, 0.9);
    land.line('M120 86V122q0 9 8 9q7 0 6 -7', half('steel'), 3.4).line('M100 212l36 -8M138 212l-36 -8', shade('wood'), 6);
    kit.flame(112, 208, 1.5);
    kit.flame(128, 210, 1.8);
    land.oval(82, 80, 8, 8, plain('barn')).rect(78, 66, 8, 9, plain('barn')).rect(150, 70, 9, 18, plain('blue')).rect(161, 74, 8, 14, plain('green'));
    land.rect(0, 210, 240, 90, half('timber')).line('M0 236H240M0 266H240', shade('timber'), 1.8, 0.6);
    // As duas, de colher em riste.
    figure(kit, 52, 252, 1.42, { robe: 'green', head: 'scarf', hair: 'cloth', apron: true, look: 1, mouth: 'open', hands: [[-22, -66], [40, -76]] });
    figure(kit, 188, 252, 1.42, { robe: 'purple', head: 'bun', hair: 'barn', apron: true, look: -1, mouth: 'open', hands: [[-40, -80], [22, -62]] });
    land
      .line('M106 150L134 116', plain('pine'), 5).oval(137, 111, 8, 10, light('pine'))
      .line('M134 146L106 114', plain('wood'), 5).oval(102, 109, 8, 10, plain('log'))
      .line('M120 118V104M110 122L98 128M131 122L143 128M112 112L104 101M128 112L137 100', light('gold'), 2.6);
    at(kit, 22, 158, 1, () => land.line('M0 0L-6 -26', plain('wood'), 4).oval(-7, -31, 7, 8, light('log')));
    land.disc(90, 92, 2.6, plain('straw')).disc(150, 88, 2.200, plain('green')).disc(120, 84, 2.200, plain('straw')).disc(78, 106, 2, plain('straw')).disc(160, 106, 2.4, plain('green'));
    // A mesa, e as nove.
    land.rect(4, 246, 232, 12, light('wood')).rect(4, 256, 232, 6, shade('wood')).rect(16, 262, 13, 40, half('wood')).rect(211, 262, 13, 40, shade('wood'));
    const tints = ['ink', 'barn', 'steel', 'blue', 'ink', 'log', 'red', 'steel', 'ink'];
    for (let i = 0; i < 4; i++) at(kit, 54 + i * 44, 240, 0.94, () => pot(kit, SOUPS[i]!, tints[i]!));
    for (let i = 0; i < 5; i++) at(kit, 30 + i * 45, 254, 1.12, () => pot(kit, SOUPS[i + 4]!, tints[i + 4]!));
    land.line('M30 222q-4 -6 0 -11M120 222q-4 -6 0 -11M210 222q-4 -6 0 -11', light('cloth'), 2.6, 0.75);
    // O alho, que não concorda com nenhuma.
    at(kit, 120, 292, 1.1, () => land.area('M0 -20Q-3 -13 -9 -9Q-14 -2 -8 3Q0 6 8 3Q14 -2 9 -9Q3 -13 0 -20Z', light('cloth')).line('M0 -14Q-5 -5 -3 3M0 -14Q5 -5 3 3', half('purple'), 1.5));
  },
}; // prettier-ignore
