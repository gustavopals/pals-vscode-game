import { disc } from '../shapes';
import { coronet } from './face';
import { LILIES } from './steps';
import type { HouseFace } from './types';

/** Baltasar: foi o mordomo, é o dono, e ainda traz a coroa na bandeja. */
export const heir: HouseFace = {
  pieces: {
    face: 'square',
    hair: 'cropped',
    brow: 'thick',
    beard: 'none',
    hash: '00000001',
    skin: 'brown',
    hairColor: 'grey',
  },
  mood: { resolve: -1, smile: 1.4 },
  tint: 'purpure',
  motif: LILIES,
  // A porta, que ele continua abrindo.
  behind: [
    ['wood-2', 'M70 150V58Q70 26 96 24Q120 26 120 58V150Z'],
    ['flame', 'M76 150V60Q77 32 96 30Q114 32 114 60V150Z'],
    ['glow', disc(96, 74, 30)],
    ['wood', 'M88 150V34Q92 30 96 30Q114 32 114 60V150Z'],
    ['wood-2', 'M97 31V150M105.5 34V150', 1.4],
    ['gold', disc(92.5, 92, 2.4)],
  ],
  clothes: [
    ['sable', 'M46 102L30 110Q14 118 9 150H111Q106 118 90 110L74 102L60 122Z'],
    ['shade', 'M74 102L90 110Q106 118 111 150H61V122Z'],
    ['linen', 'M47 101Q60 112 73 101L76 109L66 150H54L44 109Z'],
    ['shade', 'M61 107Q68 106 73 101L76 109L66 150H61Z'],
    ['linen', 'M50 108L60 114L70 108L70 119L60 115L50 119Z'],
    ['linen-2', disc(60, 114, 2.6)],
    ['gold', `${disc(60, 124, 1.6)}${disc(60, 132, 1.6)}`],
    ['purpure', 'M30 110L38 107L46 150H34Z'],
  ],
  over: [['fold', 'M51.4 69.600Q48 73.6 49.4 78.400M68.6 69.600Q72 73.6 70.6 78.400M50 45.400Q60 43.4 70 45.4', 1.1]],
  front: [
    ['shade', 'M26 142a34 5 0 1 0 68 0a34 5 0 1 0 -68 0Z'],
    ['steel-3', 'M24 139a36 6.5 0 1 0 72 0a36 6.5 0 1 0 -72 0Z'],
    ['steel', 'M24 137a36 6 0 1 0 72 0a36 6 0 1 0 -72 0Z'],
    ['steel-1', 'M31 136.600a29 4 0 1 0 58 0a29 4 0 1 0 -58 0Z'],
    ...coronet(60, 126, 0.94),
    ['white', 'M18 142Q18 134 26 134Q34 136 33 142Q31 149 25 149Q19 148 18 142ZM102 142Q102 134 94 134Q86 136 87 142Q89 149 95 149Q101 148 102 142Z'],
    ['steel-2', 'M24 138v7M28 138v7M96 138v7M92 138v7', 1],
  ],
}; // prettier-ignore
