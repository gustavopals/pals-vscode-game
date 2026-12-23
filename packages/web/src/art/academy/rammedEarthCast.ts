import { half, light, plain } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** O soquete de bater a taipa, com a base em (0,0) e 92 de altura. */
export function tamper(kit: SceneKit): void {
  kit.land
    .line('M0 -20V-92', plain('pine'), 5).line('M1.500 -20V-92', half('pine'), 1.8).line('M-8 -84H8', plain('pine'), 5)
    .area('M-11 -24H11L13 0H-13Z', plain('wood')).area('M3 -24H11L13 0H4Z', half('wood')).rect(-13, -5, 26, 5, plain('soil'));
} // prettier-ignore

/** Veridiana, de cabelo solto em roda, braços de fora e barro até o cotovelo. */
export function veridiana(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const side = look.look ?? 0;
  at(kit, x, y, s, () => {
    const { land } = kit;
    for (const [dx, dy, r] of [[0, -92, 15], [-13, -86, 11], [13, -86, 11], [-15, -76, 9], [15, -76, 9]] as const) land.disc(dx, dy, r, half('ink'));
  });
  figure(kit, x, y, s, { robe: 'straw', skin: 'soil', head: 'short', hair: 'ink', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-14 -58Q-8 -66 -5 -66L-3 -58H3L5 -66Q8 -66 14 -58L10 -52H-10Z', plain('soil')).area('M-10 -54Q0 -46 10 -54L11 -48H-11Z', plain('straw'))
      .line('M-13 -88Q0 -95 13 -88', plain('fire'), 4.4)
      .area('M-12 -34H12L15 -5Q0 0 -15 -5Z', half('barn')).line('M-14 -34H14', plain('red'), 3.4)
      .area(`M${side * 3.6 + 4} -77l5 -1l0 3l-4 1Z`, light('barn')).oval(-6, -14, 4, 5, light('barn')).oval(5, -22, 3, 4, light('barn'));
    for (const [hx, hy] of look.hands ?? []) land.disc(hx, hy, 4.8, plain('barn'));
  });
} // prettier-ignore
