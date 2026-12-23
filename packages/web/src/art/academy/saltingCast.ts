import { half, light, plain, shade } from '../panorama/kit';
import type { Kit } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Um presunto pendurado pelo osso, com o nó em (0,0) e 62 de altura. */
export function ham(kit: Kit, salted = true, meat = 'rosy'): void {
  const { land } = kit;
  land
    .line('M0 -4V10', light('cloth'), 6).disc(-3, -5, 3.6, light('cloth')).disc(3, -5, 3.6, light('cloth'))
    .area('M-5 6Q0 3 5 6Q7 18 16 28Q24 44 13 56Q0 65 -13 56Q-24 44 -16 28Q-7 18 -5 6Z', plain('red'))
    .area('M2 4.500Q4 5 5 6Q7 18 16 28Q24 44 13 56Q8 60 1 61Q14 46 8 30Q3 18 2 4.500Z', half('red'))
    .area('M-17 40Q0 48 19 40Q20 50 13 56Q0 65 -13 56Q-19 50 -17 40Z', light('cloth')).area('M-13 45Q0 51 14 45Q14 52 9 55Q0 60 -9 55Q-14 52 -13 45Z', plain(meat)).disc(1, 52, 3, light('cloth'))
    .line('M-9 24Q-14 31 -14 37', light('red'), 2.4).line('M-6 14h12', half('straw'), 2);
  if (salted) land.disc(-6, 28, 1.2, light('snow')).disc(4, 24, 1.2, light('snow')).disc(9, 34, 1.200, light('snow')).disc(-1, 36, 1.2, light('snow'));
} // prettier-ignore

/** Tomásia, seca de carnes, com o pano dobrado na cabeça e dois coques de prata. */
export function tomasia(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'steel', head: 'short', hair: 'steel', mouth: 'flat', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) return;
    const side = (look.look ?? 0) * 3.6;
    land
      .disc(-14, -78, 5.4, half('steel')).disc(14, -78, 5.4, shade('steel'))
      .area('M-15 -90L-13 -99H14L16 -90Q0 -94 -15 -90Z', light('cloth')).area('M4 -99H14L16 -90Q10 -91.600 4 -92Z', half('cloth')).line('M-14 -91Q0 -95 15 -91', plain('blue'), 2)
      .area('M-10 -56L-7 -62Q0 -56 7 -62L10 -56L12 -38L16 -4Q0 1 -16 -4L-12 -38Z', half('thatch')).line('M-15 -38H15', shade('wood'), 2.6)
      .disc(-5, -20, 1.200, light('snow')).disc(4, -14, 1.200, light('snow')).disc(7, -26, 1.2, light('snow')).disc(-8, -10, 1.2, light('snow'))
      .area(`M${side + 6.4} -79q2 3 0 4.600q-2 -1.600 0 -4.600Z`, light('ice'));
  });
} // prettier-ignore
