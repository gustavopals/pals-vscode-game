import { asleep } from '../houses/face';
import { motif } from '../portraitWear';
import { eufrasia, ladle } from './commonPotCast';
import { at } from '../years/kit';
import type { LessonArt } from './types';

/** Panela comum: Eufrásia, cozinheira de estrada. */
export const art: LessonArt = {
  emblem: [
    ['M-20 34Q-28 22 -16 12Q-14 20 -8 20Q-6 10 0 6Q2 18 8 19Q14 17 15 10Q28 22 20 34Z', 'fire'],
    ['M-8 34Q-10 26 -1 20Q2 27 7 27Q10 30 8 34Z', 'lamp'],
    ['M-27 -10Q-33 10 -18 18Q0 24 18 18Q33 10 27 -10Z', 'slateglass'],
    ['M-31 -16H31V-8H-31Z', 'steel'],
    ['M-24 -16Q-14 -23 -2 -19Q10 -24 24 -16Z', 'straw'],
    ['M-13 -22q-6 -5 0 -9M0 -24q-6 -6 0 -12M13 -22q-6 -5 0 -9', 'cloth', 3.4],
    ['M20 -14L31 -33', 'log', 4],
  ],
  teacher: {
    pieces: { face: 'round', hair: 'cropped', brow: 'thick', beard: 'none', hash: '00000000', skin: 'dark', hairColor: 'black' },
    mood: { resolve: -1.4, smile: 2.7 },
    tint: 'hearthside',
    motif: motif('q-4 4 0 9q4 -5 0 -9m0 9v3'),
    // Alho e pimenta pendurados, e o vapor.
    behind: [
      ['wood-2', 'M0 20H120', 2.4],
      ['linen', `M14 22Q8 32 10 40Q15 46 20 40Q22 32 14 22ZM22 40Q15 48 17 56Q22 62 27 56Q29 48 22 40ZM11 46Q4 54 6 62Q11 68 16 62Q18 54 11 46Z`],
      ['linen-2', 'M14 26v14M22 44v12M11 50v12', 1],
      ['gules', 'M104 22Q97 34 102 46Q109 36 104 22ZM112 22Q106 36 112 50Q118 36 112 22ZM97 22Q91 30 94 40Q100 32 97 22Z'],
      ['vert', 'M97 20v4M104 20v4M112 20v4', 3],
      ['glow', 'M100 112Q92 100 100 90Q108 80 100 66', 4],
    ],
    clothes: [
      ['linen', 'M44 150L42 116Q60 128 78 116L80 150Z'],
      ['linen-2', 'M61 123Q70 121 78 116L80 150H61Z'],
      ['linen', 'M40 104L46 100L48 118H42ZM80 104L74 100L72 118H78Z'],
      ['gules', 'M45 101Q60 117 75 101L79 108Q60 128 41 108Z'],
      ['shade', 'M61 113Q69 110 75 101L79 108Q71 118 61 119Z'],
      ['flame', 'M50 110h.1M56 114h.1M64 114h.1M70 110h.1', 2.4],
    ],
    over: [
      ...asleep,
      ['fold', 'M50 70.500Q46 74 47.600 79M70 70.500Q74 74 72.400 79', 1.1],
      ['petal', 'M57 79.400Q60 80.800 63.600 79.200Q60.400 82.400 57 79.400Z'],
    ],
    // A touca, tufada.
    cover: [
      ['linen', 'M37 42Q20 36 26 22Q28 8 45 11Q56 1 70 9Q90 5 93 22Q100 36 83 42Q60 32 37 42Z'],
      ['linen-2', 'M63 6Q90 3 93 22Q100 36 83 42Q74 38 64 37Q80 22 63 6Z'],
      ['linen-2', 'M38 38Q34 26 40 16M52 34Q50 22 54 12M72 35Q74 24 70 14', 1.2],
      ['linen', 'M35.500 50Q34 38 42 37Q60 30 78 37Q86 38 84.500 50Q60 38 35.500 50Z'],
      ['gules', 'M36 45Q60 33 84 45', 2.4],
    ],
    // A concha, para quem quiser provar.
    front: [
      ['wood', 'M88 152L98 104L102.500 105L94 152Z'],
      ['wood', 'M88 98H114Q113 111 101 112Q89 111 88 98Z'],
      ['wood-2', 'M103 98H114Q113 111 101 112Q106 106 103 98Z'],
      ['flame-2', 'M88 98Q101 92.500 114 98Q101 103 88 98Z'],
      ['vert', 'M97 97.500l4 -1.400M104 98.500l4 -1', 1.8],
      ['skin', 'M84 134Q84 126 92 127Q102 128 102 137Q100 146 91 145Q84 143 84 134Z'],
      ['fold', 'M88 131l12 2M87 135.500l13 2M88 140l11 2', 1],
    ],
  },
  figure(kit, x, y, s) {
    eufrasia(kit, x, y, s, { hands: [[-20, -46], [27, -60]], look: -1 });
    at(kit, x + 30 * s, y - 88 * s, s * 0.62, () => ladle(kit), 1, 200);
  },
}; // prettier-ignore
