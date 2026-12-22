import { glowing, half, plain, shade } from '../panorama/kit';
import { d, Pen, type Point } from '../panorama/pen';
import type { SiegeKit } from './kit';
import type { Standard } from './types';

/**
 * A Horda vista de perto, e o que ela larga no campo. São figuras de cada momento, sempre as
 * mesmas: a composição real das ondas não chega aqui.
 */

/** Um saqueador de costas: `s` = 1 dá 62 de altura. Devolve onde arde a tocha dele, se leva uma. */
function drawRaider(
  pen: Pen,
  x: number,
  y: number,
  s: number,
  kind: number,
  near: boolean,
): Point | null {
  const v = (value: number) => value * s;
  let torch: Point | null = null;
  pen.oval(x, y + v(1), v(17), v(3.4), shade('ink'), 0.3);
  // A arma, por trás do braço.
  if (kind === 0 || kind === 3) {
    pen
      .line(d`M${x + v(15)} ${y - v(2)}L${x + v(18)} ${y - v(74)}`, shade('dark'), v(2.2))
      .poly([[x + v(15), y - v(73)], [x + v(18.4), y - v(88)], [x + v(21), y - v(73)]], plain('steel')); // prettier-ignore
  } else if (kind === 1) {
    pen
      .line(d`M${x + v(12)} ${y - v(24)}L${x + v(19)} ${y - v(70)}`, shade('dark'), v(2.6))
      .area(
        d`M${x + v(17)} ${y - v(70)}q${v(14)} ${-v(5)} ${v(15)} ${v(9)}q${-v(8)} ${-v(2)} ${-v(17)} ${v(4)}Z`,
        plain('steel'),
      );
  } else if (kind === 2) {
    torch = [x - v(18), y - v(66)];
    pen.line(d`M${x - v(13)} ${y - v(26)}L${torch[0]} ${torch[1]}`, shade('wood'), v(3));
  }
  pen
    .rect(x - v(7.5), y - v(12), v(6), v(12), shade('ink'))
    .rect(x + v(1.5), y - v(12), v(6), v(12), shade('ink'));
  const cape = ['dark', 'ink', 'ox', 'ink', 'warpaint'][kind]!;
  pen.area(
    d`M${x - v(13)} ${y - v(7)}Q${x - v(17)} ${y - v(30)} ${x - v(11)} ${y - v(42)}Q${x} ${y - v(49)} ${x + v(11)} ${y - v(42)}Q${x + v(17)} ${y - v(30)} ${x + v(13)} ${y - v(7)}L${x + v(8)} ${y - v(10)}L${x + v(3)} ${y - v(5)}L${x - v(3)} ${y - v(9)}L${x - v(8)} ${y - v(4)}Z`,
    shade(cape),
  );
  if (near) {
    pen.line(
      d`M${x - v(6)} ${y - v(38)}Q${x - v(8)} ${y - v(22)} ${x - v(6)} ${y - v(11)}M${x + v(5)} ${y - v(38)}Q${x + v(7)} ${y - v(22)} ${x + v(5)} ${y - v(11)}`,
      shade('ink'),
      v(1.4),
      0.5,
    );
  }
  // A gola de pele e o elmo.
  pen
    .area(
      d`M${x - v(14)} ${y - v(36)}L${x - v(11)} ${y - v(45)}Q${x} ${y - v(52)} ${x + v(11)} ${y - v(45)}L${x + v(14)} ${y - v(36)}L${x + v(10)} ${y - v(38)}L${x + v(7)} ${y - v(33)}L${x + v(3)} ${y - v(37)}L${x} ${y - v(32)}L${x - v(4)} ${y - v(37)}L${x - v(7)} ${y - v(33)}L${x - v(10)} ${y - v(38)}Z`,
      half('ox'),
    )
    .area(
      d`M${x - v(7.6)} ${y - v(45)}Q${x - v(9)} ${y - v(61)} ${x} ${y - v(63)}Q${x + v(9)} ${y - v(61)} ${x + v(7.6)} ${y - v(45)}Q${x} ${y - v(42)} ${x - v(7.6)} ${y - v(45)}Z`,
      shade('steel'),
    )
    .line(
      d`M${x - v(8)} ${y - v(49)}Q${x} ${y - v(46)} ${x + v(8)} ${y - v(49)}M${x} ${y - v(63)}V${y - v(48)}`,
      shade('ink'),
      v(1.8),
    );
  if (kind % 2 === 0) {
    pen.area(
      d`M${x - v(7)} ${y - v(54)}Q${x - v(16)} ${y - v(55)} ${x - v(15)} ${y - v(69)}Q${x - v(11)} ${y - v(60)} ${x - v(5)} ${y - v(60)}ZM${x + v(7)} ${y - v(54)}Q${x + v(16)} ${y - v(55)} ${x + v(15)} ${y - v(69)}Q${x + v(11)} ${y - v(60)} ${x + v(5)} ${y - v(60)}Z`,
      half('cloth'),
    );
  }
  if (kind >= 3) {
    const [cx, cy] = [x - v(1), y - v(25)];
    pen
      .disc(cx, cy, v(12.5), shade('ink'))
      .disc(cx, cy, v(11), shade(kind === 4 ? 'wood' : 'warpaint'))
      .line(
        d`M${cx - v(10)} ${cy}h${v(20)}M${cx} ${cy - v(10)}v${v(20)}`,
        shade('ink'),
        v(1.4),
        0.6,
      )
      .disc(cx, cy, v(3.2), plain('steel'));
  }
  // A luz do fogo recorta um lado.
  pen.line(
    d`M${x + v(11)} ${y - v(42)}Q${x + v(16)} ${y - v(30)} ${x + v(12.4)} ${y - v(9)}M${x + v(4)} ${y - v(61.4)}Q${x + v(8.4)} ${y - v(57)} ${x + v(7.8)} ${y - v(47)}`,
    glowing('ember'),
    v(1.3),
    0.85,
  );
  return torch;
}

/** Um saqueador de perto; a chama da tocha se mexe. */
export function raider(kit: SiegeKit, x: number, y: number, s: number, kind: number): void {
  const torch = drawRaider(kit.land, x, y, s, kind, true);
  if (torch !== null) {
    kit.flame(torch[0], torch[1], 1.05 * s);
  }
}

export type Fighter = readonly [x: number, y: number, s: number, kind: number];

/** Uma fileira ao longe, em poucas peças: os de mesma figura se juntam. */
export function mob(kit: SiegeKit, row: readonly Fighter[]): void {
  const torches: (readonly [Point, number])[] = [];
  for (const kind of [1, 3, 0, 4, 2]) {
    kit.crowd(() => {
      row
        .filter((fighter) => fighter[3] === kind)
        .forEach(([x, y, s]) => {
          const torch = drawRaider(kit.land, x, y, s, kind, false);
          if (torch !== null) {
            torches.push([torch, s]);
          }
        });
    });
  }
  torches.forEach(([[x, y], s]) => kit.ember(x, y, 1.05 * s));
}

/** Uma fera de perfil; `side` 1 olha para a direita. */
export function beast(
  kit: SiegeKit,
  x: number,
  y: number,
  s: number,
  side: 1 | -1,
  running: boolean,
): void {
  const { land } = kit;
  land.group(d`transform="translate(${x} ${y}) scale(${s * side} ${s})"`, () => {
    land.oval(-2, 1, 40, 4, shade('ink'), 0.3);
    land.area(
      running
        ? 'M14 -22L36 -8L46 -7L44 -2L33 -3L10 -13ZM-22 -20L-40 -10L-52 -12L-53 -7L-40 -4L-16 -13Z'
        : 'M8 -20L12 -4L10 0H18L20 -18ZM-20 -20L-14 -8L-17 0H-9L-8 -16Z',
      shade('ink'),
    );
    land
      .area(
        running
          ? 'M-34 -26Q-50 -40 -66 -34Q-54 -30 -48 -22Q-40 -16 -33 -17L-40 -8L-30 0L-26 -4L-30 -9L-16 -15Q0 -11 14 -17L22 -9L34 -12L36 -8L40 -14L26 -18Q32 -22 33 -29L45 -29L51 -34L42 -39L35 -46L33 -53L28 -47Q14 -42 4 -39Q-20 -36 -34 -26Z'
          : 'M-32 -27Q-44 -28 -50 -12Q-52 -4 -58 -2Q-44 0 -41 -12Q-38 -18 -33 -19L-34 -10L-28 -4L-30 0H-21L-20 -10L-16 -15Q0 -11 14 -16L20 -12L19 0H28L27 -12L28 -20Q34 -24 34 -31L45 -31L51 -36L43 -41L36 -48L34 -55L28 -49Q14 -43 4 -40Q-22 -37 -32 -27Z',
        shade('pane'),
      )
      .area(
        'M28 -49L22 -43L14 -45L10 -39L0 -41L-4 -36L-14 -37L-18 -32Q0 -36 26 -38Z',
        shade('ox'),
        0.9,
      )
      .line('M45 -30L38 -31', shade('ink'), 1.4)
      .line('M-30 -28Q-18 -37 4 -40M34 -54L36 -48', 'p-orb tw', 1.2, 0.5)
      .disc(37, -40, 7, kit.url('f'), 0.9)
      .poly([[34, -39.5], [38, -42], [40, -39.5], [37, -38.4]], glowing('lamp')); // prettier-ignore
  });
}

/** Um par de olhos no escuro da mata. */
export function eyes(kit: SiegeKit, x: number, y: number, s: number): void {
  const eye = (side: 1 | -1): Point[] => [
    [x + side * 5 * s, y - s],
    [x + side * 2 * s, y - 1.6 * s],
    [x + side * 1.6 * s, y + 1.2 * s],
  ];
  kit.land
    .disc(x, y, 11 * s, kit.url('f'), 0.55)
    .poly(eye(-1), glowing('lamp'))
    .poly(eye(1), glowing('lamp'));
}

/** A torre de assalto, com dois fogos no alto. */
export function siegeTower(kit: SiegeKit, x: number, y: number, s: number): void {
  const { land } = kit;
  const at = (points: readonly Point[]): Point[] => points.map(([a, b]) => [x + a * s, y + b * s]);
  land
    .poly(at([[-34, 0], [-26, -150], [26, -150], [34, 0]]), shade('dark'))
    .poly(at([[4, 0], [4, -150], [26, -150], [34, 0]]), shade('wood')); // prettier-ignore
  let boards = '';
  for (let i = 14; i < 150; i += 17) {
    const reach = (33.5 - i * 0.05) * s;
    boards += d`M${x - reach} ${y - i * s}H${x + reach}`;
  }
  land
    .line(boards, shade('ink'), 1.6 * s, 0.7)
    .line(
      d`M${x - 30 * s} ${y - 74 * s}L${x + 28 * s} ${y - 146 * s}M${x - 27 * s} ${y - 146 * s}L${x + 30 * s} ${y - 74 * s}`,
      shade('ink'),
      4 * s,
    );
  for (let i = 0; i < 5; i++) {
    land.rect(x + (-28 + i * 12) * s, y - 160 * s, 7 * s, 12 * s, shade('wood'));
  }
  if (kit.winter) {
    land.line(d`M${x - 28 * s} ${y - 161 * s}H${x + 28 * s}`, plain('snow'), 2.4 * s);
  }
  for (const wheel of [x - 24 * s, x + 24 * s]) {
    land
      .disc(wheel, y, 13 * s, shade('ink'))
      .disc(wheel, y, 9 * s, half('wood'))
      .disc(wheel, y, 3 * s, shade('ink'));
  }
  kit.flame(x - 14 * s, y - 158 * s, 1.5 * s);
  kit.flame(x + 16 * s, y - 158 * s, 1.3 * s);
}

/** O aríete coberto, a caminho do portão. */
export function ram(kit: SiegeKit, x: number, y: number): void {
  const { land } = kit;
  land
    .oval(x, y + 4, 60, 6, shade('ink'), 0.4)
    .line(
      d`M${x - 44} ${y}L${x - 20} ${y - 42}L${x + 34} ${y - 42}L${x + 50} ${y}`,
      shade('wood'),
      5,
    )
    .poly([[x - 50, y - 32], [x - 28, y - 52], [x + 36, y - 52], [x + 58, y - 32]], half('ox')); // prettier-ignore
  if (kit.winter) {
    land.line(d`M${x - 28} ${y - 52}H${x + 36}`, plain('snow'), 3);
  }
  land
    .line(d`M${x - 66} ${y - 18}H${x + 52}`, shade('dark'), 11)
    .area(d`M${x - 66} ${y - 25}h-10l-10 7l10 7h10Z`, plain('steel'));
}

/* --- O que fica no campo ----------------------------------------------------- */

export function ladder(kit: SiegeKit, x: number, y: number, length: number, lean: number): void {
  const { land } = kit;
  let rungs = '';
  for (let i = 8; i < length - 4; i += 11) {
    rungs += `M-7 ${-i}H7`;
  }
  land.group(`transform="translate(${x} ${y}) rotate(${lean})"`, () =>
    land
      .line(`M-7 0V${-length}M7 0V${-length}`, shade('wood'), 3.4)
      .line(rungs, plain('wood'), 2.6),
  );
}

export function spear(kit: SiegeKit, x: number, y: number, lean: number, length = 54): void {
  const { land } = kit;
  land.group(
    `transform="translate(${x} ${y}) rotate(${lean})"`,
    () =>
    land
      .line(`M0 0V${-length}`, shade('wood'), 2.4)
      .poly([[-3.4, -length], [0, -length - 13], [3.4, -length]], plain('steel')), // prettier-ignore
  );
}

export function shield(kit: SiegeKit, x: number, y: number, s: number): void {
  kit.land
    .oval(x, y, 15 * s, 6 * s, shade('ink'))
    .oval(x, y - 1.6 * s, 14 * s, 5.4 * s, half('warpaint'))
    .oval(x, y - 2 * s, 4 * s, 1.8 * s, plain('steel'));
}

export function crow(kit: SiegeKit, x: number, y: number, s: number): void {
  kit.land.area(
    d`M${x - 9 * s} ${y - 4 * s}Q${x - 4 * s} ${y - 6 * s} ${x} ${y}Q${x + 4 * s} ${y - 7 * s} ${x + 10 * s} ${y - 4 * s}Q${x + 4 * s} ${y - s} ${x + s} ${y + 3 * s}Q${x - 3 * s} ${y - s} ${x - 9 * s} ${y - 4 * s}Z`,
    shade('ink'),
  );
}

/* --- O estandarte -------------------------------------------------------------- */

/** O estandarte do rival, de pé ou caído. A base da haste fica em (x, y). */
export function standard(x: number, y: number, s: number, fallen = false): Standard {
  const [pole, cloth] = [new Pen(), new Pen()];
  pole
    .line('M0 6V-150', shade('ink'), 5)
    .line('M1 6V-150', plain('dark'), 2)
    .line('M-34 -138H34', shade('ink'), 4.6)
    .line('M-34 -139H34', plain('wood'), 1.8)
    .poly([[-5, -150], [0, -168], [5, -150], [0, -145]], plain('steel'))
    .poly([[0, -168], [5, -150], [0, -145]], shade('steel')); // prettier-ignore
  if (fallen) {
    cloth.area(
      'M-30 -137H30V-62L20 -72L15 -48L4 -70L-2 -58L-9 -74L-18 -52L-23 -70L-30 -64Z',
      plain('warpaint'),
    );
  } else {
    cloth
      .area(
        'M-30 -137H30Q34 -100 29 -52L20 -62L13 -38L4 -56L-4 -34L-12 -56L-20 -42L-29 -58Q-27 -100 -30 -137Z',
        plain('warpaint'),
      )
      .area('M12 -137H30Q34 -100 29 -52L20 -62L15 -46Q24 -90 12 -137Z', shade('warpaint'), 0.75)
      .area('M-30 -137H-20Q-16 -100 -21 -48L-29 -58Q-27 -100 -30 -137Z', shade('warpaint'), 0.5);
  }
  cloth
    .rect(-30, -137, 60, 4, shade('ink'), 0.5)
    .line('M-30 -132l-7 16M30 -132l7 20', shade('gold'), 1.8);
  return {
    at: `translate(${x} ${y}) rotate(${fallen ? 71 : -2}) scale(${s})`,
    fallen,
    pole: pole.toString(),
    cloth: cloth.toString(),
    cover: '',
  };
}
