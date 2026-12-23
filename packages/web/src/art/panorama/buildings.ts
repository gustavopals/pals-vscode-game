import { glowing, half, type Kit, light, plain, shade } from './kit';
import { conifer, rock } from './nature';
import { d, type Point } from './pen';
import type { WingState } from './types';

/**
 * Os edifícios. O porte de cada um cresce com o nível real: as faixas daqui são do desenho (quando
 * a casa ganha um andar, quando a madeira vira pedra), nunca regra de jogo.
 */

type House = {
  roof?: string;
  wall?: string;
  /** A largura e a altura, em medidas de casa. */
  w?: number;
  tall?: number;
  chimney?: boolean;
  timber?: boolean;
  smoke?: boolean;
};

/** Na fome, quase toda janela fica às escuras: uma em três ainda tem vela. */
const windowAt = (kit: Kit, x: number, y: number, w: number, h: number, on = kit.windows) =>
  kit.land.rect(
    x,
    y,
    w,
    h,
    on && (!kit.famine || Math.round(x) % 3 === 0) ? glowing('lamp') : shade('pane'),
  );

/** Uma casa em três quartos: a empena à frente, a água do telhado de lado. `x` é o meio dela. */
export function house(kit: Kit, x: number, y: number, s: number, options: House = {}): void {
  const { land, winter, sun } = kit;
  const {
    roof = 'thatch',
    wall = 'plaster',
    w = 30,
    tall = 1,
    chimney = true,
    timber = true,
  } = options;
  const [gable, width, height, pitch] = [13 * s, w * s, 11 * s * tall, 10 * s];
  const west = x - width / 2;
  const corner = west + gable;
  const east = west + width;
  const eave = y - height;
  const peak: Point = [west + gable / 2, eave - pitch];
  const flue = corner + (width - gable) * 0.55;
  land.oval(x + 2 * s, y + 0.6 * s, width * 0.58, 2.6 * s, shade('verge'), 0.4);
  if (chimney) {
    land.rect(flue, eave - pitch - 3 * s, 3 * s, 8 * s, shade('rock'));
    if (winter) {
      land.rect(flue - 0.4 * s, eave - pitch - 4 * s, 3.8 * s, 1.5 * s, plain('snow'));
    }
  }
  land
    .poly([[corner, eave], [east, eave], [east, y], [corner, y]], kit.right(wall))
    .poly([[west, eave], peak, [corner, eave], [corner, y], [west, y]], kit.left(wall)); // prettier-ignore
  const middle = corner + (width - gable) / 2;
  if (timber) {
    land.line(
      d`M${peak[0]} ${peak[1] + 2 * s}V${eave}M${west} ${eave}H${corner}M${middle} ${eave}V${y}M${corner} ${y - 0.5}V${eave}M${corner + 1} ${y - 1}L${middle} ${eave}`,
      shade('wood'),
      0.9 * s,
    );
  }
  const slope = winter ? 'snowroof' : roof;
  land.poly(
    [
      [peak[0], peak[1] - s],
      [east - gable / 2 + 3 * s, peak[1] - s],
      [east + 1.8 * s, eave + 1.6 * s],
      [corner - 0.3 * s, eave + 1.6 * s],
    ],
    sun < 0 ? half(slope) : plain(slope),
  );
  land.line(
    d`M${west - 1.6 * s} ${eave + 1.8 * s}L${peak[0]} ${peak[1] - 0.8 * s}L${corner} ${eave + 1.6 * s}`,
    winter ? plain('snow') : half(roof),
    2.1 * s,
  );
  if (winter) {
    land.line(d`M${corner} ${eave + 1.8 * s}H${east + 1.6 * s}`, shade(roof), 0.9 * s);
  } else {
    land.line(
      d`M${west + gable * 0.72} ${eave - pitch * 0.62}H${east - gable * 0.18}M${west + gable * 0.86} ${eave - pitch * 0.28}H${east + 0.2 * s}`,
      shade(roof),
      0.7 * s,
      0.55,
    );
  }
  land.area(
    d`M${peak[0] - 2 * s} ${y}v${-5 * s}q${2 * s} ${-3 * s} ${4 * s} 0v${5 * s}Z`,
    shade('dark'),
  );
  const rows = tall > 1.6 ? [0.42, 0.85] : [0.72];
  for (const row of rows) {
    windowAt(kit, corner + (width - gable) * 0.16, y - height * row, 3 * s, 3.6 * s);
    windowAt(kit, corner + (width - gable) * 0.64, y - height * row, 3 * s, 3.6 * s);
  }
  if (kit.night && !kit.famine) {
    kit.glow(x + 4 * s, y - 2 * s, width * 0.6, 0.4);
  }
  // Sem comida não há o que cozinhar: a chaminé só fuma em paz.
  if (options.smoke && chimney && !kit.famine && !kit.siege) {
    kit.smoke(flue + 1.5 * s, eave - pitch - 4 * s, 0.72 * s);
  }
}

function battlement(kit: Kit, x: number, y: number, w: number, teeth: number, ink: string): void {
  const unit = w / (teeth * 2 - 1);
  for (let i = 0; i < teeth; i++) {
    kit.land.rect(x + i * 2 * unit, y - unit * 1.1, unit, unit * 1.3, ink);
  }
  if (kit.winter) {
    for (let i = 0; i < teeth; i++) {
      kit.land.rect(x + i * 2 * unit, y - unit * 1.1 - 0.8, unit, 1.4, plain('snow'));
    }
  }
}

type Tower = { roof?: string; flag?: string; windows?: number; wall?: string; gilded?: boolean };

export function tower(
  kit: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  options: Tower = {},
): void {
  const { land, winter, random } = kit;
  const { roof, flag, windows = 2, wall = 'stone' } = options;
  const west = x - w / 2;
  const top = y - h;
  land
    .rect(west, top, w * 0.5, h, kit.left(wall))
    .rect(x - w * 0.02, top, w * 0.52, h, kit.right(wall))
    .rect(x - w * 0.16, top, w * 0.3, h, plain(wall), 0.75);
  let courses = '';
  for (let row = 5; row < h - 3; row += 9) {
    courses += d`M${west + w * (0.12 + random() * 0.25)} ${y - row}h${w * 0.16}M${x + w * (0.02 + random() * 0.25)} ${y - row - 4}h${w * 0.16}`;
  }
  land.line(courses, shade(wall), 0.7, 0.5);
  for (let i = 0; i < windows; i++) {
    windowAt(kit, x - 1.4 + (i % 2 ? w * 0.18 : -w * 0.12), top + 9 + i * h * 0.24, 2.8, 6);
  }
  land
    .rect(west - 2.4, top - 5, w + 4.8, 6, plain(wall))
    .rect(west - 2.4, top + 0.6, w + 4.8, 1.6, shade(wall));
  if (roof === undefined) {
    battlement(kit, west - 2.4, top - 5, w + 4.8, 4, plain(wall));
    if (flag !== undefined) {
      kit.flag(x, top - 5, flag, 1.2);
    }
    return;
  }
  const eave = top - 5;
  const spire = w * 1.05;
  const slope = winter ? 'snowroof' : roof;
  land
    .poly([[west - 4, eave], [x, eave - spire], [x + w / 2 + 4, eave]], kit.left(slope))
    .poly([[x + w * 0.04, eave], [x, eave - spire], [x + w / 2 + 4, eave]], kit.right(slope)); // prettier-ignore
  if (winter || options.gilded) {
    land.line(
      d`M${west - 3} ${eave}H${x + w / 2 + 3}`,
      options.gilded ? plain('gold') : shade(roof),
      1.6,
    );
  }
  if (flag !== undefined) {
    kit.flag(x, eave - spire, flag, w > 24 ? 1.2 : 0.85);
  }
}

/* --- O alto do morro ------------------------------------------------------- */

/** O Salão: casa comprida de madeira, depois solar de pedra, depois castelo. */
export function hall(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('townHall');
  if (level <= 2) {
    if (level === 2) {
      house(kit, 646, 260, 1.35, { roof: 'thatch', wall: 'timber', w: 30, chimney: false });
      kit.flag(637, 236, kit.field, 0.8);
    }
    house(kit, 600, 263, 2.15, { roof: 'thatch', wall: 'timber', w: 46, tall: 1.05, smoke: true });
    kit.flag(564, 218, kit.field, 1.1);
    return;
  }
  if (level <= 5) {
    if (level >= 5) {
      tower(kit, 604, 250, 34, 84, { windows: 3, flag: kit.field });
    }
    if (level >= 4) {
      tower(kit, 566, 256, 21, 62, { roof: 'blue', windows: 2 });
    }
    tower(kit, 642, 258, 26, 70 + level, { roof: 'blue', flag: kit.field, windows: 3 });
    house(kit, 598, 262, 2, { roof: 'slate', wall: 'stone', w: 44, tall: 1.35, smoke: true });
    return;
  }
  const rise = (level - 6) * 7;
  const gilded = level >= 8;
  if (level >= 7) {
    tower(kit, 545, 262, 17, 54 + rise, { roof: 'blue', windows: 2, gilded });
    tower(kit, 657, 262, 17, 50 + rise, { roof: 'blue', windows: 2, gilded });
  }
  tower(kit, 566, 256, 24, 80 + rise, { roof: 'blue', flag: kit.field, windows: 3, gilded });
  tower(kit, 636, 256, 24, 72 + rise, { roof: 'blue', windows: 3, gilded });
  tower(kit, 601, 254, 42, 104 + rise, { flag: kit.field, windows: 4 });
  land
    .rect(556, 214, 90, 46, plain('stone'))
    .rect(kit.sun > 0 ? 556 : 601, 214, 45, 46, shade('stone'), 0.45);
  battlement(kit, 556, 214, 90, 9, plain('stone'));
  [574, 592, 610, 628].forEach((x) => windowAt(kit, x - 2, 226, 4.4, 9));
  land
    .area('M590 236q11 -8 22 0v24h-22Z', plain(kit.field))
    .area('M601 240l5 7l-5 9l-5 -9Z', plain(kit.metal));
}

function chapel(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('chapel');
  if (level === 0) {
    return;
  }
  const height = 26 + level * 7;
  tower(kit, 682, 270, 13, height, { roof: 'wine', windows: 1 });
  house(kit, 701, 274, 1.05 + level * 0.06, {
    roof: 'wine',
    wall: 'stone',
    w: 32,
    tall: 1.2,
    chimney: false,
    timber: false,
  });
  const top = 270 - height - 18;
  land.line(d`M682 ${top - 9}V${top}M679 ${top - 6}H685`, plain('gold'), 1.6);
}

function barracks(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('barracks');
  if (level === 0) {
    return;
  }
  const wide = 30 + Math.min(level, 8) * 1.6;
  house(kit, 524, 270, 1.15, {
    roof: 'red',
    wall: 'stone',
    w: wide,
    tall: level >= 5 ? 1.7 : 1.15,
  });
  // Os escudos na parede: mais tropa, mais escudos.
  const shields = 2 + Math.floor(level / 2);
  for (let i = 0; i < shields; i++) {
    const x = 524 - wide * 0.1 + i * 5.4;
    land.disc(x, 267, 2.1, plain(kit.field)).disc(x, 267, 0.8, plain(kit.metal));
  }
}

/* --- A muralha ------------------------------------------------------------- */

export const wallLine = (x: number) =>
  270 + 24 * Math.sqrt(Math.max(0, 1 - ((x - 600) / 130) ** 2));
const wingAt = (x: number) => (x < 558 ? 'left' : x > 642 ? 'right' : 'center');
/** O trecho que cai em cada ala vencida. */
const BREACH = { left: [494, 540], center: [622, 642], right: [660, 706] } as const;

function wall(kit: Kit): void {
  const level = kit.level('palisade');
  if (level === 0) {
    return;
  }
  const { land, winter, sun, siege } = kit;
  const state = (x: number): WingState => kit.props.wall[wingAt(x)];
  const fallen = (x: number) => {
    const [from, to] = BREACH[wingAt(x)];
    return state(x) === 'breached' && x >= from && x <= to;
  };
  const stone = level >= 3;
  const height = stone ? 17 + level * 2 : 13 + level * 4;
  const columns = Array.from({ length: 27 }, (_, i) => 470 + i * 10);

  if (!stone) {
    columns.forEach((x, i) => {
      if (Math.abs(x - 600) < 14) {
        return;
      }
      for (const side of [-2.5, 2.5]) {
        const post = x + side;
        const y = wallLine(post);
        const hurt = state(post) !== 'whole' && (i * 7 + (side > 0 ? 3 : 0)) % 5 < 2;
        const top = fallen(post) ? 3 : hurt ? height * 0.55 : height;
        const ink =
          (i + (side > 0 ? 1 : 0)) % 2
            ? plain('wood')
            : sun > 0 === x < 600
              ? shade('wood')
              : light('wood');
        land.poly(
          [
            [post - 2.4, y + 3],
            [post - 2.4, y - top],
            [post, y - top - (hurt ? -2 : 4)],
            [post + 2.4, y - top],
            [post + 2.4, y + 3],
          ],
          ink,
        );
        if (winter && !hurt && !fallen(post)) {
          land.poly([[post - 2, y - top], [post, y - top - 4], [post + 2, y - top]], plain('snow')); // prettier-ignore
        }
      }
    });
    land
      .rect(583, 262, 6, 34, shade('wood'))
      .rect(611, 262, 6, 34, plain('wood'))
      .rect(580, 261, 40, 6, plain('wood'));
  } else {
    // Pano a pano: a ala vencida abre um vão de verdade.
    columns.slice(0, -1).forEach((x, i) => {
      const [y, next] = [wallLine(x), wallLine(x + 10)];
      const down = fallen(x + 5);
      const cut = down ? height - 5 - ((i * 5) % 6) : 0;
      const nextCut = down ? height - 5 - (((i + 1) * 5) % 6) : 0;
      const face: Point[] = [
        [x, y - height + cut],
        [x + 10.2, next - height + nextCut],
        [x + 10.2, next + 3],
        [x, y + 3],
      ];
      const inShade = sun > 0 ? x < 556 : x >= 640;
      land.poly(face, inShade ? half('stone') : plain('stone'));
    });
    columns.forEach((x, i) => {
      const y = wallLine(x);
      if (fallen(x)) {
        return;
      }
      const worn = state(x) !== 'whole';
      if (!worn || i % 3 !== 0) {
        land.rect(x - 3, y - height - 5, 6, 6, i % 2 ? plain('stone') : light('stone'));
        if (winter) {
          land.rect(x - 3, y - height - 6, 6, 1.8, plain('snow'));
        }
      }
      land.line(d`M${x - 4} ${y - 6 - (i % 3) * 6}h6`, shade('stone'), 0.8, 0.55);
      if (worn && i % 3 === 1) {
        land.line(d`M${x} ${y - height}l3 6l-4 5l4 6l-2 4`, shade('dark'), 1.3);
      }
    });
    tower(
      kit,
      470,
      276,
      19,
      height + 13,
      level >= 4 ? { roof: 'blue', windows: 1 } : { windows: 1 },
    );
    tower(
      kit,
      730,
      276,
      19,
      height + 13,
      level >= 4 ? { roof: 'blue', windows: 1 } : { windows: 1 },
    );
    gate(kit, level, height);
  }
  for (const wing of ['left', 'center', 'right'] as const) {
    if (kit.props.wall[wing] === 'breached') {
      const x = (BREACH[wing][0] + BREACH[wing][1]) / 2;
      rubble(kit, x, wallLine(x) + 5, stone ? 'stone' : 'wood');
    }
  }
  if (kit.torches) {
    [512, 548, 652, 688]
      .filter((x) => !fallen(x))
      .forEach((x) => kit.flame(x, wallLine(x) - height - 5, 0.55));
  }
  if (kit.props.garrison) {
    const posts = siege ? [490, 503, 522, 538, 553, 646, 660, 676, 695, 709] : [530, 672];
    posts.filter((x) => !fallen(x)).forEach((x, i) => guard(kit, x, wallLine(x) - height - 4, i));
  }
}

function gate(kit: Kit, level: number, height: number): void {
  const { land, siege, torches } = kit;
  const broken = kit.props.wall.center === 'breached';
  const h = height + 8 + (level >= 5 ? 8 : 0);
  tower(kit, 580, 300, 17, h, { windows: 1 });
  tower(kit, 620, 300, 17, h, { windows: 1 });
  land
    .rect(588, 300 - h + 6, 24, h - 6, shade('stone'))
    .area('M591 301v-17q9 -10 18 0v17Z', siege || !torches ? shade('ink') : glowing('ember'));
  battlement(kit, 588, 300 - h + 6, 24, 4, plain('stone'));
  if (siege && !broken) {
    land.line('M595 301v-20M600 301v-23M605 301v-20M591 289h18M591 295h18', plain('steel'), 1);
  }
  if (level >= 5) {
    // O Baluarte: estandartes na porta.
    [580, 620].forEach((x) =>
      land.area(`M${x - 3.5} ${300 - h + 16}h7v14l-3.500 -3.500l-3.500 3.500Z`, plain(kit.field)),
    );
  }
}

function rubble(kit: Kit, x: number, y: number, pigment: string): void {
  const chunk = (dx: number, dy: number, s: number, ink: string) =>
    kit.land.poly([[x + dx - 4 * s, y + dy], [x + dx - 2 * s, y + dy - 4 * s], [x + dx + 3 * s, y + dy - 3 * s], [x + dx + 4 * s, y + dy]], ink); // prettier-ignore
  chunk(-19, 0, 1.4, shade(pigment));
  chunk(-8, 1, 2.1, plain(pigment));
  chunk(6, 0, 1.7, shade(pigment));
  chunk(18, 1, 1.5, light(pigment));
  chunk(-2, 5, 1.3, light(pigment));
  chunk(10, 6, 1.1, plain(pigment));
  chunk(-14, 6, 0.9, plain(pigment));
}

function guard(kit: Kit, x: number, y: number, i: number): void {
  kit.land
    .rect(x - 2, y - 5, 4, 7, i % 3 ? plain(kit.field) : shade(kit.field))
    .disc(x, y - 6.5, 2.1, plain('steel'))
    .line(d`M${x + 3} ${y + 1}V${y - 15}`, plain('steel'), 0.9);
}

/** A Torre de Vigia, na encosta: jirau de madeira, depois torre de pedra com o fogo do alerta. */
function watchtower(kit: Kit): void {
  const { land, winter } = kit;
  const level = kit.level('watchtower');
  if (level === 0) {
    return;
  }
  const [x, y] = [432, 303];
  if (level <= 2) {
    const h = 38 + level * 8;
    const top = y - h;
    land
      .line(d`M${x - 11} ${y}L${x - 6} ${top}M${x + 11} ${y}L${x + 6} ${top}M${x - 9} ${y - h * 0.3}L${x + 7} ${y - h * 0.62}M${x + 9} ${y - h * 0.3}L${x - 7} ${y - h * 0.62}M${x - 9} ${y - h * 0.3}H${x + 9}M${x - 7} ${y - h * 0.62}H${x + 7}`, half('wood'), 2.3) // prettier-ignore
      .rect(x - 11, top - 11, 22, 12, plain('wood'))
      .rect(x - 11, top - 11, 11, 12, kit.left('wood'))
      .rect(x - 8, top - 20, 2, 10, shade('wood'))
      .rect(x + 6, top - 20, 2, 10, shade('wood'))
      .poly([[x - 15, top - 19], [x, top - 31], [x + 15, top - 19]], plain(winter ? 'snowroof' : 'slate')); // prettier-ignore
    kit.flag(x, top - 31, kit.field, 0.7);
    return;
  }
  const h = 44 + level * 7;
  tower(kit, x, y, 20, h, { windows: 3, flag: kit.field });
  if (level >= 4 || kit.torches) {
    kit.flame(x, y - h - 8, 0.8);
  }
}

/* --- Ofícios e produção ---------------------------------------------------- */

function lumberMill(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('lumberMill');
  if (level === 0) {
    return;
  }
  if (level >= 5) {
    house(kit, 366, 312, 0.9, { roof: 'slate', wall: 'timber', w: 34, chimney: false });
  }
  house(kit, 326, 320, 1 + Math.min(level, 8) * 0.03, {
    roof: 'slate',
    wall: 'timber',
    w: 34,
    chimney: false,
  });
  // A roda da serra, encostada na parede do oitão.
  land.disc(336, 314, 5, plain('steel')).disc(336, 314, 1.5, shade('ink'));
  land.line(
    'M336 307.500v13M329.500 314h13M331.400 309.400l9.200 9.200M340.600 309.400l-9.200 9.200',
    shade('ink'),
    0.7,
    0.6,
  );
  const piles = Math.min(2 + Math.floor(level / 2), 5);
  for (let i = 0; i < piles; i++) {
    const x = 296 - i * 11;
    [[-3.6, 0], [3.6, 0], [0, -6.2]].forEach(([dx, dy]) => {
      land.disc(x + dx!, 319 + dy!, 3.6, plain('log')).disc(x + dx!, 319 + dy!, 1.5, shade('log'));
    }); // prettier-ignore
  }
}

function granary(kit: Kit): void {
  const { land, winter } = kit;
  const level = kit.level('granary');
  if (level === 0) {
    return;
  }
  const silo = (x: number, h: number) => {
    land
      .rect(x - 7, 328 - h, 14, h, plain('plaster'))
      .rect(x - 7, 328 - h, 5, h, kit.left('plaster'))
      .poly([[x - 10, 329 - h], [x, 317 - h], [x + 10, 329 - h]], plain(winter ? 'snowroof' : 'thatch'))
      .rect(x - 2, 328 - h + 5, 4, 5, shade('ink')); // prettier-ignore
    for (let y = 326; y > 330 - h; y -= 7) {
      land.line(d`M${x - 7} ${y}h14`, shade('plaster'), 0.8, 0.6);
    }
  };
  if (level >= 6) {
    silo(263, 34);
  }
  if (level >= 3) {
    silo(246, 28);
  }
  house(kit, 214, 329, 1.1 + Math.min(level, 8) * 0.05, {
    roof: 'wine',
    wall: 'barn',
    w: 34,
    tall: 1.2,
    chimney: false,
    timber: false,
  });
}

function warehouse(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('warehouse');
  if (level === 0) {
    return;
  }
  if (level >= 5) {
    house(kit, 868, 322, 1, { roof: 'slate', wall: 'timber', w: 34, chimney: false });
  }
  house(kit, 840, 332, 1.15 + Math.min(level, 8) * 0.04, {
    roof: 'slate',
    wall: 'stone',
    w: 38,
    tall: 1.15,
    chimney: false,
    timber: false,
  });
  const crates = Math.min(2 + level, 6);
  for (let i = 0; i < crates; i++) {
    const [x, y] = [865 + (i % 3) * 7 + Math.floor(i / 3) * 3, 337 - Math.floor(i / 3) * 6];
    land
      .rect(x, y - 6, 6, 6, i % 2 ? plain('log') : half('log'))
      .line(d`M${x} ${y - 6}l6 6`, shade('wood'), 0.7);
  }
}

/** A mina, no pé do morro: a boca escorada, os trilhos e o vagonete. */
function goldMine(kit: Kit): void {
  const { land, winter } = kit;
  const level = kit.level('goldMine');
  if (level === 0) {
    return;
  }
  const [x, y] = [790, 322];
  const s = 1 + Math.min(level, 10) * 0.03;
  const at = (points: readonly Point[]): Point[] => points.map(([a, b]) => [x + a * s, y + b * s]);
  land
    .poly(at([[-34, 1], [-27, -16], [-11, -29], [8, -31], [25, -19], [35, 1]]), kit.left('rock'))
    .poly(at([[8, -31], [25, -19], [35, 1], [14, 1], [4, -14]]), kit.right('rock'))
    .poly(at([[-27, -16], [-11, -29], [-6, -20], [-17, -9]]), plain('rock')); // prettier-ignore
  if (winter) {
    land.poly(at([[-20, -22], [-11, -29], [8, -31], [18, -24], [4, -26], [-6, -22]]), plain('snow')); // prettier-ignore
  }
  const mouth = (mx: number, k: number) => {
    land
      .area(d`M${mx - 7 * k} ${y + 1}v${-11 * k}q${7 * k} ${-6 * k} ${14 * k} 0v${11 * k}Z`, shade('ink'))
      .line(d`M${mx - 7.5 * k} ${y + 1}V${y - 12 * k}M${mx + 7.5 * k} ${y + 1}V${y - 12 * k}M${mx - 10 * k} ${y - 13 * k}H${mx + 10 * k}`, plain('wood'), 2.4 * k); // prettier-ignore
    if (kit.windows && !kit.famine) {
      land.disc(mx, y - 6 * k, 2 * k, glowing('lamp'));
      kit.glow(mx, y - 6 * k, 13 * k, 0.8);
    }
  };
  if (level >= 5) {
    mouth(x + 19, 0.7);
  }
  mouth(x - 4, 1);
  // As pepitas dizem de que mina se trata.
  const nuggets = [[-20, -10], [14, -21], [-9, -22], [24, -9], [4, -25], [-25, -4]].slice(0, 2 + Math.floor(level / 2)); // prettier-ignore
  nuggets.forEach(([a, b]) => land.poly(at([[a! - 2, b!], [a!, b! - 2.4], [a! + 2.2, b!], [a!, b! + 1.8]]), light('gold'))); // prettier-ignore
  const cart = x - 24;
  land
    .line(d`M${x - 38} ${y + 7}L${x - 4} ${y + 1}`, shade('steel'), 1.2)
    .area(d`M${cart - 7} ${y - 5}h14l-2.5 8h-9Z`, shade('wood'))
    .area(d`M${cart - 5.5} ${y - 5}q2 -5 5 -4q4 -2 6 4Z`, plain('gold'))
    .disc(cart - 3, y + 4, 1.9, shade('ink'))
    .disc(cart + 3, y + 3.5, 1.9, shade('ink'));
}

/** A pedreira: bancadas cortadas na encosta, blocos e o guindaste. */
export function quarry(kit: Kit): void {
  const { land, winter, sun } = kit;
  const level = kit.level('quarry');
  const steps = level === 0 ? 0 : Math.min(1 + Math.floor(level / 2), 4);
  const benches = [
    [1000, 280, 118, 16],
    [1014, 264, 96, 15],
    [1028, 250, 70, 13],
    [1040, 238, 46, 11],
  ].slice(0, steps);
  [...benches].reverse().forEach(([x, y, w, h], i) => {
    const [left, top, width, height] = [x!, y!, w!, h!];
    land
      .poly(
        [
          [left + 8, top + 2],
          [left + width * 0.3, top - 2],
          [left + width * 0.62, top + 1],
          [left + width - 12, top - 3],
          [left + width + 2, top + height],
          [left + width * 0.5, top + height + 3],
          [left - 4, top + height + 1],
        ],
        sun > 0 ? plain('rock', 1) : shade('rock', 1),
      )
      .poly(
        [
          [left + 8, top + 2],
          [left + width * 0.3, top - 2],
          [left + width * 0.62, top + 1],
          [left + width - 12, top - 3],
          [left + width - 16, top - 6],
          [left + 16, top - 4],
        ],
        winter ? plain('snow') : light('rock', 1),
      );
    for (let k = 1; k < 7; k++) {
      const x0 = left + (width / 7) * k + ((k * 7 + i * 5) % 6) - 3;
      land.line(d`M${x0} ${top - 1}l${k % 2 ? 2 : -2} ${height}`, shade('rock'), 1, 0.5);
    }
  });
  if (level === 0) {
    rock(kit, 1050, 288, 1);
    return;
  }
  [
    [994, 270, 1],
    [1126, 274, 1.1],
    [984, 294, 1.1],
    [1134, 294, 1.1],
  ].forEach(([x, y, s]) => {
    conifer(kit, x! - 5 * s!, y! + 8, 0.6 * s!, 1);
    conifer(kit, x! + 7 * s!, y! + 11, 0.75 * s!, 1);
  });
  for (let i = 0; i < Math.min(2 + level, 8); i++) {
    const [x, y] = [1006 + i * 13 + (i % 2) * 3, 308 + (i % 3) * 2];
    const [w, h] = [9 - (i % 2) * 2, 7 - (i % 2) * 2];
    land
      .rect(x, y - h, w, h, plain('rock'))
      .poly([[x, y - h], [x + 3, y - h - 3], [x + w + 3, y - h - 3], [x + w, y - h]], winter ? plain('snow') : light('rock'))
      .poly([[x + w, y - h], [x + w + 3, y - h - 3], [x + w + 3, y - 3], [x + w, y]], shade('rock')); // prettier-ignore
  }
  const base = level >= 4 ? 262 : 282;
  land
    .line(
      `M1078 ${base + 20}L1084 ${base - 18}L1094 ${base + 20}M1084 ${base - 18}L1052 ${base - 26}M1052 ${base - 26}V${base - 4}`,
      half('wood'),
      2.2,
    ) // prettier-ignore
    .rect(1047, base - 4, 10, 7, light('rock'));
}

function smithy(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('smithy');
  if (level === 0) {
    return;
  }
  const s = 1.15 + Math.min(level, 6) * 0.05;
  house(kit, 474, 337, s, { roof: 'slate', wall: 'stone', w: 32, tall: 1.05, timber: false });
  // A forja aberta para a rua, acesa a qualquer hora.
  const x = 474 + 5 * s;
  land.area(
    d`M${x - 5 * s} ${337}v${-6 * s}q${5 * s} ${-4 * s} ${10 * s} 0v${6 * s}Z`,
    shade('ink'),
  );
  if (!kit.famine) {
    kit.flame(x, 337, 0.62 * s);
    kit.smoke(474 + 3.5 * s, 337 - 25 * s, 0.75 * s, true, 0.5);
  }
  land.area(`M${x + 10} 339h9l-2.500 -2.500v-2h4v-2.500h-12q1 3 4 4Z`, plain('steel'));
  if (level >= 4) {
    house(kit, 505, 341, 0.95, {
      roof: 'slate',
      wall: 'stone',
      w: 24,
      chimney: false,
      timber: false,
    });
  }
}

function tavern(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('tavern');
  if (level === 0) {
    return;
  }
  const s = 1.2 + Math.min(level, 5) * 0.05;
  house(kit, 548, 348, s, { roof: 'green', w: 34, tall: level >= 3 ? 1.75 : 1.15, smoke: true });
  // A tabuleta com a caneca.
  const x = 548 + 18 * s;
  land
    .line(d`M${x} 349V324M${x} 326H${x + 11}`, shade('wood'), 1.8)
    .rect(x + 3, 328, 9, 9, plain('log'))
    .rect(x + 5, 330, 4, 5, plain('gold'))
    .line(d`M${x + 9} 331h1.500v3h-1.500`, plain('gold'), 0.8);
  if (kit.torches) {
    kit.glow(x + 6, 332, 15, 0.9);
  }
}

function guild(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('guild');
  if (level === 0) {
    return;
  }
  const s = 1.25 + Math.min(level, 4) * 0.06;
  if (level >= 3) {
    tower(kit, 728, 342, 15, 34 + level * 3, { roof: 'purple', windows: 2, flag: 'purple' });
  }
  house(kit, 696, 344, s, {
    roof: 'purple',
    wall: 'stone',
    w: 38,
    tall: level >= 2 ? 1.6 : 1.2,
    chimney: false,
  });
  if (level < 3) {
    kit.flag(696 - 12.5 * s, 344 - 22 * s, 'purple', 0.9);
  }
  // O escudo com as espadas, na empena.
  const [x, y] = [696 - 12.5 * s, 344 - (level >= 2 ? 19 : 14) * s];
  land
    .line(d`M${x - 5} ${y - 4}l10 9M${x + 5} ${y - 4}l-10 9`, plain('steel'), 1.3)
    .area(d`M${x - 3.5} ${y - 3}h7v4q0 4 -3.500 5.500q-3.500 -1.500 -3.500 -5.500Z`, plain('gold'));
}

const STALLS: readonly (readonly [number, number, string])[] = [
  [672, 376, 'red'],
  [712, 382, 'blue'],
  [750, 377, 'gold'],
  [534, 380, 'green'],
  [788, 383, 'red'],
];

function market(kit: Kit): void {
  const { land, siege, famine, winter } = kit;
  const level = kit.level('market');
  if (level === 0 || siege) {
    return; // Com a Horda à porta, as barracas foram recolhidas.
  }
  STALLS.slice(0, Math.min(level + 1, STALLS.length)).forEach(([x, y, pigment]) => {
    land
      .oval(x, y + 0.5, 17, 2.6, shade('verge'), 0.35)
      .rect(x - 12, y - 9, 24, 9, shade('wood'))
      .rect(x - 12, y - 10, 24, 2, plain('wood'))
      .line(`M${x - 12} ${y}v-18M${x + 12} ${y}v-18`, shade('wood'), 1.4);
    for (let i = 0; i < 4; i++) {
      land.poly(
        [
          [x - 15 + i * 7.5, y - 15],
          [x - 12 + i * 6, y - 23],
          [x - 6 + i * 6, y - 23],
          [x - 7.5 + i * 7.5, y - 15],
        ],
        i % 2 ? plain(winter ? 'snow' : 'cloth') : plain(pigment),
      );
    }
    if (!famine) {
      ['log', 'green', 'red', 'gold'].forEach((goods, i) =>
        land.disc(x - 8 + i * 5.3, y - 11, 2.1, light(goods)),
      );
    }
  });
}

/* --- Lavouras -------------------------------------------------------------- */

type Field = readonly [Point, Point, Point, Point];
const FIELDS: readonly Field[] = [
  [[228, 336], [392, 334], [374, 354], [186, 357]],
  [[178, 362], [368, 359], [340, 388], [120, 392]],
  [[396, 358], [516, 357], [512, 384], [374, 387]],
]; // prettier-ignore

function farm(kit: Kit): void {
  const { land, winter, famine, random } = kit;
  const { season } = kit.props;
  const level = kit.level('farm');
  if (level === 0) {
    return;
  }
  const plots = Math.min(1 + Math.floor(level / 2), FIELDS.length);
  const mix = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  FIELDS.slice(0, plots).forEach((corners, index) => {
    const [a, b, c, e] = corners;
    // Uma terra em pousio na primavera: nem tudo cresce ao mesmo tempo.
    const fallow = index === 1 && season === 'spring' && !famine;
    const sown = !winter && !famine && !fallow;
    land.poly([...corners], plain(fallow ? 'soil' : 'crop'));
    const rows = 9;
    let furrows = '';
    for (let i = 0; i <= rows; i++) {
      const [from, to] = [mix(a, b, i / rows), mix(e, c, i / rows)];
      furrows += d`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`;
    }
    land.line(
      furrows,
      fallow ? shade('soil') : plain('furrow'),
      season === 'spring' ? 2.6 : 1.7,
      0.8,
    );
    if (sown && season === 'summer') {
      let ears = '';
      for (let i = 0; i < 70; i++) {
        const at = mix(mix(a, b, random()), mix(e, c, random()), random());
        ears += d`M${at[0]} ${at[1]}v-4`;
      }
      land.line(ears, light('straw'), 1.3);
    }
    if (sown && season === 'autumn') {
      for (const t of [0.22, 0.52, 0.8]) {
        const [x, y] = mix(mix(a, b, t), mix(e, c, t), 0.55);
        land
          .area(d`M${x - 8} ${y + 3}q1 -14 8 -15q7 1 8 15Z`, plain('straw'))
          .area(d`M${x} ${y - 12}q7 1 8 15h-7Z`, shade('straw'), 0.55);
      }
    }
  });
  if (famine) {
    land
      .line('M300 356v-28M289 337h22', shade('wood'), 2.4)
      .disc(300, 325, 4, plain('straw'))
      .area('M292 338l16 0l3 12h-22Z', shade('wood'));
  }
  if (level >= 4) {
    windmill(kit, 398, 331, 1 + Math.min(level, 10) * 0.03);
  }
}

function windmill(kit: Kit, x: number, y: number, s: number): void {
  const { land, live, winter } = kit;
  const at = (points: readonly Point[]): Point[] => points.map(([a, b]) => [x + a * s, y + b * s]);
  land
    .oval(x, y + 1, 14 * s, 3 * s, shade('verge'), 0.4)
    .poly(at([[-10, 0], [-6, -31], [6, -31], [10, 0]]), plain('plaster'))
    .poly(at([[-10, 0], [-6, -31], [-1, -31], [-3, 0]]), kit.left('plaster'))
    .poly(at([[3, 0], [2, -31], [6, -31], [10, 0]]), kit.right('plaster'))
    .poly(at([[-8, -30], [0, -41], [8, -30]]), plain(winter ? 'snowroof' : 'red'))
    .area(d`M${x - 3 * s} ${y}v${-7 * s}q${3 * s} ${-3 * s} ${6 * s} 0v${7 * s}Z`, shade('dark')); // prettier-ignore
  windowAt(kit, x - 1.5 * s, y - 20 * s, 3 * s, 4 * s);
  live.moving(kit.famine ? '' : 'pan-sails', x, y - 30 * s, () => {
    for (const angle of [20, 110, 200, 290]) {
      live.group(`transform="rotate(${angle}) scale(${s})"`, () =>
        live
          .rect(0.6, -24, 5.4, 19, plain('cloth'))
          .line('M0 0V-25M0 -11H6M0 -17.500H6', shade('wood'), 1),
      );
    }
    live.disc(0, 0, 1.8 * s, shade('wood'));
  });
}

/* --- As casas -------------------------------------------------------------- */

/** Onde cada família nova levanta a casa: x, y, tamanho, telhado (0 palha, 1 telha) e largura. */
const HOMES: readonly (readonly [number, number, number, number, number])[] = [
  [506, 324, 0.95, 0, 28],
  [732, 334, 0.95, 0, 27],
  [420, 350, 1.15, 1, 30],
  [764, 350, 1.15, 1, 30],
  [452, 364, 1.25, 0, 28],
  [814, 356, 1.25, 1, 32],
  [500, 364, 1.25, 1, 30],
  [856, 352, 1.1, 0, 28],
  [748, 368, 1.35, 0, 30],
  [404, 374, 1.3, 1, 32],
  [808, 380, 1.45, 1, 34],
  [350, 330, 0.9, 0, 26],
];

export const homes = (level: number) => (level === 0 ? 0 : Math.min(2 + level, HOMES.length));

/* --- A Academia -------------------------------------------------------------- */

/**
 * A cúpula, a torre e a janela de quatro cores, do outro lado da ponte. O edifício tem um nível só, e
 * nada aqui usa o acaso da cena: com ou sem ele, o resto do feudo fica no mesmo lugar.
 */
function academy(kit: Kit): void {
  if (kit.level('academy') === 0) {
    return;
  }
  const { land, winter } = kit;
  const [x, y, dome] = [1070, 353, winter ? 'snowroof' : 'green'];
  land.oval(x, y + 1, 46, 3.6, shade('verge'), 0.35);
  // A torre de trás, de telhado pontudo.
  land
    .rect(x + 22, y - 42, 7, 42, kit.left('stone')).rect(x + 28.6, y - 42, 7.4, 42, kit.right('stone')).rect(x + 20.6, y - 44, 17, 3.4, light('stone'))
    .poly([[x + 19.500, y - 43.600], [x + 29, y - 62], [x + 38.500, y - 43.600]], plain(winter ? 'snowroof' : 'blue')).poly([[x + 29, y - 62], [x + 38.500, y - 43.600], [x + 30, y - 43.600]], half(winter ? 'snowroof' : 'blue'));
  windowAt(kit, x + 27, y - 38, 3.6, 6);
  kit.flag(x + 29, y - 61, kit.field, 0.62);
  // A torre da cúpula.
  land
    .rect(x - 34, y - 46, 12, 46, kit.left('stone')).rect(x - 22.500, y - 46, 11.500, 46, kit.right('stone')).rect(x - 36, y - 49, 27, 4, light('stone')).rect(x - 35, y - 24, 25, 1.8, shade('stone'), 0.6)
    .area(d`M${x - 35} ${y - 49}Q${x - 35} ${y - 65} ${x - 22.5} ${y - 66}Q${x - 10} ${y - 65} ${x - 10} ${y - 49}Z`, plain(dome))
    .area(kit.sun > 0 ? d`M${x - 35} ${y - 49}Q${x - 35} ${y - 65} ${x - 22.5} ${y - 66}Q${x - 29} ${y - 60} ${x - 28.500} ${y - 49}Z` : d`M${x - 10} ${y - 49}Q${x - 10} ${y - 65} ${x - 22.5} ${y - 66}Q${x - 16} ${y - 60} ${x - 16.500} ${y - 49}Z`, shade(dome))
    .line(d`M${x - 22.5} ${y - 66}V${y - 70}M${x - 26.500} ${y - 74}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M${x - 26.500} ${y - 74}h8`, light('gold'), 1.3);
  for (const [dx, dy] of [[-30, -40], [-19, -40], [-30, -18], [-19, -18]] as const) windowAt(kit, x + dx, y + dy, 4, 7);
  // O corpo, com o vitral das quatro estações virado para o feudo.
  house(kit, x + 5, y, 1.86, { roof: 'blue', wall: 'stone', w: 26, tall: 1.4, chimney: false, timber: false });
  land.rect(x + 5.500, y - 26, 23.500, 25, kit.right('stone')).rect(x + 5.500, y - 3, 23.500, 3, shade('stone'));
  (['green', 'gold', 'red', 'blue'] as const).forEach((glass, i) => {
    const west = x + 7.4 + i * 5.3;
    const pane = d`M${west} ${y - 5}v${-13}q2.100 ${-4.2} 4.200 0v13Z`;
    land.area(pane, kit.windows && !kit.famine ? glowing(glass) : plain(glass)).line(pane + d`M${west} ${y - 12}h4.200`, shade('ink'), 0.7);
  });
  if (kit.windows && !kit.famine) kit.glow(x + 17, y - 13, 26, 0.5);
} // prettier-ignore

/* --- Andaimes e postos ------------------------------------------------------ */

/** O canteiro de cada edifício: o meio, o chão, a largura e a altura do andaime. */
const SITES: Readonly<Record<string, readonly [number, number, number, number]>> = {
  townHall: [600, 262, 108, 62],
  farm: [300, 340, 36, 20],
  lumberMill: [326, 321, 42, 28],
  quarry: [1066, 298, 44, 34],
  goldMine: [790, 324, 48, 34],
  housing: [786, 344, 34, 26],
  granary: [214, 330, 50, 34],
  warehouse: [842, 334, 52, 32],
  watchtower: [432, 304, 30, 62],
  palisade: [676, 294, 54, 34],
  tavern: [548, 350, 50, 36],
  guild: [698, 346, 58, 38],
  market: [712, 382, 40, 24],
  smithy: [476, 339, 44, 32],
  barracks: [524, 271, 46, 28],
  chapel: [694, 275, 42, 42],
  academy: [1068, 354, 72, 52],
};

function scaffold(kit: Kit, building: string): void {
  const site = SITES[building];
  if (site === undefined) {
    return;
  }
  const { land } = kit;
  const [x, y, w, h] = site;
  const west = x - w / 2;
  if (kit.level(building) === 0) {
    // Obra nova: só o alicerce e a pilha de tábuas.
    land
      .rect(west + 4, y - 5, w - 8, 6, plain('stone'))
      .rect(west + 4, y - 5, w - 8, 2, light('stone'))
      .rect(x - 8, y - 9, 16, 2, plain('log'))
      .rect(x - 6, y - 11.5, 14, 2, light('log'));
  }
  const bays = Math.max(2, Math.round(w / 18));
  let poles = '';
  for (let i = 0; i <= bays; i++) {
    poles += d`M${west + (w / bays) * i} ${y + 2}V${y - h - (i % 2) * 5}`;
  }
  land.line(poles, plain('pine'), 1.8);
  const decks = h > 44 ? [0.32, 0.64, 0.96] : [0.45, 0.92];
  decks.forEach((level, i) => {
    const deck = y - h * level;
    land
      .line(d`M${west - 3} ${deck}H${west + w + 3}`, light('pine'), 2)
      .line(d`M${west + (w / bays) * i} ${deck + h * 0.3}L${west + (w / bays) * (i + 1)} ${deck}`, half('pine'), 1.2); // prettier-ignore
  });
  // A talha com um bloco no ar, e quem trabalha no andaime.
  const mast = west + w + 1;
  land
    .line(d`M${mast} ${y + 2}V${y - h - 13}M${mast - 3} ${y - h - 9}L${mast + 13} ${y - h - 13}`, half('pine'), 1.8)
    .line(d`M${mast + 12} ${y - h - 13}V${y - h * 0.62}`, shade('ink'), 0.8)
    .rect(mast + 8, y - h * 0.62, 8, 6, light('stone')); // prettier-ignore
  const deck = y - h * decks[decks.length - 1]!;
  land.rect(x - 2, deck - 8, 4, 7, plain('red')).disc(x, deck - 10, 2, plain('skin'));
}

export function outpost(kit: Kit, [x, y]: Point, state: PanoramaOutpost): void {
  const { land } = kit;
  if (state === 'building') {
    land
      .poly([[x - 6, y], [x - 5, y - 9], [x + 5, y - 9], [x + 6, y]], plain('stone', 1))
      .line(d`M${x - 8} ${y + 1}V${y - 23}M${x + 8} ${y + 1}V${y - 23}M${x - 10} ${y - 10}H${x + 10}M${x - 10} ${y - 20}H${x + 10}M${x - 8} ${y - 10}L${x + 8} ${y - 20}`, light('pine'), 1.4); // prettier-ignore
    return;
  }
  if (state === 'damaged') {
    // Sem telhado, quebrado de um lado, sem bandeira e ainda fumegando.
    land
      .poly([[x - 6, y], [x - 5, y - 20], [x - 2, y - 23], [x + 1, y - 13], [x + 4, y - 16], [x + 6, y]], half('stone', 1))
      .poly([[x + 1, y], [x + 1, y - 13], [x + 4, y - 16], [x + 6, y]], kit.right('stone', 1))
      .line(d`M${x - 11} ${y + 1}l7 -3M${x + 7} ${y + 1}l6 -4M${x + 5} ${y + 2}l8 0`, shade('dark'), 1.6); // prettier-ignore
    kit.smoke(x, y - 10, 0.55, true);
    kit.flame(x + 2, y - 5, 0.4);
    return;
  }
  land
    .poly([[x - 6, y], [x - 5, y - 24], [x + 5, y - 24], [x + 6, y]], kit.left('stone', 1))
    .poly([[x, y], [x, y - 24], [x + 5, y - 24], [x + 6, y]], kit.right('stone', 1))
    .rect(x - 7, y - 29, 14, 6, plain('stone', 1))
    .rect(x - 1.4, y - 18, 2.8, 5, kit.torches ? glowing('lamp') : shade('pane')); // prettier-ignore
  kit.flag(x, y - 29, kit.field, 0.75);
  if (kit.torches) {
    kit.glow(x, y - 18, 14);
  }
}

type PanoramaOutpost = 'building' | 'active' | 'damaged';

/* --- O conjunto, do fundo para a frente ------------------------------------- */

export function hilltop(kit: Kit): void {
  barracks(kit);
  chapel(kit);
  hall(kit);
  behind(kit, 'barracks', 'chapel', 'townHall');
  wall(kit);
  behind(kit, 'palisade');
}

const behind = (kit: Kit, ...buildings: string[]) =>
  buildings
    .filter((building) => kit.props.works.includes(building))
    .forEach((building) => scaffold(kit, building));

export function village(kit: Kit): void {
  farm(kit);
  behind(kit, 'farm');
  watchtower(kit);
  goldMine(kit);
  lumberMill(kit);
  granary(kit);
  warehouse(kit);
  behind(kit, 'quarry', 'watchtower', 'goldMine', 'lumberMill', 'granary', 'warehouse');
  // As casas e os ofícios juntos, por ordem de distância.
  const rows: (readonly [number, () => void])[] = HOMES.slice(0, homes(kit.level('housing'))).map(
    ([x, y, s, roof, w], i) => [
      y,
      () => house(kit, x, y, s, { roof: roof === 1 ? 'red' : 'thatch', w, smoke: i % 3 === 0 }),
    ],
  );
  const trades = { smithy: [337, smithy], tavern: [348, tavern], guild: [344, guild], market: [376, market] } as const; // prettier-ignore
  for (const [building, [y, draw]] of Object.entries(trades)) {
    rows.push([
      y,
      () => {
        draw(kit);
        behind(kit, building);
      },
    ]);
  }
  rows.push([
    SITES.academy![1],
    () => {
      academy(kit);
      behind(kit, 'academy');
    },
  ]);
  rows.push([SITES.housing![1], () => behind(kit, 'housing')]);
  rows.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
}
