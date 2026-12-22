import { glowing, half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { at } from '../years/kit';

/** O que serve a mais de uma pintura e não é de casa nenhuma: rio, lousa, cadeira, papel, varal. */

/** O rio que corta a folha, de `top` até embaixo ou até `bottom`. */
export function river(kit: SceneKit, top: number, bottom = 306): void {
  const { land } = kit;
  land
    .area(d`M0 ${top}Q60 ${top - 8} 120 ${top - 1}T240 ${top - 4}V${bottom}Q170 ${bottom - 6} 110 ${bottom}T0 ${bottom - 2}Z`, kit.url('w'))
    .line(d`M0 ${top}Q60 ${top - 8} 120 ${top - 1}T240 ${top - 4}`, shade('verge'), 3);
  for (let i = 0; i * 13 < bottom - top - 16; i++) {
    const [x, y] = [(i * 71) % 200, top + 12 + i * 13];
    land.line(d`M${x} ${y}h${22 + ((i * 7) % 20)}M${(x + 118) % 210} ${y + 5}h${16 + ((i * 11) % 22)}`, 'p-glint tw', 2, 0.7);
  }
} // prettier-ignore

/** Uma lousa de `w` por `h` em volta de (0,0), com o traço a giz. */
export function board(kit: SceneKit, w: number, h: number, chalk: string, width = 2.4): void {
  kit.land
    .rect(-w / 2, -h / 2, w, h, plain('log'))
    .rect(-w / 2, h / 2 - 3, w, 3, half('log'))
    .rect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, shade('pane'))
    .line(chalk, light('snow'), width);
}

/** Uma cadeira de frente, com o assento em −34 e o espaldar até −86. */
export function chair(kit: SceneKit, pigment = 'wood'): void {
  kit.land
    .oval(0, 0, 25, 4, shade('ink'), 0.3)
    .rect(-20, -86, 6, 86, plain(pigment))
    .rect(14, -86, 6, 86, half(pigment))
    .rect(-15, -80, 30, 8, plain(pigment))
    .rect(-15, -64, 30, 6, half(pigment))
    .rect(-22, -38, 44, 8, light(pigment))
    .rect(-22, -32, 44, 4, half(pigment))
    .disc(-17, -88, 4, light(pigment))
    .disc(17, -88, 4, plain(pigment));
} // prettier-ignore

/** Uma folha escrita, com `rows` linhas. */
export function sheet(kit: SceneKit, w: number, h: number, rows: number): void {
  let lines = '';
  for (let i = 0; i < rows; i++) {
    const y = -h / 2 + ((i + 1) * h) / (rows + 1);
    lines += d`M${-w / 2 + 4} ${y}h${(w - 8) * (i % 3 === 2 ? 0.6 : 1)}`;
  }
  kit.land.rect(-w / 2, -h / 2, w, h, light('cloth')).rect(w / 2 - 3, -h / 2, 3, h, half('cloth')).line(lines, shade('dark'), 1.4, 0.8);
} // prettier-ignore

/** Uma tigela com sopa, de 26 de largura. */
export function bowl(kit: SceneKit, x: number, y: number, s = 1): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M-14 -10H14Q13 0 5 2H-5Q-13 0 -14 -10Z', plain('log'))
      .area('M2 -10H14Q13 0 5 2H0Z', half('log'))
      .oval(0, -10, 14, 3.6, light('log'))
      .oval(0, -9.6, 11, 2.4, plain('straw')),
  );
}

/** Uma vela acesa, com o clarão. */
export function candle(kit: SceneKit, x: number, y: number, r = 34): void {
  kit.glow(x, y - 20, r);
  kit.land
    .rect(x - 3, y - 14, 6, 14, light('cloth'))
    .oval(x, y, 8, 2.6, plain('steel'))
    .area(d`M${x} ${y - 28}q5 7 0 13q-5 -6 0 -13Z`, glowing('lamp'));
}

/** Uma camisa pendurada pelos ombros em (0,0), de 34 de altura. */
export function shirt(kit: SceneKit, pigment = 'cloth'): void {
  kit.land
    .area('M-10 0H10L21 10L15 18L11 14V34H-11V14L-15 18L-21 10Z', light(pigment))
    .area('M3 0H10L21 10L15 18L11 14V34H3Z', half(pigment))
    .line('M-4 0Q0 5 4 0', shade(pigment), 1.6);
}

/** A corda do varal, com os pregadores de cada peça. */
export function washing(kit: SceneKit, x1: number, y1: number, x2: number, y2: number, pieces: readonly string[]): void {
  const { land } = kit;
  const sag = 10;
  land.line(d`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, light('cloth'), 1.8);
  pieces.forEach((pigment, i) => {
    const t = (i + 0.5) / pieces.length;
    const [x, y] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + 4 * sag * t * (1 - t)];
    at(kit, x, y, 0.8, () => shirt(kit, pigment));
    land.rect(x - 7, y - 4, 2.4, 7, plain('wood')).rect(x + 5, y - 4, 2.4, 7, plain('wood'));
  });
} // prettier-ignore

/** Uma muralha de pedra vista de frente, com ameias, da esquerda até `w`. */
export function rampart(kit: SceneKit, x: number, top: number, w: number, bottom: number): void {
  const { land } = kit;
  for (let i = 0; i * 26 < w - 10; i++) {
    land.rect(x + i * 26, top - 14, 16, 16, i % 2 ? half('stone') : plain('stone'));
  }
  land.rect(x, top, w, bottom - top, half('stone')).rect(x, top, w, 5, light('stone'));
  let joints = '';
  for (let y = top + 16, row = 0; y < bottom; y += 15, row++) {
    joints += d`M${x} ${y}h${w}`;
    for (let k = row % 2 ? 14 : 28; k < w; k += 28) {
      joints += d`M${x + k} ${y}v${Math.min(15, bottom - y)}`;
      if ((k + row * 9) % 5 === 0) land.rect(x + k + 1, y + 1, Math.min(26, w - k - 2), Math.min(13, bottom - y - 1), plain('stone'), 0.6);
    }
  }
  land.line(joints, shade('stone'), 1.2, 0.55);
} // prettier-ignore
