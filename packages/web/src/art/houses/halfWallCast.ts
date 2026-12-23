import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** O elmo do Sargento Hermógenes, com a mossa, e a aba em (0,0). */
export function helmet(kit: SceneKit, x: number, y: number, s: number, turn = 0): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M-14 0Q-15 -20 0 -21Q15 -20 14 0Z', plain('steel')).area('M3 -21Q15 -20 14 0H5Z', half('steel'))
      .area('M-9 -15Q-4 -13 -3 -8Q-8 -8 -11 -11Z', shade('steel'))
      .area('M-22 2Q0 -8 22 2Q22 5 18 5Q0 -2 -18 5Q-22 5 -22 2Z', light('steel')).area('M4 -4Q14 -3 22 2Q22 5 18 5Q12 2 5 1Z', half('steel')), 1, turn);
} // prettier-ignore

/** O Sargento Hermógenes nas pinturas: o elmo, o bigode e a túnica com meia torre. */
export function hermogenes(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'red', head: 'bald', hair: 'steel', beard: true, skin: 'log', ...look, mouth: undefined });
  const side = (look.look ?? 0) * 3.6;
  at(kit, x, y, s, () =>
    kit.land
      .area(`M${side - 1} -76Q${side - 8} -80 ${side - 14} -73Q${side - 7} -68 ${side} -73Q${side + 7} -68 ${side + 14} -73Q${side + 8} -80 ${side + 1} -76Z`, light('steel'))
      .area('M-8 -42V-52H-5V-49H-2V-52H1V-42Z', plain('gold')).line('M4 -42h3M6 -52v3', plain('gold'), 1.4)
      .line('M-17 -36Q0 -31 17 -36', shade('dark'), 4).rect(-3, -37, 6, 6, plain('gold')));
  helmet(kit, x, y - 86 * s, s * 0.92, (look.look ?? 0) * 4);
} // prettier-ignore

/** Rosaura, de lenço amarelo e avental. */
export function rosaura(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'red', head: 'short', hair: 'red', apron: true, skin: 'log', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    land
      .line('M12 -78Q18 -66 15 -52', plain('red'), 5.6)
      .area('M-14 -83Q-15 -99 0 -99Q15 -99 14 -83Q0 -93 -14 -83Z', plain('gold')).area('M3 -99Q15 -99 14 -83Q9 -87 4 -88Z', half('gold'))
      .area('M0 -97Q-11 -108 -13 -101Q-12 -95 0 -96ZM0 -97Q11 -108 13 -101Q12 -95 0 -96Z', light('gold'));
    if (!look.back) land.line('M-7 -52v6M7 -52v6', half('wood'), 2.6);
  });
} // prettier-ignore

/** Um nabo, com a rama. */
export function turnip(kit: SceneKit, x: number, y: number, s: number, turn = 0): void {
  at(kit, x, y, s, () =>
    kit.land
      .line('M-1 -9Q-8 -18 -12 -19M0 -9Q0 -20 -2 -23M1 -9Q7 -18 10 -19', plain('green'), 3.6)
      .area('M0 -10Q-13 -9 -12 1Q-10 9 0 17Q10 9 12 1Q13 -9 0 -10Z', light('cloth'))
      .area('M0 -10Q-13 -9 -12 1Q0 -3 12 1Q13 -9 0 -10Z', plain('purple')), 1, turn);
} // prettier-ignore
