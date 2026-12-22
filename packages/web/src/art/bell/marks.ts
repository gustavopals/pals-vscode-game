import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { BellMark } from './types';

/*
 * As peças do lago. Cada uma é escrita em volta do pé dela (0,0) e serve de perto, na cena do
 * caderno, e de longe, no panorama: só muda a escala.
 */

export function at(
  kit: Kit,
  x: number,
  y: number,
  s: number,
  draw: () => void,
  side: 1 | -1 = 1,
): void {
  kit.land.group(`transform="translate(${x} ${y}) scale(${s * side} ${s})"`, draw);
}

/** O sino, inteiro ou rachado, ninguém sabe daqui. `depth` é a água entre ele e quem olha. */
export function bell(kit: Kit, x: number, y: number, s: number, depth = 0): void {
  at(kit, x, y, s, () =>
    kit.land
      .line('M-9 -50q9 -18 18 0', shade('gold', depth), 6)
      .area('M-46 48Q-30 32 -28 0Q-27 -40 0 -50Q27 -40 28 0Q30 32 46 48Q0 60 -46 48Z', half('gold', depth))
      .area('M4 -50Q27 -40 28 0Q30 32 46 48Q30 54 12 55Q20 6 4 -50Z', shade('gold', depth))
      .area('M-21 -28Q-17 -40 -8 -44Q-16 -16 -15 10Q-18 34 -26 44L-33 42Q-21 24 -21 -28Z', light('gold', depth), 0.85)
      .line('M-27 -8Q0 0 27 -8M-28 -1Q0 8 28 -1M-38 38Q0 48 38 38', shade('dark', depth), 1.8, 0.75)
      .oval(0, 51, 43, 5.4, shade('ink', depth))
      .oval(2, 54, 7, 8, shade('steel', depth)),
  ); // prettier-ignore
}

export function boat(kit: Kit, x: number, y: number, s: number, side: 1 | -1 = 1): void {
  at(
    kit,
    x,
    y,
    s,
    () =>
      kit.land
        .area('M-34 -10Q0 2 36 -13Q30 6 14 8H-18Q-30 4 -34 -10Z', plain('wood'))
        .area('M-34 -10Q0 2 36 -13L34 -8Q0 6 -32 -5Z', light('wood'))
        .area('M-28 -3Q0 8 31 -4Q26 6 14 8H-18Q-26 6 -28 -3Z', shade('wood'))
        .line('M-10 -2L20 -20M4 -2L-22 -17', shade('dark'), 2.2),
    side,
  );
}

/** Alguém de capa e capuz, com a altura de 40. */
export function person(kit: Kit, x: number, y: number, s: number, cloak: string): void {
  at(kit, x, y, s, () =>
    kit.land
      .oval(0, 0, 13, 3.4, shade('ink'), 0.28)
      .area('M-10 0L-7 -27Q0 -34 7 -27L10 0Z', plain(cloak))
      .area('M0 0V-32Q4 -31 7 -27L10 0Z', shade(cloak), 0.6)
      .disc(0, -36, 6.6, plain('skin'))
      .area('M-7.8 -34Q-8 -48 0 -48Q8 -48 7.8 -34Q0 -41 -7.8 -34Z', shade(cloak)),
  );
}

/** A lanterna, com a luz própria dela. */
export function lantern(kit: Kit, x: number, y: number, s: number): void {
  kit.glow(x, y, 46 * s);
  at(kit, x, y, s, () =>
    kit.land
      .rect(-4, -5, 8, 11, glowing('lamp'))
      .rect(-5, -7.500, 10, 2.8, shade('dark'))
      .rect(-5, 5.500, 10, 2.600, shade('dark'))
      .line('M-3 -7Q0 -13 3 -7', shade('dark'), 1.4),
  ); // prettier-ignore
}

export function cow(kit: Kit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () =>
    kit.land
      .line('M-20 -14V0M-13 -14V0M12 -14V0M18 -14V0', half('cloth'), 4.4)
      .line('M-24 -25q-7 6 -4 15', half('cloth'), 1.8)
      .area('M-25 -20Q-24 -31 -8 -29Q8 -27 20 -31L30 -36L41 -30L39 -21L28 -19Q26 -10 14 -10H-18Q-25 -11 -25 -20Z', light('cloth'))
      .area('M-14 -29Q-2 -31 2 -27Q0 -17 -9 -18Q-17 -21 -14 -29ZM12 -29L22 -31Q22 -20 15 -19Q10 -22 12 -29Z', shade('dark'))
      .area('M-4 -10Q2 -5 8 -10Z', plain('skin'))
      .area('M33 -21Q40 -19 41 -25L38 -29Z', plain('skin'))
      .line('M29 -36q-3 -5 0 -8M35 -34q4 -4 2 -8', half('dark'), 2)
      .disc(32, -29, 1.4, shade('ink'))
      .line('M24 -20Q27 -15 31 -19', shade('red'), 1.6)
      .area('M25 -17h5l1.500 6h-8Z', plain('gold')),
  ); // prettier-ignore
}

/** A ilhota, com dois pinheiros e quem mora nela. */
export function islet(kit: Kit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () => {
    kit.land
      .oval(0, 3, 84, 13, shade('verge'), 0.55)
      .oval(0, 0, 78, 13, shade('soil'))
      .oval(0, -3, 76, 12, plain('near'))
      .oval(-10, -6, 50, 6, light('near'), 0.4);
    conifer(kit, -42, -6, 1.7);
    conifer(kit, -22, -2, 1.25);
    if (!kit.winter) cow(kit, 22, -4, 0.85);
  });
}

/** Quatro pernas, telhado e, se houver, o sino. A outra torre é igual, menos o sino. */
function belfry(kit: Kit, holds: boolean): void {
  const { land } = kit;
  const roof = holds ? 'red' : 'slate';
  land
    .oval(4, 0, 58, 7, shade('ink'), 0.26)
    .line('M-22 -4L-15 -86M30 -4L21 -86', shade('wood'), 6)
    .line('M-24 -8L28 -46M28 -8L-20 -46M-20 -50L24 -84M24 -50L-16 -84', half('wood'), 3)
    .line('M-34 0L-24 -88M38 0L28 -88', plain('wood'), 7.500)
    .rect(-36, -92, 74, 7, plain('wood'))
    .rect(-36, -86, 74, 3, shade('dark'))
    .line('M-26 -92V-140M28 -92V-140', plain('wood'), 6)
    .line('M-26 -101H28M-14 -92V-101M1 -92V-101M16 -92V-101', half('wood'), 2.6)
    .area('M-42 -136L1 -180L44 -136Z', plain(roof))
    .area('M1 -180L44 -136H10Z', shade(roof))
    .line('M-44 -136H46', shade('dark'), 4)
    .line('M-30 -146H31M-20 -156H21M-10 -166H11', shade(roof), 1.6, 0.6)
    .line('M50 0L40 -90M62 0L50 -90M50 -12h11M48 -26h11M47 -40h11M45 -54h11M44 -68h10M42 -82h10', half('log'), 2.6); // prettier-ignore
  if (holds) {
    kit.glow(1, -112, 74, 0.95);
    bell(kit, 1, -114, 0.36);
    land.line('M1 -94V-26', light('straw'), 1.8);
    lantern(kit, -20, -120, 0.8);
  } else {
    // As andorinhas: duas no peitoril, três no ar e o ninho na viga.
    land
      .area('M-8 -134Q1 -122 10 -134Z', shade('soil'))
      .area('M-16 -101q3 -8 9 -7l5 2l-5 2q-2 5 -9 3ZM16 -101q-3 -8 -9 -7l-5 2l5 2q2 5 9 3Z', shade('ink'))
      .area('M-74 -150q9 -9 17 0q8 -9 17 0q-10 -3 -17 5q-7 -8 -17 -5ZM62 -166q7 -7 13 0q7 -7 13 0q-8 -2 -13 4q-5 -6 -13 -4ZM76 -118q6 -6 11 0q6 -6 11 0q-7 -2 -11 3q-4 -5 -11 -3Z', shade('ink')); // prettier-ignore
  }
}

/** A comporta nova na boca do lago, com o sino em cima. */
function gate(kit: Kit): void {
  const { land } = kit;
  land
    .area('M-46 44L-42 -34H42L46 44Z', shade('wood'))
    .line('M-30 -34V44M-15 -34V44M0 -34V44M15 -34V44M30 -34V44', shade('dark'), 2.2)
    .rect(-46, -20, 92, 7, half('wood'))
    .rect(-46, 10, 92, 7, half('wood'))
    .area('M-42 24H42L46 48Q24 58 0 56T-46 48Z', kit.url('w'))
    .line('M-36 26V46M-27 28V50M-18 26V48M-7 28V52M4 26V50M14 28V52M25 26V48M35 28V47', 'p-glint tw', 2, 0.75)
    .area('M-46 48Q-30 42 -16 47T14 46T46 48Q24 60 0 58T-46 48Z', 'p-glint tw', 0.7)
    .area('M-86 50L-80 -44H-42L-38 50Z', kit.left('stone'))
    .area('M86 50L80 -44H42L38 50Z', kit.right('stone'))
    .line('M-82 -20H-41M-84 6H-40M-85 30H-39M-62 -44V-20M-54 -20V6M-68 6V30M82 -20H41M84 6H40M85 30H39M60 -44V-20M68 -20V6M56 6V30', shade('dark'), 1.6, 0.55)
    .rect(-88, -51, 50, 8, light('stone'))
    .rect(38, -51, 50, 8, light('stone'))
    .rect(-50, -42, 100, 9, plain('wood'))
    .line('M-44 -44V-124M44 -44V-124', plain('wood'), 8)
    .line('M-44 -96L-22 -120M44 -96L22 -120', half('wood'), 5)
    .rect(-58, -130, 116, 10, plain('wood'))
    .rect(-58, -122, 116, 3, shade('dark'))
    .line('M0 -62V-40', shade('steel'), 5); // prettier-ignore
  bell(kit, 0, -88, 0.5);
}

/** A jangada no meio do lago, com uma corda para cada margem (que a cena estica). */
function raft(kit: Kit): void {
  const { land } = kit;
  land.oval(0, 12, 88, 9, shade('ink'), 0.26);
  for (let i = 0; i < 4; i++) {
    land.line(`M${-70 + i * 3} ${-6 + i * 5}H${70 + i * 3}`, i % 2 ? half('log') : plain('log'), 6);
  }
  land
    .line('M-40 -8L-37 10M44 -8L47 10', light('straw'), 3)
    .line('M-34 -6V-96M40 -6V-96', plain('wood'), 7)
    .line('M-34 -70L-14 -94M40 -70L20 -94', half('wood'), 4)
    .rect(-46, -103, 98, 9, plain('wood'))
    .rect(-46, -96, 98, 3, shade('dark'));
  bell(kit, 3, -63, 0.48);
  land.line('M-6 -34Q-40 -18 -72 -6M12 -34Q44 -18 78 -4', light('straw'), 2.2);
  person(kit, -56, -4, 1.05, 'dark');
  land.line('M-46 12L-68 -66', half('log'), 3);
  lantern(kit, 58, -20, 0.8);
}

const duck = (kit: Kit, x: number, y: number, side: 1 | -1) =>
  at(
    kit,
    x,
    y,
    1,
    () =>
      kit.land
        .area('M-12 -5Q-6 -2 2 -8Q3 -14 8 -14Q14 -13 12 -8Q13 2 2 3H-6Q-12 1 -12 -5Z', light('cloth'))
        .area('M-8 -3Q-2 2 5 -3Q1 3 -4 2Z', half('steel'))
        .area('M12 -11L19 -9L12 -7Z', glowing('fire'))
        .disc(9.500, -11, 1.1, shade('ink'))
        .line('M-14 4H14', 'p-glint tw', 1.4, 0.7),
    side,
  ); // prettier-ignore

/** A vala que virou lagoa, com a pá esquecida. */
function ducks(kit: Kit): void {
  kit.land
    .area('M-92 -4Q-70 -26 -20 -22Q40 -30 82 -12Q104 4 70 16Q10 26 -50 18Q-96 14 -92 -4Z', shade('soil'))
    .area('M-82 -2Q-64 -18 -18 -15Q38 -22 74 -8Q92 4 62 11Q8 20 -46 13Q-84 10 -82 -2Z', kit.url('w'))
    .area('M58 -16Q74 -46 98 -40Q120 -34 124 -12Q92 -4 58 -16Z', plain('soil'))
    .area('M92 -41Q120 -34 124 -12Q108 -8 96 -9Q106 -26 92 -41Z', shade('soil'))
    .line('M92 -34L104 -92', plain('wood'), 5)
    .line('M95 -94L113 -90', plain('wood'), 5)
    .area('M84 -46L100 -42L94 -20Q84 -20 82 -28Z', half('steel')); // prettier-ignore
  duck(kit, -44, 0, 1);
  duck(kit, -12, 6, 1);
  duck(kit, 26, -2, -1);
  duck(kit, -8, -8, -1);
}

/** A placa com os recibos dos donos. */
function receipts(kit: Kit): void {
  const { land } = kit;
  land
    .oval(0, 0, 54, 6, shade('ink'), 0.26)
    .line('M-36 0V-104M36 0V-104', plain('wood'), 7)
    .rect(-56, -112, 112, 70, half('wood'))
    .line('M-56 -89H56M-56 -65H56', shade('wood'), 1.8)
    .area('M-64 -110L0 -134L64 -110V-103L0 -126L-64 -103Z', plain('red'));
  const notes = [[-40, -98, 4], [-15, -101, -5], [12, -98, 3], [38, -100, -4], [-30, -68, -6], [0, -70, 5], [30, -67, -3]] as const; // prettier-ignore
  for (const [x, y, turn] of notes) {
    land.group(`transform="translate(${x} ${y}) rotate(${turn})"`, () =>
      land
        .rect(-9, -8, 19, 25, light('cloth'))
        .line('M-5 -1H6M-5 4H6M-5 9H2', shade('ink'), 1.4, 0.7)
        .disc(0, -6, 1.7, plain('warpaint')),
    );
  }
}

const DRAWN: Record<BellMark, (kit: Kit) => void> = {
  gate,
  belfry: (kit) => belfry(kit, true),
  raft,
  ducks,
  silentTower: (kit) => belfry(kit, false),
  receipts,
};

export function mark(kit: Kit, name: BellMark, x: number, y: number, s: number): void {
  at(kit, x, y, s, () => DRAWN[name](kit));
}
