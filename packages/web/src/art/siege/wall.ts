import { house, tower } from '../panorama/buildings';
import { half, light, plain, shade } from '../panorama/kit';
import { d, type Point, seeded } from '../panorama/pen';
import type { WingState } from '../panorama/types';
import type { SiegeKit } from './kit';
import type { SiegeSceneProps } from './types';

/** A muralha de perto: cada ala é um terço da cena, em cima da coluna que diz a vida dela. */

export type Plan = {
  width: number;
  height: number;
  /** O pé da muralha, e a altura dela. */
  foot: number;
  rise: number;
  /** Onde uma ala acaba e a outra começa. */
  joints: readonly [number, number, number, number];
  /** O tamanho das figuras, e o chão das que estão na frente. */
  scale: number;
  front: number;
  wide: boolean;
};

export const PLANS: Record<SiegeSceneProps['size'], Plan> = {
  wide: { width: 1200, height: 470, foot: 340, rise: 90, joints: [0, 400, 800, 1200], scale: 1.5, front: 456, wide: true },
  tall: { width: 480, height: 520, foot: 372, rise: 88, joints: [0, 160, 320, 480], scale: 1.35, front: 505, wide: false },
}; // prettier-ignore

export const WINGS = ['left', 'center', 'right'] as const;
const SEEDS = { left: 11, center: 24, right: 37 } as const;

/** O meio da ala, onde uma brecha se abre, e a metade da largura dela. */
export function gapOf(plan: Plan, wing: (typeof WINGS)[number]): { middle: number; reach: number } {
  const index = WINGS.indexOf(wing);
  const [from, to] = [plan.joints[index]!, plan.joints[index + 1]!];
  return {
    middle: (from + to) / 2 + (SEEDS[wing] % 2 ? 14 : -14),
    reach: Math.min((to - from) * 0.27, 74),
  };
}

/** Um soldado do feudo, atrás das ameias. */
function defender(kit: SiegeKit, x: number, y: number, s: number, i: number): void {
  const v = (value: number) => value * s;
  const { land } = kit;
  land
    .line(d`M${x + v(8)} ${y + v(6)}V${y - v(30)}`, half('wood'), v(1.6))
    .poly(
      [
        [x + v(5.6), y - v(29)],
        [x + v(8), y - v(38)],
        [x + v(10.4), y - v(29)],
      ],
      light('steel'),
    ) // prettier-ignore
    .area(
      d`M${x - v(8)} ${y + v(8)}V${y - v(4)}Q${x} ${y - v(12)} ${x + v(8)} ${y - v(4)}V${y + v(8)}Z`,
      i % 3 === 1 ? half(kit.field) : plain(kit.field),
    )
    .disc(x, y - v(11.6), v(4.4), plain('skin'))
    .area(
      d`M${x - v(5.4)} ${y - v(11.4)}Q${x - v(5)} ${y - v(19)} ${x} ${y - v(19.6)}Q${x + v(5)} ${y - v(19)} ${x + v(5.4)} ${y - v(11.4)}Z`,
      plain('steel'),
    )
    .area(
      d`M${x} ${y - v(19.6)}Q${x + v(5)} ${y - v(19)} ${x + v(5.4)} ${y - v(11.4)}H${x}Z`,
      half('steel'),
    );
  if (i % 3 === 2) {
    land
      .line(
        d`M${x - v(8)} ${y - v(16)}Q${x - v(17)} ${y - v(5)} ${x - v(8)} ${y + v(6)}`,
        plain('log'),
        v(1.6),
      )
      .line(d`M${x - v(8)} ${y - v(16)}V${y + v(6)}`, light('cloth'), v(0.6));
  }
}

/** A guarda de uma ala; ninguém fica no vão. */
function watch(
  kit: SiegeKit,
  plan: Plan,
  [from, to]: readonly [number, number],
  top: number,
  count: number,
  seed: number,
  gap: { middle: number; reach: number } | null,
): void {
  const step = (to - from) / Math.max(count, 1);
  kit.crowd(() => {
    for (let i = 0; i < count; i++) {
      const x = from + step * (i + 0.5);
      if (gap === null || Math.abs(x - gap.middle) >= gap.reach + 14) {
        defender(kit, x, top - 10, plan.scale * 0.9, i + seed);
      }
    }
  });
}

/** A neve (ou a terra) encostada no pé da muralha. */
function drift(kit: SiegeKit, from: number, to: number, foot: number): void {
  const span = to - from;
  kit.land.area(
    d`M${from} ${foot + 8}V${foot - 3}Q${from + span * 0.25} ${foot - 11} ${from + span * 0.5} ${foot - 2}T${to} ${foot - 4}V${foot + 8}Z`,
    kit.winter ? plain('snow') : plain('near'),
  );
}

/* --- A muralha de pedra ----------------------------------------------------------- */

function stoneWing(
  kit: SiegeKit,
  plan: Plan,
  [x0, x1]: readonly [number, number],
  state: WingState,
  seed: number,
  gap: { middle: number; reach: number },
): void {
  const { land } = kit;
  const luck = seeded(seed);
  const { foot, rise } = plan;
  const top = foot - rise;
  const steps = 7;
  const open = state === 'breached';
  /** A quebra, dente a dente, do alto ao pé. */
  const edge = (side: 1 | -1): Point[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const reach = gap.reach * (1 - 0.62 * t) + (i % 2 ? 7 : -5) + luck() * 5;
      return [gap.middle + side * reach, top + rise * t];
    });
  const [west, east] = [edge(-1), edge(1)];
  if (open) {
    land
      .poly([[x0, top], ...west, [x0, foot + 4]], plain('stone'))
      .poly([[x1, top], ...east, [x1, foot + 4]], plain('stone'));
    // A espessura do pano, à vista na quebra.
    for (const [points, side] of [[west, 1], [east, -1]] as const) {
      const inner = [...points].reverse().map(([x, y]): Point => [x + side * 11, y]);
      land.poly([...points, ...inner], shade('stone'));
    } // prettier-ignore
  } else {
    land.rect(x0, top, x1 - x0, rise + 4, plain('stone'));
  }
  const solid = (x: number, y: number) => {
    if (!open) {
      return true;
    }
    const i = Math.min(steps, Math.max(0, Math.round(((y - top) / rise) * steps)));
    return x < west[i]![0] - 12 || x > east[i]![0] + 12;
  };
  let joints = '';
  for (let row = 1, y = top + 12; y < foot; y += 12, row++) {
    for (let x = x0 + (row % 2 ? 0 : 13); x < x1; x += 26) {
      if (solid(x + 13, y) && x + 26 <= x1 + 13) {
        joints += d`M${x + 2} ${y}H${Math.min(x + 24, x1)}`;
        joints += luck() < 0.75 ? d`M${x} ${y - 11}v10` : '';
      }
    }
  }
  land.line(joints, shade('stone'), 1.3, 0.5);
  kit.crowd(() => {
    for (let i = 0; i < (x1 - x0) / 16; i++) {
      const [column, row] = [Math.floor(luck() * ((x1 - x0) / 26)), 1 + Math.floor(luck() * 6)];
      const [x, y] = [x0 + column * 26 + (row % 2 ? 0 : 13) + 1, top + row * 12 + 1];
      if (x + 24 < x1 && solid(x + 12, y) && y + 10 < foot) {
        kit.land.rect(x, y, 24, 10, i % 3 ? half('stone') : light('stone'), 0.55);
      }
    }
  });
  // O passadiço e as ameias.
  for (const [from, to] of open
    ? [[x0, west[0]![0]], [east[0]![0], x1]] as const
    : [[x0, x1]] as const) {
    land
      .rect(from, top - 2, to - from, 5, light('stone'))
      .rect(from, top + 3, to - from, 3, shade('stone'), 0.7);
  } // prettier-ignore
  const teeth = Math.round((x1 - x0) / 27);
  kit.crowd(() => {
    for (let i = 0; i < teeth; i++) {
      const x = x0 + ((x1 - x0) / teeth) * (i + 0.2);
      if (!solid(x + 8, top)) {
        continue;
      }
      const worn = state !== 'whole' && (i * 5 + seed) % 7 < 2;
      const h = worn ? 6 : 16;
      kit.land
        .rect(x, top - h - 1, 16.5, h, plain('stone'))
        .rect(x + (kit.sun > 0 ? 0 : 12), top - h - 1, 4.5, h, shade('stone'), 0.6);
      if (!worn && kit.winter) {
        kit.land.area(
          d`M${x - 1.6} ${top - h}q0 -5 5 -5h10q5 0 5 5l-4 1.5l-3 -1l-5 1.8Z`,
          plain('snow'),
        );
      }
    }
  });
  if (state === 'cracked') {
    cracks(kit, x0, x1, top);
  }
}

function cracks(kit: SiegeKit, x0: number, x1: number, top: number): void {
  for (const [place, m] of [[0.32, 1], [0.7, -1]] as const) {
    const x = x0 + (x1 - x0) * place;
    kit.land
      .area(
        d`M${x - 5 * m} ${top + 2}L${x + 5 * m} ${top + 2}L${x + 10 * m} ${top + 17}L${x + 2 * m} ${top + 30}L${x + 11 * m} ${top + 46}L${x + 6 * m} ${top + 57}L${x + 11 * m} ${top + 74}L${x + 3 * m} ${top + 57}L${x + 7 * m} ${top + 46}L${x - 4 * m} ${top + 30}L${x + 5 * m} ${top + 17}Z`,
        shade('ink'),
      )
      .line(
        d`M${x - m} ${top + 29}l${-11 * m} 8l${-3 * m} 10M${x + 9 * m} ${top + 46}l${11 * m} 6`,
        shade('ink'),
        1.6,
      )
      .line(
        d`M${x + 6 * m} ${top + 4}l${5 * m} 13l${-8 * m} 13l${9 * m} 16`,
        light('stone'),
        1,
        0.7,
      );
  } // prettier-ignore
}

/** As pedras (ou os troncos) que caíram diante do vão. */
function rubble(kit: SiegeKit, foot: number, gap: { middle: number; reach: number }): void {
  const { land } = kit;
  const spread = gap.reach / 74;
  const heap = [
    [-34, -8, 1.3, 1], [-8, -12, 1.6, 0], [24, -7, 1.4, 1], [-58, 4, 1.2, 0], [-26, 6, 1.7, 0],
    [8, 5, 1.5, 1], [42, 7, 1.7, 0], [70, 10, 1, 1], [-80, 12, 0.8, 1], [-4, 15, 0.9, 0], [58, 18, 0.7, 0],
  ] as const; // prettier-ignore
  for (const [dx, dy, size, dark] of heap) {
    const [x, y, s] = [gap.middle + dx * spread, foot + dy, size * (0.6 + 0.4 * spread)];
    land.poly(
      [[x - 11 * s, y], [x - 8 * s, y - 11 * s], [x + 5 * s, y - 13 * s], [x + 11 * s, y - 3 * s], [x + 9 * s, y]],
      dark ? shade('stone') : half('stone'),
    ); // prettier-ignore
    if (kit.winter) {
      land.poly(
        [[x - 8 * s, y - 11 * s], [x + 5 * s, y - 13 * s], [x + 2 * s, y - 9 * s], [x - 6 * s, y - 8 * s]],
        plain('snow'),
        0.9,
      ); // prettier-ignore
    }
  }
}

/* --- A paliçada ---------------------------------------------------------------- */

const STAKE = 12;

function stakes(
  kit: SiegeKit,
  [x0, x1]: readonly [number, number],
  foot: number,
  rise: number,
  state: WingState,
  seed: number,
  gap: { middle: number; reach: number },
): void {
  const { land } = kit;
  const luck = seeded(seed);
  const count = Math.round((x1 - x0) / STAKE);
  const missing = (x: number) => state === 'breached' && Math.abs(x - gap.middle) < gap.reach;
  /** Uma ala ferida perde a ponta de dois grupos de estacas. */
  const hurt = (i: number) =>
    state === 'cracked' && [0.3, 0.72].some((at) => Math.abs(i / count - at) < 0.075);
  // As travessas passam por trás das estacas e aparecem onde faltam pontas.
  for (const y of [foot - rise * 0.72, foot - rise * 0.3]) {
    const solid: [number, number][] =
      state === 'breached'
        ? [[x0, gap.middle - gap.reach + 8], [gap.middle + gap.reach - 8, x1]]
        : [[x0, x1]]; // prettier-ignore
    solid.forEach(([from, to]) => land.line(d`M${from} ${y}H${to}`, shade('dark'), 5));
  }
  kit.crowd(() => {
    // Na ordem da tinta: a face escura, a média, a clara, a ponta cortada e a neve.
    for (const tone of [0, 1, 2]) {
      for (let i = 0; i < count; i++) {
        if (i % 3 !== tone) {
          continue;
        }
        const x = x0 + (i + 0.5) * ((x1 - x0) / count);
        const fallen = missing(x);
        const broken = hurt(i);
        const h = fallen ? 7 + luck() * 10 : (broken ? 0.42 + luck() * 0.2 : 1) * rise + luck() * 7;
        const [w, peak] = [STAKE / 2 + 0.4, fallen || broken ? 4 + luck() * 5 : 11];
        const ink = tone === 0 ? shade('wood') : tone === 1 ? half('wood') : plain('wood');
        const lean = fallen || broken ? (luck() - 0.5) * 7 : 0;
        kit.land.poly(
          [[x - w, foot + 4], [x - w, foot - h], [x + lean, foot - h - peak], [x + w, foot - h], [x + w, foot + 4]],
          ink,
        ); // prettier-ignore
        if (fallen || broken) {
          kit.land.poly(
            [[x - w, foot - h], [x + lean, foot - h - peak], [x + w, foot - h], [x, foot - h + 5]],
            light('log'),
          ); // prettier-ignore
        } else if (kit.winter) {
          kit.land.poly(
            [[x - w * 0.86, foot - h + 1], [x, foot - h - peak - 1], [x + w * 0.86, foot - h + 1], [x + 1, foot - h - 3]],
            plain('snow'),
          ); // prettier-ignore
        }
      }
    }
  });
  // As cordas que amarram tudo.
  if (state !== 'breached') {
    land.line(
      d`M${x0} ${foot - rise * 0.5}Q${(x0 + x1) / 2} ${foot - rise * 0.5 + 3} ${x1} ${foot - rise * 0.5}`,
      plain('straw'),
      2,
      0.55,
    );
  } else {
    logs(kit, gap.middle, foot, gap.reach / 74);
  }
}

/** Os troncos da paliçada, no chão. */
function logs(kit: SiegeKit, x: number, foot: number, s: number): void {
  const { land } = kit;
  for (const [dx, dy, length, lean] of [
    [-44, 6, 62, -9], [18, 3, 70, 11], [-10, 14, 58, 4], [50, 14, 46, -16],
  ] as const) {
    land.group(d`transform="translate(${x + dx * s} ${foot + dy}) rotate(${lean}) scale(${s})"`, () => {
      land
        .line(`M${-length / 2} 0H${length / 2}`, shade('wood'), 11)
        .line(`M${-length / 2} -2H${length / 2}`, half('wood'), 5)
        .oval(length / 2 + 3, 0, 4, 5.4, light('log'));
      if (kit.winter) {
        land.line(`M${-length / 2 + 4} -5H${length / 2 - 8}`, plain('snow'), 2.4, 0.9);
      }
    });
  } // prettier-ignore
}

/** Um jirau de madeira com telhado, nas juntas da paliçada. */
function lookout(kit: SiegeKit, x: number, foot: number, h: number, s: number): void {
  const { land, winter } = kit;
  const top = foot - h;
  const w = 17 * s;
  land
    .line(
      d`M${x - w * 1.15} ${foot + 4}L${x - w * 0.8} ${top}M${x + w * 1.15} ${foot + 4}L${x + w * 0.8} ${top}`,
      shade('wood'),
      6 * s,
    )
    .line(
      d`M${x - w} ${foot - h * 0.3}L${x + w * 0.85} ${foot - h * 0.78}M${x + w} ${foot - h * 0.3}L${x - w * 0.85} ${foot - h * 0.78}`,
      half('wood'),
      3.4 * s,
    )
    .rect(x - w * 1.25, top - 16 * s, w * 2.5, 18 * s, half('wood'))
    .rect(x - w * 1.25, top - 16 * s, w * 2.5, 4 * s, light('wood'))
    .rect(x - w, top - 36 * s, 4 * s, 22 * s, shade('wood'))
    .rect(x + w - 4 * s, top - 36 * s, 4 * s, 22 * s, shade('wood'))
    .poly([[x - w * 1.5, top - 34 * s], [x, top - 58 * s], [x + w * 1.5, top - 34 * s]], kit.left(winter ? 'snowroof' : 'thatch'))
    .poly([[x, top - 34 * s], [x, top - 58 * s], [x + w * 1.5, top - 34 * s]], kit.right(winter ? 'snowroof' : 'thatch')); // prettier-ignore
  if (!kit.famine) {
    kit.flag(x, top - 58 * s, kit.field, 1.1 * s);
  }
}

/* --- O portão ------------------------------------------------------------------- */

function gate(kit: SiegeKit, plan: Plan, broken: boolean): void {
  const { land } = kit;
  const { foot, rise } = plan;
  const x = plan.width / 2;
  const top = foot - rise;
  const s = plan.wide ? 1 : 0.64;
  for (const side of [-1, 1]) {
    const cx = x + side * 47 * s;
    tower(kit, cx, foot + 4, 36 * s, rise + 34, { windows: 2 });
    land
      .area(d`M${cx - 9 * s} ${top + 14}h${18 * s}v44l${-9 * s} -9l${-9 * s} 9Z`, plain(kit.field))
      .area(d`M${cx} ${top + 22}l${5 * s} 8l${-5 * s} 10l${-5 * s} -10Z`, plain(kit.metal));
    if (kit.props.hour !== 'day') {
      kit.flame(cx, top - 38, 1.25);
    }
  }
  const [a, b] = [x - 30 * s, x + 30 * s];
  land
    .rect(a, top - 8, b - a, rise + 12, half('stone'))
    .rect(a, top - 10, b - a, 5, light('stone'));
  const tooth = (b - a) / 7;
  for (let i = 0; i < 4; i++) {
    land.rect(a + i * 2 * tooth, top - 22, tooth, 13, plain('stone'));
  }
  if (kit.winter) {
    for (let i = 0; i < 4; i++) {
      land.rect(a + i * 2 * tooth - 1, top - 25, tooth + 2, 4, plain('snow'));
    }
  }
  land.area(
    d`M${a + 5} ${foot + 4}V${top + 40}Q${x} ${top + 8} ${b - 5} ${top + 40}V${foot + 4}Z`,
    shade('ink'),
  );
  if (broken) {
    kit.glow(x, foot - 14, 44 * s, 0.9);
    land.line(
      d`M${a + 9} ${foot + 4}L${x - 3} ${foot - 34}M${x + 4} ${foot + 2}L${b - 10} ${foot - 44}M${a + 12} ${foot - 10}L${b - 14} ${foot - 20}`,
      shade('wood'),
      5,
    );
    return;
  }
  let bars = '';
  for (let i = 1; i < 6; i++) {
    const drop = i === 3 ? 26 : i === 2 || i === 4 ? 29 : 36;
    bars += d`M${a + 5 + ((b - a - 10) / 6) * i} ${foot + 4}V${top + drop}`;
  }
  for (let y = top + 46; y < foot; y += 13) {
    bars += d`M${a + 6} ${y}H${b - 6}`;
  }
  land.line(bars, half('steel'), 2.6);
}

/** O portão da paliçada: duas folhas de tábuas entre dois esteios. */
function woodenGate(kit: SiegeKit, plan: Plan, rise: number, broken: boolean): void {
  const { land } = kit;
  const { foot } = plan;
  const x = plan.width / 2;
  const s = plan.wide ? 1 : 0.7;
  const [w, top] = [38 * s, foot - rise - 6];
  land.rect(x - w, top, 2 * w, rise + 10, shade('ink'));
  if (broken) {
    kit.glow(x, foot - 14, 46 * s, 0.9);
    land
      .line(d`M${x - w + 6} ${foot + 2}L${x - 4} ${foot - 40}M${x + 6} ${foot + 2}L${x + w - 8} ${foot - 34}`, half('wood'), 8 * s)
      .line(d`M${x - w + 10} ${foot - 14}L${x + w - 14} ${foot - 24}`, shade('wood'), 6 * s); // prettier-ignore
  } else {
    for (let i = 0; i < 6; i++) {
      const plank = (2 * w) / 6;
      land.rect(x - w + i * plank + 0.7, top + 8, plank - 1.4, rise, i % 2 ? half('wood') : plain('wood'));
    } // prettier-ignore
    land
      .line(
        d`M${x - w + 3} ${top + 20}H${x - 3}M${x + 3} ${top + 20}H${x + w - 3}M${x - w + 3} ${foot - 12}H${x - 3}M${x + 3} ${foot - 12}H${x + w - 3}`,
        half('steel'),
        4 * s,
      )
      .line(d`M${x} ${top + 8}V${foot + 4}`, shade('ink'), 2.4)
      .disc(x - 5 * s, foot - rise * 0.45, 2.6 * s, plain('steel'))
      .disc(x + 5 * s, foot - rise * 0.45, 2.6 * s, plain('steel'));
  }
  for (const side of [-1, 1]) {
    const cx = x + side * (w + 5 * s);
    land
      .rect(cx - 7 * s, top - 26, 14 * s, rise + 36, half('wood'))
      .rect(cx + (kit.sun > 0 ? -7 : 2) * s, top - 26, 5 * s, rise + 36, shade('wood'))
      .poly([[cx - 7 * s, top - 26], [cx, top - 38], [cx + 7 * s, top - 26]], light('log')); // prettier-ignore
    if (kit.props.hour !== 'day') {
      kit.flame(cx + side * 15 * s, top - 6, 1.1);
    }
  }
  land
    .rect(x - w - 18 * s, top - 12, 2 * w + 36 * s, 11, half('wood'))
    .rect(x - w - 18 * s, top - 12, 2 * w + 36 * s, 3, kit.winter ? plain('snow') : light('wood'))
    .area(d`M${x - 13 * s} ${top - 4}h${26 * s}v${34 * s}l${-13 * s} ${-10 * s}l${-13 * s} ${10 * s}Z`, plain(kit.field))
    .area(d`M${x} ${top + 1}l${6 * s} ${9 * s}l${-6 * s} ${10 * s}l${-6 * s} ${-10 * s}Z`, plain(kit.metal)); // prettier-ignore
}

/* --- Sem muralha ---------------------------------------------------------------- */

/** Uma carroça tombada de lado, com as rodas para o campo. */
function overturned(kit: SiegeKit, x: number, y: number, s: number, side: 1 | -1): void {
  const { land } = kit;
  land.group(d`transform="translate(${x} ${y}) scale(${s * side} ${s})"`, () => {
    land.oval(0, 2, 46, 5, shade('ink'), 0.3).rect(-38, -36, 76, 36, half('wood'));
    for (const row of [-36, -24, -12]) {
      land.rect(-38, row, 76, 2, shade('wood'));
    }
    land
      .line('M-30 -38V0M0 -38V0M30 -38V0', shade('wood'), 3.4)
      .line('M38 -28L64 -44M38 -10L66 -30', shade('wood'), 4);
    for (const [wheel, rise] of [[-20, -18], [21, -20]] as const) {
      land
        .disc(wheel, rise, 15, shade('dark'))
        .disc(wheel, rise, 11, plain('wood'))
        .line(
          `M${wheel - 11} ${rise}h22M${wheel} ${rise - 11}v22M${wheel - 8} ${rise - 8}l16 16M${wheel + 8} ${rise - 8}l-16 16`,
          shade('dark'),
          2.2,
        )
        .disc(wheel, rise, 3.4, shade('dark'));
    } // prettier-ignore
    if (kit.winter) {
      land.area('M-41 -36Q-30 -43 -12 -40T18 -41T41 -36Z', plain('snow'));
    }
  });
}

/** Estacas cruzadas em um tronco: o que segura uma carga. */
export function trestle(kit: SiegeKit, x: number, y: number, s: number): void {
  let legs = '';
  for (const dx of [-24, 0, 24]) {
    legs += d`M${x + (dx - 9) * s} ${y}L${x + (dx + 8) * s} ${y - 26 * s}M${x + (dx + 9) * s} ${y}L${x + (dx - 8) * s} ${y - 26 * s}`;
  }
  kit.land
    .line(legs, shade('wood'), 3.6 * s)
    .line(d`M${x - 38 * s} ${y - 13 * s}H${x + 38 * s}`, plain('wood'), 4.4 * s);
  if (kit.winter) {
    kit.land.line(d`M${x - 36 * s} ${y - 15.6 * s}H${x + 36 * s}`, plain('snow'), 1.8 * s);
  }
}

function barricade(kit: SiegeKit, plan: Plan, guards: number): void {
  const { foot, wide, width } = plan;
  const roofs = ['red', 'slate', 'thatch', 'wine'];
  // As primeiras casas ficam na beira do campo: não há pano que as esconda.
  const homes = wide
    ? [[70, 3.2], [205, 2.7], [325, 3], [455, 2.4], [742, 2.4], [868, 3], [1000, 2.7], [1132, 3.2]]
    : [[42, 2.6], [128, 2.1], [352, 2.1], [440, 2.6]]; // prettier-ignore
  homes.forEach(([x, s], i) =>
    house(kit, x!, foot - 16 - (i % 2) * 8, s!, {
      roof: roofs[i % 4]!,
      wall: i % 3 === 1 ? 'timber' : 'plaster',
      smoke: i % 2 === 0,
    }),
  );
  watch(kit, plan, [wide ? 40 : 10, width / 2 - (wide ? 90 : 46)], foot - 16, guards, 1, null);
  watch(kit, plan, [width / 2 + (wide ? 90 : 46), width - (wide ? 40 : 10)], foot - 16, guards, 2, null); // prettier-ignore
  const carts = wide
    ? [[96, 1.15, 1], [262, 1.05, -1], [430, 1.2, 1], [778, 1.2, -1], [948, 1.05, 1], [1112, 1.15, -1]]
    : [[52, 0.95, 1], [156, 0.95, -1], [330, 0.95, 1], [430, 0.95, -1]]; // prettier-ignore
  const between = wide ? [180, 346, 520, 690, 862, 1030] : [104, 382];
  between.forEach((x) => trestle(kit, x, foot + 6, wide ? 1 : 0.8));
  carts.forEach(([x, s, side]) => overturned(kit, x!, foot + 6, s!, side as 1 | -1));
}

/* --- Tudo junto ----------------------------------------------------------------- */

/** O castelo já está desenhado: aqui vão o que protege o feudo e quem o guarda. */
export function defenses(kit: SiegeKit, plan: Plan, props: SiegeSceneProps): void {
  const { foot, joints, wide } = plan;
  const lost = props.moment === 'fall';
  const guards = props.garrison && !lost ? (wide ? 6 : 3) : 0;
  if (props.wall === 'none') {
    barricade(kit, plan, guards);
    return;
  }
  const stone = props.wall === 'stone';
  const rise = stone ? plan.rise : plan.rise * 0.72;
  WINGS.forEach((wing, i) => {
    const span = [joints[i]!, joints[i + 1]!] as const;
    // No centro quem cede é o portão: o pano fica rachado em volta dele.
    const state = wing === 'center' && props.wings.center === 'breached' ? 'cracked' : props.wings[wing]; // prettier-ignore
    const gap = gapOf(plan, wing);
    const open = state === 'breached';
    const count = guards === 0 || wing !== 'center' ? guards : wide ? guards + 2 : guards - 1;
    watch(kit, plan, span, foot - rise, count, SEEDS[wing], open ? gap : null);
    if (stone) {
      stoneWing(kit, plan, span, state, SEEDS[wing], gap);
    } else {
      stakes(kit, span, foot, rise, state, SEEDS[wing], gap);
    }
    drift(kit, span[0], span[1], foot);
    if (open && stone) {
      rubble(kit, foot, gap);
    }
  });
  const flag = lost ? {} : { flag: kit.field };
  for (const x of [joints[1], joints[2]]) {
    if (stone) {
      tower(kit, x, foot + 5, wide ? 46 : 26, rise + (wide ? 44 : 22), { roof: 'blue', windows: 2, ...flag }); // prettier-ignore
    } else {
      lookout(kit, x, foot, rise + (wide ? 26 : 16), wide ? 1.15 : 0.8);
    }
  }
  if (wide) {
    for (const x of [8, 1192]) {
      if (stone) {
        tower(kit, x, foot + 5, 46, rise + 30, { windows: 2 });
      } else {
        lookout(kit, x, foot, rise + 18, 1.05);
      }
    }
  }
  if (stone) {
    gate(kit, plan, props.wings.center === 'breached');
  } else {
    woodenGate(kit, plan, rise, props.wings.center === 'breached');
  }
}
