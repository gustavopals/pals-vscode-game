import { half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

function block(kit: SceneKit, x: number, y: number, w: number, h: number, slant = 7): void {
  kit.land
    .rect(x, y - h, w, h, plain('stone'))
    .poly([[x, y - h], [x + slant, y - h - slant], [x + w + slant, y - h - slant], [x + w, y - h]], light('stone'))
    .poly([[x + w, y - h], [x + w + slant, y - h - slant], [x + w + slant, y - slant], [x + w, y]], shade('stone'))
    .line(d`M${x + w * 0.2} ${y - h * 0.4}l${w * 0.22} 3M${x + w * 0.55} ${y - h * 0.7}l${w * 0.2} -2`, shade('stone'), 1, 0.6); // prettier-ignore
}

/** O canteiro ao meio-dia: a pedra no ar, a parede que sobe, a bigorna e a tábua na serra. */
export const works: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land, winter } = kit;
    kit.sky(52, 76, 13);
    for (const [x, y, s] of [
      [176, 62, 0.42],
      [84, 112, 0.34],
    ] as const) {
      land.group(`transform="translate(${x} ${y}) scale(${s})"`, () =>
        land.area('M-90 0C-78 -9 -60 -9 -52 -12C-46 -28 -20 -31 -9 -19C4 -34 34 -28 38 -12C56 -15 66 -6 92 0C60 7 -56 7 -90 0Z', 'p-cloud tw')); // prettier-ignore
    }
    land
      .area('M0 158Q50 136 110 152T240 144V300H0Z', plain('far', 3))
      .area('M0 178Q80 160 240 174V300H0Z', plain('mid', 1));
    [[14, 184, 1.2], [34, 180, 0.9], [226, 178, 0.9]].forEach(([x, y, s]) => conifer(kit, x!, y!, s!, 1)); // prettier-ignore
    land.area('M0 206Q120 190 240 206V300H0Z', plain('road'));
    // A parede em degraus.
    const rows = [[120, 6], [120, 6], [138, 5], [156, 4], [174, 3]] as const; // prettier-ignore
    rows.forEach(([from], row) => {
      const y = 222 - row * 17;
      land.rect(from, y - 17, 240 - from, 17.4, plain('stone'));
      for (let x = from + (row % 2 ? 9 : 18); x < 240; x += 18) {
        land.line(d`M${x} ${y - 17}v17`, shade('stone'), 1.2, 0.75);
      }
      land
        .line(d`M${from} ${y}H240`, shade('stone'), 1.2, 0.75)
        .line(d`M${from} ${y - 16.4}h17`, winter ? plain('snow') : light('stone'), 2.4);
    });
    land.rect(120, 205, 120, 17, shade('stone'), 0.22);
    // O andaime.
    land
      .line('M146 224V96M192 224V80M232 224V80', plain('pine'), 5)
      .line('M147.500 224V96M193.500 224V80', shade('pine'), 1.6)
      .line('M136 130H240M182 92H240', light('pine'), 5)
      .line('M146 130L192 92', half('pine'), 3);
    // A grua: o mastro, a lança, a corda e o bloco no ar.
    land
      .line('M100 226V62', plain('wood'), 8)
      .line('M103 226V62', shade('wood'), 2.4)
      .line('M100 66L40 84M100 66L128 58M100 104L66 77', plain('wood'), 6)
      .line('M84 226L100 196L116 226', half('wood'), 5)
      .line('M42 84V132M42 84L100 62L126 60L112 206', shade('ink'), 1.5)
      .disc(42, 85, 4.6, shade('steel'))
      .line('M42 132L26 146M42 132L60 146', shade('ink'), 1.5);
    block(kit, 24, 172, 34, 27, 6);
    // A tábua no cavalete, com a serra presa no corte.
    land
      .oval(196, 281, 52, 5, shade('road'), 0.7)
      .line('M166 280L177 240M188 280L177 240M212 280L223 240M234 280L223 240M172 262H183M218 262H229', half('wood'), 5)
      .poly([[146, 236], [240, 226], [240, 236], [146, 246]], plain('log'))
      .poly([[146, 232], [240, 222], [240, 227], [146, 237]], light('log'))
      .group('transform="translate(-14 1) rotate(33 188 240)"', () => {
        land
          .poly([[184, 246], [181, 176], [201, 176], [192, 246]], plain('steel'))
          .poly([[181, 176], [187, 176], [187, 246], [184, 246]], light('steel'))
          .area('M178 178V160Q178 150 189 150H195Q205 152 204 162L203 178ZM186 171H196V161Q195 158 190 158Q186 158 186 162Z', shade('wood'));
      })
      .poly([[154, 242.300], [192, 238.300], [192, 241.500], [154, 245.500]], plain('log'))
      .line('M186 262l5 2M196 268l6 -2M190 274l5 -1M203 262l4 2', light('log'), 2.4); // prettier-ignore
    // A bigorna no cepo, com o martelo por cima.
    land
      .oval(78, 291, 52, 6, shade('road'), 0.8)
      .area('M48 254H108L113 289Q78 297 43 289Z', plain('dark'))
      .area('M84 254H108L113 289Q100 293 86 293Z', shade('dark'))
      .line('M56 260L53 286M68 260V291M98 260L101 287', shade('dark'), 1.6)
      .oval(78, 254, 30, 5, light('log'))
      .oval(78, 254, 18, 2.8, plain('log'))
      .area('M56 253Q60 243 68 240Q66 232 54 230Q34 230 18 214H122V226Q104 228 96 232Q88 236 90 240Q98 244 102 253Z', shade('steel'))
      .area('M18 214H122V220H28Q22 218 18 214Z', light('steel'))
      .area('M56 253Q60 243 68 240H74Q70 246 70 253Z', plain('steel'))
      .line('M62 208L122 184', plain('log'), 6.5)
      .line('M64 209.500L122 186.500', shade('log'), 1.8)
      .group('transform="rotate(-22 66 206)"', () => {
        land
          .rect(56, 194, 17, 24, plain('ink'))
          .rect(56, 194, 6, 24, plain('steel'))
          .rect(54, 191, 21, 6, half('steel'));
      }); // prettier-ignore
  },
};
