import { glowing, half, light, plain, shade } from '../panorama/kit';
import { mountain } from '../panorama/nature';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

function spear(kit: SceneKit, x: number, y: number, lean: number): void {
  kit.land.group(d`transform="rotate(${lean} ${x} ${y})"`, () =>
    kit.land
      .line(d`M${x} ${y}V${y - 192}`, plain('wood'), 5)
      .line(d`M${x + 1.6} ${y}V${y - 192}`, shade('wood'), 1.6)
      .poly([[x - 7, y - 196], [x, y - 224], [x, y - 188]], light('steel'))
      .poly([[x, y - 224], [x + 7, y - 196], [x, y - 188]], half('steel'))
      .rect(x - 3.6, y - 192, 7.2, 9, plain('gold')),
  ); // prettier-ignore
}

/** Um merlão de três fiadas, com a face da direita acesa pelo braseiro. */
function merlon(kit: SceneKit, x: number, top: number, w: number): void {
  const { land, winter } = kit;
  land
    .rect(x, top, w, 214 - top, half('stone'))
    .rect(x + w - 9, top, 9, 214 - top, plain('stone'))
    .rect(x - 3, top - 7, w + 6, 10, plain(winter ? 'snow' : 'stone'))
    .rect(x - 3, top + 1, w + 6, 2.4, shade('stone'));
  for (let y = top + 20; y < 212; y += 18) {
    land.line(d`M${x} ${y}h${w}M${x + w * ((y / 18) % 2 < 1 ? 0.3 : 0.62)} ${y}v18`, shade('stone'), 1.5, 0.8); // prettier-ignore
  }
}

/** O alto da muralha na véspera de qualquer coisa: o elmo, o escudo, as lanças e o braseiro. */
export const war: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    land
      .rect(0, 0, 240, 300, kit.url('s'))
      .rect(0, 0, 240, 236, kit.url('r'))
      .area('M0 60Q40 42 78 58T160 48T240 62V84Q190 70 150 84T60 82T0 90Z', shade('range'), 0.5)
      .area('M0 104Q50 92 96 104T190 98T240 106V116Q180 108 130 118T0 118Z', shade('range'), 0.45);
    mountain(kit, [58, 112, 92], 206, 'range', 4, 0.3);
    mountain(kit, [176, 96, 100], 206, 'range', 3, 0.3);
    // O parapeito.
    land.rect(0, 180, 240, 40, shade('stone')).rect(0, 178, 240, 5, plain('stone'));
    merlon(kit, -14, 138, 62);
    merlon(kit, 88, 138, 64);
    merlon(kit, 192, 138, 62);
    // O elmo, sobre o merlão do meio.
    land
      .oval(120, 132, 26, 4, shade('ink'), 0.5)
      .area('M97 131V104Q99 78 120 74Q141 78 143 104V131L128 134V112H112V134Z', plain('steel'))
      .area('M120 74Q141 78 143 104V131L128 134V112H120Z', half('steel'))
      .area('M112 112H128V134Q120 138 112 134Z', shade('ink'))
      .area('M116.500 100H123.500V128L120 132L116.500 128Z', light('steel'))
      .line('M97 108H143', plain('gold'), 4)
      .line('M120 76V106', plain('gold'), 2.4)
      .disc(120, 73, 3.6, plain('gold'))
      .line('M103 100Q104 86 113 81', light('steel'), 2.4);
    // O piso da ronda.
    land.rect(0, 214, 240, 86, shade('stone'));
    land.line('M0 236H240M0 262H240M36 214V236M112 214V236M186 214V236M70 236V262M150 236V262M224 236V262M30 262V300M108 262V300M192 262V300', shade('ink'), 1.6, 0.55); // prettier-ignore
    spear(kit, 40, 282, 9);
    spear(kit, 78, 284, -12);
    // O escudo.
    land
      .oval(66, 287, 48, 6, shade('ink'), 0.6)
      .disc(62, 238, 47, shade('dark'))
      .disc(62, 238, 44, plain('steel'))
      .disc(62, 238, 38, plain('warpaint'))
      .area('M62 200A38 38 0 0 1 100 238H62ZM62 276A38 38 0 0 1 24 238H62Z', plain('cloth'))
      .area('M62 200A38 38 0 0 1 62 276Q84 240 62 200Z', shade('ink'), 0.18)
      .disc(62, 238, 13, shade('steel'))
      .disc(61, 237, 11, plain('steel'))
      .disc(58, 233, 4, light('steel'));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      land.disc(62 + 41 * Math.cos(a), 238 + 41 * Math.sin(a), 1.7, light('steel'));
    }
    // O braseiro.
    kit.glow(178, 206, 110);
    land
      .line('M156 290L170 236M200 290L186 236M178 286V240M162 270H194', shade('ink'), 4.6)
      .area('M146 220H210Q206 246 188 248H168Q150 246 146 220Z', shade('pane'))
      .line('M154 238Q178 250 202 238', glowing('ember'), 1.8)
      .rect(143, 216, 70, 6, half('steel'))
      .disc(162, 215, 6, glowing('ember'))
      .disc(178, 213, 7, glowing('fire'))
      .disc(194, 215, 6, glowing('ember'));
    kit.flame(162, 218, 2.3);
    kit.flame(196, 218, 2.1);
    kit.flame(178, 218, 4);
    land
      .disc(150, 168, 1.6, glowing('lamp'))
      .disc(204, 154, 1.4, glowing('ember'))
      .disc(188, 134, 1.2, glowing('ember'));
  },
};
