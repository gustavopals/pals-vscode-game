import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { at } from './kit';

/** A gente das cartas do ano: corpos de 96 de altura, com o pé em (0,0). */

type Hand = readonly [number, number];
export type Look = {
  robe: string;
  /** A tinta da pele; sem ela, a de sempre. */
  skin?: string;
  head?: 'short' | 'long' | 'bun' | 'scarf' | 'hood' | 'hat' | 'cap' | 'bald';
  hair?: string;
  beard?: boolean;
  apron?: boolean;
  /** Onde ficam as mãos; sem elas, os braços caem ao lado do corpo. */
  hands?: readonly [Hand, Hand];
  /** Para onde olha: -1, 0 ou 1. */
  look?: number;
  back?: boolean;
  /** Os olhos fechados, ou abertos de espanto. */
  eyes?: 'closed' | 'wide' | undefined;
  mouth?: 'smile' | 'open' | 'flat' | undefined;
};

export function figure(kit: SceneKit, x: number, y: number, s: number, who: Look): void {
  const { land } = kit;
  const { robe, skin = 'skin', head = 'short', hair = 'dark', look = 0, back = false } = who;
  const [left, right] = who.hands ?? [[-17, -26], [17, -26]] as const; // prettier-ignore
  const arm = (side: 1 | -1, [hx, hy]: Hand, ink: string) => {
    const [ex, ey] = [side * 14 + (hx - side * 14) * 0.45 + side * 4, -56 + (hy + 56) * 0.55 + 5];
    land
      .line(d`M${side * 12} -56Q${ex} ${ey} ${hx} ${hy}`, ink, 8.4)
      .disc(hx, hy, 4.2, plain(skin));
  };
  at(kit, x, y, s, () => {
    land.oval(1, 0, 25, 4, shade('ink'), 0.3).oval(-8, -1, 7, 3, shade('dark')).oval(8, -1, 7, 3, shade('dark')); // prettier-ignore
    if (head === 'long') {
      land.area('M-14 -82Q-14 -97 0 -97Q14 -97 14 -82Q17 -62 12 -52H-12Q-17 -62 -14 -82Z', shade(hair)); // prettier-ignore
    }
    if (back) {
      arm(-1, left, half(robe));
      arm(1, right, half(robe));
    }
    land
      .area('M-21 -2Q-23 -34 -14 -58Q-8 -66 0 -66Q8 -66 14 -58Q23 -34 21 -2Q0 3 -21 -2Z', plain(robe))
      .area('M5 -66Q10 -64 14 -58Q23 -34 21 -2Q14 0 7 1Q14 -30 5 -66Z', half(robe))
      .line('M-10 -30Q-13 -16 -12 -4M1 -28Q2 -14 1 -2', shade(robe), 1.4, 0.55); // prettier-ignore
    if (who.apron && !back) {
      land.area('M-9 -58H9L10 -40L14 -5Q0 0 -14 -5L-10 -40Z', light('cloth')).line('M-15 -38H15', half('cloth'), 2.2); // prettier-ignore
    } else {
      land.line('M-17 -36Q0 -31 17 -36', shade(robe), 2.8);
    }
    land.rect(-4.5, -71, 9, 9, half(skin));
    if (head === 'scarf') {
      land.area('M-14.500 -76Q-16 -97 0 -97Q16 -97 14.500 -76Q14 -64 0 -62Q-14 -64 -14.500 -76Z', half(back ? robe : hair)); // prettier-ignore
    } else if (head === 'hood') {
      land.area('M-16 -66Q-20 -96 3 -103Q20 -94 16 -66Q0 -56 -16 -66Z', half(robe));
    }
    const covered = head === 'scarf' || head === 'hood';
    if (back) {
      if (!covered) land.disc(0, -80, 12.5, plain(hair));
    } else {
      land.oval(look, -80, covered ? 9.8 : 12, covered ? 10.8 : 12, plain(skin));
      face(kit, look * 3.6, who);
    }
    if (head === 'short' || head === 'long' || head === 'bun' || head === 'bald') {
      if (head === 'bun') land.disc(0, -98, 6, plain(hair));
      land.area(
        head === 'bald'
          ? 'M-13 -76Q-14 -86 -10 -89Q-9 -82 -11 -75ZM13 -76Q14 -86 10 -89Q9 -82 11 -75Z'
          : back
            ? 'M-13 -78Q-14 -95 0 -95Q14 -95 13 -78Q6 -66 0 -67Q-6 -66 -13 -78Z'
            : 'M-13 -77Q-15 -96 0 -96Q15 -96 13 -77Q10 -88 2 -88Q-8 -88 -13 -77Z',
        plain(hair),
      );
    } else if (head === 'hat') {
      land.area('M-10 -89Q-9 -108 1 -107Q10 -107 11 -89Z', plain(hair)).line('M-10 -92Q0 -88 11 -92', shade(hair), 3.4).oval(0, -88.500, 20, 4, half(hair)); // prettier-ignore
    } else if (head === 'cap') {
      land.area('M-13.500 -83Q-15 -99 1 -99Q17 -99 13.500 -83Q0 -89 -13.500 -83Z', plain(hair)).disc(1, -100, 2.6, half(hair)); // prettier-ignore
    }
    if (!back) {
      arm(-1, left, plain(robe));
      arm(1, right, half(robe));
    }
  });
}

function face({ land }: SceneKit, x: number, who: Look): void {
  if (who.beard) {
    land.area(d`M${x - 11} -78Q${x - 11} -60 ${x} -57Q${x + 11} -60 ${x + 11} -78Q${x + 5} -71 ${x} -72Q${x - 5} -71 ${x - 11} -78Z`, light(who.hair ?? 'dark')); // prettier-ignore
  }
  if (who.eyes === 'closed') {
    land.line(d`M${x - 6.6} -81q2 2 4 0M${x + 2.6} -81q2 2 4 0`, shade('ink'), 1.4);
  } else {
    const r = who.eyes === 'wide' ? 2.1 : 1.6;
    land.disc(x - 4.4, -81, r, shade('ink')).disc(x + 4.4, -81, r, shade('ink'));
  }
  if (who.mouth === 'open') {
    land.oval(x, -73.6, 2.6, 2.9, shade('dark'));
  } else if (who.mouth !== undefined) {
    const bow = who.mouth === 'smile' ? 2.6 : 0;
    land.line(d`M${x - 3.4} -74.500q3.4 ${bow} 6.800 0`, shade('dark'), 1.4);
  }
}

/** Uma nuvem de beira, como as do panorama. */
export const cloud = (kit: SceneKit, x: number, y: number, s: number, opacity = 0.85) =>
  at(kit, x, y, s, () =>
    kit.land.area(
      'M-44 0C-38 -8 -28 -6 -24 -10C-20 -20 -6 -21 0 -13C8 -20 20 -16 22 -7C32 -9 38 -3 46 0C30 4 -28 4 -44 0Z',
      'p-cloud tw',
      opacity,
    ),
  );

/** As colinas do fundo e o chão, para as cenas ao ar livre. */
export function outdoors(kit: SceneKit, ground = 214): void {
  kit.land
    .area(d`M0 ${ground - 34}Q44 ${ground - 62} 96 ${ground - 40}T190 ${ground - 46}T240 ${ground - 40}V300H0Z`, plain('far', 3))
    .area(d`M0 ${ground - 14}Q70 ${ground - 34} 130 ${ground - 16}T240 ${ground - 20}V300H0Z`, plain('mid', 2))
    .area(d`M0 ${ground}Q80 ${ground - 8} 150 ${ground}T240 ${ground - 2}V300H0Z`, plain('near')); // prettier-ignore
}

/** Uma parede de pedra, fiada por fiada. */
export function stoneWall(kit: SceneKit, top: number, bottom: number): void {
  const { land } = kit;
  land.rect(0, top, 240, bottom - top, half('stone'));
  for (let y = top, row = 0; y < bottom; y += 17, row++) {
    for (let x = row % 2 ? -18 : 0, i = 0; x < 240; x += 36, i++) {
      if ((i * 5 + row * 3) % 4 === 0) {
        land.rect(x + 1, y + 1, 34, Math.min(15, bottom - y - 1), plain('stone'), 0.55);
      }
    }
  }
  let joints = '';
  for (let y = top, row = 0; y < bottom; y += 17, row++) {
    joints += `M0 ${y}H240`;
    for (let x = row % 2 ? 18 : 36; x < 240; x += 36) {
      joints += `M${x} ${y}V${Math.min(y + 17, bottom)}`;
    }
  }
  land.line(joints, shade('stone'), 1.2, 0.5);
}

/** Uma parede de tábuas em pé. */
export function plankWall(kit: SceneKit, bottom: number, pigment = 'timber'): void {
  let seams = '';
  for (let x = 20; x < 240; x += 21) seams += `M${x} 0V${bottom}`;
  kit.land.rect(0, 0, 240, bottom, half(pigment)).line(seams, shade(pigment), 1.6, 0.8);
}

/** Uma mesa vista de frente, com a toalha. */
export function clothTable(kit: SceneKit, x: number, y: number, w: number, h: number): void {
  const { land } = kit;
  land.oval(x, y + h, w / 2 + 6, 5, shade('ink'), 0.3);
  land.rect(x - w / 2 + 6, y + 8, 7, h - 8, shade('wood')).rect(x + w / 2 - 13, y + 8, 7, h - 8, shade('wood')); // prettier-ignore
  let hem = d`M${x - w / 2} ${y}H${x + w / 2}V${y + h * 0.55}`;
  const waves = Math.round(w / 22);
  for (let i = 1; i <= waves; i++) {
    const to = x + w / 2 - (i * w) / waves;
    hem += d`Q${to + w / waves / 2} ${y + h * 0.55 + 9} ${to} ${y + h * 0.55}`;
  }
  land.area(`${hem}Z`, light('cloth')).rect(x - w / 2, y, w, 4, half('cloth'), 0.6);
}
