import { wrinkles } from '../houses/face';
import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d, type Point } from '../panorama/pen';
import { motif } from '../portraitWear';
import type { LessonArt } from './types';
import { awns, grains, simeao } from './winterRyeCast';

/** O pedaço da primeira lavoura que é do centeio. */
const PLOT: readonly Point[] = [[214, 344], [312, 342], [297, 356], [190, 357.4]]; // prettier-ignore

/** No inverno, o centeio em pé na neve e o primeiro feixe; na primavera, o canteiro com dono. */
function plot(kit: Kit): void {
  const { season, mood } = kit.props;
  if (kit.level('farm') === 0 || mood === 'famine' || (season !== 'winter' && season !== 'spring')) return;
  const { land } = kit;
  const cold = season === 'winter';
  const [nw, ne, se, sw] = PLOT as [Point, Point, Point, Point];
  land.poly(PLOT, cold ? half('soil') : shade('soil'), cold ? 0.55 : 0.9);
  for (let row = 0; row < 4; row++) {
    const t = (row + 0.6) / 4;
    const [west, east, y] = [nw[0] + (sw[0] - nw[0]) * t, ne[0] + (se[0] - ne[0]) * t, nw[1] + (sw[1] - nw[1]) * t];
    let [stems, ears] = ['', ''];
    for (let i = 0; i < 15; i++) {
      const x = west + ((i + 0.5 + (row % 2) * 0.3) * (east - west)) / 15;
      // O canto de cá já foi ceifado.
      if (cold && x < 226 + row * 3) continue;
      stems += d`M${x} ${y}q${i % 2 ? 0.6 : -0.6} -4 0 ${cold ? -7.5 : -4}`;
      if (cold) ears += d`M${x} ${y - 6.5}q-1.9 -2.6 0 -5.4q1.900 2.8 0 5.4Z`;
    }
    land.line(stems, cold ? half('green') : light('green'), 1.3);
    if (cold) land.area(ears, plain('gold')).line(d`M${west - 2} ${y + 1.4}H${east}`, light('snow'), 1.5, 0.9);
  }
  if (cold) {
    for (const [x, y] of [[238, 360], [251, 363]] as const) {
      land.area(d`M${x - 5} ${y}L${x - 1.4} ${y - 7}L${x - 5} ${y - 14}H${x + 5}L${x + 1.4} ${y - 7}L${x + 5} ${y}Z`, light('straw')).line(d`M${x - 2.4} ${y - 7}h4.800`, shade('wood'), 1.5);
    }
    return;
  }
  // Quatro estacas, um fio e um trapo: aqui não se pisa.
  land.line(d`M${sw[0]} ${sw[1] - 5}L${nw[0]} ${nw[1] - 5}L${ne[0]} ${ne[1] - 5}L${se[0]} ${se[1] - 5}Z`, light('cloth'), 0.9, 0.9);
  let stakes = '';
  for (const [x, y] of PLOT) stakes += d`M${x} ${y + 1}v-9`;
  land.line(stakes, shade('wood'), 1.9).poly([[252, 338], [261, 338], [259, 341], [261, 344], [252, 343.500]], plain('red'));
} // prettier-ignore

/** Uma espiga de cinco grãos gordos: no vidro, o chumbo come o que for miúdo. */
const EAR = (x: number, y: number, s: number) => {
  let path = '';
  for (const [side, up] of [[-1, 0], [1, 0], [-1, 10], [1, 10]] as const) path += d`M${x} ${y - up * s}q${side * 10 * s} ${-3 * s} ${side * 7 * s} ${-14 * s}q${-side * 7 * s} ${4 * s} ${-side * 7 * s} ${14 * s}Z`;
  return path + d`M${x} ${y - 19 * s}q${-6 * s} ${-6 * s} 0 ${-14 * s}q${6 * s} ${8 * s} 0 ${14 * s}Z`;
}; // prettier-ignore

/** Centeio de inverno: Simeão, lavrador velho. */
export const art: LessonArt = {
  emblem: [
    ['M0 24Q-3 4 0 -12M-15 26Q-16 8 -20 -4M15 26Q16 8 20 -4', 'leafglass', 3.4],
    ['M-1 18Q-12 12 -13 0Q-2 4 -1 18ZM1 18Q12 12 13 0Q2 4 1 18Z', 'green'],
    [EAR(0, -4, 1), 'gold'],
    [EAR(-22, 2, 0.78), 'lamp'],
    [EAR(22, 2, 0.78), 'lamp'],
    ['M-35 22Q-22 10 -8 20Q4 12 14 20Q26 12 35 22V35H-35Z', 'cloth'],
    ['M-35 30Q-16 22 0 30T35 29V36H-35Z', 'ice'],
  ],
  teacher: {
    pieces: { face: 'long', hair: 'bald', brow: 'thick', beard: 'full', hash: '00000002', skin: 'tan', hairColor: 'white' },
    mood: { resolve: -1.8, smile: 0.4 },
    tint: 'ryefield',
    motif: motif('q-3 5 0 10M0 0q3 5 0 10'),
    // O centeio, mais alto do que ele.
    behind: [
      ['vert', 'M13 150Q17 110 14 88M27 150Q28 124 25 108M106 150Q102 112 107 84M94 150Q93 122 96 106', 2],
      ['gold', grains(14, 90, 3.6) + grains(25, 110, 3) + grains(107, 86, 3.6) + grains(96, 108, 3)],
      ['gold-3', awns(14, 90, 3.6) + awns(107, 86, 3.6), 1],
    ],
    clothes: [
      ['linen', 'M44 102Q60 124 76 102L84 112L70 150H50L36 112Z'],
      ['linen-2', 'M61 118Q70 113 76 102L84 112L70 150H61Z'],
      ['wood-2', 'M31 108L41 150M89 108L79 150', 6],
      ['gold', 'M36.500 131h.1M83.500 131h.1', 4],
    ],
    over: [
      ...wrinkles(true),
      // As pálpebras de quem passou a vida contra o sol.
      ['skin', 'M43.800 59.600Q50 51.400 57 59.200Q50.400 57.200 43.800 59.600Z'],
      ['skin-2', 'M63 59.200Q70 51.400 76.200 59.600Q69.600 57.200 63 59.200Z'],
      ['lash', 'M44.400 59.600Q50.400 57 56.400 59.200M63.600 59.200Q69.600 57 75.600 59.600', 1.5],
    ],
    cover: [
      ['flame', 'M36 41Q34 9 50 8Q60 13 70 8Q87 9 84 41Q60 31 36 41Z'],
      ['shade', 'M68 8.600Q87 9 84 41Q76 37.500 66 36Q76 22 68 8.600Z'],
      ['wood', 'M35.400 32Q60 22 84.600 32L84.400 40Q60 30 35.600 40Z'],
      ['flame', 'M4 50Q18 33 60 31Q102 33 116 50Q104 53 84 47Q60 40 36 47Q16 53 4 50Z'],
      ['shade', 'M4 50Q16 53 36 47Q60 40 84 47Q104 53 116 50Q96 42.500 84 41.500Q60 35 36 41.500Q22 43 4 50ZM62 31Q102 33 116 50Q96 42 84 41.500Q72 38 62 37.600Z'],
      ['gold-3', 'M41 27Q43 17 49 14M55 26Q55 18 57 14M66 26Q67 19 66 14M76 28Q77 20 73 14M20 43Q34 36 50 34.600M100 43Q88 37 74 35.400', 1.1],
      ['vert', 'M80 37L96 20', 2],
      ['gold', grains(95, 22, 2.6)],
    ],
    // Um punhado de terra, com quem ele estava a falar.
    front: [
      ['skin', 'M34 134Q36 126 45 130Q60 139 75 130Q84 126 86 134Q86 148 72 153H48Q34 148 34 134Z'],
      ['wood', 'M39 134Q42 124 50 124Q55 119 61 122Q67 119 71 124Q79 125 81 134Q60 145 39 134Z'],
      ['shade', 'M61 122Q67 119 71 124Q79 125 81 134Q70 139 61 139.600Z'],
      ['wood-2', 'M50 129h.1M57 133h.1M66 128h.1M72 133h.1M45 133h.1', 2.6],
      ['vert', 'M60 123V112', 2],
      ['vert', 'M60 116Q50 115 48 106Q59 106 60 116ZM60 114Q69 112 72 103Q61 104 60 114Z'],
      ['fold', 'M41 138q3 6 9 9M47 137q3 5 8 7M79 138q-3 6 -9 9M73 137q-3 5 -8 7', 1.1],
    ],
    stoop: 3,
  },
  figure(kit, x, y, s) {
    simeao(kit, x, y, s, { hands: [[-24, -50], [20, -44]], look: -1 });
    const { land } = kit;
    land.oval(x - 25 * s, y - 55 * s, 7 * s, 4 * s, plain('soil')).line(d`M${x - 25 * s} ${y - 57 * s}v${-9 * s}`, light('green'), 2.4).area(d`M${x - 25 * s} ${y - 63 * s}q${-6 * s} ${-1 * s} ${-7 * s} ${-6 * s}q${6 * s} 0 ${7 * s} ${6 * s}ZM${x - 25 * s} ${y - 62 * s}q${6 * s} ${-1 * s} ${7 * s} ${-6 * s}q${-6 * s} 0 ${-7 * s} ${6 * s}Z`, light('green'));
  },
  sign: { id: 'winterRye', front: plot },
}; // prettier-ignore
