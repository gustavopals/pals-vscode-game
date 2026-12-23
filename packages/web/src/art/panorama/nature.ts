import { FULL_MOON, moon } from './charms';
import { glowing, half, type Kit, light, plain, shade } from './kit';
import { d, Pen, type Point, seeded } from './pen';
import type { PanoramaHour } from './types';

/** Onde fica o sol (ou a lua) em cada hora: x, y e raio. */
const ORB: Record<PanoramaHour, readonly [number, number, number]> = {
  dawn: [235, 178, 20],
  day: [872, 130, 19],
  dusk: [872, 186, 25],
  night: [872, 128, 16],
};

const bump = (x: number, middle: number, width: number) => Math.exp(-(((x - middle) / width) ** 2));

/** As linhas do terreno, do fundo para a frente. */
const farHills = (x: number) =>
  224 +
  7 * Math.sin(x / 130 + 1) +
  4 * Math.sin(x / 47) -
  12 * bump(x, 250, 90) -
  13 * bump(x, 985, 80);
const slopes = (x: number) =>
  268 - 32 * bump(x, 120, 170) - 24 * bump(x, 1090, 130) + 4 * Math.sin(x / 60);
const hallHill = (x: number) =>
  332 - 112 / (1 + (Math.abs(x - 600) / 140) ** 4) + 2 * Math.sin(x / 14);
const lowland = (x: number) => 322 + 5 * Math.sin(x / 150) + 3 * Math.sin(x / 61);
const foreground = (x: number) =>
  404 + 6 * Math.sin(x / 120 + 2) - 26 * bump(x, 40, 120) - 20 * bump(x, 1180, 110);

const FLOOR = 420;

function ridge(line: (x: number) => number, from = 0, to = 1200, floor = FLOOR): string {
  let path = `M${from} ${floor}`;
  for (let x = from; x <= to; x += 12) {
    path += d`L${x} ${line(x)}`;
  }
  return `${path}L${to} ${floor}Z`;
}

/* --- Céu ------------------------------------------------------------------- */

export function sky(kit: Kit): string {
  const pen = new Pen();
  const [x, y, r] = ORB[kit.props.hour];
  const phase = kit.props.moon ?? FULL_MOON;
  // O clarão acompanha a lua: metade na cheia, quase nada na nova.
  const glow = 0.5 - 0.1 * Math.abs(phase - FULL_MOON);
  pen.rect(0, 0, 1200, FLOOR, kit.url('s'));
  if (kit.night) {
    for (let i = 0; i < 90; i++) {
      const [starX, starY] = [kit.random() * 1200, kit.random() * 170];
      pen.disc(starX, starY, 0.4 + kit.random() * 0.9, glowing('star'), i % 3 === 0 ? 0.9 : 0.5);
    }
  }
  // Dia nublado (inverno, fome): só a claridade por trás das nuvens.
  if (kit.famine || (kit.winter && kit.props.hour === 'day')) {
    pen.disc(872, 130, 150, kit.url('g'), 0.55);
  } else {
    pen.disc(x, y, r * 8, kit.url('g'), kit.night ? glow : 1);
    if (kit.night) {
      moon(pen, x, y, r, phase);
    } else {
      pen.disc(x, y, r, 'p-orb tw');
    }
  }
  if (kit.siege) {
    pen.rect(0, 0, 1200, FLOOR, kit.url('r'));
  }
  kit.props.year?.sky?.(pen, kit);
  return pen.toString();
}

const CLOUD =
  'M-90 0C-78 -9 -60 -9 -52 -12C-46 -28 -20 -31 -9 -19C4 -34 34 -28 38 -12C56 -15 66 -6 92 0C60 7 -56 7 -90 0Z';
const CLOUD_BELLY = 'M-90 0C-60 -4 -40 -3 -14 -6C14 -2 46 -7 92 0C60 7 -56 7 -90 0Z';

export function clouds(kit: Kit): string {
  const pen = new Pen();
  const cloud = (x: number, y: number, s: number, opacity: number) =>
    pen.group(`transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}"`, () =>
      pen.area(CLOUD, 'p-cloud tw').area(CLOUD_BELLY, 'p-belly tw', 0.55),
    );
  cloud(118, 118, 0.7, 0.8);
  cloud(432, 124, 0.55, 0.65);
  cloud(1032, 122, 0.8, 0.8);
  cloud(728, 126, 0.5, 0.55);
  if (kit.winter || kit.famine || kit.siege) {
    cloud(300, 130, 1, 0.6);
    cloud(560, 118, 0.6, 0.55);
    cloud(880, 126, 0.75, 0.6);
  }
  return pen.toString();
}

/* --- Serras ---------------------------------------------------------------- */

const STEPS = 7;

/** Uma montanha de duas faces; `cap` é quanto dela a neve cobre. */
export function mountain(
  kit: Kit,
  [x, peak, width]: readonly [number, number, number],
  base: number,
  pigment: string,
  depth: number,
  cap: number,
): void {
  const { land, random, sun } = kit;
  const height = base - peak;
  const west: Point[] = [];
  const east: Point[] = [];
  const crest: Point[] = [];
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const last = i === STEPS;
    west.push([x - width * t * (last ? 1 : 0.82 + random() * 0.22), peak + height * t]);
    east.push([x + width * t * (last ? 1 : 0.82 + random() * 0.22), peak + height * t]);
    crest.push([x + width * t * (0.05 + (i % 2 ? 0.2 : -0.04)), peak + height * t]);
  }
  const top: Point = [x, peak];
  land.poly([top, ...west, ...[...east].reverse()], kit.left(pigment, depth));
  land.poly([top, ...crest, ...[...east].reverse()], kit.right(pigment, depth));
  if (cap === 0) {
    return;
  }
  const rows = Math.max(2, Math.round(STEPS * cap));
  /** A borda da neve, em dentes. */
  const teeth = (from: Point, to: Point): Point[] =>
    [1, 2, 3, 4].map((i) => [
      from[0] + ((to[0] - from[0]) * i) / 5,
      from[1] + ((to[1] - from[1]) * i) / 5 + (i % 2 ? height * 0.075 : -height * 0.045),
    ]);
  const [w, c, e] = [west[rows - 1]!, crest[rows - 1]!, east[rows - 1]!];
  const inLight = plain('snowcap', depth - 1);
  const inShade = half('snowcap', depth - 1);
  land.poly(
    [top, ...west.slice(0, rows), ...teeth(w, c), ...crest.slice(0, rows).reverse()],
    sun < 0 ? inLight : inShade,
  );
  land.poly(
    [top, ...crest.slice(0, rows), ...teeth(c, e), ...east.slice(0, rows).reverse()],
    sun < 0 ? inShade : inLight,
  );
}

const FAR_PEAKS = [
  [90, 118, 150],
  [330, 128, 140],
  [1130, 106, 170],
  [940, 126, 150],
  [215, 92, 165],
  [1040, 138, 120],
  [470, 142, 130],
  [780, 134, 140],
] as const;
const NEAR_PEAKS = [
  [-10, 176, 130],
  [150, 186, 120],
  [390, 188, 120],
  [860, 184, 130],
  [1080, 178, 140],
  [1220, 186, 110],
  [640, 192, 150],
] as const;
const SNOW_LINE = { spring: 0.42, summer: 0.28, autumn: 0.3, winter: 0.62 } as const;

function mountains(kit: Kit): void {
  FAR_PEAKS.forEach((peak) => mountain(kit, peak, 236, 'range', 5, SNOW_LINE[kit.props.season]));
  kit.land.rect(0, 150, 1200, 90, kit.url('h'), 0.7);
  NEAR_PEAKS.forEach((peak) => mountain(kit, peak, 246, 'ridge', 4, kit.winter ? 0.5 : 0));
}

/* --- Árvores ---------------------------------------------------------------- */

export function conifer(kit: Kit, x: number, y: number, s: number, depth = 0): void {
  const { land, winter, sun } = kit;
  const [width, height] = [8.5 * s, 27 * s];
  land.rect(x - s, y - 3 * s, 2 * s, 4 * s, shade('dark', depth));
  for (let i = 0; i < 3; i++) {
    const foot = y - 2.5 * s - i * height * 0.27;
    const w = width * (1 - i * 0.24);
    const h = height * 0.46;
    const [west, east] = [plain('conifer', depth), shade('conifer', depth)];
    land.poly([[x - w, foot], [x, foot - h], [x, foot + 1.8 * s]], sun < 0 ? west : east); // prettier-ignore
    land.poly([[x, foot - h], [x + w, foot], [x, foot + 1.8 * s]], sun < 0 ? east : west); // prettier-ignore
    if (winter) {
      land.poly(
        [
          [x - w * 0.8, foot - h * 0.18],
          [x, foot - h],
          [x + w * 0.8, foot - h * 0.18],
          [x + w * 0.3, foot - h * 0.3],
          [x, foot - h * 0.12],
          [x - w * 0.35, foot - h * 0.32],
        ],
        plain('snow', depth),
      );
    }
  }
}

function bareTree(kit: Kit, x: number, y: number, s: number, depth: number): void {
  const { land } = kit;
  const bark = half('dark', depth);
  land
    .line(
      d`M${x} ${y}Q${x - s} ${y - 9 * s} ${x} ${y - 16 * s}M${x} ${y - 8 * s}Q${x - 5 * s} ${y - 13 * s} ${x - 9 * s} ${y - 21 * s}M${x} ${y - 10 * s}Q${x + 5 * s} ${y - 15 * s} ${x + 8 * s} ${y - 23 * s}M${x} ${y - 15 * s}L${x - 3 * s} ${y - 27 * s}M${x} ${y - 15 * s}L${x + 3 * s} ${y - 26 * s}`,
      bark,
      1.5 * s,
    )
    .line(
      d`M${x - 5.5 * s} ${y - 15 * s}l${-5.5 * s} ${-2 * s}M${x + 5 * s} ${y - 16 * s}l${6 * s} ${-3 * s}M${x - 1.5 * s} ${y - 21 * s}l${-4 * s} ${-5 * s}M${x + 2 * s} ${y - 21 * s}l${4.5 * s} ${-4 * s}`,
      bark,
      0.8 * s,
    );
  if (kit.winter) {
    land.line(
      d`M${x - 6 * s} ${y - 17 * s}L${x - 9 * s} ${y - 22 * s}M${x + 5 * s} ${y - 18 * s}L${x + 8 * s} ${y - 24 * s}`,
      plain('snow', depth),
      0.9 * s,
    );
  }
}

/** Uma árvore de copa; `kind` varia a folhagem (a florada da primavera, o fogo do outono). */
export function leafy(kit: Kit, x: number, y: number, s: number, kind = 0, depth = 0): void {
  const { land, sun } = kit;
  if (kit.winter || kit.famine) {
    bareTree(kit, x, y, s, depth);
    return;
  }
  const leaf = `leaf${kind % 4}`;
  if (s > 1.6) {
    grandTree(kit, x, y, s, leaf);
    return;
  }
  land.poly(
    [[x - 1.6 * s, y], [x - 0.9 * s, y - 11 * s], [x + 0.9 * s, y - 11 * s], [x + 1.8 * s, y]],
    shade('dark', depth),
  ); // prettier-ignore
  const crown = (tufts: readonly (readonly [number, number, number])[], ink: string, off: number) =>
    tufts.forEach(([a, b, r]) => land.disc(x + (a + off * sun) * s, y + b * s, r * s, ink));
  crown([[-6, -12, 6.4], [6, -12, 6.4], [0, -18, 7.6], [0, -10, 6]], shade(leaf, depth), -0.8); // prettier-ignore
  crown([[-5, -15, 5], [6, -15, 5], [1, -20, 6]], plain(leaf, depth), 0.6); // prettier-ignore
  crown([[-3, -17, 2.4], [5, -17, 2.4], [2, -23, 3]], light(leaf, depth), 2); // prettier-ignore
}

/** A árvore grande do primeiro plano: a copa em tufos, da sombra para a luz. */
function grandTree(kit: Kit, x: number, y: number, s: number, leaf: string): void {
  const { land, sun } = kit;
  const middle = y - 18.5 * s;
  land
    .area(
      d`M${x - 2 * s} ${y + s}Q${x - 0.6 * s} ${y - 6 * s} ${x - 1.4 * s} ${y - 13 * s}L${x + 1.4 * s} ${y - 13 * s}Q${x + 0.8 * s} ${y - 6 * s} ${x + 2.4 * s} ${y + s}Z`,
      shade('dark'),
    )
    .line(
      d`M${x} ${y - 9 * s}L${x - 6 * s} ${y - 17 * s}M${x} ${y - 10 * s}L${x + 6 * s} ${y - 18 * s}`,
      shade('dark'),
      1.1 * s,
    );
  const random = seeded(leaf.charCodeAt(4) * 91);
  const tufts = Array.from({ length: 170 }, () => {
    const [angle, reach] = [random() * 6.283, Math.sqrt(random())];
    const wave = 1 + 0.12 * Math.sin(angle * 5);
    const [a, b] = [Math.cos(angle) * reach * 11.5, Math.sin(angle) * reach * 7.8 * wave];
    const lit = (a * sun) / 22 - (b / 8) * 0.75 + (random() - 0.5) * 0.5;
    return { a, b, r: 0.9 + random() * 1.5, lit };
  });
  const layer = (ink: string, from: number, to: number) =>
    tufts
      .filter(({ lit }) => lit > from && lit <= to)
      .forEach(({ a, b, r }) =>
        land.oval(x + a * s, middle + b * s, r * s * 1.15, r * s * 0.85, ink),
      );
  land.oval(x, middle, 9.6 * s, 6 * s, shade(leaf));
  layer(shade(leaf), -9, -0.6);
  layer(half(leaf), -0.6, -0.18);
  layer(plain(leaf), -0.18, 0.42);
  layer(light(leaf), 0.42, 9);
  // Tufos soltos por cima, um tom ao lado do vizinho: a copa não vira mancha lisa.
  tufts
    .filter((_, i) => i % 3 === 0)
    .forEach(({ a, b, lit }) => {
      const ink = lit > 0.42 ? plain(leaf) : lit > -0.18 ? light(leaf) : plain(leaf);
      land.oval(x + a * s * 0.96, middle + b * s * 0.94, s * 0.9, s * 0.55, ink, 0.8);
    });
}

/* --- O terreno ------------------------------------------------------------- */

/** Os postos avançados ficam no alto das colinas do fundo, à vista do Salão. */
export const OUTPOST_SITES: readonly Point[] = [250, 985, 385, 850, 120, 1110].map((x) => [
  x,
  farHills(x) + 3,
]);

export function distance(kit: Kit): void {
  const { land, random, winter } = kit;
  mountains(kit);
  land.area(ridge(farHills), plain('far', 3));
  for (let i = 0; i < 95; i++) {
    const x = random() * 1200;
    const [y, size] = [farHills(x) + 1 + random() * 14, random()];
    if (x > 470 && x < 730) {
      continue;
    }
    if (i % 3 !== 0) {
      conifer(kit, x, y, 0.28 + size * 0.16, 3);
    } else if (!winter) {
      land.disc(x, y - 3, 3 + size * 2, plain('bush', 3));
    }
  }
}

/** O lago ao fundo e as encostas dos lados, com a mata da Serraria à esquerda. */
export function middleGround(kit: Kit): void {
  const { land, live, random, winter, sun } = kit;
  land.area(
    'M706 262C760 240 860 238 960 242C1050 245 1130 246 1200 240V276C1100 284 980 284 900 280C820 278 740 282 706 262Z',
    winter ? 'p-ice' : kit.url('w'),
  );
  for (let i = 0; i < 26; i++) {
    const [x, y, length] = [740 + random() * 430, 249 + random() * 22, 8 + random() * 22];
    // A encosta da direita tapa o fim do lago.
    if (x + length > 900 && y > slopes(x + length) - 1) {
      continue;
    }
    if (winter) {
      land.line(d`M${x} ${y}h${length}`, plain('snow'), 0.8, 0.5);
    } else {
      live.group(`class="pan-glint g${i % 3}"`, () =>
        live.line(d`M${x} ${y}h${length}`, 'p-glint tw', 0.8, 0.5),
      );
    }
  }
  if (!winter && !kit.famine && kit.props.hour !== 'day' && kit.props.hour !== 'dawn') {
    const [x] = ORB[kit.props.hour];
    live.group('class="pan-glint g0"', () => {
      for (let i = 0; i < 9; i++) {
        live.line(`M${x - 12 + i} ${249 + i * 3}h${24 - i * 2}`, 'p-orb tw', 1.4, 0.55);
      }
    });
  }
  land.area(ridge(slopes, 0, 480), plain('mid', 2)).area(ridge(slopes, 912, 1200), plain('mid', 2));
  land.area(d`M912 420V${slopes(912)}C890 285 884 300 860 330L820 420Z`, plain('mid', 2));
  for (let i = 0; i < 58; i++) {
    const x = random() * 440;
    const y = slopes(x) + 4 + (i / 58) * 44;
    const size = random();
    if (x > 380 && y > 285) {
      continue;
    }
    if (i % 5 === 4 && !winter) {
      leafy(kit, x, y, 0.62 + size * 0.25, i, 2);
    } else {
      conifer(kit, x, y, 0.62 + size * 0.4, i < 30 ? 2 : 1);
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = 1140 + random() * 70;
    conifer(kit, x, slopes(x) + 6 + i * 3, 0.7 + random() * 0.3, 1);
  }

  /* O morro do Salão, com a encosta na sombra e as rochas aparentes. */
  land.oval(600, 330, 260, 18, shade('near'), 0.3);
  land.area(ridge(hallHill, 324, 876, 345), plain('mid'));
  let shadow = 'M600 218';
  for (let i = 0; i <= 24; i++) {
    const x = 600 - sun * (100 + i * 7);
    shadow += d`L${x} ${hallHill(x)}`;
  }
  shadow +=
    sun > 0 ? 'L380 345H470C500 310 520 270 548 244Z' : 'L820 345H730C700 310 680 270 652 244Z';
  land.area(shadow, shade('mid'), 0.42);
  [
    [462, 304, 0.8],
    [492, 312, 0.7],
    [706, 306, 0.9],
    [736, 312, 0.7],
    [540, 318, 0.5],
    [664, 320, 0.5],
  ].forEach(([x, y, s]) => rock(kit, x!, y!, s!));
}

export function rock(kit: Kit, x: number, y: number, s: number): void {
  const at = (points: readonly Point[]): Point[] => points.map(([a, b]) => [x + a * s, y + b * s]);
  kit.land
    .poly(at([[-17, 10], [-11, -7], [1, -13], [14, -5], [19, 10]]), kit.left('rock'))
    .poly(at([[1, -13], [14, -5], [19, 10], [4, 10], [-2, -1]]), kit.right('rock')); // prettier-ignore
  if (kit.winter) {
    kit.land.poly(at([[-11, -7], [1, -13], [14, -5], [3, -7]]), plain('snow')); // prettier-ignore
  }
}

/** A várzea: o rio que desce do lago, a estrada e a ponte. */
export function valley(kit: Kit): void {
  const { land, live, random, winter } = kit;
  land.area(ridge(lowland), plain('near'));
  for (let i = 0; i < 9; i++) {
    const ink = i % 2 ? light('near') : shade('near');
    land.oval(i * 145, 350 + (i % 3) * 14, 120, 9, ink, 0.16);
  }
  land
    .area(
      'M884 276C880 300 900 318 926 336C962 360 984 384 990 420H1086C1066 380 1034 352 990 332C948 314 920 298 922 276Z',
      winter ? 'p-ice' : kit.url('w'),
    )
    .line(
      'M884 276C880 300 900 318 926 336C962 360 984 384 990 420M922 276C920 298 948 314 990 332C1034 352 1066 380 1086 420',
      winter ? plain('snow') : shade('verge'),
      2,
      0.7,
    );
  for (let i = 0; i < 12; i++) {
    const t = i / 12;
    const [x, y] = [905 + t * 100 + random() * 14, 290 + t * 124];
    if (winter || (y > 306 && y < 352)) {
      continue; // Gelo não brilha; e a ponte passa aqui.
    }
    live.group(`class="pan-glint g${i % 3}"`, () =>
      live.line(d`M${x} ${y}h${10 + t * 20}`, 'p-glint tw', 1, 0.45),
    );
  }
  land
    .area(
      'M588 300C584 318 622 326 618 342C612 362 560 374 566 420H706C684 384 664 366 668 344C670 328 616 318 614 300Z',
      plain('road'),
    )
    .area(
      'M588 300C584 318 622 326 618 342C612 362 560 374 566 420H590C590 380 632 364 634 344C636 328 596 316 600 300Z',
      shade('road'),
      0.28,
    )
    .area('M668 342C740 344 830 342 906 334L910 341C834 351 744 354 667 352Z', plain('road'), 0.9)
    .area(
      'M888 336Q940 312 992 336V350Q982 350 976 346Q964 328 942 328Q918 328 908 346Q900 350 888 350Z',
      kit.left('stone'),
    )
    .area('M888 336Q940 312 992 336V340Q940 317 888 341Z', winter ? plain('snow') : light('stone'))
    .line('M1000 340C1060 342 1130 338 1200 342', plain('road'), 8);
}

/** As árvores da várzea e a beira da mata, à frente das casas do fundo. */
export function groves(kit: Kit): void {
  // As duas árvores da outra margem abrem lugar para a Academia, ou para o canteiro dela.
  const aside = kit.level('academy') > 0 || kit.props.works.includes('academy') ? 1 : 0;
  [
    [376, 316, 0.8, 0],
    [872, 316, 0.8, 1],
    [350, 344, 1, 3],
    [1040 - 26 * aside, 334, 1 - 0.2 * aside, 0],
    [1108 + 30 * aside, 344, 1.25, 1],
  ].forEach(([x, y, s, kind]) => leafy(kit, x!, y!, s!, kind));
  [
    [1160, 352, 1.3],
    [1132, 336, 1],
    [170, 340, 1.1],
    [146, 352, 1.35],
  ].forEach(([x, y, s]) => conifer(kit, x!, y!, s!));
}

/* --- O primeiro plano ------------------------------------------------------- */

export function verge(kit: Kit): void {
  const { land, random, winter, famine, siege } = kit;
  land.area(ridge(foreground), shade('verge'));
  land.area(
    ridge((x) => foreground(x) + 4),
    plain('verge'),
  );
  if (!winter) {
    for (let i = 0; i < 130; i++) {
      const [x, height, lean] = [random() * 1200, 5 + random() * 7, random() * 6 - 3];
      land.line(
        d`M${x} ${foreground(x) + 2 + (i % 5)}q${lean / 3} ${-height * 0.6} ${lean} ${-height}`,
        i < 88 ? plain('verge') : light('near'),
        1.3,
      );
    }
  }
  if (kit.props.season === 'spring' && !famine) {
    for (let i = 0; i < 46; i++) {
      const x = random() * 1200;
      const ink = plain(['cloth', 'gold', 'leaf1'][i % 3]!);
      land.disc(x, foreground(x) - 2 + random() * 10, 1.5 + random(), ink);
    }
  }
  if (!siege) {
    fence(kit);
  }
  conifer(kit, 1176, 400, 3.3);
  conifer(kit, 1128, 404, 2.3);
  leafy(kit, 64, 398, 4.6, kit.props.season === 'spring' ? 1 : 2);
  leafy(kit, 150, 404, 2, 0);
  land.rect(0, 330, 1200, 90, kit.url('v'));
}

function fence(kit: Kit): void {
  const { land, winter } = kit;
  for (let x = 196; x < 560; x += 34) {
    const y = foreground(x) + 5;
    land.rect(x - 2, y - 19, 4.4, 21, plain('wood')).rect(x - 2, y - 19, 1.8, 21, shade('wood'));
    if (winter) {
      land.rect(x - 2.8, y - 21, 6, 2.6, plain('snow'));
    }
    if (x + 34 < 560) {
      const next = foreground(x + 34) + 5;
      land.line(d`M${x} ${y - 13}L${x + 34} ${next - 13}M${x} ${y - 6}L${x + 34} ${next - 6}`, plain('wood'), 2.4); // prettier-ignore
      if (winter) {
        land.line(d`M${x + 3} ${y - 14.8}L${x + 31} ${next - 14.8}`, plain('snow'), 1.5);
      }
    }
  }
}

/** A altura que cada versão mostra: a folha do que cai se repete exatamente nela. */
export const FALL_HEIGHT = { full: 330, low: 248 } as const;

/** O que cai do céu, em uma folha com o dobro da altura: ela desce e recomeça sem emenda. */
export function falling(kit: Kit): string {
  const pen = new Pen();
  const { season } = kit.props;
  const petals = (season === 'spring' || season === 'autumn') && !kit.siege && !kit.famine;
  if (!kit.winter && !petals) {
    return '';
  }
  const random = seeded(77);
  const height = FALL_HEIGHT[kit.props.size];
  for (let i = 0; i < (kit.winter ? 130 : 22); i++) {
    const [x, y, r] = [random() * 1200, random() * height, 0.6 + random() * 0.8];
    for (const top of [y, y + height]) {
      if (kit.winter) {
        pen.disc(x, top, r * (i % 4 === 0 ? 2.4 : 1.4), glowing('flake'), 0.75);
      } else {
        pen.oval(x, top, r * 3, r * 1.6, plain('leaf1'), 0.9);
      }
    }
  }
  return pen.toString();
}
