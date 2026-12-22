import { half, light, plain, shade } from '../panorama/kit';
import type { FacePieces, Mark } from '../portraitFace';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { glasses, slate, wimple, wrinkles } from './face';
import { at } from '../years/kit';
import type { HouseArt, HouseFace } from './types';

/** A Casa de São Mudo: o voto de silêncio, a lousa e a pergunta. */

export const CROSSES = motif('v8m-3 -5h6');

/** A janela do claustro, ao fundo. */
export const cloister: Mark[] = [
  ['far', 'M78 96V46Q79 28 95 22Q111 28 112 46V96Z'],
  ['shade', 'M95 22V96M78 58H112', 2],
  ['far', 'M8 96V46Q9 28 25 22Q41 28 42 46V96Z'],
  ['shade', 'M25 22V96M8 58H42', 2],
];

export const habit: Mark[] = [
  ['sable', 'M8 150C9 124 24 112 44 106H76C96 112 111 124 112 150Z'],
  ['shade', 'M62 106H76C96 112 111 124 112 150H62Z'],
];

const pieces: FacePieces & { hairColor: string } = {
  face: 'round',
  hair: 'none',
  brow: 'thin',
  beard: 'none',
  hash: '00000001',
  skin: 'pale',
  hairColor: 'grey',
};

const hands: Mark[] = [
  ['skin', `${disc(26, 136, 6)}${disc(94, 136, 6)}`],
  ['fold', 'M23 133h6M22.6 136.400h6M97 133h-6M97.4 136.400h-6', 1],
];

const elder: HouseFace = {
  pieces: { ...pieces, hair: 'bald' },
  mood: { resolve: -0.6, smile: 1.1 },
  tint: 'sable',
  motif: CROSSES,
  behind: cloister,
  clothes: habit,
  // Uma sobrancelha acima da outra: ela já sabe a resposta.
  over: [...wrinkles(), ['brow', 'M64.5 49.600Q70 45.6 76.5 49', 1.8]],
  cover: wimple('sable'),
  front: [
    ...slate(60, 135, 66, 34, 'M52 130Q52 124.5 58 124.500Q64.5 125 64 130.500Q63 134 58.5 135.500V139M58.5 144v.2'),
    ['white', 'M34 128h10M34 134h8M34 140h11M74 128h11M74 134h8', 1.3],
    ...hands,
  ],
}; // prettier-ignore

export const art: HouseArt = {
  elder,
  aged: {
    ...elder,
    over: [...wrinkles(true), ...glasses],
    stoop: 4,
    // A letra já treme.
    front: [
      ...slate(60, 135, 66, 34, 'M52 130q-1 -4 3 -5.500q2 -1 4 .6q5 -.6 5 5q-2 1.4 -1.4 3q-4 .6 -4.1 2.400l.8 1.800l-.6 1.800M58.5 144v.2'),
      ['white', 'M34 129l2.5 -2l2.5 2.600l2.5 -2.400l2.5 2M34 136l2.5 -2l2.5 2.600l2.5 -2.400M74 129l2.5 -2l2.5 2.600l2.5 -2.400l2.5 2M75 137l2.5 -2l2.5 2.600l2.5 -2.4', 1.3],
      ...hands,
    ],
  },
  sign: {
    id: 'silence',
    back(kit) {
      at(kit, 506, 215, 1, () =>
        kit.land
          .rect(-20, -13, 30, 15, light('stone', 1)).rect(-20, -4, 30, 6, half('stone', 1))
          .area('M-22 -12L-17 -20H9L12 -12Z', plain('slate', 1))
          .area('M-17 2V-5q2.5 -4 5 0V2ZM-9 2V-5q2.5 -4 5 0V2ZM-1 2V-5q2.5 -4 5 0V2Z', shade('ink', 1))
          .rect(9, -28, 10, 30, light('stone', 1)).rect(14, -28, 5, 30, half('stone', 1))
          .area('M7 -27L14 -40L21 -27Z', plain('slate', 1)).line('M14 -40V-47M11.5 -44.500H16.5', plain('timber', 1), 1.2)
          .area('M11.5 -17V-22q2.5 -4 5 0V-17Z', shade('ink', 1)));
    },
  },
}; // prettier-ignore
