import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Zulmira, de xale estrelado e trança branca, com o dedo no ar: espere, que agora vem. */
export function zulmira(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'slate', head: 'bun', hair: 'snow', mouth: 'open', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-13 -65Q0 -56 13 -65Q21 -58 21 -44L0 -26L-21 -44Q-21 -58 -13 -65Z', plain('blue'))
      .area('M4 -60Q10 -61 13 -65Q21 -58 21 -44L2 -28Q10 -44 4 -60Z', half('blue'))
      .line('M-21 -44L0 -26L21 -44', light('gold'), 1.8)
      .line('M-16 -40v6M-10 -35v6M-4 -30v6M4 -30v6M10 -35v6M16 -40v6', plain('gold'), 1.3)
      .disc(-11, -52, 1.3, light('gold')).disc(-3, -44, 1.3, light('gold')).disc(11, -52, 1.3, light('gold')).disc(4, -50, 1.1, light('gold'))
      .area('M-13 -84Q-19 -72 -16 -56Q-12 -50 -10 -56Q-9 -70 -12 -80Z', light('snow')).line('M-15 -74l5 3M-16 -67l6 3M-15 -60l5 3', shade('steel'), 1.3).rect(-16, -53, 6, 3, plain('red'));
  });
} // prettier-ignore

/** Um banquinho de três pés, de 26 de altura. */
export const stool = (kit: SceneKit) =>
  kit.land
    .line('M-10 -22L-15 0M10 -22L15 0M0 -22V-2', half('wood'), 4.4)
    .rect(-17, -28, 34, 7, plain('wood'))
    .rect(-17, -28, 34, 2.4, light('wood'));
