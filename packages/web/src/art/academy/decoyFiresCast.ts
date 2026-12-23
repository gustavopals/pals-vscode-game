import { glowing, half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Anacleto, de meia capa, gola engomada e pena no chapéu: o elenco inteiro. */
export function anacleto(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const { land } = kit;
  const side = look.look ?? 0;
  at(kit, x, y, s, () => land.area('M-15 -62Q-34 -40 -33 -6Q-20 -10 -8 -4L10 -60Z', half('purple')).area('M-15 -62Q-34 -40 -33 -6L-27 -8Q-26 -40 -10 -60Z', plain('gold')));
  figure(kit, x, y, s, { robe: 'wine', head: 'short', hair: 'dark', ...look });
  at(kit, x, y, s, () => {
    land
      .area('M-14 -65Q-12 -58 -7 -61Q-4 -56 0 -60Q4 -56 7 -61Q12 -58 14 -65Q8 -70 0 -69Q-8 -70 -14 -65Z', light('cloth'))
      .line('M0 -56V-42M-4 -52h8M-4 -46h8', plain('gold'), 1.6)
      .area(`M${side * 3 - 8} -76q5 -3 8 0q3 -3 8 0q3 -1 3 -4q-2 8 -11 5q-9 3 -11 -5q0 3 3 4Z`, shade('ink'))
      .area(`M${side * 3 - 2} -71h4l-2 6Z`, shade('ink'))
      .oval(1, -90, 21, 4.6, half('purple')).area('M-12 -90Q-13 -103 2 -103Q15 -103 13 -90Q0 -86 -12 -90Z', plain('purple')).line('M-12 -92Q0 -88 13 -92', plain('gold'), 2.6)
      .area('M10 -95Q12 -118 34 -117Q30 -108 25 -107Q26 -101 14 -93Z', light('cloth')).line('M11 -94Q17 -109 30 -115', half('straw'), 1.4);
  });
} // prettier-ignore

/** Um espantalho de capacete, em posição de sentido, com o pé em (0,0) e 86 de altura. */
export function strawSoldier(kit: SceneKit, tint: string, rank = false): void {
  const { land } = kit;
  land
    .oval(2, 0, 14, 2.6, shade('ink'), 0.3)
    .line('M0 0V-70M-26 -50H26', half('wood'), 4.4)
    .line('M-24 -46l-5 9M-26 -47l-9 6M24 -46l5 9M26 -47l9 6M-7 -17l-4 10M0 -16v10M7 -17l4 10', light('straw'), 2.4)
    .area('M-24 -56H24L25 -44L12 -45L14 -16Q0 -11 -14 -16L-12 -45L-25 -44Z', plain(tint))
    .area('M3 -56H24L25 -44L12 -45L14 -16Q8 -13 2 -12.600Z', half(tint))
    .line('M-13 -29Q0 -25 13 -29', shade('dark'), 2.2)
    .disc(0, -66, 10.5, plain('straw')).area('M3 -76Q11 -73 10.500 -66Q10 -57 1 -55.500Q8 -64 3 -76Z', half('straw'))
    .line('M-6 -66l3 3M-3 -66l-3 3M3 -66l3 3M6 -66l-3 3M-5 -59.500q5 2.500 10 0', shade('dark'), 1.5)
    .area('M-13 -69Q-13 -85 0 -86Q13 -85 13 -69Q0 -73 -13 -69Z', half('steel')).area('M3 -86Q13 -84 13 -69Q8 -71 3 -71.500Z', shade('steel')).line('M-15 -69Q0 -74 15 -69', light('steel'), 2.4);
  if (rank) land.area('M0 -85Q-3 -102 9 -103Q18 -100 16 -88Q10 -94 5 -85Z', plain('warpaint')).line('M-21 -52l8 -3M-21 -48l8 -3', light('gold'), 2);
} // prettier-ignore

/** Uma fogueira vista de perto, com o pé em (x, y). */
export function bonfire(kit: SceneKit, x: number, y: number, s: number): void {
  kit.glow(x, y - 12 * s, 46 * s);
  at(kit, x, y, s, () =>
    kit.land
      .line('M-14 0L10 -7M14 0L-10 -7M-15 -2H15', shade('wood'), 5)
      .area('M-12 -4Q-17 -20 -4 -32Q-3 -23 3 -24Q2 -34 9 -40Q8 -28 14 -21Q17 -10 11 -4Z', glowing('fire'))
      .area('M-6 -4Q-9 -14 0 -21Q1 -15 5 -14Q9 -9 6 -4Z', glowing('lamp')));
} // prettier-ignore
