import { conifer } from '../panorama/nature';
import { Batch, d, Pen, seeded } from '../panorama/pen';
import type { PanoramaHour, PanoramaMood, PanoramaSeason } from '../panorama/types';
import { glowing, Kit } from '../panorama/kit';

/** As tintas do panorama em outra medida, com as passagens de cor de uma cena só. */
export class SiegeKit extends Kit {
  override land: Pen;
  override readonly live: Pen;

  constructor(
    readonly id: string,
    look: { season: PanoramaSeason; hour: PanoramaHour; mood: PanoramaMood },
    feud: { hall?: number; banner?: { field: string; metal: string } } = {},
    /** Tudo em uma folha: a cena parada das ondas. */
    flat = false,
  ) {
    super({
      ...look,
      levels: { townHall: feud.hall ?? 1 },
      works: [],
      wall: { left: 'whole', center: 'whole', right: 'whole' },
      outposts: [],
      garrison: false,
      banner: feud.banner ?? { field: '', metal: '' },
      size: 'full',
    });
    this.land = new Pen();
    this.live = flat ? this.land : new Pen();
  }

  override url(name: string): string {
    return `url(#${this.id}-${name})`;
  }

  /** Desenha tudo o que `draw` puser no chão em poucas peças (`Batch`). */
  crowd(draw: () => void): void {
    const outer = this.land;
    const batch = new Batch();
    this.land = batch;
    draw();
    this.land = outer;
    outer.insert(batch.toString());
  }

  /** O fogo ao longe, que não se mexe. */
  ember(x: number, y: number, s: number): void {
    this.glow(x, y - 5 * s, 24 * s);
    this.land
      .area(
        d`M${x - 4 * s} ${y}q${-2 * s} ${-8 * s} ${4 * s} ${-14 * s}q0 ${5 * s} ${3 * s} ${6 * s}q${4 * s} ${4 * s} ${s} ${8 * s}Z`,
        glowing('fire'),
      )
      .area(
        d`M${x - 1.6 * s} ${y}q0 ${-5 * s} ${2.4 * s} ${-8 * s}q${2.6 * s} ${4 * s} ${s} ${8 * s}Z`,
        glowing('lamp'),
      );
  }
}

export type Look = { width: number; height: number; horizon: number };

/** O céu de uma cena inteira: as estrelas, o sol ou a lua e a luz em volta. */
export function heaven(
  kit: SiegeKit,
  { width, horizon }: Look,
  [x, y, r]: readonly [number, number, number],
  /** Quanto do astro a tempestade deixa ver. */
  clear = 1,
): void {
  const { land, night } = kit;
  const luck = seeded(91);
  land.rect(0, 0, width, horizon, kit.url('s'));
  if (night) {
    const count = Math.round(width / 13);
    for (const opacity of [0.45, 0.9]) {
      for (let i = 0; i < (opacity > 0.5 ? count / 3 : count); i++) {
        const spot = [luck() * width, luck() * horizon * 0.7] as const;
        land.disc(spot[0], spot[1], 0.5 + luck() * 1.1, glowing('star'), opacity);
      }
    }
  }
  land.disc(x, y, r * 7, kit.url('g'), clear).disc(x, y, r, 'p-orb tw', clear < 0.5 ? 0.75 : 1);
  if (night) {
    land
      .disc(x - r * 0.3, y - r * 0.2, r * 0.19, 'p-crater tw')
      .disc(x + r * 0.35, y + r * 0.3, r * 0.14, 'p-crater tw')
      .disc(x + r * 0.25, y - r * 0.45, r * 0.1, 'p-crater tw');
  }
}

const CLOUD =
  'M-90 0C-78 -9 -60 -9 -52 -12C-46 -28 -20 -31 -9 -19C4 -34 34 -28 38 -12C56 -15 66 -6 92 0C60 7 -56 7 -90 0Z';
const BELLY = 'M-90 0C-60 -4 -40 -3 -14 -6C14 -2 46 -7 92 0C60 7 -56 7 -90 0Z';

export function cloud(kit: Kit, x: number, y: number, s: number, opacity: number): void {
  kit.land.group(d`transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}"`, () =>
    kit.land.area(CLOUD, 'p-cloud tw').area(BELLY, 'p-belly tw', 0.55),
  );
}

/** Uma faixa de terreno, da linha `line` até o chão. */
export function ground(
  kit: Kit,
  line: (x: number) => number,
  width: number,
  floor: number,
  ink: string,
): void {
  let path = `M0 ${floor}`;
  for (let x = 0; x <= width; x += 10) {
    path += d`L${x} ${line(x)}`;
  }
  kit.land.area(`${path}L${width} ${floor}Z`, ink);
}

/** A mata ao longe, em poucas peças. */
export function woods(
  kit: SiegeKit,
  count: number,
  place: () => readonly [number, number, number] | null,
): void {
  kit.crowd(() => {
    for (let i = 0; i < count; i++) {
      const tree = place();
      if (tree !== null) {
        conifer(kit, ...tree, 3);
      }
    }
  });
}

/** Os flocos, duas vezes, um embaixo do outro: a folha desce metade dela e recomeça sem emenda. */
export function flakes(
  { width, height }: Look,
  count: number,
  largest: number,
  streaks = 0,
  once = false,
): string {
  const pen = new Pen();
  const luck = seeded(5);
  const tops = once ? [0] : [0, height];
  for (let i = 0; i < count; i++) {
    const [x, y, r] = [luck() * width, luck() * height, 0.8 + luck() * luck() * largest];
    tops.forEach((top) => pen.disc(x, y + top, r, glowing('flake'), 0.75));
  }
  for (let i = 0; i < streaks; i++) {
    const [x, y, run] = [luck() * width, luck() * height, 16 + luck() * 14];
    tops.forEach((top) =>
      pen.line(d`M${x} ${y + top}l${-run} ${run * 0.55}`, glowing('flake'), 1.1, 0.3),
    );
  }
  return pen.toString();
}
