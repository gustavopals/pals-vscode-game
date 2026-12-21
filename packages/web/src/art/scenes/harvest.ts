import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

/** Uma espiga: a haste curva e os grãos aos pares, da base para a ponta. */
function ear(kit: SceneKit, x: number, y: number, lean: number, h: number, front: boolean): void {
  const { land } = kit;
  const [tipX, tipY] = [x + lean, y - h];
  const bend = d`M${x} ${y}Q${x + lean * 0.3} ${y - h * 0.6} ${tipX} ${tipY}`;
  land.line(bend, front ? half('straw') : shade('straw'), 2);
  const slant = lean * 0.16;
  for (let i = 0; i < 6; i++) {
    const [gx, gy] = [tipX - slant * (6 - i) * 0.5, tipY - i * 5 + 10];
    land
      .oval(gx - 2.8, gy, 2.3, 4, front ? plain('straw') : half('straw'))
      .oval(gx + 2.8, gy, 2.3, 4, front ? light('straw') : plain('straw'));
  }
  land.line(
    d`M${tipX} ${tipY - 20}l${slant - 3} -13M${tipX} ${tipY - 20}l${slant} -15M${tipX} ${tipY - 20}l${slant + 3} -13`,
    light('straw'),
    0.8,
  );
}

function sack(kit: SceneKit, x: number, y: number, s: number): void {
  kit.land
    .oval(x + 4 * s, y, 36 * s, 5 * s, shade('dark'), 0.55)
    .area(d`M${x - 28 * s} ${y}C${x - 38 * s} ${y - 28 * s} ${x - 28 * s} ${y - 54 * s} ${x - 10 * s} ${y - 62 * s}H${x + 10 * s}C${x + 28 * s} ${y - 54 * s} ${x + 38 * s} ${y - 28 * s} ${x + 28 * s} ${y}Q${x} ${y + 5 * s} ${x - 28 * s} ${y}Z`, plain('cloth'))
    .area(d`M${x + 2 * s} ${y - 62 * s}H${x + 10 * s}C${x + 28 * s} ${y - 54 * s} ${x + 38 * s} ${y - 28 * s} ${x + 28 * s} ${y}Q${x + 14 * s} ${y + 3 * s} ${x + 6 * s} ${y + 2 * s}Q${x + 20 * s} ${y - 30 * s} ${x + 2 * s} ${y - 62 * s}Z`, half('cloth'))
    .area(d`M${x - 9 * s} ${y - 62 * s}Q${x - 18 * s} ${y - 76 * s} ${x - 8 * s} ${y - 75 * s}Q${x} ${y - 79 * s} ${x + 8 * s} ${y - 75 * s}Q${x + 18 * s} ${y - 76 * s} ${x + 9 * s} ${y - 62 * s}Z`, light('cloth'))
    .line(d`M${x - 11 * s} ${y - 62 * s}Q${x} ${y - 58 * s} ${x + 11 * s} ${y - 62 * s}`, shade('wood'), 3.4 * s)
    .line(d`M${x - 6 * s} ${y - 56 * s}Q${x - 14 * s} ${y - 40 * s} ${x - 15 * s} ${y - 26 * s}M${x + 5 * s} ${y - 55 * s}Q${x + 10 * s} ${y - 46 * s} ${x + 11 * s} ${y - 36 * s}`, shade('cloth'), 1.4 * s, 0.6); // prettier-ignore
}

/** O celeiro por dentro, de manhã: o molho de trigo, os sacos e o cesto, com o campo na porta. */
export const harvest: SceneDrawing = {
  hour: 'dawn',
  draw(kit) {
    const { land } = kit;
    // Lá fora.
    kit.sky(143, 116, 13);
    land
      .area('M50 150Q90 122 130 140T190 132V220H50Z', plain('far', 3))
      .area('M50 168Q100 148 190 160V220H50Z', plain('mid', 1))
      .area('M104 162Q96 176 112 186T96 220H142Q134 196 122 184T112 162Z', plain('road', 1));
    // A parede de tábuas, com o vão da porta.
    land.area('M0 0H240V212H178V96Q178 58 120 58T62 96V212H0Z', half('timber'));
    land.line(
      'M20 0V212M41 0V212M200 0V212M221 0V212M62 0V70M84 0V60M106 0V56M128 0V56M150 0V60M178 0V80',
      shade('timber'),
      1.6,
      0.8,
    );
    land
      .line('M62 212V96Q62 58 120 58T178 96V212', plain('wood'), 9)
      .line('M67 212V97Q67 63 120 63T173 97V212', light('wood'), 1.8)
      .rect(0, 26, 240, 15, plain('dark'))
      .rect(0, 26, 240, 4, half('wood'));
    // O chão e a luz que entra pela porta.
    land
      .rect(0, 210, 240, 90, plain('soil'))
      .poly([[66, 210], [174, 210], [232, 300], [30, 300]], light('straw'), 0.5)
      .line('M12 226l16 5M40 288l17 -4M118 226l15 4M205 236l18 -3M150 282l14 5M84 250l12 -5M10 262l12 4', light('straw'), 1.6, 0.8); // prettier-ignore
    // A foice, pendurada na viga.
    land
      .line('M209 41V60', shade('dark'), 1.6)
      .line('M209 60V82', plain('pine'), 5)
      .area('M206 82C184 92 184 122 210 126C196 116 198 98 212 88Z', plain('steel'));
    sack(kit, 184, 246, 1.05);
    sack(kit, 212, 268, 0.92);
    // O molho: as espigas de trás, as da frente, a palha amarrada.
    land.oval(62, 279, 44, 6, shade('dark'), 0.5);
    for (const [x, lean, h] of [
      [40, -34, 60], [84, 34, 62], [50, -20, 78], [74, 22, 80], [62, 1, 88],
    ] as const) {
      ear(kit, x, 192, lean * 0.86, h * 0.8, false);
    } // prettier-ignore
    for (const [x, lean, h] of [
      [44, -26, 46], [80, 26, 48], [54, -11, 58], [70, 12, 60],
    ] as const) {
      ear(kit, x, 192, lean * 0.86, h * 0.8, true);
    } // prettier-ignore
    land
      .area('M36 184Q62 196 88 184Q76 212 78 222Q84 252 98 278Q62 286 26 278Q40 252 46 222Q48 212 36 184Z', plain('straw'))
      .area('M66 190Q80 190 88 184Q76 212 78 222Q84 252 98 278Q84 282 70 282Q74 236 66 190Z', half('straw'))
      .line('M46 192L54 222M56 194L59 222M76 192L70 222M52 230L38 276M58 230L52 279M66 230L68 280M72 230L84 278', shade('straw'), 1.3, 0.7)
      .line('M47 218Q62 226 77 218M47 224Q62 232 77 224', plain('red'), 4.5); // prettier-ignore
    // O cesto de maçãs e o pão.
    land
      .oval(134, 288, 36, 5, shade('dark'), 0.5)
      .line('M108 262Q110 226 134 226T160 262', shade('wood'), 4)
      .disc(120, 260, 9, plain('red'))
      .disc(136, 256, 10, light('red'))
      .disc(150, 261, 9, plain('red'))
      .disc(133, 252, 2.6, plain('cloth'), 0.6)
      .line('M136 247q1 -5 5 -6', shade('dark'), 1.6)
      .area('M104 262H164L156 288Q134 292 112 288Z', plain('log'))
      .area('M140 262H164L156 288Q148 290 138 290Z', shade('log'))
      .line('M106 270H162M109 279H159M118 263L121 289M133 263V290M149 263L146 289', shade('wood'), 1.7)
      .line('M103 262H165', light('log'), 4.6); // prettier-ignore
  },
};
