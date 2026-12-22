import { hall, house } from '../panorama/buildings';
import { gradients } from '../panorama/gradients';
import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer, mountain } from '../panorama/nature';
import { d, seeded } from '../panorama/pen';
import type { PanoramaMood } from '../panorama/types';
import {
  beast,
  crow,
  eyes,
  type Fighter,
  ladder,
  mob,
  raider,
  ram,
  shield,
  siegeTower,
  spear,
  standard,
} from './horde';
import { cloud, flakes, ground, heaven, type Look, SiegeKit, woods } from './kit';
import type { SiegeDrawing, SiegeMoment, SiegeSceneProps, Standard } from './types';
import { defenses, gapOf, type Plan, PLANS, trestle, WINGS } from './wall';

const MOODS: Record<SiegeMoment, PanoramaMood> = {
  before: 'peace',
  sighted: 'siege',
  beasts: 'siege',
  longNight: 'siege',
  victory: 'peace',
  slain: 'peace',
  fall: 'famine',
};

/** Tudo o que muda o desenho, em texto. Nada que ande com o relógio entra aqui. */
export const siegeKey = (props: SiegeSceneProps): string =>
  [
    props.size,
    props.moment,
    props.hour,
    props.season,
    props.wall,
    `${props.wings.left} ${props.wings.center} ${props.wings.right}`,
    props.hall,
    props.garrison,
    `${props.banner.field} ${props.banner.metal}`,
  ].join('|');

/* --- O fundo: céu, serras, castelo e muralha ---------------------------------- */

function backdrop(kit: SiegeKit, plan: Plan, props: SiegeSceneProps): void {
  const { land } = kit;
  const { width, height, foot, rise, wide } = plan;
  const luck = seeded(33);
  const [top, middle] = [foot - rise, width / 2];
  const storm = props.moment === 'longNight';
  const look: Look = { width, height, horizon: foot };
  const orb =
    props.hour === 'dawn'
      ? ([width * 0.2, top - 38] as const)
      : props.hour === 'dusk'
        ? ([width * 0.8, top - 44] as const)
        : ([width * 0.8, wide ? 62 : 74] as const);
  heaven(kit, look, [...orb, wide ? 24 : 22], storm ? 0.35 : 1);
  if (kit.siege) {
    land.rect(0, 0, width, foot, kit.url('r'), storm ? 0.8 : 1);
  }
  const clouds = wide
    ? [[150, 70, 1.3, 0.7], [470, 46, 0.9, 0.55], [1030, 96, 1.2, 0.7], [800, 40, 0.8, 0.5]]
    : [[90, 90, 0.9, 0.7], [400, 130, 0.8, 0.6], [250, 48, 0.7, 0.45]]; // prettier-ignore
  clouds.forEach(([x, y, s, opacity]) => cloud(kit, x!, y!, s!, opacity!));
  if (storm) {
    for (const [x, y, s] of [[0.2, 0.1, 2], [0.62, 0.06, 2.4], [0.95, 0.14, 1.8]] as const) {
      cloud(kit, x * width, y * height + 20, s * (wide ? 1 : 0.6), 0.8);
    } // prettier-ignore
  }
  const peaks = wide
    ? [[70, 116, 170], [250, 84, 190], [450, 140, 150], [790, 126, 170], [980, 90, 190], [1150, 122, 160]]
    : [[40, 158, 110], [130, 128, 120], [370, 134, 120], [460, 160, 100]]; // prettier-ignore
  peaks.forEach(([x, y, w]) => mountain(kit, [x!, y!, w!], top + 30, 'range', 5, kit.winter ? 0.62 : 0.34)); // prettier-ignore
  land.rect(0, top - 70, width, 110, kit.url('h'), 0.8);
  // O morro e o castelo de sempre, no porte do Salão.
  ground(
    kit,
    (x) =>
      top + 20 - 58 / (1 + (Math.abs(x - middle) / (wide ? 210 : 130)) ** 4) + 3 * Math.sin(x / 30),
    width,
    foot + 6,
    plain('mid', 2),
  );
  woods(kit, wide ? 34 : 12, () => {
    const [x, y, s] = [luck() * width, top + 16 + luck() * 8, 0.8 + luck() * 0.7];
    return Math.abs(x - middle) > (wide ? 250 : 150) ? [x, y, s] : null;
  });
  // Um castelo mais alto recua um pouco, para a bandeira caber no céu.
  const size = (wide ? 1.4 : 1.3) * (props.hall >= 8 ? 0.95 : 1);
  const seat = d`transform="translate(${middle - 601 * size} ${top - 24 - 262 * size}) scale(${size})"`;
  land.group(seat, () => kit.live.group(seat, () => hall(kit)));
  const homes = wide
    ? ([[250, 1.7, 'red'], [330, 1.4, 'thatch'], [430, 1.8, 'slate'], [770, 1.7, 'red'], [866, 1.5, 'thatch'], [955, 1.8, 'slate'], [120, 1.5, 'slate'], [1080, 1.5, 'red']] as const)
    : ([[60, 1.5, 'red'], [132, 1.3, 'slate'], [352, 1.4, 'thatch'], [428, 1.5, 'red']] as const); // prettier-ignore
  homes.forEach(([x, s, roof]) => house(kit, x, top + 22, s, { roof, wall: 'plaster' }));
  if (props.wall !== 'none') {
    breaches(kit, plan, props);
  } else {
    ground(kit, (x) => foot - 52 + 5 * Math.sin(x / 90), width, foot + 6, half('near'));
  }
  defenses(kit, plan, props);
  // O fogo no passadiço.
  const won = props.moment === 'victory' || props.moment === 'slain';
  if (!won && props.hour !== 'day' && props.wall !== 'none') {
    const walk = props.wall === 'stone' ? top : foot - rise * 0.72;
    for (const place of wide ? [0.09, 0.27, 0.73, 0.91] : [0.1, 0.9]) {
      kit.glow(place * width, walk - 4, 74, 0.5);
      kit.flame(place * width, walk - 15, 1.35);
    }
  }
}

/** Por trás de cada brecha há uma rua, e o fogo que chegou a ela. */
function breaches(kit: SiegeKit, plan: Plan, props: SiegeSceneProps): void {
  const { land } = kit;
  const { foot, rise, wide } = plan;
  const top = foot - rise;
  const s = wide ? 1 : 0.7;
  const calm = props.moment === 'victory' || props.moment === 'slain';
  for (const wing of WINGS) {
    if (props.wings[wing] !== 'breached') {
      continue;
    }
    const { middle } = gapOf(plan, wing);
    if (wing !== 'center') {
      land
        .rect(middle - 84 * s, top + 30, 168 * s, rise - 26, half('near'))
        .oval(middle, foot - 6, 80 * s, 10, shade('near'), 0.5);
      house(kit, middle + 44 * s, foot - 26, 1.9 * s, { roof: 'slate', chimney: false });
      house(kit, middle - 16 * s, foot - 8, 2.9 * s, {
        roof: 'red',
        wall: 'timber',
        chimney: false,
      });
      if (!calm) {
        kit.flame(middle - 30 * s, foot - 38, 3 * s);
        kit.flame(middle + 6 * s, foot - 52, 2.4 * s);
        kit.flame(middle + 34 * s, foot - 30, 2 * s);
        kit.glow(middle, foot - 34, 120 * s, 0.7);
      }
    }
    smoke(kit, middle - 6, top - 2, wide ? 1.7 : 1.4, calm ? 0.5 : 0.9);
  }
}

function smoke(kit: SiegeKit, x: number, y: number, s: number, opacity: number): void {
  kit.smoke(x, y, s, true, opacity);
  kit.smoke(x + 4 * s, y - 20 * s, s * 1.1, true, opacity * 0.7);
}

/* --- O campo e quem está nele --------------------------------------------------- */

function field(kit: SiegeKit, plan: Plan, props: SiegeSceneProps): void {
  const { land } = kit;
  const { width, height, foot, wide } = plan;
  const luck = seeded(57);
  const middle = width / 2;
  ground(kit, (x) => foot + 5 + 3 * Math.sin(x / 70), width, height, plain('near'));
  const [west, east] = wide ? [90, 80] : [62, 58];
  land
    .oval(middle, foot + 9, width * 0.5, 7, shade('near'), 0.35)
    .area(
      d`M${middle - 26} ${foot + 4}Q${middle - 34} ${foot + 30} ${middle - west} ${height}H${middle + east}Q${middle + 30} ${foot + 30} ${middle + 24} ${foot + 4}Z`,
      plain('road'),
      0.85,
    )
    .line(
      d`M${middle - 12} ${foot + 8}Q${middle - 18} ${foot + 40} ${middle - west * 0.46} ${height}M${middle + 12} ${foot + 8}Q${middle + 18} ${foot + 40} ${middle + east * 0.45} ${height}`,
      shade('road'),
      3,
      0.4,
    );
  for (let i = 0; i < 7; i++) {
    const [x, y] = [luck() * width, foot + 26 + luck() * (height - foot - 30)];
    land.oval(x, y, 70 + luck() * 60, 5, i % 2 ? shade('near') : light('near'), 0.18);
  }
  if (props.hour !== 'day') {
    kit.glow(middle, foot + 14, wide ? 120 : 84, 0.45);
  }
}

const FOLK = ['red', 'green', 'blue', 'gold', 'purple'];

/** A gente do feudo, de perto. */
function villager(kit: SiegeKit, x: number, y: number, s: number, i: number, staff: boolean): void {
  const { land } = kit;
  const cloak = FOLK[i % FOLK.length]!;
  land
    .oval(x, y, 3.6 * s, s, shade('ink'), 0.28)
    .area(
      d`M${x - 2.8 * s} ${y}L${x - 1.9 * s} ${y - 7.6 * s}Q${x} ${y - 9.6 * s} ${x + 1.9 * s} ${y - 7.6 * s}L${x + 2.8 * s} ${y}Z`,
      plain(cloak),
    )
    .area(
      d`M${x} ${y}V${y - 9 * s}Q${x + s} ${y - 8.8 * s} ${x + 1.9 * s} ${y - 7.6 * s}L${x + 2.8 * s} ${y}Z`,
      shade(cloak),
      0.6,
    )
    .disc(x, y - 10.2 * s, 1.9 * s, plain('skin'))
    .area(
      d`M${x - 2.2 * s} ${y - 9.6 * s}q${0.2 * s} ${-4 * s} ${2.2 * s} ${-4 * s}q${2 * s} 0 ${2.2 * s} ${4 * s}q${-2.2 * s} ${-2 * s} ${-4.4 * s} 0Z`,
      shade(cloak),
    );
  if (staff) {
    land.line(d`M${x + 3.4 * s} ${y}L${x + 4 * s} ${y - 14 * s}`, shade('wood'), 0.9 * s);
  }
}

/** O que uma onda deixa: escudos e lanças. `x` é a fração da largura. */
function leavings(
  kit: SiegeKit,
  plan: Plan,
  shields: readonly (readonly [number, number, number])[],
  spears: readonly (readonly [number, number, number])[],
): void {
  const { width, foot, wide } = plan;
  shields.forEach(([x, y, s]) => shield(kit, x * width, foot + y, s));
  spears.forEach(([x, y, lean]) => spear(kit, x * width, foot + y, lean, wide ? 54 : 44));
}

function trestles(kit: SiegeKit, plan: Plan): void {
  const spots = plan.wide
    ? [[120, 28, 1], [300, 32, 1.05], [900, 32, 1.05], [1085, 28, 1]]
    : [[72, 28, 0.9], [408, 28, 0.9]]; // prettier-ignore
  spots.forEach(([x, y, s]) => trestle(kit, x!, plan.foot + y!, s!));
}

type Stage = (kit: SiegeKit, plan: Plan, props: SiegeSceneProps) => Standard;

/** Falta gente, sobra silêncio: rastros, a última carroça e o estandarte já fincado. */
const before: Stage = (kit, plan) => {
  const { land } = kit;
  const { width, height, foot, wide } = plan;
  trestles(kit, plan);
  for (let i = 0; i < 16; i++) {
    const x = (wide ? 940 : 372) - i * (wide ? 19 : 8) + (i % 2) * 6;
    land.oval(x, height - 12 - i * (wide ? 4.6 : 7), 4 - i * 0.12, 1.8, shade('near'), 0.75);
  }
  const [x, y] = [width / 2 + (wide ? 6 : 4), foot + 34];
  land
    .oval(x, y + 9, 34, 4, shade('ink'), 0.3)
    .area(d`M${x - 21} ${y - 13}q8 -15 20 -11q14 -6 19 11Z`, plain('log'))
    .area(d`M${x - 25} ${y - 14}h48l-5 15h-38Z`, plain('wood'));
  for (const wheel of [x - 15, x + 13]) {
    land
      .disc(wheel, y + 2, 8.6, shade('dark'))
      .disc(wheel, y + 2, 6, plain('road'))
      .line(d`M${wheel - 7} ${y + 2}h14M${wheel} ${y - 5}v14`, shade('dark'), 1.4);
  }
  crow(kit, wide ? 1010 : 418, height - (wide ? 196 : 176), 1.5);
  crow(kit, wide ? 905 : 330, height - (wide ? 216 : 208), 1.1);
  crow(kit, wide ? 1062 : 446, height - 226, 0.9);
  const pines = wide ? [[40, 14, 4.4], [104, 20, 3.1], [1174, 14, 4.2]] : [[20, 14, 3.2]]; // prettier-ignore
  pines.forEach(([at, drop, s]) => conifer(kit, at!, height + drop!, s!));
  return standard(wide ? 972 : 388, height - 8, wide ? 1.12 : 1);
};

/** A primeira onda, com tochas, fora do alcance dos arcos. */
const sighted: Stage = (kit, plan) => {
  const { land } = kit;
  const { width, height, foot, front, scale, wide } = plan;
  const luck = seeded(33);
  trestles(kit, plan);
  const count = wide ? 24 : 11;
  const far = Array.from({ length: count }, (_, i): Fighter => [
    (i + 0.5) * (width / count) + luck() * 10 - 5,
    foot + 38 + luck() * 10,
    scale * 0.42,
    i % 5,
  ]).filter(([x]) => Math.abs(x - width / 2) > 20);
  mob(kit, far);
  ladder(kit, wide ? 214 : 66, foot + 40, 92, 62);
  ladder(kit, wide ? 1000 : 420, foot + 44, 92, -64);
  for (const x of wide ? [470, 740] : [150, 335]) {
    land.line(d`M${x - 14} ${foot + 66}l28 -7M${x - 14} ${foot + 59}l28 7`, shade('wood'), 5);
    kit.glow(x, foot + 50, 70);
    kit.flame(x, foot + 61, 2.3);
  }
  const near = wide
    ? [[92, -26, 0.86, 3], [300, -30, 0.84, 2], [40, 0, 1.08, 4], [148, 6, 1.14, 0], [206, -4, 1, 2], [330, 12, 1.12, 4], [392, 0, 0.98, 1], [742, -28, 0.84, 0], [936, -24, 0.88, 4], [700, 4, 1.08, 2], [888, 10, 1.14, 1], [990, 0, 1.06, 0], [1064, 12, 1.16, 4], [1168, 0, 1.1, 2]]
    : [[96, -26, 0.84, 0], [386, -26, 0.84, 4], [34, 2, 1.06, 4], [330, 4, 1, 2], [440, 8, 1.1, 1]]; // prettier-ignore
  near.forEach(([x, y, s, kind]) => raider(kit, x!, front + y!, scale * s!, kind!));
  return standard(wide ? 474 : 166, height + 2, wide ? 1.24 : 1.12);
};

/** O que a primeira onda deixou, e a mata que avança dos dois lados e olha. */
const beasts: Stage = (kit, plan) => {
  const { height, foot, front, wide } = plan;
  ladder(kit, wide ? 178 : 58, foot + 34, 84, 80);
  ladder(kit, wide ? 505 : 178, foot + 52, 70, -74);
  leavings(
    kit,
    plan,
    [[0.1, 30, 1], [0.32, 44, 0.9], [0.6, 40, 1], [0.86, 36, 0.9], [0.95, 50, 1.1]],
    [[0.2, 38, 22], [0.37, 30, -14], [0.68, 34, 17], [0.79, 46, -24]],
  ); // prettier-ignore
  const pines = wide
    ? [[-10, 10, 5.2], [60, 16, 4.2], [120, 22, 3.2], [1210, 10, 5.4], [1140, 16, 4.2], [1080, 22, 3.1]]
    : [[-6, 12, 4.2], [48, 18, 3], [488, 12, 4.2], [436, 18, 3]]; // prettier-ignore
  pines.forEach(([x, y, s]) => conifer(kit, x!, height + y!, s!));
  const stares = wide
    ? [[24, -52, 1.2], [92, -30, 1], [44, -20, 0.9], [1172, -48, 1.2], [1112, -26, 1], [1186, -18, 0.9]]
    : [[22, -46, 1.1], [54, -18, 0.9], [462, -44, 1.1], [430, -18, 0.9]]; // prettier-ignore
  stares.forEach(([x, y, s]) => eyes(kit, x!, height + y!, s!));
  if (wide) {
    beast(kit, 700, foot + 44, 0.62, -1, true);
    beast(kit, 868, foot + 50, 0.7, -1, true);
    beast(kit, 384, foot + 48, 0.66, 1, true);
    beast(kit, 262, front - 6, 1.32, 1, true);
    beast(kit, 470, front + 4, 1.12, 1, false);
    beast(kit, 968, front, 1.4, -1, true);
    beast(kit, 806, front + 6, 1, -1, false);
  } else {
    beast(kit, 330, foot + 46, 0.6, -1, true);
    beast(kit, 158, foot + 50, 0.6, 1, true);
    beast(kit, 142, front, 1.1, 1, true);
    beast(kit, 352, front - 12, 1.02, -1, true);
  }
  return standard(wide ? 624 : 246, height + 4, wide ? 1.05 : 0.98);
};

/** A última noite: torres, aríete e tochas até o fundo. */
const longNight: Stage = (kit, plan) => {
  const { width, height, foot, front, scale, wide } = plan;
  const luck = seeded(71);
  const count = wide ? 60 : 26;
  const sea = Array.from({ length: count }, (_, i): Fighter => {
    const depth = i / count;
    return [luck() * width, foot + 30 + depth * 26, scale * (0.36 + depth * 0.12), i % 5];
  });
  // Duas fileiras: a de trás primeiro.
  mob(kit, sea.slice(0, count / 2));
  mob(kit, sea.slice(count / 2));
  sea.filter((_, i) => i % 5 === 0).forEach(([x, y]) => kit.ember(x + 8, y - 14 * scale, 0.8));
  siegeTower(kit, wide ? 250 : 88, foot + 74, wide ? 1 : 0.86);
  if (wide) {
    siegeTower(kit, 962, foot + 70, 0.92);
  }
  ram(kit, width / 2 + (wide ? 100 : 104), foot + 58);
  const near = wide
    ? [[78, -24, 0.88, 0], [30, 2, 1.12, 4], [128, 8, 1.16, 2], [186, -6, 1, 3], [362, 8, 1.14, 1], [416, -10, 0.95, 4], [560, 14, 1.12, 0], [760, -22, 0.88, 2], [716, 6, 1.1, 3], [832, 12, 1.18, 4], [1078, 6, 1.12, 1], [1130, -12, 0.96, 0], [1180, 10, 1.18, 2]]
    : [[26, 4, 1.1, 4], [76, 12, 1.12, 0], [330, 0, 1, 3], [394, 10, 1.14, 2], [456, 2, 1.06, 4]]; // prettier-ignore
  near.forEach(([x, y, s, kind]) => raider(kit, x!, front + y!, scale * s!, kind!));
  return standard(wide ? 488 : 176, height + 2, wide ? 1.36 : 1.2);
};

/** A gente que sai a ver, no caminho do portão. */
function onlookers(kit: SiegeKit, plan: Plan): void {
  const people = plan.wide
    ? [[640, 46, 1.7, 0], [676, 56, 1.9, 2], [606, 60, 2, 4], [712, 72, 2.1, 1], [566, 78, 2.2, 3], [660, 92, 2.3, 0]]
    : [[262, 54, 1.6, 0], [292, 66, 1.8, 2], [240, 74, 1.9, 4], [318, 92, 2, 1], [276, 104, 2.1, 3]]; // prettier-ignore
  people.forEach(([x, y, s, cloak], i) =>
    villager(kit, x!, plan.foot + y!, s! * 1.4, cloak!, i % 3 === 0),
  );
}

function wonField(kit: SiegeKit, plan: Plan): void {
  leavings(
    kit,
    plan,
    [[0.12, 40, 1], [0.28, 54, 1.1], [0.71, 46, 1], [0.9, 58, 1.1]],
    [[0.17, 48, 24], [0.34, 40, -15], [0.63, 42, 18], [0.83, 50, -22]],
  ); // prettier-ignore
  ladder(kit, plan.wide ? 870 : 420, plan.foot + 62, 80, -82);
}

/** O rival foi embora: o estandarte some, pequeno, com o que sobrou dos dele. */
const victory: Stage = (kit, plan) => {
  const { land } = kit;
  const { width, foot, scale, wide } = plan;
  wonField(kit, plan);
  // Os rastros vão do portão até a beira da cena.
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    const x = width * (0.56 + 0.44 * t);
    land.oval(x, foot + 34 - 14 * t + (i % 2) * 4, 3.4 - t, 1.5, shade('near'), 0.6);
  }
  const from = wide ? 1010 : 392;
  const retreat = Array.from({ length: wide ? 9 : 5 }, (_, i): Fighter => [
    from + i * (wide ? 21 : 19) + (i % 2) * 5,
    foot + 24 - i * 0.7 + (i % 2) * 4,
    scale * (0.38 - i * 0.012),
    [1, 0, 3, 4, 1][i % 5]!,
  ]);
  mob(kit, retreat);
  onlookers(kit, plan);
  return standard(wide ? 1098 : 436, foot + 25, wide ? 0.42 : 0.4);
};

/** O rival caiu, e o estandarte com ele. */
const slain: Stage = (kit, plan) => {
  const { width, height, foot, rise, wide } = plan;
  wonField(kit, plan);
  onlookers(kit, plan);
  const sky = foot - rise;
  crow(kit, width * 0.32, sky - 60, 1.1);
  crow(kit, width * 0.36, sky - 74, 0.9);
  crow(kit, width * 0.29, sky - 78, 0.8);
  const x = wide ? 330 : 118;
  const cover = new SiegeKit(kit.id, { season: kit.props.season, hour: 'dawn', mood: 'peace' }, {}, true); // prettier-ignore
  cover.land.area(
    d`M${x - 40} ${height}Q${x - 10} ${height - 34} ${x + 34} ${height - 26}T${x + 190} ${height - 14}V${height}Z`,
    kit.winter ? plain('snow') : plain('near'),
  );
  return { ...standard(x, height - 26, wide ? 1.12 : 0.9, true), cover: cover.land.toString() };
};

/** A coluna de quem volta para casa, com uma lanterna na frente. */
const fall: Stage = (kit, plan, props) => {
  const { land } = kit;
  const { width, foot, rise, wide } = plan;
  leavings(
    kit,
    plan,
    [[0.1, 38, 1], [0.24, 58, 1.2], [0.42, 50, 1], [0.69, 56, 1.1], [0.88, 44, 1]],
    [[0.15, 46, 26], [0.3, 38, -19], [0.62, 40, 14], [0.8, 52, -28]],
  ); // prettier-ignore
  if (wide) {
    siegeTower(kit, 1040, foot + 58, 0.86);
  }
  smoke(kit, width * 0.6, foot - rise - 36, 1.8, 0.7);
  smoke(kit, width * 0.78, foot - rise - 6, 1.5, 0.7);
  const people = wide
    ? [[600, 46, 1.55, 3], [612, 60, 1.8, 1], [634, 74, 2, 4], [664, 88, 2.2, 0], [700, 100, 2.4, 2]]
    : [[244, 54, 1.45, 3], [252, 72, 1.7, 1], [270, 90, 1.9, 4], [296, 108, 2.1, 0], [330, 126, 2.3, 2]]; // prettier-ignore
  people.forEach(([x, y, s, cloak], i) => {
    villager(kit, x!, foot + y!, s! * 1.25, cloak!, false);
    if (i === 1 || i === people.length - 1) {
      kit.glow(x! + 4.5 * s!, foot + y! - 8 * s!, 34);
      land.disc(x! + 6 * s!, foot + y! - 8 * s!, 1.6 * s!, glowing('lamp'));
    }
  });
  for (const [x, y, s] of [[0.2, 70, 1.3], [0.25, 88, 1], [0.7, 80, 1.1], [0.55, 100, 0.9]] as const) {
    crow(kit, x * width, foot - rise - y, s);
  } // prettier-ignore
  // O estandarte do rival fica na brecha; sem brecha nas alas, diante da ala esquerda.
  const wing =
    props.wings.left !== 'breached' && props.wings.right === 'breached' ? 'right' : 'left';
  const { middle } = gapOf(plan, wing);
  return standard(middle + (wide ? 18 : 2), foot + 18, wide ? 0.98 : 0.86);
};

const STAGES: Record<SiegeMoment, Stage> = {
  before,
  sighted,
  beasts,
  longNight,
  victory,
  slain,
  fall,
};

/** Quanto cai do céu em cada momento, na cena larga; a alta leva pouco mais da metade. */
const SNOW: Record<SiegeMoment, number> = {
  before: 150,
  sighted: 170,
  beasts: 170,
  longNight: 330,
  victory: 70,
  slain: 70,
  fall: 90,
};

/**
 * A cena inteira: função pura das props, de alguns milissegundos. O fundo e o campo são folhas
 * paradas; o que se mexe (fogo, bandeira, fumaça) fica em folhas próprias, por cima de cada uma.
 */
export function drawSiege(props: SiegeSceneProps): SiegeDrawing {
  const plan = PLANS[props.size];
  const { width, height, foot } = plan;
  const { hour, season, moment } = props;
  const look = { hour, season, mood: MOODS[moment] };
  const feud = { hall: props.hall, banner: props.banner };
  const back = new SiegeKit('siege', look, feud);
  backdrop(back, plan, props);
  const front = new SiegeKit('siege', look, feud);
  field(front, plan, props);
  const held = STAGES[moment](front, plan, props);
  const storm = moment === 'longNight';
  const thick = plan.wide ? 1 : 0.58;
  return {
    look: `pan-${season} pan-${hour} pan-${look.mood}`,
    viewBox: `0 0 ${width} ${height}`,
    back: gradients('siege') + back.land.toString(),
    backLive: back.live.toString(),
    front: front.land.toString(),
    frontLive: front.live.toString(),
    standard: held,
    fall:
      season === 'winter'
        ? flakes(
            { width, height, horizon: foot },
            Math.round(SNOW[moment] * thick),
            storm ? 3.4 : 2.6,
            storm ? Math.round(70 * thick) : 0,
          )
        : '',
  };
}
