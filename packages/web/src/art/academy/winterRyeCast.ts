import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Os grãos de uma espiga de centeio, com o pé em (x, y) e umas oito vezes `s` de altura. */
export const grains = (x: number, y: number, s: number): string => {
  let path = '';
  for (let i = 0; i < 5; i++) {
    const foot = y - i * 1.5 * s;
    for (const side of [-1, 1]) path += d`M${x} ${foot}q${side * 1.7 * s} ${-0.5 * s} ${side * 1.3 * s} ${-2.6 * s}q${-side * 1.3 * s} ${0.8 * s} ${-side * 1.3 * s} ${2.6 * s}Z`;
  }
  return path + d`M${x} ${y - 6.6 * s}q${-1.1 * s} ${-1.4 * s} 0 ${-2.8 * s}q${1.1 * s} ${1.4 * s} 0 ${2.8 * s}Z`;
}; // prettier-ignore

/** As praganas, finas, por cima dos grãos. */
export const awns = (x: number, y: number, s: number): string => {
  let path = '';
  for (let i = 1; i < 5; i++) path += d`M${x - 1.2 * s} ${y - (i * 1.5 + 1.6) * s}l${-1.5 * s} ${-3 * s}M${x + 1.2 * s} ${y - (i * 1.5 + 1.6) * s}l${1.5 * s} ${-3 * s}`;
  return path + d`M${x} ${y - 9 * s}v${-3 * s}`;
}; // prettier-ignore

/** Simeão, de chapéu de palha e barba até o peito: olha para o chão, que é com quem conversa. */
export function simeao(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'pine', head: 'bald', hair: 'cloth', beard: true, eyes: 'closed', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    const side = (look.look ?? 0) * 3.6;
    land
      .line('M-12 -58L-9 -36M12 -58L9 -36', half('wood'), 4)
      .area(d`M${side - 9} -74Q${side - 9} -50 ${side} -44Q${side + 9} -50 ${side + 9} -74Q${side} -68 ${side - 9} -74Z`, light('cloth'))
      .line(d`M${side - 3} -64q-1 8 2 14M${side + 4} -64q0 7 -2 12`, half('cloth'), 1.3)
      .oval(1, -88, 27, 5.4, half('straw')).oval(0, -89.4, 26, 4.4, plain('straw'))
      .area('M-12 -90Q-13 -104 -4 -104Q1 -101 6 -104Q15 -103 13 -90Q0 -86 -12 -90Z', light('straw')).area('M4 -103Q15 -106 13 -90Q9 -88 4 -87.600Q9 -96 4 -103Z', half('straw'))
      .line('M-12 -92Q0 -88 13 -92', shade('green'), 3)
      .line('M10 -92L19 -103', plain('green'), 1.4).area(grains(20, -102, 1.3), light('gold'));
  });
} // prettier-ignore
