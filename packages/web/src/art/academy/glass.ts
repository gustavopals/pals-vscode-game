import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { Batch, d, type Pen, seeded } from '../panorama/pen';
import type { PanoramaSeason } from '../panorama/types';
import type { Emblem, GlassPane } from './types';

/** O vitral: uma lanceta por estação, de vidro cortado e chumbo. */

const PANES: Record<PanoramaSeason, readonly string[]> = {
  spring: ['green', 'leafglass', 'green', 'seaglass'],
  summer: ['gold', 'straw', 'lamp', 'ember'],
  autumn: ['wine', 'red', 'rustglass', 'warpaint'],
  winter: ['blue', 'waterglass', 'ice', 'blue'],
};
const EDGE: Record<PanoramaSeason, readonly [string, string]> = {
  spring: ['rosy', 'cloth'],
  summer: ['red', 'cloth'],
  autumn: ['gold', 'blue'],
  winter: ['cloth', 'purple'],
};
/** O fundo do medalhão, para o emblema saltar. */
const HEART: Record<PanoramaSeason, string> = {
  spring: 'dawnglass',
  summer: 'blue',
  autumn: 'nightglass',
  winter: 'duskglass',
};

/** A marca da estação, no alto da janela: flor, sol, folha e floco. Diz de quem é a janela vazia. */
const MARKS: Record<PanoramaSeason, Emblem> = {
  spring: [
    ['M0 -4C-14 -14 -10 -32 0 -32C10 -32 14 -14 0 -4ZM4 -2C10 -18 28 -18 31 -9C33 0 17 9 4 -2ZM2 3C18 2 25 18 18 25C11 31 -2 19 2 3ZM-2 3C2 19 -11 31 -18 25C-25 18 -18 2 -2 3ZM-4 -2C-17 9 -33 0 -31 -9C-28 -18 -10 -18 -4 -2Z', 'rosy'],
    ['M-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z', 'lamp'],
  ],
  summer: [
    ['M0 -34L7 -18L24 -24L18 -7L34 0L18 7L24 24L7 18L0 34L-7 18L-24 24L-18 7L-34 0L-18 -7L-24 -24L-7 -18Z', 'ember'],
    ['M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z', 'lamp'],
  ],
  autumn: [
    ['M0 -34L8 -20L20 -24L17 -10L33 -8L22 4L28 14L10 14L0 24L-10 14L-28 14L-22 4L-33 -8L-17 -10L-20 -24L-8 -20Z', 'gold'],
    ['M0 -18V34M0 6L14 -6M0 6L-14 -6', 'wine', 3],
  ],
  winter: [
    ['M0 -33V33M-28.600 -16.500L28.600 16.500M-28.600 16.500L28.600 -16.500M-8 -28L0 -20L8 -28M-8 28L0 20L8 28M-28 -7L-17 -10L-20 -21M28 7L17 10L20 21M-28 7L-17 10L-20 21M28 -7L17 -10L20 -21', 'cloth', 4.6],
  ],
}; // prettier-ignore

/** Um emblema em volta de (x, y): aceso, com o vidro de cor; apagado, só o risco no vidro frio. */
export function drawEmblem(land: Pen, emblem: Emblem, x: number, y: number, s: number, lit = true): void {
  land.group(d`transform="translate(${x} ${y})` + ` scale(${s.toFixed(3)})"`, () => {
    for (const [path, glass, width] of emblem) {
      if (width !== undefined) {
        if (lit) land.line(path, shade('ink'), width + 3.4);
        land.line(path, lit ? glowing(glass) : glowing('ice'), width, lit ? 1 : 0.42);
      } else {
        if (lit) land.area(path, glowing(glass));
        land.line(path, lit ? shade('ink') : glowing('ice'), 2.6, lit ? 1 : 0.5);
      }
    }
  });
} // prettier-ignore

const arch = (x: number, y: number, w: number, h: number) => {
  const [r, top] = [w / 2, y - h];
  return d`M${x - r} ${y}V${top + w * 0.86}Q${x - r} ${top + w * 0.3} ${x} ${top}Q${x + r} ${top + w * 0.3} ${x + r} ${top + w * 0.86}V${y}Z`;
}; // prettier-ignore

/**
 * Uma lanceta com a base em (x, y). `id` prende os recortes a esta janela: a página pode ter várias.
 */
export function lancet(kit: Kit, id: string, x: number, y: number, w: number, h: number, pane: GlassPane, lead = 2.2): void {
  const { land } = kit;
  const { season, lit, rising, tradition } = pane;
  const [r, top] = [w / 2, y - h];
  const outline = arch(x, y, w, h);
  const [cx, cy, ring] = [x, y - h * 0.4, w * 0.4];
  const level = y - h * (rising?.share ?? 0);
  const step = w / 3.2;
  const rise = step * 1.36;

  const lattice = (color: boolean) => {
    const luck = seeded(season.length * 131 + 7);
    const pieces = new Batch();
    for (let j = -1; j * rise * 0.5 < h + rise; j++) {
      for (let i = -2; i <= 2; i++) {
        const [a, b] = [x + i * step + (j % 2 ? step / 2 : 0), y - j * rise * 0.5];
        const pick = luck();
        const tone = (i + j + 9) % 3;
        const at = [[a, b - rise / 2], [a + step / 2, b], [a, b + rise / 2], [a - step / 2, b]] as const;
        if (color) pieces.poly(at, glowing(PANES[season][Math.floor(pick * 4)]!), [0.84, 0.92, 1][tone]);
        else pieces.poly(at, glowing(tone === 0 ? 'cloth' : 'ice'), [0.2, 0.28, 0.36][Math.floor(pick * 3)]);
      }
    }
    land.insert(pieces.toString());
    let lines = '';
    const lean = h * (step / rise);
    for (let i = -9; i <= 9; i++) lines += d`M${x + i * step} ${y}l${lean} ${-h}M${x + i * step} ${y}l${-lean} ${-h}`;
    land.line(lines, shade('ink'), lead * 0.55, color ? 0.75 : 0.45);
  };
  const medal = (emblem: Emblem, color: boolean) => {
    land
      .disc(cx, cy, ring + 4, shade('ink'))
      .disc(cx, cy, ring + 2.2, glowing(color ? 'gold' : 'ice'), color ? 1 : 0.3)
      .disc(cx, cy, ring - 2, shade('ink'))
      .disc(cx, cy, ring - 3.4, color ? glowing(HEART[season]) : shade('pane'));
    drawEmblem(land, emblem, cx, cy, (ring - 3) / 47, color);
  };
  const crownMark = (color: boolean) => {
    const at = top + w * 0.35;
    land.disc(x, at, w * 0.155, shade('ink')).disc(x, at, w * 0.132, color ? glowing(HEART[season]) : shade('pane'));
    // A marca da estação tem cor até na janela vazia: é o convite.
    drawEmblem(land, MARKS[season], x, at, (w * 0.118) / 34, true);
  };
  const stained = (emblem: Emblem) => {
    lattice(true);
    const [first, second] = EDGE[season];
    const [count, wide] = [Math.round(h / 15), w * 0.075];
    const edge = new Batch();
    for (let i = 0; i < count; i++) {
      for (const side of [x - r, x + r - wide]) {
        edge.rect(side, y - (i + 1) * (h / count), wide, h / count - 1.4, glowing(i % 2 ? first : second));
      }
    }
    land.insert(edge.toString());
    land.line(d`M${x - r + wide} ${y}V${top}M${x + r - wide} ${y}V${top}`, shade('ink'), lead * 0.7);
    crownMark(true);
    const foot = y - h * 0.105;
    land
      .poly([[x, foot - w * 0.17], [x + w * 0.2, foot], [x, foot + w * 0.17], [x - w * 0.2, foot]], shade('ink'))
      .poly([[x, foot - w * 0.13], [x + w * 0.155, foot], [x, foot + w * 0.13], [x - w * 0.155, foot]], glowing(second))
      .disc(x, foot, w * 0.05, glowing(first));
    medal(emblem, true);
  };

  land.insert(
    d`<defs><clipPath id="` + `scene-${id}a"><path d="${outline}"/></clipPath><clipPath id="scene-${id}b">` +
      d`<rect x="${x - r}" y="${level}" width="${w}" height="${y - level}"/></clipPath></defs>`,
  );
  land.group(`clip-path="url(#scene-${id}a)"`, () => {
    land.rect(x - r, top, w, h, shade('pane'));
    if (lit !== null) {
      stained(lit);
    } else {
      lattice(false);
      crownMark(false);
      medal(rising?.emblem ?? MARKS[season], false);
    }
    if (rising !== null) {
      land.group(`clip-path="url(#scene-${id}b)"`, () => stained(rising.emblem));
      land.line(d`M${x - r} ${level}H${x + r}`, glowing('lamp'), 2.6);
    }
    // O brilho atravessado de quem olha o vidro de lado.
    land.area(d`M${x - r} ${y - h * 0.34}L${x + r} ${y - h * 0.86}V${y - h * 0.72}L${x - r} ${y - h * 0.2}Z`, 'p-snow tw', lit === null ? 0.05 : 0.1);
  });
  land.line(outline, shade('ink'), lead * 1.9);
  if (tradition) {
    land.line(outline, shade('gold'), lead * 2.6).line(outline, light('gold'), lead * 1.1);
    for (let i = 0; i < 5; i++) {
      for (const side of [x - r, x + r]) land.disc(side, y - (i + 0.5) * (h * 0.138), lead * 1.7, plain('gold'));
    }
    land
      .poly([[x, top - w * 0.15], [x + w * 0.09, top - w * 0.02], [x, top + w * 0.11], [x - w * 0.09, top - w * 0.02]], shade('gold'))
      .poly([[x, top - w * 0.11], [x + w * 0.06, top - w * 0.02], [x, top + w * 0.07], [x - w * 0.06, top - w * 0.02]], glowing('lamp'));
  }
} // prettier-ignore

/** As tintas de uma janela, para a luz que ela deixa no chão. */
export const paneTints = (season: PanoramaSeason): readonly string[] => PANES[season];

/** A pedra em volta de uma lanceta avulsa: o cartão da lição e o da galeria. */
export function framedLancet(kit: Kit, id: string, pane: GlassPane): void {
  const outer = arch(60, 172, 116, 168);
  kit.land.area(outer, half('stone')).line(arch(60, 172, 110, 163), light('stone'), 2.4);
  lancet(kit, id, 60, 168, 96, 152, pane, 2.4);
  kit.land.rect(0, 167, 120, 7, light('stone')).rect(0, 172, 120, 4, shade('stone'));
}
