import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Jordão, novo e magro, de mochila cheia de rolos e cajado de andar. */
export function jordao(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const side = (look.look ?? 0) * 3.6;
  at(kit, x, y, s, () => {
    const { land } = kit;
    land
      .line('M-18 -60L-26 -98M-11 -60L-14 -104M-4 -60L-3 -100', light('cloth'), 6.4).disc(-26, -99, 3.2, half('cloth')).disc(-14, -105, 3.2, half('cloth'))
      .area('M-24 -62Q-27 -30 -20 -22H20Q26 -30 23 -62Z', half('thatch'));
  });
  figure(kit, x, y, s, { robe: 'blue', head: 'short', hair: 'fire', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-13 -80Q-17 -92 -10 -95Q-9 -101 -2 -98Q5 -103 9 -96Q17 -94 13 -78Q11 -88 4 -87Q-6 -86 -8 -90Q-12 -87 -13 -80Z', plain('fire')).area('M5 -98Q8 -99 9 -96Q17 -94 13 -78Q11 -88 5 -87Z', half('fire'))
      .disc(side - 7, -77, 0.9, half('fire')).disc(side - 5, -75.500, 0.8, half('fire')).disc(side + 7, -77, 0.9, half('fire')).disc(side + 5, -75.500, 0.8, half('fire'))
      .line('M-12 -60L-9 -36M12 -60L9 -36', half('wood'), 3.6)
      .area('M-13 -62Q0 -50 13 -62L14 -56Q0 -44 -14 -56Z', plain('gold')).area('M2 -55Q9 -57 13 -62L14 -56Q8 -50 2 -49.600Z', half('gold'))
      .line('M11 -84L22 -96', light('cloth'), 2.4);
  });
} // prettier-ignore

/** O que um mapa dele traz, em volta de (0,0) e de uns 90 por 60: serra, rio, caminho e a mosca. */
export function charted(kit: SceneKit): void {
  kit.land
    .line('M-40 -8L-31 -22L-24 -12L-16 -26L-6 -8M-26 -15l3 -4', half('wood'), 2.2)
    .line('M44 -24Q22 -22 24 -8T8 8T10 28', plain('blue'), 3.4)
    .line('M-38 20Q-22 6 -10 14T14 -2T34 6', plain('red'), 2.4)
    .line('M31 2l8 8M39 2l-8 8', plain('red'), 3)
    .area('M-34 6l4 -8l4 8ZM-28 12l4 -8l4 8ZM22 22l4 -8l4 8ZM31 25l4 -8l4 8Z', half('green'))
    .oval(-14, 23, 2.6, 1.8, shade('ink')).line('M-16 21l-3 -3M-13 21l2 -3', shade('ink'), 1);
} // prettier-ignore
