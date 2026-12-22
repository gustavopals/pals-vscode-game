import { glowing, half, type Kit, light, plain, shade } from './kit';
import { d, type Point } from './pen';

/** Gente, bichos e a Horda. */

const CLOTHES = ['red', 'green', 'blue', 'gold', 'purple'] as const;

function person(kit: Kit, x: number, y: number, s: number, clothes: number, tool = false): void {
  const pigment = CLOTHES[clothes % CLOTHES.length]!;
  const ink = kit.famine ? half(pigment) : plain(pigment);
  kit.land
    .oval(x, y, 3 * s, 0.9 * s, shade('verge'), 0.35)
    .area(
      d`M${x - 2.4 * s} ${y}L${x - 1.6 * s} ${y - 7 * s}Q${x} ${y - 8.6 * s} ${x + 1.6 * s} ${y - 7 * s}L${x + 2.4 * s} ${y}Z`,
      ink,
    ) // prettier-ignore
    .disc(x, y - 9.6 * s, 1.7 * s, plain('skin'))
    .area(d`M${x - 1.9 * s} ${y - 9.8 * s}q${1.9 * s} ${-3.6 * s} ${3.8 * s} 0Z`, shade(pigment));
  if (tool) {
    kit.land.line(d`M${x + 2.8 * s} ${y}L${x + 3.6 * s} ${y - 13 * s}`, shade('wood'), 0.8 * s);
  }
}

function cart(kit: Kit, x: number, y: number, full: boolean): void {
  const { land } = kit;
  land
    .oval(x, y + 5, 20, 2.4, shade('verge'), 0.35)
    .area(`M${x - 16} ${y - 9}h30l-3 9h-24Z`, plain('wood'));
  if (full) {
    land.area(`M${x - 13} ${y - 9}q5 -9 12 -7q9 -4 12 7Z`, plain(kit.winter ? 'log' : 'straw'));
  }
  for (const wheel of [x - 9, x + 7]) {
    land
      .disc(wheel, y + 1, 5.6, shade('wood'))
      .disc(wheel, y + 1, 3.9, plain('road'))
      .line(`M${wheel - 5} ${y + 1}h10M${wheel} ${y - 4}v10`, shade('wood'), 0.9);
  }
  land.line(`M${x + 14} ${y - 6}L${x + 26} ${y - 4}`, shade('wood'), 1.4);
}

function sheep(kit: Kit, x: number, y: number, s: number): void {
  kit.land
    .oval(x, y - 4 * s, 5.6 * s, 3.6 * s, light('cloth'))
    .oval(x, y - 2.8 * s, 5 * s, 2.2 * s, shade('cloth'), 0.4)
    .oval(x + 5.4 * s, y - 5 * s, 1.9 * s, 1.5 * s, shade('dark'))
    .line(d`M${x - 3 * s} ${y - 1.4 * s}v${1.8 * s}M${x + 2.6 * s} ${y - 1.4 * s}v${1.8 * s}`, shade('dark'), 0.9 * s); // prettier-ignore
}

export function daily(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('housing');
  cart(kit, 640, 396, true);
  land
    .area('M666 392q8 -3 16 0q4 -2 6 1l-2 5l-4 1v7h-2.400v-5h-9v5h-2.400Z', plain('ox'))
    .line('M686 392q2 -3 4 -2', light('cloth'), 1);
  person(kit, 612, 402, 1.35, 2, true);
  (
    [
      [612, 336, 0.95, 0],
      [642, 356, 1.1, 3],
      [588, 372, 1.25, 1],
      [330, 372, 1.2, 0, 1],
      [628, 318, 0.8, 2],
      [262, 347, 0.95, 1, 1],
      [576, 392, 1.3, 4],
      [288, 380, 1.25, 3, 1],
      [652, 338, 1, 4],
      [780, 368, 1.2, 1],
    ] as const
  )
    .slice(0, 4 + level)
    .forEach(([x, y, s, clothes, tool]) => person(kit, x, y, s, clothes, tool === 1));
  if (!kit.winter && kit.level('farm') > 0) {
    ([[1110, 372, 1.15], [1066, 380, 1.3], [1090, 388, 1.3], [1050, 366, 1.1], [876, 376, 1.1], [900, 388, 1.25], [858, 392, 1.3]] as const) // prettier-ignore
      .forEach(([x, y, s]) => sheep(kit, x, y, s));
  }
  land.line('M356 122q4 -4 8 0q4 -4 8 0M380 134q3 -3 6 0q3 -3 6 0M340 140q3 -3 6 0q3 -3 6 0', shade('ink'), 1.2); // prettier-ignore
}

/** A fome: a carroça vazia tombada, a fila diante do Salão e os corvos. */
export function hunger(kit: Kit): void {
  const { land } = kit;
  land.group('transform="rotate(-7 660 398)"', () => cart(kit, 652, 398, false));
  ([[606, 318, 0.85, 1], [614, 325, 0.9, 0], [624, 332, 0.95, 4], [630, 340, 1, 1], [628, 349, 1.05, 0], [618, 358, 1.1, 3], [590, 390, 1.35, 4]] as const) // prettier-ignore
    .forEach(([x, y, s, clothes]) => person(kit, x, y, s, clothes));
  for (const [x, y, s] of [
    [330, 300, 1.3], [352, 316, 1], [282, 326, 1.1], [420, 246, 1], [530, 160, 1.1], [508, 174, 0.9],
    [250, 372, 1.5], [340, 366, 1.3], [366, 374, 1.3], [700, 168, 1],
  ] as const) {
    land.area(
      d`M${x - 8 * s} ${y - 4 * s}Q${x - 3 * s} ${y - 5 * s} ${x} ${y}Q${x + 3 * s} ${y - 6 * s} ${x + 9 * s} ${y - 4 * s}Q${x + 4 * s} ${y - s} ${x + s} ${y + 3 * s}Q${x - 3 * s} ${y - s} ${x - 8 * s} ${y - 4 * s}Z`,
      shade('ink'),
    );
  } // prettier-ignore
}

/* --- A Horda --------------------------------------------------------------- */

function raider(kit: Kit, x: number, y: number, s: number, i: number): void {
  const { land } = kit;
  const kind = i % 4;
  land
    .line(d`M${x + 5 * s} ${y}L${x + 6.5 * s} ${y - 34 * s}`, shade('wood'), 1.1 * s)
    .poly(
      [
        [x + 5.6 * s, y - 33 * s],
        [x + 6.8 * s, y - 40 * s],
        [x + 8 * s, y - 33 * s],
      ],
      plain('steel'),
    ) // prettier-ignore
    .area(
      d`M${x - 6 * s} ${y}L${x - 5 * s} ${y - 14 * s}Q${x} ${y - 20 * s} ${x + 5 * s} ${y - 14 * s}L${x + 6 * s} ${y}Z`,
      shade(kind === 1 ? 'warpaint' : kind === 2 ? 'dark' : 'ink'),
    )
    .area(
      d`M${x - 3.4 * s} ${y - 17 * s}Q${x - 3.6 * s} ${y - 25 * s} ${x} ${y - 25.5 * s}Q${x + 3.6 * s} ${y - 25 * s} ${x + 3.4 * s} ${y - 17 * s}Z`,
      shade('pane'),
    );
  if (kind === 0) {
    land.line(
      d`M${x - 3 * s} ${y - 23 * s}q${-4 * s} ${-s} ${-4 * s} ${-6 * s}M${x + 3 * s} ${y - 23 * s}q${4 * s} ${-s} ${4 * s} ${-6 * s}`,
      plain('cloth'),
      1.4 * s,
    );
  }
  if (kind !== 2) {
    land
      .disc(x - 5 * s, y - 9 * s, 5.4 * s, shade('ink'))
      .disc(x - 5 * s, y - 9 * s, 4.5 * s, shade(kind === 3 ? 'red' : 'wood'))
      .disc(x - 5 * s, y - 9 * s, 1.5 * s, plain('steel'));
  }
  // A luz das fogueiras desenha a silhueta.
  land.line(
    d`M${x + 4.6 * s} ${y - 14.4 * s}L${x + 5.8 * s} ${y - s}M${x + 3.2 * s} ${y - 18 * s}Q${x + 3.6 * s} ${y - 23 * s} ${x + 1.5 * s} ${y - 25 * s}`,
    glowing('ember'),
    1.3 * s,
    0.95,
  );
}

function campfire(kit: Kit, x: number, y: number, s: number): void {
  kit.glow(x, y - 6 * s, 40 * s);
  kit.land.line(d`M${x - 7 * s} ${y}L${x + 7 * s} ${y - 3 * s}M${x - 7 * s} ${y - 3 * s}L${x + 7 * s} ${y}`, shade('wood'), 2.4 * s); // prettier-ignore
  kit.flame(x, y - s, s);
}

function standard(kit: Kit, x: number, y: number, s: number): void {
  const { land, live } = kit;
  land.line(
    d`M${x} ${y}V${y - 58 * s}M${x - 9 * s} ${y - 56 * s}H${x + 9 * s}`,
    shade('dark'),
    1.8 * s,
  );
  live.moving('pan-flag', x, y - 56 * s, () =>
    live.group(`transform="scale(${s})"`, () =>
      live
        .area('M-9 0H9V24L4.500 19L0 27L-4.500 19L-9 24Z', plain('warpaint'))
        .area('M-5 7L0 4L5 7L3 13L0 17L-3 13Z', shade('ink'))
        .disc(-2, 9, 0.9, glowing('ember'))
        .disc(2, 9, 0.9, glowing('ember')),
    ),
  );
}

/** Clara e com contorno: no sopé tudo é escuro, e a madeira da cor da terra some na lavoura. */
function catapult(kit: Kit, x: number, y: number): void {
  const { land } = kit;
  const frame = `M${x - 25} ${y - 3}L${x + 24} ${y - 5}M${x - 15} ${y - 4}L${x + 1} ${y - 32}L${x + 14} ${y - 5}`;
  const arm = `M${x + 17} ${y - 10}L${x - 21} ${y - 56}`;
  land
    .oval(x, y + 6, 32, 3, shade('ink'), 0.4)
    .line(frame, shade('ink'), 7.4)
    .line(arm, shade('ink'), 6.8)
    .line(frame, plain('straw'), 4.2)
    .line(arm, light('straw'), 3.8)
    .disc(x - 22, y - 59, 7, shade('ink'))
    .disc(x - 22, y - 59, 5.2, plain('steel'));
  for (const wheel of [x - 18, x + 17]) {
    land
      .disc(wheel, y, 8, shade('ink'))
      .disc(wheel, y, 5.8, plain('straw'))
      .disc(wheel, y, 2, shade('ink'));
  }
}

function siegeTower(kit: Kit): void {
  const at = (x: number): Point => [x, 396];
  kit.land
    .poly([at(838), [844, 322], [872, 322], at(878)], shade('wood'))
    .poly([at(858), [858, 322], [872, 322], at(878)], plain('wood'))
    .line('M841 372h34M842 348h31M845 372l28 -24M873 372l-28 -24', shade('dark'), 1.6);
  for (let x = 842; x < 874; x += 9) {
    kit.land.rect(x, 317, 5, 6, plain('wood'));
  }
  kit.land.disc(846, 398, 6, shade('dark')).disc(870, 398, 6, shade('dark'));
}

/** O Cerco: duas fileiras diante do morro, as máquinas, as fogueiras e o tiro que cruza o ar. */
export function horde(kit: Kit): void {
  const { land, live } = kit;
  for (let i = 0; i < 46; i++) {
    const x = 250 + i * 15.4 + (i % 3) * 3;
    if (x <= 895 || x >= 985) {
      raider(kit, x, 368 + (i % 4) * 2.2, 0.56, i);
    }
  }
  campfire(kit, 560, 386, 0.7);
  standard(kit, 430, 386, 0.8);
  standard(kit, 790, 388, 0.84);
  siegeTower(kit);
  for (let i = 0; i < 27; i++) {
    const x = 214 + i * 27 + (i % 2) * 7;
    // Um vão para cada máquina: atrás dos saqueadores nenhuma das duas se lia.
    if ((x < 316 || x > 386) && (x < 822 || x > 890)) {
      raider(kit, x, 393 + (i % 3) * 3, 0.92, i + 1);
    }
  }
  catapult(kit, 350, 398);
  campfire(kit, 745, 402, 0.95);
  campfire(kit, 404, 400, 0.85);
  campfire(kit, 262, 396, 0.8);
  kit.glow(566, 214, 17);
  live
    .line('M334 350Q430 170 560 214', `${glowing('ember')} dash`, 1.6, 0.5)
    .disc(562, 214, 4, glowing('lamp'));
  land.rect(0, 0, 1200, 480, glowing('warpaint'), 0.05);
}
