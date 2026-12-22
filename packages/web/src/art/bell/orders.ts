import { gradients } from '../panorama/gradients';
import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy, mountain } from '../panorama/nature';
import { d } from '../panorama/pen';
import { SceneKit } from '../scenes/kit';
import type { Picture } from './types';

/** O caderno na mesa e uma peça para cada ordem, na palavra da visão. Todas com o mesmo peso. */
export type OrderPicture = 'table' | 'works' | 'promise' | 'theft';

/** A mesa do Salão: o caderno aberto, a vela e a sopa que esfriou. */
function table(kit: SceneKit): void {
  const { land } = kit;
  land.rect(0, 0, 240, 300, shade('dark'));
  for (let i = 0; i < 5; i++) {
    land
      .rect(i * 52 - 8, 0, 48, 190, i % 2 ? shade('wood') : half('dark'))
      .line(d`M${i * 52 - 8} 0v190`, shade('ink'), 2);
  }
  land
    .area('M78 0V70A42 50 0 0 1 162 70V150H78Z', shade('ink'))
    .area('M84 150V72A36 44 0 0 1 156 72V150Z', kit.url('s'))
    .disc(136, 74, 13, 'p-orb tw')
    .line('M120 28V150M84 96H156', shade('ink'), 4)
    .rect(0, 186, 240, 114, plain('wood'))
    .rect(0, 186, 240, 7, light('wood'))
    .line('M0 222H240M0 262H240', shade('wood'), 2.4, 0.7);
  kit.glow(192, 150, 110);
  land
    .rect(183, 158, 18, 42, plain('cloth'))
    .rect(193, 158, 8, 42, half('cloth'))
    .oval(192, 200, 22, 6, shade('steel'));
  kit.flame(192, 158, 2.4);
  land
    .area('M30 240L112 224V270L22 286Z', plain('cloth'))
    .area('M112 224L190 240L198 286L112 270Z', light('cloth'))
    .line('M112 224V270', shade('soil'), 2.4)
    .line('M24 288L112 273L198 288', shade('red'), 5)
    .line('M42 246l56 -11M40 256l60 -11M38 266l62 -11M36 275l40 -7M124 236l56 11M124 246l58 11M124 256l34 6', shade('soil'), 1.6, 0.75)
    .oval(48, 212, 27, 9, shade('log'))
    .area('M21 210Q24 230 48 231Q72 230 75 210Z', half('log'))
    .oval(48, 209, 23, 6.4, half('gold'))
    .line('M58 208L84 188', half('steel'), 3.6); // prettier-ignore
}

function dusk(kit: SceneKit, sun: number): void {
  kit.sky(sun, 122, 19);
  mountain(kit, [70, 92, 90], 176, 'range', 5, 0.28);
  mountain(kit, [186, 82, 96], 176, 'range', 5, 0.28);
  kit.land.rect(0, 130, 240, 50, kit.url('h'), 0.7);
}

/** A pá, à boca do lago. */
function spade(kit: SceneKit): void {
  const { land } = kit;
  dusk(kit, 176);
  land
    .rect(0, 172, 240, 128, kit.url('w'))
    .area('M0 168Q60 160 104 176Q132 190 126 222Q120 262 150 300H0Z', plain('near'))
    .area('M240 164Q196 162 172 178Q158 194 170 226Q184 262 196 300H240Z', plain('near'))
    .line('M104 176Q132 190 126 222Q120 262 150 300M172 178Q158 194 170 226Q184 262 196 300', shade('verge'), 4)
    .line('M136 190h20M138 208h22M136 228h26M146 250h26M152 274h30', 'p-orb tw', 2, 0.6); // prettier-ignore
  for (const [x, y, s] of [[26, 176, 1.44], [214, 178, 1.52], [232, 190, 1.92]] as const) {
    leafy(kit, x, y, s, 1);
  } // prettier-ignore
  land
    .area('M20 300Q30 262 66 258Q102 256 112 300Z', shade('soil'))
    .area('M26 288Q40 264 66 262Q88 262 98 280Q66 272 26 288Z', plain('soil'))
    .group('transform="rotate(13 78 210)"', () =>
      land
        .line('M78 262V112', plain('wood'), 8)
        .line('M81 262V112', shade('wood'), 2.4)
        .line('M64 108H92', plain('wood'), 8)
        .area('M58 214H98V250Q96 276 78 286Q60 276 58 250Z', half('steel'))
        .area('M78 214H98V250Q96 276 78 286Z', shade('steel'))
        .line('M78 218V262', light('steel'), 2),
    )
    .area('M34 292Q56 270 104 292V300H34Z', plain('soil'));
}

/** A corda enrolada no cais. */
function rope(kit: SceneKit): void {
  const { land } = kit;
  dusk(kit, 66);
  land
    .rect(0, 170, 240, 130, kit.url('w'))
    .line('M20 186h40M150 190h60M40 204h60M170 214h40', 'p-orb tw', 2, 0.5);
  for (let i = 0; i < 5; i++) {
    land.rect(0, 224 + i * 17, 240, 15, i % 2 ? plain('wood') : half('wood'));
  }
  land
    .rect(0, 220, 240, 5, light('wood'))
    .rect(164, 118, 30, 150, plain('wood'))
    .rect(182, 118, 12, 150, shade('wood'))
    .oval(179, 118, 15, 5, light('log'));
  for (let i = 0; i < 4; i++) {
    land.line(d`M162 ${146 + i * 9}q17 7 34 0`, i % 2 ? plain('straw') : half('straw'), 8);
  }
  land.line('M164 176Q130 200 120 238', plain('straw'), 7);
  for (let i = 0; i < 5; i++) {
    land
      .oval(88, 274 - i * 9, 56 - i * 3, 16 - i, shade('straw'))
      .oval(88, 271 - i * 9, 55 - i * 3, 14.5 - i, i % 2 ? plain('straw') : light('straw'));
  }
  land.oval(88, 233, 24, 7, shade('dark'));
  for (let i = 0; i < 22; i++) {
    const a = i * 0.285;
    land.line(
      d`M${88 + 26 * Math.cos(a)} ${235 + 8 * Math.sin(a)}l${7 * Math.cos(a + 0.5)} ${3 * Math.sin(a + 0.5)}`,
      shade('straw'),
      1.4,
      0.8,
    );
  }
}

/** O pregão no poste da estrada, com a corneta do pregoeiro. */
function notice(kit: SceneKit): void {
  const { land } = kit;
  dusk(kit, 66);
  land
    .rect(0, 178, 240, 122, plain('near'))
    .area('M100 300Q108 230 128 178H142Q150 240 190 300Z', plain('road'));
  for (const [x, y, s] of [[18, 182, 1.4], [220, 184, 1.7], [44, 180, 1.1]] as const) {
    conifer(kit, x, y, s, 1);
  } // prettier-ignore
  land
    .rect(106, 74, 22, 226, plain('wood'))
    .rect(119, 74, 9, 226, shade('wood'))
    .area('M102 74L117 60L132 74Z', light('wood'))
    .area('M58 100Q116 88 178 100V214Q170 206 160 214T138 214T116 214T94 214T72 214Q64 208 58 214Z', plain('cloth'))
    .area('M150 97L178 100V214Q170 206 160 214Q158 160 150 97Z', half('cloth'))
    .area('M54 94Q116 82 182 94V106Q116 94 54 106Z', light('cloth'))
    .line('M54 106Q116 94 182 106', shade('soil'), 1.6)
    .line('M76 128H160M76 142H164M76 156H150M76 170H160', shade('ink'), 3, 0.75)
    .disc(152, 190, 12, plain('warpaint'))
    .disc(150, 188, 7, light('warpaint'))
    .disc(117, 101, 3.4, shade('ink'))
    .group('transform="translate(64 262) rotate(-16)"', () =>
      land
        .area('M-40 4Q0 10 34 -6L56 -24Q66 -4 58 18L34 8Q0 22 -40 10Z', plain('gold'))
        .area('M-40 7Q0 14 34 1L58 -2Q62 8 58 18L34 8Q0 22 -40 10Z', shade('gold'))
        .oval(58, -3, 6, 21, shade('ink'))
        .line('M-10 7Q0 30 20 12', plain('warpaint'), 3.4),
    ); // prettier-ignore
}

const DRAWN = { table, works: spade, promise: rope, theft: notice };

export function drawOrder(name: OrderPicture): Picture {
  const hour = name === 'table' ? 'night' : 'dusk';
  const id = `bell-${name}`;
  const kit = new SceneKit(id, hour, 'autumn');
  DRAWN[name](kit);
  return {
    look: `pan-autumn pan-${hour}`,
    body: gradients(`scene-${id}`) + kit.land.toString(),
  };
}
