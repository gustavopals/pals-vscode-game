import { half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Dona Perpétua nas pinturas: o véu preto, o xale e a chave. */
export function perpetua(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'blue', head: 'scarf', hair: 'ink', mouth: 'flat', ...look });
  const lean = (look.look ?? 0) * 1;
  at(kit, x, y, s, () =>
    kit.land
      .area('M-13 -63Q0 -50 13 -63Q20 -52 19 -44Q0 -34 -19 -44Q-20 -52 -13 -63Z', half('ink'))
      .line('M-18 -45l3 5l3 -3l3 5l3 -3l3 4l3 -4l3 4l3 -4l3 3l3 -4l3 1', shade('ink'), 1.6)
      .area(`M${lean - 9} -86Q${lean} -95 ${lean + 9} -86Q${lean + 4} -89 ${lean} -88Q${lean - 4} -89 ${lean - 9} -86Z`, light('steel'))
      .line('M0 -48V-36M0 -39h4M0 -43h3', plain('gold'), 2)
      .disc(0, -50, 3, plain('gold')),
  );
} // prettier-ignore

/** O que sobrou da ponte: dois pilares e umas tábuas que acabam no ar. */
export function stub(kit: SceneKit, x: number, y: number, s: number, side: 1 | -1 = 1): void {
  at(kit, x, y, s, () =>
    kit.land
      .rect(4, -44, 8, 62, half('wood'))
      .rect(34, -44, 8, 66, shade('wood'))
      .line('M34 22h10M2 18h12', 'p-glint tw', 2.4)
      .area('M-60 -34H50L44 -29L54 -26L46 -22H-60Z', plain('wood'))
      .area('M-60 -26H52L46 -22H-60Z', shade('wood'))
      .line('M-34 -34V-24M-14 -34V-24M8 -34V-24M28 -34V-24', shade('wood'), 1.4)
      .rect(4, -62, 6, 28, plain('wood'))
      .rect(-36, -62, 6, 28, plain('wood'))
      .line('M-60 -56H7L16 -48', light('wood'), 4), side);
} // prettier-ignore

/** A tabela do pedágio, em desenho: um pé, uma roda, um casco, e as moedas de cada um. */
export function tariff(kit: SceneKit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () => {
    const { land } = kit;
    land
      .oval(0, 0, 14, 3, shade('ink'), 0.3)
      .rect(-3.5, -52, 7, 52, plain('wood'))
      .rect(-28, -104, 56, 58, plain('log'))
      .rect(-28, -50, 56, 4, half('log'))
      .rect(-24, -100, 48, 49, light('pine'));
    land
      .area('M-19 -94q5 -3 6 2l1 5q5 1 5 4h-12Z', shade('dark'))
      .disc(-13, -75, 5.5, shade('dark'))
      .disc(-13, -75, 3, light('pine'))
      .area('M-19 -56V-61Q-18 -67 -13 -67Q-8 -67 -7 -61V-56H-10V-60Q-13 -63 -16 -60V-56Z', shade('dark'));
    for (const [row, coins] of [1, 2, 3].entries()) {
      for (let i = 0; i < coins; i++) {
        land.disc(2 + i * 8, -88 + row * 13.5, 3.6, plain('gold')).disc(2 + i * 8, -88 + row * 13.5, 1.6, shade('gold'));
      }
    }
  });
} // prettier-ignore
