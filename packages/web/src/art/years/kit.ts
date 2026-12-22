import '../panorama/panorama.css';

import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { SceneKit } from '../scenes/kit';
import type { Scene } from '../scenes/draw';
import type { YearArt } from './types';

/** Uma peça escrita em volta do pé dela (0,0), posta em outro lugar e em outro tamanho. */
export function at(
  kit: Kit,
  x: number,
  y: number,
  s: number,
  draw: () => void,
  side: 1 | -1 = 1,
  turn = 0,
): void {
  const spin = turn === 0 ? '' : ` rotate(${turn})`;
  kit.land.group(`transform="translate(${x} ${y})${spin} scale(${s * side} ${s})"`, draw);
}

/** O medalhão: a borda de moeda, com as contas, e o miolo do ano recortado em círculo. */
export function drawMedal(draw: YearArt['medal']): Scene {
  const kit = new SceneKit('year', 'day', 'summer');
  const { land } = kit;
  land
    .disc(60, 62, 57, shade('ink'), 0.35)
    .disc(60, 60, 57, shade('gold'))
    .disc(60, 60, 55, plain('gold'))
    .area('M60 5A55 55 0 0 0 5 60H12A48 48 0 0 1 60 12Z', light('gold'))
    .area('M60 115A55 55 0 0 0 115 60H108A48 48 0 0 1 60 108Z', half('gold'));
  for (let i = 0; i < 28; i++) {
    const turn = (i * Math.PI) / 14;
    land.disc(60 + 51.2 * Math.cos(turn), 60 + 51.2 * Math.sin(turn), 1.5, shade('gold'));
  }
  land.disc(60, 60, 47.6, shade('dark'));
  land.group('clip-path="url(#scene-c)"', () => draw(kit));
  land.line(d`M${60 - 46} 60a46 46 0 0 1 92 0`, shade('ink'), 2.4, 0.28);
  return {
    look: 'pan-summer pan-day',
    body: `<defs><clipPath id="scene-c"><circle cx="60" cy="60" r="46"/></clipPath></defs>${land.toString()}`,
  };
}
