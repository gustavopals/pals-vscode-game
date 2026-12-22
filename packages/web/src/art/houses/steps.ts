import { half, light, plain, shade } from '../panorama/kit';
import type { Mark } from '../portraitFace';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { coronet, ermine, wrinkles } from './face';
import { at } from '../years/kit';
import type { HouseArt, HouseFace } from './types';

/** A Casa dos Cem Degraus: o barão, o arminho remendado e a escada, que tem noventa e sete. */

export const LILIES = motif('q4 3 0 8q-4 -5 0 -8m-3 -1h6');

/** A escada ao fundo, que sobe e não chega. */
export const stairs: Mark[] = [
  ['far', 'M78 150V104H86V94H94V84H102V74H110V64H120V150Z'],
  ['shade', 'M78 104H86V94H94V84H102V74H110V64H120V68H113V78H105V88H97V98H89V108H78Z'],
  ['steel-1', 'M78 104H86M86 94H94M94 84H102M102 74H110M110 64H120', 1.4],
];

const whiskers = (droop: number): Mark[] => [
  ['hair', `M60 73Q52 71 46 76Q40 80 35 ${74 + droop}Q37 ${84 + droop / 2} 47 81Q56 80 60 76Q64 80 73 81Q83 ${84 + droop / 2} 85 ${74 + droop}Q80 80 74 76Q68 71 60 73Z`],
  ['hair-2', `M60 73.400V76.400M38 ${77 + droop * 0.8}Q46 80 56 76M82 ${77 + droop * 0.8}Q74 80 64 76`, 1],
  ['hair', 'M55 86Q60 83.5 65 86L60 102Z'],
  ['hair-2', 'M60 85V99', 1],
]; // prettier-ignore

const ruff: Mark[] = [
  ['linen', [36, 44, 52, 60, 68, 76, 84].map((x) => disc(x, 104 + Math.abs(x - 60) * -0.12, 5.6)).join('')],
  ['linen-2', 'M33 104q4 4 7 1q4 4 8 1q4 4 8 1q4 4 8 0q4 3 8 0q4 3 8 -1q4 2 7 -3', 1],
]; // prettier-ignore

const base: HouseFace = {
  pieces: {
    face: 'long',
    hair: 'long',
    brow: 'thin',
    beard: 'none',
    hash: '00000000',
    skin: 'pale',
    hairColor: 'grey',
  },
  mood: { resolve: -1.7, smile: 0.6 },
  tint: 'purpure',
  motif: LILIES,
  behind: stairs,
  clothes: [],
};

export const art: HouseArt = {
  elder: {
    ...base,
    clothes: [...ermine(1), ...ruff],
    over: [...wrinkles(), ...whiskers(-5)],
    cover: coronet(59, 26, 1),
  },
  aged: {
    ...base,
    pieces: { ...base.pieces, hairColor: 'white' },
    clothes: [...ermine(2), ...ruff],
    over: [...wrinkles(true), ...whiskers(7)],
    cover: coronet(57, 27, 1, true),
    stoop: 5,
    // O lenço de quem parou na escada para apreciar a vista.
    front: [
      ['linen', 'M20 118Q30 108 42 114L38 122L46 130L34 136L30 148L22 136L12 134Z'],
      ['linen-2', 'M30 114Q28 126 32 138M36 120Q30 126 20 130', 1.1],
      ['skin', 'M22 116Q24 107 33 108Q42 110 40 118Q36 124 29 123Q22 122 22 116Z'],
      ['fold', 'M28 112v6M32 111.500v7M36 113v5', 1],
    ],
  },
  sign: {
    id: 'steps',
    back(kit) {
      at(kit, 320, 222, 1, () =>
        kit.land
          .area('M-30 3Q-20 -8 -8 -20Q0 -25 8 -20Q20 -8 32 3Z', plain('mid', 2)).area('M2 -23Q6 -22 8 -20Q20 -8 32 3H12Q12 -12 2 -23Z', half('mid', 2))
          .line('M-15 1L13 -5L-8 -11L8 -16L0 -20', light('stone', 1), 1.9)
          .rect(-6, -31, 13, 10, light('plaster', 1)).rect(2, -31, 5, 10, half('plaster', 1)).rect(-1, -26, 3, 5, shade('dark', 1))
          .area('M-8 -30.500L0.5 -40L9 -30.500Z', plain('purple', 1)).line('M0.5 -40V-46', plain('timber', 1), 1).area('M0.5 -46L6 -44L0.5 -42Z', plain('red', 1)));
    },
  },
}; // prettier-ignore
