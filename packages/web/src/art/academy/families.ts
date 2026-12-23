import { motif } from '../portraitWear';
import type { Mark } from '../portraitFace';
import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { disc } from '../shapes';
import { figure } from '../years/cast';
import { damiana } from './familiesCast';
import type { LessonArt } from './types';

/** Um afilhado à espreita: o rosto em (x, y), o cabelo e para onde olha. */
const godchild = (x: number, y: number, r: number, coat: string, hair: string, skin: string, look: number): Mark[] => [
  [coat, `M${x - r * 1.5} 150Q${x - r * 1.5} ${y + r} ${x} ${y + r * 0.8}Q${x + r * 1.5} ${y + r} ${x + r * 1.5} 150Z`],
  [hair, disc(x, y - r * 0.2, r * 1.14)],
  [skin, disc(x, y + r * 0.12, r * 0.94)],
  [hair, `M${x - r} ${y - r * 0.1}Q${x - r * 0.9} ${y - r * 1.2} ${x} ${y - r * 1.2}Q${x + r * 0.9} ${y - r * 1.2} ${x + r} ${y - r * 0.1}Q${x + r * 0.3} ${y - r * 0.6} ${x - r} ${y - r * 0.1}Z`],
  ['ink', disc(x - r * 0.34 + look, y + r * 0.16, r * 0.13) + disc(x + r * 0.34 + look, y + r * 0.16, r * 0.13)],
  ['ink', `M${x - r * 0.26 + look} ${y + r * 0.54}q${r * 0.26} ${r * 0.24} ${r * 0.52} 0`, 1.2],
]; // prettier-ignore

const bundles = ['red', 'gold', 'blue', 'purple', 'green', 'wine'];

/** Na primavera, uma família inteira na ponte, do mais alto ao que ninguém contou. */
function arrival(kit: Kit): void {
  const { season, mood } = kit.props;
  if (season !== 'spring' || mood !== 'peace' || kit.night) return;
  const { land } = kit;
  ([[978, 1.15], [967, 1.05], [957.5, 0.62], [949, 0.95], [940.5, 0.56], [932, 0.66], [917, 0.5]] as const).forEach(([x, s], i) => {
    // O dorso da ponte.
    const y = 329 + ((x - 940) / 36) ** 2 * 6;
    const robe = bundles[i % 6]!;
    land
      .area(d`M${x - 2.8 * s} ${y}L${x - 1.8 * s} ${y - 8 * s}Q${x} ${y - 9.6 * s} ${x + 1.8 * s} ${y - 8 * s}L${x + 2.8 * s} ${y}Z`, plain(robe))
      .disc(x, y - 11 * s, 2.1 * s, plain('skin')).area(d`M${x - 2.3 * s} ${y - 11 * s}q${2.3 * s} ${-4.4 * s} ${4.6 * s} 0Z`, shade('dark'));
    // Quem é grande leva a trouxa.
    if (s > 0.9) land.disc(x + 3.6 * s, y - 9.4 * s, 2.7 * s, light(bundles[(i + 2) % 6]!)).line(d`M${x - 3 * s} ${y - 6 * s}L${x + 5 * s} ${y - 11 * s}`, half('wood'), 0.9);
  });
} // prettier-ignore

const PERSON = (x: number, y: number, s: number) => {
  const n = (value: number) => Math.round(value * 10) / 10;
  return [
    `M${n(x - 10 * s)} ${y}Q${n(x - 11 * s)} ${n(y - 22 * s)} ${n(x - 5 * s)} ${n(y - 27 * s)}H${n(x + 5 * s)}Q${n(x + 11 * s)} ${n(y - 22 * s)} ${n(x + 10 * s)} ${y}Z`,
    `M${n(x - 7.5 * s)} ${n(y - 33 * s)}a${n(7.5 * s)} ${n(7.5 * s)} 0 1 0 ${n(15 * s)} 0a${n(7.5 * s)} ${n(7.5 * s)} 0 1 0 ${n(-15 * s)} 0Z`,
  ] as const;
}; // prettier-ignore

/** Famílias inteiras: Damiana, madrinha de meia estrada. */
export const art: LessonArt = {
  emblem: [
    // A casa por cima de todos, e a porta que não chega.
    ['M-35 -8L0 -36L35 -8L30 -1L0 -25L-30 -1Z', 'red'],
    ['M-26 -4L0 -25L26 -4V34H-26Z', 'cloth'],
    [PERSON(-13, 34, 1)[0], 'blue'],
    [PERSON(-13, 34, 1)[1], 'lamp'],
    [PERSON(12, 34, 0.9)[0], 'purple'],
    [PERSON(12, 34, 0.9)[1], 'lamp'],
    [PERSON(-28, 35, 0.62)[0], 'green'],
    [PERSON(-28, 35, 0.62)[1], 'lamp'],
    [PERSON(0, 35, 0.58)[0], 'red'],
    [PERSON(0, 35, 0.58)[1], 'lamp'],
    [PERSON(28, 35, 0.68)[0], 'gold'],
    [PERSON(28, 35, 0.68)[1], 'lamp'],
  ],
  teacher: {
    pieces: { face: 'round', hair: 'tied', brow: 'thick', beard: 'none', hash: '00000001', skin: 'brown', hairColor: 'black' },
    mood: { resolve: -2.4, smile: 3.4 },
    tint: 'roadside',
    motif: motif('q4 3 0 7q-4 -4 0 -7m0 7v3'),
    // Os que couberam no quadro.
    behind: [
      ...godchild(18, 74, 10, 'azure', 'gules', 'skin', 1.4),
      ...godchild(103, 68, 9.5, 'flame', 'sable', 'skin-2', -1.4),
    ],
    clothes: [
      // Ela é larga: o xale passa do ombro.
      ['robe', 'M0 150Q-2 112 30 104Q46 98 60 98Q74 98 90 104Q122 112 120 150Z'],
      ['shade', 'M62 98Q74 98 90 104Q122 112 120 150H62Z'],
      ['petal', 'M44 99Q60 124 76 99Q104 104 116 128Q92 124 60 156Q28 124 4 128Q16 104 44 99Z'],
      ['shade', 'M61 113Q70 110 76 99Q104 104 116 128Q92 124 61 155Z'],
      ['gules', disc(30, 113, 4.4) + disc(50, 129, 4.4) + disc(74, 126, 4.4) + disc(94, 113, 4.4)],
      ['flame', disc(30, 113, 1.7) + disc(50, 129, 1.7) + disc(74, 126, 1.7) + disc(94, 113, 1.7) + disc(40, 121, 1.6) + disc(84, 119, 1.6)],
      ['linen', 'M10 126l-3 8M20 123l-2 8M30 125l-1 8M40 132l0 8M80 133l0 8M90 126l1 8M100 124l2 8M110 126l3 8', 1.8],
    ],
    over: [
      ['fold', 'M47.500 71Q44.500 75.500 47 80M72.500 71Q75.500 75.500 73 80M50 85.500Q60 90 70 85.500', 1.2],
      ['fold', 'M41.500 57.500l-2.800 -1.600M41.500 60.500l-2.800 .600M78.500 57.500l2.800 -1.600M78.500 60.500l2.800 .600', 1],
      ['linen', 'M54.400 75.400Q60 77 65.600 75.400Q64.400 79.600 60 79.800Q55.600 79.600 54.400 75.400Z'],
    ],
    cover: [
      ['gules', 'M36 46Q42 28 60 27Q78 28 84 46Q74 34 60 34Q46 34 36 46Z'],
      ['shade', 'M62 27Q78 28 84 46Q74 35 62 34Z'],
      ['flame', disc(48, 34.500, 1.5) + disc(60, 30.600, 1.5) + disc(72, 34.500, 1.5)],
      ['gold', 'M37 66a5.500 5.500 0 1 0 .2 0M83 66a5.500 5.500 0 1 0 .2 0', 2.2],
    ],
    // O mais novo, ao colo, e a mão que o segura.
    front: [
      ['linen', 'M60 150Q56 124 76 116Q96 112 104 128Q108 142 100 154Z'],
      ['linen-2', 'M86 114Q98 116 104 128Q108 142 100 154H88Q100 134 86 114ZM62 138Q76 146 100 138L101 142Q78 150 61 143Z'],
      ['skin', disc(83, 125, 9.5)],
      ['wood-2', 'M75 121Q78 113 85 115Q82 118 86 119Q81 119 75 121Z'],
      ['lash', 'M77 125.500q2.500 2 5 0M85 125.500q2.500 2 5 0', 1.4],
      ['smile', 'M81 130q2.400 1.500 4.600 0', 1.2],
      ['skin', 'M56 143Q58 134 68 137L80 142Q84 145 80 149Q68 153 58 150Z'],
      ['fold', 'M70 140l8 4M68 144l9 3', 1.1],
    ],
  },
  figure(kit, x, y, s) {
    figure(kit, x - 40 * s, y, s * 0.72, { robe: 'red', hair: 'barn', look: 1, mouth: 'open', hands: [[-16, -28], [20, -56]] });
    figure(kit, x + 38 * s, y, s * 0.64, { robe: 'gold', head: 'long', hair: 'dark', skin: 'wood', look: -1, mouth: 'smile' });
    damiana(kit, x, y, s, { hands: [[-32, -40], [34, -70]], look: 1 });
  },
  sign: { id: 'families', front: arrival },
}; // prettier-ignore
