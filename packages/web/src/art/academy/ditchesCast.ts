import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Uma pá em pé, com a ponta em (0,0) e 100 de altura. */
export function spade(kit: SceneKit): void {
  kit.land
    .line('M0 -26V-94', plain('pine'), 5.4)
    .line('M1.6 -26V-94', half('pine'), 1.8)
    .line('M-9 -97H9', plain('pine'), 5.4)
    .area('M-12 -38H12V-16Q10 -4 0 2Q-10 -4 -12 -16Z', half('steel'))
    .area('M0 -38H12V-16Q10 -4 0 2Z', shade('steel'))
    .area('M-12 -15Q0 -20 12 -14Q9 -3 0 2Q-9 -3 -12 -15Z', plain('soil'))
    .line('M-8 -34V-20', light('steel'), 1.8);
}

/** Leocádia, de lenço, com barro até o cotovelo e as botas de quem cava. */
export function leocadia(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'pine', head: 'scarf', hair: 'red', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    land
      .area('M-13 -56H-7L-6 -40H6L7 -56H13L15 -6Q0 -1 -15 -6Z', half('dark'))
      .rect(-7, -36, 14, 9, plain('dark')).line('M-7 -36H7', light('dark'), 1.4)
      .disc(-10, -54, 1.6, plain('gold')).disc(10, -54, 1.6, plain('gold'))
      .area('M8 -92l9 -3l-3 7l5 4l-10 -1Z', plain('red'))
      .disc((look.look ?? 0) * 4.6 + 6, -75, 1.9, plain('soil'));
  });
} // prettier-ignore
