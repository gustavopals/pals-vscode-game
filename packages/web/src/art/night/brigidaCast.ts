import { glowing, half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Uma abelha miúda, virada para `side`. */
export const bee = (kit: SceneKit, x: number, y: number, s = 1, side: 1 | -1 = 1) =>
  at(
    kit,
    x,
    y,
    s,
    () =>
      kit.land
        .oval(-1, -3.4, 2.2, 3, light('cloth'), 0.85)
        .oval(2, -3.2, 1.8, 2.6, light('cloth'), 0.7)
        .oval(0, 0, 4.2, 2.6, glowing('lamp'))
        .line('M-1.200 -2.200v4.400M1.400 -2.200v4.400', shade('ink'), 1.2)
        .disc(4, -0.2, 1.7, shade('ink')),
    side,
  );

/** O cortiço de palha trançada, de 40 de altura. */
export function skep(kit: SceneKit): void {
  const { land } = kit;
  land
    .oval(0, 1, 25, 4, shade('ink'), 0.3)
    .rect(-24, -4, 48, 5, half('wood'))
    .area('M-20 -4Q-24 -40 0 -42Q24 -40 20 -4Z', plain('straw'))
    .area('M6 -41Q24 -38 20 -4H7Q15 -24 6 -41Z', half('straw'))
    .line('M-20.500 -12Q0 -7 20.500 -12M-20 -20Q0 -15 20 -20M-17.500 -28Q0 -23 17.500 -28M-13 -35Q0 -31 13 -35', shade('straw'), 1.7, 0.75)
    .area('M-5 -4v-5q5 -6 10 0v5Z', shade('ink'));
} // prettier-ignore

/** Uma vela de cera de abelha acesa, com o pé em (x, y) e a altura `h`. */
export function beeswax(kit: SceneKit, x: number, y: number, h: number, glow = 26): void {
  const top = y - h;
  kit.glow(x, top - 5, glow);
  kit.land
    .rect(x - 3, top, 6, h, plain('gold'))
    .rect(x + 1, top, 2, h, half('gold'))
    .oval(x, top, 3, 1.2, light('gold'))
    .area(d`M${x} ${top - 14}q4.800 7 0 12.400q-4.800 -5.400 0 -12.400Z`, glowing('fire'))
    .area(d`M${x} ${top - 9}q2.400 4 0 7q-2.400 -3 0 -7Z`, glowing('lamp'));
}

/** Brígida: chapéu largo com o véu de apicultora levantado, xale cor de mel e velas na cintura. */
export function brigida(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  at(kit, x, y, s, () => kit.land.area('M-19 -90Q-25 -70 -17 -54H17Q25 -70 19 -90Z', light('cloth'), 0.55));
  figure(kit, x, y, s, { robe: 'green', head: 'long', hair: 'fire', mouth: 'smile', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (!look.back) {
      const side = (look.look ?? 0) * 3.6;
      land
        .disc(side - 7, -76.500, 1, half('fire')).disc(side + 7.500, -76.500, 1, half('fire'))
        .area('M-13 -64Q0 -52 13 -64Q20 -58 20 -46L4 -38L-2 -44L-20 -44Q-20 -58 -13 -64Z', plain('gold')).area('M4 -57Q10 -59 13 -64Q20 -58 20 -46L4 -38Q9 -48 4 -57Z', half('gold'))
        .line('M-17 -46L-1 -46L4 -40L19 -47', light('straw'), 1.8);
      // As velas, penduradas pelo pavio.
      for (const [cx, h] of [[-9, 11], [-4, 14], [1, 10]] as const) land.line(d`M${cx} -36v4`, light('cloth'), 1.2).rect(cx - 1.8, -32, 3.6, h, light('gold'));
    }
    land
      .oval(1, -89, 27, 5.6, half('straw')).oval(0, -90.400, 26, 4.6, plain('straw'))
      .area('M-12 -91Q-13 -106 0 -106Q14 -106 13 -91Q0 -87 -12 -91Z', light('straw')).area('M4 -106Q14 -105 13 -91Q9 -89 4 -88.600Q9 -97 4 -106Z', half('straw'))
      .line('M-12 -93Q0 -89 13 -93', plain('green'), 3);
  });
} // prettier-ignore

/** O cão que é o vigia dela: sentado, uma orelha em pé, muito a sério. */
export function dog(kit: SceneKit): void {
  kit.land
    .oval(2, 1, 20, 3.4, shade('ink'), 0.3)
    .line('M14 -5Q26 -6 24 -17', plain('thatch'), 5)
    .area('M-10 0Q-13 -22 -4 -34H8Q20 -18 17 0Z', plain('thatch'))
    .area('M4 -34H8Q20 -18 17 0H8Q12 -16 4 -34Z', half('thatch'))
    .area('M-9 0Q-10 -18 -5 -28Q1 -20 0 0Z', light('cloth'))
    .area('M-14 -38Q-14 -52 0 -52Q13 -52 12 -39Q8 -29 -2 -29Q-13 -28 -14 -38Z', plain('thatch'))
    .area('M-10 -48L-13 -63L-2 -52ZM6 -51Q17 -56 18 -43Q12 -39 8 -44Z', half('thatch'))
    .oval(-8, -36, 7, 5, light('cloth'))
    .disc(-13, -38, 2.4, shade('ink'))
    .disc(-6, -43, 1.6, shade('ink'))
    .disc(3, -43, 1.6, shade('ink'))
    .line('M-10 -33q4 2 7 -1', shade('dark'), 1.3)
    .line('M-9 -28Q0 -24 9 -29', plain('red'), 3.4)
    .disc(0, -24, 2.4, light('gold'));
} // prettier-ignore
