import { half, type Kit, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** O Capitão Ildefonso, de morrião, peitoral e bigode com patente própria. */
export function ildefonso(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const { land } = kit;
  const side = (look.look ?? 0) * 3.6;
  at(kit, x, y, s, () => land.area('M-25 -4Q-28 -36 -18 -60Q-8 -68 0 -68Q8 -68 18 -60Q28 -36 25 -4Q0 3 -25 -4Z', plain('red')));
  figure(kit, x, y, s, { robe: 'red', head: 'short', hair: 'steel', ...look });
  at(kit, x, y, s, () => {
    if (look.back) return;
    land
      .area('M-16 -59Q-8 -66 0 -61Q8 -66 16 -59Q20 -44 13 -34Q0 -26 -13 -34Q-20 -44 -16 -59Z', plain('steel')).area('M3 -62Q9 -65 16 -59Q20 -44 13 -34Q8 -30 3 -29.600Z', half('steel')).line('M-11 -54Q-13 -46 -9 -38', light('steel'), 2)
      .line('M-15 -60L14 -30', plain('gold'), 4.4)
      .area(`M${side} -75Q${side - 6} -79 ${side - 12} -74Q${side - 17} -71 ${side - 16} -78Q${side - 20} -68 ${side - 11} -68Q${side - 4} -67 ${side} -72Q${side + 4} -67 ${side + 11} -68Q${side + 20} -68 ${side + 16} -78Q${side + 17} -71 ${side + 12} -74Q${side + 6} -79 ${side} -75Z`, light('steel'))
      .area('M-13 -87Q-13 -107 1 -108Q15 -107 14 -87Q0 -91 -13 -87Z', plain('steel')).area('M4 -107.500Q15 -106 14 -87Q9 -89 4 -89.600Z', half('steel')).area('M-2 -107Q1 -113 4 -107L3 -90Q1 -91 -1 -90Z', plain('gold'))
      .area('M-21 -89Q-10 -87 1 -90Q12 -87 22 -89Q15 -82 1 -85Q-13 -82 -21 -89Z', half('steel'))
      .area('M10 -96Q14 -122 32 -118Q28 -112 30 -106Q22 -108 14 -92Z', plain('red')).line('M12 -95Q18 -110 29 -115', light('red'), 1.4);
  });
} // prettier-ignore

/** Uma barraca listrada, com o pé em (0,0), 60 de largura e 46 de altura. */
export function tent(kit: Kit, stripe = 'fire'): void {
  kit.land
    .poly([[-30, 0], [0, -46], [30, 0]], light('cloth'))
    .poly([[-30, 0], [0, -46], [-15, 0]], plain(stripe)).poly([[4, 0], [0, -46], [17, 0]], half(stripe)).poly([[17, 0], [0, -46], [30, 0]], half('cloth'))
    .poly([[-9, 0], [0, -30], [7, 0]], shade('ink'))
    .line('M0 -46V-54', shade('dark'), 2);
} // prettier-ignore

/** O tambor da Companhia, visto de frente, com o fundo em (0,0) e 60 de altura. */
export function drum(kit: SceneKit): void {
  kit.land
    .oval(0, 1, 42, 7, shade('ink'), 0.35)
    .area('M-38 -50V-6Q0 12 38 -6V-50Z', plain('red')).area('M12 -46H38V-6Q26 1 12 2.500Z', half('red'))
    .area('M-12 -30H12V-12Q10 -4 0 0Q-10 -4 -12 -12Z', plain('gold')).area('M0 -30H12V-12Q10 -4 0 0Z', half('gold')).line('M-6 -24L6 -10M6 -24L-6 -10', shade('red'), 2.6)
    .line('M-38 -46L-26 -1L-13 -41L0 4L13 -41L26 -1L38 -46', light('cloth'), 2)
    .line('M-38 -8Q0 11 38 -8', plain('gold'), 5.4).oval(0, -50, 38, 11, plain('gold')).oval(0, -51.500, 34, 8.6, light('cloth')).oval(3, -50.500, 24, 5, plain('cloth'));
} // prettier-ignore

/** A cadeira de dobrar, aberta, com o assento em −26. */
export function campChair(kit: Kit): void {
  kit.land
    .line('M-17 0L15 -28M17 0L-15 -28', half('wood'), 4.6).line('M-15 -28V-58M15 -28V-58', plain('wood'), 4.6)
    .area('M-18 -31Q0 -22 18 -31V-25Q0 -16 -18 -25Z', plain('red')).area('M-17 -58H17V-44Q0 -40 -17 -44Z', plain('red')).area('M2 -58H17V-44Q9 -42 2 -41.600Z', half('red'))
    .disc(-15, -60, 3, light('gold')).disc(15, -60, 3, plain('gold'));
} // prettier-ignore
