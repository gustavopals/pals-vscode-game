import { disc } from '../shapes';
import { asleep, wimple } from './face';
import { CROSSES, habit } from './silence';
import type { HouseFace } from './types';

/** Clemência: de dia não diz nada; de noite, diz tudo. */
export const heir: HouseFace = {
  pieces: {
    face: 'oval',
    hair: 'bald',
    brow: 'straight',
    beard: 'none',
    hash: '00000001',
    skin: 'tan',
    hairColor: 'brown',
  },
  mood: { resolve: -1.6, smile: 0.4 },
  tint: 'sable',
  motif: CROSSES,
  // A lua, o travesseiro e o que ela diz.
  behind: [
    ['flame', 'M27 16a14 14 0 1 0 13 20a12 12 0 0 1 -13 -20Z'],
    ['linen', 'M6 74Q0 52 22 50Q60 42 98 50Q120 52 114 74Q120 100 110 116Q60 126 10 116Q0 100 6 74Z'],
    ['azure', 'M14 54Q10 84 16 116M28 50Q24 84 28 118M92 50Q96 84 92 118M106 54Q110 84 104 116', 2.2],
    ['shade', 'M70 46Q90 47 98 50Q120 52 114 74Q120 100 110 116Q92 121 74 122Z'],
    ['white', 'M88 30h9l-9 10h9M101 15h7l-7 8h7', 2.2],
  ],
  clothes: habit,
  over: [
    ...asleep,
    ['fold', `${disc(45, 67, 0.7)}${disc(48, 69.5, 0.7)}${disc(51, 67.2, 0.7)}${disc(69, 67.2, 0.7)}${disc(72, 69.5, 0.7)}${disc(75, 67, 0.7)}`],
    // A boca de quem está no meio de uma frase.
    ['skin', 'M52 74H64V82H52Z'],
    ['skin-2', 'M62 74H69V82H62Z'],
    ['ink', 'M55.6 78Q56 74.8 60 74.800Q64.2 74.8 64.4 78Q64 82.6 60 82.600Q56 82.6 55.6 78Z'],
    ['lip', 'M57 80.600Q60 79 63 80.600Q62 82.6 60 82.600Q58 82.6 57 80.600Z'],
  ],
  cover: wimple('linen-2'),
  front: [
    ['wood', 'M46 126Q52 138 60 141Q68 138 74 126', 1.6],
    ['steel', 'M58.2 138h3.600v4h4v3.400h-4v6h-3.600v-6h-4v-3.400h4Z'],
  ],
}; // prettier-ignore
