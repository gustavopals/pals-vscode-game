import { wrinkles } from '../houses/face';
import { at } from '../years/kit';
import { motif } from '../portraitWear';
import { leocadia, spade } from './ditchesCast';
import type { LessonArt } from './types';

/** Valas e estrepes: Leocádia, a poceira. */
export const art: LessonArt = {
  emblem: [
    ['M-35 6Q-24 2 -14 6L-6 33H-35Z', 'soil'],
    ['M35 6Q24 2 14 6L6 33H35Z', 'soil'],
    ['M-14 6L-6 33H6L14 6Q0 12 -14 6Z', 'nightpit'],
    ['M-9 30L-5 8L-1 30ZM1 30L5 4L9 30Z', 'straw'],
    ['M-32 5L-12 -22L-6 -17L-22 7Z', 'lamp'],
    ['M32 5L12 -22L6 -17L22 7Z', 'lamp'],
    ['M-3 -36H3V-12H-3Z', 'log'],
    ['M-9 -14H9V-4Q7 5 0 9Q-7 5 -9 -4Z', 'steel'],
    ['M-9 -36H9', 'log', 4],
  ],
  teacher: {
    pieces: { face: 'round', hair: 'tied', brow: 'thick', beard: 'none', hash: '00000003', skin: 'tan', hairColor: 'chestnut' },
    mood: { resolve: 0.8, smile: 2.2 },
    tint: 'earth',
    motif: motif('l5 9h-10ZM0 0'),
    // A pá no ombro.
    behind: [
      ['wood', 'M103 156L87 68L92 67L109 156Z'],
      ['wood-2', 'M106 156L90.5 67.4L92 67L109 156Z'],
      ['steel-2', 'M77 64L97 60L93 36Q85 24 79 27Q72 32 73 42Z'],
      ['steel-3', 'M87 62L97 60L93 36Q87 26 81 26.4Q85 42 87 62Z'],
      ['leather', 'M74 46Q83 38 94.6 42L93 36Q85 24 79 27Q72 32 73 42Z'],
      ['steel-1', 'M79 60L76.5 48', 1.6],
    ],
    clothes: [
      ['linen', 'M43 102Q60 120 77 102L84 110Q60 136 36 110Z'],
      ['shade', 'M61 112Q70 110 77 102L84 110Q72 124 61 125Z'],
      ['leather', 'M36 150L38 118Q44 113 48 117L52 128H70L74 117Q78 113 83 118L86 150Z'],
      ['shade', 'M61 128H70L74 117Q78 113 83 118L86 150H61Z'],
      ['wood-2', 'M48 136H72V150H48ZM40 122l5 -3M81 122l-5 -3', 1.6],
      ['gold', 'M39.6 122a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0 -5.200 0ZM76.600 122a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0 -5.200 0Z'],
    ],
    over: [
      ...wrinkles(),
      // O barro de hoje.
      ['wood', 'M72 66Q79 63 80 69Q79 75 73 73.500Q69 70 72 66ZM45 45.500q5 -2 6 1q-1 3.400 -5 2.600ZM54 82q3 -1 3.600 1.200q-1.600 2 -3.600 .800Z'],
      ['wood-2', 'M74 67.600q3 -1 4 1', 1],
    ],
    // O lenço, com o nó em cima.
    cover: [
      ['gules', 'M35.500 56C31 30 42 18 60 18C78 18 89 30 84.500 56Q82 43 72 39Q60 35.500 48 39Q38 43 35.500 56Z'],
      ['shade', 'M62 18C79 18 89 30 84.500 56Q82 43 72 39Q67 37.500 62 37Q70 27 62 18Z'],
      ['gules', 'M60 21Q48 8 42 13Q42 22 58 23ZM61 21Q72 6 79 11Q80 21 63 23Z'],
      ['shade', 'M61 21Q72 6 79 11Q80 21 63 23ZM45 15Q52 16 58 21L44 18Z'],
      ['gules', 'M55 21Q60 16 66 21Q64 27 60 27Q56 27 55 21Z'],
      ['flame', 'M43 32h.1M51 27h.1M70 27h.1M78 33h.1M47 38h.1M58 31.500h.1M66 32.500h.1M75 38h.1', 2.8],
      ['glow', 'M39 44Q41 28 53 22', 1.5],
    ],
  },
  figure(kit, x, y, s) {
    at(kit, x + 40 * s, y, s * 1.06, () => spade(kit), 1, 5);
    leocadia(kit, x, y, s, { hands: [[-20, -40], [35, -62]], look: -1 });
  },
}; // prettier-ignore
