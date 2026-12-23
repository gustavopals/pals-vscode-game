import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** A gente e as coisas da primeira noite: a estaca, o poço, o pedreiro, Otília, a mula e o vigia. */

/** A estaca fincada, de 74 de altura, com a bandeirola na altura `flag` (sem ela, `null`). */
export function stake(kit: Kit, flag: number | null = 62, eaten = false): void {
  const { land } = kit;
  land
    .oval(2, 1, 17, 4, shade('ink'), 0.3)
    .area('M-6 0L-5 -72L0 -78L6 -71L7 0Q0 3 -6 0Z', plain('log'))
    .area('M2 -77L6 -71L7 0Q4 2 1 1.600Z', half('log'))
    .area('M-5 -72L0 -78L6 -71L0 -68Z', light('straw'))
    .line('M-2 -60v22M-1 -30v16M3 -50v14', shade('log'), 1.3, 0.7)
    .area('M-15 2Q-10 -7 -3 -5Q4 -8 13 2Q0 6 -15 2Z', plain('soil'));
  if (flag === null) return;
  if (eaten) {
    land.area(d`M5 ${-flag}H18Q14 ${-flag + 3} 19 ${-flag + 6}Q14 ${-flag + 8} 17 ${-flag + 12}Q12 ${-flag + 12} 13 ${-flag + 17}L5 ${-flag + 18}Z`, plain('blue')).area(d`M5 ${-flag + 14}h9l-1 3l-8 1Z`, plain('gold'));
  } else {
    land
      .area(d`M5 ${-flag}Q18 ${-flag - 5} 28 ${-flag + 1}T48 ${-flag + 8}Q34 ${-flag + 12} 26 ${-flag + 15}T5 ${-flag + 20}Z`, plain('blue'))
      .area(d`M5 ${-flag + 15}Q17 ${-flag + 16} 26 ${-flag + 11}T48 ${-flag + 8}Q34 ${-flag + 12} 26 ${-flag + 15}T5 ${-flag + 20}Z`, plain('gold'))
      .disc(15, -flag + 7, 3.4, light('gold'));
  }
} // prettier-ignore

/** O poço de pedra, com telhadinho, corda e balde: 84 de altura, com o pé em (0,0). */
export function well(kit: Kit): void {
  const { land, winter } = kit;
  land
    .oval(0, 1, 38, 6, shade('ink'), 0.3)
    .rect(-25, -74, 5, 50, plain('wood'))
    .rect(20, -74, 5, 50, half('wood'))
    .rect(-24, -60, 48, 4, plain('log'))
    .line('M3 -58V-36', light('cloth'), 1.6)
    .area('M-4 -37H10L8 -25H-2Z', plain('log'))
    .line('M-3.500 -33H9.500', shade('steel'), 1.6)
    .area('M-38 -70L-26 -89H26L38 -70Z', plain(winter ? 'snowroof' : 'red'))
    .area('M4 -89H26L38 -70H10Z', half(winter ? 'snowroof' : 'red'))
    .line('M-31 -78H31M-14 -88l-5 17M2 -88l0 17M17 -88l6 17', shade(winter ? 'steel' : 'red'), 1.4, 0.6)
    .oval(0, -27, 31, 7, light('stone'))
    .oval(0, -27, 23, 4.4, shade('ink'))
    .area('M-31 -27Q0 -13 31 -27L29 -3Q0 7 -29 -3Z', plain('stone'))
    .area('M8 -20.500Q24 -22 31 -27L29 -3Q20 1 8 2Z', half('stone'))
    .line('M-30 -15Q0 -3 30 -15M-18 -21v9M-2 -19v10M15 -21v9M-25 -11v8M-10 -8v9M6 -8v9M22 -11v8', shade('stone'), 1.4, 0.7);
} // prettier-ignore

/** Uma marreta de madeira, com a cabeça em cima. */
export const mallet = (kit: SceneKit) =>
  kit.land
    .line('M0 0V-34', half('wood'), 4)
    .rect(-13, -48, 26, 16, plain('log'))
    .rect(-13, -48, 5, 16, light('log'))
    .rect(8, -48, 5, 16, half('log'))
    .line('M-8 -47v14M8 -47v14', shade('dark'), 1.4);

/** O pedreiro: boina, bigode de escova e o avental que já viu cal. */
export function mason(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'slate', head: 'cap', hair: 'wine', apron: true, ...look });
  if (look.back) return;
  const side = (look.look ?? 0) * 3.6;
  at(kit, x, y, s, () =>
    kit.land
      .area(d`M${side - 9} -72Q${side - 6} -79 ${side} -76Q${side + 6} -79 ${side + 9} -72Q${side + 4} -70 ${side} -73Q${side - 4} -70 ${side - 9} -72Z`, shade('dark'))
      .area('M-15 -86Q0 -92 16 -86L19 -83Q0 -88 -16 -83Z', half('wine'))
      .line('M-6 -30h8M-2 -24h10M-9 -16h7', shade('cloth'), 1.6, 0.6),
  );
} // prettier-ignore

/** O pedreiro sentado: o assento em (x, y), os pés 25 abaixo. */
export function seatedMason(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  mason(kit, x, y + 27 * s, s, look);
  at(kit, x, y, s, () =>
    kit.land
      .area('M-22 -6Q-26 4 -19 9H-4V-8ZM22 -6Q26 4 19 9H4V-8Z', half('slate'))
      .area('M-19 6H-5L-6 24H-17ZM19 6H5L6 24H17Z', shade('slate'))
      .area('M-14 -12H14L18 7Q9 12 0 8Q-9 12 -18 7Z', light('cloth')).line('M-18 7Q-9 12 0 8Q9 12 18 7', half('cloth'), 1.8)
      .area('M-18 22H-5V29H-24Q-23 24 -18 22ZM18 22H5V29H24Q23 24 18 22Z', shade('dark')),
  );
} // prettier-ignore

/** Otília: lenço, avental bordado, e a certeza de ter chegado primeiro. */
export function otilia(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'wine', head: 'scarf', hair: 'gold', apron: true, ...look });
  if (look.back) return;
  at(kit, x, y, s, () =>
    kit.land
      .line('M-9 -10q3 -5 6 0t6 0t6 0', plain('red'), 1.8).disc(-4, -17, 1.6, plain('blue')).disc(5, -17, 1.6, plain('blue'))
      .area('M-7 -64Q0 -58 7 -64L9 -54L0 -58L-9 -54Z', plain('gold')).disc(-7, -92, 1.4, light('cloth')).disc(1, -94, 1.4, light('cloth')).disc(8, -91, 1.4, light('cloth')),
  );
} // prettier-ignore

/** Os braços cruzados por cima de uma figura, na altura do peito. */
export function crossedArms(kit: SceneKit, x: number, y: number, s: number, robe: string): void {
  at(kit, x, y, s, () =>
    kit.land
      .line('M-13 -56Q-19 -44 -10 -42L10 -47', plain(robe), 8.4).line('M13 -56Q20 -44 10 -40L-9 -45', half(robe), 8.4)
      .disc(12, -48, 4, plain('skin')).disc(-11, -46, 4, plain('skin')),
  );
} // prettier-ignore

/** A mula de perfil, virada para a direita: 78 de altura, com os pés em (0,0). `head` a inclina. */
export function mule(kit: Kit, head = 0, chewing = false): void {
  const { land } = kit;
  land
    .oval(4, 1, 48, 5, shade('ink'), 0.3)
    .area('M-31 -30H-22L-23 0H-29ZM13 -30H22L20 0H14Z', shade('ox'))
    .area('M-40 -34H-28L-33 -14L-31 0H-38L-41 -15ZM22 -34H34L30 -14L31 0H24L23 -15Z', plain('ox'))
    .area('M-38 -4h8v5h-9ZM23.500 -4h8v5h-9Z', shade('ink'))
    .line('M-41 -52Q-51 -44 -48 -22', shade('dark'), 3.4)
    .area('M-51 -30q4 -4 6 0q2 10 -3 17q-5 -6 -3 -17Z', shade('dark'))
    .area('M-42 -46Q-42 -59 -28 -58Q-8 -53 12 -58Q34 -62 38 -48Q40 -34 32 -28Q0 -20 -34 -28Q-42 -34 -42 -46Z', plain('ox'))
    .area('M-41 -38Q0 -27 39 -41Q39 -33 32 -28Q0 -20 -34 -28Q-40 -32 -41 -38Z', half('ox'))
    // A manta e as cangalhas.
    .area('M-22 -58Q-8 -54 8 -58L10 -36Q-6 -31 -23 -36Z', plain('red')).line('M-23 -39Q-6 -34 10 -39M-22 -53Q-7 -49 8 -53', plain('gold'), 2)
    .line('M-19 -33v5M-13 -32v5M-7 -31v5M-1 -31v5M5 -32v5', plain('gold'), 1.6);
  land.group(`transform="rotate(${head} 30 -50)"`, () => {
    land
      .area('M20 -56Q34 -66 40 -82L54 -76Q52 -56 38 -40Q26 -40 20 -56Z', plain('ox'))
      .area('M20 -57Q32 -66 38 -84L43 -82Q38 -64 25 -54Z', shade('dark'))
      .area('M43 -84Q34 -96 37 -110Q46 -104 49 -88ZM51 -84Q49 -98 57 -109Q63 -100 58 -84Z', plain('ox'))
      .area('M44 -88Q39 -97 40 -104Q45 -98 47 -89ZM53 -86Q52 -96 57 -103Q59 -96 56 -86Z', half('rosy'))
      .area('M38 -84Q48 -94 59 -85L74 -66Q79 -58 71 -54Q63 -52 56 -59L44 -66Q37 -74 38 -84Z', plain('ox'))
      .area('M62 -74L74 -66Q79 -58 71 -54Q63 -52 57 -58Q60 -68 62 -74Z', light('ox'))
      .area('M50 -80q5 -4 8 1q-4 3 -8 -1Z', light('cloth')).disc(54.600, -79.400, 1.8, shade('ink')).line('M49 -83q5 -4 10 0', shade('dark'), 2)
      .oval(71, -62, 1.6, 2, shade('dark')).line('M62 -56q5 1 9 -2', shade('dark'), 1.6)
      .line('M42 -72L60 -84M58 -60L64 -76M42 -72Q34 -58 22 -52', plain('dark'), 2.2);
    if (chewing) land.area('M66 -58Q78 -60 84 -50Q80 -48 84 -42Q76 -42 73 -36Q68 -44 64 -46Z', plain('blue')).area('M72 -45q5 1 12 -3l0 6q-8 0 -11 6Z', plain('gold'));
  });
} // prettier-ignore

/** O vigia: elmo de ferro, capa e a barba por fazer de quem não dormiu. */
export function watchman(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  figure(kit, x, y, s, { robe: 'blue', head: 'cap', hair: 'steel', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    land.area('M-14 -83Q-15 -99 1 -100Q16 -99 14 -83Q0 -88 -14 -83Z', plain('steel')).area('M4 -100Q16 -98 14 -83Q9 -85 5 -85.500Q11 -93 4 -100Z', half('steel')).line('M-18 -83Q0 -89 18 -83', light('steel'), 2.8);
    if (look.back) land.area('M-15 -62Q0 -68 15 -62L22 -4Q0 2 -22 -4Z', plain('red')).area('M5 -65Q11 -64 15 -62L22 -4Q14 -2 8 -1Q12 -34 5 -65Z', half('red')).line('M-6 -58Q-9 -30 -10 -6M4 -58Q5 -30 4 -4', shade('red'), 1.4, 0.6);
  });
} // prettier-ignore

/** O que uma chama perto ilumina: a noite não lhe tira a cor (`.by-candle`, em panorama.css). */
export const byCandle = (kit: SceneKit, draw: () => void) =>
  kit.land.group('class="by-candle"', draw);
