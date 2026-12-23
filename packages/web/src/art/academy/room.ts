import { glowing, half, light, plain, shade } from '../panorama/kit';
import { d, seeded } from '../panorama/pen';
import type { PanoramaSeason } from '../panorama/types';
import { SceneKit } from '../scenes/kit';
import { figure } from '../years/cast';
import { at } from '../years/kit';
import { lancet, paneTints } from './glass';
import type { GlassPane, LessonArt } from './types';

/**
 * A sala da Academia: o vitral das quatro estações no meio, as estantes, a mesa e, havendo lição, quem
 * a dá. A luz que passa pelo vidro cai no chão com a cor de cada janela acesa.
 */

export type RoomSize = 'wide' | 'tall';
const SIZES = { wide: [1200, 470], tall: [480, 560] } as const;
export const roomBox = (size: RoomSize) => `0 0 ${SIZES[size].join(' ')}`;

const BOOKS = ['red', 'blue', 'green', 'wine', 'gold', 'purple', 'slate', 'cloth'];

function shelf(
  kit: SceneKit,
  x: number,
  w: number,
  top: number,
  floor: number,
  rows: number,
  luck: () => number,
): void {
  const { land } = kit;
  land
    .rect(x, top, w, floor + 6 - top, shade('dark'))
    .rect(x - 6, top - 9, w + 12, 11, plain('wood'))
    .rect(x - 6, top - 9, w + 12, 3, light('wood'));
  const tall = (floor - top) / rows;
  for (let row = 0; row < rows; row++) {
    const y = top + (row + 1) * tall;
    let at = x + 9;
    while (at < x + w - 16) {
      const luckNow = luck();
      if (luckNow < 0.1) {
        land
          .oval(at + 11, y - 13, 9, 8, half('barn'))
          .rect(at + 7, y - 25, 8, 8, half('barn'))
          .rect(at + 5, y - 27, 12, 3, plain('barn'));
        at += 27;
        continue;
      }
      if (luckNow < 0.18 && at < x + w - 34) {
        // Uma pilha deitada.
        for (let i = 0; i < 3; i++)
          land.rect(at + i, y - 11 - i * 6, 25 - i * 2, 5.4, half(BOOKS[Math.floor(luck() * 8)]!));
        at += 30;
        continue;
      }
      const [wide, high] = [6 + luck() * 8, tall * (0.52 + luck() * 0.26)];
      const tint = BOOKS[Math.floor(luck() * 8)]!;
      land
        .rect(at, y - 5 - high, wide, high, luck() < 0.5 ? half(tint) : plain(tint))
        .rect(at, y - 5 - high * 0.8, wide, 2, plain('gold'), 0.6);
      at += wide + 1.2;
    }
    land.rect(x, y - 5, w, 6, half('wood')).rect(x, y - 5, w, 1.6, light('wood'));
  }
  land
    .rect(x - 4, top, 7, floor + 6 - top, plain('wood'))
    .rect(x + w - 3, top, 7, floor + 6 - top, half('wood'));
}

/** O gato, em cima de dois livros. Dorme em qualquer lição. */
function cat(kit: SceneKit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () =>
    kit.land
      .rect(-26, -9, 54, 9, plain('red'))
      .rect(-26, -3, 54, 3, half('red'))
      .rect(-21, -17, 46, 8, half('blue'))
      .area('M-22 -17Q-20 -38 4 -37Q26 -35 25 -17Z', half('fire'))
      .area('M8 -37Q26 -35 25 -17H12Q18 -28 8 -37Z', shade('fire'))
      .line('M-2 -36q2 5 0 9M6 -36q2 5 0 9M14 -33q1 4 -1 8', shade('barn'), 2.4)
      .area(
        'M-26 -17Q-32 -28 -26 -34L-25 -41L-18 -36L-11 -40L-10 -31Q-7 -20 -14 -17Z',
        plain('fire'),
      )
      .line('M-24 -26q2 2 4 0M-17 -26q2 2 4 0', shade('ink'), 1.4)
      .disc(-18.6, -22.6, 1.1, shade('ink'))
      .line('M23 -20Q36 -14 30 6', half('fire'), 5.4)
      .disc(29, 9, 2.8, light('cloth')),
  );
}

function armillary(kit: SceneKit, x: number, y: number, r: number): void {
  const ring = (rx: number, ry: number) =>
    d`M${-rx} 0a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
  at(kit, x, y, 1, () =>
    kit.land
      .line(d`M0 ${-r * 0.8}V-3M-16 -2H16`, shade('gold'), 5.4)
      .group(d`transform="translate(0 ${-r * 1.9})"`, () =>
        kit.land
          .line(ring(r, r), plain('gold'), 4)
          .line(ring(r, r * 0.3), light('gold'), 3)
          .line(ring(r * 0.36, r), half('gold'), 2.4)
          .line(d`M${-r * 0.8} ${r * 0.62}L${r * 0.8} ${-r * 0.62}`, half('gold'), 2.4)
          .disc(0, 0, r * 0.2, glowing('lamp')),
      ),
  );
}

/** O cavalete de quem monta o vidro, com os potes de tinta. */
function easel(kit: SceneKit, x: number, y: number, busy: boolean, tint: string): void {
  const { land } = kit;
  land
    .oval(x, y, 62, 6, shade('ink'), 0.3)
    .line(
      d`M${x} ${y - 20}L${x + 6} ${y - 146}M${x - 42} ${y}L${x - 9} ${y - 146}M${x + 42} ${y}L${x + 9} ${y - 146}M${x - 34} ${y - 34}H${x + 34}`,
      plain('wood'),
      6,
    );
  land
    .rect(x - 30, y - 128, 60, 92, plain('log'))
    .rect(x - 25, y - 123, 50, 82, light('cloth'))
    // O risco da janela, a carvão, e a parte já colorida.
    .area(
      d`M${x - 16} ${y - 46}V${y - 92}Q${x - 14} ${y - 112} ${x} ${y - 118}Q${x + 14} ${y - 112} ${x + 16} ${y - 92}V${y - 46}Z`,
      busy ? glowing(tint) : plain('cloth'),
      busy ? 0.75 : 1,
    )
    .line(
      d`M${x - 16} ${y - 46}V${y - 92}Q${x - 14} ${y - 112} ${x} ${y - 118}Q${x + 14} ${y - 112} ${x + 16} ${y - 92}V${y - 46}ZM${x - 16} ${y - 62}L${x + 16} ${y - 94}M${x + 16} ${y - 62}L${x - 16} ${y - 94}M${x} ${y - 118}V${y - 46}`,
      shade('ink'),
      1.6,
    );
  (
    [
      [-76, 'red'],
      [-58, 'gold'],
      [-67, 'blue'],
    ] as const
  ).forEach(([dx, pot], i) => {
    const foot = y + (i === 2 ? 9 : 2);
    land
      .area(d`M${x + dx - 8} ${foot - 14}h16l-2 15h-12Z`, half('barn'))
      .oval(x + dx, foot - 14, 8, 2.8, glowing(pot));
  });
  land.line(d`M${x - 60} ${y - 4}l12 -24`, plain('pine'), 2.4);
}

export function drawRoom(props: {
  size: RoomSize;
  /** Dentro de casa há duas luzes: a do dia, pelo vidro, e a da vela. */
  light: 'day' | 'candle';
  season: PanoramaSeason;
  panes: readonly GlassPane[];
  teacher: Pick<LessonArt, 'figure'> | null;
}): string {
  const { size, panes, teacher } = props;
  const day = props.light === 'day';
  const kit = new SceneKit('room', day ? 'day' : 'dusk', props.season);
  const { land } = kit;
  const wide = size === 'wide';
  const [W, H] = SIZES[size];
  const luck = seeded(21);
  const floor = wide ? 352 : 408;
  const cx = W / 2;

  // A parede de pedra.
  land.rect(0, 0, W, floor, half('stone'));
  for (let i = 0; i < (wide ? 38 : 18); i++) {
    land.rect(Math.floor(luck() * (W / 60)) * 60, Math.floor(luck() * (floor / 22)) * 22 - 4, 60, 22, i % 2 ? shade('stone') : plain('stone'), 0.3);
  }
  let joints = '';
  for (let y = 18, row = 0; y < floor; y += 22, row++) {
    joints += d`M0 ${y}H${W}`;
    for (let x = row % 2 ? 0 : 30; x < W; x += 60) joints += d`M${x} ${y - 22}v22`;
  }
  land.line(joints, shade('stone'), 1.3, 0.34).rect(0, 0, W, floor, shade('pane'), 0.36);

  // O nicho, com a moldura de pedra em volta das quatro janelas.
  const [nw, nt, nb] = wide ? [508, 6, 306] : [436, 22, 346];
  const niche = (inset: number) => {
    const [half1, top] = [nw / 2 - inset, nt + inset];
    return d`M${cx - half1} ${nb}V${top + 130}Q${cx - half1 + 6} ${top + 6} ${cx} ${top}Q${cx + half1 - 6} ${top + 6} ${cx + half1} ${top + 130}V${nb}`;
  };
  const anyLit = panes.some(({ lit }) => lit !== null);
  land.disc(cx, nb - 130, nw * 0.68, kit.url('g'), anyLit ? 0.62 : 0.34);
  land
    .area(`${niche(0)}Z`, plain('stone')).line(niche(0), shade('stone'), 3).line(niche(7), light('stone'), 4)
    .rect(cx - nw / 2 - 14, nb, nw + 28, 12, light('stone')).rect(cx - nw / 2 - 14, nb + 12, nw + 28, 6, shade('stone'));
  const [lw, gap, side, middle] = wide ? [102, 118, 232, 268] : [90, 102, 248, 288];
  panes.forEach((pane, i) => {
    lancet(kit, `w${i}`, cx + (i - 1.5) * gap, nb - 5, lw, i === 0 || i === 3 ? side : middle, pane, 2.4);
  });

  // O piso, e nele a cor das janelas acesas.
  land.rect(0, floor, W, H - floor, shade('timber')).rect(0, floor, W, 5, shade('dark'));
  let boards = '';
  for (let i = -14; i <= 14; i++) boards += d`M${cx + i * 58} ${floor}L${cx + i * 104} ${H}`;
  land.line(d`M0 ${floor + 28}H${W}M0 ${floor + 68}H${W}` + boards, shade('dark'), 1.6, 0.4);
  if (day) {
    const slant = wide ? -70 : -34;
    panes.forEach(({ lit, season }, i) => {
      if (lit === null) return;
      const [x0, tints] = [cx + (i - 1.5) * gap, paneTints(season)];
      const spot = (y: number, a: number) => {
        const across = x0 + a - lw / 2;
        return [across + ((y - floor) / (H - floor)) * (slant + (across - cx) * 0.55), y] as const;
      };
      for (let n = 0; n < 4; n++) {
        const y0 = floor + 7 + (n * (H - floor - 7)) / 4;
        const y1 = y0 + (H - floor) / 4 - 4;
        land.poly([spot(y0, 8), spot(y0, lw / 2 - 2), spot(y1, lw / 2 - 2), spot(y1, 8)], glowing(tints[(n + i) % 4]!), 0.36);
        land.poly([spot(y0, lw / 2 + 2), spot(y0, lw - 8), spot(y1, lw - 8), spot(y1, lw / 2 + 2)], glowing(tints[(n + i + 1) % 4]!), 0.36);
      }
      land.poly([[x0 - lw / 2 + 6, nb - 180], [x0 + lw / 2 - 6, nb - 180], [x0 + lw / 2 + slant * 0.7, H], [x0 - lw / 2 - 26 + slant * 0.7, H]], glowing(tints[1]!), 0.07);
    });
  }

  if (wide) {
    shelf(kit, 26, 128, 58, floor, 5, luck);
    shelf(kit, 172, 122, 92, floor, 4, luck);
    shelf(kit, 906, 122, 92, floor, 4, luck);
    shelf(kit, 1046, 128, 58, floor, 5, luck);
    land.group('transform="translate(316 362) rotate(7)"', () => {
      let rungs = '';
      for (let i = 18; i < 250; i += 24) rungs += `M-11 ${-i}H11`;
      land.line('M-13 0V-262M13 0V-262', plain('wood'), 5).line(rungs, light('wood'), 4);
    });
  }

  // A mesa, com quem ensina por trás dela.
  const [mx, my, mw] = wide ? [772, 404, 344] : [112, 500, 330];
  const px = wide ? 868 : 214;
  if (teacher === null) {
    // Sem lição, a cadeira espera.
    at(kit, px, my + 26, 1.35, () =>
      land.rect(-19, -86, 6, 80, half('wood')).rect(13, -86, 6, 80, shade('wood')).rect(-14, -80, 28, 9, plain('wood')).rect(-14, -62, 28, 6, half('wood')).disc(-16, -88, 4, plain('wood')).disc(16, -88, 4, half('wood')));
  } else {
    teacher.figure(kit, px, my + 36, wide ? 1.62 : 1.7);
  }
  land
    .oval(mx + mw / 2, H - 3, mw * 0.55, 7, shade('ink'), 0.35)
    .rect(mx + 26, my + 14, mw - 52, 30, shade('dark')).rect(mx + 14, my + 14, 15, H - my - 14, half('wood')).rect(mx + mw - 29, my + 14, 15, H - my - 14, shade('wood'))
    .rect(mx, my, mw, 11, light('wood')).rect(mx, my + 10, mw, 6, shade('wood'));
  // O livro aberto, a vela, o gato e a esfera.
  land
    .poly([[px - 44, my - 1], [px - 3, my - 9], [px + 1, my + 5], [px - 42, my + 9]], light('cloth')).poly([[px - 3, my - 9], [px + 38, my - 1], [px + 44, my + 9], [px + 1, my + 5]], plain('cloth'))
    .line(d`M${px - 36} ${my + 1}l28 -5M${px - 35} ${my + 5}l28 -4M${px + 6} ${my - 3}l26 5M${px + 8} ${my + 1}l26 5`, shade('soil'), 1.3);
  const vx = wide ? 962 : 304;
  kit.glow(vx, my - 34, 66, day ? 0.5 : 1);
  land.rect(vx - 5, my - 26, 10, 26, light('cloth')).rect(vx + 1, my - 26, 4, 26, half('cloth')).oval(vx, my, 13, 3.6, half('gold'));
  kit.flame(vx, my - 26, 1.4);
  armillary(kit, wide ? 1062 : 402, my, wide ? 34 : 27);
  cat(kit, wide ? 798 : 142, my, wide ? 0.92 : 0.86);

  // Quem aprende: dois de costas, no banco, e o vidro no cavalete.
  const busy = panes.find(({ rising }) => rising !== null);
  if (wide) {
    easel(kit, 408, 456, busy !== undefined, busy === undefined ? 'cloth' : paneTints(busy.season)[0]!);
  }
  if (teacher !== null) {
    const [bx, by] = wide ? [604, 466] : [50, 556];
    if (wide) figure(kit, bx, by + 8, 0.98, { robe: 'green', hair: 'straw', head: 'long', back: true });
    figure(kit, bx + (wide ? 54 : 0), by + 8, wide ? 0.9 : 1, { robe: 'barn', hair: 'dark', back: true });
  }
  return land.toString();
} // prettier-ignore
