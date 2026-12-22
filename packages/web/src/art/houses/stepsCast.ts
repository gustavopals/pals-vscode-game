import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** O Barão Fradique nas pinturas: a coroa, o cabelo comprido e o arminho com remendo. */
export function fradique(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const side = look.look ?? 0;
  figure(kit, x, y, s, { robe: 'purple', head: 'long', hair: 'steel', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    land
      .area('M-14 -64Q0 -54 14 -64Q22 -56 21 -46Q0 -34 -21 -46Q-22 -56 -14 -64Z', light('cloth'))
      .area('M4 -58Q10 -60 14 -64Q22 -56 21 -46Q14 -41 5 -40Z', half('cloth'))
      .line('M-14 -52v3M-6 -48v3M3 -47v3M11 -50v3M-9 -56v2M8 -56v2', shade('ink'), 1.8)
      .area('M-20 -54l6 -3l3 5l-6 3Z', plain('green'))
      .area(d`M${side * 3 - 8} -76Q${side * 3 - 3} -79 ${side * 3} -76Q${side * 3 + 3} -79 ${side * 3 + 8} -76L${side * 3 + 11} -79Q${side * 3 + 6} -71 ${side * 3} -74Q${side * 3 - 6} -71 ${side * 3 - 11} -79Z`, light('steel'))
      .area(d`M${side * 3 - 2.4} -70h4.8l-2.4 9Z`, light('steel'));
    crown(kit, 1, -92, 0.62);
  });
} // prettier-ignore

/** A coroa de barão, com a base em (x, y). */
export function crown(kit: SceneKit, x: number, y: number, s: number, side: 1 | -1 = 1, turn = 0): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M-20 0L-23 -18L-12 -9L-7 -22L0 -10L7 -22L12 -9L23 -18L20 0Q0 5 -20 0Z', light('steel'))
      .area('M2 -11L7 -22L12 -9L23 -18L20 0Q12 3 2 3Z', half('steel'))
      .disc(-23, -19, 2.6, light('snow')).disc(-7, -23, 2.6, light('snow')).disc(7, -23, 2.6, light('snow')).disc(23, -19, 2.6, light('snow'))
      .area('M-20 -5Q0 1 20 -5L20 1Q0 7 -20 1Z', plain('steel'))
      .disc(-10, -1, 2, plain('purple')).disc(0, 0.5, 2, plain('red')).disc(10, -1, 2, plain('purple')), side, turn);
} // prettier-ignore

/** Baltasar, de casaca e luvas, quando ainda era só o mordomo e depois. */
export function baltasar(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  const hands = look.hands ?? ([[-17, -26], [17, -26]] as const);
  figure(kit, x, y, s, { robe: 'ink', head: 'short', hair: 'steel', skin: 'wood', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (!look.back) {
      land
        .area('M-6 -65H6L3 -40L0 -36L-3 -40Z', light('cloth'))
        .area('M-6 -64L0 -60L6 -64V-56L0 -59L-6 -56Z', plain('purple'))
        .disc(0, -50, 1.2, plain('gold')).disc(0, -44, 1.2, plain('gold'));
    }
    for (const [hx, hy] of hands) land.disc(hx, hy, 4.6, light('snow'));
  });
} // prettier-ignore

/** A escadaria, com a casa miúda no alto: sobe da esquerda para a direita e volta. */
export function staircase(kit: SceneKit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () => {
    const { land } = kit;
    land.area('M-70 0Q-54 -70 -14 -104Q8 -118 30 -102Q62 -66 74 0Z', plain('mid', 1)).area('M10 -112Q24 -110 30 -102Q62 -66 74 0H30Q34 -70 10 -112Z', half('mid', 1));
    const flights = [[-44, 0, 44, -30], [44, -32, -28, -56], [-28, -58, 26, -78], [26, -80, 4, -96]] as const;
    for (const [x1, y1, x2, y2] of flights) {
      const steps = Math.round(Math.abs(x2 - x1) / 6);
      for (let i = 0; i < steps; i++) {
        const [px, py] = [x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps];
        const w = Math.abs(x2 - x1) / steps + 1.5;
        land.rect(x2 > x1 ? px : px - w, py - 3, w, 6, light('stone')).rect(x2 > x1 ? px : px - w, py, w, 3, shade('stone'));
      }
    }
    land
      .rect(-10, -122, 30, 24, plain('plaster')).rect(8, -122, 12, 24, half('plaster'))
      .area('M-14 -121L5 -138L24 -121Z', plain('purple')).area('M5 -138L24 -121H9Z', half('purple'))
      .rect(-1, -110, 7, 12, shade('dark')).rect(-7, -116, 4, 5, shade('pane')).rect(11, -116, 4, 5, shade('pane'))
      .line('M5 -138V-150', shade('dark'), 1.6).area('M5 -150L18 -146L5 -141Z', plain('red'));
  });
} // prettier-ignore

/** Uma cebola, com a rama. */
export function onion(kit: SceneKit, x: number, y: number, s = 1): void {
  at(kit, x, y, s, () =>
    kit.land
      .area('M0 -14Q-10 -10 -10 -4Q-9 2 0 2Q9 2 10 -4Q10 -10 0 -14Z', plain('straw'))
      .area('M0 -14Q10 -10 10 -4Q9 2 2 2Q8 -6 0 -14Z', half('straw'))
      .line('M0 -13Q-5 -6 -3 1M0 -13Q4 -6 3 1', shade('straw'), 1)
      .line('M0 -13q-1 -4 -3 -6M0 -13q1 -4 3 -5', plain('green'), 1.8));
} // prettier-ignore
