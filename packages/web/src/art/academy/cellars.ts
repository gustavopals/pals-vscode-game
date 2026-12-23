import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { custodia } from './cellarsCast';
import type { LessonArt } from './types';

/** Porões e passagens: Custódia, viúva de contrabandista. */
export const art: LessonArt = {
  emblem: [
    ['M-35 -4H-22V34H-35ZM22 -4H35V34H22Z', 'rustglass'],
    ['M-22 34V-6Q-22 -30 0 -32Q22 -30 22 -6V34Z', 'nightpit'],
    ['M-22 34V26H-8V18H4V10H15V2H22V34Z', 'steel'],
    ['M-8 34V26M4 34V18M15 34V10', 'slateglass', 2],
    ['M-15 -9A9.500 9.500 0 1 1 4 -9A9.500 9.500 0 1 1 -15 -9ZM-9.500 -9A4 4 0 1 0 -1.500 -9A4 4 0 1 0 -9.500 -9Z', 'lamp'],
    ['M2 -3L18 13', 'lamp', 5],
    ['M10 5L16 -1M16 11L22 5', 'lamp', 4],
  ],
  teacher: {
    pieces: { face: 'oval', hair: 'cropped', brow: 'thin', beard: 'none', hash: '00000000', skin: 'brown', hairColor: 'grey' },
    mood: { resolve: 1.1, smile: 1.9 },
    tint: 'cellar',
    motif: motif('m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M0 3v7h3'),
    // Uma porta baixa, que ela deixou encostada.
    behind: [
      ['steel-3', 'M84 150V74Q86 56 102 54Q118 56 120 74V150Z'],
      ['deep', 'M90 150V78Q92 62 104 60Q116 62 118 78V150Z'],
      ['wood', 'M100 150V62Q112 60 118 76V150Z'],
      ['wood-2', 'M106 61V150M112 66V150M100 86H118M100 128H118', 1.6],
    ],
    clothes: [
      ['robe', 'M44 101Q60 119 76 101L88 112Q60 142 32 112Z'],
      ['linen', 'M46 100Q60 118 74 100L78 106Q60 128 42 106Z'],
      ['linen-2', 'M46 104q3 4 6 2q3 5 8 3q5 2 8 -3q3 2 6 -2', 1.3],
      ['gold', disc(60, 119, 5)],
      ['gold-3', disc(60, 119, 2.8)],
    ],
    over: [
      ['fold', 'M51.4 70Q48.600 73.600 50 77.600M68.600 70Q71.400 73.600 70 77.600', 1],
      ['fold', 'M42.800 57.400l-2.600 -1.600M77.200 57.400l2.600 -1.600M42.600 60.400l-2.800 .400M77.400 60.400l2.800 .400', 1],
      // A pinta, e o olho que já sabe a resposta.
      ['ink', disc(69.500, 74.500, 1.1)],
      ['skin', 'M64 56.600Q70 53 76.400 57.400L76 59.400Q70 56.600 64.400 59Z'],
      ['lash', 'M64.400 59Q70 56.600 76 59.400', 1.5],
      ['gold', `${disc(39.500, 70, 2.4)}${disc(80.500, 70, 2.4)}`],
    ],
    // O véu de viúva, preso com um pente.
    cover: [
      ['sable', 'M60 13C92 13 95 46 92 76Q93 104 106 128Q94 136 84 130Q88 98 84 66Q80 38 60 36.500Q40 38 36 66Q32 98 36 130Q26 136 14 128Q27 104 28 76C25 46 28 13 60 13Z'],
      ['shade', 'M62 13C92 13 95 46 92 76Q93 104 106 128Q94 136 84 130Q88 98 84 66Q80 38 62 36.600Z'],
      ['steel-3', 'M36 66Q40 38 60 36.500Q80 38 84 66M34 82Q32 106 35 126M86 82Q88 106 85 126', 1.2],
      ['steel-3', 'M30 62Q31 24 52 17M24 104Q28 94 29 82', 1.6],
      ['gold', 'M49 17Q60 11 71 17L69 24Q60 20 51 24Z'],
      ['gold-3', 'M53 19v4M57 18v4M61 17.600v4M65 18.400v4', 1.1],
    ],
    // As vinte chaves, menos as que ela não mostra.
    front: [
      ['gold', 'M27 128a11 11 0 1 0 22 0a11 11 0 1 0 -22 0', 2.6],
      ['steel-1', 'M29 134L20 150M36 139L33 152M43 137L49 151', 3.4],
      ['gold', 'M25 141l-5 -3M32.500 148l-5 -1.600M46.400 145l5 -2.400', 3],
      ['skin', 'M30 116Q32 106 41 108Q50 111 48 120Q44 127 36 125Q29 123 30 116Z'],
      ['skin-2', 'M43 109Q50 112 48 120Q44 127 38 125.500Q45 118 43 109Z'],
      ['fold', 'M35 113l1 8M39.500 112l1 9M44 113.500l0 7', 1],
    ],
  },
  figure(kit, x, y, s) {
    custodia(kit, x, y, s, { hands: [[-22, -44], [30, -58]], look: 1 });
  },
}; // prettier-ignore
