import { disc } from '../shapes';
import { BRICKS } from './halfWall';
import type { HouseFace } from './types';

/** Rosaura, a filha: meia muralha, um varal inteiro e um pregador sempre à mão. */
const peg = (x: number, y: number): string => `M${x} ${y}h2v10h-2ZM${x + 3} ${y}h2v10h-2Z`;

export const heir: HouseFace = {
  pieces: {
    face: 'oval',
    hair: 'braided',
    brow: 'straight',
    beard: 'none',
    hash: '00000002',
    skin: 'tan',
    hairColor: 'red',
  },
  mood: { resolve: 0.8, smile: 1.5 },
  tint: 'gules',
  motif: BRICKS,
  // O varal, com a camisa e a ceroula do pai.
  behind: [
    ['linen', 'M2 44L10 40H24L34 46L30 56L26 53V84H8V54L4 57Z'],
    ['shade', 'M17 40H24L34 46L30 56L26 53V84H17Z'],
    ['azure', 'M88 41H112L114 80H103L100 58L97 80H86Z'],
    ['shade', 'M100 41H112L114 80H103L100 58Z'],
    ['linen-2', 'M0 40Q60 50 120 38', 1.6],
    ['wood', `${peg(9, 36)}${peg(21, 37)}${peg(89, 37)}${peg(106, 36)}`],
  ],
  clothes: [
    ['linen', 'M42 103Q60 124 78 103L83 111Q74 128 60 129Q46 128 37 111Z'],
    ['shade', 'M61 114Q71 112 78 103L83 111Q74 128 61 129Z'],
    ['linen', 'M40 150V130H80V150Z'],
    ['linen-2', 'M40 132H80M44 118L42 150M76 118L78 150', 2],
    ['wood', `${peg(30, 116)}${peg(85, 116)}`],
  ],
  // O lenço, atado no alto.
  cover: [
    ['gold', 'M37 50Q36 21 60 20Q84 21 83 50Q74 35 60 35Q46 35 37 50Z'],
    ['shade', 'M62 20Q84 21 83 50Q76 37 62 35Z'],
    ['gold', 'M60 23Q50 10 44 14Q44 23 58 25ZM61 23Q71 9 78 14Q78 23 63 25Z'],
    ['shade', 'M61 23Q71 9 78 14Q78 23 63 25Z'],
    ['gold-3', disc(60.5, 23.5, 3)],
    ['white', `${disc(46, 34, 1.4)}${disc(54, 28, 1.4)}${disc(66, 28, 1.4)}${disc(74, 34, 1.4)}`],
  ],
}; // prettier-ignore
