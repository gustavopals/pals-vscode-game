import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Uma chave deitada, com o anel em (0,0) e 30 de comprimento. */
export const KEY = 'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M6 0H27M20 0V7M26 0V8';

/** Custódia, de véu preto, com o molho de chaves na cintura. */
export function custodia(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'purple', skin: 'wood', head: 'scarf', hair: 'ink', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-14 -78Q-24 -60 -19 -34Q-14 -50 -9 -62ZM14 -78Q24 -60 19 -34Q14 -50 9 -62Z', half('ink'))
      .area('M-9 -63Q0 -56 9 -63L5 -50Q0 -46 -5 -50Z', light('cloth')).disc(0, -55, 2, plain('gold'))
      .line('M9 -34v6', plain('gold'), 1.6).line('M4 -26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M7 -21L4 -10M10 -21V-8M13 -22L17 -11', light('gold'), 1.8);
  });
} // prettier-ignore

/** Um queijo inteiro, com uma fatia a menos. */
export function cheese(kit: SceneKit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M-24 -8V6Q0 16 24 6V-8Z', half('straw'))
      .oval(0, -8, 24, 8, light('gold'))
      .area('M0 -8L24 -8Q23 -2 10 -0.500Z', half('gold')).area('M0 -8L10 -0.500V13L0 5Z', light('straw'))
      .disc(4, 2, 1.8, shade('straw')).disc(-14, 4, 2.2, shade('straw')).disc(-8, -9, 2, half('gold')));
} // prettier-ignore
