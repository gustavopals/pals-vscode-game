import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Eufrásia, de touca e avental, com o olho fechado de quem está temperando. */
export function eufrasia(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'barn', skin: 'log', head: 'short', hair: 'dark', apron: true, eyes: 'closed', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-14 -84Q-22 -92 -15 -99Q-13 -109 0 -107Q13 -109 15 -99Q22 -92 14 -84Q0 -90 -14 -84Z', light('cloth'))
      .area('M4 -107Q13 -108 15 -99Q22 -92 14 -84Q9 -87 5 -87.600Q12 -98 4 -107Z', half('cloth'))
      .line('M-14 -86Q0 -92 14 -86', plain('red'), 2.6)
      .disc(-7 + (look.look ?? 0) * 3, -75.500, 2.2, plain('red'), 0.5).disc(7 + (look.look ?? 0) * 3, -75.500, 2.2, plain('red'), 0.5);
  });
} // prettier-ignore

/** O panelão de três pés, com o fundo em (0,0) e 70 de altura; por dentro, a sopa. */
export function cauldron(kit: SceneKit, soup = 'straw'): void {
  kit.land
    .oval(0, 1, 48, 5, shade('ink'), 0.35)
    .line('M-28 -8L-34 2M28 -8L34 2', shade('ink'), 7)
    .area('M-40 -58Q-54 -30 -36 -10Q0 6 36 -10Q54 -30 40 -58Z', half('ink'))
    .area('M14 -58H40Q54 -30 36 -10Q22 -3 6 -2Q34 -24 14 -58Z', shade('ink'))
    .line('M-38 -46Q-44 -30 -34 -16', light('steel'), 3, 0.6)
    .oval(0, -58, 43, 10, plain('ink')).oval(0, -58, 43, 10, light('ink'), 0.5).oval(0, -57, 37, 7.4, plain(soup))
    .oval(-12, -58, 8, 2, light(soup)).oval(14, -56, 6, 1.6, light(soup))
    .disc(4, -59, 2.6, plain('green')).disc(-20, -56, 2.4, plain('fire')).disc(22, -59, 2.4, plain('fire'))
    .line('M-43 -52a7 8 0 1 0 -6 12M43 -52a7 8 0 1 1 6 12', half('steel'), 3.4);
} // prettier-ignore

/** Uma concha, com o cabo para cima e a cuia em (0,0). */
export function ladle(kit: SceneKit): void {
  kit.land.line('M8 -4L22 -58q1 -6 6 -5', half('wood'), 4).area('M-11 -6H11Q10 6 0 7Q-10 6 -11 -6Z', plain('log')).oval(0, -6, 11, 3, light('log'));
} // prettier-ignore
