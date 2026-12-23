import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Damiana, larga, de xale florido e argolas: ocupa o lugar de três e traz doze. */
export function damiana(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const { land } = kit;
  at(kit, x, y, s, () =>
    land.area('M-31 -2Q-36 -36 -20 -60Q-10 -68 0 -68Q10 -68 20 -60Q36 -36 31 -2Q0 5 -31 -2Z', plain('green')).area('M8 -67Q15 -65 20 -60Q36 -36 31 -2Q20 2 10 2Q22 -34 8 -67Z', half('green')));
  figure(kit, x, y, s, { robe: 'green', skin: 'wood', head: 'bun', hair: 'ink', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    if (look.back) return;
    const side = (look.look ?? 0) * 1.5;
    land
      .area('M-22 -58Q-12 -67 -7 -66Q0 -58 7 -66Q12 -67 22 -58Q27 -46 26 -38Q12 -44 2 -26Q-10 -44 -26 -38Q-27 -46 -22 -58Z', plain('rosy')).area('M7 -66Q12 -67 22 -58Q27 -46 26 -38Q12 -44 2 -26Q2 -50 7 -66Z', half('rosy'))
      .line('M-26 -38l-2 6M-20 -40l-1 7M-14 -39l0 7M-8 -35l1 7M-3 -30l1 7M26 -38l2 6M20 -40l1 7M14 -39l0 7M9 -35l-1 7', light('rosy'), 1.6)
      .disc(-16, -51, 2.6, plain('red')).disc(-6, -48, 2.4, light('gold')).disc(8, -47, 2.4, plain('red')).disc(17, -51, 2.6, light('gold'))
      .line('M-6 -98Q0 -93 6 -98', plain('red'), 3)
      .line(`M${side - 12} -76a3.6 3.6 0 1 0 .1 0M${side + 12} -76a3.6 3.6 0 1 0 .1 0`, light('gold'), 1.7);
  });
} // prettier-ignore

/** Um porco de perfil, com o focinho para a direita, o pé em (0,0) e 62 de comprimento. */
export function pig(kit: SceneKit): void {
  kit.land
    .oval(0, 1, 34, 4, shade('ink'), 0.3)
    .line('M-18 -10V0M-9 -8V0M13 -8V0M21 -10V0', half('rosy'), 7).line('M-18 -2V0M-9 -2V0M13 -2V0M21 -2V0', shade('dark'), 6)
    .area('M-30 -20Q-30 -40 -4 -40Q14 -41 22 -36L24 -44L31 -36Q38 -31 39 -26L44 -27V-16L38 -16Q32 -8 14 -7H-14Q-30 -8 -30 -20Z', plain('rosy'))
    .area('M-30 -20Q-26 -13 0 -14Q24 -14 38 -16Q32 -8 14 -7H-14Q-30 -8 -30 -20Z', half('rosy'))
    .area('M22 -37L16 -47L31 -37Q28 -31 22 -37Z', half('rosy')).disc(33, -28, 1.7, shade('ink')).line('M42 -24v4', shade('rosy'), 2)
    .line('M-30 -26q-8 0 -6 -6q4 -3 4 3q-1 5 -8 3', plain('rosy'), 2.6);
} // prettier-ignore
