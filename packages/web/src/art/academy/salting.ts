import { wrinkles } from '../houses/face';
import type { Mark } from '../portraitFace';
import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { at } from '../years/kit';
import { ham, tomasia } from './saltingCast';
import type { LessonArt } from './types';

/** O ano inteiro, o varal dos presuntos junto do Celeiro; no verão, o sal que saiu da Mina. */
function larder(kit: Kit): void {
  const { season, mood } = kit.props;
  const { land } = kit;
  if (mood === 'famine') return;
  if (mood !== 'siege') {
    land.oval(207, 347, 25, 2.4, shade('verge'), 0.35).line('M186 347V324M228 347V324M182 325.500H232', shade('wood'), 2.2);
    for (const x of [193, 202.400, 211.800, 221]) at(kit, x, 327, 0.25, () => ham(kit, false, 'skin'));
    if (kit.winter) land.line('M182 324H232', light('snow'), 1.6);
  }
  if (season === 'summer' && kit.level('goldMine') > 0) {
    for (const [x, y, s] of [[852, 356, 1], [866, 358, 0.8]] as const) {
      land.area(`M${x - 10 * s} ${y}Q${x - 3 * s} ${y - 11 * s} ${x} ${y - 12 * s}Q${x + 4 * s} ${y - 11 * s} ${x + 11 * s} ${y}Z`, light('snow')).area(`M${x} ${y - 12 * s}Q${x + 4 * s} ${y - 11 * s} ${x + 11 * s} ${y}H${x + 3 * s}Q${x + 5 * s} ${y - 6 * s} ${x} ${y - 12 * s}Z`, half('snow'));
    }
    land.line('M848 356L842 343', half('wood'), 1.5).area('M846 351l5 -1l0 6l-4 1Z', plain('steel'));
  }
} // prettier-ignore

/** Um presunto do fundo do retrato, com o nó em (x, y). */
const hung = (x: number, y: number, s: number): Mark[] => {
  const n = (value: number) => Math.round(value * 10) / 10;
  const path = (text: string) => text.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a: string, b: string) => `${n(x + Number(a) * s)} ${n(y + Number(b) * s)}`);
  return [
    ['wood-2', `M${x} 0V${y}`, 1.8],
    ['linen', path('M-3 0L3 0L3 12L-3 12Z') + disc(x - 3 * s, y, 3.4 * s) + disc(x + 3 * s, y, 3.4 * s)],
    ['gules', path('M-5 8Q0 5 5 8Q7 20 16 30Q24 46 13 58Q0 67 -13 58Q-24 46 -16 30Q-7 20 -5 8Z')],
    ['shade', path('M2 6Q4 7 5 8Q7 20 16 30Q24 46 13 58Q8 62 1 63Q14 48 8 32Q3 20 2 6Z')],
    ['petal', path('M-14 46Q0 54 15 46Q15 54 10 57Q0 62 -10 57Q-15 54 -14 46Z')],
    ['white', disc(n(x - 7 * s), n(y + 32 * s), 1) + disc(n(x + 4 * s), n(y + 27 * s), 1) + disc(n(x), n(y + 40 * s), 1)],
  ];
}; // prettier-ignore

/** Salga: Tomásia, salgadeira. */
export const art: LessonArt = {
  emblem: [
    ['M-3 -36H4V-20H-3Z', 'cloth'],
    ['M-6 -36a4.500 4.500 0 1 1 7 0a4.500 4.500 0 1 1 7 0L4 -30H-4Z', 'cloth'],
    ['M-5 -23Q0 -26 6 -23Q9 -10 20 0Q29 16 17 28Q0 37 -16 28Q-28 16 -19 0Q-8 -10 -5 -23Z', 'rustglass'],
    ['M-21 12Q0 20 24 12Q24 22 17 28Q0 37 -16 28Q-24 22 -21 12Z', 'cloth'],
    ['M-15 18Q0 24 18 18Q17 25 12 27Q0 31 -11 27Q-16 25 -15 18Z', 'rosy'],
    ['M-30 -22L-25 -27L-20 -22L-25 -17ZM22 -26L27 -31L32 -26L27 -21ZM-34 2L-30 -2L-26 2L-30 6ZM28 -4L32 -8L36 -4L32 0Z', 'ice'],
    ['M-10 0h.1M4 -4h.1M10 5h.1M-4 8h.1', 'cloth', 4.4],
  ],
  teacher: {
    pieces: { face: 'long', hair: 'cropped', brow: 'thin', beard: 'none', hash: '00000001', skin: 'olive', hairColor: 'grey' },
    mood: { resolve: -3, smile: -0.6 },
    tint: 'brine',
    motif: motif('l3 3l-3 3l-3 -3Z'),
    behind: [
      ['wood', 'M0 14H120', 3.4],
      ...hung(20, 34, 0.62),
      ...hung(101, 31, 0.66),
    ],
    clothes: [
      ['linen', 'M46 100Q60 114 74 100L80 108Q60 126 40 108Z'],
      ['linen-2', 'M61 111Q69 108 74 100L80 108Q71 116 61 117Z'],
      ['leather', 'M34 150L42 112Q50 120 60 120Q70 120 78 112L86 150Z'],
      ['shade', 'M61 120Q70 120 78 112L86 150H61Z'],
      ['wood-2', 'M42 113L36 106M78 113L84 106', 3],
      ['white', 'M46 132h.1M55 126h.1M66 131h.1M74 125h.1M52 141h.1M62 143h.1', 2],
    ],
    over: [
      ...wrinkles(),
      ['fold', 'M44 71Q48 76 47.500 82M76 71Q72 76 72.500 82', 1.1],
      // A lágrima, uma só: a do mês.
      ['ice', 'M73.500 64Q77.600 70 73.500 73.500Q69.400 70 73.500 64Z'],
      ['spark', disc(72.600, 70.600, 0.9)],
    ],
    // Os dois coques e o pano dobrado em quatro.
    cover: [
      ['hair', disc(35, 58, 10) + disc(85, 58, 10)],
      ['hair-dark', disc(85, 58, 10)],
      ['hair-2', 'M29.500 58a5.500 5.500 0 1 1 6 5.400M32.600 58a2.600 2.600 0 1 1 3 2.500M79.500 58a5.500 5.500 0 1 1 6 5.400M82.600 58a2.600 2.600 0 1 1 3 2.500', 1.3],
      ['linen', 'M33 40L36 18H85L88 40Q60 29 33 40Z'],
      ['linen-2', 'M62 18H85L88 40Q75 34.500 62 33.600ZM36 18L42 24H79L85 18Z'],
      ['azure', 'M33.600 36.500Q60 25.500 87.400 36.500V41Q60 30 33 41Z'],
    ],
    // A pitada, que ela mede melhor do que balança.
    front: [
      ['skin', 'M78 152L84 132Q80 122 87 117Q95 112 102 117L106 126Q106 138 100 152Z'],
      ['skin-2', 'M97 115Q102 117 106 126Q106 138 100 152H92Q102 134 97 115Z'],
      ['skin', 'M84 124Q74 124 73 118Q75 113 87 116ZM89 116Q78 108 80 104Q85 101 96 113Z'],
      ['fold', 'M87 120l-9 -1M95 118q4 6 3 12M91 121q3 6 2 12', 1.1],
      ['white', 'M75 108h.1M72 124h.1M77 128h.1M70 131h.1M75 135h.1M72 140h.1M78 142h.1M69 146h.1M75 148h.1', 2.4],
    ],
  },
  figure(kit, x, y, s) {
    at(kit, x + 34 * s, y - 92 * s, s * 0.66, () => ham(kit));
    tomasia(kit, x, y, s, { hands: [[-26, -58], [33, -88]], look: -1 });
    kit.land.disc(x - 28 * s, y - 50 * s, 1.5 * s, light('snow')).disc(x - 24 * s, y - 45 * s, 1.5 * s, light('snow')).disc(x - 29 * s, y - 42 * s, 1.5 * s, light('snow'));
  },
  sign: { id: 'salting', front: larder },
}; // prettier-ignore
