import { gradients } from '../panorama/gradients';
import { hall, house } from '../panorama/buildings';
import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer, mountain } from '../panorama/nature';
import { d, Pen, seeded } from '../panorama/pen';
import type { PanoramaHour } from '../panorama/types';
import { cloud, ground, heaven, SiegeKit } from '../siege/kit';
import { bell, boat, islet, lantern, mark, person } from './marks';
import type { BellMark, LakeDrawing, LakeSceneProps } from './types';

/** As medidas de cada formato: a cena de celular é outra, e não a larga encolhida. */
const PLANS = {
  wide: { width: 1200, height: 500, moon: 900, feud: 190, hall: 0.94, dock: [250, 540], bell: [690, 384, 1.24], horizon: 206 },
  tall: { width: 480, height: 560, moon: 372, feud: 72, hall: 0.78, dock: [52, 214], bell: [292, 414, 1.12], horizon: 216 },
} as const; // prettier-ignore
type Plan = (typeof PLANS)[keyof typeof PLANS];

const drift = (x: number) => Math.sin(x / 90 + 1);

/** O céu, as serras, a outra margem com a aldeia dela e o feudo no morro. */
function backdrop(kit: SiegeKit, plan: Plan): void {
  const { land } = kit;
  const { width, horizon: s, feud } = plan;
  const wide = width > 600;
  const luck = seeded(7);
  heaven(kit, { width, height: plan.height, horizon: s + 10 }, [plan.moon, 72, 25]);
  for (const [x, y, k, o] of wide
    ? ([[1080, 60, 1.1, 0.5], [640, 46, 0.8, 0.4], [470, 88, 0.6, 0.4]] as const)
    : ([[90, 44, 0.7, 0.45]] as const)) {
    cloud(kit, x, y, k, o);
  } // prettier-ignore
  for (const [x, h, w] of wide
    ? ([[560, 96, 150], [720, 78, 170], [1010, 92, 170], [1150, 70, 180], [420, 104, 150]] as const)
    : ([[210, 116, 110], [330, 128, 100], [440, 112, 110]] as const)) {
    mountain(kit, [x, h, w], s, 'range', 5, 0.3);
  } // prettier-ignore
  land.rect(0, s - 70, width, 74, kit.url('h'), 0.9);
  ground(kit, (x) => s - 14 - 8 * drift(x), width, s + 4, plain('far', 4));
  const first = wide ? 440 : 200;
  kit.crowd(() => {
    for (let i = 0; i < (wide ? 46 : 16); i++) {
      conifer(kit, first + luck() * (width - first), s - 6 - luck() * 8, 0.6 + luck() * 0.5, 4);
    }
  });
  for (const [x, k] of wide
    ? ([[1010, 0.8], [1040, 0.7], [1068, 0.85]] as const)
    : ([[424, 0.7], [450, 0.8]] as const)) {
    house(kit, x, s - 4, k, { roof: 'slate' });
  } // prettier-ignore
  const reach = wide ? 170 : 105;
  ground(
    kit,
    (x) => Math.min(s + 6, s + 3 - 77 / (1 + (Math.abs(x - feud) / reach) ** 4)),
    wide ? 470 : 215,
    s + 6,
    plain('mid', 2),
  );
  // O Salão nas duas folhas: as bandeiras dele se mexem, e têm de cair no mesmo lugar.
  const seat = `transform="translate(${Math.round(feud - 601 * plan.hall)} ${Math.round(s - 70 - 262 * plan.hall)}) scale(${plan.hall})"`;
  land.group(seat, () => kit.live.group(seat, () => hall(kit)));
  for (const [x, y, k, roof] of wide
    ? ([[86, -26, 1.1, 'red'], [285, -30, 1.15, 'slate'], [318, -12, 1.2, 'red'], [40, -8, 1.3, 'thatch'], [120, -6, 1.3, 'slate'], [250, -4, 1.35, 'thatch']] as const)
    : ([[20, -10, 1.1, 'red'], [128, -18, 1, 'slate'], [70, -6, 1.1, 'thatch']] as const)) {
    house(kit, x, s + y, k, { roof });
  } // prettier-ignore
  for (const [x, y, k] of wide
    ? ([[360, 4, 2.2], [388, 8, 1.7], [12, 10, 2.8]] as const)
    : ([[176, 4, 1.7]] as const)) {
    conifer(kit, x, s + y, k, 1);
  } // prettier-ignore
}

/** O cais, com o barco amarrado e o vigia na ponta. */
function dock(kit: SiegeKit, plan: Plan): void {
  const { land } = kit;
  const s = plan.horizon;
  const [from, to] = plan.dock;
  const wide = plan.width > 600;
  for (let x = from + 18; x <= to; x += wide ? 56 : 48) {
    land.rect(x - 4, s + 4, 8, 92, shade('wood', 1)).rect(x - 4, s - 6, 8, 20, plain('wood'));
  }
  land
    .rect(from, s - 1, to - from, 9, plain('wood'))
    .rect(from, s + 7, to - from, 4, shade('dark'));
  let planks = '';
  for (let x = from + 10; x < to; x += 14) {
    planks += d`M${x} ${s - 1}v8`;
  }
  land.line(planks, shade('wood'), 1.2);
  const moored = wide ? 414 : 128;
  boat(kit, moored, s + 21, wide ? 1.05 : 0.9);
  land.line(d`M${moored + 30} ${s + 8}q16 12 28 -8`, light('log'), 1.5);
  const x = to - 26;
  person(kit, x, s, wide ? 1.12 : 1.04, 'wine');
  land.line(d`M${x + 5} ${s - 27}L${x + 17} ${s - 38}`, shade('dark'), 2.4);
  lantern(kit, x + 17, s - 28, 1.05);
  let shine = '';
  for (let i = 0; i < 4; i++) {
    shine += d`M${x + 8 + i} ${s + 15 + i * 5}h${18 - i * 3}`;
  }
  land.line(shine, glowing('ember'), 1.6, 0.6);
}

/** As argolas na água, a única coisa que se mexe. */
export function rings(kit: SiegeKit, x: number, y: number, s: number): void {
  [16, 34, 56, 82, 112].forEach((r, i) => {
    const w = r * s;
    kit.live.group(`class="pan-glint g${i % 3}"`, () =>
      kit.live.line(
        d`M${x - w} ${y}a${w} ${w * 0.13} 0 1 0 ${2 * w} 0a${w} ${w * 0.13} 0 1 0 ${-2 * w} 0`,
        'p-orb tw',
        (2 - i * 0.24) * Math.max(s, 0.6),
        Math.round((0.95 - i * 0.16) * 100) / 100,
      ),
    );
  });
}

const FISH = 'M-20 0Q-6 -11 14 -4L24 -10L21 0L24 10L14 4Q-6 11 -20 0Z';

/** A noite da primeira folha: o vigia em cima, a água em corte e o sino embaixo. */
function night(kit: SiegeKit, plan: Plan): void {
  const { land, live } = kit;
  const { width: w, height: h, horizon: s, moon } = plan;
  const [bx, by, z] = plan.bell;
  const wide = w > 600;
  const luck = seeded(11);
  const top = s + 34;
  land.rect(0, s, w, 34, kit.url('w'));
  const bank = wide ? 440 : 190;
  land.area(
    d`M0 ${s - 2}H${bank}Q${bank * 0.9} ${s + 8} ${bank * 0.75} ${s + 7}T0 ${s + 14}Z`,
    shade('verge'),
  );
  let trail = '';
  for (let i = 0; i < 10; i++) {
    trail += d`M${moon - 30 + i * 2.4} ${s + 3 + i * 3.2}h${60 - i * 4.6}`;
  }
  land.line(trail, 'p-orb tw', 1.8, 0.6);
  // O corte da água, e a luz da lua que desce por ele.
  land.rect(0, top, w, h - top, kit.url('deep')).line(d`M0 ${top}H${w}`, 'p-orb tw', 1.4, 0.4);
  for (const [a, b, o] of [[-60, 90, 0.1], [40, 60, 0.13], [130, 80, 0.08], [-170, 60, 0.07]] as const) {
    land.poly([[moon + a * 0.6, top], [moon + (a + b) * 0.6, top], [bx + a * 0.9 + b * 1.6, h], [bx + a * 0.9 - b * 0.4, h]], 'p-orb tw', o);
  } // prettier-ignore
  // O som, que chega primeiro.
  for (let i = 0; i < 5; i++) {
    const r = (74 + i * 30) * z;
    live.line(
      d`M${bx - r * 0.8} ${by - r * 0.6}A${r} ${r} 0 0 1 ${bx + r * 0.8} ${by - r * 0.6}`,
      'p-orb tw',
      2,
      Math.round((0.34 - i * 0.06) * 100) / 100,
    );
  }
  land.disc(bx, by, 170 * z, kit.url('g'), 0.55);
  kit.glow(bx, by + 24, 120 * z, 0.35);
  bell(kit, bx, by, z, 1);
  land.group(`transform="translate(${bx} ${by}) scale(${z})"`, () =>
    land
      .area('M4 -50Q27 -40 28 0Q30 32 46 48Q24 40 19 4Q18 -34 4 -50Z', glowing('lamp'), 0.26)
      .area('M-24 -24Q-16 -42 0 -50Q8 -10 14 52Q-20 55 -44 47Q-26 26 -24 -24Z', glowing('gold'), 0.42),
  ); // prettier-ignore
  // Daqui para baixo não se vê, de propósito: o que há no fundo é assunto das folhas.
  land.rect(0, by + 30 * z, w, h - by - 30 * z, kit.url('murk'));
  for (let i = 0; i < (wide ? 26 : 13); i++) {
    land.disc(luck() * w, top + 24 + luck() * (h - top - 30), 0.8 + luck() * 1.6, 'p-orb tw', 0.28);
  }
  for (let i = 0; i < 9; i++) {
    land.disc(bx + 40 * z + Math.sin(i) * 8, by + 10 - i * 16, 1.5 + (i % 3) * 0.9, 'p-orb tw', 0.42); // prettier-ignore
  }
  for (const [x, y, k, side] of wide
    ? ([[470, 310, 1, 1], [500, 332, 0.75, 1], [446, 338, 0.7, 1], [930, 384, 1.15, -1], [1012, 292, 0.8, -1], [240, 392, 1.1, 1]] as const)
    : ([[96, 330, 0.9, 1], [70, 354, 0.7, 1], [420, 334, 0.8, -1]] as const)) {
    land.group(`transform="translate(${x} ${y}) scale(${k * side} ${k})"`, () =>
      land.area(FISH, shade('steel', 4)).disc(-12, -1.6, 1.4, 'p-orb tw'),
    );
  } // prettier-ignore
  // A margem de cá, debaixo da água.
  const edge = wide ? 300 : 92;
  land
    .area(
      wide
        ? d`M0 ${top}H300Q318 ${top + 60} 236 ${top + 120}T90 ${h}H0Z`
        : d`M0 ${top}H92Q104 ${top + 70} 60 ${top + 150}T10 ${h}H0Z`,
      shade('dark', 1),
    )
    .area(d`M0 ${top}H${edge}L${edge - 8} ${top + 10}Q${edge / 2} ${top + 16} 0 ${top + 8}Z`, half('soil', 1)); // prettier-ignore
  for (let i = 0; i < (wide ? 16 : 6); i++) {
    land.oval(luck() * (wide ? 230 : 60), top + 26 + luck() * (h - top - 40), 9 + luck() * 15, 4 + luck() * 5, i % 3 ? shade('soil') : half('dark'), 0.8); // prettier-ignore
  }
  const weeds = (from: number, count: number, step: number) => {
    for (let i = 0; i < count; i++) {
      const tall = 40 + luck() * 60;
      land.line(
        d`M${from + i * step} ${h + 6}q${-9 + luck() * 18} ${-tall * 0.4} -2 ${-tall * 0.62}t${3 + luck() * 6} ${-tall * 0.4}`,
        i % 2 ? shade('conifer', 2) : plain('conifer', 3),
        3.6 - luck() * 1.4,
      );
    }
  };
  weeds(wide ? 40 : 6, wide ? 11 : 5, wide ? 15 : 9);
  weeds(wide ? 1050 : 430, wide ? 10 : 5, wide ? 16 : 11);
  dock(kit, plan);
  rings(kit, bx, s + 17, 1);
  reeds(kit, wide ? 1130 : 440, top + 3, wide ? 9 : 6, 1);
}

function reeds(kit: SiegeKit, x0: number, y: number, count: number, s: number): void {
  const luck = seeded(23);
  for (let i = 0; i < count; i++) {
    const x = x0 + i * 8 * s;
    const h = (36 + luck() * 30) * s;
    kit.land.line(d`M${x} ${y}q2 ${-h / 2} ${3 + luck() * 5} ${-h}`, shade('verge'), 2.4 * s);
    if (i % 2) {
      kit.land.line(d`M${x + 4} ${y - h}v${-10 * s}`, shade('dark'), 4.4 * s);
    }
  }
}

/** A luz de cada lugar, quando o lago já respondeu. */
const HOURS: Partial<Record<BellMark, PanoramaHour>> = {
  gate: 'day',
  belfry: 'night',
  raft: 'dusk',
};

/** Onde cada marca fica, de perto: x, y e a escala, em cada formato. */
const SEATS: Record<BellMark, Record<LakeSceneProps['size'], readonly [number, number, number]>> = {
  gate: { wide: [850, 396, 1.45], tall: [318, 420, 1.12] },
  belfry: { wide: [850, 470, 1.62], tall: [330, 520, 1.5] },
  raft: { wide: [760, 372, 1.35], tall: [270, 400, 1.12] },
  ducks: { wide: [262, 440, 1.15], tall: [116, 506, 0.86] },
  silentTower: { wide: [330, 474, 1.32], tall: [92, 528, 1.02] },
  receipts: { wide: [300, 474, 1.4], tall: [92, 530, 1.14] },
};

/** O lago depois do final: o mesmo lugar, inteiro. O que fica na frente dos reflexos é outra folha. */
function after(
  kit: SiegeKit,
  plan: Plan,
  size: LakeSceneProps['size'],
  marks: readonly BellMark[],
): Pen {
  const { live } = kit;
  const water = kit.land;
  const { width: w, height: h, horizon: s, moon } = plan;
  const wide = size === 'wide';
  const luck = seeded(17);
  water.rect(0, s, w, h - s, kit.url('w'));
  water.area(d`M0 ${s - 2}H${wide ? 440 : 190}Q${wide ? 380 : 160} ${s + 12} 0 ${s + 18}Z`, shade('verge')); // prettier-ignore
  live.group('class="pan-glint g0"', () => {
    for (let i = 0; i < 12; i++) {
      live.line(d`M${moon - 34 + i * 2} ${s + 6 + i * 8}h${68 - i * 4}`, 'p-orb tw', 2, 0.5);
    }
  });
  for (let i = 0; i < (wide ? 34 : 16); i++) {
    const y = s + 16 + luck() * (h - s - 90);
    live.group(`class="pan-glint g${i % 3}"`, () =>
      live.line(d`M${luck() * w} ${y}h${14 + (y - s) * 0.22 + luck() * 20}`, 'p-glint tw', 1.6, 0.5),
    ); // prettier-ignore
  }
  const land = new Pen();
  kit.land = land;
  const spot = wide ? ([520, s + 60, 0.95] as const) : ([150, s + 74, 0.74] as const);
  islet(kit, spot[0], spot[1], spot[2]);
  const near = (x: number) =>
    h - (wide ? 64 : 66) + 12 * Math.sin(x / 110 + 0.6) + 5 * drift(x * 3);
  if (marks.includes('gate')) {
    // A água baixou: o caminho de pedras até a ilhota.
    const [gx, gy, k] = SEATS.gate[size];
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      const x = spot[0] + 86 * spot[2] + t * (gx - 86 * k - spot[0] - 86 * spot[2] - 6);
      const y = spot[1] + 6 + t * (gy - 40 * k - spot[1]) + (i % 2) * 5;
      land
        .oval(x, y + 3, 13 + t * 9, 5 + t * 2, shade('ink'), 0.3)
        .oval(x, y, 12 + t * 9, 4.6 + t * 2, light('rock'));
    }
    // O rio sai por ela: a margem se abre dos dois lados.
    ground(kit, near, w, h, shade('verge'));
    land
      .area(d`M${gx - 40 * k} ${gy + 34 * k}Q${gx - 60 * k} ${h - 20} ${gx - 90 * k} ${h}H${gx + 70 * k}Q${gx + 36 * k} ${h - 20} ${gx + 40 * k} ${gy + 34 * k}Z`, kit.url('w'))
      .area(d`M${gx + 40 * k} ${gy - 30 * k}Q${gx + 150 * k} ${gy - 44 * k} ${w} ${gy - 34 * k}V${h}H${gx + 70 * k}Q${gx + 34 * k} ${h - 20} ${gx + 40 * k} ${gy + 34 * k}Z`, plain('near')); // prettier-ignore
  } else if (marks.includes('raft')) {
    const [x, y, k] = SEATS.raft[size];
    land.line(d`M${x - 70 * k} ${y - 6 * k}Q${x - 220 * k} ${y + 26 * k} ${wide ? 150 : -10} ${near(150) + 8}M${x + 74 * k} ${y - 4 * k}Q${x + 170 * k} ${y - 20 * k} ${wide ? 1070 : 470} ${s + 2}`, light('straw'), 2.4); // prettier-ignore
  }
  if (!marks.includes('gate')) {
    ground(kit, near, w, h, shade('verge'));
  }
  const cut = marks.includes('gate') ? SEATS.gate[size][0] - 100 * SEATS.gate[size][2] : w;
  ground(kit, (x) => near(x) + 5, cut, h, plain('near'));
  for (let i = 0; i < (wide ? 70 : 34); i++) {
    const x = luck() * cut;
    land.line(d`M${x} ${near(x) + 10 + luck() * 50}q1 -6 ${4 - luck() * 6} -11`, i % 3 ? plain('verge') : light('near'), 1.8); // prettier-ignore
  }
  reeds(kit, wide ? 20 : 4, near(20) + 8, wide ? 8 : 4, 1.1);
  for (const name of marks) {
    mark(kit, name, ...SEATS[name][size]);
  }
  if (marks.includes('belfry')) {
    const [x, y, k] = SEATS.belfry[size];
    person(kit, x - 78 * k, y + 4, k * 0.95, 'purple');
    land.line(d`M${x - 66 * k} ${y + 4}l${5 * k} ${-52 * k}`, shade('wood'), 4);
  } else if (marks.includes('gate')) {
    const [x, y, k] = SEATS.gate[size];
    person(kit, x + 64 * k, y - 50 * k, k * 0.86, 'green');
  }
  kit.land = water;
  return land;
}

export const lakeKey = ({ size, marks }: LakeSceneProps) => `${size} ${marks.join(' ')}`;

const deep = (id: string) =>
  `<linearGradient id="${id}-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-deep1"/><stop offset=".55" class="st-deep2"/><stop offset="1" class="st-deep3"/></linearGradient><linearGradient id="${id}-murk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-deep3" stop-opacity="0"/><stop offset=".75" class="st-deep3" stop-opacity=".92"/><stop offset="1" class="st-deep3"/></linearGradient></defs>`;

export function drawLake({ size, marks }: LakeSceneProps): LakeDrawing {
  const ended = marks.length > 0;
  const hour = marks.map((name) => HOURS[name]).find((found) => found !== undefined) ?? 'night';
  const season = ended ? 'summer' : 'autumn';
  const id = `lake-${size}`;
  const kit = new SiegeKit(id, { season, hour, mood: 'peace' }, { hall: 6 });
  const plan = PLANS[size];
  backdrop(kit, plan);
  const front = ended ? after(kit, plan, size, marks).toString() : '';
  if (!ended) {
    night(kit, plan);
  }
  return {
    look: `pan-${season} pan-${hour}`,
    viewBox: `0 0 ${plan.width} ${plan.height}`,
    back: gradients(id).replace('</defs>', deep(id)) + kit.land.toString(),
    live: kit.live.toString(),
    front,
  };
}
