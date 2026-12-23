import type { HouseFace } from '../houses/types';
import { motif } from '../portraitWear';
import type { Emblem } from './types';

/** A rosácea: o emblema da lição que esta versão não conhece. */
export const blankEmblem: Emblem = [
  ['M0 -34C14 -24 14 -12 0 -4C-14 -12 -14 -24 0 -34ZM34 0C24 14 12 14 4 0C12 -14 24 -14 34 0ZM0 34C-14 24 -14 12 0 4C14 12 14 24 0 34ZM-34 0C-24 -14 -12 -14 -4 0C-12 14 -24 14 -34 0Z', 'blue'],
  ['M24 -24C22 -12 14 -6 6 -6C6 -14 12 -22 24 -24ZM24 24C12 22 6 14 6 6C14 6 22 12 24 24ZM-24 24C-22 12 -14 6 -6 6C-6 14 -12 22 -24 24ZM-24 -24C-12 -22 -6 -14 -6 -6C-14 -6 -22 -12 -24 -24Z', 'red'],
  ['M-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z', 'lamp'],
]; // prettier-ignore

/** Quem ensina, de capa: o rosto que esta versão não conhece. */
export const blankTeacher: HouseFace = {
  pieces: { face: 'oval', hair: 'short', brow: 'straight', beard: 'none', hash: '00000000', skin: 'tan', hairColor: 'brown' },
  mood: { resolve: 0, smile: 1 },
  tint: 'earth',
  motif: motif('l4 5l-4 5l-4 -5Z'),
  behind: [],
  clothes: [
    ['leather', 'M44 101Q60 122 76 101Q98 110 104 150H16Q22 110 44 101Z'],
    ['shade', 'M61 113Q70 111 76 101Q98 110 104 150H61Z'],
    ['gold', 'M56 113L64 113L62 121H58Z'],
  ],
}; // prettier-ignore
