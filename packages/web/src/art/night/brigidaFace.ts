import type { HouseFace } from '../houses/types';
import { motif } from '../portraitWear';
import { disc } from '../shapes';

/** Uma abelha em (x, y), nas peças do retrato. */
const bee = (x: number, y: number) =>
  [
    ['linen', `M${x - 1} ${y - 2}q-4 -5 0 -6q4 1 1 6ZM${x + 2} ${y - 2}q0 -6 4 -5q2 3 -3 5Z`],
    ['flame', `M${x - 5} ${y}q5 -5 10 0q-5 5 -10 0Z`],
    ['ink', `M${x - 1.4} ${y - 2.2}v4.400M${x + 1.6} ${y - 2.2}v4.400`, 1.3],
    ['ink', disc(x + 5, y, 1.7)],
  ] as const;

/** Brígida, das velas e das abelhas: chapéu largo, véu levantado, xale cor de mel. */
export const face: HouseFace = {
  pieces: { face: 'round', hair: 'loose', brow: 'thin', beard: 'none', hash: '00000001', skin: 'fair', hairColor: 'red' },
  mood: { resolve: -1.6, smile: 1.8 },
  tint: 'beeswax',
  motif: motif('l4 2.300v4.600l-4 2.300l-4 -2.300v-4.600Z'),
  // O véu, jogado para trás do chapéu.
  behind: [
    ['linen-2', 'M27 40Q10 74 18 122L34 118Q26 80 36 44ZM93 40Q110 74 102 122L86 118Q94 80 84 44Z'],
    ['linen', 'M29 42Q16 74 22 116L30 115Q24 78 35 46ZM91 42Q104 74 98 116L90 115Q96 78 85 46Z'],
  ],
  clothes: [
    ['robe', 'M4 150Q8 114 40 104Q60 118 80 104Q112 114 116 150Z'],
    ['gold', 'M38 102Q60 120 82 102Q104 108 111 134L66 150H54L9 134Q16 108 38 102Z'],
    ['gold-3', 'M61 113Q72 111 82 102Q104 108 111 134L66 150H61Z'],
    ['fold', 'M30 112L48 144M22 122L36 141M90 112L72 144M98 122L84 141', 1.4],
    ['vert', `${disc(60, 118, 4.6)}`],
    ['linen', `${disc(60, 118, 1.8)}`],
  ],
  over: [
    // Sardas, e nenhuma pressa.
    ['blush', [[44, 66], [48, 69], [42, 70], [76, 66], [72, 69], [78, 70], [58, 64], [62, 65]].map(([x, y]) => disc(x!, y!, 1)).join('')],
  ],
  cover: [
    ['flame', 'M8 45Q30 32 60 32Q90 32 112 45Q92 55 60 51Q28 55 8 45Z'],
    ['gold-3', 'M62 32Q90 32 112 45Q92 55 60 51Q80 46 62 32Z'],
    ['flame', 'M34 40Q32 8 60 7Q88 8 86 40Q60 48 34 40Z'],
    ['gold-3', 'M62 7Q88 8 86 40Q76 43 64 43.500Q76 24 62 7Z'],
    ['vert', 'M33.500 32Q60 41 86.500 32L86 41Q60 49 34 41Z'],
    ['gold-1', 'M40 26Q41 15 50 12', 2],
    ...bee(92, 26),
  ],
  // As velas, uma de cada altura, e a chama que ilumina o rosto.
  front: [
    ['linen', 'M14 118H22V150H14ZM26 126H34V150H26Z'],
    ['linen-2', 'M19 118H22V150H19ZM31 126H34V150H31Z'],
    ['ember', 'M18 100Q24 109 18 117Q12 109 18 100ZM30 110Q35 118 30 125Q25 118 30 110Z'],
    ['flame', 'M18 107Q21 112 18 116Q15 112 18 107ZM30 116Q32.500 120 30 124Q27.500 120 30 116Z'],
    ['skin', 'M8 140Q10 130 20 133Q38 134 40 141Q41 148 30 148L30 152H8Z'],
    ['fold', 'M20 138l16 2M19 143l15 2', 1.1],
    ...bee(100, 92),
  ],
}; // prettier-ignore
